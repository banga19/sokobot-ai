import React from "react";
import {
  ArrowRight,
  Bot,
  TrendingUp,
  Users,
  ShieldCheck,
  Zap,
  Globe,
  CheckCircle2,
  LayoutDashboard,
  Settings as SettingsIcon,
  MessageSquare,
} from "lucide-react";
import ChatWidget from "../components/ChatWidget";
import { useQuery } from "@tanstack/react-query";

const fetchSettings = async () => {
  const res = await fetch("/api/settings");
  if (!res.ok) throw new Error("Failed to fetch settings");
  return res.json();
};

export default function LandingPage() {
  const { data: settings = {} } = useQuery({
    queryKey: ["settings"],
    queryFn: fetchSettings,
  });

  const primaryColor = settings.primary_color || "#1E3A8A";
  const secondaryColor = settings.secondary_color || "#EF4444";

  return (
    <div className="min-h-screen bg-white font-sans text-slate-900">
      <ChatWidget settings={settings} />

      {/* Navbar */}
      <nav className="border-b border-slate-100 px-6 py-4 flex justify-between items-center sticky top-0 bg-white/80 backdrop-blur-md z-40">
        <div className="flex items-center gap-2">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
            style={{ backgroundColor: primaryColor }}
          >
            <Bot size={24} />
          </div>
          <div>
            <h1
              className="font-black text-xl tracking-tight"
              style={{ color: primaryColor }}
            >
              Sokogate AI
            </h1>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              By Ultimo Trading
            </p>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm font-bold text-slate-600">
          <a href="#features" className="hover:text-blue-600 transition-colors">
            Features
          </a>
          <a
            href="#how-it-works"
            className="hover:text-blue-600 transition-colors"
          >
            How it Works
          </a>
          <a
            href="/dashboard"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white transition-all hover:opacity-90 shadow-lg shadow-blue-900/20"
            style={{ backgroundColor: primaryColor }}
          >
            <LayoutDashboard size={16} />
            Go to Dashboard
          </a>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-20 pb-32 px-6 overflow-hidden">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-16">
          <div className="flex-1 text-center md:text-left z-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 border border-blue-100 text-[#1E3A8A] text-xs font-black uppercase mb-6">
              <Zap size={14} className="fill-blue-600" />
              Revolutionizing B2B Sourcing
            </div>
            <h2 className="text-5xl md:text-7xl font-black leading-[1.1] mb-8 tracking-tight">
              Turn Inquiries Into{" "}
              <span style={{ color: secondaryColor }}>High-Value Leads</span>{" "}
              Automatically.
            </h2>
            <p className="text-xl text-slate-500 mb-10 leading-relaxed max-w-xl">
              The AI agent built for Sokogate vendors. Qualify leads, capture
              details, and grow your wholesale business 24/7 without lifting a
              finger.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
              <a
                href="/dashboard"
                className="px-8 py-4 rounded-2xl text-white font-bold text-lg flex items-center justify-center gap-2 transition-all hover:scale-105 shadow-xl"
                style={{ backgroundColor: primaryColor }}
              >
                Launch Dashboard <ArrowRight size={20} />
              </a>
              <button className="px-8 py-4 rounded-2xl bg-white border-2 border-slate-200 text-slate-700 font-bold text-lg hover:bg-slate-50 transition-all">
                View Live Demo
              </button>
            </div>
          </div>

          <div className="flex-1 relative">
            <div className="absolute -inset-4 bg-gradient-to-tr from-blue-100 to-red-100 rounded-[3rem] blur-3xl opacity-50" />
            <div className="relative bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
              {/* Dashboard Preview UI */}
              <div className="bg-slate-50 border-b border-slate-200 p-4 flex gap-2">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-orange-400" />
                <div className="w-3 h-3 rounded-full bg-green-400" />
              </div>
              <div className="p-6 space-y-6">
                <div className="flex justify-between items-center">
                  <div className="space-y-1">
                    <div className="h-4 w-32 bg-slate-200 rounded animate-pulse" />
                    <div className="h-8 w-48 bg-slate-800 rounded" />
                  </div>
                  <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                    <TrendingUp size={20} />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="h-24 bg-slate-50 rounded-2xl border border-slate-100 p-4 flex flex-col justify-between"
                    >
                      <div className="h-2 w-12 bg-slate-200 rounded" />
                      <div className="h-4 w-16 bg-slate-300 rounded" />
                    </div>
                  ))}
                </div>
                <div className="space-y-4">
                  {[1, 2].map((i) => (
                    <div
                      key={i}
                      className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-slate-100 shadow-sm"
                    >
                      <div className="w-10 h-10 rounded-full bg-slate-100" />
                      <div className="flex-1 space-y-2">
                        <div className="h-3 w-24 bg-slate-200 rounded" />
                        <div className="h-2 w-32 bg-slate-100 rounded" />
                      </div>
                      <div className="h-6 w-16 bg-red-50 text-red-600 rounded-full text-[10px] font-black flex items-center justify-center uppercase">
                        High Intent
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Floaties */}
            <div className="absolute -bottom-6 -left-6 bg-white p-4 rounded-2xl shadow-xl border border-slate-100 flex items-center gap-3 animate-bounce">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                <CheckCircle2 size={24} />
              </div>
              <div>
                <p className="text-xs font-black text-slate-800 tracking-tight">
                  Lead Captured!
                </p>
                <p className="text-[10px] text-slate-400">2 mins ago</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <h3 className="text-3xl font-black mb-4">Built for Global Trade</h3>
            <p className="text-slate-500 max-w-2xl mx-auto">
              Specifically designed to help Ultimo Trading partners handle the
              complexities of African and global B2B markets.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-10 rounded-3xl shadow-sm border border-slate-100 hover:shadow-xl transition-all group">
              <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-8 group-hover:bg-[#1E3A8A] group-hover:text-white transition-all">
                <Users size={28} />
              </div>
              <h4 className="text-xl font-bold mb-4">Lead Intelligence</h4>
              <p className="text-slate-500 leading-relaxed">
                AI automatically analyzes messages to extract intent, budget,
                and urgency, saving you hours of manual review.
              </p>
            </div>
            <div className="bg-white p-10 rounded-3xl shadow-sm border border-slate-100 hover:shadow-xl transition-all group">
              <div className="w-14 h-14 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center mb-8 group-hover:bg-[#EF4444] group-hover:text-white transition-all">
                <Globe size={28} />
              </div>
              <h4 className="text-xl font-bold mb-4">Market Adaptation</h4>
              <p className="text-slate-500 leading-relaxed">
                Configurable business context allows the AI to represent your
                specific sourcing niche and logistics capabilities.
              </p>
            </div>
            <div className="bg-white p-10 rounded-3xl shadow-sm border border-slate-100 hover:shadow-xl transition-all group">
              <div className="w-14 h-14 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center mb-8 group-hover:bg-green-600 group-hover:text-white transition-all">
                <ShieldCheck size={28} />
              </div>
              <h4 className="text-xl font-bold mb-4">Verified Integration</h4>
              <p className="text-slate-500 leading-relaxed">
                Directly connected to the Sokogate ecosystem, ensuring your lead
                generation matches your vendor standards.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6 text-white overflow-hidden relative">
        <div
          className="absolute inset-0 z-0"
          style={{ backgroundColor: primaryColor }}
        />
        <div className="absolute top-0 right-0 w-96 h-96 bg-red-500 rounded-full blur-[150px] opacity-20 -mr-48 -mt-48" />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h2 className="text-4xl md:text-6xl font-black mb-8 leading-tight">
            Ready to Scale Your Sourcing Business?
          </h2>
          <p className="text-xl text-blue-100 mb-12 leading-relaxed opacity-80">
            Join the elite circle of Ultimo Trading partners using AI to
            dominate the B2B landscape.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="/dashboard"
              className="px-10 py-5 bg-white text-[#1E3A8A] font-black rounded-2xl hover:bg-blue-50 transition-all text-lg shadow-2xl"
            >
              Get Started for Free
            </a>
            <button className="px-10 py-5 border-2 border-white/30 hover:bg-white/10 font-black rounded-2xl transition-all text-lg">
              Talk to an Expert
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-slate-100 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2 grayscale opacity-50">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white bg-slate-800">
              <Bot size={18} />
            </div>
            <span className="font-bold text-slate-800">Sokogate AI</span>
          </div>
          <p className="text-slate-400 text-sm font-medium">
            © 2026 Ultimo Trading Ltd. All rights reserved.
          </p>
          <div className="flex gap-6 text-slate-400">
            <a href="#" className="hover:text-blue-600 transition-colors">
              <MessageSquare size={20} />
            </a>
            <a href="#" className="hover:text-blue-600 transition-colors">
              <Globe size={20} />
            </a>
          </div>
        </div>
      </footer>

      <style jsx global>{`
        @keyframes float {
          0% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
          100% { transform: translateY(0px); }
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
