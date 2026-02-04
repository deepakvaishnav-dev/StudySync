import React, { useState } from "react";
import {
  BookOpen,
  ArrowRight,
  Loader2,
  Sparkles,
  GraduationCap,
  Target,
  Zap,
  Eye,
  EyeOff,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { userDataService } from "../services/userData";
import { reportService } from "../services/reportService";

interface LoginProps {
  onLogin: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [parentEmail, setParentEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [grade, setGrade] = useState("Grade 10");
  const [isLoading, setIsLoading] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  const validatePassword = (pass: string): boolean => {
    if (pass.length < 8) {
      setPasswordError("Password must be at least 8 characters");
      return false;
    }
    if (!/(?=.*[a-z])/.test(pass)) {
      setPasswordError("Password must contain a lowercase letter");
      return false;
    }
    if (!/(?=.*[A-Z])/.test(pass)) {
      setPasswordError("Password must contain an uppercase letter");
      return false;
    }
    if (!/(?=.*\d)/.test(pass)) {
      setPasswordError("Password must contain a number");
      return false;
    }
    setPasswordError("");
    return true;
  };

  const getPasswordStrength = (
    pass: string,
  ): { strength: string; color: string; width: string } => {
    if (pass.length === 0) return { strength: "", color: "", width: "0%" };

    let score = 0;
    if (pass.length >= 8) score++;
    if (pass.length >= 12) score++;
    if (/(?=.*[a-z])/.test(pass)) score++;
    if (/(?=.*[A-Z])/.test(pass)) score++;
    if (/(?=.*\d)/.test(pass)) score++;
    if (/(?=.*[@$!%*?&])/.test(pass)) score++;

    if (score <= 2)
      return { strength: "Weak", color: "bg-red-500", width: "33%" };
    if (score <= 4)
      return { strength: "Medium", color: "bg-yellow-500", width: "66%" };
    return { strength: "Strong", color: "bg-green-500", width: "100%" };
  };

  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password.trim()) {
      setPasswordError("All fields are required");
      return;
    }

    if (parentEmail && !validateEmail(parentEmail)) {
      setPasswordError("Please enter a valid parent email");
      return;
    }

    if (!validatePassword(password)) {
      return;
    }

    if (password !== confirmPassword) {
      setPasswordError("Passwords do not match");
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      userDataService.login({
        name,
        email,
        parentEmail,
        grade,
        joinedDate: new Date().toLocaleDateString(),
      });

      // Simulate sending login email (now real)
      reportService.sendLoginSuccessEmail(email, name, parentEmail);

      onLogin();
      setIsLoading(false);
    }, 800);
  };

  const features = [
    { icon: Target, text: "Personalized study plans" },
    { icon: Zap, text: "Smart flashcards & quizzes" },
    { icon: GraduationCap, text: "Track your progress" },
  ];

  return (
    <div className="min-h-screen bg-linear-to-br from-indigo-50 via-purple-50 to-pink-50 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-indigo-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-20 left-1/2 w-72 h-72 bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>
      </div>

      <div className="max-w-6xl w-full grid lg:grid-cols-2 gap-8 items-center relative z-10">
        {/* Left side - Branding & Features */}
        <div className="hidden lg:block space-y-8 px-8">
          <div className="space-y-4">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-14 h-14 bg-linear-to-br from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-xl">
                <BookOpen className="text-white w-7 h-7" />
              </div>
              <h2 className="text-4xl font-black text-gray-900">StudySync</h2>
            </div>
            <h1 className="text-5xl font-black text-gray-900 leading-tight">
              Level up your
              <span className="bg-linear-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                {" "}
                learning journey
              </span>
            </h1>
            <p className="text-xl text-gray-600 leading-relaxed">
              Join thousands of students who are achieving their academic goals
              with AI-powered study tools.
            </p>
          </div>

          <div className="space-y-4">
            {features.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <div
                  key={idx}
                  className="flex items-center gap-4 bg-white/60 backdrop-blur-sm rounded-2xl p-4 border border-white/80 shadow-sm hover:shadow-md transition-all"
                >
                  <div className="w-12 h-12 bg-linear-to-br from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center shrink-0">
                    <Icon className="text-white w-6 h-6" />
                  </div>
                  <p className="text-gray-700 font-semibold text-lg">
                    {feature.text}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-8 pt-4">
            <div className="text-center">
              <div className="text-3xl font-black text-indigo-600">50K+</div>
              <div className="text-sm text-gray-600 font-medium">
                Active Students
              </div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-black text-purple-600">4.9★</div>
              <div className="text-sm text-gray-600 font-medium">
                User Rating
              </div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-black text-pink-600">95%</div>
              <div className="text-sm text-gray-600 font-medium">
                Success Rate
              </div>
            </div>
          </div>
        </div>

        {/* Right side - Login Form */}
        <div className="w-full max-w-md mx-auto lg:mx-0">
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl p-6 sm:p-8 md:p-10 border border-white/50 relative overflow-hidden">
            {/* Decorative linear */}
            <div className="absolute top-0 right-0 w-40 h-40 bg-linear-to-br from-indigo-400 to-purple-400 rounded-full blur-3xl opacity-20 -mr-20 -mt-20" />

            <div className="relative z-10">
              {/* Mobile branding */}
              <div className="lg:hidden text-center mb-8">
                <div className="w-16 h-16 bg-linear-to-br from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <BookOpen className="text-white w-8 h-8" />
                </div>
                <h1 className="text-3xl font-black text-gray-900 mb-2">
                  Welcome to StudySync
                </h1>
                <p className="text-gray-600">
                  Start your learning journey today
                </p>
              </div>

              <div className="hidden lg:block mb-8">
                <div className="flex items-center gap-2 mb-3">
                  <h2 className="text-3xl font-black text-gray-900">
                    Get Started
                  </h2>
                  <Sparkles className="w-6 h-6 text-indigo-600" />
                </div>
                <p className="text-gray-600">Create your account in seconds</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="relative">
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    className={`w-full bg-gray-50/80 border-2 rounded-xl px-4 py-3.5 outline-none transition-all ${
                      focusedField === "name"
                        ? "border-indigo-500 ring-4 ring-indigo-100 bg-white"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onFocus={() => setFocusedField("name")}
                    onBlur={() => setFocusedField(null)}
                  />
                </div>

                <div className="relative">
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    className={`w-full bg-gray-50/80 border-2 rounded-xl px-4 py-3.5 outline-none transition-all ${
                      focusedField === "email"
                        ? "border-indigo-500 ring-4 ring-indigo-100 bg-white"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                    placeholder="your.email@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onFocus={() => setFocusedField("email")}
                    onBlur={() => setFocusedField(null)}
                  />
                </div>

                <div className="relative">
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Parent's Email Address{" "}
                    <span className="text-gray-400 font-normal">
                      (for reports)
                    </span>
                  </label>
                  <input
                    type="email"
                    className={`w-full bg-gray-50/80 border-2 rounded-xl px-4 py-3.5 outline-none transition-all ${
                      focusedField === "parentEmail"
                        ? "border-indigo-500 ring-4 ring-indigo-100 bg-white"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                    placeholder="parent@example.com"
                    value={parentEmail}
                    onChange={(e) => setParentEmail(e.target.value)}
                    onFocus={() => setFocusedField("parentEmail")}
                    onBlur={() => setFocusedField(null)}
                  />
                </div>

                <div className="relative">
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      className={`w-full bg-gray-50/80 border-2 rounded-xl px-4 py-3.5 pr-12 outline-none transition-all ${
                        focusedField === "password"
                          ? "border-indigo-500 ring-4 ring-indigo-100 bg-white"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                      placeholder="Create a strong password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (e.target.value) validatePassword(e.target.value);
                      }}
                      onFocus={() => setFocusedField("password")}
                      onBlur={() => setFocusedField(null)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>

                  {password && (
                    <div className="mt-2">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium text-gray-600">
                          Password strength:
                        </span>
                        <span
                          className={`text-xs font-bold ${
                            getPasswordStrength(password).strength === "Strong"
                              ? "text-green-600"
                              : getPasswordStrength(password).strength ===
                                  "Medium"
                                ? "text-yellow-600"
                                : "text-red-600"
                          }`}
                        >
                          {getPasswordStrength(password).strength}
                        </span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${getPasswordStrength(password).color}`}
                          style={{ width: getPasswordStrength(password).width }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="relative">
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      required
                      className={`w-full bg-gray-50/80 border-2 rounded-xl px-4 py-3.5 pr-12 outline-none transition-all ${
                        focusedField === "confirmPassword"
                          ? "border-indigo-500 ring-4 ring-indigo-100 bg-white"
                          : "border-gray-200 hover:border-gray-300"
                      } ${
                        confirmPassword && password !== confirmPassword
                          ? "border-red-300"
                          : ""
                      }`}
                      placeholder="Re-enter your password"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        if (passwordError === "Passwords do not match")
                          setPasswordError("");
                      }}
                      onFocus={() => setFocusedField("confirmPassword")}
                      onBlur={() => setFocusedField(null)}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                  {confirmPassword && password !== confirmPassword && (
                    <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                      <XCircle className="w-3 h-3" />
                      Passwords do not match
                    </p>
                  )}
                  {confirmPassword && password === confirmPassword && (
                    <p className="mt-1 text-xs text-green-600 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      Passwords match
                    </p>
                  )}
                </div>

                <div className="relative">
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Grade / Education Level
                  </label>
                  <select
                    className={`w-full bg-gray-50/80 border-2 rounded-xl px-4 py-3.5 outline-none transition-all appearance-none cursor-pointer ${
                      focusedField === "grade"
                        ? "border-indigo-500 ring-4 ring-indigo-100 bg-white"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    onFocus={() => setFocusedField("grade")}
                    onBlur={() => setFocusedField(null)}
                  >
                    {[9, 10, 11, 12].map((g) => (
                      <option key={g} value={`Grade ${g}`}>
                        Grade {g}
                      </option>
                    ))}
                    <option value="College">College / University</option>
                  </select>
                  <div className="absolute right-4 top-11 pointer-events-none">
                    <svg
                      className="w-5 h-5 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </div>
                </div>

                {passwordError && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2">
                    <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    <p className="text-sm text-red-600 font-medium">
                      {passwordError}
                    </p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-linear-to-r from-indigo-600 to-purple-600 text-white font-bold py-4 rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-200 disabled:opacity-70 disabled:cursor-not-allowed mt-6 group"
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <span>Start Learning Now</span>
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </form>

              <div className="mt-6 pt-6 border-t border-gray-200">
                <p className="text-center text-xs text-gray-500 leading-relaxed">
                  By creating an account, you agree to our{" "}
                  <a
                    href="#"
                    className="text-indigo-600 hover:text-indigo-700 font-semibold"
                  >
                    Terms of Service
                  </a>{" "}
                  and{" "}
                  <a
                    href="#"
                    className="text-indigo-600 hover:text-indigo-700 font-semibold"
                  >
                    Privacy Policy
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(20px, -50px) scale(1.1); }
          50% { transform: translate(-20px, 20px) scale(0.9); }
          75% { transform: translate(50px, 50px) scale(1.05); }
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
      `}</style>
    </div>
  );
};

export default Login;
