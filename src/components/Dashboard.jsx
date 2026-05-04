import React, { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Users,
  Settings as SettingsIcon,
  BarChart3,
  Search,
  Filter,
  Mail,
  Phone,
  MessageSquare,
  Clock,
  CheckCircle2,
  AlertCircle,
  Brain,
  Target,
  TrendingUp,
  Zap,
  Activity,
  Calendar,
  ArrowUpRight,
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const StatCard = ({ title, value, icon, trend, color = "blue" }) => {
  const colorClasses = {
    blue: "bg-blue-100 text-blue-600",
    green: "bg-green-100 text-green-600",
    orange: "bg-orange-100 text-orange-600",
    purple: "bg-purple-100 text-purple-600",
    red: "bg-red-100 text-red-600",
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-100">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-2 rounded-lg ${colorClasses[color]}`}>
          {icon}
        </div>
        {trend && (
          <span className={`text-xs font-bold ${
            trend.startsWith('+') ? 'text-green-500' : 'text-red-500'
          }`}>
            {trend}
          </span>
        )}
      </div>
      <p className="text-slate-500 text-sm font-medium">{title}</p>
      <p className="text-2xl font-bold text-slate-800 mt-1">{value}</p>
    </div>
  );
};

export default function DashboardPage() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  const {
    data: leads = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["leads"],
    queryFn: async () => {
      const res = await fetch("/api/crm");
      if (!res.ok) throw new Error("Failed to fetch leads");
      return res.json();
    },
  });

  const { data: analytics } = useQuery({
    queryKey: ["analytics"],
    queryFn: async () => {
      const res = await fetch("/api/crm?action=analytics");
      if (!res.ok) throw new Error("Failed to fetch analytics");
      return res.json();
    },
  });

  const mutation = useMutation({
    mutationFn: async ({ id, status }) => {
      const res = await fetch("/api/crm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "update_status", id, status }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leads"] });
    },
  });

  const filteredLeads = leads.filter((lead) => {
    const matchesSearch =
      lead.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === "All" || lead.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const stats = analytics || {
    totalLeads: leads.length,
    qualifiedLeads: leads.filter((l) => l.qualification?.isQualified).length,
    avgScore: 0,
    conversionRate: 0
  };

  if (isLoading)
    return (
      <div className="p-8 text-center text-slate-500">Loading leads...</div>
    );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-[#1E3A8A] text-white flex flex-col">
        <div className="p-6">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
              <Brain className="w-5 h-5 text-[#1E3A8A]" />
            </div>
            Sokogate AI
          </h1>
          <p className="text-xs text-blue-200 mt-1 opacity-70">
            Sales Lead Agent
          </p>
        </div>

        <nav className="flex-1 px-4 py-4">
          <a
            href="/dashboard"
            className="flex items-center gap-3 px-4 py-3 bg-white/10 rounded-lg text-white font-medium mb-2"
          >
            <LayoutDashboard size={20} />
            Dashboard
          </a>
          <a
            href="/settings"
            className="flex items-center gap-3 px-4 py-3 hover:bg-white/10 rounded-lg text-white/70 hover:text-white font-medium mb-2 transition-colors"
          >
            <SettingsIcon size={20} />
            Settings
          </a>
        </nav>

        <div className="p-6 border-t border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-red-500 flex items-center justify-center font-bold">
              U
            </div>
            <div>
              <p className="text-sm font-medium">Ultimo Admin</p>
              <p className="text-xs text-blue-200 opacity-60 italic">
                Elite Partner
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <header className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center sticky top-0 z-10">
          <div>
            <h2 className="text-xl font-bold text-slate-800">AI Lead Dashboard</h2>
            <p className="text-sm text-slate-500 mt-1">Real-time lead qualification and nurturing</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <input
                type="text"
                placeholder="Search leads..."
                className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button className="bg-[#EF4444] hover:bg-red-600 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-sm">
              Export Leads
            </button>
          </div>
        </header>

        <div className="p-8">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard
              title="Total Leads"
              value={stats.totalLeads}
              icon={<Users size={20} />}
              trend="+12%"
              color="blue"
            />
            <StatCard
              title="Qualified Leads"
              value={stats.qualifiedLeads}
              icon={<Target size={20} />}
              trend="+8%"
              color="green"
            />
            <StatCard
              title="Avg AI Score"
              value={`${Math.round(stats.avgScore)}%`}
              icon={<Zap size={20} />}
              trend="+5%"
              color="purple"
            />
            <StatCard
              title="Conversion Rate"
              value={`${stats.conversionRate.toFixed(1)}%`}
              icon={<TrendingUp size={20} />}
              trend="+2.1%"
              color="orange"
            />
          </div>

          {/* Lead List */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-slate-800">Lead Pipeline</h3>
              <div className="flex gap-2">
                {["All", "New", "Qualified", "Closed"].map((status) => (
                  <button
                    key={status}
                    onClick={() => setFilterStatus(status)}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                      filterStatus === status
                        ? "bg-[#1E3A8A] text-white"
                        : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                    <th className="px-6 py-4">Lead Info</th>
                    <th className="px-6 py-4">Contact</th>
                    <th className="px-6 py-4">AI Score</th>
                    <th className="px-6 py-4">Intent</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredLeads.map((lead) => (
                    <tr
                      key={lead.id}
                      className="hover:bg-slate-50 transition-colors group"
                    >
                      <td className="px-6 py-4">
                        <p className="font-bold text-slate-800">
                          {lead.name || "Anonymous"}
                        </p>
                        <p className="text-xs text-slate-500 truncate max-w-[200px]">
                          {lead.message || lead.company}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2 text-xs text-slate-600">
                            <Mail size={12} className="text-blue-500" />
                            {lead.email || "N/A"}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-slate-600">
                            <Phone size={12} className="text-green-500" />
                            {lead.phone || "N/A"}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-full bg-slate-200 rounded-full h-2 max-w-[80px]">
                            <div
                              className={`h-2 rounded-full ${
                                lead.score >= 80 ? 'bg-green-500' :
                                lead.score >= 60 ? 'bg-orange-500' : 'bg-blue-500'
                              }`}
                              style={{ width: `${lead.score || 0}%` }}
                            />
                          </div>
                          <span className="text-sm font-bold text-slate-700">
                            {lead.score || 0}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 bg-blue-100 text-blue-600 rounded text-xs font-bold uppercase">
                          {lead.intent || "general"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <select
                          value={lead.status}
                          onChange={(e) =>
                            mutation.mutate({ id: lead.id, status: e.target.value })
                          }
                          className={`text-xs font-bold rounded-lg px-2 py-1 border focus:outline-none ${
                            lead.status === "New"
                              ? "text-blue-600 bg-blue-50 border-blue-200"
                              : lead.status === "Qualified"
                                ? "text-green-600 bg-green-50 border-green-200"
                                : "text-slate-500 bg-slate-50 border-slate-200"
                          }`}
                        >
                          <option value="New">New</option>
                          <option value="Qualified">Qualified</option>
                          <option value="Closed">Closed</option>
                        </select>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-400 font-medium">
                        {new Date(lead.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredLeads.length === 0 && (
                <div className="py-20 text-center text-slate-400">
                  <MessageSquare className="mx-auto mb-4 opacity-20" size={48} />
                  <p>No leads found matching your criteria.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}