"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  analyzeFollowingFollowers,
  extractUsernamesFromInstagramJson,
  extractTimestampedUsersFromInstagramJson,
  type InstagramAnalysis,
  type TimestampedUser,
} from "@/lib/instagram";
import { extractFollowGraphFromExportArchive } from "@/lib/exportArchive";
import { computeExportDiff, type ExportDiff } from "@/lib/exportDiff";
import {
  clearAllData,
  getLatestSnapshot,
  getTrackSnapshots,
  setLatestSnapshot,
  setTrackSnapshots,
} from "@/lib/instagramIndexedDb";
import { messages } from "@/lib/i18n";

export type ResultData = {
  analysis: InstagramAnalysis;
  followerTimestamps: TimestampedUser[];
  followingTimestamps: TimestampedUser[];
  savedAt: string;
  diff: ExportDiff | null;
};

export type UploadError = { fileName: string; message: string };

function readLists(texts: string[]) {
  const usernames: string[] = [];
  const timestamps: TimestampedUser[] = [];
  for (const text of texts) {
    let json: unknown;
    try {
      json = JSON.parse(text);
    } catch {
      throw new Error(messages.analyzer.errors.parseFailed);
    }
    usernames.push(...extractUsernamesFromInstagramJson(json));
    timestamps.push(...extractTimestampedUsersFromInstagramJson(json));
  }
  return { usernames, timestamps };
}

export function useAnalyzerState() {
  const [data, setData] = useState<ResultData | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<UploadError | null>(null);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [trackSnapshots, setTrackSnapshotsState] = useState(true);
  const busyRef = useRef(false);
  const uploadedRef = useRef(false);

  useEffect(() => {
    void (async () => {
      const enabled = await getTrackSnapshots();
      setTrackSnapshotsState(enabled);
      const snap = await getLatestSnapshot();
      // A file chosen while we were reading storage wins over the saved one.
      if (!snap || uploadedRef.current) return;
      const analysis =
        snap.analysis ??
        (snap.following.length > 0 && snap.followers.length > 0
          ? analyzeFollowingFollowers(snap.following, snap.followers)
          : null);
      if (!analysis) return;
      setData({
        analysis,
        followerTimestamps: snap.followerTimestamps ?? [],
        followingTimestamps: snap.followingTimestamps ?? [],
        savedAt: snap.savedAt,
        diff: snap.exportDiff ?? null,
      });
    })();
  }, []);

  /** A failed upload leaves the current results in place. */
  const loadArchive = useCallback(
    async (file: File) => {
      if (busyRef.current) return;
      busyRef.current = true;
      uploadedRef.current = true;
      setBusy(true);
      setError(null);

      try {
        const extracted = await extractFollowGraphFromExportArchive(file);
        const following = readLists(extracted.followingJsonTexts);
        const followers = readLists(extracted.followersJsonTexts);
        if (following.usernames.length === 0 || followers.usernames.length === 0) {
          throw new Error(messages.analyzer.errors.noUsernames);
        }

        const analysis = analyzeFollowingFollowers(following.usernames, followers.usernames);
        const followingSet = new Set(following.usernames);
        const followersSet = new Set(followers.usernames);
        const uniqueFollowing = [...followingSet].sort();
        const uniqueFollowers = [...followersSet].sort();
        const savedAt = new Date().toISOString();
        let diff: ExportDiff | null = null;

        try {
          if (trackSnapshots) {
            diff = computeExportDiff(
              await getLatestSnapshot(),
              followingSet,
              followersSet,
              analysis,
              uniqueFollowing,
              uniqueFollowers,
            );
          }
          await setLatestSnapshot({
            following: uniqueFollowing,
            followers: uniqueFollowers,
            savedAt,
            analysis,
            followerTimestamps: followers.timestamps,
            followingTimestamps: following.timestamps,
            exportDiff: diff?.hadBaseline ? diff : undefined,
          });
          setStorageError(null);
        } catch {
          setStorageError(messages.analyzer.storageFailed);
          diff = null;
        }

        setData({
          analysis,
          followerTimestamps: followers.timestamps,
          followingTimestamps: following.timestamps,
          savedAt,
          diff,
        });
      } catch (e) {
        setError({
          fileName: file.name,
          message: e instanceof Error ? e.message : messages.analyzer.errors.parseFailed,
        });
      } finally {
        busyRef.current = false;
        setBusy(false);
      }
    },
    [trackSnapshots],
  );

  const toggleTracking = useCallback(async (enabled: boolean) => {
    setTrackSnapshotsState(enabled);
    try {
      await setTrackSnapshots(enabled);
    } catch {
      setTrackSnapshotsState(!enabled);
      setStorageError(messages.analyzer.storageFailed);
    }
  }, []);

  const deleteData = useCallback(async () => {
    try {
      await clearAllData();
      setData(null);
      setError(null);
      setStorageError(null);
      setTrackSnapshotsState(true);
    } catch {
      setStorageError(messages.analyzer.storageFailed);
    }
  }, []);

  return {
    data,
    busy,
    error,
    storageError,
    setStorageError,
    trackSnapshots,
    loadArchive,
    toggleTracking,
    deleteData,
  };
}
