"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  LineChart, Line, XAxis, YAxis, ResponsiveContainer,
  Tooltip, BarChart, Bar, Cell,
} from "recharts";
import { MOOD_LABELS } from "@vibeverse/ui";
import type { MoodType } from "@vibeverse/shared-types";

// Mock analytics data
const MOOD_TREND = [
  { date: "Feb 26", mood: "lonely", energyLevel: 2 },
  { date: "Feb 27", mood: "tired", energyLevel: 1 },
  { date: "Feb 28", mood: "anxious", energyLevel: 2 },
  { date: "Mar 1", mood: "calm", energyLevel: 3 },
  { date: "Mar 2", mood: "motivated", energyLevel: 4 },
  { date: "Mar 3", mood: "happy", energyLevel: 4 },
  { date: "Mar 4", mood: "motivated", energyLevel: 5 },
];

const MOOD_FREQUENCY: { mood: MoodType; count: number }[] = [
  { mood: "motivated", count: 8 },
  { mood: "lonely", count: 6 },
  { mood: "calm", count: 5 },
  { mood: "anxious", count: 4 },
  { mood: "happy", count: 3 },
  { mood: "tired", count: 2 },
];

const MOOD_COLORS: Record<MoodType, string> = {
  tired: "#6B7280", angry: "#DC2626", motivated: "#F59E0B",
  heartbroken: "#F43F5E", bored: "#A78BFA", lonely: "#6366F1",
  happy: "#10B981", anxious: "#F97316", calm: "#3B82F6", excited: "#8B5CF6",
};

const ENERGY_MAP: Record<string, number> = {
  lonely: 2, tired: 1, anxious: 2, calm: 3, motivated: 4, happy: 4,
};

const TREND_DATA = MOOD_TREND.map((d) => ({
  date: d.date,
  energy: d.energyLevel,
  mood: d.mood,
}));

const ACHIEVEMENTS = [
  { emoji: "⚡", name: "First Session", desc: "Completed your first mood session", unlocked: true },
  { emoji: "🔥", name: "3-Day Streak", desc: "Showed up 3 days in a row", unlocked: true },
  { emoji: "🌊", name: "Mood Explorer", desc: "Tried 5 different moods", unlocked: true },
  { emoji: "🌙", name: "7-Day Streak", desc: "7 consecutive days", unlocked: false },
  { emoji: "💎", name: "30-Day Streak", desc: "A full month of showing up", unlocked: false },
  { emoji: "🏆", name: "Community Pillar", desc: "Contributed 100 messages", unlocked: false },
];

export default function AnalyticsPage() {
  return (
    <div className="min-h-screen bg-dark-950 text-white">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 border-b border-white/5 bg-dark-950/80 backdrop-blur-lg">
        <Link href="/dashboard" className="font-bold text-xl">
          <span className="text-white">Vibe</span>
          <span style={{ background: "linear-gradient(135deg, #8B5CF6, #EC4899)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Verse</span>
        </Link>
        <Link href="/dashboard" className="text-sm text-white/40 hover:text-white transition-colors">← Dashboard</Link>
      </nav>

      <div className="pt-24 px-6 max-w-4xl mx-auto pb-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <h1 className="text-4xl font-bold text-white mb-2">Your Vibe Analytics</h1>
          <p className="text-white/40">Your emotional patterns over the last 7 days.</p>
        </motion.div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
          {[
            { label: "Sessions", value: "28", icon: "🎧", color: "#8B5CF6" },
            { label: "Completion", value: "82%", icon: "✅", color: "#10B981" },
            { label: "Rooms Joined", value: "14", icon: "🏠", color: "#F59E0B" },
            { label: "Current Streak", value: "3d", icon: "🔥", color: "#EF4444" },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * i }}
              className="vibe-glass rounded-2xl p-5 text-center"
            >
              <div className="text-3xl mb-2">{stat.icon}</div>
              <div className="text-2xl font-bold" style={{ color: stat.color }}>
                {stat.value}
              </div>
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
                <span className="text-3xl font-bold text-white">4</span>
                <span className="text-white/40 text-sm">Vibe Seeker</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-white/40 text-xs mb-1">TOTAL XP</p>
              <span className="text-xl font-bold text-brand-violet">1,240</span>
            </div>
          </div>
          <div className="w-full bg-white/10 rounded-full h-2">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: "62%" }}
              transition={{ duration: 1, delay: 0.5 }}
              className="h-full rounded-full"
              style={{ background: "linear-gradient(90deg, #8B5CF6, #EC4899)" }}
            />
          </div>
          <div className="flex justify-between mt-2 text-xs text-white/30">
            <span>Level 4</span>
            <span>760 XP to Level 5</span>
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
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={TREND_DATA}>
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
                  MOOD_LABELS[props.payload?.mood as MoodType]?.emoji + " " +
                  MOOD_LABELS[props.payload?.mood as MoodType]?.label,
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
        </motion.div>

        {/* Mood Frequency */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="vibe-glass rounded-2xl p-6 mb-8"
        >
          <h2 className="text-lg font-semibold text-white mb-2">Mood Frequency</h2>
          <p className="text-white/30 text-xs mb-6">Your dominant emotion: <span className="text-brand-amber">⚡ Motivated</span></p>
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={MOOD_FREQUENCY} layout="vertical" barCategoryGap={8}>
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
                {MOOD_FREQUENCY.map((entry) => (
                  <Cell key={entry.mood} fill={MOOD_COLORS[entry.mood]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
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
                <div className={`text-3xl mb-2 ${!a.unlocked ? "grayscale" : ""}`}>
                  {a.emoji}
                </div>
                <div className={`text-xs font-semibold ${a.unlocked ? "text-white" : "text-white/40"}`}>
                  {a.name}
                </div>
                <div className="text-xs text-white/30 mt-1">{a.desc}</div>
                {a.unlocked && (
                  <div className="mt-2 text-xs text-brand-violet">Unlocked</div>
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
