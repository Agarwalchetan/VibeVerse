"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import NavBar from "@/components/layout/NavBar";
import { getUserAnalytics } from "@/lib/api-client";

// ─── TYPES ────────────────────────────────────────────────────────────────────

interface ProfileData {
  username: string;
  bio: string | null;
  xp: number;
  level: number;
  currentStreak: number;
  personalityType: string;
  createdAt: string;
}

interface AnalyticsData {
  moodTrend: { date: string; mood: string; energyLevel: number }[];
  mostFrequentMood: string;
  totalSessions: number;
  totalRoomsJoined: number;
}

// ─── CONSTANTS ────────────────────────────────────────────────────────────────

const XP_PER_LEVEL = 500;

const MOOD_EMOJI: Record<string, string> = {
  tired: "😴", angry: "🔥", motivated: "⚡", heartbroken: "💔",
  bored: "🌀", lonely: "🌙", happy: "🌟", anxious: "🌊", calm: "☁️", excited: "✨",
};

const MOOD_COLORS: Record<string, string> = {
  tired: "#6B7280", angry: "#DC2626", motivated: "#F59E0B",
  heartbroken: "#F43F5E", bored: "#A78BFA", lonely: "#6366F1",
  happy: "#10B981", anxious: "#F97316", calm: "#3B82F6", excited: "#8B5CF6",
};

function getLevelTitle(level: number): string {
  const titles = ["", "Vibe Newbie", "Vibe Seeker", "Vibe Explorer", "Vibe Adept", "Vibe Master"];
  return titles[Math.min(level, titles.length - 1)] ?? `Level ${level}`;
}

// ─── PAGE ─────────────────────────────────────────────────────────────────────

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  // Edit state
  const [editing, setEditing] = useState(false);
  const [editUsername, setEditUsername] = useState("");
  const [editBio, setEditBio] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
    }
  }, [status, router]);

  useEffect(() => {
    const userId = session?.user?.id;
    if (!userId) return;

    async function load() {
      setLoading(true);
      try {
        // Fetch profile from server
        const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
        const res = await fetch(`${API_BASE}/api/users/${userId}`);
        if (res.ok) {
          const data = await res.json();
          setProfile(data.profile as ProfileData);
          setEditUsername(data.profile.username ?? "");
          setEditBio(data.profile.bio ?? "");
        }
      } catch {
        // profile stays null — show empty state
      }

      try {
        const raw = await getUserAnalytics(userId!) as unknown as AnalyticsData;
        setAnalytics(raw);
      } catch {
        setAnalytics(null);
      }

      setLoading(false);
    }

    load();
  }, [session?.user?.id]);

  async function handleSave() {
    const userId = session?.user?.id;
    if (!userId) return;
    setSaving(true);
    setSaveError("");
    try {
      const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
      const res = await fetch(`${API_BASE}/api/users/me`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: editUsername, bio: editBio }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error ?? "Failed to save");
      }
      const data = await res.json();
      setProfile((p) => p ? { ...p, username: data.profile.username, bio: data.profile.bio } : p);
      setEditing(false);
    } catch (e: unknown) {
      setSaveError(e instanceof Error ? e.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  const userName = session?.user?.name ?? "Anonymous";
  const userInitial = userName[0]?.toUpperCase() ?? "V";
  const xpIntoLevel = (profile?.xp ?? 0) % XP_PER_LEVEL;
  const xpPct = Math.round((xpIntoLevel / XP_PER_LEVEL) * 100);
  const recentMoods = (analytics?.moodTrend ?? []).slice(0, 14);
  const dominantMood = analytics?.mostFrequentMood;

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen bg-dark-950 text-white">
        <NavBar />
        <div className="pt-32 flex items-center justify-center">
          <div className="w-8 h-8 rounded-full border-2 border-brand-violet border-t-transparent animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-950 text-white">
      <NavBar />

      <div className="pt-24 px-6 max-w-3xl mx-auto pb-20">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10 flex items-center gap-5"
        >
          {/* Avatar */}
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-brand-violet to-brand-pink flex items-center justify-center text-3xl font-bold text-white shrink-0">
            {userInitial}
          </div>

          <div className="flex-1 min-w-0">
            <h1 className="text-3xl font-bold text-white truncate">{userName}</h1>
            {profile ? (
              <p className="text-white/40 text-sm mt-0.5">@{profile.username}</p>
            ) : (
              <p className="text-white/30 text-sm mt-0.5">No profile yet</p>
            )}
            {profile?.bio && (
              <p className="text-white/60 text-sm mt-2 leading-relaxed">{profile.bio}</p>
            )}
          </div>

          {/* Edit button */}
          {profile && !editing && (
            <button
              onClick={() => setEditing(true)}
              className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-white/60 hover:text-white hover:bg-white/10 transition-all shrink-0"
            >
              Edit
            </button>
          )}
        </motion.div>

        {/* Edit form */}
        {editing && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 p-5 rounded-xl border border-white/10 bg-white/3 space-y-4"
          >
            <h2 className="text-sm font-semibold text-white/60 uppercase tracking-wider">Edit Profile</h2>
            <div>
              <label className="block text-xs text-white/40 mb-1">Username</label>
              <input
                type="text"
                value={editUsername}
                onChange={(e) => setEditUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
                placeholder="your_username"
                className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder-white/30 focus:outline-none focus:border-brand-violet/60"
              />
            </div>
            <div>
              <label className="block text-xs text-white/40 mb-1">Bio <span className="text-white/20">({editBio.length}/160)</span></label>
              <textarea
                value={editBio}
                onChange={(e) => setEditBio(e.target.value.slice(0, 160))}
                placeholder="A little about your vibe..."
                rows={3}
                className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder-white/30 focus:outline-none focus:border-brand-violet/60 resize-none"
              />
            </div>
            {saveError && <p className="text-red-400 text-xs">{saveError}</p>}
            <div className="flex gap-3">
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-5 py-2 rounded-lg bg-brand-violet text-white text-sm font-medium hover:bg-brand-violet/80 disabled:opacity-50 transition-all"
              >
                {saving ? "Saving..." : "Save"}
              </button>
              <button
                onClick={() => { setEditing(false); setSaveError(""); }}
                className="px-5 py-2 rounded-lg bg-white/5 text-white/60 text-sm hover:bg-white/10 transition-all"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        )}

        {/* Stats row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8"
        >
          <StatCard label="Level" value={`${profile?.level ?? 1}`} sub={getLevelTitle(profile?.level ?? 1)} />
          <StatCard label="XP" value={(profile?.xp ?? 0).toLocaleString()} sub={`${xpPct}% to next level`} />
          <StatCard label="Streak" value={`${profile?.currentStreak ?? 0}`} sub="days" />
          <StatCard label="Sessions" value={`${analytics?.totalSessions ?? 0}`} sub="completed" />
        </motion.div>

        {/* XP bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="mb-8"
        >
          <div className="flex justify-between text-xs text-white/40 mb-2">
            <span>{getLevelTitle(profile?.level ?? 1)}</span>
            <span>{xpIntoLevel} / {XP_PER_LEVEL} XP</span>
          </div>
          <div className="h-2 rounded-full bg-white/5 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${xpPct}%` }}
              transition={{ delay: 0.3, duration: 0.8, ease: "easeOut" }}
              className="h-full rounded-full"
              style={{ background: "linear-gradient(90deg, #8B5CF6, #EC4899)" }}
            />
          </div>
        </motion.div>

        {/* Dominant mood */}
        {dominantMood && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-8 p-5 rounded-xl border border-white/10 bg-white/3 flex items-center gap-4"
          >
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center text-2xl shrink-0"
              style={{ background: `${MOOD_COLORS[dominantMood]}20`, border: `1px solid ${MOOD_COLORS[dominantMood]}40` }}
            >
              {MOOD_EMOJI[dominantMood] ?? "🌀"}
            </div>
            <div>
              <p className="text-white/40 text-xs uppercase tracking-wider mb-0.5">Your dominant vibe</p>
              <p className="text-white font-semibold capitalize">{dominantMood}</p>
            </div>
          </motion.div>
        )}

        {/* Recent mood history */}
        {recentMoods.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="mb-8"
          >
            <h2 className="text-sm font-semibold text-white/40 uppercase tracking-wider mb-4">Recent Moods</h2>
            <div className="flex gap-2 flex-wrap">
              {recentMoods.map((m, i) => (
                <div
                  key={i}
                  title={`${m.mood} — energy ${m.energyLevel} — ${m.date}`}
                  className="w-10 h-10 rounded-full flex items-center justify-center text-lg"
                  style={{
                    background: `${MOOD_COLORS[m.mood] ?? "#8B5CF6"}20`,
                    border: `1px solid ${MOOD_COLORS[m.mood] ?? "#8B5CF6"}40`,
                  }}
                >
                  {MOOD_EMOJI[m.mood] ?? "🌀"}
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Rooms joined */}
        {analytics && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="p-5 rounded-xl border border-white/10 bg-white/3 flex items-center justify-between"
          >
            <div>
              <p className="text-white/40 text-xs uppercase tracking-wider mb-0.5">Rooms joined</p>
              <p className="text-white text-2xl font-bold">{analytics.totalRoomsJoined}</p>
            </div>
            <div className="text-4xl opacity-30">🏠</div>
          </motion.div>
        )}

        {/* Empty state */}
        {!profile && !loading && (
          <div className="text-center py-16 text-white/30">
            <p className="text-4xl mb-3">👤</p>
            <p className="text-sm">Profile not set up yet. Complete onboarding to get started.</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── SUB-COMPONENTS ──────────────────────────────────────────────────────────

function StatCard({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="p-4 rounded-xl border border-white/10 bg-white/3">
      <p className="text-white/40 text-xs uppercase tracking-wider mb-1">{label}</p>
      <p className="text-white text-2xl font-bold">{value}</p>
      <p className="text-white/30 text-xs mt-0.5 truncate">{sub}</p>
    </div>
  );
}
