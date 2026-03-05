"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { useMoodStore } from "@/store/mood-store";
import type {
  MoodType,
  EnergyLevel,
  PersonalityType,
  MusicPreference,
} from "@vibeverse/shared-types";
import { MOOD_LABELS } from "@vibeverse/ui";

const MOODS: MoodType[] = [
  "tired", "angry", "motivated", "heartbroken",
  "bored", "lonely", "happy", "anxious", "calm", "excited",
];

const MUSIC_OPTIONS: { value: MusicPreference; label: string; emoji: string }[] = [
  { value: "lofi", label: "LoFi", emoji: "☁️" },
  { value: "hiphop", label: "Hip-Hop", emoji: "🎤" },
  { value: "pop", label: "Pop", emoji: "🌟" },
  { value: "ambient", label: "Ambient", emoji: "🌊" },
  { value: "classical", label: "Classical", emoji: "🎻" },
  { value: "rock", label: "Rock", emoji: "🎸" },
  { value: "rnb", label: "R&B", emoji: "🎷" },
  { value: "electronic", label: "Electronic", emoji: "⚡" },
];

const HELP_STRATEGIES = [
  "Music helps me regulate",
  "I need to talk it out",
  "Distraction is my escape",
  "Silence and space",
  "Creative expression",
  "Movement / physical activity",
  "Community and connection",
  "Reflection and journaling",
];

type Step = "mood" | "energy" | "personality" | "music" | "strategies" | "done";

const STEPS: Step[] = ["mood", "energy", "personality", "music", "strategies", "done"];

export default function OnboardingPage() {
  const router = useRouter();
  const completeOnboarding = useMoodStore((s) => s.completeOnboarding);
  const setMood = useMoodStore((s) => s.setMood);

  const [step, setStep] = useState<Step>("mood");
  const [selectedMood, setSelectedMood] = useState<MoodType | null>(null);
  const [energyLevel, setEnergyLevel] = useState<EnergyLevel>(3);
  const [personality, setPersonality] = useState<PersonalityType>("ambivert");
  const [musicPrefs, setMusicPrefs] = useState<MusicPreference[]>([]);
  const [helpStrategies, setHelpStrategies] = useState<string[]>([]);

  const stepIndex = STEPS.indexOf(step);
  const progress = (stepIndex / (STEPS.length - 1)) * 100;

  function nextStep() {
    const next = STEPS[stepIndex + 1];
    if (next) setStep(next);
  }

  function handleFinish() {
    if (!selectedMood) return;
    completeOnboarding({
      currentMood: selectedMood,
      energyLevel,
      personalityType: personality,
      musicPreferences: musicPrefs,
      helpStrategies,
    });
    router.push("/dashboard");
  }

  function toggleMusic(pref: MusicPreference) {
    setMusicPrefs((prev) =>
      prev.includes(pref) ? prev.filter((p) => p !== pref) : [...prev, pref]
    );
  }

  function toggleStrategy(s: string) {
    setHelpStrategies((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    );
  }

  return (
    <div className="min-h-screen bg-dark-950 flex flex-col items-center justify-center p-6">
      {/* Progress bar */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-dark-800 z-50">
        <motion.div
          className="h-full"
          style={{ background: "linear-gradient(90deg, #8B5CF6, #EC4899)" }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
        />
      </div>

      <div className="w-full max-w-2xl">
        <AnimatePresence mode="wait">
          {/* ─── STEP: MOOD ─────────────────────────────────────────────── */}
          {step === "mood" && (
            <motion.div
              key="mood"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.4 }}
            >
              <h1 className="text-4xl font-bold text-white text-center mb-2">
                How are you feeling right now?
              </h1>
              <p className="text-white/50 text-center mb-10">
                No judgment. This is just for you.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {MOODS.map((mood) => {
                  const info = MOOD_LABELS[mood];
                  const isSelected = selectedMood === mood;
                  return (
                    <button
                      key={mood}
                      onClick={() => {
                        setSelectedMood(mood);
                        setMood(mood);
                      }}
                      className={`p-4 rounded-2xl border text-left transition-all duration-200 ${
                        isSelected
                          ? "border-brand-violet bg-brand-violet/20 scale-[1.02]"
                          : "border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10"
                      }`}
                    >
                      <div className="text-3xl mb-2">{info.emoji}</div>
                      <div className="font-semibold text-white">{info.label}</div>
                      <div className="text-xs text-white/40 mt-1">{info.description}</div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-8 flex justify-end">
                <button
                  onClick={nextStep}
                  disabled={!selectedMood}
                  className="px-8 py-3 rounded-2xl font-semibold text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200 hover:scale-105"
                  style={{
                    background: "linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)",
                  }}
                >
                  Continue
                </button>
              </div>
            </motion.div>
          )}

          {/* ─── STEP: ENERGY ────────────────────────────────────────────── */}
          {step === "energy" && (
            <motion.div
              key="energy"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.4 }}
              className="text-center"
            >
              <h1 className="text-4xl font-bold text-white mb-2">
                What&apos;s your energy level?
              </h1>
              <p className="text-white/50 mb-12">
                1 = completely drained &nbsp;•&nbsp; 5 = fully charged
              </p>

              <div className="flex justify-center gap-4 mb-12">
                {([1, 2, 3, 4, 5] as EnergyLevel[]).map((level) => (
                  <button
                    key={level}
                    onClick={() => setEnergyLevel(level)}
                    className={`w-16 h-16 rounded-2xl text-2xl font-bold border transition-all duration-200 ${
                      energyLevel === level
                        ? "border-brand-violet bg-brand-violet/30 scale-110 text-white"
                        : "border-white/10 bg-white/5 text-white/50 hover:border-white/20"
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>

              <div className="text-white/30 text-sm mb-10">
                {energyLevel <= 2 && "Running on fumes. That's okay."}
                {energyLevel === 3 && "Somewhere in the middle. Balanced."}
                {energyLevel >= 4 && "Charged up. Let's channel that."}
              </div>

              <div className="flex justify-between">
                <button
                  onClick={() => setStep("mood")}
                  className="px-6 py-3 rounded-2xl text-white/50 hover:text-white transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={nextStep}
                  className="px-8 py-3 rounded-2xl font-semibold text-white transition-all duration-200 hover:scale-105"
                  style={{
                    background: "linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)",
                  }}
                >
                  Continue
                </button>
              </div>
            </motion.div>
          )}

          {/* ─── STEP: PERSONALITY ───────────────────────────────────────── */}
          {step === "personality" && (
            <motion.div
              key="personality"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.4 }}
            >
              <h1 className="text-4xl font-bold text-white text-center mb-2">
                How do you recharge?
              </h1>
              <p className="text-white/50 text-center mb-10">
                This shapes how we suggest rooms for you.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  {
                    value: "introvert" as PersonalityType,
                    label: "Solo time",
                    emoji: "🌙",
                    desc: "I recharge alone. Crowds drain me.",
                  },
                  {
                    value: "ambivert" as PersonalityType,
                    label: "Depends",
                    emoji: "⚖️",
                    desc: "Both. It depends on the day.",
                  },
                  {
                    value: "extrovert" as PersonalityType,
                    label: "With people",
                    emoji: "⚡",
                    desc: "I come alive around others.",
                  },
                ].map(({ value, label, emoji, desc }) => (
                  <button
                    key={value}
                    onClick={() => setPersonality(value)}
                    className={`p-6 rounded-2xl border text-center transition-all duration-200 ${
                      personality === value
                        ? "border-brand-violet bg-brand-violet/20 scale-[1.02]"
                        : "border-white/10 bg-white/5 hover:border-white/20"
                    }`}
                  >
                    <div className="text-4xl mb-3">{emoji}</div>
                    <div className="font-semibold text-white text-lg">{label}</div>
                    <div className="text-sm text-white/40 mt-2">{desc}</div>
                  </button>
                ))}
              </div>

              <div className="flex justify-between mt-8">
                <button
                  onClick={() => setStep("energy")}
                  className="px-6 py-3 rounded-2xl text-white/50 hover:text-white transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={nextStep}
                  className="px-8 py-3 rounded-2xl font-semibold text-white transition-all duration-200 hover:scale-105"
                  style={{
                    background: "linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)",
                  }}
                >
                  Continue
                </button>
              </div>
            </motion.div>
          )}

          {/* ─── STEP: MUSIC ─────────────────────────────────────────────── */}
          {step === "music" && (
            <motion.div
              key="music"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.4 }}
            >
              <h1 className="text-4xl font-bold text-white text-center mb-2">
                What&apos;s your sound?
              </h1>
              <p className="text-white/50 text-center mb-10">
                Pick everything that resonates. (Min 1)
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {MUSIC_OPTIONS.map(({ value, label, emoji }) => {
                  const selected = musicPrefs.includes(value);
                  return (
                    <button
                      key={value}
                      onClick={() => toggleMusic(value)}
                      className={`p-4 rounded-2xl border text-center transition-all duration-200 ${
                        selected
                          ? "border-brand-pink bg-brand-pink/20 scale-[1.02]"
                          : "border-white/10 bg-white/5 hover:border-white/20"
                      }`}
                    >
                      <div className="text-3xl mb-2">{emoji}</div>
                      <div className="font-semibold text-white text-sm">{label}</div>
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-between mt-8">
                <button
                  onClick={() => setStep("personality")}
                  className="px-6 py-3 rounded-2xl text-white/50 hover:text-white transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={nextStep}
                  disabled={musicPrefs.length === 0}
                  className="px-8 py-3 rounded-2xl font-semibold text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200 hover:scale-105"
                  style={{
                    background: "linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)",
                  }}
                >
                  Continue
                </button>
              </div>
            </motion.div>
          )}

          {/* ─── STEP: STRATEGIES ────────────────────────────────────────── */}
          {step === "strategies" && (
            <motion.div
              key="strategies"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.4 }}
            >
              <h1 className="text-4xl font-bold text-white text-center mb-2">
                What usually helps?
              </h1>
              <p className="text-white/50 text-center mb-10">
                Pick anything that applies.
              </p>

              <div className="flex flex-wrap gap-3 justify-center">
                {HELP_STRATEGIES.map((strategy) => {
                  const selected = helpStrategies.includes(strategy);
                  return (
                    <button
                      key={strategy}
                      onClick={() => toggleStrategy(strategy)}
                      className={`px-5 py-3 rounded-2xl border text-sm font-medium transition-all duration-200 ${
                        selected
                          ? "border-brand-cyan bg-brand-cyan/20 text-white scale-[1.02]"
                          : "border-white/10 bg-white/5 text-white/60 hover:border-white/20 hover:text-white"
                      }`}
                    >
                      {strategy}
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-between mt-10">
                <button
                  onClick={() => setStep("music")}
                  className="px-6 py-3 rounded-2xl text-white/50 hover:text-white transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={nextStep}
                  className="px-8 py-3 rounded-2xl font-semibold text-white transition-all duration-200 hover:scale-105"
                  style={{
                    background: "linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)",
                  }}
                >
                  Continue
                </button>
              </div>
            </motion.div>
          )}

          {/* ─── STEP: DONE ──────────────────────────────────────────────── */}
          {step === "done" && (
            <motion.div
              key="done"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="text-center"
            >
              <motion.div
                className="text-8xl mb-6"
                animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.2, 1] }}
                transition={{ duration: 1, ease: "easeInOut" }}
              >
                {selectedMood ? MOOD_LABELS[selectedMood].emoji : "✨"}
              </motion.div>

              <h1 className="text-4xl font-bold text-white mb-4">
                VibeVerse is ready for you.
              </h1>

              <p className="text-white/60 text-lg mb-4">
                Feeling{" "}
                <span className="text-white font-semibold">
                  {selectedMood ? MOOD_LABELS[selectedMood].label : "something"}
                </span>
                {" "}— we&apos;ve got something for that.
              </p>

              <p className="text-white/30 text-sm mb-12">
                Your first mood session is being prepared.
              </p>

              <button
                onClick={handleFinish}
                className="px-10 py-4 rounded-2xl font-semibold text-lg text-white transition-all duration-200 hover:scale-105"
                style={{
                  background: "linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)",
                  boxShadow: "0 0 40px rgba(139,92,246,0.4)",
                }}
              >
                Enter VibeVerse
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
