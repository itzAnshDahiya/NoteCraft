import { Hono } from "hono";
import { cors } from "hono/cors";
import {
  exchangeCodeForSessionToken,
  getOAuthRedirectUrl,
  authMiddleware,
  deleteSession,
  MOCHA_SESSION_TOKEN_COOKIE_NAME,
} from "@getmocha/users-service/backend";
import { getCookie, setCookie } from "hono/cookie";
import { zValidator } from "@hono/zod-validator";
import { CreateNoteSchema, UpdateNoteSchema, type Note, type NotesResponse } from "@/shared/types";

const app = new Hono<{ Bindings: Env }>();

// Enable CORS for all routes
app.use("/*", cors({
  origin: "*",
  allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowHeaders: ["Content-Type", "Authorization"],
}));

// Health endpoint
app.get('/health', async (c) => {
  return c.json({ status: "ok" }, 200);
});

// OAuth endpoints
app.get('/api/oauth/google/redirect_url', async (c) => {
  try {
    const redirectUrl = await getOAuthRedirectUrl('google', {
      apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
      apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
    });

    return c.json({ redirectUrl }, 200);
  } catch (error) {
    return c.json({ error: "Failed to get redirect URL" }, 500);
  }
});

app.post("/api/sessions", async (c) => {
  try {
    const body = await c.req.json();

    if (!body.code) {
      return c.json({ error: "No authorization code provided" }, 400);
    }

    const sessionToken = await exchangeCodeForSessionToken(body.code, {
      apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
      apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
    });

    setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, sessionToken, {
      httpOnly: true,
      path: "/",
      sameSite: "none",
      secure: true,
      maxAge: 60 * 24 * 60 * 60, // 60 days
    });

    return c.json({ success: true }, 200);
  } catch (error) {
    return c.json({ error: "Failed to exchange code for session token" }, 500);
  }
});

app.get('/api/logout', async (c) => {
  try {
    const sessionToken = getCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME);

    if (typeof sessionToken === 'string') {
      await deleteSession(sessionToken, {
        apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
        apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
      });
    }

    setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, '', {
      httpOnly: true,
      path: '/',
      sameSite: 'none',
      secure: true,
      maxAge: 0,
    });

    return c.json({ success: true }, 200);
  } catch (error) {
    return c.json({ error: "Failed to logout" }, 500);
  }
});

// User management with tenant context
const createUserMiddleware = async (c: any, next: any) => {
  const user = c.get('user');
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  // Check if user exists in our database
  const existingUser = await c.env.DB.prepare(
    "SELECT * FROM users WHERE mocha_user_id = ?"
  ).bind(user.id).first();

  if (!existingUser) {
    // For demo purposes, assign users to tenants based on email domain
    let tenantSlug = 'acme'; // default
    if (user.email.includes('globex')) {
      tenantSlug = 'globex';
    }

    const tenant = await c.env.DB.prepare(
      "SELECT * FROM tenants WHERE slug = ?"
    ).bind(tenantSlug).first();

    if (tenant) {
      // Create user record
      await c.env.DB.prepare(
        "INSERT INTO users (mocha_user_id, tenant_id, email, role) VALUES (?, ?, ?, ?)"
      ).bind(user.id, tenant.id, user.email, 'member').run();
    }
  }

  await next();
};

// Get current user with tenant info
app.get("/api/users/me", authMiddleware, createUserMiddleware, async (c) => {
  const mochaUser = c.get("user");
  if (!mochaUser) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  
  const user = await c.env.DB.prepare(
    `SELECT u.*, t.name as tenant_name, t.slug as tenant_slug, t.plan as tenant_plan 
     FROM users u 
     JOIN tenants t ON u.tenant_id = t.id 
     WHERE u.mocha_user_id = ?`
  ).bind(mochaUser.id).first();

  if (!user) {
    return c.json({ error: "User not found" }, 404);
  }

  return c.json({
    ...mochaUser,
    tenant_id: user.tenant_id,
    tenant_name: user.tenant_name,
    tenant_slug: user.tenant_slug,
    tenant_plan: user.tenant_plan,
    role: user.role,
  });
});

// Notes API with tenant isolation
app.get("/api/notes", authMiddleware, createUserMiddleware, async (c) => {
  const mochaUser = c.get("user");
  if (!mochaUser) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  
  const user = await c.env.DB.prepare(
    "SELECT * FROM users WHERE mocha_user_id = ?"
  ).bind(mochaUser.id).first();

  if (!user) {
    return c.json({ error: "User not found" }, 404);
  }

  const { results } = await c.env.DB.prepare(
    "SELECT * FROM notes WHERE tenant_id = ? ORDER BY created_at DESC"
  ).bind(user.tenant_id).all();

  const tenant = await c.env.DB.prepare(
    "SELECT * FROM tenants WHERE id = ?"
  ).bind(user.tenant_id).first();

  const response: NotesResponse = {
    notes: results as Note[],
    count: results.length,
    limit: tenant?.plan === 'free' ? 3 : undefined,
  };

  return c.json(response);
});

app.post("/api/notes", authMiddleware, createUserMiddleware, zValidator('json', CreateNoteSchema), async (c) => {
  const mochaUser = c.get("user");
  if (!mochaUser) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  const { title, content } = c.req.valid('json');
  
  const user = await c.env.DB.prepare(
    "SELECT * FROM users WHERE mocha_user_id = ?"
  ).bind(mochaUser.id).first();

  if (!user) {
    return c.json({ error: "User not found" }, 404);
  }

  // Check note limit for free plan
  const tenant = await c.env.DB.prepare(
    "SELECT * FROM tenants WHERE id = ?"
  ).bind(user.tenant_id).first();

  if (tenant?.plan === 'free') {
    const noteCount = await c.env.DB.prepare(
      "SELECT COUNT(*) as count FROM notes WHERE tenant_id = ?"
    ).bind(user.tenant_id).first();

    if (noteCount && (noteCount.count as number) >= 3) {
      return c.json({ error: "Free plan limited to 3 notes. Upgrade to Pro for unlimited notes." }, 403);
    }
  }

  const result = await c.env.DB.prepare(
    "INSERT INTO notes (tenant_id, user_id, title, content) VALUES (?, ?, ?, ?) RETURNING *"
  ).bind(user.tenant_id, user.id, title, content || '').first();

  return c.json(result, 201);
});

app.get("/api/notes/:id", authMiddleware, createUserMiddleware, async (c) => {
  const mochaUser = c.get("user");
  if (!mochaUser) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  const noteId = c.req.param('id');
  
  const user = await c.env.DB.prepare(
    "SELECT * FROM users WHERE mocha_user_id = ?"
  ).bind(mochaUser.id).first();

  if (!user) {
    return c.json({ error: "User not found" }, 404);
  }

  const note = await c.env.DB.prepare(
    "SELECT * FROM notes WHERE id = ? AND tenant_id = ?"
  ).bind(noteId, user.tenant_id).first();

  if (!note) {
    return c.json({ error: "Note not found" }, 404);
  }

  return c.json(note);
});

app.put("/api/notes/:id", authMiddleware, createUserMiddleware, zValidator('json', UpdateNoteSchema), async (c) => {
  const mochaUser = c.get("user");
  if (!mochaUser) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  const noteId = c.req.param('id');
  const updates = c.req.valid('json');
  
  const user = await c.env.DB.prepare(
    "SELECT * FROM users WHERE mocha_user_id = ?"
  ).bind(mochaUser.id).first();

  if (!user) {
    return c.json({ error: "User not found" }, 404);
  }

  const note = await c.env.DB.prepare(
    "SELECT * FROM notes WHERE id = ? AND tenant_id = ?"
  ).bind(noteId, user.tenant_id).first();

  if (!note) {
    return c.json({ error: "Note not found" }, 404);
  }

  // Build update query dynamically
  const updateFields = [];
  const updateValues = [];
  
  if (updates.title !== undefined) {
    updateFields.push('title = ?');
    updateValues.push(updates.title);
  }
  
  if (updates.content !== undefined) {
    updateFields.push('content = ?');
    updateValues.push(updates.content);
  }

  updateFields.push('updated_at = CURRENT_TIMESTAMP');
  updateValues.push(noteId, user.tenant_id);

  const updateQuery = `UPDATE notes SET ${updateFields.join(', ')} WHERE id = ? AND tenant_id = ? RETURNING *`;
  
  const result = await c.env.DB.prepare(updateQuery).bind(...updateValues).first();

  return c.json(result);
});

app.delete("/api/notes/:id", authMiddleware, createUserMiddleware, async (c) => {
  const mochaUser = c.get("user");
  if (!mochaUser) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  const noteId = c.req.param('id');
  
  const user = await c.env.DB.prepare(
    "SELECT * FROM users WHERE mocha_user_id = ?"
  ).bind(mochaUser.id).first();

  if (!user) {
    return c.json({ error: "User not found" }, 404);
  }

  const note = await c.env.DB.prepare(
    "SELECT * FROM notes WHERE id = ? AND tenant_id = ?"
  ).bind(noteId, user.tenant_id).first();

  if (!note) {
    return c.json({ error: "Note not found" }, 404);
  }

  await c.env.DB.prepare(
    "DELETE FROM notes WHERE id = ? AND tenant_id = ?"
  ).bind(noteId, user.tenant_id).run();

  return c.json({ success: true });
});

// Tenant upgrade endpoint (Admin only)
app.post("/api/tenants/:slug/upgrade", authMiddleware, createUserMiddleware, async (c) => {
  const mochaUser = c.get("user");
  if (!mochaUser) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  const tenantSlug = c.req.param('slug');
  
  const user = await c.env.DB.prepare(
    `SELECT u.*, t.slug as tenant_slug FROM users u 
     JOIN tenants t ON u.tenant_id = t.id 
     WHERE u.mocha_user_id = ?`
  ).bind(mochaUser.id).first();

  if (!user) {
    return c.json({ error: "User not found" }, 404);
  }

  if (user.role !== 'admin') {
    return c.json({ error: "Admin access required" }, 403);
  }

  if (user.tenant_slug !== tenantSlug) {
    return c.json({ error: "Access denied" }, 403);
  }

  await c.env.DB.prepare(
    "UPDATE tenants SET plan = 'pro', updated_at = CURRENT_TIMESTAMP WHERE slug = ?"
  ).bind(tenantSlug).run();

  return c.json({ success: true, message: "Tenant upgraded to Pro plan" });
});

export default app;
