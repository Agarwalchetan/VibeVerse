"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  LineChart, Line, XAxis, YAxis, ResponsiveContainer,
  Tooltip, BarChart, Bar, Cell,
} from "recharts";
import { MOOD_LABELS } from "@vibeverse/ui";
import type { MoodType } from "@vibeverse/shared-types";
import { getUserAnalytics } from "@/lib/api-client";

// ─── TYPES ───────────────────────────────────────────────────────────────────

interface AnalyticsData {
  moodTrend: { date: string; mood: string; energyLevel: number }[];
  mostFrequentMood: string;
  sessionCompletionRate: number;
  totalSessions: number;
  totalRoomsJoined: number;
  currentStreak: number;
  xp: number;
  level: number;
}

// ─── CONSTANTS ────────────────────────────────────────────────────────────────

const MOOD_COLORS: Record<MoodType, string> = {
  tired: "#6B7280", angry: "#DC2626", motivated: "#F59E0B",
  heartbroken: "#F43F5E", bored: "#A78BFA", lonely: "#6366F1",
  happy: "#10B981", anxious: "#F97316", calm: "#3B82F6", excited: "#8B5CF6",
};

const XP_PER_LEVEL = 500;

const ACHIEVEMENTS = [
  { emoji: "⚡", name: "First Session",    desc: "Completed your first mood session",  unlocked: true  },
  { emoji: "🔥", name: "3-Day Streak",     desc: "Showed up 3 days in a row",          unlocked: true  },
  { emoji: "🌊", name: "Mood Explorer",    desc: "Tried 5 different moods",            unlocked: true  },
  { emoji: "🌙", name: "7-Day Streak",     desc: "7 consecutive days",                 unlocked: false },
  { emoji: "💎", name: "30-Day Streak",    desc: "A full month of showing up",         unlocked: false },
  { emoji: "🏆", name: "Community Pillar", desc: "Contributed 100 messages",           unlocked: false },
];

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function getLevelTitle(level: number): string {
  const titles = ["", "Vibe Newbie", "Vibe Seeker", "Vibe Explorer", "Vibe Adept", "Vibe Master"];
  return titles[Math.min(level, titles.length - 1)] ?? `Level ${level}`;
}

function buildMoodFrequency(trend: { mood: string }[]): { mood: MoodType; count: number }[] {
  const freq: Record<string, number> = {};
  for (const t of trend) {
    freq[t.mood] = (freq[t.mood] ?? 0) + 1;
  }
  return Object.entries(freq)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 6)
    .map(([mood, count]) => ({ mood: mood as MoodType, count }));
}

// ─── PAGE ─────────────────────────────────────────────────────────────────────

export default function AnalyticsPage() {
  const { data: session } = useSession();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userId = session?.user?.id;
    if (!userId) return;

    async function fetchAnalytics() {
      setLoading(true);
      try {
        const raw = await getUserAnalytics(userId!) as unknown as AnalyticsData;
        setData(raw);
      } catch {
        // Fallback to zero-state so the UI still renders
        setData({
          moodTrend: [],
          mostFrequentMood: "calm",
          sessionCompletionRate: 0,
          totalSessions: 0,
          totalRoomsJoined: 0,
          currentStreak: 0,
          xp: 0,
          level: 1,
        });
      } finally {
        setLoading(false);
      }
    }

    fetchAnalytics();
  }, [session?.user?.id]);

  const trendData = (data?.moodTrend ?? []).map((d) => ({
    date: d.date,
    energy: d.energyLevel,
    mood: d.mood,
  }));

  const moodFrequency = buildMoodFrequency(data?.moodTrend ?? []);
  const dominantMood = data?.mostFrequentMood as MoodType | undefined;
  const xpIntoLevel = (data?.xp ?? 0) % XP_PER_LEVEL;
  const xpPct = Math.round((xpIntoLevel / XP_PER_LEVEL) * 100);

  return (
    <div className="min-h-screen bg-dark-950 text-white">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 border-b border-white/5 bg-dark-950/80 backdrop-blur-lg">
        <Link href="/dashboard" className="font-bold text-xl">
          <span className="text-white">Vibe</span>
          <span style={{ background: "linear-gradient(135deg, #8B5CF6, #EC4899)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Verse</span>
        </Link>
        <Link href="/dashboard" className="text-sm text-white/40 hover:text-white transition-colors">
          ← Dashboard
        </Link>
      </nav>

      <div className="pt-24 px-6 max-w-4xl mx-auto pb-20">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <h1 className="text-4xl font-bold text-white mb-2">Your Vibe Analytics</h1>
          <p className="text-white/40">
            {loading ? "Loading your emotional patterns..." : "Your emotional patterns over the last 30 days."}
          </p>
        </motion.div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
          {[
            { label: "Sessions",       value: loading ? "—" : String(data?.totalSessions ?? 0),             icon: "🎧", color: "#8B5CF6" },
            { label: "Completion",     value: loading ? "—" : `${data?.sessionCompletionRate ?? 0}%`,        icon: "✅", color: "#10B981" },
            { label: "Rooms Joined",   value: loading ? "—" : String(data?.totalRoomsJoined ?? 0),           icon: "🏠", color: "#F59E0B" },
            { label: "Current Streak", value: loading ? "—" : `${data?.currentStreak ?? 0}d`,               icon: "🔥", color: "#EF4444" },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * i }}
              className="vibe-glass rounded-2xl p-5 text-center"
            >
              <div className="text-3xl mb-2">{stat.icon}</div>
              {loading ? (
                <div className="h-7 w-14 bg-white/10 rounded mx-auto animate-pulse mb-1" />
              ) : (
                <div className="text-2xl font-bold" style={{ color: stat.color }}>{stat.value}</div>
              )}
              <div className="text-xs text-white/40 mt-1">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        {/* XP Progress */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="vibe-glass rounded-2xl p-6 mb-8"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-white/40 text-xs mb-1">LEVEL</p>
              <div className="flex items-baseline gap-2">
                {loading ? (
                  <div className="h-8 w-20 bg-white/10 rounded animate-pulse" />
                ) : (
                  <>
                    <span className="text-3xl font-bold text-white">{data?.level ?? 1}</span>
                    <span className="text-white/40 text-sm">{getLevelTitle(data?.level ?? 1)}</span>
                  </>
                )}
              </div>
            </div>
            <div className="text-right">
              <p className="text-white/40 text-xs mb-1">TOTAL XP</p>
              {loading ? (
                <div className="h-6 w-16 bg-white/10 rounded animate-pulse" />
              ) : (
                <span className="text-xl font-bold text-brand-violet">{(data?.xp ?? 0).toLocaleString()}</span>
              )}
            </div>
          </div>
          <div className="w-full bg-white/10 rounded-full h-2">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: loading ? "0%" : `${xpPct}%` }}
              transition={{ duration: 1, delay: 0.5 }}
              className="h-full rounded-full"
              style={{ background: "linear-gradient(90deg, #8B5CF6, #EC4899)" }}
            />
          </div>
          <div className="flex justify-between mt-2 text-xs text-white/30">
            <span>Level {data?.level ?? 1}</span>
            <span>{XP_PER_LEVEL - xpIntoLevel} XP to Level {(data?.level ?? 1) + 1}</span>
          </div>
        </motion.div>

        {/* Energy Trend Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="vibe-glass rounded-2xl p-6 mb-8"
        >
          <h2 className="text-lg font-semibold text-white mb-6">Energy Trend</h2>
          {loading ? (
            <div className="h-40 bg-white/5 rounded-xl animate-pulse" />
          ) : trendData.length === 0 ? (
            <div className="h-40 flex items-center justify-center text-white/30 text-sm">
              No sessions yet — start a mood session to see your trend.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={160}>
              <LineChart data={trendData}>
                <XAxis
                  dataKey="date"
                  tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 5]}
                  ticks={[1, 2, 3, 4, 5]}
                  tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: "#111118",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "12px",
                    fontSize: 12,
                    color: "#fff",
                  }}
                  formatter={(v, _n, props) => [
                    `Energy: ${v}`,
                    (MOOD_LABELS[props.payload?.mood as MoodType]?.emoji ?? "") + " " +
                    (MOOD_LABELS[props.payload?.mood as MoodType]?.label ?? props.payload?.mood),
                  ]}
                />
                <Line
                  type="monotone"
                  dataKey="energy"
                  stroke="#8B5CF6"
                  strokeWidth={2}
                  dot={(props) => (
                    <circle
                      key={props.key}
                      cx={props.cx}
                      cy={props.cy}
                      r={5}
                      fill={MOOD_COLORS[props.payload?.mood as MoodType] ?? "#8B5CF6"}
                      stroke="transparent"
                    />
                  )}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </motion.div>

        {/* Mood Frequency */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="vibe-glass rounded-2xl p-6 mb-8"
        >
          <h2 className="text-lg font-semibold text-white mb-2">Mood Frequency</h2>
          {dominantMood && (
            <p className="text-white/30 text-xs mb-6">
              Your dominant emotion:{" "}
              <span style={{ color: MOOD_COLORS[dominantMood] ?? "#8B5CF6" }}>
                {MOOD_LABELS[dominantMood]?.emoji} {MOOD_LABELS[dominantMood]?.label}
              </span>
            </p>
          )}
          {loading ? (
            <div className="h-36 bg-white/5 rounded-xl animate-pulse" />
          ) : moodFrequency.length === 0 ? (
            <div className="h-36 flex items-center justify-center text-white/30 text-sm">
              No mood history yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={140}>
              <BarChart data={moodFrequency} layout="vertical" barCategoryGap={8}>
                <XAxis type="number" hide />
                <YAxis
                  type="category"
                  dataKey="mood"
                  tick={(props) => {
                    const mood = props.payload.value as MoodType;
                    const info = MOOD_LABELS[mood];
                    return (
                      <text
                        x={props.x - 8}
                        y={props.y + 4}
                        textAnchor="end"
                        fill="rgba(255,255,255,0.5)"
                        fontSize={12}
                      >
                        {info?.emoji} {info?.label}
                      </text>
                    );
                  }}
                  width={100}
                  axisLine={false}
                  tickLine={false}
                />
                <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                  {moodFrequency.map((entry) => (
                    <Cell key={entry.mood} fill={MOOD_COLORS[entry.mood] ?? "#8B5CF6"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </motion.div>

        {/* Achievements */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="vibe-glass rounded-2xl p-6"
        >
          <h2 className="text-lg font-semibold text-white mb-6">Achievements</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {ACHIEVEMENTS.map((a, i) => (
              <motion.div
                key={a.name}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.08 * i }}
                className={`p-4 rounded-2xl border text-center ${
                  a.unlocked
                    ? "border-brand-violet/30 bg-brand-violet/10"
                    : "border-white/5 bg-white/3 opacity-40"
                }`}
              >
                <div className={`text-3xl mb-2 ${!a.unlocked ? "grayscale" : ""}`}>{a.emoji}</div>
                <div className={`text-xs font-semibold ${a.unlocked ? "text-white" : "text-white/40"}`}>
                  {a.name}
                </div>
                <div className="text-xs text-white/30 mt-1">{a.desc}</div>
                {a.unlocked && <div className="mt-2 text-xs text-brand-violet">Unlocked</div>}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
