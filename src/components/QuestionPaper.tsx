import React, { useState, useEffect } from "react";
import { FileText, Plus, BrainCircuit, Download, Loader2, Clock, ExternalLink } from "lucide-react";
import {
  getQuotaStatus,
  onQuotaStatusChange,
  resetQuotaStatus,
  generateQuestionPaper,
} from "../../geminiService";
import { userDataService } from "../services/userData";
import type { QuestionPaper } from "../types";

const QuestionPaperGenerator: React.FC = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [subject, setSubject] = useState("Science");
  const [chapter, setChapter] = useState(() => localStorage.getItem("studysync_paper_topic") || "");
  const [difficulty, setDifficulty] = useState("medium");
  const [currentPaper, setCurrentPaper] = useState<QuestionPaper | null>(() => {
    try {
      const stored = localStorage.getItem("studysync_current_paper");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  // Persist state
  useEffect(() => {
    if (currentPaper) {
      localStorage.setItem("studysync_current_paper", JSON.stringify(currentPaper));
    } else {
      localStorage.removeItem("studysync_current_paper");
    }
  }, [currentPaper]);

  useEffect(() => {
    localStorage.setItem("studysync_paper_topic", chapter);
  }, [chapter]);
  const [quotaStatus, setQuotaStatus] = useState(getQuotaStatus());

  useEffect(() => {
    const unsubscribe = onQuotaStatusChange(() => {
      setQuotaStatus(getQuotaStatus());
    });
    return () => {
      unsubscribe();
    };
  }, []);

  const handleResetQuota = () => {
    if (confirm("Only reset if you have updated your API key (or if using a different one). Continue?")) {
      resetQuotaStatus();
    }
  };

  const handleGenerate = async () => {
    if (!chapter.trim()) return;
    setIsGenerating(true);
    try {
      const result = await generateQuestionPaper(subject, chapter, difficulty);
      const newPaper: QuestionPaper = {
        id: Date.now().toString(),
        subject,
        chapter,
        difficulty,
        questions: result.questions || [],
        createdAt: new Date().toLocaleDateString(),
      };
      setCurrentPaper(newPaper);
      userDataService.incrementTests();
      userDataService.addStudyHours(15); // Assume 15 mins per test
    } catch (error: any) {
      console.error(error);
      const msg = error?.message || "";
      if (msg.includes("QUOTA_EXHAUSTED")) {
        // UI updates automatically via listener
        alert("Daily Quota Exhausted. Please check the warning above.");
      } else {
        alert("Error generating question paper: " + msg);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Quota Status Warning */}
      {quotaStatus.isExhausted && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 animate-fadeIn">
          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="text-sm font-bold text-amber-900 mb-1">
                Daily Quota Exceeded
              </h4>
              <p className="text-sm text-amber-800 mb-3">
                Your free tier API quota has been exhausted. The quota will
                reset in approximately{" "}
                <strong>{quotaStatus.hoursUntilReset} hours</strong>.
              </p>
              <div className="flex flex-wrap gap-2">
                <a
                  href="https://ai.google.dev/gemini-api/docs/rate-limits"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:text-amber-900 transition-colors"
                >
                  Learn about quotas
                  <ExternalLink className="w-3 h-3" />
                </a>
                <span className="text-amber-400">•</span>
                <button
                  onClick={handleResetQuota}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:text-amber-900 transition-colors"
                >
                  Reset Quota (Updated Key)
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {!currentPaper ? (
        <div className="space-y-8 animate-fadeIn">
          <header>
            <h1 className="text-3xl font-bold text-gray-900">
              Question Paper Generator
            </h1>
            <p className="text-gray-500 mt-2">
              Generate tailored practice tests using our subject-specific AI
              models.
            </p>
          </header>

          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-xl">
            {/* ... form content ... */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Select Subject
                  </label>
                  <select
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                  >
                    <option value="Science">Science</option>
                    <option value="Maths">Maths</option>
                    <option value="English">English</option>
                    <option value="History">History</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Topic or Chapter Name
                  </label>
                  <input
                    type="text"
                    placeholder="E.g., Periodic Table, Algebra..."
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
                    value={chapter}
                    onChange={(e) => setChapter(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Difficulty Level
                  </label>
                  <div className="flex gap-2">
                    {["easy", "medium", "hard"].map((lvl) => (
                      <button
                        key={lvl}
                        onClick={() => setDifficulty(lvl)}
                        className={`
                          flex-1 py-3 rounded-xl text-xs font-bold uppercase tracking-wider border-2 transition-all
                          ${
                            difficulty === lvl
                              ? "bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-200"
                              : "bg-white border-gray-100 text-gray-500 hover:border-indigo-200"
                          }
                        `}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-indigo-50/50 rounded-2xl p-6 flex flex-col items-center justify-center text-center space-y-4">
                <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center">
                  <BrainCircuit className="w-8 h-8 text-indigo-600" />
                </div>
                <div>
                  <h4 className="font-bold text-indigo-900">
                    AI Intelligent Selection
                  </h4>
                  <p className="text-sm text-indigo-700 mt-1">
                    Our AI analyzes past patterns and standard curriculums to
                    select the best questions for your level.
                  </p>
                </div>
                <button
                  onClick={handleGenerate}
                  disabled={isGenerating || !chapter || quotaStatus.isExhausted}
                  className="w-full bg-indigo-600 text-white font-bold py-4 rounded-xl hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-indigo-100 disabled:cursor-not-allowed"
                >
                  {isGenerating ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : quotaStatus.isExhausted ? (
                    <>
                      <Clock className="w-5 h-5" />
                      Quota Exceeded
                    </>
                  ) : (
                    <>
                      <FileText className="w-5 h-5" />
                      Generate Paper
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6 animate-fadeIn">
          {/* ... result view ... */}
          <div className="flex items-center justify-between no-print">
            <button
              onClick={() => setCurrentPaper(null)}
              className="text-sm font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
            >
              <Plus className="w-4 h-4 rotate-45" />
              Generate Another
            </button>
            <div className="flex gap-2">
              <button
                onClick={() => window.print()}
                className="bg-white border border-gray-200 text-gray-700 px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-gray-50 flex items-center gap-2 shadow-sm"
              >
                <Download className="w-4 h-4" />
                Download PDF
              </button>
            </div>
          </div>

          <div className="bg-white border border-gray-200 p-8 sm:p-12 rounded-3xl shadow-sm print:border-none print:shadow-none print:p-0">
            <div className="text-center border-b pb-8 mb-8 border-gray-100">
              <h2 className="text-2xl font-black uppercase tracking-tight text-gray-900">
                Practice Question Paper
              </h2>
              <div className="flex items-center justify-center gap-4 mt-3 text-sm font-medium text-gray-500 uppercase">
                <span>
                  Subject:{" "}
                  <b className="text-gray-900">{currentPaper.subject}</b>
                </span>
                <span>
                  Topic: <b className="text-gray-900">{currentPaper.chapter}</b>
                </span>
                <span>
                  Difficulty:{" "}
                  <b className="text-gray-900">{currentPaper.difficulty}</b>
                </span>
              </div>
            </div>

            <div className="space-y-12">
              {/* Section 1: MCQs */}
              <section>
                <h3 className="text-lg font-black text-indigo-600 uppercase tracking-widest mb-6 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-xs">
                    A
                  </span>
                  Multiple Choice Questions
                </h3>
                <div className="space-y-8">
                  {currentPaper.questions
                    .filter((q) => q.type === "mcq")
                    .map((q, idx) => (
                      <div key={idx} className="space-y-3">
                        <p className="font-bold text-gray-900 flex gap-4">
                          <span className="text-indigo-300">Q{idx + 1}.</span>
                          {q.text}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pl-11">
                          {q.options?.map((opt, oIdx) => (
                            <div
                              key={oIdx}
                              className="text-sm text-gray-600 border border-gray-100 p-3 rounded-xl bg-gray-50/30"
                            >
                              {String.fromCharCode(65 + oIdx)}. {opt}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                </div>
              </section>

              {/* Section 2: Short & Long */}
              <section>
                <h3 className="text-lg font-black text-indigo-600 uppercase tracking-widest mb-6 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-xs">
                    B
                  </span>
                  Descriptive Questions
                </h3>
                <div className="space-y-8">
                  {currentPaper.questions
                    .filter((q) => q.type !== "mcq")
                    .map((q, idx) => (
                      <div key={idx} className="space-y-4">
                        <p className="font-bold text-gray-900 flex gap-4">
                          <span className="text-indigo-300">Q{idx + 1}.</span>
                          {q.text}
                        </p>
                        <div className="h-24 w-full border-b border-gray-100 border-dashed print:block hidden" />
                      </div>
                    ))}
                </div>
              </section>
            </div>

            <div className="mt-16 pt-8 border-t border-gray-100 text-center text-[10px] text-gray-400 font-bold uppercase tracking-widest">
              Generated by StudySync Intelligent Systems • For Educational Use
              Only
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuestionPaperGenerator;
