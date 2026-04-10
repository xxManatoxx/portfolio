import type { ThemeKey } from "@/lib/themes";
import { THEMES } from "@/lib/themes";

import type { ItemStatus } from "../_data/mockData";

type StatusBadgeProps = {
  status: ItemStatus;
  theme: (typeof THEMES)[ThemeKey];
};

export function StatusBadge({ status, theme }: StatusBadgeProps) {
  if (status === "planned") {
    return (
      <span className={`label label-planned ${theme.subtext}`}>
        予定
      </span>
    );
  }

  return (
    <span className={`label label-committed ${theme.accent}`}>
      済み
    </span>
  );
}
