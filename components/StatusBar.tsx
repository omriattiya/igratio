"use client";

import { useState } from "react";
import { Button, Modal, Switch } from "@mantine/core";
import { InstagramExportTutorial } from "@/components/InstagramExportTutorial";
import { messages, t } from "@/lib/i18n";

type StatusBarProps = {
  savedAt: string;
  busy: boolean;
  trackSnapshots: boolean;
  onToggleTracking: (enabled: boolean) => void;
  onAddExport: () => void;
  onDelete: () => Promise<void>;
};

function formatDate(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? iso
    : date.toLocaleDateString("en-US", { dateStyle: "medium" });
}

export function StatusBar({
  savedAt,
  busy,
  trackSnapshots,
  onToggleTracking,
  onAddExport,
  onDelete,
}: StatusBarProps) {
  const [confirming, setConfirming] = useState(false);
  const copy = messages.status;

  return (
    <div className="surface-panel flex flex-col gap-3 px-4 py-3 sm:px-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p>
          <span className="font-semibold">{t(copy.added, { date: formatDate(savedAt) })}</span>
          <span className="block text-sm text-[var(--text-muted)]">{copy.local}</span>
        </p>
        <div className="flex flex-wrap gap-2">
          <Button variant="gradient" c="var(--brand-contrast)" loading={busy} onClick={onAddExport}>
            {copy.addNewer}
          </Button>
          <InstagramExportTutorial />
          <Button variant="default" onClick={() => setConfirming(true)}>
            {copy.deleteData}
          </Button>
        </div>
      </div>
      <Switch
        checked={trackSnapshots}
        onChange={(e) => onToggleTracking(e.currentTarget.checked)}
        disabled={busy}
        label={copy.compare}
        description={copy.compareHint}
        classNames={{ description: "max-sm:!hidden" }}
      />

      <Modal opened={confirming} onClose={() => setConfirming(false)} title={copy.deleteTitle}>
        <p className="text-sm text-[var(--text-soft)]">{copy.deleteBody}</p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="default" onClick={() => setConfirming(false)} data-autofocus>
            {copy.cancel}
          </Button>
          <Button
            color="red.9"
            onClick={() => {
              setConfirming(false);
              void onDelete();
            }}
          >
            {copy.deleteConfirm}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
