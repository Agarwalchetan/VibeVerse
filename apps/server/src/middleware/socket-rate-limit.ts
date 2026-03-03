// Simple in-memory rate limiter for socket events
// Key: `${socketId}:${event}`

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(
  socketId: string,
  event: string,
  maxRequests: number,
  windowMs: number
): boolean {
  const key = `${socketId}:${event}`;
  const now = Date.now();
  const entry = rateLimitMap.get(key);

  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (entry.count >= maxRequests) {
    return false;
  }

  entry.count++;
  return true;
}

// Cleanup stale entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of rateLimitMap.entries()) {
    if (now > entry.resetAt) {
      rateLimitMap.delete(key);
    }
  }
}, 5 * 60 * 1000);
