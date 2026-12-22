import { InstagramAnalyzer } from "@/components/InstagramAnalyzer";
import { SiteHeader } from "@/components/SiteHeader";

export function HomeContent() {
  return (
    <div className="relative flex min-h-full flex-1 flex-col">
      <SiteHeader />
      <main className="page-in flex flex-1 flex-col px-4 py-6 sm:px-6 sm:py-8">
        <InstagramAnalyzer />
      </main>
      <footer className="border-t border-[var(--line)] px-6 py-6">
        <div className="mx-auto flex w-full max-w-4xl justify-between gap-4 text-xs text-[var(--text-muted)]">
          <span>IG Ratio</span>
          <span>Open source · by Omri Attiya</span>
        </div>
      </footer>
    </div>
  );
}
