import type { ReactNode } from "react";
import { Button } from "@mantine/core";
import { Archive, ExternalLink, Lock } from "lucide-react";
import { InstagramExportTutorial } from "@/components/InstagramExportTutorial";
import { messages } from "@/lib/i18n";

type EmptyStateProps = {
  busy: boolean;
  errorNotice: ReactNode;
  onChoose: () => void;
};

export function EmptyState({ busy, errorNotice, onChoose }: EmptyStateProps) {
  const copy = messages.empty;
  return (
    <>
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-balance sm:text-3xl">
          {copy.title}
        </h2>
        <p className="mt-2 flex items-start gap-2 text-[var(--text-soft)]">
          <Lock className="mt-1 size-4 shrink-0 text-[var(--brand)]" aria-hidden />
          {copy.privacy}
        </p>
      </div>

      {errorNotice ?? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-[var(--line-strong)] bg-[var(--bg-inset)] px-5 py-10 text-center">
          <Archive className="size-8 text-[var(--brand)]" aria-hidden />
          <p className="font-semibold text-balance">
            <span className="pointer-coarse:hidden">{copy.dropTitle}</span>
            <span className="hidden pointer-coarse:inline">{copy.dropTitleTouch}</span>
          </p>
          <Button
            size="md"
            variant="gradient"
            c="var(--brand-contrast)"
            loading={busy}
            onClick={onChoose}
          >
            {copy.choose}
          </Button>
          <p className="text-sm text-[var(--text-muted)]">{copy.hint}</p>
        </div>
      )}

      <section className="mt-4" aria-labelledby="export-steps-title">
        <h3 id="export-steps-title" className="font-semibold">
          {copy.stepsTitle}
        </h3>
        <ol className="mt-3 grid gap-3 sm:grid-cols-3">
          {copy.steps.map((step, i) => (
            <li key={step.title} className="surface-panel p-4">
              <span className="mb-2 flex size-7 items-center justify-center rounded-full bg-[var(--brand)] text-sm font-bold text-[var(--brand-contrast)]">
                {i + 1}
              </span>
              <p className="font-semibold">{step.title}</p>
              <p className="mt-1 text-sm text-[var(--text-muted)]">{step.body}</p>
            </li>
          ))}
        </ol>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            component="a"
            href={copy.exportPageHref}
            target="_blank"
            rel="noopener noreferrer"
            variant="default"
            rightSection={<ExternalLink className="size-4" aria-hidden />}
          >
            {copy.exportPage}
          </Button>
          <InstagramExportTutorial />
        </div>
      </section>
    </>
  );
}
