import React, { useState, useEffect } from "react";
import {
  Search,
  FileText,
  Brain,
  Download,
  BookMarked,
  MoreVertical,
  Upload,
  Sparkles,
  Loader2,
  AlertCircle,
  Clock,
  ExternalLink,
} from "lucide-react";
import type { Note } from "../types";
import {
  generateAINotes,
  getQuotaStatus,
  onQuotaStatusChange,
  resetQuotaStatus,
} from "../../geminiService";
import { userDataService } from "../services/userData";

interface NotesModuleProps {
  notes: Note[];
  setNotes: (notes: Note[]) => void;
  onRead: (note: Note) => void;
}

const NotesModule: React.FC<NotesModuleProps> = ({
  notes,
  setNotes,
  onRead,
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [topic, setTopic] = useState("");
  const [subject, setSubject] = useState("Science");
  const [filter, setFilter] = useState("");
  const [quotaStatus, setQuotaStatus] = useState(getQuotaStatus());
  const [error, setError] = useState<string | null>(null);

  const handleResetQuota = () => {
    if (confirm("Only reset if you have updated your API key (or if using a different one). Continue?")) {
      resetQuotaStatus();
      setError(null);
    }
  };

  useEffect(() => {
    // Subscribe to quota status changes
    const unsubscribe = onQuotaStatusChange(() => {
      setQuotaStatus(getQuotaStatus());
    });

    // Update quota status every minute
    const interval = setInterval(() => {
      setQuotaStatus(getQuotaStatus());
    }, 60000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, []);

  const handleGenerate = async () => {
    if (!topic.trim()) {
      setError("Please enter a topic to generate notes.");
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const content = await generateAINotes(topic, subject);
      const newNote: Note = {
        id: Date.now().toString(),
        title: topic,
        content: content || "No content generated.",
        subject,
        chapter: "AI Generated",
        type: "ai",
        date: new Date().toLocaleDateString(),
        tags: ["AI Generated", subject],
        isBookmarked: false,
      };
      setNotes([newNote, ...notes]);
      // Update global stats
      userDataService.incrementNotes();
      setTopic("");
      setError(null);
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";

      console.error("Error generating notes:", errorMessage);

      // Parse error type
      if (errorMessage.includes("QUOTA_EXHAUSTED")) {
        setError(
          "Daily quota exceeded. Please wait for reset or upgrade your plan."
        );
        setQuotaStatus(getQuotaStatus()); // Update status immediately
      } else if (errorMessage.includes("RATE_LIMITED")) {
        setError(
          "You're making requests too quickly. Please wait a moment and try again."
        );
      } else if (errorMessage.includes("API_KEY_MISSING")) {
        setError(
          "API key is missing. Please add VITE_API_KEY to your .env file."
        );
      } else if (
        errorMessage.includes("Failed to fetch") ||
        errorMessage.includes("NetworkError")
      ) {
        setError(
          "Network connection error. Please check your internet and try again."
        );
      } else {
        setError(
          "Failed to generate notes. Please check your API key and try again."
        );
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      setError(null);
      // Simulate upload
      setTimeout(() => {
        const newNote: Note = {
          id: Date.now().toString(),
          title: file.name,
          content:
            "Uploaded file preview not available in this demo. Imagine the PDF content here.",
          subject: "General",
          chapter: "Uploaded",
          type: file.type.includes("pdf") ? "pdf" : "image",
          date: new Date().toLocaleDateString(),
          tags: ["Manual Upload"],
          isBookmarked: false,
        };
        setNotes([newNote, ...notes]);
        setIsUploading(false);
      }, 1500);
    }
  };

  const filteredNotes = notes.filter(
    (n) =>
      n.title.toLowerCase().includes(filter.toLowerCase()) ||
      n.subject.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-gray-900">Study Materials</h2>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search notes..."
              className="pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none w-full md:w-64"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
          </div>
          <label className="flex items-center justify-center gap-2 bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-colors cursor-pointer">
            <Upload className="w-4 h-4" />
            Upload
            <input
              type="file"
              className="hidden"
              onChange={handleFileUpload}
              accept=".pdf,image/*"
            />
          </label>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-medium text-red-800">{error}</p>
          </div>
          <button
            onClick={() => setError(null)}
            className="text-red-400 hover:text-red-600 transition-colors"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>
      )}

      {/* Quota Status Warning */}
      {quotaStatus.isExhausted && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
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
                <a
                  href="https://ai.google.dev/pricing"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:text-amber-900 transition-colors"
                >
                  Upgrade plan
                  <ExternalLink className="w-3 h-3" />
                </a>
                <span className="text-amber-400">•</span>
                <button
                  onClick={handleResetQuota}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:text-amber-900 transition-colors"
                >
                  IMMEDIATE RESETER (Debug)
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AI Generator Box */}
      <div className="bg-linear-to-br from-indigo-600 to-violet-700 rounded-3xl p-8 text-white shadow-xl shadow-indigo-100">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-6 h-6" />
          <h3 className="text-xl font-bold">Notes Generator</h3>
        </div>
        <p className="text-indigo-100 mb-6 max-w-xl">
          Enter a topic and let our advanced AI research and summarize the key
          concepts for you. Simple language, exam-focused points.
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            placeholder="E.g., Quantum Mechanics, Photosynthesis..."
            className="flex-1 bg-white/10 border border-white/20 rounded-xl px-4 py-3 placeholder-white/50 text-white focus:bg-white/20 outline-none"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === "Enter" && !quotaStatus.isExhausted && !isGenerating) {
                handleGenerate();
              }
            }}
          />
          <select
            className="bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:bg-white/20 outline-none"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          >
            <option className="text-gray-900" value="Science">
              Science
            </option>
            <option className="text-gray-900" value="History">
              History
            </option>
            <option className="text-gray-900" value="Maths">
              Maths
            </option>
            <option className="text-gray-900" value="English">
              English
            </option>
          </select>
          <button
            onClick={handleGenerate}
            disabled={isGenerating || !topic.trim() || quotaStatus.isExhausted}
            className="bg-white text-indigo-700 font-bold px-8 py-3 rounded-xl hover:bg-indigo-50 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Generating...
              </>
            ) : quotaStatus.isExhausted ? (
              <>
                <Clock className="w-5 h-5" />
                Quota Exceeded
              </>
            ) : (
              <>
                <Brain className="w-5 h-5" />
                Generate
              </>
            )}
          </button>
        </div>
      </div>

      {/* Notes Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {isUploading && (
          <div className="bg-white p-6 rounded-2xl border border-dashed border-indigo-300 flex flex-col items-center justify-center gap-3 animate-pulse">
            <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
            <p className="text-sm font-medium text-gray-500">
              Uploading note...
            </p>
          </div>
        )}
        {filteredNotes.length === 0 && !isUploading && (
          <div className="col-span-full text-center py-12">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
              <FileText className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No notes yet
            </h3>
            <p className="text-gray-500 text-sm">
              Generate AI notes or upload your study materials to get started.
            </p>
          </div>
        )}
        {filteredNotes.map((note) => (
          <div
            key={note.id}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all group overflow-hidden"
          >
            <div className="p-5">
              <div className="flex items-center justify-between mb-4">
                <div
                  className={`
                  w-10 h-10 rounded-xl flex items-center justify-center
                  ${note.type === "ai" ? "bg-purple-100 text-purple-600" : "bg-blue-100 text-blue-600"}
                `}
                >
                  {note.type === "ai" ? (
                    <Brain className="w-5 h-5" />
                  ) : (
                    <FileText className="w-5 h-5" />
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <button className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                    <BookMarked
                      className={`w-4 h-4 ${note.isBookmarked ? "fill-indigo-600 text-indigo-600" : ""}`}
                    />
                  </button>
                  <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg">
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <h4 className="font-bold text-gray-900 line-clamp-1 mb-1">
                {note.title}
              </h4>
              <p className="text-xs text-gray-500 font-medium">
                {note.subject} • {note.date}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {note.tags.map((tag, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded-md text-[10px] font-bold uppercase tracking-wider"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <div className="border-t border-gray-50 p-4 bg-gray-50/50 flex items-center gap-2">
              <button
                onClick={() => onRead(note)}
                className="flex-1 bg-white border border-gray-200 text-gray-700 text-xs font-bold py-2 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Read
              </button>
              <button className="p-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                <Download className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default NotesModule;