import { DemoArticle } from "@/components/DemoArticle";

export default function Home() {
  return (
    <main className="min-h-screen px-6 py-16 sm:py-24">
      <div className="mx-auto max-w-2xl">
        <div className="mb-14">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-from/20 bg-accent-from/5 px-3 py-1 text-xs font-semibold text-accent-from">
            <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-accent-from to-accent-to" />
            Select any text to translate
          </span>

          <h1 className="mt-5 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Translate anything on this page —
            <br className="hidden sm:block" />
            just select it.
          </h1>

          <p className="mt-4 text-base leading-relaxed text-ink-soft">
            No buttons, no copy-pasting into a separate box. Drag your
            cursor across any text below and a translation appears right
            next to it.
          </p>
        </div>

        <DemoArticle />
      </div>
    </main>
  );
}
