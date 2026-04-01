"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Video, VideoOff, Mic, MicOff, PhoneOff } from "lucide-react";
import dynamic from "next/dynamic";

// Dynamically import LiveKit to reduce initial bundle size
const LiveKitVideo = dynamic(
  () => import("./LiveKitVideo").then((mod) => mod.LiveKitVideo),
  { 
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center h-full bg-dark-900/50 rounded-xl">
        <div className="animate-pulse text-white/30">Loading video...</div>
      </div>
    ),
  }
);

interface VideoRoomProps {
  roomId: string;
  userId: string;
  displayName: string;
  accentColor?: string;
  onJoinVideo?: () => void;
  onLeaveVideo?: () => void;
}

export function VideoRoom({
  roomId,
  userId,
  displayName,
  accentColor = "#8b5cf6",
  onJoinVideo,
  onLeaveVideo,
}: VideoRoomProps) {
  const [isVideoEnabled, setIsVideoEnabled] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const joinVideo = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
      const response = await fetch(`${apiUrl}/api/rooms/${roomId}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          displayName,
          canSpeak: true,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to join video room");
      }

      const data = await response.json();
      setToken(data.livekitToken);
      setIsVideoEnabled(true);
      onJoinVideo?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to join video");
      console.error("Failed to join video:", err);
    } finally {
      setIsLoading(false);
    }
  }, [roomId, userId, displayName, onJoinVideo]);

  const leaveVideo = useCallback(() => {
    setIsVideoEnabled(false);
    setToken(null);
    onLeaveVideo?.();
  }, [onLeaveVideo]);

  if (!isVideoEnabled) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center h-full min-h-[200px] bg-dark-900/30 rounded-xl border border-white/5 p-6"
      >
        <div
          className="w-20 h-20 rounded-full flex items-center justify-center mb-4"
          style={{ background: `${accentColor}20` }}
        >
          <Video className="w-8 h-8" style={{ color: accentColor }} />
        </div>
        
        <h3 className="text-white/80 font-medium mb-2">Join Video Chat</h3>
        <p className="text-white/40 text-sm text-center mb-4 max-w-xs">
          Connect face-to-face with others in this room
        </p>

        {error && (
          <p className="text-red-400 text-sm mb-4">{error}</p>
        )}

        <button
          onClick={joinVideo}
          disabled={isLoading}
          className="px-6 py-2.5 rounded-full font-medium text-sm transition-all disabled:opacity-50"
          style={{
            background: accentColor,
            color: "white",
          }}
        >
          {isLoading ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Connecting...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <Video className="w-4 h-4" />
              Join Video
            </span>
          )}
        </button>
      </motion.div>
    );
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key="video-room"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="h-full min-h-[300px]"
      >
        {token && (
          <LiveKitVideo
            token={token}
            roomName={roomId}
            onDisconnect={leaveVideo}
            accentColor={accentColor}
          />
        )}
      </motion.div>
    </AnimatePresence>
  );
}

// Compact video controls for the room header
export function VideoControls({
  isVideoEnabled,
  isMicEnabled,
  onToggleVideo,
  onToggleMic,
  onLeave,
}: {
  isVideoEnabled: boolean;
  isMicEnabled: boolean;
  onToggleVideo: () => void;
  onToggleMic: () => void;
  onLeave: () => void;
  accentColor?: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <button
        onClick={onToggleMic}
        className={`p-2 rounded-full transition-all ${
          isMicEnabled
            ? "bg-white/10 hover:bg-white/20"
            : "bg-red-500/20 text-red-400"
        }`}
        title={isMicEnabled ? "Mute" : "Unmute"}
      >
        {isMicEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
      </button>

      <button
        onClick={onToggleVideo}
        className={`p-2 rounded-full transition-all ${
          isVideoEnabled
            ? "bg-white/10 hover:bg-white/20"
            : "bg-red-500/20 text-red-400"
        }`}
        title={isVideoEnabled ? "Turn off camera" : "Turn on camera"}
      >
        {isVideoEnabled ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
      </button>

      <button
        onClick={onLeave}
        className="p-2 rounded-full bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-all"
        title="Leave video"
      >
        <PhoneOff className="w-4 h-4" />
      </button>
    </div>
  );
}
