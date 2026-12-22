"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Button, NativeSelect, Progress, SegmentedControl, TextInput } from "@mantine/core";
import { BookmarkCheck, List, ListTodo, Search, type LucideIcon } from "lucide-react";
import { AccountRow } from "@/components/AccountRow";
import { messages, t } from "@/lib/i18n";

const PAGE_SIZE = 50;

type Filter = "toReview" | "kept" | "all";

/** Matches the row-leave animation in globals.css. */
const LEAVE_MS = 220;

function FilterLabel({ icon: Icon, label, count }: { icon: LucideIcon; label: string; count: number }) {
  return (
    <span className="flex items-center justify-center gap-1.5 font-semibold">
      <Icon className="size-4 shrink-0 max-sm:hidden" aria-hidden />
      {label}
      <span className="filter-count">{count}</span>
    </span>
  );
}

type AccountListProps = {
  usernames: string[];
  /** Usernames new since the previous export. */
  markNew?: Set<string> | null;
  /** Present for the list where accounts can be marked "Keep". */
  review?: {
    kept: Set<string>;
    setKeep: (username: string, keep: boolean) => void;
  };
};

export function AccountList({ usernames, markNew, review }: AccountListProps) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"new" | "az">("new");
  const [filter, setFilter] = useState<Filter>("toReview");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [leaving, setLeaving] = useState<string | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const focusIndex = useRef<number | null>(null);
  const copy = messages.list;

  const hasNew = useMemo(() => usernames.some((u) => markNew?.has(u)), [usernames, markNew]);
  const keptCount = review ? usernames.filter((u) => review.kept.has(u)).length : 0;

  const matches = useMemo(() => {
    const needle = query.trim().replace(/^@/, "").toLowerCase();
    const rows = usernames.filter((u) => {
      if (needle && !u.includes(needle)) return false;
      if (!review || filter === "all") return true;
      return review.kept.has(u) === (filter === "kept");
    });
    rows.sort((a, b) => a.localeCompare(b));
    if (hasNew && sort === "new") {
      rows.sort((a, b) => Number(markNew!.has(b)) - Number(markNew!.has(a)));
    }
    return rows;
  }, [usernames, query, review, filter, sort, hasNew, markNew]);

  // Keep keyboard users in place when the row they acted on leaves the list.
  useEffect(() => {
    if (focusIndex.current === null) return;
    const buttons = listRef.current?.querySelectorAll<HTMLButtonElement>("[data-keep]");
    if (buttons?.length) buttons[Math.min(focusIndex.current, buttons.length - 1)]!.focus();
    focusIndex.current = null;
  }, [matches]);

  const toggleKeep = (username: string, keep: boolean, index: number) => {
    const commit = () => {
      focusIndex.current = index;
      review!.setKeep(username, keep);
      setLeaving(null);
    };
    // Under "All" the row stays put, so there is nothing to animate out.
    if (filter === "all" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      commit();
      return;
    }
    setLeaving(username);
    window.setTimeout(commit, LEAVE_MS);
  };

  if (usernames.length === 0) {
    return <p className="py-4 text-[var(--text-soft)]">{copy.empty}</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      {review && (
        <>
          <div>
            <div className="mb-1.5 flex flex-wrap justify-between gap-x-4 text-sm">
              <span className="text-[var(--text-muted)]">{copy.keepHint}</span>
              <span className="tabular-nums text-[var(--text-soft)]">
                {t(copy.progress, { kept: keptCount, total: usernames.length })}
              </span>
            </div>
            <Progress
              value={(keptCount / usernames.length) * 100}
              color="green"
              size="sm"
              aria-label={t(copy.progress, { kept: keptCount, total: usernames.length })}
            />
          </div>
          <SegmentedControl
            size="md"
            classNames={{ root: "filter-control", indicator: "filter-indicator", label: "filter-label" }}
            className="self-stretch sm:self-start"
            value={filter}
            onChange={(v) => {
              setFilter(v as Filter);
              setLimit(PAGE_SIZE);
            }}
            data={[
              { value: "toReview", label: <FilterLabel icon={ListTodo} label={copy.toReview} count={usernames.length - keptCount} /> },
              { value: "kept", label: <FilterLabel icon={BookmarkCheck} label={copy.kept} count={keptCount} /> },
              { value: "all", label: <FilterLabel icon={List} label={copy.all} count={usernames.length} /> },
            ]}
          />
        </>
      )}

      <div className="flex gap-2">
        <TextInput
          type="search"
          className="min-w-0 flex-1"
          size="md"
          aria-label={copy.search}
          placeholder={copy.search}
          leftSection={<Search className="size-4" aria-hidden />}
          value={query}
          onChange={(e) => {
            setQuery(e.currentTarget.value);
            setLimit(PAGE_SIZE);
          }}
        />
        {hasNew && (
          <NativeSelect
            size="md"
            aria-label={copy.sort}
            value={sort}
            onChange={(e) => setSort(e.currentTarget.value as "new" | "az")}
            data={[
              { value: "new", label: copy.sortNew },
              { value: "az", label: copy.sortAz },
            ]}
          />
        )}
      </div>

      {matches.length === 0 ? (
        <p className="py-4 text-[var(--text-soft)]">
          {query
            ? t(copy.noMatch, { query })
            : filter === "toReview"
              ? copy.allReviewed
              : copy.empty}
        </p>
      ) : (
        <ul ref={listRef}>
          {matches.slice(0, limit).map((u, index) => {
            const isKept = review?.kept.has(u);
            return (
              <AccountRow
                key={u}
                username={u}
                isNew={markNew?.has(u)}
                leaving={leaving === u}
                action={
                  review && (
                    <Button
                      data-keep
                      variant={isKept ? "light" : "default"}
                      className="!h-10 shrink-0 !px-3"
                      aria-label={`${isKept ? copy.undo : copy.keep} ${u}`}
                      disabled={leaving !== null}
                      onClick={() => toggleKeep(u, !isKept, index)}
                    >
                      {isKept ? copy.undo : copy.keep}
                    </Button>
                  )
                }
              />
            );
          })}
        </ul>
      )}

      {matches.length > limit && (
        <Button variant="default" onClick={() => setLimit((n) => n + PAGE_SIZE)}>
          {t(copy.more, { count: Math.min(PAGE_SIZE, matches.length - limit) })}
        </Button>
      )}
    </div>
  );
}
