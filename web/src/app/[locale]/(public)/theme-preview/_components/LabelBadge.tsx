import type { LabelType } from "../_data/mockData";

const STICKER_CLASS_MAP: Record<LabelType, string> = {
  organization: "label-organization",
  child: "label-child",
  personal: "label-personal",
};

type LabelBadgeProps = {
  type: LabelType;
  children: React.ReactNode;
  className?: string;
};

export function LabelBadge({ type, children, className = "" }: LabelBadgeProps) {
  return (
    <span className={`label ${STICKER_CLASS_MAP[type]} ${className}`}>
      {children}
    </span>
  );
}
