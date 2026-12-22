"use client";

import { useMemo, useState } from "react";
import { SegmentedControl, Tooltip } from "@mantine/core";
import type { TimestampedUser } from "@/lib/instagram";
import { messages, t } from "@/lib/i18n";

type Range = "months" | "quarters" | "years";

type Bucket = { key: number; label: string; full: string; followers: number; following: number };

const copy = messages.chart;

/** Darker steps than the UI accents, so the pair stays apart for colorblind readers. */
const SERIES = [
  { key: "followers", label: copy.followers, color: "#0284c7" },
  { key: "following", label: copy.following, color: "#8b5cf6" },
] as const;

function bucketKey(timestamp: number, range: Range): number {
  const d = new Date(timestamp * 1000);
  if (range === "years") return d.getFullYear();
  if (range === "quarters") return d.getFullYear() * 4 + Math.floor(d.getMonth() / 3);
  return d.getFullYear() * 12 + d.getMonth();
}

function bucketLabels(key: number, range: Range): { label: string; full: string } {
  if (range === "years") return { label: `’${String(key).slice(2)}`, full: String(key) };
  if (range === "quarters") {
    const year = Math.floor(key / 4);
    const quarter = `Q${(key % 4) + 1}`;
    return { label: `${quarter} ’${String(year).slice(2)}`, full: `${quarter} ${year}` };
  }
  const date = new Date(Math.floor(key / 12), key % 12, 1);
  return {
    label: date.toLocaleDateString("en-US", { month: "short" }),
    full: date.toLocaleDateString("en-US", { month: "long", year: "numeric" }),
  };
}

/** Month labels carry the year on the first column and every January. */
function withYear(label: string, key: number, index: number): string {
  if (index > 0 && key % 12 !== 0) return label;
  return `${label} ’${String(Math.floor(key / 12)).slice(2)}`;
}

function buildBuckets(
  followers: TimestampedUser[],
  following: TimestampedUser[],
  range: Range,
): Bucket[] {
  const count = (rows: TimestampedUser[]) => {
    const map = new Map<number, number>();
    for (const { timestamp } of rows) {
      const key = bucketKey(timestamp, range);
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return map;
  };
  const a = count(followers);
  const b = count(following);
  const keys = [...a.keys(), ...b.keys()];
  if (keys.length === 0) return [];
  const last = Math.max(...keys);
  const first = range === "years" ? Math.min(...keys) : last - 11;
  return Array.from({ length: last - first + 1 }, (_, i) => {
    const key = first + i;
    const { label, full } = bucketLabels(key, range);
    return {
      key,
      label: range === "months" ? withYear(label, key, i) : label,
      full,
      followers: a.get(key) ?? 0,
      following: b.get(key) ?? 0,
    };
  });
}

export function FollowActivityChart({
  followerTimestamps,
  followingTimestamps,
}: {
  followerTimestamps: TimestampedUser[];
  followingTimestamps: TimestampedUser[];
}) {
  const [range, setRange] = useState<Range>("months");
  const buckets = useMemo(
    () => buildBuckets(followerTimestamps, followingTimestamps, range),
    [followerTimestamps, followingTimestamps, range],
  );
  if (buckets.length === 0) return null;
  const max = Math.max(1, ...buckets.flatMap((d) => [d.followers, d.following]));

  return (
    <section className="surface-panel p-4 sm:p-5" aria-labelledby="activity-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="activity-title" className="font-semibold">
          {copy.title}
        </h2>
        <SegmentedControl
          size="xs"
          value={range}
          onChange={(v) => setRange(v as Range)}
          data={(Object.keys(copy.ranges) as Range[]).map((value) => ({
            value,
            label: copy.ranges[value],
          }))}
        />
      </div>
      <p className="mt-1 text-sm text-[var(--text-muted)]">{copy.note}</p>

      <div className="mt-4 flex items-end gap-0.5 sm:gap-2">
        {buckets.map((d) => {
          const description = t(copy.point, {
            period: d.full,
            followers: d.followers,
            following: d.following,
          });
          return (
            <Tooltip key={d.key} label={description} events={{ hover: true, focus: true, touch: true }}>
              <button type="button" className="chart-column" aria-label={description}>
                <span className="flex h-44 items-end justify-center gap-0.5 border-b border-[var(--line-strong)]">
                  {SERIES.map((s) => (
                    <span
                      key={s.key}
                      className="chart-bar relative w-1/2 max-w-6 rounded-t"
                      style={{ height: `${(d[s.key] / max) * 88}%`, background: s.color }}
                    >
                      <span className="absolute bottom-full left-1/2 hidden -translate-x-1/2 text-[11px] tabular-nums text-[var(--text-soft)] sm:block">
                        {d[s.key]}
                      </span>
                    </span>
                  ))}
                </span>
                <span className="mt-1 block text-[10px] leading-tight text-[var(--text-muted)] sm:text-xs">
                  {d.label}
                </span>
              </button>
            </Tooltip>
          );
        })}
      </div>

      <div className="mt-3 flex justify-center gap-4 text-sm">
        {SERIES.map((s) => (
          <span key={s.key} className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full" style={{ background: s.color }} aria-hidden />
            {s.label}
          </span>
        ))}
      </div>

      <details className="mt-3 text-sm">
        <summary className="cursor-pointer py-1 text-[var(--brand)]">{copy.table}</summary>
        <table className="mt-2 w-full text-left tabular-nums">
          <thead>
            <tr>
              <th>{copy.period}</th>
              <th>{copy.followers}</th>
              <th>{copy.following}</th>
            </tr>
          </thead>
          <tbody>
            {buckets.map((d) => (
              <tr key={d.key} className="border-t border-[var(--line)]">
                <td>{d.full}</td>
                <td>{d.followers}</td>
                <td>{d.following}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}
