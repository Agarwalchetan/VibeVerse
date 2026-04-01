"use client";

import { useEffect, useState, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useMoodStore } from "@/store/mood-store";
import { MOOD_LABELS } from "@vibeverse/ui";
import {
  generateSession,
  completeSession as apiCompleteSession,
  getSpotifyTracks,
  getYouTubeVideos,
  type SpotifyTrack,
  type YouTubeVideo,
} from "@/lib/api-client";
import type { MoodType } from "@vibeverse/shared-types";

interface SessionData {
  id: string;
  title: string;
  themeColor: string;
  encouragementMessage: string;
  aiIntro: string;
  contentJson: {
    microInteraction: {
      type: string;
      title: string;
      instruction: string;
      durationSeconds: number;
    };
    quoteCard: {
      quote: string;
      author: string;
      theme: string;
    };
  };
}

function MoodSessionContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const mood = (searchParams.get("mood") ?? "calm") as MoodType;
  const energy = parseInt(searchParams.get("energy") ?? "3");

  const { data: authSession } = useSession();
  const setSessionId = useMoodStore((s) => s.setSessionId);

  const [session, setSession] = useState<SessionData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPhase, setCurrentPhase] = useState<
    "intro" | "music" | "interaction" | "quote" | "outro"
  >("intro");
  const [breathCount, setBreathCount] = useState(0);
  const [isBreathing, setIsBreathing] = useState(false);
  const [sessionComplete, setSessionComplete] = useState(false);

  // Media state
  const [spotifyTracks, setSpotifyTracks] = useState<SpotifyTrack[]>([]);
  const [youtubeVideos, setYoutubeVideos] = useState<YouTubeVideo[]>([]);
  const [mediaLoading, setMediaLoading] = useState(false);

  const moodInfo = MOOD_LABELS[mood] ?? MOOD_LABELS.calm;

  useEffect(() => {
    async function loadSession() {
      setIsLoading(true);
      try {
        const userId = authSession?.user?.id;

        if (userId) {
          // Real API call: generate session server-side with AI
          const token = (authSession as any)?.accessToken as string | undefined;
          const result = await generateSession(
            {
              userId,
              mood,
              energyLevel: energy,
              musicPreferences: ["lofi", "ambient"],
            },
            token
          );

          const s = result.session as any;
          const parsed: SessionData = {
            id: s.id,
            title: s.title,
            themeColor: s.themeColor,
            encouragementMessage: s.encouragementMessage,
            aiIntro: s.aiIntro,
            contentJson: s.contentJson as SessionData["contentJson"],
          };
          setSession(parsed);
          setSessionId(parsed.id);
          return;
        }
      } catch {
        // Fall through to local mock if API fails or user is not signed in
      }

      // ── Local fallback (no auth / API unavailable) ──
      const mockSession: SessionData = {
        id: `session-${Date.now()}`,
        title: getMockTitle(mood),
        themeColor: getMockColor(mood),
        encouragementMessage: getMockEncouragement(mood, energy),
        aiIntro: getMockIntro(mood, energy),
        contentJson: {
          microInteraction: getMockInteraction(mood, energy),
          quoteCard: getMockQuote(mood),
        },
      };

      // Small delay so the loading animation feels intentional
      await new Promise((r) => setTimeout(r, 900));
      setSession(mockSession);
      setSessionId(mockSession.id);
      setIsLoading(false);
    }

    loadSession().finally(() => setIsLoading(false));
  }, [mood, energy, authSession, setSessionId]);

  // Load media when entering music phase
  useEffect(() => {
    if (currentPhase !== "music") return;
    
    async function loadMedia() {
      setMediaLoading(true);
      try {
        const [spotifyResult, youtubeResult] = await Promise.all([
          getSpotifyTracks(mood, energy).catch(() => ({ tracks: [] })),
          getYouTubeVideos(mood).catch(() => ({ videos: [] })),
        ]);
        setSpotifyTracks(spotifyResult.tracks || []);
        setYoutubeVideos(youtubeResult.videos || []);
      } catch (err) {
        console.warn("Failed to load media:", err);
      } finally {
        setMediaLoading(false);
      }
    }
    
    loadMedia();
  }, [currentPhase, mood, energy]);

  function startBreathing() {
    setIsBreathing(true);
    let count = 0;
    const interval = setInterval(() => {
      count++;
      setBreathCount(count);
      if (count >= 5) {
        clearInterval(interval);
        setIsBreathing(false);
        setBreathCount(0);
      }
    }, (session?.contentJson.microInteraction.durationSeconds ?? 60) * 200);
  }

  async function completeSession() {
    setSessionComplete(true);
    if (session?.id && authSession?.user?.id) {
      try {
        const token = (authSession as any)?.accessToken as string | undefined;
        await apiCompleteSession(session.id, token);
      } catch {}
    }
    setTimeout(() => router.push("/rooms"), 3000);
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-dark-950 flex flex-col items-center justify-center">
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-6xl mb-6"
        >
          {moodInfo.emoji}
        </motion.div>
        <p className="text-white/40 text-sm">Building your session...</p>
      </div>
    );
  }

  if (sessionComplete) {
    return (
      <div className="min-h-screen bg-dark-950 flex flex-col items-center justify-center text-center px-6">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="text-7xl mb-6"
        >
          ✨
        </motion.div>
        <h2 className="text-3xl font-bold text-white mb-4">Session Complete</h2>
        <p className="text-white/50">+25 XP earned</p>
        <p className="text-white/30 text-sm mt-4">Finding people who get it...</p>
      </div>
    );
  }

  if (!session) return null;

  return (
    <div
      className="min-h-screen text-white relative"
      style={{
        background: `radial-gradient(ellipse at top, ${session.themeColor}20 0%, #050507 60%)`,
      }}
    >
      {/* Back */}
      <button
        onClick={() => router.push("/dashboard")}
        className="fixed top-6 left-6 z-50 text-white/40 hover:text-white transition-colors text-sm"
      >
        ← Back
      </button>

      {/* Progress dots */}
      <div className="fixed top-6 right-6 z-50 flex gap-2">
        {(["intro", "music", "interaction", "quote", "outro"] as const).map(
          (phase) => (
            <div
              key={phase}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                phase === currentPhase
                  ? "bg-white scale-125"
                  : currentPhase > phase
                  ? "bg-white/50"
                  : "bg-white/20"
              }`}
            />
          )
        )}
      </div>

      <div className="max-w-2xl mx-auto px-6 pt-24 pb-20">
        <AnimatePresence mode="wait">
          {/* ─── INTRO ──────────────────────────────────────────────────── */}
          {currentPhase === "intro" && (
            <motion.div
              key="intro"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              className="text-center"
            >
              <div className="text-7xl mb-6 animate-float">{moodInfo.emoji}</div>
              <h1
                className="text-4xl font-bold mb-4"
                style={{ color: session.themeColor }}
              >
                {session.title}
              </h1>
              <div className="vibe-glass rounded-3xl p-6 text-left mb-8">
                <p className="text-white/80 leading-relaxed">{session.aiIntro}</p>
              </div>
              <p
                className="text-sm mb-10 italic"
                style={{ color: `${session.themeColor}cc` }}
              >
                &ldquo;{session.encouragementMessage}&rdquo;
              </p>
              <button
                onClick={() => setCurrentPhase("music")}
                className="px-8 py-4 rounded-2xl font-semibold text-white transition-all hover:scale-105"
                style={{
                  background: `linear-gradient(135deg, ${session.themeColor} 0%, ${session.themeColor}99 100%)`,
                  boxShadow: `0 0 30px ${session.themeColor}40`,
                }}
              >
                Start Session
              </button>
            </motion.div>
          )}

          {/* ─── MUSIC ──────────────────────────────────────────────────── */}
          {currentPhase === "music" && (
            <motion.div
              key="music"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
            >
              <h2 className="text-2xl font-bold text-white mb-2">Your Soundtrack</h2>
              <p className="text-white/40 text-sm mb-8">
                Curated for {moodInfo.label.toLowerCase()} · {energy <= 2 ? "Low energy" : energy >= 4 ? "High energy" : "Medium energy"}
              </p>

              {/* Spotify Tracks */}
              <div className="space-y-3 mb-8">
                {mediaLoading ? (
                  // Skeleton loaders
                  [1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="vibe-glass rounded-2xl p-4 flex items-center gap-4 animate-pulse"
                    >
                      <div
                        className="w-12 h-12 rounded-xl flex-shrink-0 bg-white/10"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="h-3 w-32 rounded bg-white/10 mb-2" />
                        <div className="h-2 w-20 rounded bg-white/5" />
                      </div>
                    </div>
                  ))
                ) : spotifyTracks.length > 0 ? (
                  // Spotify embed iframes
                  <div className="space-y-3">
                    {spotifyTracks.slice(0, 3).map((track) => (
                      <div key={track.trackId} className="rounded-2xl overflow-hidden">
                        <iframe
                          src={`${track.embedUri}?utm_source=generator&theme=0`}
                          width="100%"
                          height="80"
                          frameBorder="0"
                          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                          loading="lazy"
                          className="rounded-xl"
                          title={track.name}
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  // Fallback when no tracks
                  <div
                    className="vibe-glass rounded-2xl p-6 text-center"
                    style={{ background: `${session.themeColor}10` }}
                  >
                    <div className="text-3xl mb-2">🎵</div>
                    <p className="text-white/50 text-sm">
                      Music recommendations for {moodInfo.label}
                    </p>
                    <p className="text-white/30 text-xs mt-1">
                      Connect Spotify in settings to see personalized tracks
                    </p>
                  </div>
                )}
              </div>

              {/* YouTube Video */}
              <div className="vibe-glass rounded-2xl p-4 mb-8">
                <p className="text-white/40 text-xs mb-3">Video for your mood</p>
                {mediaLoading ? (
                  <div
                    className="w-full h-48 rounded-xl bg-white/5 animate-pulse flex items-center justify-center"
                  >
                    <div className="text-white/20">Loading...</div>
                  </div>
                ) : youtubeVideos.length > 0 ? (
                  <div className="rounded-xl overflow-hidden">
                    <iframe
                      src={youtubeVideos[0].embedUrl}
                      width="100%"
                      height="200"
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="rounded-xl"
                      title={youtubeVideos[0].title}
                    />
                    <p className="text-white/50 text-xs mt-2 truncate">
                      {youtubeVideos[0].title}
                    </p>
                  </div>
                ) : (
                  <div
                    className="w-full h-40 rounded-xl flex items-center justify-center"
                    style={{ background: `${session.themeColor}15` }}
                  >
                    <div className="text-center">
                      <div className="text-4xl mb-2">🎬</div>
                      <p className="text-white/30 text-sm">Video curated for {moodInfo.label}</p>
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={() => setCurrentPhase("interaction")}
                className="w-full py-4 rounded-2xl font-semibold text-white transition-all hover:scale-[1.01]"
                style={{
                  background: `linear-gradient(135deg, ${session.themeColor} 0%, ${session.themeColor}88 100%)`,
                }}
              >
                Continue
              </button>
            </motion.div>
          )}

          {/* ─── INTERACTION ────────────────────────────────────────────── */}
          {currentPhase === "interaction" && (
            <motion.div
              key="interaction"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              className="text-center"
            >
              <h2 className="text-2xl font-bold text-white mb-2">
                {session.contentJson.microInteraction.title}
              </h2>
              <p className="text-white/50 mb-10">
                {session.contentJson.microInteraction.instruction}
              </p>

              {/* Breathing circle */}
              {session.contentJson.microInteraction.type === "breathing" && (
                <div className="flex flex-col items-center mb-10">
                  <motion.div
                    animate={
                      isBreathing
                        ? {
                            scale: breathCount % 2 === 0 ? [1, 1.5] : [1.5, 1],
                            opacity: breathCount % 2 === 0 ? [0.6, 1] : [1, 0.6],
                          }
                        : {}
                    }
                    transition={{ duration: 4, ease: "easeInOut" }}
                    className="w-40 h-40 rounded-full border-2 mb-6 flex items-center justify-center"
                    style={{
                      borderColor: session.themeColor,
                      background: `${session.themeColor}15`,
                      boxShadow: `0 0 40px ${session.themeColor}30`,
                    }}
                  >
                    <span className="text-white/60 text-sm">
                      {isBreathing
                        ? breathCount % 2 === 0
                          ? "breathe in"
                          : "breathe out"
                        : "tap to begin"}
                    </span>
                  </motion.div>

                  {!isBreathing && (
                    <button
                      onClick={startBreathing}
                      className="px-6 py-3 rounded-2xl text-white border border-white/20 hover:bg-white/10 transition-all"
                    >
                      Begin
                    </button>
                  )}
                </div>
              )}

              {/* Reflection/Challenge */}
              {(session.contentJson.microInteraction.type === "reflection" ||
                session.contentJson.microInteraction.type === "challenge") && (
                <div className="mb-10">
                  <textarea
                    className="w-full p-4 rounded-2xl border border-white/10 bg-white/5 text-white placeholder-white/30 resize-none focus:outline-none focus:border-white/20"
                    rows={5}
                    placeholder="Write your thoughts here... (private, not saved)"
                  />
                </div>
              )}

              <button
                onClick={() => setCurrentPhase("quote")}
                className="px-8 py-4 rounded-2xl font-semibold text-white transition-all hover:scale-105"
                style={{
                  background: `linear-gradient(135deg, ${session.themeColor} 0%, ${session.themeColor}88 100%)`,
                }}
              >
                Next
              </button>
            </motion.div>
          )}

          {/* ─── QUOTE ──────────────────────────────────────────────────── */}
          {currentPhase === "quote" && (
            <motion.div
              key="quote"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -30 }}
              className="text-center"
            >
              <div
                className="rounded-3xl p-10 mb-8 relative overflow-hidden"
                style={{ background: `${session.themeColor}15`, border: `1px solid ${session.themeColor}30` }}
              >
                <div
                  className="text-6xl absolute top-4 left-6 opacity-20 font-serif"
                  style={{ color: session.themeColor }}
                >
                  &ldquo;
                </div>
                <p className="text-2xl font-light text-white leading-relaxed mb-6 relative z-10">
                  {session.contentJson.quoteCard.quote}
                </p>
                <p
                  className="text-sm"
                  style={{ color: `${session.themeColor}aa` }}
                >
                  — {session.contentJson.quoteCard.author}
                </p>
              </div>

              <button
                onClick={() => setCurrentPhase("outro")}
                className="px-8 py-4 rounded-2xl font-semibold text-white transition-all hover:scale-105"
                style={{
                  background: `linear-gradient(135deg, ${session.themeColor} 0%, ${session.themeColor}88 100%)`,
                }}
              >
                Finish Session
              </button>
            </motion.div>
          )}

          {/* ─── OUTRO ──────────────────────────────────────────────────── */}
          {currentPhase === "outro" && (
            <motion.div
              key="outro"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center"
            >
              <div className="text-6xl mb-6">🌀</div>
              <h2 className="text-3xl font-bold text-white mb-4">
                Session complete.
              </h2>
              <p className="text-white/50 mb-10">
                {getOutroMessage(mood)}
              </p>

              <div className="vibe-glass rounded-2xl p-6 mb-8 text-left">
                <p className="text-white/60 text-sm mb-3">Right now, vibing similar to you:</p>
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-lg"
                    style={{ background: `${session.themeColor}30` }}
                  >
                    {moodInfo.emoji}
                  </div>
                  <div>
                    <p className="text-white font-semibold text-sm">
                      {Math.floor(Math.random() * 200) + 50} people feeling {moodInfo.label.toLowerCase()}
                    </p>
                    <p className="text-white/40 text-xs">Rooms waiting for you</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => router.push("/dashboard")}
                  className="flex-1 py-4 rounded-2xl font-semibold text-white/70 border border-white/10 hover:bg-white/10 transition-all"
                >
                  Back Home
                </button>
                <button
                  onClick={completeSession}
                  className="flex-1 py-4 rounded-2xl font-semibold text-white transition-all hover:scale-[1.01]"
                  style={{
                    background: `linear-gradient(135deg, ${session.themeColor} 0%, ${session.themeColor}88 100%)`,
                  }}
                >
                  Join a Room
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function MoodPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-dark-950 flex items-center justify-center">
          <div className="text-white/40">Loading...</div>
        </div>
      }
    >
      <MoodSessionContent />
    </Suspense>
  );
}

// ─── MOCK GENERATORS (replace with real API) ─────────────────────────────────

function getMockTitle(mood: MoodType): string {
  const titles: Record<MoodType, string> = {
    tired: "Slow Down, You're Allowed",
    angry: "Let the Fire Speak",
    motivated: "Momentum Is a Choice",
    heartbroken: "The Weight Has a Name",
    bored: "Something's About to Shift",
    lonely: "You're Not the Only One Awake",
    happy: "Ride the Wave",
    anxious: "Ground This Feeling",
    calm: "Stay Here for a Moment",
    excited: "Whatever's Coming, Chase It",
  };
  return titles[mood];
}

function getMockColor(mood: MoodType): string {
  const colors: Record<MoodType, string> = {
    tired: "#6B7280", angry: "#DC2626", motivated: "#F59E0B",
    heartbroken: "#F43F5E", bored: "#A78BFA", lonely: "#6366F1",
    happy: "#10B981", anxious: "#F97316", calm: "#3B82F6", excited: "#8B5CF6",
  };
  return colors[mood];
}

function getMockEncouragement(_mood: MoodType, energy: number): string {
  if (energy <= 2) return "You don't have to perform right now. Just exist.";
  if (energy >= 4) return "That energy? Let's do something with it.";
  return "You showed up. That already counts.";
}

function getMockIntro(mood: MoodType, _energy: number): string {
  const intros: Record<MoodType, string> = {
    tired: "You're here, and you're running low — and that's completely valid. This session isn't here to push you. It's here to meet you exactly where you are, low battery and all.",
    angry: "Something got under your skin. That anger is real information — not something to suppress or apologize for. This session gives that feeling somewhere to go.",
    motivated: "You've got something going right now. That forward-moving energy is rare — let's build on it intentionally instead of letting it scatter.",
    heartbroken: "Whatever happened, something that mattered got broken. This session won't try to fix it. But it'll sit with you while you carry it.",
    bored: "Boredom is often the door before something interesting. You're restless for a reason. Let's see what's underneath.",
    lonely: "There are more people awake right now, feeling exactly what you feel, than you probably imagine. This session is a small reminder that you're part of something bigger.",
    happy: "You're in a good moment. This session is about anchoring that — so you can actually feel it, not just pass through it.",
    anxious: "Your nervous system is doing its thing. That's okay. This session is designed to gently interrupt the spiral and put you back in your body.",
    calm: "You're in a rare state. Let's not waste it — use this stillness for something real.",
    excited: "Something's got you lit up. This session is here to channel that, not contain it.",
  };
  return intros[mood] ?? "Let's see where this goes.";
}

function getMockInteraction(mood: MoodType, energy: number) {
  if (energy <= 2 || mood === "tired" || mood === "anxious" || mood === "calm") {
    return {
      type: "breathing" as const,
      title: "4-7-8 Breathing",
      instruction: "Inhale for 4 counts, hold for 7, exhale for 8. Do this 5 times.",
      durationSeconds: 90,
    };
  }
  if (mood === "motivated" || mood === "excited" || mood === "happy") {
    return {
      type: "challenge" as const,
      title: "One Bold Move",
      instruction: "Write down one thing you've been putting off. Then write the very first small step. Just one.",
      durationSeconds: 120,
    };
  }
  return {
    type: "reflection" as const,
    title: "Unfiltered Thought Dump",
    instruction: "Write everything on your mind right now. No filter. No judgment. Just get it out.",
    durationSeconds: 180,
  };
}

function getMockQuote(mood: MoodType) {
  const quotes: Record<MoodType, { quote: string; author: string; theme: string }> = {
    tired: { quote: "Rest is not idleness. It is the work of recovery.", author: "Unknown", theme: "rest" },
    angry: { quote: "Anyone can become angry. But to be angry with the right person, to the right degree, at the right time — that is not easy.", author: "Aristotle", theme: "anger" },
    motivated: { quote: "You don't have to be great to start. But you have to start to be great.", author: "Zig Ziglar", theme: "action" },
    heartbroken: { quote: "The most beautiful people are those who have known defeat, known suffering, known loss — and have found their way out.", author: "Elisabeth Kübler-Ross", theme: "resilience" },
    bored: { quote: "Boredom is the beginning of every real adventure.", author: "Unknown", theme: "curiosity" },
    lonely: { quote: "The soul that sees beauty may sometimes walk alone.", author: "Goethe", theme: "solitude" },
    happy: { quote: "Happiness is not something ready-made. It comes from your own actions.", author: "Dalai Lama", theme: "presence" },
    anxious: { quote: "You don't have to control your thoughts. You just have to stop letting them control you.", author: "Dan Millman", theme: "control" },
    calm: { quote: "Within you, there is a stillness and a sanctuary to which you can retreat.", author: "Hermann Hesse", theme: "stillness" },
    excited: { quote: "The biggest adventure you can take is to live the life of your dreams.", author: "Oprah Winfrey", theme: "possibility" },
  };
  return quotes[mood] ?? quotes.calm;
}

function getOutroMessage(mood: MoodType): string {
  const messages: Record<MoodType, string> = {
    tired: "Rest was the right call. Come back when you're ready.",
    angry: "That needed to move through you. It did.",
    motivated: "The momentum is real now. Don't let it sit still.",
    heartbroken: "You made it through. That's enough.",
    bored: "Something shifted. What do you notice?",
    lonely: "312 people just like you are in rooms right now.",
    happy: "Good moments are worth remembering. This was one.",
    anxious: "Your nervous system did the work. Feel the difference.",
    calm: "That stillness doesn't have to end here.",
    excited: "Go. Now. Don't wait.",
  };
  return messages[mood];
}
