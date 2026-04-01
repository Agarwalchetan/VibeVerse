"use client";

import { useEffect, useState } from "react";
import {
  LiveKitRoom,
  GridLayout,
  ParticipantTile,
  RoomAudioRenderer,
  ControlBar,
  useTracks,
  useParticipants,
} from "@livekit/components-react";
import { Track } from "livekit-client";
import "@livekit/components-styles";
import { motion, AnimatePresence } from "framer-motion";

interface LiveKitVideoProps {
  token: string;
  roomName: string;
  onDisconnect?: () => void;
  accentColor?: string;
}

export function LiveKitVideo({ token, onDisconnect, accentColor = "#8b5cf6" }: LiveKitVideoProps) {
  const serverUrl = process.env.NEXT_PUBLIC_LIVEKIT_URL;

  if (!serverUrl) {
    return (
      <div className="flex items-center justify-center h-full bg-dark-900 rounded-xl p-6">
        <p className="text-white/50 text-sm">LiveKit URL not configured</p>
      </div>
    );
  }

  return (
    <LiveKitRoom
      token={token}
      serverUrl={serverUrl}
      connect={true}
      audio={true}
      video={true}
      onDisconnected={() => {
        onDisconnect?.();
      }}
      data-lk-theme="default"
      style={{
        "--lk-accent": accentColor,
        "--lk-bg": "#0a0a0f",
        "--lk-bg2": "#12121a",
      } as React.CSSProperties}
      className="h-full rounded-xl overflow-hidden"
    >
      <VideoLayout accentColor={accentColor} />
      <RoomAudioRenderer />
    </LiveKitRoom>
  );
}

function VideoLayout({ accentColor }: { accentColor: string }) {
  const tracks = useTracks(
    [
      { source: Track.Source.Camera, withPlaceholder: true },
      { source: Track.Source.ScreenShare, withPlaceholder: false },
    ],
    { onlySubscribed: false }
  );
  
  const participants = useParticipants();
  const hasVideoTracks = tracks.some(
    (t) => t.publication?.track && t.source === Track.Source.Camera
  );

  return (
    <div className="flex flex-col h-full">
      {/* Video Grid */}
      <div className="flex-1 p-2">
        {hasVideoTracks ? (
          <GridLayout tracks={tracks} className="h-full">
            <ParticipantTile />
          </GridLayout>
        ) : (
          <AudioOnlyLayout participants={participants} accentColor={accentColor} />
        )}
      </div>

      {/* Control Bar */}
      <ControlBar
        variation="minimal"
        controls={{
          microphone: true,
          camera: true,
          screenShare: true,
          leave: true,
        }}
        className="!bg-dark-900/80 backdrop-blur-xl border-t border-white/5"
      />
    </div>
  );
}

function AudioOnlyLayout({ participants, accentColor }: { participants: any[]; accentColor: string }) {
  return (
    <div className="h-full flex items-center justify-center">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 max-w-2xl w-full p-4">
        <AnimatePresence>
          {participants.map((participant) => (
            <motion.div
              key={participant.identity}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="flex flex-col items-center gap-2 p-4 rounded-xl bg-dark-800/50 border border-white/5"
            >
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center text-xl font-semibold"
                style={{ background: `${accentColor}30` }}
              >
                {participant.name?.[0] || participant.identity[0]}
              </div>
              <span className="text-white/70 text-sm truncate max-w-full">
                {participant.name || participant.identity}
              </span>
              <SpeakingIndicator participant={participant} accentColor={accentColor} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

function SpeakingIndicator({ participant, accentColor }: { participant: any; accentColor: string }) {
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    const handleSpeakingChange = (speaking: boolean) => setIsSpeaking(speaking);

    participant.on("isSpeakingChanged", handleSpeakingChange);

    return () => {
      participant.off("isSpeakingChanged", handleSpeakingChange);
    };
  }, [participant]);

  return (
    <div className="flex items-center gap-1">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="w-1 rounded-full"
          style={{ background: isSpeaking ? accentColor : "rgba(255,255,255,0.2)" }}
          animate={{
            height: isSpeaking ? [4, 12, 4] : 4,
          }}
          transition={{
            duration: 0.5,
            repeat: isSpeaking ? Infinity : 0,
            delay: i * 0.1,
          }}
        />
      ))}
    </div>
  );
}
