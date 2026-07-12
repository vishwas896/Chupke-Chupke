"use client";

import { Card } from "@/components/ui/card";
import { Users, AlertTriangle, ShieldCheck, Activity, BarChart3, TrendingUp, UsersRound } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

const data = [
  { time: '00:00', users: 4000, reports: 24 },
  { time: '04:00', users: 3000, reports: 13 },
  { time: '08:00', users: 8000, reports: 45 },
  { time: '12:00', users: 15213, reports: 89 },
  { time: '16:00', users: 18900, reports: 120 },
  { time: '20:00', users: 23900, reports: 156 },
  { time: '24:00', users: 12000, reports: 65 },
];

export default function AdminDashboard() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white p-8">
      <header className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-white/50">Overview of Chupke Chupke platform</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="bg-zinc-900 px-4 py-2 rounded-full flex items-center gap-2 border border-white/10">
            <ShieldCheck className="text-green-400 w-4 h-4" />
            <span className="text-sm font-medium">Moderator Active</span>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <StatCard title="Live Users" value="26,796" icon={<UsersRound className="text-blue-400" />} trend="+12% today" />
        <StatCard title="Active Chats" value="2,314" icon={<Activity className="text-green-400" />} trend="+5% today" />
        <StatCard title="Reports Today" value="156" icon={<AlertTriangle className="text-red-400" />} trend="-2% today" />
        <StatCard title="Revenue (Premium)" value="$4,230" icon={<TrendingUp className="text-yellow-400" />} trend="+18% today" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <Card className="lg:col-span-2 bg-zinc-900 border-white/10 p-6 rounded-3xl">
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2 text-white">
            <BarChart3 className="w-5 h-5 text-purple-400" /> Platform Traffic (24h)
          </h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" stroke="#52525b" />
                <YAxis stroke="#52525b" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#18181b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                />
                <Area type="monotone" dataKey="users" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorUsers)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="bg-zinc-900 border-white/10 p-6 rounded-3xl">
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2 text-white">
            <AlertTriangle className="w-5 h-5 text-red-400" /> Recent Reports
          </h3>
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex justify-between items-center p-3 bg-white/5 rounded-xl border border-white/5">
                <div>
                  <div className="text-sm font-medium text-white">Anonymous Tiger</div>
                  <div className="text-xs text-white/50">Reported for: Spam</div>
                </div>
                <div className="flex gap-2">
                  <button className="text-xs px-3 py-1 bg-red-500/20 text-red-400 rounded-full hover:bg-red-500/30">Ban</button>
                  <button className="text-xs px-3 py-1 bg-white/10 text-white rounded-full hover:bg-white/20">Review</button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, trend }: { title: string, value: string, icon: React.ReactNode, trend: string }) {
  return (
    <Card className="bg-zinc-900 border-white/10 p-6 rounded-3xl">
      <div className="flex justify-between items-start mb-4">
        <div className="p-3 bg-white/5 rounded-2xl">{icon}</div>
        <span className="text-xs font-medium px-2 py-1 bg-white/5 rounded-full text-white/70">{trend}</span>
      </div>
      <div>
        <h4 className="text-white/50 font-medium text-sm mb-1">{title}</h4>
        <h2 className="text-3xl font-bold text-white">{value}</h2>
      </div>
    </Card>
  );
}
