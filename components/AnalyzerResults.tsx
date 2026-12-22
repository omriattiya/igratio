"use client";

import { useMemo, useState } from "react";
import { Tabs } from "@mantine/core";
import { TrendingDown, TrendingUp } from "lucide-react";
import { AccountList } from "@/components/AccountList";
import { ExportChanges } from "@/components/ExportChanges";
import { FollowActivityChart } from "@/components/FollowActivityChart";
import type { ResultData } from "@/hooks/useAnalyzerState";
import { useKeptAccounts } from "@/hooks/useKeptAccounts";
import { messages, t } from "@/lib/i18n";

type AnalyzerResultsProps = {
  data: ResultData;
  trackSnapshots: boolean;
  onStorageError: (message: string) => void;
};

function Stat({
  label,
  value,
  delta,
  note,
  deltaTone = "neutral",
}: {
  label: string;
  value: number;
  delta?: number;
  note?: string;
  deltaTone?: "signed" | "neutral";
}) {
  const Icon = delta && delta > 0 ? TrendingUp : TrendingDown;
  const tone =
    deltaTone === "signed" && delta
      ? delta > 0
        ? "text-[var(--success)]"
        : "text-[var(--destructive)]"
      : "text-[var(--text-muted)]";
  return (
    <div className="surface-panel min-w-0 p-3 sm:p-4">
      <p className="text-xs text-[var(--text-muted)] sm:text-sm">{label}</p>
      <p className="text-xl font-bold tabular-nums sm:text-3xl">{value.toLocaleString("en-US")}</p>
      {delta ? (
        <p className={`flex items-center gap-1 text-xs tabular-nums ${tone}`}>
          <Icon className="size-3.5 shrink-0" aria-hidden />
          <span className="sm:hidden">{delta > 0 ? `+${delta}` : delta}</span>
          <span className="sr-only sm:not-sr-only">
            {t(messages.summary.since, { count: delta > 0 ? `+${delta}` : delta })}
          </span>
        </p>
      ) : null}
      {note ? <p className="text-xs text-[var(--text-muted)]">{note}</p> : null}
    </div>
  );
}

export function AnalyzerResults({ data, trackSnapshots, onStorageError }: AnalyzerResultsProps) {
  const { analysis: a, diff } = data;
  const { kept, setKeep } = useKeptAccounts(a.youFollowTheyDont, onStorageError);
  const [tab, setTab] = useState("notBack");
  const activeDiff = trackSnapshots && diff?.hadBaseline ? diff : null;
  const activeTab = tab === "changes" && !trackSnapshots ? "notBack" : tab;

  const markNew = useMemo(
    () =>
      activeDiff
        ? new Set([
            ...activeDiff.followingAdded,
            ...activeDiff.followersAdded,
            ...activeDiff.newUnfollowers,
          ])
        : null,
    [activeDiff],
  );

  const copy = messages.summary;
  const notBack = a.youFollowTheyDont.length;
  const percent = (n: number) =>
    a.followingUnique === 0 ? 0 : Math.round((n / a.followingUnique) * 100);
  const balance = t(
    a.netDifference > 0 ? copy.more : a.netDifference < 0 ? copy.fewer : copy.even,
    {
      count: Math.abs(a.netDifference),
      ratio: a.followersRatio?.toLocaleString("en-US", { maximumFractionDigits: 2 }) ?? "0",
    },
  );
  const repeated =
    a.followingCount - a.followingUnique + (a.followersCount - a.followersUnique);

  const tabs = [
    { value: "notBack", label: messages.tabs.notBack, short: messages.tabs.notBackShort, count: notBack },
    { value: "youDont", label: messages.tabs.youDont, short: messages.tabs.youDontShort, count: a.theyFollowYouDont.length },
    { value: "mutual", label: messages.tabs.mutual, short: messages.tabs.mutual, count: a.mutuals.length },
    ...(trackSnapshots
      ? [{ value: "changes", label: messages.tabs.changes, short: messages.tabs.changes, count: null }]
      : []),
  ];

  return (
    <>
      <div className="mt-2">
        <h2 className="text-2xl font-bold tracking-tight text-balance sm:text-3xl">
          {notBack === 0
            ? copy.headlineNone
            : notBack === 1
              ? copy.headlineOne
              : t(copy.headlineMany, { count: notBack })}
        </h2>
        <p className="mt-1 max-w-[70ch] text-[var(--text-soft)]">
          {notBack > 0 && `${t(copy.share, { percent: percent(notBack), following: a.followingUnique })} `}
          <span className="hidden sm:inline">{balance}</span>
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <Stat
          label={copy.followers}
          value={a.followersUnique}
          delta={activeDiff?.summaryDiffs?.followersDiff}
          deltaTone="signed"
        />
        <Stat
          label={copy.following}
          value={a.followingUnique}
          delta={activeDiff?.summaryDiffs?.followingDiff}
        />
        <Stat
          label={copy.mutual}
          value={a.mutuals.length}
          delta={activeDiff?.summaryDiffs?.mutualDiff}
          note={t(copy.mutualShare, { percent: percent(a.mutuals.length) })}
        />
      </div>
      {repeated > 0 && (
        <p className="text-xs text-[var(--text-muted)]">{t(copy.duplicateRows, { count: repeated })}</p>
      )}

      <div className="surface-panel px-4 pt-2 pb-4 sm:px-5">
        <Tabs value={activeTab} onChange={(v) => v && setTab(v)} keepMounted={false}>
          <Tabs.List className="!flex-nowrap overflow-x-auto">
            {tabs.map((item) => (
              <Tabs.Tab key={item.value} value={item.value} className="!px-2.5 !py-3 font-semibold whitespace-nowrap sm:!px-3.5">
                <span className="md:hidden">{item.short}</span>
                <span className="hidden md:inline">
                  {item.label}
                  {item.count === null ? "" : ` · ${item.count}`}
                </span>
              </Tabs.Tab>
            ))}
          </Tabs.List>

          <Tabs.Panel value="notBack" pt="md">
            <AccountList usernames={a.youFollowTheyDont} markNew={markNew} review={{ kept, setKeep }} />
          </Tabs.Panel>
          <Tabs.Panel value="youDont" pt="md">
            <AccountList usernames={a.theyFollowYouDont} markNew={markNew} />
          </Tabs.Panel>
          <Tabs.Panel value="mutual" pt="md">
            <AccountList usernames={a.mutuals} markNew={markNew} />
          </Tabs.Panel>
          {trackSnapshots && (
            <Tabs.Panel value="changes" pt="md">
              <ExportChanges diff={activeDiff} />
            </Tabs.Panel>
          )}
        </Tabs>
      </div>

      <FollowActivityChart
        followerTimestamps={data.followerTimestamps}
        followingTimestamps={data.followingTimestamps}
      />
    </>
  );
}
