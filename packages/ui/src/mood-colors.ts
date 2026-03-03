import type { MoodType } from "@vibeverse/shared-types";

// Mood-adaptive color system
// Each mood has: primary, secondary, accent, bg, text, glow
export const MOOD_COLORS: Record<
  MoodType,
  {
    primary: string;
    secondary: string;
    accent: string;
    bg: string;
    text: string;
    glow: string;
    gradient: string;
  }
> = {
  motivated: {
    primary: "#F59E0B",
    secondary: "#EF4444",
    accent: "#FCD34D",
    bg: "#1A0A00",
    text: "#FEF3C7",
    glow: "rgba(245,158,11,0.4)",
    gradient: "linear-gradient(135deg, #F59E0B 0%, #EF4444 100%)",
  },
  happy: {
    primary: "#10B981",
    secondary: "#6EE7B7",
    accent: "#A7F3D0",
    bg: "#001A0D",
    text: "#D1FAE5",
    glow: "rgba(16,185,129,0.4)",
    gradient: "linear-gradient(135deg, #10B981 0%, #3B82F6 100%)",
  },
  excited: {
    primary: "#8B5CF6",
    secondary: "#EC4899",
    accent: "#F472B6",
    bg: "#0D0014",
    text: "#F3E8FF",
    glow: "rgba(139,92,246,0.5)",
    gradient: "linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)",
  },
  calm: {
    primary: "#3B82F6",
    secondary: "#60A5FA",
    accent: "#93C5FD",
    bg: "#00071A",
    text: "#DBEAFE",
    glow: "rgba(59,130,246,0.3)",
    gradient: "linear-gradient(135deg, #3B82F6 0%, #06B6D4 100%)",
  },
  tired: {
    primary: "#6B7280",
    secondary: "#4B5563",
    accent: "#9CA3AF",
    bg: "#0A0A0A",
    text: "#E5E7EB",
    glow: "rgba(107,114,128,0.2)",
    gradient: "linear-gradient(135deg, #374151 0%, #6B7280 100%)",
  },
  lonely: {
    primary: "#6366F1",
    secondary: "#4338CA",
    accent: "#818CF8",
    bg: "#02020F",
    text: "#E0E7FF",
    glow: "rgba(99,102,241,0.3)",
    gradient: "linear-gradient(135deg, #1E1B4B 0%, #6366F1 100%)",
  },
  heartbroken: {
    primary: "#F43F5E",
    secondary: "#9F1239",
    accent: "#FB7185",
    bg: "#0F0005",
    text: "#FFE4E6",
    glow: "rgba(244,63,94,0.3)",
    gradient: "linear-gradient(135deg, #9F1239 0%, #F43F5E 100%)",
  },
  anxious: {
    primary: "#F97316",
    secondary: "#C2410C",
    accent: "#FDBA74",
    bg: "#0F0500",
    text: "#FFF7ED",
    glow: "rgba(249,115,22,0.3)",
    gradient: "linear-gradient(135deg, #92400E 0%, #F97316 100%)",
  },
  angry: {
    primary: "#DC2626",
    secondary: "#7F1D1D",
    accent: "#FCA5A5",
    bg: "#0F0000",
    text: "#FEE2E2",
    glow: "rgba(220,38,38,0.4)",
    gradient: "linear-gradient(135deg, #7F1D1D 0%, #DC2626 100%)",
  },
  bored: {
    primary: "#A78BFA",
    secondary: "#7C3AED",
    accent: "#C4B5FD",
    bg: "#080010",
    text: "#F3E8FF",
    glow: "rgba(167,139,250,0.3)",
    gradient: "linear-gradient(135deg, #4C1D95 0%, #A78BFA 100%)",
  },
};
