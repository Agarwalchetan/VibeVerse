import { create } from "zustand";
import type { Room, RoomParticipant, ChatMessage } from "@vibeverse/shared-types";

interface RoomState {
  currentRoom: Room | null;
  participants: RoomParticipant[];
  messages: ChatMessage[];
  isConnected: boolean;
  isMuted: boolean;
  handRaised: boolean;

  setRoom: (room: Room | null) => void;
  addParticipant: (participant: RoomParticipant) => void;
  removeParticipant: (userId: string) => void;
  addMessage: (message: ChatMessage) => void;
  setConnected: (connected: boolean) => void;
  setMuted: (muted: boolean) => void;
  setHandRaised: (raised: boolean) => void;
  clearRoom: () => void;
}

export const useRoomStore = create<RoomState>()((set) => ({
  currentRoom: null,
  participants: [],
  messages: [],
  isConnected: false,
  isMuted: true,
  handRaised: false,

  setRoom: (room) => set({ currentRoom: room }),
  addParticipant: (participant) =>
    set((state) => ({
      participants: [...state.participants, participant],
    })),
  removeParticipant: (userId) =>
    set((state) => ({
      participants: state.participants.filter((p) => p.userId !== userId),
    })),
  addMessage: (message) =>
    set((state) => ({
      messages: [...state.messages.slice(-199), message], // keep last 200
    })),
  setConnected: (isConnected) => set({ isConnected }),
  setMuted: (isMuted) => set({ isMuted }),
  setHandRaised: (handRaised) => set({ handRaised }),
  clearRoom: () =>
    set({
      currentRoom: null,
      participants: [],
      messages: [],
      isConnected: false,
      isMuted: true,
      handRaised: false,
    }),
}));
