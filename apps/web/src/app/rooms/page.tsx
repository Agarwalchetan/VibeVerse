"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { MOOD_LABELS, ROOM_TYPE_LABELS } from "@vibeverse/ui";
import type { MoodType, RoomType } from "@vibeverse/shared-types";

const MOCK_ROOMS = [
  { id: "1", name: "Late Night Lonely 2AM", type: "vent" as RoomType, moodTag: "lonely" as MoodType, count: 24, aiTopic: "What's one thing you wish someone understood about you?", energyLevel: "low" },
  { id: "2", name: "Motivation Monday Grind", type: "ai_dj" as RoomType, moodTag: "motivated" as MoodType, count: 87, aiTopic: "What track has been living in your head all week?", energyLevel: "high" },
  { id: "3", name: "Heartbreak Hotel", type: "storytelling" as RoomType, moodTag: "heartbroken" as MoodType, count: 31, aiTopic: "Tell us about the moment everything changed.", energyLevel: "low" },
  { id: "4", name: "LoFi Study Room", type: "lofi_chill" as RoomType, moodTag: "calm" as MoodType, count: 142, aiTopic: "Just exist here.", energyLevel: "low" },
  { id: "5", name: "Angry at the World Debate", type: "debate" as RoomType, moodTag: "angry" as MoodType, count: 56, aiTopic: "Is it okay to be angry at systems you can't change?", energyLevel: "high" },
  { id: "6", name: "Happy Hours Collective", type: "ai_dj" as RoomType, moodTag: "happy" as MoodType, count: 203, aiTopic: "What made today actually good?", energyLevel: "high" },
  { id: "7", name: "Anxious Minds Unite", type: "vent" as RoomType, moodTag: "anxious" as MoodType, count: 45, aiTopic: "Name the thing your brain won't stop chasing right now.", energyLevel: "medium" },
  { id: "8", name: "Bored and Brilliant", type: "debate" as RoomType, moodTag: "bored" as MoodType, count: 18, aiTopic: "If you had to reinvent your entire daily routine tomorrow, what would you keep?", energyLevel: "medium" },
];

const MOOD_FILTERS: (MoodType | "all")[] = ["all", "lonely", "motivated", "heartbroken", "calm", "angry", "happy", "anxious", "bored", "excited", "tired"];
const TYPE_FILTERS: (RoomType | "all")[] = ["all", "vent", "ai_dj", "debate", "storytelling", "lofi_chill"];

export default function RoomsPage() {
  const [moodFilter, setMoodFilter] = useState<MoodType | "all">("all");
  const [typeFilter, setTypeFilter] = useState<RoomType | "all">("all");

  const filtered = MOCK_ROOMS.filter((r) => {
    if (moodFilter !== "all" && r.moodTag !== moodFilter) return false;
    if (typeFilter !== "all" && r.type !== typeFilter) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-dark-950 text-white">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 border-b border-white/5 bg-dark-950/80 backdrop-blur-lg">
        <Link href="/dashboard" className="font-bold text-xl">
          <span className="text-white">Vibe</span>
          <span style={{ background: "linear-gradient(135deg, #8B5CF6, #EC4899)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Verse</span>
        </Link>
        <div className="flex items-center gap-2 text-sm text-white/40">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
          {MOCK_ROOMS.reduce((a, r) => a + r.count, 0).toLocaleString()} people vibing
        </div>
      </nav>

      <div className="pt-24 px-6 max-w-5xl mx-auto pb-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <h1 className="text-4xl font-bold text-white mb-2">Live Vibe Rooms</h1>
          <p className="text-white/40">Find your people. Right now.</p>
        </motion.div>

        {/* Mood Filter */}
        <div className="mb-4 overflow-x-auto pb-2">
          <div className="flex gap-2 min-w-max">
            {MOOD_FILTERS.map((mood) => (
              <button
                key={mood}
                onClick={() => setMoodFilter(mood)}
                className={`px-4 py-2 rounded-full text-sm border transition-all ${
                  moodFilter === mood
                    ? "border-brand-violet bg-brand-violet/20 text-white"
                    : "border-white/10 bg-white/5 text-white/50 hover:text-white"
                }`}
              >
                {mood === "all" ? "All Moods" : `${MOOD_LABELS[mood].emoji} ${MOOD_LABELS[mood].label}`}
              </button>
            ))}
          </div>
        </div>

        {/* Type Filter */}
        <div className="mb-8 overflow-x-auto pb-2">
          <div className="flex gap-2 min-w-max">
            {TYPE_FILTERS.map((type) => (
              <button
                key={type}
                onClick={() => setTypeFilter(type)}
                className={`px-4 py-2 rounded-full text-sm border transition-all ${
                  typeFilter === type
                    ? "border-brand-pink bg-brand-pink/20 text-white"
                    : "border-white/10 bg-white/5 text-white/50 hover:text-white"
                }`}
              >
                {type === "all" ? "All Types" : `${ROOM_TYPE_LABELS[type].emoji} ${ROOM_TYPE_LABELS[type].label}`}
              </button>
            ))}
          </div>
        </div>

        {/* Room Grid */}
        <div className="grid gap-4">
          {filtered.map((room, i) => {
            const mood = MOOD_LABELS[room.moodTag];
            const type = ROOM_TYPE_LABELS[room.type];
            const energyBg = room.energyLevel === "high" ? "#F59E0B" : room.energyLevel === "medium" ? "#8B5CF6" : "#6B7280";

            return (
              <motion.div
                key={room.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * i }}
              >
                <Link href={`/rooms/${room.id}`}>
                  <div className="p-5 rounded-2xl border border-white/8 bg-white/4 hover:border-white/15 hover:bg-white/6 transition-all duration-200 group">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-4">
                        <div
                          className="w-12 h-12 rounded-xl flex-shrink-0 flex items-center justify-center text-2xl"
                          style={{ background: `${energyBg}15` }}
                        >
                          {mood.emoji}
                        </div>
                        <div>
                          <h3 className="font-semibold text-white group-hover:text-brand-violet transition-colors">
                            {room.name}
                          </h3>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-white/40">{type.emoji} {type.label}</span>
                            <span className="text-white/20">·</span>
                            <span className="text-xs text-white/40">{mood.label}</span>
                          </div>
                          <p className="text-sm text-white/50 mt-2 italic">&ldquo;{room.aiTopic}&rdquo;</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2 flex-shrink-0">
                        <div className="flex items-center gap-1.5 text-sm text-white/40">
                          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                          {room.count}
                        </div>
                        <span
                          className="text-xs px-2 py-0.5 rounded-full"
                          style={{
                            background: `${energyBg}20`,
                            color: energyBg,
                            border: `1px solid ${energyBg}40`,
                          }}
                        >
                          {room.energyLevel}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-20 text-white/30">
            <div className="text-5xl mb-4">🌑</div>
            <p>No rooms match this filter right now.</p>
          </div>
        )}
      </div>
    </div>
  );
}
