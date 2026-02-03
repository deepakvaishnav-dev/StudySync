import React from "react";
import {
  LayoutDashboard,
  BookOpen,
  FileText,
  Calendar,
  BrainCircuit,
  UserCircle,
  X,
} from "lucide-react";
import { ViewMode } from "../types";

interface SidebarProps {
  currentView: ViewMode;
  setView: (view: ViewMode) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  setView,
  isOpen,
  setIsOpen,
}) => {
  const menuItems = [
    { id: ViewMode.Dashboard, label: "Dashboard", icon: LayoutDashboard },
    { id: ViewMode.Notes, label: "My Notes", icon: BookOpen },
    { id: ViewMode.Papers, label: "Question Papers", icon: FileText },
    { id: ViewMode.Planner, label: "Study Planner", icon: Calendar },
    { id: ViewMode.Assessment, label: "Self Assessment", icon: BrainCircuit },
    { id: ViewMode.Profile, label: "Profile", icon: UserCircle },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
        fixed top-0 left-0 h-full bg-white border-r border-gray-200 z-50 transition-transform duration-300 w-64
        ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
      `}
      >
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <BookOpen className="text-white w-5 h-5" />
            </div>
            <span className="text-xl font-bold text-gray-900 tracking-tight">
              StudySync
            </span>
          </div>
          <button onClick={() => setIsOpen(false)} className="lg:hidden">
            <X className="w-6 h-6" />
          </button>
        </div>

        <nav className="mt-4 px-4 space-y-1">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setView(item.id);
                if (window.innerWidth < 1024) setIsOpen(false);
              }}
              className={`
                w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all
                ${
                  currentView === item.id
                    ? "bg-indigo-50 text-indigo-700 font-semibold"
                    : "text-gray-600 hover:bg-gray-50"
                }
              `}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 w-full p-6">
          <div className="bg-indigo-600 rounded-2xl p-4 text-white">
            <p className="text-xs font-medium opacity-80 mb-1">PRO PLAN</p>
            <p className="text-sm font-bold mb-3">Unlimited AI Notes</p>
            <button className="w-full bg-white text-indigo-600 text-xs font-bold py-2 rounded-lg hover:bg-indigo-50 transition-colors">
              Upgrade Now
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
