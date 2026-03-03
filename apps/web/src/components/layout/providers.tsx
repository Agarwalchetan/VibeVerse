"use client";

import { SessionProvider } from "next-auth/react";
import { useMoodStore } from "@/store/mood-store";
import { useEffect } from "react";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <MoodThemeProvider>{children}</MoodThemeProvider>
    </SessionProvider>
  );
}

function MoodThemeProvider({ children }: { children: React.ReactNode }) {
  const currentMood = useMoodStore((s) => s.currentMood);

  useEffect(() => {
    if (currentMood) {
      document.documentElement.setAttribute("data-mood", currentMood);
    } else {
      document.documentElement.removeAttribute("data-mood");
    }
  }, [currentMood]);

  return <>{children}</>;
}
