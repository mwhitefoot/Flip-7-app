/**
 * limiter.js - Tiny in-memory token-bucket rate limiter.
 *
 * Each (bucket, client IP) pair gets `capacity` tokens that refill at
 * `capacity / windowMs`. A request spends one token; with none left it is
 * refused with HTTP 429. Idle entries are swept so memory stays bounded.
 */
export class RateLimiter {
  /** @param {Record<string, {capacity:number, windowMs:number}>} rules */
  constructor(rules) {
    this.rules = rules;
    this.buckets = new Map();
    this.sweep = setInterval(() => this.cleanup(), 60_000);
    this.sweep.unref();
  }

  /** @returns {boolean} true if allowed */
  take(rule, ip) {
    const { capacity, windowMs } = this.rules[rule];
    const key = `${rule}|${ip}`;
    const now = Date.now();
    let b = this.buckets.get(key);
    if (!b) {
      if (this.buckets.size > 50_000) return false; // refuse rather than grow without limit
      b = { tokens: capacity, at: now };
      this.buckets.set(key, b);
    }
    b.tokens = Math.min(capacity, b.tokens + ((now - b.at) / windowMs) * capacity);
    b.at = now;
    if (b.tokens < 1) return false;
    b.tokens -= 1;
    return true;
  }

  cleanup() {
    const now = Date.now();
    for (const [key, b] of this.buckets) if (now - b.at > 15 * 60_000) this.buckets.delete(key);
  }

  stop() { clearInterval(this.sweep); }
}
