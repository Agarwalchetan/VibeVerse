import { useRoomStore } from "../../../apps/web/src/store/room-store";
import type { Room, RoomParticipant, ChatMessage } from "@vibeverse/shared-types";

// Reset store state between tests
beforeEach(() => {
  useRoomStore.setState({
    currentRoom: null,
    participants: [],
    messages: [],
    isConnected: false,
    isMuted: true,
    handRaised: false,
  });
});

const makeRoom = (overrides = {}): Room => ({
  id: "room-1",
  name: "Test Room",
  type: "lofi_chill",
  moodTag: "calm",
  energyLevel: "low",
  aiTopic: "Let's talk",
  participantCount: 0,
  maxParticipants: 50,
  isActive: true,
  createdAt: new Date(),
  ...overrides,
});

const makeParticipant = (userId: string, overrides = {}): RoomParticipant => ({
  userId,
  displayName: `User ${userId}`,
  isAnonymous: false,
  isSpeaking: false,
  isMuted: true,
  handRaised: false,
  joinedAt: new Date(),
  ...overrides,
});

const makeMessage = (id: string, overrides = {}): ChatMessage => ({
  id,
  roomId: "room-1",
  userId: "user-1",
  displayName: "Alice",
  content: `Message ${id}`,
  isAnonymous: false,
  flagged: false,
  createdAt: new Date(),
  ...overrides,
});

describe("useRoomStore — initial state", () => {
  it("should have null currentRoom", () => {
    expect(useRoomStore.getState().currentRoom).toBeNull();
  });

  it("should have empty participants", () => {
    expect(useRoomStore.getState().participants).toEqual([]);
  });

  it("should have empty messages", () => {
    expect(useRoomStore.getState().messages).toEqual([]);
  });

  it("should not be connected", () => {
    expect(useRoomStore.getState().isConnected).toBe(false);
  });

  it("should be muted by default", () => {
    expect(useRoomStore.getState().isMuted).toBe(true);
  });

  it("should not have hand raised", () => {
    expect(useRoomStore.getState().handRaised).toBe(false);
  });
});

describe("useRoomStore — setRoom", () => {
  it("should set a room", () => {
    const room = makeRoom();
    useRoomStore.getState().setRoom(room);
    expect(useRoomStore.getState().currentRoom).toEqual(room);
  });

  it("should clear the room when set to null", () => {
    useRoomStore.getState().setRoom(makeRoom());
    useRoomStore.getState().setRoom(null);
    expect(useRoomStore.getState().currentRoom).toBeNull();
  });
});

describe("useRoomStore — addParticipant / removeParticipant", () => {
  it("should add a participant", () => {
    useRoomStore.getState().addParticipant(makeParticipant("user-1"));
    expect(useRoomStore.getState().participants).toHaveLength(1);
  });

  it("should add multiple participants", () => {
    useRoomStore.getState().addParticipant(makeParticipant("user-1"));
    useRoomStore.getState().addParticipant(makeParticipant("user-2"));
    expect(useRoomStore.getState().participants).toHaveLength(2);
  });

  it("should remove a participant by userId", () => {
    useRoomStore.getState().addParticipant(makeParticipant("user-1"));
    useRoomStore.getState().addParticipant(makeParticipant("user-2"));
    useRoomStore.getState().removeParticipant("user-1");
    expect(useRoomStore.getState().participants).toHaveLength(1);
    expect(useRoomStore.getState().participants[0].userId).toBe("user-2");
  });

  it("should not change participants when removing non-existent userId", () => {
    useRoomStore.getState().addParticipant(makeParticipant("user-1"));
    useRoomStore.getState().removeParticipant("non-existent");
    expect(useRoomStore.getState().participants).toHaveLength(1);
  });
});

describe("useRoomStore — addMessage", () => {
  it("should add a message", () => {
    useRoomStore.getState().addMessage(makeMessage("msg-1"));
    expect(useRoomStore.getState().messages).toHaveLength(1);
  });

  it("should keep messages in insertion order", () => {
    useRoomStore.getState().addMessage(makeMessage("msg-1"));
    useRoomStore.getState().addMessage(makeMessage("msg-2"));
    const msgs = useRoomStore.getState().messages;
    expect(msgs[0].id).toBe("msg-1");
    expect(msgs[1].id).toBe("msg-2");
  });

  it("should cap messages at 200", () => {
    for (let i = 0; i < 210; i++) {
      useRoomStore.getState().addMessage(makeMessage(`msg-${i}`));
    }
    expect(useRoomStore.getState().messages).toHaveLength(200);
  });

  it("should drop oldest messages when cap is exceeded", () => {
    for (let i = 0; i < 210; i++) {
      useRoomStore.getState().addMessage(makeMessage(`msg-${i}`));
    }
    const messages = useRoomStore.getState().messages;
    // msg-0 through msg-9 should be dropped
    expect(messages[0].id).toBe("msg-10");
    expect(messages[messages.length - 1].id).toBe("msg-209");
  });
});

describe("useRoomStore — setConnected / setMuted / setHandRaised", () => {
  it("should set isConnected to true", () => {
    useRoomStore.getState().setConnected(true);
    expect(useRoomStore.getState().isConnected).toBe(true);
  });

  it("should set isMuted to false", () => {
    useRoomStore.getState().setMuted(false);
    expect(useRoomStore.getState().isMuted).toBe(false);
  });

  it("should set handRaised to true", () => {
    useRoomStore.getState().setHandRaised(true);
    expect(useRoomStore.getState().handRaised).toBe(true);
  });
});

describe("useRoomStore — clearRoom", () => {
  it("should reset all room state to defaults", () => {
    useRoomStore.getState().setRoom(makeRoom());
    useRoomStore.getState().addParticipant(makeParticipant("user-1"));
    useRoomStore.getState().addMessage(makeMessage("msg-1"));
    useRoomStore.getState().setConnected(true);
    useRoomStore.getState().setMuted(false);
    useRoomStore.getState().setHandRaised(true);

    useRoomStore.getState().clearRoom();

    const state = useRoomStore.getState();
    expect(state.currentRoom).toBeNull();
    expect(state.participants).toEqual([]);
    expect(state.messages).toEqual([]);
    expect(state.isConnected).toBe(false);
    expect(state.isMuted).toBe(true);
    expect(state.handRaised).toBe(false);
  });
});
