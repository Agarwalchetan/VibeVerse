"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";

interface NavBarProps {
  /** Show a back-link instead of nav links (e.g. analytics page) */
  backHref?: string;
  backLabel?: string;
}

export default function NavBar({ backHref, backLabel }: NavBarProps) {
  const { data: session } = useSession();
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  const initial = session?.user?.name?.[0]?.toUpperCase() ?? "V";
  const name = session?.user?.name ?? "Vibe User";
  const email = session?.user?.email ?? "";

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 border-b border-white/5 bg-dark-950/80 backdrop-blur-lg">
      {/* Logo */}
      <Link href="/dashboard" className="font-bold text-xl">
        <span className="text-white">Vibe</span>
        <span
          style={{
            background: "linear-gradient(135deg, #8B5CF6, #EC4899)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          Verse
        </span>
      </Link>

      {/* Centre links or back link */}
      <div className="flex items-center gap-6 text-sm">
        {backHref ? (
          <Link href={backHref} className="text-white/40 hover:text-white transition-colors">
            ← {backLabel ?? "Back"}
          </Link>
        ) : (
          <>
            <Link href="/dashboard" className="text-white/60 hover:text-white transition-colors">
              Dashboard
            </Link>
            <Link href="/rooms" className="text-white/60 hover:text-white transition-colors">
              Rooms
            </Link>
            <Link href="/analytics" className="text-white/60 hover:text-white transition-colors">
              Analytics
            </Link>
          </>
        )}
      </div>

      {/* Profile avatar + dropdown */}
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setOpen((v) => !v)}
          className="w-9 h-9 rounded-full bg-brand-violet/30 border border-brand-violet/50 flex items-center justify-center text-sm font-bold text-white hover:bg-brand-violet/50 transition-colors focus:outline-none"
          aria-label="Profile menu"
        >
          {initial}
        </button>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -4 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 mt-2 w-56 rounded-xl border border-white/10 bg-dark-900 shadow-xl overflow-hidden"
            >
              {/* User info */}
              <div className="px-4 py-3 border-b border-white/5">
                <p className="text-sm font-medium text-white truncate">{name}</p>
                <p className="text-xs text-white/40 truncate">{email}</p>
              </div>

              {/* Nav links */}
              <div className="py-1">
                <DropdownLink href="/profile" onClick={() => setOpen(false)}>
                  View Profile
                </DropdownLink>
                <DropdownLink href="/dashboard" onClick={() => setOpen(false)}>
                  Dashboard
                </DropdownLink>
                <DropdownLink href="/analytics" onClick={() => setOpen(false)}>
                  Analytics
                </DropdownLink>
                <DropdownLink href="/rooms" onClick={() => setOpen(false)}>
                  Rooms
                </DropdownLink>
              </div>

              {/* Sign out */}
              <div className="py-1 border-t border-white/5">
                <button
                  onClick={async () => {
                    setOpen(false);
                    await signOut({ callbackUrl: "/" });
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-white/5 transition-colors"
                >
                  Sign out
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  );
}

function DropdownLink({
  href,
  onClick,
  children,
}: {
  href: string;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="block px-4 py-2 text-sm text-white/70 hover:text-white hover:bg-white/5 transition-colors"
    >
      {children}
    </Link>
  );
}
