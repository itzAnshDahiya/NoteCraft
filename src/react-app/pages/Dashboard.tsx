import { useAuth } from "@getmocha/users-service/react";
import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router";
import { Plus, FileText, LogOut, Crown, Users, Edit3, Trash2 } from "lucide-react";
import { Note, NotesResponse, CreateNoteRequest, UpdateNoteRequest } from "@/shared/types";

interface UserWithTenant {
  id: string;
  email: string;
  tenant_id: number;
  tenant_name: string;
  tenant_slug: string;
  tenant_plan: string;
  role: string;
}

export default function Dashboard() {
  const { user, logout, isPending } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [userWithTenant, setUserWithTenant] = useState<UserWithTenant | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [noteLimit, setNoteLimit] = useState<number | undefined>();
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [newNote, setNewNote] = useState<CreateNoteRequest>({ title: "", content: "" });
  const [showWelcomeMessage, setShowWelcomeMessage] = useState(false);

  useEffect(() => {
    if (!user && !isPending) {
      navigate("/");
    }
  }, [user, isPending, navigate]);

  useEffect(() => {
    if (user) {
      fetchUserData();
      fetchNotes();
      
      // Check if this is a new user
      if (location.state?.isNewUser) {
        setShowWelcomeMessage(true);
        // Clear the state to prevent showing again on refresh
        navigate(location.pathname, { replace: true });
      }
    }
  }, [user, location.state, navigate]);

  const fetchUserData = async () => {
    try {
      const response = await fetch("/api/users/me");
      if (response.ok) {
        const userData = await response.json();
        setUserWithTenant(userData);
      }
    } catch (error) {
      console.error("Failed to fetch user data:", error);
    }
  };

  const fetchNotes = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/notes");
      if (response.ok) {
        const data: NotesResponse = await response.json();
        setNotes(data.notes);
        setNoteLimit(data.limit);
      }
    } catch (error) {
      console.error("Failed to fetch notes:", error);
    } finally {
      setLoading(false);
    }
  };

  const createNote = async () => {
    if (!newNote.title.trim()) return;

    try {
      setCreating(true);
      const response = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newNote),
      });

      if (response.ok) {
        await fetchNotes();
        setNewNote({ title: "", content: "" });
        setShowCreateModal(false);
      } else {
        const error = await response.json();
        alert(error.error || "Failed to create note");
      }
    } catch (error) {
      console.error("Failed to create note:", error);
    } finally {
      setCreating(false);
    }
  };

  const updateNote = async (id: number, updates: UpdateNoteRequest) => {
    try {
      const response = await fetch(`/api/notes/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });

      if (response.ok) {
        await fetchNotes();
        setEditingNote(null);
      }
    } catch (error) {
      console.error("Failed to update note:", error);
    }
  };

  const deleteNote = async (id: number) => {
    if (!confirm("Are you sure you want to delete this note?")) return;

    try {
      const response = await fetch(`/api/notes/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        await fetchNotes();
      }
    } catch (error) {
      console.error("Failed to delete note:", error);
    }
  };

  const upgradeTenant = async () => {
    if (!userWithTenant) return;

    try {
      const response = await fetch(`/api/tenants/${userWithTenant.tenant_slug}/upgrade`, {
        method: "POST",
      });

      if (response.ok) {
        await fetchUserData();
        await fetchNotes();
        alert("Successfully upgraded to Pro plan!");
      } else {
        const error = await response.json();
        alert(error.error || "Failed to upgrade");
      }
    } catch (error) {
      console.error("Failed to upgrade:", error);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  if (isPending || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="animate-pulse">
          <div className="w-8 h-8 bg-white/20 rounded-lg"></div>
        </div>
      </div>
    );
  }

  if (!userWithTenant) {
    return null;
  }

  const isAtLimit = noteLimit && notes.length >= noteLimit;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <header className="border-b border-white/10 bg-black/20 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-pink-400 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Notecraft</h1>
                <p className="text-sm text-gray-300">{userWithTenant.tenant_name}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 px-3 py-2 bg-white/5 rounded-lg border border-white/10">
                {userWithTenant.tenant_plan === 'pro' ? (
                  <Crown className="w-4 h-4 text-yellow-400" />
                ) : (
                  <Users className="w-4 h-4 text-gray-400" />
                )}
                <span className="text-sm text-white capitalize">{userWithTenant.tenant_plan}</span>
              </div>
              
              <div className="text-sm text-gray-300">
                {userWithTenant.role === 'admin' ? '👑 Admin' : '👤 Member'}
              </div>
              
              <button
                onClick={handleLogout}
                className="p-2 text-gray-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-8">
        {/* Welcome Message for New Users */}
        {showWelcomeMessage && (
          <div className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/30 rounded-lg p-6 mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-green-300 mb-2">🎉 Welcome to Notecraft!</h3>
                <p className="text-green-200">
                  Your account has been created successfully. You can now start creating notes and collaborating with your team.
                </p>
              </div>
              <button
                onClick={() => setShowWelcomeMessage(false)}
                className="text-green-300 hover:text-green-200 text-xl"
              >
                ×
              </button>
            </div>
          </div>
        )}
        
        {/* Stats and Actions */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-3xl font-bold text-white">Your Notes</h2>
              <p className="text-gray-300 mt-1">
                {notes.length} {noteLimit ? `of ${noteLimit}` : ''} notes
                {userWithTenant.tenant_plan === 'free' && (
                  <span className="ml-2 px-2 py-1 bg-yellow-500/20 text-yellow-300 text-xs rounded-full">
                    Free Plan
                  </span>
                )}
              </p>
            </div>
            
            <div className="flex items-center space-x-3">
              {userWithTenant.tenant_plan === 'free' && userWithTenant.role === 'admin' && (
                <button
                  onClick={upgradeTenant}
                  className="px-4 py-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-lg hover:from-yellow-600 hover:to-orange-600 transition-all duration-300 flex items-center space-x-2"
                >
                  <Crown className="w-4 h-4" />
                  <span>Upgrade to Pro</span>
                </button>
              )}
              
              <button
                onClick={() => setShowCreateModal(true)}
                disabled={!!isAtLimit}
                className={`px-4 py-2 rounded-lg flex items-center space-x-2 transition-all duration-300 ${
                  isAtLimit 
                    ? 'bg-gray-600 text-gray-400 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600 hover:scale-105'
                }`}
              >
                <Plus className="w-4 h-4" />
                <span>New Note</span>
              </button>
            </div>
          </div>

          {isAtLimit && userWithTenant.tenant_plan === 'free' && (
            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 mb-6">
              <p className="text-yellow-300">
                📝 You've reached the free plan limit of 3 notes. 
                {userWithTenant.role === 'admin' && (
                  <button
                    onClick={upgradeTenant}
                    className="ml-2 text-yellow-200 underline hover:text-white"
                  >
                    Upgrade to Pro for unlimited notes.
                  </button>
                )}
              </p>
            </div>
          )}
        </div>

        {/* Notes Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {notes.map((note) => (
            <div
              key={note.id}
              className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all duration-300 group"
            >
              <div className="flex items-start justify-between mb-4">
                <h3 className="text-lg font-semibold text-white group-hover:text-purple-200 transition-colors">
                  {note.title}
                </h3>
                <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => setEditingNote(note)}
                    className="p-1 text-gray-400 hover:text-purple-400 rounded"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => deleteNote(note.id)}
                    className="p-1 text-gray-400 hover:text-red-400 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              {note.content && (
                <p className="text-gray-300 text-sm mb-4 line-clamp-3">
                  {note.content}
                </p>
              )}
              
              <div className="text-xs text-gray-500">
                {new Date(note.created_at).toLocaleDateString()}
              </div>
            </div>
          ))}

          {notes.length === 0 && (
            <div className="col-span-full text-center py-12">
              <FileText className="w-16 h-16 text-gray-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">No notes yet</h3>
              <p className="text-gray-400">Create your first note to get started</p>
            </div>
          )}
        </div>
      </div>

      {/* Create Note Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-800 border border-white/10 rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-xl font-semibold text-white mb-4">Create New Note</h3>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Note title"
                value={newNote.title}
                onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <textarea
                placeholder="Note content (optional)"
                value={newNote.content}
                onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
                rows={4}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
              />
            </div>
            <div className="flex items-center justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 text-gray-300 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={createNote}
                disabled={creating || !newNote.title.trim()}
                className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {creating ? "Creating..." : "Create Note"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Note Modal */}
      {editingNote && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-800 border border-white/10 rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-xl font-semibold text-white mb-4">Edit Note</h3>
            <div className="space-y-4">
              <input
                type="text"
                value={editingNote.title}
                onChange={(e) => setEditingNote({ ...editingNote, title: e.target.value })}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <textarea
                value={editingNote.content || ''}
                onChange={(e) => setEditingNote({ ...editingNote, content: e.target.value || null })}
                rows={4}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
              />
            </div>
            <div className="flex items-center justify-end space-x-3 mt-6">
              <button
                onClick={() => setEditingNote(null)}
                className="px-4 py-2 text-gray-300 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => updateNote(editingNote.id, { title: editingNote.title, content: editingNote.content || undefined })}
                className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all duration-300"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
