import Link from "next/link";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "VibeVerse — How do you feel?",
};

export default function HomePage() {
  return (
    <main className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-dark-950">
      {/* Ambient background orbs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-brand-violet/10 blur-3xl animate-glow-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-brand-pink/10 blur-3xl animate-glow-pulse [animation-delay:1.5s]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-brand-cyan/5 blur-3xl animate-glow-pulse [animation-delay:3s]" />
      </div>

      {/* Content */}
      <div className="relative z-10 text-center px-6 max-w-3xl mx-auto animate-slide-up">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 bg-white/5 text-sm text-white/60 mb-8">
          <span className="w-1.5 h-1.5 rounded-full bg-brand-violet animate-pulse" />
          Emotion-Driven Social Entertainment
        </div>

        {/* Headline */}
        <h1 className="text-6xl md:text-8xl font-bold tracking-tight mb-6">
          <span className="text-white">Vibe</span>
          <span
            style={{
              background: "linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Verse
          </span>
        </h1>

        {/* Core question */}
        <p className="text-2xl md:text-3xl text-white/70 font-light mb-4">
          Most apps ask:{" "}
          <span className="text-white/40 line-through">
            &quot;What do you want to watch?&quot;
          </span>
        </p>
        <p className="text-2xl md:text-3xl font-semibold text-white mb-12">
          We ask:{" "}
          <span
            style={{
              background: "linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            &quot;How do you feel?&quot;
          </span>
        </p>

        {/* CTA */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/onboarding"
            className="px-8 py-4 rounded-2xl font-semibold text-lg text-white transition-all duration-300 hover:scale-105 hover:shadow-glow-md"
            style={{
              background: "linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)",
              boxShadow: "0 0 30px rgba(139,92,246,0.3)",
            }}
          >
            Start Vibing
          </Link>
          <Link
            href="/rooms"
            className="px-8 py-4 rounded-2xl font-semibold text-lg text-white/80 border border-white/10 bg-white/5 backdrop-blur-sm transition-all duration-300 hover:bg-white/10 hover:border-white/20"
          >
            Explore Rooms
          </Link>
        </div>

        {/* Live indicator */}
        <div className="mt-12 flex items-center justify-center gap-6 text-sm text-white/40">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            <span>312 people vibing now</span>
          </div>
          <div className="w-px h-4 bg-white/10" />
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-violet animate-pulse" />
            <span>47 live rooms active</span>
          </div>
        </div>
      </div>

      {/* Mood pills */}
      <div className="absolute bottom-16 left-0 right-0 flex justify-center gap-3 flex-wrap px-6 animate-fade-in [animation-delay:0.5s]">
        {[
          { emoji: "⚡", mood: "Motivated", color: "#F59E0B" },
          { emoji: "🌙", mood: "Lonely", color: "#6366F1" },
          { emoji: "🔥", mood: "Angry", color: "#DC2626" },
          { emoji: "😴", mood: "Tired", color: "#6B7280" },
          { emoji: "💔", mood: "Heartbroken", color: "#F43F5E" },
          { emoji: "✨", mood: "Happy", color: "#10B981" },
        ].map(({ emoji, mood, color }) => (
          <div
            key={mood}
            className="px-4 py-2 rounded-full text-sm border border-white/10 bg-white/5 text-white/60 backdrop-blur-sm"
            style={{ borderColor: `${color}30` }}
          >
            {emoji} {mood}
          </div>
        ))}
      </div>
    </main>
  );
}
