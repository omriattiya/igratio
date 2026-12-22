"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Accepts a file dropped anywhere on the page. Without this the browser opens or
 * downloads the file. Returns whether a file is currently being dragged over.
 */
export function useFileDrop(onFile: (file: File) => void): boolean {
  const [dragging, setDragging] = useState(false);
  const onFileRef = useRef(onFile);

  useEffect(() => {
    onFileRef.current = onFile;
  });

  useEffect(() => {
    let timer: number | undefined;
    const hasFiles = (e: DragEvent) => e.dataTransfer?.types.includes("Files") ?? false;

    // dragover repeats while the pointer is over the page, so silence means it left.
    const over = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      setDragging(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setDragging(false), 150);
    };
    const drop = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      window.clearTimeout(timer);
      setDragging(false);
      const files = [...(e.dataTransfer?.files ?? [])];
      const file = files.find((f) => f.name.toLowerCase().endsWith(".zip")) ?? files[0];
      if (file) onFileRef.current(file);
    };

    window.addEventListener("dragenter", over);
    window.addEventListener("dragover", over);
    window.addEventListener("drop", drop);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("dragenter", over);
      window.removeEventListener("dragover", over);
      window.removeEventListener("drop", drop);
    };
  }, []);

  return dragging;
}
