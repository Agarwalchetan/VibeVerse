import type { MoodType } from "@vibeverse/shared-types";

// ─── TYPES ───────────────────────────────────────────────────────────────────

export interface YouTubeVideo {
  videoId: string;
  title: string;
  thumbnailUrl: string;
  channelTitle: string;
  embedUrl: string;
}

interface YouTubeSearchResponse {
  items: Array<{
    id: {
      videoId: string;
    };
    snippet: {
      title: string;
      channelTitle: string;
      thumbnails: {
        high: {
          url: string;
        };
        medium: {
          url: string;
        };
        default: {
          url: string;
        };
      };
    };
  }>;
}

// ─── MOOD TO SEARCH QUERY MAPPING ────────────────────────────────────────────

const MOOD_YOUTUBE_QUERIES: Record<MoodType, string[]> = {
  tired: [
    "relaxing sleep music",
    "peaceful nature sounds",
    "calming ambient music for sleep",
  ],
  angry: [
    "intense workout music",
    "rage room compilation",
    "stress relief punching bag workout",
  ],
  motivated: [
    "motivational speech with music",
    "workout motivation video",
    "success mindset compilation",
  ],
  heartbroken: [
    "sad songs playlist",
    "heartbreak healing music",
    "emotional piano music",
  ],
  bored: [
    "fun music video compilation",
    "viral dance challenges",
    "satisfying videos compilation",
  ],
  lonely: [
    "late night lofi beats",
    "comforting music for lonely nights",
    "introspective indie music",
  ],
  happy: [
    "feel good music video",
    "happy songs playlist",
    "uplifting music compilation",
  ],
  anxious: [
    "anxiety relief breathing music",
    "calming meditation music",
    "stress relief nature sounds",
  ],
  calm: [
    "calm lofi study music",
    "peaceful meditation music",
    "relaxing piano music",
  ],
  excited: [
    "party music video",
    "hype music compilation",
    "celebration dance music",
  ],
};

// ─── SERVICE FUNCTIONS ───────────────────────────────────────────────────────

/**
 * Build search query for YouTube based on mood
 */
export function buildYouTubeQuery(mood: MoodType): string {
  const queries = MOOD_YOUTUBE_QUERIES[mood];
  return queries[Math.floor(Math.random() * queries.length)];
}

/**
 * Search YouTube for videos matching the mood
 */
export async function searchYouTubeVideos(
  mood: MoodType,
  maxResults: number = 3
): Promise<YouTubeVideo[]> {
  const apiKey = process.env.YOUTUBE_API_KEY;

  if (!apiKey) {
    throw new Error("YouTube API key not configured");
  }

  const query = buildYouTubeQuery(mood);

  const searchParams = new URLSearchParams({
    part: "snippet",
    type: "video",
    q: query,
    maxResults: String(maxResults),
    key: apiKey,
    videoEmbeddable: "true",
    safeSearch: "strict",
  });

  const response = await fetch(
    `https://www.googleapis.com/youtube/v3/search?${searchParams}`
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`YouTube search failed: ${error}`);
  }

  const data: YouTubeSearchResponse = await response.json();

  return data.items.map((item) => ({
    videoId: item.id.videoId,
    title: item.snippet.title,
    channelTitle: item.snippet.channelTitle,
    thumbnailUrl:
      item.snippet.thumbnails.high?.url ||
      item.snippet.thumbnails.medium?.url ||
      item.snippet.thumbnails.default?.url,
    embedUrl: `https://www.youtube.com/embed/${item.id.videoId}?autoplay=0&rel=0`,
  }));
}

/**
 * Get videos for a mood session (with fallback for missing credentials)
 */
export async function getVideosForMood(
  mood: MoodType
): Promise<{ videos: YouTubeVideo[]; source: "youtube" | "fallback" }> {
  try {
    const videos = await searchYouTubeVideos(mood, 3);
    return { videos, source: "youtube" };
  } catch (error) {
    console.warn("YouTube search failed, using fallback:", error);
    return { videos: getFallbackVideos(mood), source: "fallback" };
  }
}

/**
 * Fallback videos when YouTube API is unavailable
 * These are curated video IDs that match each mood
 */
function getFallbackVideos(mood: MoodType): YouTubeVideo[] {
  const fallbackVideos: Record<MoodType, YouTubeVideo[]> = {
    tired: [
      {
        videoId: "lTRiuFIWV54",
        title: "Relaxing Sleep Music - Deep Sleeping Music",
        channelTitle: "Soothing Relaxation",
        thumbnailUrl: "https://i.ytimg.com/vi/lTRiuFIWV54/hqdefault.jpg",
        embedUrl: "https://www.youtube.com/embed/lTRiuFIWV54?autoplay=0&rel=0",
      },
    ],
    angry: [
      {
        videoId: "9EcjWd-O4jI",
        title: "Best Workout Music Mix - Gym Motivation",
        channelTitle: "Workout Music",
        thumbnailUrl: "https://i.ytimg.com/vi/9EcjWd-O4jI/hqdefault.jpg",
        embedUrl: "https://www.youtube.com/embed/9EcjWd-O4jI?autoplay=0&rel=0",
      },
    ],
    motivated: [
      {
        videoId: "ZXsQAXx_ao0",
        title: "Best Motivational Video Ever",
        channelTitle: "Motivation",
        thumbnailUrl: "https://i.ytimg.com/vi/ZXsQAXx_ao0/hqdefault.jpg",
        embedUrl: "https://www.youtube.com/embed/ZXsQAXx_ao0?autoplay=0&rel=0",
      },
    ],
    heartbroken: [
      {
        videoId: "JGwWNGJdvx8",
        title: "Ed Sheeran - Shape of You",
        channelTitle: "Ed Sheeran",
        thumbnailUrl: "https://i.ytimg.com/vi/JGwWNGJdvx8/hqdefault.jpg",
        embedUrl: "https://www.youtube.com/embed/JGwWNGJdvx8?autoplay=0&rel=0",
      },
    ],
    bored: [
      {
        videoId: "kJQP7kiw5Fk",
        title: "Luis Fonsi - Despacito ft. Daddy Yankee",
        channelTitle: "Luis Fonsi",
        thumbnailUrl: "https://i.ytimg.com/vi/kJQP7kiw5Fk/hqdefault.jpg",
        embedUrl: "https://www.youtube.com/embed/kJQP7kiw5Fk?autoplay=0&rel=0",
      },
    ],
    lonely: [
      {
        videoId: "5qap5aO4i9A",
        title: "Lofi Hip Hop Radio - Beats to Relax/Study to",
        channelTitle: "Lofi Girl",
        thumbnailUrl: "https://i.ytimg.com/vi/5qap5aO4i9A/hqdefault.jpg",
        embedUrl: "https://www.youtube.com/embed/5qap5aO4i9A?autoplay=0&rel=0",
      },
    ],
    happy: [
      {
        videoId: "ZbZSe6N_BXs",
        title: "Pharrell Williams - Happy",
        channelTitle: "Pharrell Williams",
        thumbnailUrl: "https://i.ytimg.com/vi/ZbZSe6N_BXs/hqdefault.jpg",
        embedUrl: "https://www.youtube.com/embed/ZbZSe6N_BXs?autoplay=0&rel=0",
      },
    ],
    anxious: [
      {
        videoId: "1ZYbU82GVz4",
        title: "Relaxing Music for Stress Relief",
        channelTitle: "Yellow Brick Cinema",
        thumbnailUrl: "https://i.ytimg.com/vi/1ZYbU82GVz4/hqdefault.jpg",
        embedUrl: "https://www.youtube.com/embed/1ZYbU82GVz4?autoplay=0&rel=0",
      },
    ],
    calm: [
      {
        videoId: "lFcSrYw-ARY",
        title: "Peaceful Piano - Relaxing Music",
        channelTitle: "Relaxing Music",
        thumbnailUrl: "https://i.ytimg.com/vi/lFcSrYw-ARY/hqdefault.jpg",
        embedUrl: "https://www.youtube.com/embed/lFcSrYw-ARY?autoplay=0&rel=0",
      },
    ],
    excited: [
      {
        videoId: "fJ9rUzIMcZQ",
        title: "Queen - Bohemian Rhapsody",
        channelTitle: "Queen Official",
        thumbnailUrl: "https://i.ytimg.com/vi/fJ9rUzIMcZQ/hqdefault.jpg",
        embedUrl: "https://www.youtube.com/embed/fJ9rUzIMcZQ?autoplay=0&rel=0",
      },
    ],
  };

  return fallbackVideos[mood] || [];
}
