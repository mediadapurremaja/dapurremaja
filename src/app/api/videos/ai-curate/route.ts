import { NextResponse } from "next/server";
import Groq from "groq-sdk";
import { z } from "zod";
import { env, getGroqApiKeys } from "@/env";
import { getClientIp, getCurrentUser } from "@/lib/auth";
import { videoSearchRatelimit } from "@/lib/redis";
import { enrichVideosWithDbAndUser } from "@/lib/video-service";
import { searchYouTubeVideos, type YouTubeVideoItem } from "@/lib/youtube";

export const dynamic = "force-dynamic";

const requestSchema = z.discriminatedUnion("mode", [
  z.object({
    mode: z.literal("mood"),
    prompt: z.string().trim().min(2).max(200),
  }),
  z.object({
    mode: z.literal("explain"),
    title: z.string().trim().min(1).max(250),
    channelName: z.string().trim().max(120).optional(),
    category: z.string().trim().max(60).optional(),
  }),
]);

const moodAiResponseSchema = z.object({
  vibe_title: z.string(),
  ai_reply: z.string(),
  youtube_queries: z.array(z.string()).min(1).max(3),
  suggested_tags: z.array(z.string()).min(1).max(4),
});

const explainAiResponseSchema = z.object({
  vibe_check: z.string(),
  fun_fact: z.string(),
  next_vibes: z.array(z.string()).min(1).max(3),
});

async function callGroqJson<T>(
  systemPrompt: string,
  userPrompt: string,
  schemaName: string,
  jsonSchema: Record<string, unknown>,
  zodSchema: z.ZodType<T>
): Promise<T> {
  const keys = getGroqApiKeys();
  if (keys.length === 0) {
    throw new Error("Groq API key belum terkonfigurasi.");
  }

  let lastError: unknown;
  for (let i = 0; i < keys.length; i++) {
    try {
      const client = new Groq({ apiKey: keys[i]! });
      // AGENTS.md Rule #3: NEVER pass reasoning_format: "raw" with json_schema on gpt-oss models
      const completion = await client.chat.completions.create({
        model: env.GROQ_FAST_MODEL || "openai/gpt-oss-20b",
        temperature: 0.7,
        max_completion_tokens: 700,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: schemaName,
            strict: true,
            schema: jsonSchema,
          },
        },
      });

      const content = completion.choices[0]?.message?.content;
      if (!content) {
        throw new Error("Respons AI kosong.");
      }
      return zodSchema.parse(JSON.parse(content));
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError;
}

export async function POST(req: Request) {
  try {
    if (videoSearchRatelimit) {
      const ip = getClientIp(req);
      const { success } = await videoSearchRatelimit.limit(ip);
      if (!success) {
        return NextResponse.json(
          { error: "DR AI lagi ramai banget, tunggu beberapa detik ya!" },
          { status: 429 }
        );
      }
    }

    const raw = (await req.json().catch(() => null)) as unknown;
    const parsed = requestSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Permintaan ke DR AI tidak valid." },
        { status: 400 }
      );
    }

    const data = parsed.data;

    if (data.mode === "mood") {
      const aiResult = await callGroqJson(
        "Kamu adalah DR AI, DJ hiburan dan kurator video pendek Gen-Z Indonesia di aplikasi DR (Dapur Remaja). Tugasmu menerjemahkan mood atau keinginan pengguna menjadi 2-3 kata kunci pencarian YouTube Shorts yang seru, relevan, dan berbahasa Indonesia/global sesuai permintaan. Jawab santai, asyik, ramah, dan singkat.",
        `Mood / permintaan user: "${data.prompt}"`,
        "dr_ai_mood_curate",
        {
          type: "object",
          additionalProperties: false,
          properties: {
            vibe_title: { type: "string" },
            ai_reply: { type: "string" },
            youtube_queries: {
              type: "array",
              items: { type: "string" },
            },
            suggested_tags: {
              type: "array",
              items: { type: "string" },
            },
          },
          required: ["vibe_title", "ai_reply", "youtube_queries", "suggested_tags"],
        },
        moodAiResponseSchema
      );

      const user = await getCurrentUser();
      const batches = await Promise.all(
        aiResult.youtube_queries.slice(0, 2).map((q) =>
          searchYouTubeVideos(q, { shortsOnly: true, category: "fyp", limit: 10 })
        )
      );

      const merged: YouTubeVideoItem[] = [];
      const seen = new Set<string>();
      for (const list of batches) {
        for (const item of list) {
          if (!seen.has(item.youtubeId)) {
            seen.add(item.youtubeId);
            merged.push(item);
          }
        }
      }

      const enriched = await enrichVideosWithDbAndUser(
        merged.slice(0, 16),
        user?.id ?? null
      );

      return NextResponse.json({
        mode: "mood",
        vibeTitle: aiResult.vibe_title,
        aiReply: aiResult.ai_reply,
        queries: aiResult.youtube_queries,
        suggestedTags: aiResult.suggested_tags,
        videos: enriched,
      });
    }

    // mode === "explain"
    const explainResult = await callGroqJson(
      "Kamu adalah DR AI, teman nonton Gen-Z Indonesia yang asyik di aplikasi DR (Dapur Remaja). Berikan vibe check singkat (1-2 kalimat seru), satu fun fact atau konteks menarik terkait topik video, dan 3 ide pencarian video lanjutan yang bikin betah nonton. Gunakan Bahasa Indonesia kasual yang sopan.",
      `Judul video: "${data.title}". Channel: "${data.channelName || "YouTube Creator"}". Kategori: "${data.category || "hiburan"}".`,
      "dr_ai_video_explain",
      {
        type: "object",
        additionalProperties: false,
        properties: {
          vibe_check: { type: "string" },
          fun_fact: { type: "string" },
          next_vibes: {
            type: "array",
            items: { type: "string" },
          },
        },
        required: ["vibe_check", "fun_fact", "next_vibes"],
      },
      explainAiResponseSchema
    );

    return NextResponse.json({
      mode: "explain",
      vibeCheck: explainResult.vibe_check,
      funFact: explainResult.fun_fact,
      nextVibes: explainResult.next_vibes,
    });
  } catch (error) {
    console.error("[api/videos/ai-curate] error:", error);
    return NextResponse.json(
      { error: "DR AI sedang istirahat sebentar. Coba lagi ya!" },
      { status: 500 }
    );
  }
}
