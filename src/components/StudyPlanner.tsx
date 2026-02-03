import React, { useState, useMemo } from "react";
import {
  Calendar,
  Plus,
  CheckCircle2,
  Clock,
  Trash2,
  PieChart as PieIcon,
  ChevronRight,
  Filter,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  Legend,
} from "recharts";
import type { StudySession } from "../types";

interface StudyPlannerProps {
  sessions: StudySession[];
  setSessions: React.Dispatch<React.SetStateAction<StudySession[]>>;
}

const StudyPlanner: React.FC<StudyPlannerProps> = ({
  sessions,
  setSessions,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newTopic, setNewTopic] = useState("");
  const [newSubject, setNewSubject] = useState("Science");
  const [newDuration, setNewDuration] = useState(30);
  const [newPriority, setNewPriority] = useState<"low" | "medium" | "high">(
    "medium",
  );

  const stats = useMemo(() => {
    const completed = sessions.filter((s) => s.completed).length;
    const pending = sessions.length - completed;

    return [
      { name: "Completed", value: completed, color: "#4f46e5" },
      { name: "Pending", value: pending, color: "#e5e7eb" },
    ];
  }, [sessions]);

  const addTask = () => {
    if (!newTopic.trim()) return;
    const session: StudySession = {
      id: Date.now().toString(),
      topic: newTopic,
      subject: newSubject,
      duration: newDuration,
      date: new Date().toISOString().split("T")[0],
      completed: false,
      priority: newPriority,
    };
    setSessions([session, ...sessions]);
    setNewTopic("");
    setIsAdding(false);
  };

  const toggleComplete = (id: string) => {
    setSessions(
      sessions.map((s) =>
        s.id === id ? { ...s, completed: !s.completed } : s,
      ),
    );
  };

  const removeTask = (id: string) => {
    setSessions(sessions.filter((s) => s.id !== id));
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Study Planner</h1>
          <p className="text-gray-500">
            Organize your subjects and track your focus hours.
          </p>
        </div>
        <button
          onClick={() => setIsAdding(true)}
          className="flex items-center justify-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all"
        >
          <Plus className="w-5 h-5" />
          Add Study Goal
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Progress Summary */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <PieIcon className="w-5 h-5 text-indigo-600" />
              Goal Progress
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {stats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-50 grid grid-cols-2 gap-4">
              <div className="text-center">
                <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                  Total Goals
                </p>
                <p className="text-2xl font-black text-gray-900">
                  {sessions.length}
                </p>
              </div>
              <div className="text-center">
                <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                  Total Time
                </p>
                <p className="text-2xl font-black text-indigo-600">
                  {Math.floor(
                    sessions.reduce((a, b) => a + b.duration, 0) / 60,
                  )}
                  h {sessions.reduce((a, b) => a + b.duration, 0) % 60}m
                </p>
              </div>
            </div>
          </div>

          <div className="bg-indigo-600 rounded-2xl p-6 text-white shadow-xl shadow-indigo-100">
            <h4 className="font-bold flex items-center gap-2 mb-2">
              <Clock className="w-5 h-5" />
              Next Study Session
            </h4>
            <p className="text-sm text-indigo-100">
              Based on your routine, you should start Mathematics in 15 minutes.
            </p>
            <button className="w-full mt-4 bg-white/20 hover:bg-white/30 text-white text-xs font-bold py-2 rounded-lg transition-colors border border-white/20">
              Set Reminder
            </button>
          </div>
        </div>

        {/* Task List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-bold text-gray-900">
              Today's Schedule
            </h3>
            <div className="flex items-center gap-2">
              <button className="p-2 text-gray-400 hover:text-indigo-600 transition-colors">
                <Filter className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {sessions.length === 0 && !isAdding && (
              <div className="bg-white border-2 border-dashed border-gray-100 rounded-2xl py-12 flex flex-col items-center justify-center text-center px-6">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                  <Calendar className="w-8 h-8 text-gray-300" />
                </div>
                <h4 className="font-bold text-gray-900">No study goals yet</h4>
                <p className="text-sm text-gray-500 max-w-xs mt-1">
                  Start by adding a topic you want to master today!
                </p>
                <button
                  onClick={() => setIsAdding(true)}
                  className="mt-6 text-indigo-600 font-bold text-sm hover:underline"
                >
                  Create your first goal
                </button>
              </div>
            )}

            {isAdding && (
              <div className="bg-white p-6 rounded-2xl border-2 border-indigo-100 shadow-md animate-slideIn">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-400 uppercase">
                      Topic Name
                    </label>
                    <input
                      autoFocus
                      type="text"
                      placeholder="What are we studying?"
                      className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
                      value={newTopic}
                      onChange={(e) => setNewTopic(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-400 uppercase">
                      Subject
                    </label>
                    <select
                      className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
                      value={newSubject}
                      onChange={(e) => setNewSubject(e.target.value)}
                    >
                      <option>Science</option>
                      <option>Maths</option>
                      <option>History</option>
                      <option>English</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-400 uppercase">
                      Duration (mins)
                    </label>
                    <input
                      type="number"
                      className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
                      value={newDuration}
                      onChange={(e) => setNewDuration(Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-400 uppercase">
                      Priority
                    </label>
                    <div className="flex gap-2">
                      {(["low", "medium", "high"] as const).map((p) => (
                        <button
                          key={p}
                          onClick={() => setNewPriority(p)}
                          className={`flex-1 py-3 rounded-xl text-xs font-bold uppercase border transition-all ${newPriority === p ? "bg-indigo-600 border-indigo-600 text-white" : "bg-white border-gray-100 text-gray-500"}`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={addTask}
                    className="flex-1 bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-700 transition-all"
                  >
                    Add to Schedule
                  </button>
                  <button
                    onClick={() => setIsAdding(false)}
                    className="px-6 bg-gray-100 text-gray-600 font-bold py-3 rounded-xl hover:bg-gray-200 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {sessions.map((session) => (
              <div
                key={session.id}
                className={`group bg-white p-4 rounded-2xl border border-gray-100 flex items-center gap-4 transition-all hover:shadow-md ${session.completed ? "opacity-60 grayscale-[0.5]" : ""}`}
              >
                <button
                  onClick={() => toggleComplete(session.id)}
                  className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors ${session.completed ? "bg-green-500 text-white" : "border-2 border-gray-200 text-transparent hover:border-indigo-400"}`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4
                      className={`font-bold text-gray-900 truncate ${session.completed ? "line-through" : ""}`}
                    >
                      {session.topic}
                    </h4>
                    <span
                      className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${
                        session.priority === "high"
                          ? "bg-red-50 text-red-600"
                          : session.priority === "medium"
                            ? "bg-orange-50 text-orange-600"
                            : "bg-green-50 text-green-600"
                      }`}
                    >
                      {session.priority}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-gray-400 mt-1 font-medium">
                    <span className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-indigo-400" />
                      {session.subject}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {session.duration} mins
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => removeTask(session.id)}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors">
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudyPlanner;
