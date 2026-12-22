"use client";

import { useState } from "react";
import { Button } from "@mantine/core";
import { AccountRow } from "@/components/AccountRow";
import type { ExportDiff } from "@/lib/exportDiff";
import { messages, t } from "@/lib/i18n";

const PREVIEW = 5;

function ChangeGroup({
  title,
  usernames,
  noteFor,
}: {
  title: string;
  usernames: string[];
  noteFor?: (username: string) => string | undefined;
}) {
  const [limit, setLimit] = useState(PREVIEW);
  if (usernames.length === 0) return null;
  return (
    <section>
      <h4 className="text-sm font-semibold text-[var(--text-soft)]">
        {title} · {usernames.length}
      </h4>
      <ul>
        {usernames.slice(0, limit).map((u) => (
          <AccountRow key={u} username={u} note={noteFor?.(u)} />
        ))}
      </ul>
      {usernames.length > limit && (
        <Button variant="subtle" size="compact-md" onClick={() => setLimit(usernames.length)}>
          {t(messages.list.more, { count: usernames.length - limit })}
        </Button>
      )}
    </section>
  );
}

export function ExportChanges({ diff }: { diff: ExportDiff | null }) {
  const copy = messages.changes;

  if (!diff) {
    return (
      <div className="py-2">
        <h3 className="text-lg font-semibold">{copy.baselineTitle}</h3>
        <p className="text-[var(--text-soft)]">{copy.baselineBody}</p>
      </div>
    );
  }

  const lost = diff.followersRemoved.length;
  const stillFollowed = new Set(diff.newUnfollowers);
  const unchanged =
    lost + diff.followersAdded.length + diff.followingAdded.length + diff.followingRemoved.length === 0;

  const gained = diff.followersAdded.length;
  const parts = [
    gained === 0 ? copy.gainedNone : gained === 1 ? copy.gainedOne : t(copy.gainedMany, { count: gained }),
    diff.followingAdded.length && t(copy.followedPart, { count: diff.followingAdded.length }),
    diff.followingRemoved.length && t(copy.unfollowedPart, { count: diff.followingRemoved.length }),
  ].filter(Boolean);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="text-lg font-semibold">
          {lost === 0 ? copy.lostNone : lost === 1 ? copy.lostOne : t(copy.lostMany, { count: lost })}
        </h3>
        <p className="text-[var(--text-soft)]">
          {unchanged ? copy.none : t(copy.since, { parts: parts.join(", ") })}
        </p>
        {lost > 0 && <p className="text-sm text-[var(--text-muted)]">{copy.caveat}</p>}
      </div>
      <ChangeGroup
        title={copy.lost}
        usernames={diff.followersRemoved}
        noteFor={(u) => (stillFollowed.has(u) ? copy.stillFollow : undefined)}
      />
      <ChangeGroup title={copy.gained} usernames={diff.followersAdded} />
      <ChangeGroup title={copy.followed} usernames={diff.followingAdded} />
      <ChangeGroup title={copy.unfollowed} usernames={diff.followingRemoved} />
    </div>
  );
}
