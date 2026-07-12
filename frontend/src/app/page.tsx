"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Video, Users, Globe2, Activity, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import Link from "next/link";

// Mock initial stats
const initialStats = {
  male: 15213,
  female: 11583,
  searching: 1834,
  countries: 132,
  activeCalls: 2314,
};

export default function Home() {
  const [stats, setStats] = useState(initialStats);
  const [preference, setPreference] = useState("everyone");
  const [interest, setInterest] = useState("");

  // Simulate real-time stat updates
  useEffect(() => {
    const interval = setInterval(() => {
      setStats((prev) => ({
        male: prev.male + Math.floor(Math.random() * 5) - 2,
        female: prev.female + Math.floor(Math.random() * 5) - 2,
        searching: prev.searching + Math.floor(Math.random() * 10) - 5,
        countries: prev.countries,
        activeCalls: prev.activeCalls + Math.floor(Math.random() * 3) - 1,
      }));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen flex flex-col text-white overflow-hidden bg-background">
      {/* Dynamic Background Blurs */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-purple-600/20 rounded-full blur-[120px] pointer-events-none" />

      {/* Header */}
      <header className="w-full p-6 flex justify-between items-center z-10 glass-panel border-b border-white/5 sticky top-0">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-purple-500/20">
            <Video className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">Chupke Chupke</span>
        </div>
        <div className="flex items-center gap-4 text-sm font-medium">
          <div className="hidden md:flex items-center gap-6 mr-6">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-white/80">Live Now</span>
            </div>
            <div className="flex items-center gap-2 text-white/60">
              <span>👨 {stats.male.toLocaleString()}</span>
              <span>👩 {stats.female.toLocaleString()}</span>
            </div>
          </div>
          <Button variant="ghost" className="text-white hover:bg-white/10 rounded-full px-6">
            Log In
          </Button>
          <Button className="bg-white text-black hover:bg-white/90 rounded-full px-6 font-semibold shadow-[0_0_20px_rgba(255,255,255,0.3)]">
            Go Premium
          </Button>
        </div>
      </header>

      {/* Main Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 z-10 w-full max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-center w-full max-w-4xl"
        >
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter mb-6">
            Meet New People <br />
            <span className="text-gradient">Around the World</span>
          </h1>
          <p className="text-lg md:text-xl text-white/60 mb-12 max-w-2xl mx-auto font-medium">
            The most advanced real-time stranger video chat platform. AI-powered matching, ultra-low latency, and secure connections.
          </p>

          {/* Action Card */}
          <Card className="glass-panel border-white/10 p-8 rounded-[2rem] shadow-2xl max-w-2xl mx-auto bg-black/40">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="space-y-3 text-left">
                <label className="text-sm font-medium text-white/80 ml-1">I want to meet</label>
                <Select value={preference} onValueChange={(val) => val && setPreference(val)}>
                  <SelectTrigger className="w-full bg-white/5 border-white/10 h-14 rounded-2xl text-lg text-white">
                    <SelectValue placeholder="Select preference" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-white/10 text-white rounded-xl">
                    <SelectItem value="everyone">Everyone</SelectItem>
                    <SelectItem value="female">Females Only</SelectItem>
                    <SelectItem value="male">Males Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-3 text-left">
                <label className="text-sm font-medium text-white/80 ml-1">My Interests (Optional)</label>
                <Input 
                  placeholder="e.g. Gaming, Anime, Music..." 
                  value={interest}
                  onChange={(e) => setInterest(e.target.value)}
                  className="w-full bg-white/5 border-white/10 h-14 rounded-2xl text-lg text-white placeholder:text-white/30"
                />
              </div>
            </div>

            <Link href="/chat" className="w-full block">
              <Button className="w-full h-16 rounded-2xl bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 text-white text-xl font-bold shadow-[0_0_30px_rgba(168,85,247,0.4)] hover:shadow-[0_0_50px_rgba(168,85,247,0.6)] transition-all duration-300 hover:scale-[1.02]">
                <Play className="w-6 h-6 mr-2 fill-white" /> Start Chatting Now
              </Button>
            </Link>
            <p className="text-xs text-white/40 mt-6 text-center">
              By starting, you agree to our Terms of Service and Privacy Policy. <br/>
              Must be 18+ to use this service.
            </p>
          </Card>
        </motion.div>

        {/* Live Stats Grid */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-20 w-full max-w-5xl"
        >
          <StatCard icon={<Users className="text-blue-400" />} label="Searching Now" value={stats.searching.toLocaleString()} />
          <StatCard icon={<Activity className="text-green-400" />} label="Active Calls" value={stats.activeCalls.toLocaleString()} />
          <StatCard icon={<Globe2 className="text-purple-400" />} label="Countries" value={stats.countries.toLocaleString()} />
          <StatCard icon={<Video className="text-pink-400" />} label="Total Online" value={(stats.male + stats.female).toLocaleString()} />
        </motion.div>
      </main>
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode, label: string, value: string | number }) {
  return (
    <div className="glass-panel border-white/5 bg-white/5 p-6 rounded-3xl flex flex-col items-center justify-center gap-3 hover:bg-white/10 transition-colors">
      <div className="p-3 bg-white/5 rounded-2xl">
        {icon}
      </div>
      <div className="text-3xl font-bold tracking-tight text-white">{value}</div>
      <div className="text-sm font-medium text-white/50">{label}</div>
    </div>
  );
}
