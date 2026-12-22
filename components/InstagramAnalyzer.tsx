"use client";

import { useRef } from "react";
import { Alert } from "@mantine/core";
import { AnalyzerResults } from "@/components/AnalyzerResults";
import { EmptyState } from "@/components/EmptyState";
import { StatusBar } from "@/components/StatusBar";
import { UploadErrorNotice } from "@/components/UploadErrorNotice";
import { useAnalyzerState } from "@/hooks/useAnalyzerState";
import { useFileDrop } from "@/hooks/useFileDrop";
import { messages } from "@/lib/i18n";

export function InstagramAnalyzer() {
  const {
    data,
    busy,
    error,
    storageError,
    setStorageError,
    trackSnapshots,
    loadArchive,
    toggleTracking,
    deleteData,
  } = useAnalyzerState();
  const inputRef = useRef<HTMLInputElement>(null);
  const dragging = useFileDrop(loadArchive);
  const chooseFile = () => inputRef.current?.click();

  const errorNotice = error ? (
    <UploadErrorNotice error={error} hasResults={Boolean(data)} onChoose={chooseFile} />
  ) : null;

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-4">
      <input
        ref={inputRef}
        type="file"
        accept=".zip,application/zip,application/x-zip-compressed"
        className="hidden"
        onChange={(e) => {
          const file = e.currentTarget.files?.[0];
          e.currentTarget.value = "";
          if (file) void loadArchive(file);
        }}
      />

      <p role="status" className={busy ? "text-sm text-[var(--text-soft)]" : "sr-only"}>
        {busy ? messages.analyzer.loading : ""}
      </p>
      {storageError && <Alert color="yellow">{storageError}</Alert>}

      {data ? (
        <>
          <StatusBar
            savedAt={data.savedAt}
            busy={busy}
            trackSnapshots={trackSnapshots}
            onToggleTracking={toggleTracking}
            onAddExport={chooseFile}
            onDelete={deleteData}
          />
          {errorNotice}
          <div key={data.savedAt} className="results-enter flex flex-col gap-4">
            <AnalyzerResults
              data={data}
              trackSnapshots={trackSnapshots}
              onStorageError={setStorageError}
            />
          </div>
        </>
      ) : (
        <EmptyState busy={busy} errorNotice={errorNotice} onChoose={chooseFile} />
      )}

      {dragging && (
        <div className="drop-overlay" aria-hidden>
          {messages.analyzer.dropOverlay}
        </div>
      )}
    </div>
  );
}
