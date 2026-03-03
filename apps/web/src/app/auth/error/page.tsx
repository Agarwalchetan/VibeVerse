"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";

const ERROR_MESSAGES: Record<string, string> = {
  Configuration: "There is a server configuration issue. Contact support.",
  AccessDenied: "You do not have permission to sign in.",
  Verification: "The sign-in link has expired or already been used.",
  OAuthSignin: "Could not begin the OAuth sign-in flow. Try again.",
  OAuthCallback: "An error occurred during the OAuth callback. Try again.",
  OAuthCreateAccount: "Could not create an OAuth account. Try again.",
  EmailCreateAccount: "Could not create an account. Try again.",
  Callback: "An unexpected callback error occurred.",
  Default: "An unexpected error occurred. Please try again.",
};

export default function AuthErrorPage() {
  const searchParams = useSearchParams();
  const error = searchParams.get("error") ?? "Default";
  const message = ERROR_MESSAGES[error] ?? ERROR_MESSAGES.Default;

  return (
    <div className="min-h-screen bg-dark-950 text-white flex flex-col items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-sm w-full text-center"
      >
        <div className="text-5xl mb-4">⚠️</div>
        <h1 className="text-2xl font-bold mb-2">Sign-in Error</h1>
        <p className="text-white/50 text-sm mb-8">{message}</p>
        <Link
          href="/auth/signin"
          className="inline-block px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 transition-colors font-medium text-sm"
        >
          Try again
        </Link>
      </motion.div>
    </div>
  );
}
