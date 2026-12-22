"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  getUnfollowerOkSet,
  pruneUnfollowerOk,
  setUnfollowerOk,
} from "@/lib/instagramIndexedDb";
import { messages } from "@/lib/i18n";

/** Accounts the user marked "Keep" among those that don't follow back. */
export function useKeptAccounts(usernames: string[], onError: (message: string) => void) {
  const [kept, setKept] = useState<Set<string>>(new Set());
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onErrorRef.current = onError;
  });

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        await pruneUnfollowerOk(new Set(usernames));
        const next = await getUnfollowerOkSet();
        if (!cancelled) setKept(next);
      } catch {
        onErrorRef.current(messages.analyzer.storageFailed);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [usernames]);

  const setKeep = useCallback(async (username: string, keep: boolean) => {
    const apply = (value: boolean) =>
      setKept((prev) => {
        const next = new Set(prev);
        if (value) next.add(username);
        else next.delete(username);
        return next;
      });
    apply(keep);
    try {
      await setUnfollowerOk(username, keep);
    } catch {
      apply(!keep);
      onErrorRef.current(messages.analyzer.storageFailed);
    }
  }, []);

  return { kept, setKeep };
}
