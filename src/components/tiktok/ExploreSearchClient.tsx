"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Search, Sparkles, X, ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { YouTubeVideoItem } from "@/lib/youtube";
import { TikTokNavShell, type SessionUserMini } from "./TikTokNavShell";

interface ExploreSearchClientProps {
  initialQuery: string;
  initialVideos: YouTubeVideoItem[];
  initialUser: SessionUserMini | null;
}

export function ExploreSearchClient({
  initialQuery,
  initialVideos,
  initialUser,
}: ExploreSearchClientProps) {
  const player = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState(initialQuery);
  const [activeQuery, setActiveQuery] = useState(initialQuery);
  const [format, setFormat] = useState("Semua");
  const [videos, setVideos] = useState<YouTubeVideoItem[]>(initialVideos);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiNote, setAiNote] = useState<{ title: string; reply: string } | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  // Fullscreen quick player modal when clicking a search result card
  const [modalIndex, setModalIndex] = useState<number | null>(null);
  const results = videos.filter(v => format === "Semua" || v.isShort === (format === "Pendek"));
  const current = modalIndex === null ? null : results[modalIndex];

  useEffect(() => {
    if (current && !player.current?.open) player.current?.showModal();
  }, [current]);
  const runSearch = useCallback(
    async (searchTerm: string, onlyShorts: boolean) => {
      const cleaned = searchTerm.trim();
      if (!cleaned) return;
      setLoading(true);
      setError(null);
      setFormat(onlyShorts ? "Pendek" : "Semua");
      setAiNote(null);
      if (!onlyShorts) {
        setActiveQuery(cleaned);
        window.history.replaceState(null, "", "/jelajah?q=" + encodeURIComponent(cleaned));
      }

      try {
        const res = await fetch(
          `/api/videos/search?q=${encodeURIComponent(cleaned)}&shorts=${
            onlyShorts ? "1" : "0"
          }`,
          { cache: "no-store" }
        );
        const data = (await res.json()) as {
          videos?: YouTubeVideoItem[];
          error?: string;
        };
        if (!res.ok) {
          setError(data.error || "Gagal mencari video YouTube.");
          return;
        }
        const found = Array.isArray(data.videos) ? data.videos : [];
        if (onlyShorts) {
          setVideos(previous => [...previous.filter(v => !found.some(item => item.youtubeId === v.youtubeId)), ...found]);
        } else {
          setVideos(found);
        }
      } catch {
        setError("Koneksi terganggu. Coba cari lagi ya.");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const runAiMoodSearch = useCallback(async (moodPrompt: string) => {
    const cleaned = moodPrompt.trim();
    if (!cleaned) return;
    setAiLoading(true);
    setError(null);
    setFormat("Semua");
    setAiNote(null);
    setActiveQuery(`DR AI: ${cleaned}`);

    try {
      const res = await fetch("/api/videos/ai-curate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "mood", prompt: cleaned }),
      });
      const data = (await res.json()) as {
        vibeTitle?: string;
        aiReply?: string;
        videos?: YouTubeVideoItem[];
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || "DR AI gagal meracik video.");
        return;
      }
      setAiNote({
        title: data.vibeTitle || "Racikan DR AI",
        reply: data.aiReply || "Ini video pilihan DR AI sesuai mood kamu!",
      });
      setVideos(Array.isArray(data.videos) ? data.videos : []);
    } catch {
      setError("Koneksi ke DR AI terganggu.");
    } finally {
      setAiLoading(false);
    }
  }, []);

  const pending = loading || aiLoading;
  return (
    <TikTokNavShell initialUser={initialUser}>
      <main className="min-h-dvh bg-[radial-gradient(ellipse_75%_360px_at_85%_0%,#321536,transparent)] px-4 pt-7 pb-28 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-[1440px]">
          <div className="mb-6 flex items-center justify-between">
            <h1 className="text-3xl font-black tracking-tighter sm:text-5xl">Jelajah<span className="text-[#25f4ee]">.</span></h1>
            <Link href="/original" className="flex min-h-11 items-center gap-2 rounded-full bg-white/10 px-4 text-xs font-bold ring-1 ring-white/15 hover:bg-white/20">DR Original <ArrowUpRight size={16}/></Link>
          </div>
          <form role="search" onSubmit={e=>{e.preventDefault();if(!pending) void runSearch(query,false);}}
            className="flex items-center gap-1 rounded-2xl bg-[#191922] p-1.5 ring-1 ring-white/15 focus-within:ring-[#25f4ee]">
            <input type="search" aria-label="Cari video" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Cari video atau podcast" maxLength={140}
              className="min-w-0 flex-1 bg-transparent px-2 text-base outline-none placeholder:text-zinc-400 sm:px-4"/>
            <button type="button" disabled={!query.trim()||pending} onClick={()=>void runAiMoodSearch(query)} aria-label="Cari sesuai suasana dengan DR AI" title="DR AI" className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl text-[#65fff4] hover:bg-white/10 disabled:text-zinc-400"><Sparkles size={19}/><span className="hidden pr-2 text-sm font-bold sm:inline">DR AI</span></button>
            <button disabled={pending||!query.trim()} aria-label="Cari" className="grid h-11 w-14 place-items-center rounded-xl bg-[#fe315e] text-white transition active:scale-95 disabled:opacity-60"><Search size={21}/></button>
          </form>
          <div className="my-6 flex flex-wrap items-center justify-between gap-3">
            <h2 aria-live="polite" className="max-w-full truncate text-lg font-bold">{pending?"Mencari…":aiNote?.title || (activeQuery ? "Hasil untuk “"+activeQuery+"”" : "Pilihan hari ini")}</h2>
            <div className="flex gap-1 rounded-full bg-white/5 p-1">
              {["Semua","Panjang","Pendek"].map(f=><button key={f} aria-pressed={format===f} disabled={pending} onClick={()=>{
                setError(null);
                if(f==="Pendek" && !aiNote && !videos.some(v=>v.isShort)){
                  void runSearch(activeQuery || "hiburan Indonesia",true);
                } else {
                  setFormat(f);
                }
              }} className="min-h-11 rounded-full px-4 text-xs font-bold text-zinc-300 transition aria-pressed:bg-white aria-pressed:text-zinc-950">{f}</button>)}
            </div>
          </div>
          {aiNote && <p className="mb-6 text-sm text-zinc-300">{aiNote.reply}</p>}
          {error ? <p role="alert">{error}</p> : pending ?
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{Array.from({length:6},(_,i)=><div key={i} className="aspect-video rounded-2xl bg-white/10 motion-safe:animate-pulse"/>)}</div>
            : !results.length ? <p className="py-14 text-center text-zinc-300">Belum ada hasil. Coba format lain atau kata kunci baru.</p> :
            <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {results.map((v,i)=>(
                <button key={v.youtubeId} onClick={()=>setModalIndex(i)} className="group min-w-0 self-start text-left">
                  <div className="relative aspect-video overflow-hidden rounded-2xl bg-zinc-900 ring-1 ring-white/10">
                    <img src={"https://i.ytimg.com/vi/"+v.youtubeId+"/hqdefault.jpg"} alt="" loading={i<4?"eager":"lazy"} className="size-full object-cover motion-safe:transition-transform motion-safe:duration-300 group-hover:scale-105"/>
                    <span className="absolute right-2 bottom-2 rounded-md bg-black/85 px-2 py-1 text-xs font-bold tabular-nums">{v.isShort?"Pendek":v.durationText?.replaceAll(".",":") || "Video"}</span>
                  </div>
                  <h3 className="mt-3 line-clamp-2 text-base leading-snug font-bold group-hover:text-[#65fff4]">{v.title}</h3>
                  <p className="mt-1.5 truncate text-sm text-zinc-400">{v.channelName} · YouTube</p>
                </button>
              ))}
            </div>}
        </div>
        <dialog ref={player} onClose={()=>setModalIndex(null)} aria-label="Pemutar video"
          onClick={e=>{if(e.target===e.currentTarget)player.current?.close();}}
          className="fixed inset-0 m-auto w-[min(96vw,1060px)] max-w-none rounded-2xl bg-zinc-950 text-white backdrop:bg-black/90">
          {current && modalIndex!==null && <div>
            <div className="flex items-center gap-2 p-2">
              <p className="min-w-0 flex-1 truncate pl-2 text-sm font-bold">{current.channelName}</p>
              <button className="grid size-11 place-items-center disabled:opacity-30" disabled={!modalIndex} onClick={()=>setModalIndex(modalIndex-1)} aria-label="Sebelumnya"><ChevronLeft/></button>
              <button className="grid size-11 place-items-center disabled:opacity-30" disabled={modalIndex>=results.length-1} onClick={()=>setModalIndex(modalIndex+1)} aria-label="Selanjutnya"><ChevronRight/></button>
              <button className="grid size-11 place-items-center rounded-full bg-white/10" onClick={()=>player.current?.close()} aria-label="Tutup"><X/></button>
            </div>
            <iframe key={current.youtubeId} title={current.title} allowFullScreen allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              className={current.isShort?"mx-auto aspect-[9/16] h-[min(66dvh,165vw)] max-w-full":"mx-auto aspect-video w-full max-h-[74dvh]"}
              src={"https://www.youtube-nocookie.com/embed/"+current.youtubeId+"?autoplay=1&playsinline=1&rel=0"}/>
            <a href={"https://www.youtube.com/watch?v="+current.youtubeId} target="_blank" rel="noopener noreferrer" className="flex min-h-12 items-center justify-between gap-4 p-4 text-sm font-bold">{current.title}<ArrowUpRight className="shrink-0"/></a>
          </div>}
        </dialog>
      </main>
    </TikTokNavShell>
  );
}
