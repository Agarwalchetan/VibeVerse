"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { getRooms, createRoom } from "@/lib/api-client";
import { MOOD_LABELS, ROOM_TYPE_LABELS } from "@vibeverse/ui";
import type { MoodType, RoomType } from "@vibeverse/shared-types";
import NavBar from "@/components/layout/NavBar";

const FALLBACK_ROOMS = [
  { id: "1", name: "Late Night Lonely 2AM", type: "vent" as RoomType, moodTag: "lonely" as MoodType, _count: { participants: 24 }, aiTopic: "What's one thing you wish someone understood about you?", energyLevel: "low" },
  { id: "2", name: "Motivation Monday Grind", type: "ai_dj" as RoomType, moodTag: "motivated" as MoodType, _count: { participants: 87 }, aiTopic: "What track has been living in your head all week?", energyLevel: "high" },
  { id: "3", name: "Heartbreak Hotel", type: "storytelling" as RoomType, moodTag: "heartbroken" as MoodType, _count: { participants: 31 }, aiTopic: "Tell us about the moment everything changed.", energyLevel: "low" },
  { id: "4", name: "LoFi Study Room", type: "lofi_chill" as RoomType, moodTag: "calm" as MoodType, _count: { participants: 142 }, aiTopic: "Just exist here.", energyLevel: "low" },
  { id: "5", name: "Angry at the World Debate", type: "debate" as RoomType, moodTag: "angry" as MoodType, _count: { participants: 56 }, aiTopic: "Is it okay to be angry at systems you can't change?", energyLevel: "high" },
  { id: "6", name: "Happy Hours Collective", type: "ai_dj" as RoomType, moodTag: "happy" as MoodType, _count: { participants: 203 }, aiTopic: "What made today actually good?", energyLevel: "high" },
  { id: "7", name: "Anxious Minds Unite", type: "vent" as RoomType, moodTag: "anxious" as MoodType, _count: { participants: 45 }, aiTopic: "Name the thing your brain won't stop chasing right now.", energyLevel: "medium" },
  { id: "8", name: "Bored and Brilliant", type: "debate" as RoomType, moodTag: "bored" as MoodType, _count: { participants: 18 }, aiTopic: "If you had to reinvent your entire daily routine tomorrow, what would you keep?", energyLevel: "medium" },
];

type RoomItem = {
  id: string;
  name: string;
  type: RoomType;
  moodTag: MoodType;
  _count: { participants: number };
  aiTopic?: string;
  energyLevel?: string;
};

const MOOD_FILTERS: (MoodType | "all")[] = ["all", "lonely", "motivated", "heartbroken", "calm", "angry", "happy", "anxious", "bored", "excited", "tired"];
const TYPE_FILTERS: (RoomType | "all")[] = ["all", "vent", "ai_dj", "debate", "storytelling", "lofi_chill"];

const MOOD_EMOJI: Record<string, string> = {
  tired: "😴", angry: "🔥", motivated: "⚡", heartbroken: "💔",
  bored: "🌀", lonely: "🌙", happy: "🌟", anxious: "🌊", calm: "☁️", excited: "✨",
};

export default function RoomsPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [moodFilter, setMoodFilter] = useState<MoodType | "all">("all");
  const [typeFilter, setTypeFilter] = useState<RoomType | "all">("all");
  const [rooms, setRooms] = useState<RoomItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  // Fetch rooms whenever mood filter changes
  useEffect(() => {
    async function fetchRooms() {
      setLoading(true);
      try {
        const data = await getRooms(moodFilter !== "all" ? moodFilter : undefined);
        const fetched = data.rooms as RoomItem[];
        setRooms(fetched.length > 0 ? fetched : (FALLBACK_ROOMS as RoomItem[]));
      } catch {
        setRooms(FALLBACK_ROOMS as RoomItem[]);
      } finally {
        setLoading(false);
      }
    }
    fetchRooms();
  }, [moodFilter]);

  const filtered = rooms.filter((r) => {
    if (typeFilter !== "all" && r.type !== typeFilter) return false;
    return true;
  });

  const totalVibing = rooms.reduce((a, r) => a + (r._count?.participants ?? 0), 0);

  return (
    <div className="min-h-screen bg-dark-950 text-white">
      {/* Nav */}
      <NavBar />

      <div className="pt-24 px-6 max-w-5xl mx-auto pb-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10 flex items-end justify-between gap-4"
        >
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Live Rooms</h1>
            <p className="text-white/40">
              Find your people in real time &nbsp;&middot;&nbsp;
              <span className="inline-flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse inline-block" />
                {totalVibing.toLocaleString()} people vibing
              </span>
            </p>
          </div>
          <button
            onClick={() => {
              if (!session) { router.push("/auth/signin"); return; }
              setShowCreate(true);
            }}
            className="shrink-0 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90 active:scale-95"
            style={{ background: "linear-gradient(135deg, #8B5CF6, #EC4899)" }}
          >
            + Create Room
          </button>
        </motion.div>

        {/* Mood filter */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex gap-2 flex-wrap mb-4"
        >
          {MOOD_FILTERS.map((m) => (
            <button
              key={m}
              onClick={() => setMoodFilter(m)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                moodFilter === m
                  ? "bg-brand-violet text-white"
                  : "bg-white/5 text-white/50 hover:bg-white/10"
              }`}
            >
              {m === "all" ? "All moods" : `${MOOD_LABELS[m as MoodType]?.emoji} ${MOOD_LABELS[m as MoodType]?.label}`}
            </button>
          ))}
        </motion.div>

        {/* Type filter */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="flex gap-2 flex-wrap mb-10"
        >
          {TYPE_FILTERS.map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                typeFilter === t
                  ? "bg-brand-pink text-white"
                  : "bg-white/5 text-white/50 hover:bg-white/10"
              }`}
            >
              {t === "all" ? "All types" : ROOM_TYPE_LABELS[t as RoomType]?.label ?? t}
            </button>
          ))}
        </motion.div>

        {/* Room grid */}
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-36 rounded-2xl bg-white/4 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-white/30">
            <div className="text-5xl mb-4">🌀</div>
            <p>No rooms match that filter right now.</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {filtered.map((room, i) => {
              const emoji = MOOD_EMOJI[room.moodTag] ?? "🎵";
              const count = room._count?.participants ?? 0;
              return (
                <motion.div
                  key={room.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 * i }}
                >
                  <Link href={`/rooms/${room.id}`}>
                    <div className="p-5 rounded-2xl border border-white/8 bg-white/4 hover:border-white/15 hover:bg-white/8 transition-all duration-200 group h-full">
                      <div className="flex items-start justify-between mb-3">
                        <div className="w-12 h-12 rounded-xl bg-dark-700 flex items-center justify-center text-2xl">
                          {emoji}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-white/40">
                          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                          {count} live
                        </div>
                      </div>
                      <h3 className="font-semibold text-white group-hover:text-brand-violet transition-colors mb-1">
                        {room.name}
                      </h3>
                      {room.aiTopic && (
                        <p className="text-xs text-white/40 line-clamp-2 mb-3">{room.aiTopic}</p>
                      )}
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-full bg-white/5 text-white/40 text-xs">
                          {ROOM_TYPE_LABELS[room.type as RoomType]?.label ?? room.type}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-white/5 text-white/40 text-xs">
                          {MOOD_LABELS[room.moodTag as MoodType]?.label ?? room.moodTag}
                        </span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Room Modal */}
      <AnimatePresence>
        {showCreate && (
          <CreateRoomModal
            userId={session?.user?.id ?? ""}
            onClose={() => setShowCreate(false)}
            onCreated={(roomId) => {
              setShowCreate(false);
              router.push(`/rooms/${roomId}`);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── CREATE ROOM MODAL ────────────────────────────────────────────────────────

const MOOD_OPTIONS: MoodType[] = ["lonely", "motivated", "heartbroken", "calm", "angry", "happy", "anxious", "bored", "excited", "tired"];
const TYPE_OPTIONS: RoomType[] = ["vent", "ai_dj", "debate", "storytelling", "lofi_chill"];

function CreateRoomModal({
  userId,
  onClose,
  onCreated,
}: {
  userId: string;
  onClose: () => void;
  onCreated: (roomId: string) => void;
}) {
  const [name, setName] = useState("");
  const [type, setType] = useState<RoomType>("vent");
  const [mood, setMood] = useState<MoodType>("calm");
  const [isPrivate, setIsPrivate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  async function handleCreate() {
    if (!name.trim()) { setError("Room name is required."); return; }
    setCreating(true);
    setError("");
    try {
      const data = await createRoom({
        name: name.trim(),
        type,
        moodTag: mood,
        isPrivate,
        creatorId: userId,
      });
      const room = data.room as { id: string };
      onCreated(room.id);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to create room");
      setCreating(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="w-full max-w-md bg-dark-900 rounded-2xl border border-white/10 shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/5">
          <h2 className="text-lg font-bold text-white">Create a Room</h2>
          <button onClick={onClose} className="text-white/40 hover:text-white transition-colors text-xl leading-none">&times;</button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-5">
          {/* Room name */}
          <div>
            <label className="block text-xs text-white/40 mb-1.5">Room Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Late Night Lonely 2AM"
              maxLength={60}
              className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder-white/30 focus:outline-none focus:border-brand-violet/60"
            />
          </div>

          {/* Room type */}
          <div>
            <label className="block text-xs text-white/40 mb-1.5">Room Type</label>
            <div className="flex gap-2 flex-wrap">
              {TYPE_OPTIONS.map((t) => (
                <button
                  key={t}
                  onClick={() => setType(t)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                    type === t ? "bg-brand-pink text-white" : "bg-white/5 text-white/50 hover:bg-white/10"
                  }`}
                >
                  {ROOM_TYPE_LABELS[t]?.label ?? t}
                </button>
              ))}
            </div>
          </div>

          {/* Mood tag */}
          <div>
            <label className="block text-xs text-white/40 mb-1.5">Mood Tag</label>
            <div className="flex gap-2 flex-wrap">
              {MOOD_OPTIONS.map((m) => (
                <button
                  key={m}
                  onClick={() => setMood(m)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                    mood === m ? "bg-brand-violet text-white" : "bg-white/5 text-white/50 hover:bg-white/10"
                  }`}
                >
                  {MOOD_EMOJI[m]} {MOOD_LABELS[m]?.label ?? m}
                </button>
              ))}
            </div>
          </div>

          {/* Private toggle */}
          <label className="flex items-center gap-3 cursor-pointer select-none">
            <div
              onClick={() => setIsPrivate((v) => !v)}
              className={`w-10 h-6 rounded-full transition-all relative ${isPrivate ? "bg-brand-violet" : "bg-white/10"}`}
            >
              <span
                className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${isPrivate ? "translate-x-4" : "translate-x-0"}`}
              />
            </div>
            <span className="text-sm text-white/60">Private room</span>
          </label>

          {error && <p className="text-red-400 text-xs">{error}</p>}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-white/5 flex gap-3">
          <button
            onClick={handleCreate}
            disabled={creating}
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-50 transition-all hover:opacity-90 active:scale-95"
            style={{ background: "linear-gradient(135deg, #8B5CF6, #EC4899)" }}
          >
            {creating ? "Creating..." : "Create Room"}
          </button>
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-white/5 text-white/60 text-sm hover:bg-white/10 transition-all"
          >
            Cancel
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
