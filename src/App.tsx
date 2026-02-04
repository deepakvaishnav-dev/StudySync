import React, { useState } from "react";
import { ViewMode } from "./types";
import type { Note, StudySession } from "./types";
import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import NotesModule from "./components/NotesModule";
import ReadingMode from "./components/ReadingMode";
import QuestionPaperGenerator from "./components/QuestionPaper";
import StudyPlanner from "./components/StudyPlanner";
import Login from "./components/Login";
import Profile from "./components/Profile";
import { userDataService } from "./services/userData";
import { Menu } from "lucide-react";
import Homepage from "./components/Homepage";
import SelfAssessment from "./components/SelfAssessment";
import { reportService } from "./services/reportService";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => void;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const mockNotes: Note[] = [
  {
    id: "1",
    title: "Cell Biology Fundamentals",
    content:
      "# Cell Biology\n## Introduction\nThe cell is the basic unit of life...\n## Key Concepts\n- Cell Membrane\n- Nucleus\n- Mitochondria\n### Summary\nCells are complex and amazing.",
    subject: "Science",
    chapter: "Unit 1",
    type: "text",
    date: "Oct 24, 2023",
    tags: ["Important", "Science"],
    isBookmarked: true,
  },
  {
    id: "2",
    title: "Linear Algebra Summary",
    content:
      "# Linear Algebra\n## Vectors and Matrices\nStudy of systems of linear equations.",
    subject: "Maths",
    chapter: "Ch 3",
    type: "ai",
    date: "Oct 22, 2023",
    tags: ["Maths"],
    isBookmarked: false,
  },
];

const mockSessions: StudySession[] = [
  {
    id: "s1",
    topic: "Algebra Basics",
    subject: "Maths",
    duration: 45,
    date: new Date().toISOString().split("T")[0],
    completed: true,
    priority: "high",
  },
  {
    id: "s2",
    topic: "World War II Timeline",
    subject: "History",
    duration: 60,
    date: new Date().toISOString().split("T")[0],
    completed: false,
    priority: "medium",
  },
  {
    id: "s3",
    topic: "Verb Tenses",
    subject: "English",
    duration: 30,
    date: new Date().toISOString().split("T")[0],
    completed: false,
    priority: "low",
  },
];

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewMode>(ViewMode.Dashboard);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [readingNote, setReadingNote] = useState<Note | null>(null);
  const [showLogin, setShowLogin] = useState(false);

  // PWA Install State
  // PWA Install State
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showInstallButton, setShowInstallButton] = useState(false);

  React.useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setShowInstallButton(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setShowInstallButton(false);
    }
    setDeferredPrompt(null);
  };

  // Auth State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(
    !!userDataService.getUserProfile(),
  );

  // Listen for auth changes (login/logout from other components)
  React.useEffect(() => {
    const handleAuthChange = () => {
      setIsAuthenticated(!!userDataService.getUserProfile());
    };
    window.addEventListener("user-auth-changed", handleAuthChange);
    return () =>
      window.removeEventListener("user-auth-changed", handleAuthChange);
  }, []);

  // Check for weekly report on auth change
  React.useEffect(() => {
    if (isAuthenticated) {
      reportService.checkAndSendWeeklyReport();
    }
  }, [isAuthenticated]);

  const handleLogin = () => {
    setIsAuthenticated(true);
    setCurrentView(ViewMode.Dashboard);
  };

  const handleLogout = () => {
    userDataService.logout();
    setIsAuthenticated(false);
    setCurrentView(ViewMode.Dashboard);
    setShowLogin(false); // Go back to Homepage on logout
  };

  // Mock data moved outside component to avoid re-creation on render

  // Load initial state from localStorage or fallback to mock data
  const [notes, setNotes] = useState<Note[]>(() => {
    try {
      const stored = localStorage.getItem(
        userDataService.getStorageKey("studysync_notes"),
      );
      return stored ? JSON.parse(stored) : mockNotes;
    } catch {
      return mockNotes;
    }
  });

  const [sessions, setSessions] = useState<StudySession[]>(() => {
    try {
      const stored = localStorage.getItem(
        userDataService.getStorageKey("studysync_sessions"),
      );
      return stored ? JSON.parse(stored) : mockSessions;
    } catch {
      return mockSessions;
    }
  });

  // Persist notes whenever they change
  React.useEffect(() => {
    // Only save if authenticated, or use a default key if allowed for guest (but we want segregation)
    // Actually, userDataService.getStorageKey handles the fallback to base key if no user,
    // but ideally we only save for logged in users or segregate guest.
    // The current implementation of getStorageKey falls back to base key, which is fine.
    localStorage.setItem(
      userDataService.getStorageKey("studysync_notes"),
      JSON.stringify(notes),
    );
  }, [notes, isAuthenticated]); // Add isAuthenticated dependency to ensure key updates if it changes

  // Persist sessions whenever they change
  React.useEffect(() => {
    localStorage.setItem(
      userDataService.getStorageKey("studysync_sessions"),
      JSON.stringify(sessions),
    );
  }, [sessions, isAuthenticated]);

  // Reload data when auth changes
  React.useEffect(() => {
    const loadUserData = () => {
      try {
        const notesKey = userDataService.getStorageKey("studysync_notes");
        const sessionsKey = userDataService.getStorageKey("studysync_sessions");

        const storedNotes = localStorage.getItem(notesKey);
        const storedSessions = localStorage.getItem(sessionsKey);

        // If user is logged in but no data exists, we might want to start empty or with defaults.
        // For now, let's stick to the existing logic: use stored or mock.
        // BUT, for a new user, we probably don't want "mockNotes" from the global scope clogging up their view
        // if we want a clean slate. However, the user request says "new student logs in, they should see all the data clearly"
        // which might imply empty state or onboarding.
        // The request also says "existing users should see their own data".
        // If I look at the mockData, it's static.

        // Refined logic:
        // If stored exists, use it.
        // If not, and it's a new user (segregated key), maybe start empty?
        // The current initialization uses `mockNotes` if nothing is found.
        // That means every new user gets the mock notes. That might be intended as "starter data".
        // I will keep it consistent: update state from the new key.

        setNotes(storedNotes ? JSON.parse(storedNotes) : mockNotes);
        setSessions(storedSessions ? JSON.parse(storedSessions) : mockSessions);
      } catch (error) {
        console.error("Failed to load user data", error);
      }
    };

    window.addEventListener("user-auth-changed", loadUserData);
    return () => window.removeEventListener("user-auth-changed", loadUserData);
  }, []);

  const renderContent = () => {
    switch (currentView) {
      case ViewMode.Dashboard:
        return <Dashboard setView={setCurrentView} />;
      case ViewMode.Notes:
        return (
          <NotesModule
            notes={notes}
            setNotes={setNotes}
            onRead={(note) => setReadingNote(note)}
          />
        );
      case ViewMode.Papers:
        return <QuestionPaperGenerator />;
      case ViewMode.Planner:
        return <StudyPlanner sessions={sessions} setSessions={setSessions} />;
      case ViewMode.Profile:
        return <Profile onLogout={handleLogout} />;
      case ViewMode.Assessment:
        return <SelfAssessment />;
      default:
        return <Dashboard setView={setCurrentView} />;
    }
  };

  if (!isAuthenticated) {
    if (showLogin) {
      return <Login onLogin={handleLogin} />;
    }
    return (
      <Homepage
        onLoginClick={() => setShowLogin(true)}
        onInstallClick={handleInstallClick}
        showInstallButton={showInstallButton}
      />
    );
  }

  return (
    <div className="min-h-screen flex bg-gray-50 pb-safe">
      {!isAuthenticated ? (
        <Login onLogin={handleLogin} />
      ) : (
        <>
          <Sidebar
            currentView={currentView}
            setView={setCurrentView}
            isOpen={isSidebarOpen}
            setIsOpen={setIsSidebarOpen}
          />

          {/* Mobile Header */}
          <div className="lg:hidden fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-md border-b border-gray-200 z-40 px-4 py-3 flex items-center justify-between pt-safe">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-3 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <Menu className="w-7 h-7 text-gray-700" />
            </button>
            <h1 className="text-lg font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              StudySync
            </h1>
            <div className="w-10" /> {/* Spacer for centering */}
          </div>

          <main className="flex-1 lg:ml-64 p-3 sm:p-4 md:p-8 lg:p-12 pt-20 lg:pt-8">
            {renderContent()}
          </main>
        </>
      )}

      {/* Fullscreen Reading Mode overlay */}
      {readingNote && (
        <ReadingMode note={readingNote} onBack={() => setReadingNote(null)} />
      )}
    </div>
  );
};

export default App;
