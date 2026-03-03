import { Server, Socket } from "socket.io";
import type { ServerToClientEvents, ClientToServerEvents } from "@vibeverse/shared-types";
import { prisma } from "../lib/prisma";
import { moderateMessage, generateSilenceBreaker } from "../services/ai.service";
import { rateLimit } from "../middleware/socket-rate-limit";

// Track silence timers per room
const silenceTimers = new Map<string, NodeJS.Timeout>();

export function registerSocketHandlers(io: Server) {
  io.on(
    "connection",
    (socket: Socket<ClientToServerEvents, ServerToClientEvents>) => {
      console.log(`[Socket] Connected: ${socket.id}`);

      // ─── JOIN ROOM ──────────────────────────────────────────────────────
      socket.on("room:join", async (roomId, displayName) => {
        try {
          socket.join(roomId);
          socket.data.roomId = roomId;
          socket.data.displayName = displayName;

          // Broadcast participant joined
          const participant = {
            userId: socket.id,
            displayName,
            isAnonymous: true,
            isSpeaking: false,
            isMuted: true,
            handRaised: false,
            joinedAt: new Date(),
          };

          socket.to(roomId).emit("room:participant-joined", participant);

          // Reset silence timer
          resetSilenceTimer(io, roomId);

          console.log(`[Socket] ${displayName} joined room ${roomId}`);
        } catch (err) {
          console.error("[Socket] room:join error", err);
        }
      });

      // ─── LEAVE ROOM ─────────────────────────────────────────────────────
      socket.on("room:leave", (roomId) => {
        socket.leave(roomId);
        socket.to(roomId).emit("room:participant-left", socket.id);
      });

      // ─── SEND MESSAGE ────────────────────────────────────────────────────
      socket.on("room:message", async (content) => {
        const roomId = socket.data.roomId;
        const displayName = socket.data.displayName || "Anonymous";

        if (!roomId) return;

        // Client-side rate limit
        if (!rateLimit(socket.id, "message", 5, 5000)) {
          socket.emit("moderation:warning", "You're sending messages too fast.");
          return;
        }

        try {
          // Run moderation
          const modResult = await moderateMessage({
            messageText: content,
            userId: socket.id,
            roomId,
          });

          if (modResult.action === "remove" || modResult.action === "flag") {
            socket.emit(
              "moderation:warning",
              "Your message was removed. " + (modResult.reason || "")
            );
            return;
          }

          if (modResult.action === "mute") {
            socket.emit("moderation:warning", "You have been temporarily muted.");
            socket.data.mutedUntil = Date.now() + 60_000;
            return;
          }

          if (modResult.action === "warn") {
            socket.emit(
              "moderation:warning",
              "Watch your language. " + (modResult.reason || "")
            );
          }

          // Build message object
          const message = {
            id: `${Date.now()}-${socket.id.slice(0, 6)}`,
            roomId,
            userId: socket.id,
            displayName,
            content,
            isAnonymous: true,
            moderationScore: modResult.riskScore,
            flagged: modResult.action === "flag",
            createdAt: new Date(),
          };

          // Broadcast to room
          io.to(roomId).emit("room:message", message);

          // Reset silence timer on activity
          resetSilenceTimer(io, roomId);
        } catch (err) {
          console.error("[Socket] room:message error", err);
        }
      });

      // ─── REACTION ────────────────────────────────────────────────────────
      socket.on("room:reaction", (emoji) => {
        const roomId = socket.data.roomId;
        if (!roomId) return;

        if (!rateLimit(socket.id, "reaction", 10, 5000)) return;

        io.to(roomId).emit("room:reaction", emoji, socket.id);
      });

      // ─── RAISE HAND ──────────────────────────────────────────────────────
      socket.on("room:raise-hand", () => {
        const roomId = socket.data.roomId;
        if (!roomId) return;
        socket.data.handRaised = true;
        io.to(roomId).emit("room:participant-joined", {
          userId: socket.id,
          displayName: socket.data.displayName || "Anonymous",
          isAnonymous: true,
          isSpeaking: false,
          isMuted: true,
          handRaised: true,
          joinedAt: new Date(),
        });
      });

      socket.on("room:lower-hand", () => {
        const roomId = socket.data.roomId;
        if (!roomId) return;
        socket.data.handRaised = false;
      });

      // ─── DISCONNECT ──────────────────────────────────────────────────────
      socket.on("disconnect", () => {
        const roomId = socket.data.roomId;
        if (roomId) {
          socket.to(roomId).emit("room:participant-left", socket.id);
        }
        console.log(`[Socket] Disconnected: ${socket.id}`);
      });
    }
  );
}

// ─── SILENCE TIMER ────────────────────────────────────────────────────────────

function resetSilenceTimer(io: Server, roomId: string) {
  if (silenceTimers.has(roomId)) {
    clearTimeout(silenceTimers.get(roomId)!);
  }

  const timer = setTimeout(async () => {
    // Get room info from socket rooms
    const sockets = await io.in(roomId).fetchSockets();
    if (sockets.length < 2) return; // Don't bother if nobody's there

    try {
      const message = await generateSilenceBreaker("mixed", "general");
      io.to(roomId).emit("room:ai-message", message);
    } catch {
      // Fail silently
    }
  }, 90_000); // 90 seconds of silence

  silenceTimers.set(roomId, timer);
}
