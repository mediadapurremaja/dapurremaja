import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";
import { env, isRedisConfigured } from "@/env";

export const redis = isRedisConfigured()
  ? new Redis({
      url: env.UPSTASH_REDIS_REST_URL!,
      token: env.UPSTASH_REDIS_REST_TOKEN!,
    })
  : null;

export const REDIS_NS = process.env.NODE_ENV === "production" ? "dr" : "dr:dev";

export const authRatelimit = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(10, "10 m"),
      analytics: true,
      prefix: `${REDIS_NS}:rl:auth`,
    })
  : null;

export const authEmailRatelimit = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(4, "15 m"),
      analytics: true,
      prefix: `${REDIS_NS}:rl:authemail`,
    })
  : null;

export const videoSearchRatelimit = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(30, "1 m"),
      analytics: true,
      prefix: `${REDIS_NS}:rl:ytsearch`,
    })
  : null;

export const videoInteractRatelimit = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(45, "1 m"),
      analytics: true,
      prefix: `${REDIS_NS}:rl:ytinteract`,
    })
  : null;
