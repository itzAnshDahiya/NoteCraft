import { useAuth } from "@getmocha/users-service/react";
import { useEffect } from "react";
import { useNavigate } from "react-router";
import { FileText, Shield, Users, Zap, ArrowRight, CheckCircle } from "lucide-react";

export default function Home() {
  const { user, isPending, redirectToLogin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user && !isPending) {
      navigate("/dashboard");
    }
  }, [user, isPending, navigate]);

  if (isPending) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="animate-pulse">
          <div className="w-8 h-8 bg-white/20 rounded-lg"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Navigation */}
      <nav className="relative z-10 flex items-center justify-between p-6 lg:px-8">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-pink-400 rounded-lg flex items-center justify-center">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <span className="text-2xl font-bold text-white">Notecraft</span>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={redirectToLogin}
            className="px-4 py-2 text-white hover:text-purple-200 transition-colors"
          >
            Sign In
          </button>
          <button
            onClick={() => navigate("/signup")}
            className="px-6 py-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl text-white hover:from-purple-600 hover:to-pink-600 transition-all duration-300 hover:scale-105"
          >
            Sign Up
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative px-6 lg:px-8 z-10">
        <div className="mx-auto max-w-7xl pt-20 pb-32 sm:pt-32 sm:pb-40">
          <div className="text-center">
            <h1 className="text-5xl font-bold tracking-tight text-white sm:text-7xl bg-gradient-to-r from-white via-purple-200 to-pink-200 bg-clip-text text-transparent">
              Sophisticated Notes
              <br />
              <span className="text-purple-300">for Modern Teams</span>
            </h1>
            <p className="mt-6 text-xl leading-8 text-gray-300 max-w-2xl mx-auto">
              Experience the future of collaborative note-taking with enterprise-grade security, 
              multi-tenant architecture, and beautiful design that scales with your organization.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <button
                onClick={redirectToLogin}
                className="group relative px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl text-white font-semibold hover:from-purple-600 hover:to-pink-600 transition-all duration-300 hover:scale-105 shadow-2xl shadow-purple-500/25"
              >
                <span className="flex items-center space-x-2">
                  <span>Start Free</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </span>
              </button>
              <button
                onClick={redirectToLogin}
                className="px-8 py-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl text-white hover:bg-white/20 transition-all duration-300 hover:scale-105"
              >
                Sign In
              </button>
            </div>
            <p className="mt-4 text-sm text-gray-400 max-w-md mx-auto">
              New users automatically get a free account when signing in with Google
            </p>
          </div>
        </div>

        {/* Floating cards animation - positioned to not interfere with text */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
          <div className="absolute top-1/2 left-8 w-48 h-32 bg-gradient-to-br from-purple-500/8 to-pink-500/8 backdrop-blur-3xl rounded-3xl border border-white/5 animate-float"></div>
          <div className="absolute top-20 right-8 w-40 h-28 bg-gradient-to-br from-blue-500/8 to-purple-500/8 backdrop-blur-3xl rounded-3xl border border-white/5 animate-float-delayed"></div>
          <div className="absolute bottom-32 right-1/4 w-52 h-34 bg-gradient-to-br from-pink-500/8 to-purple-500/8 backdrop-blur-3xl rounded-3xl border border-white/5 animate-float-slow"></div>
          <div className="absolute bottom-20 left-1/4 w-44 h-30 bg-gradient-to-br from-cyan-500/8 to-blue-500/8 backdrop-blur-3xl rounded-3xl border border-white/5 animate-float"></div>
        </div>
      </div>

      {/* Features Section */}
      <div className="relative bg-black/20 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-6 py-24 sm:py-32 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Enterprise-Ready Features
            </h2>
            <p className="mt-6 text-lg leading-8 text-gray-300">
              Built for teams that demand both beauty and functionality
            </p>
          </div>
          <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
            <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-16 lg:max-w-none lg:grid-cols-3">
              <div className="flex flex-col backdrop-blur-sm bg-white/5 border border-white/10 rounded-2xl p-8 hover:bg-white/10 transition-all duration-300">
                <dt className="flex items-center gap-x-3 text-lg font-semibold leading-7 text-white">
                  <Shield className="h-6 w-6 text-purple-400" />
                  Multi-Tenant Security
                </dt>
                <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-gray-300">
                  <p className="flex-auto">
                    Complete data isolation between organizations with enterprise-grade security and compliance.
                  </p>
                </dd>
              </div>
              <div className="flex flex-col backdrop-blur-sm bg-white/5 border border-white/10 rounded-2xl p-8 hover:bg-white/10 transition-all duration-300">
                <dt className="flex items-center gap-x-3 text-lg font-semibold leading-7 text-white">
                  <Users className="h-6 w-6 text-blue-400" />
                  Role-Based Access
                </dt>
                <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-gray-300">
                  <p className="flex-auto">
                    Granular permissions with admin and member roles for perfect organizational control.
                  </p>
                </dd>
              </div>
              <div className="flex flex-col backdrop-blur-sm bg-white/5 border border-white/10 rounded-2xl p-8 hover:bg-white/10 transition-all duration-300">
                <dt className="flex items-center gap-x-3 text-lg font-semibold leading-7 text-white">
                  <Zap className="h-6 w-6 text-yellow-400" />
                  Scalable Plans
                </dt>
                <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-gray-300">
                  <p className="flex-auto">
                    Start free with 3 notes, upgrade to Pro for unlimited collaboration and advanced features.
                  </p>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {/* Pricing Section */}
      <div className="relative py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Simple, Transparent Pricing
            </h2>
          </div>
          <div className="mx-auto mt-16 grid max-w-lg grid-cols-1 items-center gap-y-6 sm:mt-20 sm:gap-y-0 lg:max-w-4xl lg:grid-cols-2">
            {/* Free Plan */}
            <div className="rounded-3xl bg-white/5 backdrop-blur-sm border border-white/10 p-8 ring-1 ring-white/10 sm:mx-8 sm:rounded-b-none sm:p-10 lg:mx-0 lg:rounded-bl-3xl lg:rounded-tr-none">
              <h3 className="text-lg font-semibold leading-8 text-white">Free</h3>
              <p className="mt-4 text-sm leading-6 text-gray-300">Perfect for getting started</p>
              <p className="mt-6 flex items-baseline gap-x-1">
                <span className="text-4xl font-bold tracking-tight text-white">$0</span>
                <span className="text-sm font-semibold leading-6 text-gray-300">/month</span>
              </p>
              <ul role="list" className="mt-8 space-y-3 text-sm leading-6 text-gray-300">
                <li className="flex gap-x-3">
                  <CheckCircle className="h-6 w-5 flex-none text-purple-400" />
                  Up to 3 notes
                </li>
                <li className="flex gap-x-3">
                  <CheckCircle className="h-6 w-5 flex-none text-purple-400" />
                  Basic collaboration
                </li>
                <li className="flex gap-x-3">
                  <CheckCircle className="h-6 w-5 flex-none text-purple-400" />
                  Multi-tenant security
                </li>
              </ul>
            </div>
            {/* Pro Plan */}
            <div className="rounded-3xl bg-gradient-to-r from-purple-500/10 to-pink-500/10 backdrop-blur-sm border border-purple-500/30 p-8 ring-2 ring-purple-500/30 sm:mx-8 sm:rounded-t-none sm:p-10 lg:mx-0 lg:rounded-br-3xl lg:rounded-tl-none">
              <h3 className="text-lg font-semibold leading-8 text-white">Pro</h3>
              <p className="mt-4 text-sm leading-6 text-purple-200">Unlimited everything</p>
              <p className="mt-6 flex items-baseline gap-x-1">
                <span className="text-4xl font-bold tracking-tight text-white">$29</span>
                <span className="text-sm font-semibold leading-6 text-purple-200">/month</span>
              </p>
              <ul role="list" className="mt-8 space-y-3 text-sm leading-6 text-purple-100">
                <li className="flex gap-x-3">
                  <CheckCircle className="h-6 w-5 flex-none text-purple-400" />
                  Unlimited notes
                </li>
                <li className="flex gap-x-3">
                  <CheckCircle className="h-6 w-5 flex-none text-purple-400" />
                  Advanced collaboration
                </li>
                <li className="flex gap-x-3">
                  <CheckCircle className="h-6 w-5 flex-none text-purple-400" />
                  Priority support
                </li>
                <li className="flex gap-x-3">
                  <CheckCircle className="h-6 w-5 flex-none text-purple-400" />
                  API access
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-black/30 backdrop-blur-sm border-t border-white/10">
        <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
          <div className="flex items-center justify-center">
            <div className="flex items-center space-x-2">
              <div className="w-6 h-6 bg-gradient-to-br from-purple-400 to-pink-400 rounded-lg flex items-center justify-center">
                <FileText className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-semibold text-white">Notecraft</span>
            </div>
          </div>
          <p className="mt-4 text-center text-sm text-gray-400">
            © 2024 Notecraft. Sophisticated notes for modern teams.
          </p>
        </div>
      </footer>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(1deg); }
        }
        @keyframes float-delayed {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-15px) rotate(-1deg); }
        }
        @keyframes float-slow {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-10px) rotate(0.5deg); }
        }
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
        .animate-float-delayed {
          animation: float-delayed 8s ease-in-out infinite;
          animation-delay: 2s;
        }
        .animate-float-slow {
          animation: float-slow 10s ease-in-out infinite;
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
}
