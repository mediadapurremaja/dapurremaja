import Link from "next/link";
import { notFound } from "next/navigation";
import { stories } from "@/lib/original";
import { buildPageMetadata, SITE_URL } from "@/lib/seo";
import { DrLogo } from "@/components/ui/DrLogo";

type Props = { params: Promise<{ slug?: string[] }> };

function findStory(slug?: string[]) {
  if (!slug?.length) return null;
  const story = stories.find(s => s.slug === slug.join("/"));
  if (!story) notFound();
  return story;
}

export async function generateMetadata({ params }: Props) {
  const story = findStory((await params).slug);
  return buildPageMetadata({
    title: story?.title ?? "DR Original • Bengkel kreatif",
    description: story?.intro ?? "Latihan kreatif untuk berkarya dengan ponsel, dari film pendek dan musik hingga ulasan game.",
    path: story ? "/original/"+story.slug : "/original",
    keywords: ["DR Original", "kreator Indonesia", "Dapur Remaja"]
  });
}

export default async function Original({ params }: Props) {
  const story = findStory((await params).slug);
  return <main className="min-h-dvh bg-zinc-50 px-5 pb-16 text-zinc-950 dark:bg-[#0e0e16] dark:text-white">
    <div className="mx-auto max-w-5xl">
      <nav className="mb-12 flex items-center gap-5 border-b border-zinc-500/30 py-4 text-sm font-bold">
        <Link href="/" aria-label="Beranda"><DrLogo size={44}/></Link>
        <Link className="py-3" href="/original">DR Original</Link>
        <Link className="ml-auto py-3" href="/jelajah">Jelajah ↗</Link>
      </nav>
      {story ? <article className="mx-auto mb-16 max-w-2xl">
        <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify({
          "@context":"https://schema.org","@type":"Article",headline:story.title,
          description:story.intro,mainEntityOfPage:SITE_URL+"/original/"+story.slug,
          author:{"@type":"Organization",name:"Dapur Remaja",url:SITE_URL+"/tentang"}
        }).replace(/</g,"\\u003c")}}/>
        <p className="font-bold text-rose-700 dark:text-rose-300">{story.category} · Dapur Remaja</p>
        <h1 className="my-6 text-4xl font-black tracking-tight sm:text-6xl">{story.title}</h1>
        <p className="text-xl leading-relaxed">{story.intro}</p>
        {story.sections.map(([heading,body])=><section key={heading} className="mt-10">
          <h2 className="mb-3 text-2xl font-extrabold">{heading}</h2>
          <p className="text-lg leading-8 text-zinc-700 dark:text-zinc-300">{body}</p>
        </section>)}
        <a className="mt-8 inline-block py-3 font-bold underline" href={"https://wa.me/?text="+encodeURIComponent(story.title+" "+SITE_URL+"/original/"+story.slug)}>Bagikan via WhatsApp ↗</a>
      </article> : <>
        <p className="font-bold tracking-widest text-rose-700 uppercase dark:text-rose-300">DR Original</p>
        <h1 className="my-5 text-5xl font-black tracking-tighter sm:text-7xl">Bengkel kreatif.</h1>
        <p className="mb-10 max-w-xl text-lg">Latihan kecil untuk bikin film, musik, dan ulasan game dengan alat yang ada di sekitarmu.</p>
      </>}
      {story && <h2 className="mb-5 text-2xl font-bold">Baca selanjutnya</h2>}
      <div className="grid gap-4 md:grid-cols-2">
        {stories.filter(s=>s!==story).map((s,i)=><Link href={"/original/"+s.slug} key={s.slug}
          className={"flex min-h-64 flex-col justify-between rounded-3xl p-7 text-white transition hover:brightness-110 "+(!story&&i===0?"bg-gradient-to-br from-rose-700 to-purple-950 md:col-span-2":s.category==="Musik"?"bg-teal-900":"bg-indigo-900")}>
          <span className="text-sm font-bold">{s.category} ↗</span>
          <h3 className="mt-10 max-w-xl text-3xl font-black tracking-tight">{s.title}</h3>
          <p className="mt-3 max-w-xl leading-relaxed">{s.intro}</p>
        </Link>)}
      </div>
      <footer className="mt-12 flex flex-wrap gap-x-5 border-t border-zinc-500/30 py-4 text-sm">
        {["tentang","kontak","kebijakan-privasi","syarat-ketentuan","pasang-iklan"].map(p=><Link key={p} href={"/"+p} className="py-4 capitalize">{p.replace("-"," ")}</Link>)}
      </footer>
    </div>
  </main>;
}
