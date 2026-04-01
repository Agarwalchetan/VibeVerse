"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useParams } from "next/navigation";
import Link from "next/link";
import { io, Socket } from "socket.io-client";
import { Video, VideoOff } from "lucide-react";
import { useRoomStore } from "@/store/room-store";
import { MOOD_LABELS, ROOM_TYPE_LABELS } from "@vibeverse/ui";
import { VideoRoom } from "@/components/rooms/VideoRoom";
import type { ChatMessage, MoodType, RoomType } from "@vibeverse/shared-types";

const MOCK_ROOM = {
  id: "1",
  name: "Late Night Lonely 2AM",
  type: "vent" as RoomType,
  moodTag: "lonely" as MoodType,
  aiTopic: "What's one thing you wish someone understood about you?",
  aiFollowUps: [
    "Is there someone in your life who comes close to understanding that?",
    "What would it feel like if someone finally did?",
    "What's stopping you from saying it out loud?",
  ],
  energyLevel: "low",
  participantCount: 24,
};

const REACTION_EMOJIS = ["💙", "🫂", "🔥", "💔", "😂", "👏", "🌙", "✨"];

export default function RoomPage() {
  const params = useParams();
  const roomId = params.id as string;

  const { clearRoom } = useRoomStore();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [isMuted, setIsMuted] = useState(true);
  const [handRaised, setHandRaised] = useState(false);
  const [participantCount, setParticipantCount] = useState(MOCK_ROOM.participantCount);
  const [showReactions, setShowReactions] = useState(false);
  const [floatingReactions, setFloatingReactions] = useState<{ id: string; emoji: string; x: number }[]>([]);
  const [aiMessages, setAiMessages] = useState<string[]>([]);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [moderationWarning, setModerationWarning] = useState<string | null>(null);
  const [showVideo, setShowVideo] = useState(false);
  const [userId] = useState(() => `user_${Math.random().toString(36).substring(2, 10)}`);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const displayName = `Anonymous_${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

  useEffect(() => {
    // Connect to Socket.io
    const serverUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
    const s = io(serverUrl, { transports: ["websocket", "polling"] });

    s.on("connect", () => {
      setIsConnected(true);
      s.emit("room:join", roomId, displayName);
    });

    s.on("disconnect", () => setIsConnected(false));

    s.on("room:message", (msg: ChatMessage) => {
      setMessages((prev) => [...prev.slice(-100), msg]);
    });

    s.on("room:participant-joined", () => {
      setParticipantCount((c) => c + 1);
    });

    s.on("room:participant-left", () => {
      setParticipantCount((c) => Math.max(0, c - 1));
    });

    s.on("room:reaction", (emoji: string) => {
      addFloatingReaction(emoji);
    });

    s.on("room:ai-message", (msg: string) => {
      setAiMessages((prev) => [...prev, msg]);
    });

    s.on("moderation:warning", (reason: string) => {
      setModerationWarning(reason);
      setTimeout(() => setModerationWarning(null), 4000);
    });

    setSocket(s);

    // Seed initial AI message
    setAiMessages([`"${MOCK_ROOM.aiTopic}"`]);

    return () => {
      s.emit("room:leave", roomId);
      s.disconnect();
      clearRoom();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function sendMessage() {
    if (!inputText.trim() || !socket) return;
    socket.emit("room:message", inputText.trim());
    setInputText("");
  }

  function sendReaction(emoji: string) {
    socket?.emit("room:reaction", emoji);
    addFloatingReaction(emoji);
    setShowReactions(false);
  }

  function addFloatingReaction(emoji: string) {
    const id = Date.now().toString();
    const x = Math.random() * 80 + 10;
    setFloatingReactions((prev) => [...prev, { id, emoji, x }]);
    setTimeout(() => {
      setFloatingReactions((prev) => prev.filter((r) => r.id !== id));
    }, 2500);
  }

  function toggleHand() {
    setHandRaised(!handRaised);
    if (!handRaised) {
      socket?.emit("room:raise-hand");
    } else {
      socket?.emit("room:lower-hand");
    }
  }

  const mood = MOOD_LABELS[MOCK_ROOM.moodTag];
  const type = ROOM_TYPE_LABELS[MOCK_ROOM.type];

  return (
    <div
      className="min-h-screen text-white flex flex-col"
      style={{
        background: `radial-gradient(ellipse at top, ${getMoodColor(MOCK_ROOM.moodTag)}15 0%, #050507 50%)`,
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-dark-950/60 backdrop-blur-lg">
        <div className="flex items-center gap-3">
          <Link href="/rooms" className="text-white/40 hover:text-white transition-colors text-sm">←</Link>
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
            style={{ background: `${getMoodColor(MOCK_ROOM.moodTag)}20` }}
          >
            {mood.emoji}
          </div>
          <div>
            <h1 className="font-semibold text-white text-sm">{MOCK_ROOM.name}</h1>
            <div className="flex items-center gap-2 text-xs text-white/40">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              {participantCount} people
              <span>·</span>
              <span>{type.label}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowVideo(!showVideo)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              showVideo
                ? "bg-brand-violet text-white"
                : "bg-white/5 text-white/50 hover:bg-white/10 hover:text-white"
            }`}
          >
            {showVideo ? <VideoOff className="w-3.5 h-3.5" /> : <Video className="w-3.5 h-3.5" />}
            {showVideo ? "Hide Video" : "Join Video"}
          </button>
          {isConnected ? (
            <span className="text-xs text-green-500/70">Live</span>
          ) : (
            <span className="text-xs text-white/30">Connecting...</span>
          )}
        </div>
      </div>

      {/* AI Topic Banner */}
      <div
        className="px-6 py-3 text-sm border-b border-white/5"
        style={{ background: `${getMoodColor(MOCK_ROOM.moodTag)}10` }}
      >
        <span className="text-white/30 mr-2">AI Host:</span>
        <span className="text-white/70 italic">{aiMessages[aiMessages.length - 1]}</span>
      </div>

      {/* Video Panel */}
      <AnimatePresence>
        {showVideo && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="border-b border-white/5 overflow-hidden"
          >
            <div className="h-[300px] p-4">
              <VideoRoom
                roomId={roomId}
                userId={userId}
                displayName={displayName}
                accentColor={getMoodColor(MOCK_ROOM.moodTag)}
                onLeaveVideo={() => setShowVideo(false)}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating reactions */}
      <div className="fixed inset-0 pointer-events-none z-40">
        <AnimatePresence>
          {floatingReactions.map((r) => (
            <motion.div
              key={r.id}
              initial={{ opacity: 1, y: "85vh", scale: 0.5 }}
              animate={{ opacity: 0, y: "20vh", scale: 1.5 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 2.5, ease: "easeOut" }}
              className="absolute text-2xl"
              style={{ left: `${r.x}%` }}
            >
              {r.emoji}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Moderation warning */}
      <AnimatePresence>
        {moderationWarning && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-2xl bg-red-900/80 border border-red-500/30 text-sm text-red-200 backdrop-blur-lg max-w-sm text-center"
          >
            ⚠️ {moderationWarning}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
        {/* AI Follow-up prompts */}
        <div className="flex flex-wrap gap-2 mb-4">
          {MOCK_ROOM.aiFollowUps.map((prompt, i) => (
            <button
              key={i}
              onClick={() => setInputText(prompt)}
              className="text-xs px-3 py-1.5 rounded-full border border-white/10 text-white/40 hover:text-white hover:border-white/20 transition-all"
            >
              {prompt}
            </button>
          ))}
        </div>

        {messages.length === 0 && (
          <div className="text-center py-12">
            <div className="text-4xl mb-3">{mood.emoji}</div>
            <p className="text-white/30 text-sm">Be the first to speak.</p>
          </div>
        )}

        {messages.map((msg) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="group"
          >
            <div className="flex items-start gap-3">
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-xs flex-shrink-0 mt-0.5"
                style={{ background: `${getMoodColor(MOCK_ROOM.moodTag)}30` }}
              >
                {msg.displayName[0]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2 mb-0.5">
                  <span className="text-xs font-semibold text-white/60">{msg.displayName}</span>
                  <span className="text-xs text-white/20">
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
                <p className="text-white/80 text-sm leading-relaxed">{msg.content}</p>
              </div>
            </div>
          </motion.div>
        ))}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <div className="px-4 py-4 border-t border-white/5 bg-dark-950/80 backdrop-blur-lg">
        {/* Reaction bar */}
        <AnimatePresence>
          {showReactions && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="flex gap-2 mb-3 flex-wrap"
            >
              {REACTION_EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => sendReaction(emoji)}
                  className="text-2xl hover:scale-125 transition-transform duration-150"
                >
                  {emoji}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center gap-2">
          {/* Mic */}
          <button
            onClick={() => setIsMuted(!isMuted)}
            className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg transition-all ${
              !isMuted
                ? "bg-brand-violet text-white"
                : "bg-white/5 text-white/40 hover:bg-white/10"
            }`}
            title={isMuted ? "Request to speak" : "Mute"}
          >
            {isMuted ? "🎤" : "🔊"}
          </button>

          {/* Hand */}
          <button
            onClick={toggleHand}
            className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg transition-all ${
              handRaised
                ? "bg-brand-amber text-white"
                : "bg-white/5 text-white/40 hover:bg-white/10"
            }`}
            title="Raise hand"
          >
            ✋
          </button>

          {/* Reactions */}
          <button
            onClick={() => setShowReactions(!showReactions)}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-lg bg-white/5 text-white/40 hover:bg-white/10 transition-all"
          >
            💫
          </button>

          {/* Text input */}
          <input
            ref={inputRef}
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Say something..."
            maxLength={500}
            className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-4 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-white/20 transition-colors"
          />

          <button
            onClick={sendMessage}
            disabled={!inputText.trim()}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold disabled:opacity-30 disabled:cursor-not-allowed transition-all hover:scale-105"
            style={{ background: "linear-gradient(135deg, #8B5CF6, #EC4899)" }}
          >
            →
          </button>
        </div>
      </div>
    </div>
  );
}

function getMoodColor(mood: MoodType): string {
  const colors: Record<MoodType, string> = {
    tired: "#6B7280", angry: "#DC2626", motivated: "#F59E0B",
    heartbroken: "#F43F5E", bored: "#A78BFA", lonely: "#6366F1",
    happy: "#10B981", anxious: "#F97316", calm: "#3B82F6", excited: "#8B5CF6",
  };
  return colors[mood] ?? "#8B5CF6";
}
