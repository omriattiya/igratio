import { Tabs } from "@mantine/core";
import type { LucideIcon } from "lucide-react";
import { messages } from "@/lib/i18n";

export type Category = {
  value: string;
  label: string;
  /** Null when there is nothing to count yet. */
  count: number | null;
  icon: LucideIcon;
  /** Accent colour that identifies the category. */
  tone: string;
};

/** Large, colour-coded tiles that switch between the account lists. */
export function CategoryTabs({ categories }: { categories: Category[] }) {
  return (
    <Tabs.List
      aria-label={messages.tabs.label}
      className={`grid grid-cols-2 gap-2 ${categories.length === 4 ? "md:grid-cols-4" : "md:grid-cols-3"}`}
    >
      {categories.map(({ value, label, count, icon: Icon, tone }) => (
        <Tabs.Tab
          key={value}
          value={value}
          className="category-tab"
          classNames={{ tabLabel: "flex min-w-0 flex-1 flex-col items-start gap-2" }}
          style={{ "--tone": tone } as React.CSSProperties}
        >
          <span className="flex w-full items-center justify-between gap-2">
            <span className="category-icon">
              <Icon className="size-5" aria-hidden />
            </span>
            <span className="text-2xl font-bold tabular-nums">
              {count === null ? "–" : count.toLocaleString("en-US")}
            </span>
          </span>
          <span className="text-left text-sm leading-tight font-semibold whitespace-normal">
            {label}
          </span>
        </Tabs.Tab>
      ))}
    </Tabs.List>
  );
}
