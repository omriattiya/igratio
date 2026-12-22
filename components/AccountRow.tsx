import type { ReactNode } from "react";
import { Button } from "@mantine/core";
import { ExternalLink } from "lucide-react";
import { messages, t } from "@/lib/i18n";

type AccountRowProps = {
  username: string;
  isNew?: boolean;
  note?: string;
  /** Plays the exit animation before the row is removed. */
  leaving?: boolean;
  action?: ReactNode;
};

export function AccountRow({ username, isNew, note, leaving, action }: AccountRowProps) {
  const initial = (username.match(/[a-z0-9]/i)?.[0] ?? "@").toUpperCase();
  return (
    <li className={`account-row flex items-center gap-2 border-b border-[var(--line)] px-2 py-2.5 last:border-b-0 sm:gap-3 ${leaving ? "account-row-leaving" : ""}`}>
      <span
        className="hidden size-8 shrink-0 items-center sm:flex justify-center rounded-full bg-[var(--line)] text-sm font-bold"
        aria-hidden
      >
        {initial}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className="truncate font-semibold" title={username}>
            {username}
          </span>
          {isNew && (
            <span className="shrink-0 rounded-full bg-[color-mix(in_srgb,var(--success)_18%,var(--bg-inset))] px-2 text-xs font-bold text-[var(--success)]">
              {messages.list.newBadge}
            </span>
          )}
        </span>
        {note && <span className="block text-sm text-[var(--text-muted)]">{note}</span>}
      </span>
      {action}
      <Button
        component="a"
        href={`https://www.instagram.com/${encodeURIComponent(username)}/`}
        target="_blank"
        rel="noopener noreferrer"
        variant="default"
        className="!h-10 shrink-0 !px-3"
        aria-label={t(messages.list.openLabel, { username })}
      >
        <span className="mr-1.5 hidden sm:inline">{messages.list.open}</span>
        <ExternalLink className="external-icon size-4" aria-hidden />
      </Button>
    </li>
  );
}
