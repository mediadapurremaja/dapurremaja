import { z } from "zod";

const serverEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.string().url().default("https://dapurremaja.id"),
  NEXT_PUBLIC_APP_NAME: z.string().default("Dapur Remaja"),
  NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION: z.string().optional(),
  NEXT_PUBLIC_ADSENSE_CLIENT: z.string().optional(),
  NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR: z.string().optional(),
  NEXT_PUBLIC_ADSENSE_SLOT_IN_ARTICLE: z.string().optional(),
  NEXT_PUBLIC_ADSENSE_SLOT_IN_FEED: z.string().optional(),
  DATABASE_URL: z.string().optional(),
  DATABASE_URL_UNPOOLED: z.string().optional(),
  UPSTASH_REDIS_REST_URL: z.string().url().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().optional(),
  GROQ_API_KEY: z.string().optional(),
  GROQ_API_KEY_2: z.string().optional(),
  GROQ_API_KEY_3: z.string().optional(),
  GROQ_FAST_MODEL: z.string().default("openai/gpt-oss-20b"),
  GROQ_REASONING_MODEL: z.string().default("openai/gpt-oss-120b"),
  SERPER: z.string().optional(),
  ADMIN_ACCESS_SECRET: z.string().optional(),
  REVALIDATE_SECRET_TOKEN: z.string().optional(),
  AUTH_SESSION_SECRET: z.string().optional(),
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().positive().default(465),
  SMTP_SECURE: z.string().default("true"),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  SMTP_FROM: z.string().optional(),
});

const parsed = serverEnvSchema.safeParse(process.env);

export const env = parsed.success
  ? parsed.data
  : serverEnvSchema.parse({
      NEXT_PUBLIC_APP_URL: "https://dapurremaja.id",
      NEXT_PUBLIC_APP_NAME: "Dapur Remaja",
    });

export function getGroqApiKeys(): string[] {
  return [env.GROQ_API_KEY, env.GROQ_API_KEY_2, env.GROQ_API_KEY_3].filter(
    (k): k is string =>
      Boolean(k && k.trim().length > 10 && !k.includes("your_groq_api_key"))
  );
}

export function isNeonConfigured(): boolean {
  const url = env.DATABASE_URL ?? "";
  return (
    url.startsWith("postgresql://") &&
    !url.includes("ep-example") &&
    !url.includes("user:password")
  );
}

export function isRedisConfigured(): boolean {
  return Boolean(
    env.UPSTASH_REDIS_REST_URL &&
      env.UPSTASH_REDIS_REST_TOKEN &&
      !env.UPSTASH_REDIS_REST_URL.includes("example-redis")
  );
}

export function isGroqConfigured(): boolean {
  return getGroqApiKeys().length > 0;
}

export function isSerperConfigured(): boolean {
  return Boolean(
    env.SERPER && !env.SERPER.includes("your_serper_api_key")
  );
}


export function isAdminSecretConfigured(): boolean {
  return Boolean(
    env.ADMIN_ACCESS_SECRET &&
      env.ADMIN_ACCESS_SECRET.length >= 16 &&
      !env.ADMIN_ACCESS_SECRET.includes("generate_a_strong")
  );
}

export function isGoogleOAuthConfigured(): boolean {
  return Boolean(
    env.GOOGLE_CLIENT_ID &&
      env.GOOGLE_CLIENT_SECRET &&
      !env.GOOGLE_CLIENT_ID.includes("your_google_oauth") &&
      !env.GOOGLE_CLIENT_SECRET.includes("your_google_oauth")
  );
}

export function isSmtpConfigured(): boolean {
  return Boolean(
    env.SMTP_HOST &&
      env.SMTP_USER &&
      env.SMTP_PASS &&
      env.SMTP_PASS.trim().length >= 8 &&
      !env.SMTP_PASS.includes("your_16_char")
  );
}

export function isAuthConfigured(): boolean {
  return Boolean(
    isNeonConfigured() &&
      env.AUTH_SESSION_SECRET &&
      env.AUTH_SESSION_SECRET.length >= 32 &&
      !env.AUTH_SESSION_SECRET.includes("generate_a_strong")
  );
}
