/**
 * Typed API client for communicating with apps/server.
 * All requests include the NextAuth JWT session token automatically.
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

async function apiFetch<T>(
  path: string,
  options: RequestInit & { token?: string } = {}
): Promise<T> {
  const { token, ...fetchOptions } = options;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(fetchOptions.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...fetchOptions,
    headers,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(body.error ?? `HTTP ${res.status}`);
  }

  return res.json() as Promise<T>;
}

// ─── Sessions ────────────────────────────────────────────────────────────────

export interface GenerateSessionPayload {
  userId: string;
  mood: string;
  energyLevel: number;
  musicPreferences?: string[];
}

export function generateSession(payload: GenerateSessionPayload, token?: string) {
  return apiFetch<{ session: Record<string, unknown> }>("/api/sessions", {
    method: "POST",
    body: JSON.stringify(payload),
    token,
  });
}

export function completeSession(sessionId: string, token?: string) {
  return apiFetch<{ session: Record<string, unknown> }>(
    `/api/sessions/${sessionId}/complete`,
    { method: "PATCH", token }
  );
}

export function getUserSessions(userId: string, token?: string) {
  return apiFetch<{ sessions: Record<string, unknown>[] }>(
    `/api/sessions/user/${userId}`,
    { token }
  );
}

// ─── Rooms ───────────────────────────────────────────────────────────────────

export function getRooms(mood?: string, token?: string) {
  const qs = mood ? `?mood=${mood}` : "";
  return apiFetch<{ rooms: Record<string, unknown>[] }>(`/api/rooms${qs}`, {
    token,
  });
}

export function getRoom(id: string, token?: string) {
  return apiFetch<{ room: Record<string, unknown> }>(`/api/rooms/${id}`, {
    token,
  });
}

export interface CreateRoomPayload {
  name: string;
  type: string;
  moodTag: string;
  energyLevel?: string;
  maxParticipants?: number;
  isPrivate?: boolean;
  creatorId?: string;
}

export function createRoom(payload: CreateRoomPayload, token?: string) {
  return apiFetch<{ room: Record<string, unknown> }>("/api/rooms", {
    method: "POST",
    body: JSON.stringify(payload),
    token,
  });
}

export interface JoinRoomPayload {
  userId: string;
  displayName: string;
  canSpeak?: boolean;
}

export function joinRoom(
  roomId: string,
  payload: JoinRoomPayload,
  token?: string
) {
  return apiFetch<{ livekitToken: string; room: Record<string, unknown> }>(
    `/api/rooms/${roomId}/join`,
    { method: "POST", body: JSON.stringify(payload), token }
  );
}

// ─── Analytics ───────────────────────────────────────────────────────────────

export function getUserAnalytics(userId: string, token?: string) {
  return apiFetch<Record<string, unknown>>(
    `/api/analytics/user/${userId}`,
    { token }
  );
}

// ─── Users (profile / onboarding) ────────────────────────────────────────────

export function getMe(token?: string) {
  return apiFetch<{ user: Record<string, unknown> }>("/api/users/me", {
    token,
  });
}

export interface OnboardingPayload {
  userId: string;
  initialMood: string;
  energyLevel: number;
  personalityType?: string;
  musicGenres?: string[];
  copingStrategies?: string[];
}

export function submitOnboarding(payload: OnboardingPayload, token?: string) {
  return apiFetch<{ success: boolean }>("/api/users/onboarding", {
    method: "POST",
    body: JSON.stringify(payload),
    token,
  });
}

// ─── Media (Spotify + YouTube) ───────────────────────────────────────────────

export interface SpotifyTrack {
  trackId: string;
  name: string;
  artist: string;
  previewUrl: string | null;
  embedUri: string;
  albumArt: string;
}

export interface YouTubeVideo {
  videoId: string;
  title: string;
  thumbnailUrl: string;
  channelTitle: string;
  embedUrl: string;
}

export interface SpotifyResponse {
  tracks: SpotifyTrack[];
  source: "spotify" | "fallback";
  mood: string;
  energy: number;
}

export interface YouTubeResponse {
  videos: YouTubeVideo[];
  source: "youtube" | "fallback";
  mood: string;
}

export function getSpotifyTracks(mood: string, energy: number = 3) {
  return apiFetch<SpotifyResponse>(
    `/api/media/spotify?mood=${mood}&energy=${energy}`
  );
}

export function getYouTubeVideos(mood: string) {
  return apiFetch<YouTubeResponse>(`/api/media/youtube?mood=${mood}`);
}
