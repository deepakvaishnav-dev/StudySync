import React from "react";
import {
  BookOpen,
  Download,
  LogIn,
  Sparkles,
  Star,
  Shield,
  Zap,
} from "lucide-react";

interface HomepageProps {
  onLoginClick: () => void;
  onInstallClick: () => void;
  showInstallButton: boolean;
}

const Homepage: React.FC<HomepageProps> = ({
  onLoginClick,
  onInstallClick,
  showInstallButton,
}) => {
  return (
    <div className="min-h-screen bg-linear-to-br from-indigo-50 via-purple-50 to-pink-50 relative overflow-hidden">
      {/* Background Blobs */}
      <div className="absolute top-0 left-0 w-125 h-125 bg-indigo-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob" />
      <div className="absolute top-0 right-0 w-125 h-125 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000" />
      <div className="absolute -bottom-32 left-20 w-125 h-125 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000" />

      {/* Navbar */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-linear-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
            <BookOpen className="text-white w-6 h-6" />
          </div>
          <span className="text-2xl font-black text-slate-900 tracking-tight">
            StudySync
          </span>
        </div>
        <div>
          <button
            onClick={onLoginClick}
            className="group px-6 py-2.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 hover:border-indigo-200 hover:text-indigo-600 hover:shadow-lg transition-all flex items-center gap-2"
          >
            <LogIn className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            Login
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-12 pb-20 lg:pt-20 lg:pb-32">
        <div className="text-center max-w-4xl mx-auto space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/60 backdrop-blur-md rounded-full border border-white/50 shadow-sm animate-fade-in-up">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span className="text-sm font-bold text-slate-600">
              The Ultimate Student Companion
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-8xl font-black text-slate-900 leading-tight tracking-tight animate-fade-in-up delay-100">
            Master Your <br />
            <span className="text-transparent bg-clip-text bg-linear-to-r from-indigo-600 via-purple-600 to-pink-600">
              Academic Journey
            </span>
          </h1>

          <p className="text-base sm:text-lg md:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed animate-fade-in-up delay-200">
            Organize your studies, generate AI-powered tests, and track your
            progress with beautiful analytics. Everything you need to excel, all
            in one place.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up delay-300 pt-8">
            <button
              onClick={onLoginClick}
              className="w-full sm:w-auto px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold text-lg hover:bg-slate-800 hover:scale-105 transition-all shadow-xl flex items-center justify-center gap-2"
            >
              Get Started Now
              <Zap className="w-5 h-5 fill-current" />
            </button>

            {showInstallButton && (
              <button
                onClick={onInstallClick}
                className="w-full sm:w-auto px-8 py-4 bg-white text-indigo-600 border-2 border-indigo-100 rounded-2xl font-bold text-lg hover:border-indigo-200 hover:bg-indigo-50 hover:scale-105 transition-all shadow-lg flex items-center justify-center gap-2"
              >
                <Download className="w-5 h-5" />
                Install App
              </button>
            )}
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-4 sm:gap-6 mt-16 sm:mt-24 animate-fade-in-up delay-500">
          {[
            {
              icon: Zap,
              title: "AI-Powered Learning",
              desc: "Generate custom quizzes and summaries instantly with advanced AI models.",
              color: "text-amber-500",
              bg: "bg-amber-50",
            },
            {
              icon: Shield,
              title: "Progress Tracking",
              desc: "Visualize your growth with detailed analytics and weekly performance reports.",
              color: "text-emerald-500",
              bg: "bg-emerald-50",
            },
            {
              icon: Star,
              title: "Smart Planning",
              desc: "Organize your study schedule and never miss a deadline again.",
              color: "text-purple-500",
              bg: "bg-purple-50",
            },
          ].map((feature, i) => (
            <div
              key={i}
              className="bg-white/80 backdrop-blur-xl p-8 rounded-3xl border border-white/50 shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all"
            >
              <div
                className={`w-14 h-14 ${feature.bg} rounded-2xl flex items-center justify-center mb-6`}
              >
                <feature.icon className={`w-7 h-7 ${feature.color}`} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">
                {feature.title}
              </h3>
              <p className="text-slate-600 leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </main>

      <style>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.8s ease-out forwards;
          opacity: 0;
          transform: translateY(20px);
        }
        .delay-100 { animation-delay: 0.1s; }
        .delay-200 { animation-delay: 0.2s; }
        .delay-300 { animation-delay: 0.3s; }
        .delay-500 { animation-delay: 0.5s; }
        
        @keyframes fadeInUp {
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

export default Homepage;
