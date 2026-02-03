import React from "react";
import { BookOpen, Clock, CheckCircle2, TrendingUp, Plus } from "lucide-react";
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";
import { ViewMode } from "../types";

interface DashboardProps {
  setView: (view: ViewMode) => void;
}

import { userDataService } from "../services/userData";
import type { UserStats } from "../services/userData";

const Dashboard: React.FC<DashboardProps> = ({ setView }) => {
  const [stats, setStats] = React.useState<UserStats>(userDataService.getStats());
  const [chartData, setChartData] = React.useState(userDataService.getChartData(7));

  React.useEffect(() => {
    const handleStatsUpdate = () => {
      setStats(userDataService.getStats());
      setChartData(userDataService.getChartData(7));
    };

    window.addEventListener("user-stats-updated", handleStatsUpdate);
    return () => window.removeEventListener("user-stats-updated", handleStatsUpdate);
  }, []);

  const statCards = [
    { label: "Total Notes", value: stats.totalNotes.toString(), icon: BookOpen, color: "bg-blue-500" },
    { label: "Study Hours", value: `${(stats.totalStudyMinutes / 60).toFixed(1)}h`, icon: Clock, color: "bg-indigo-500" },
    {
      label: "Tests Taken",
      value: stats.totalTests.toString(),
      icon: TrendingUp,
      color: "bg-green-500",
    },
    {
      label: "Streak",
      value: `${stats.streakDays} Days`,
      icon: CheckCircle2,
      color: "bg-purple-500",
    },
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back 👋
          </h1>
          <p className="text-gray-500">
        You're on a {stats.streakDays}-day study streak. Keep it up!
          </p>
        </div>
        <button
          onClick={() => setView(ViewMode.Planner)}
          className="flex items-center justify-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all"
        >
          <Plus className="w-5 h-5" />
          Plan Session
        </button>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, i) => (
          <div
            key={i}
            className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow"
          >
            <div
              className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center mb-4 shadow-inner`}
            >
              <stat.icon className="text-white w-6 h-6" />
            </div>
            <p className="text-gray-500 text-sm font-medium">{stat.label}</p>
            <h3 className="text-2xl font-bold text-gray-900 mt-1">
              {stat.value}
            </h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-bold text-gray-900">Weekly Progress</h3>
            <select className="bg-gray-50 border-none text-sm font-medium text-gray-600 rounded-lg px-3 py-1 outline-none">
              <option>Last 7 Days</option>
              {/* <option>Last 30 Days</option> */}
            </select>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer
              width="100%"
              height="100%"
              minWidth={300}
              minHeight={200}
            >
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#f3f4f6"
                />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#9ca3af", fontSize: 12 }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#9ca3af", fontSize: 12 }}
                  dx={-10}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "none",
                    boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
                  }}
                  cursor={{ stroke: "#4f46e5", strokeWidth: 2 }}
                />
                <Area
                  type="monotone"
                  dataKey="hours"
                  stroke="#4f46e5"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorHours)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Upcoming Tasks */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 mb-6">
            Upcoming Tasks
          </h3>
          <div className="space-y-4">
            {[
              {
                title: "Maths Assignment",
                time: "Tomorrow, 10:00 AM",
                status: "priority",
              },
              {
                title: "Physics Notes Review",
                time: "Tomorrow, 2:00 PM",
                status: "pending",
              },
              {
                title: "Bio Quiz Prep",
                time: "Wed, 11:30 AM",
                status: "pending",
              },
            ].map((task, i) => (
              <div
                key={i}
                className="flex items-start gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer group"
              >
                <div
                  className={`mt-1 w-2 h-2 rounded-full shrink-0 ${task.status === "priority" ? "bg-red-500" : "bg-indigo-500"}`}
                />
                <div>
                  <h4 className="text-sm font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors">
                    {task.title}
                  </h4>
                  <p className="text-xs text-gray-500 mt-0.5">{task.time}</p>
                </div>
              </div>
            ))}
            <button className="w-full mt-4 text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors">
              View All Planner
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
