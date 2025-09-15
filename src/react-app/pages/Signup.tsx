import { useAuth } from "@getmocha/users-service/react";
import { useEffect } from "react";
import { useNavigate } from "react-router";
import { FileText, CheckCircle, ArrowRight, Users, Shield } from "lucide-react";

export default function Signup() {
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
        <button
          onClick={() => navigate("/")}
          className="px-4 py-2 text-white hover:text-purple-200 transition-colors"
        >
          ← Back to Home
        </button>
      </nav>

      <div className="relative px-6 lg:px-8 z-10">
        <div className="mx-auto max-w-4xl pt-20 pb-32">
          {/* Hero Section */}
          <div className="text-center mb-16">
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-6xl bg-gradient-to-r from-white via-purple-200 to-pink-200 bg-clip-text text-transparent mb-6">
              Create Your Account
            </h1>
            <p className="text-xl leading-8 text-gray-300 max-w-2xl mx-auto mb-8">
              Join thousands of teams using Notecraft for sophisticated note-taking and collaboration.
              Get started with a free account in seconds.
            </p>
            
            <button
              onClick={redirectToLogin}
              className="group relative px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl text-white font-semibold hover:from-purple-600 hover:to-pink-600 transition-all duration-300 hover:scale-105 shadow-2xl shadow-purple-500/25"
            >
              <span className="flex items-center space-x-2">
                <span>Continue with Google</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </span>
            </button>
            
            <p className="mt-4 text-sm text-gray-400">
              We use Google OAuth for secure, seamless authentication
            </p>
          </div>

          {/* Benefits Grid */}
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 hover:bg-white/10 transition-all duration-300">
              <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl flex items-center justify-center mb-4">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">Instant Setup</h3>
              <p className="text-gray-300">
                Your account is created automatically when you sign in with Google. 
                No forms to fill out, no email verification needed.
              </p>
            </div>
            
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 hover:bg-white/10 transition-all duration-300">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-500 rounded-xl flex items-center justify-center mb-4">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">Secure & Private</h3>
              <p className="text-gray-300">
                Enterprise-grade security with complete data isolation. 
                Your notes are protected with industry-standard encryption.
              </p>
            </div>
            
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 hover:bg-white/10 transition-all duration-300">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-500 rounded-xl flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">Team Ready</h3>
              <p className="text-gray-300">
                Invite team members to your organization. Share notes and collaborate 
                with role-based access control.
              </p>
            </div>
            
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 hover:bg-white/10 transition-all duration-300">
              <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl flex items-center justify-center mb-4">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">Start Free</h3>
              <p className="text-gray-300">
                Begin with 3 free notes and upgrade to Pro anytime for unlimited notes 
                and advanced collaboration features.
              </p>
            </div>
          </div>

          {/* What Happens Next */}
          <div className="mt-16 bg-gradient-to-r from-purple-500/10 to-pink-500/10 backdrop-blur-sm border border-purple-500/30 rounded-2xl p-8">
            <h3 className="text-2xl font-semibold text-white mb-6 text-center">What happens when you sign up?</h3>
            <div className="grid md:grid-cols-3 gap-6 text-center">
              <div>
                <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-lg mx-auto mb-3">
                  1
                </div>
                <h4 className="font-semibold text-white mb-2">Authenticate</h4>
                <p className="text-sm text-purple-200">
                  Sign in securely with your Google account
                </p>
              </div>
              <div>
                <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-lg mx-auto mb-3">
                  2
                </div>
                <h4 className="font-semibold text-white mb-2">Auto-Setup</h4>
                <p className="text-sm text-purple-200">
                  We automatically create your workspace and account
                </p>
              </div>
              <div>
                <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-lg mx-auto mb-3">
                  3
                </div>
                <h4 className="font-semibold text-white mb-2">Start Creating</h4>
                <p className="text-sm text-purple-200">
                  Begin writing notes immediately with your free plan
                </p>
              </div>
            </div>
          </div>

          <div className="mt-12 text-center">
            <p className="text-gray-400">
              Already have an account?{" "}
              <button 
                onClick={() => navigate("/")}
                className="text-purple-400 hover:text-purple-300 underline transition-colors"
              >
                Sign in here
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
