"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useMoodStore } from "@/store/mood-store";
import { getRooms } from "@/lib/api-client";
import { MOOD_LABELS, ROOM_TYPE_LABELS } from "@vibeverse/ui";
import type { MoodType } from "@vibeverse/shared-types";

const MOODS: MoodType[] = [
  "tired", "angry", "motivated", "heartbroken",
  "bored", "lonely", "happy", "anxious", "calm", "excited",
];

// Fallback rooms shown when the API is unavailable
const FALLBACK_ROOMS = [
  { id: "1", name: "Late Night Lonely 2AM", type: "vent", moodTag: "lonely", _count: { participants: 24 }, emoji: "🌙" },
  { id: "2", name: "Motivation Monday Grind", type: "ai_dj", moodTag: "motivated", _count: { participants: 87 }, emoji: "⚡" },
  { id: "3", name: "Heartbreak Hotel", type: "storytelling", moodTag: "heartbroken", _count: { participants: 31 }, emoji: "💔" },
  { id: "4", name: "LoFi Study Room", type: "lofi_chill", moodTag: "calm", _count: { participants: 142 }, emoji: "☁️" },
  { id: "5", name: "Angry at the World Debate", type: "debate", moodTag: "angry", _count: { participants: 56 }, emoji: "🔥" },
];

type RoomItem = {
  id: string;
  name: string;
  type: string;
  moodTag: string;
  _count: { participants: number };
  emoji?: string;
};

export default function DashboardPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const { currentMood, onboardingComplete, energyLevel } = useMoodStore();
  const [activeMood, setActiveMood] = useState<MoodType | null>(currentMood);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeRooms, setActiveRooms] = useState<RoomItem[]>([]);
  const [roomsLoading, setRoomsLoading] = useState(true);

  useEffect(() => {
    if (!onboardingComplete) {
      router.push("/onboarding");
    }
  }, [onboardingComplete, router]);

  // Fetch live rooms from API
  useEffect(() => {
    async function fetchRooms() {
      setRoomsLoading(true);
      try {
        const data = await getRooms(undefined);
        const rooms = (data.rooms as RoomItem[]).slice(0, 5);
        setActiveRooms(rooms.length > 0 ? rooms : (FALLBACK_ROOMS as RoomItem[]));
      } catch {
        setActiveRooms(FALLBACK_ROOMS as RoomItem[]);
      } finally {
        setRoomsLoading(false);
      }
    }
    fetchRooms();
  }, []);

  async function handleStartSession(mood: MoodType) {
    setActiveMood(mood);
    setIsGenerating(true);
    router.push(`/mood?mood=${mood}&energy=${energyLevel}`);
  }

  const greeting = getGreeting();

  // Emoji lookup for rooms that don't have one (API rooms)
  const MOOD_EMOJI: Record<string, string> = {
    tired: "😴", angry: "🔥", motivated: "⚡", heartbroken: "💔",
    bored: "🌀", lonely: "🌙", happy: "🌟", anxious: "🌊", calm: "☁️", excited: "✨",
  };

  return (
    <div className="min-h-screen bg-dark-950 text-white">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 border-b border-white/5 bg-dark-950/80 backdrop-blur-lg">
        <div className="flex items-center gap-2">
          <span className="font-bold text-xl">
            <span className="text-white">Vibe</span>
            <span style={{ background: "linear-gradient(135deg, #8B5CF6, #EC4899)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Verse</span>
          </span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/rooms" className="text-white/60 hover:text-white text-sm transition-colors">Rooms</Link>
          <Link href="/analytics" className="text-white/60 hover:text-white text-sm transition-colors">Analytics</Link>
          <div className="w-8 h-8 rounded-full bg-brand-violet/30 border border-brand-violet/50 flex items-center justify-center text-sm font-bold">
            {session?.user?.name?.[0] ?? "V"}
          </div>
        </div>
      </nav>

      <div className="pt-24 px-6 max-w-5xl mx-auto pb-20">
        {/* Greeting */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-12"
        >
          <p className="text-white/40 text-sm mb-2">{greeting}</p>
          <h1 className="text-4xl font-bold text-white">
            How are you feeling{" "}
            <span style={{ background: "linear-gradient(135deg, #8B5CF6, #EC4899)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              right now?
            </span>
          </h1>
        </motion.div>

        {/* Mood Selector */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-16"
        >
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {MOODS.map((mood, i) => {
              const info = MOOD_LABELS[mood];
              const isActive = activeMood === mood;
              return (
                <motion.button
                  key={mood}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 * i }}
                  onClick={() => handleStartSession(mood)}
                  disabled={isGenerating}
                  className={`p-4 rounded-2xl border text-center transition-all duration-200 group ${
                    isActive
                      ? "border-brand-violet bg-brand-violet/20"
                      : "border-white/8 bg-white/4 hover:border-white/20 hover:bg-white/8"
                  }`}
                >
                  <div className="text-3xl mb-2 group-hover:scale-110 transition-transform duration-200">
                    {info.emoji}
                  </div>
                  <div className="text-sm font-semibold text-white">{info.label}</div>
                </motion.button>
              );
            })}
          </div>
        </motion.section>

        {/* Live Rooms */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-white">Live Right Now</h2>
              <p className="text-white/40 text-sm mt-1">People feeling what you feel</p>
            </div>
            <Link
              href="/rooms"
              className="text-sm text-brand-violet hover:text-brand-pink transition-colors"
            >
              See all rooms →
            </Link>
          </div>

          {roomsLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-20 rounded-2xl bg-white/4 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {activeRooms.map((room, i) => {
                const emoji = room.emoji ?? MOOD_EMOJI[room.moodTag] ?? "🎵";
                const count = room._count?.participants ?? 0;
                return (
                  <motion.div
                    key={room.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 * i }}
                  >
                    <Link href={`/rooms/${room.id}`}>
                      <div className="flex items-center justify-between p-4 rounded-2xl border border-white/8 bg-white/4 hover:border-white/15 hover:bg-white/8 transition-all duration-200 group">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-dark-700 flex items-center justify-center text-2xl">
                            {emoji}
                          </div>
                          <div>
                            <div className="font-semibold text-white group-hover:text-brand-violet transition-colors">
                              {room.name}
                            </div>
                            <div className="text-xs text-white/40 mt-1">
                              {ROOM_TYPE_LABELS[room.type as keyof typeof ROOM_TYPE_LABELS]?.label}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-white/40">
                          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                          {count} vibing
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.section>
      </div>
    </div>
  );
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "Good morning.";
  if (hour >= 12 && hour < 17) return "Good afternoon.";
  if (hour >= 17 && hour < 21) return "Good evening.";
  return "Still up?";
}
