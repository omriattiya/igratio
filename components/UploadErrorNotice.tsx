import { Button } from "@mantine/core";
import { CircleX } from "lucide-react";
import { InstagramExportTutorial } from "@/components/InstagramExportTutorial";
import type { UploadError } from "@/hooks/useAnalyzerState";
import { messages, t } from "@/lib/i18n";

type UploadErrorNoticeProps = {
  error: UploadError;
  hasResults: boolean;
  onChoose: () => void;
};

export function UploadErrorNotice({ error, hasResults, onChoose }: UploadErrorNoticeProps) {
  const copy = messages.analyzer;
  return (
    <div
      role="alert"
      className="rounded-2xl border-2 border-[var(--destructive)] bg-[color-mix(in_srgb,var(--destructive)_10%,var(--bg-inset))] p-5"
    >
      <h2 className="flex items-start gap-2 text-base font-semibold break-words">
        <CircleX className="mt-0.5 size-5 shrink-0 text-[var(--destructive)]" aria-hidden />
        <span className="min-w-0">{t(copy.errorTitle, { name: error.fileName })}</span>
      </h2>
      <p className="mt-2 max-w-[65ch] text-sm text-[var(--text-soft)]">{error.message}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="gradient" c="var(--brand-contrast)" onClick={onChoose}>
          {copy.errorChoose}
        </Button>
        <InstagramExportTutorial />
      </div>
      {hasResults && <p className="mt-3 text-sm text-[var(--text-muted)]">{copy.errorKept}</p>}
    </div>
  );
}
