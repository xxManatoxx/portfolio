"use client";

import { useGetApiV1DashboardSummary } from "@portfolio/api-contract";

import { useTheme } from "@/hooks/useTheme";

import {
  CALENDAR_DAYS,
  formatCurrency,
  MOCK_CATEGORIES,
  MOCK_ENTRIES,
} from "../_data/mockData";
import { LabelBadge } from "./LabelBadge";
import { StatusBadge } from "./StatusBadge";

const STICKER_LABELS = {
  organization: "Organization Group",
  child: "子供",
  personal: "個人",
} as const;

const WEEKDAYS = ["月", "火", "水", "木", "金", "土", "日"] as const;

const TAB_ITEMS = ["ホーム", "カレンダー", "+", "ResourceEntry", "設定"] as const;

export function MobileDashboard() {
  const { theme } = useTheme();
  const { data } = useGetApiV1DashboardSummary();

  const outlookCards = [
    { label: "今月のStatus Projection", value: data?.current_month_balance_outlook, fallback: "¥182,000" },
    { label: "来月のStatus Projection", value: data?.balance_outlook_through_next_month, fallback: "¥145,000" },
    { label: "年間のStatus Projection", value: data?.yearly_outlook, fallback: "¥520,000" },
  ];

  return (
    <div className="project-ruled-bg p-4 flex flex-col gap-5">
      {/* ヘッダー */}
      <div className={`${theme.card} rounded-2xl px-5 py-3 flex items-center justify-between`}>
        <span className={`font-bold text-base ${theme.text}`}>[Project Name]</span>
        <span className={`text-sm ${theme.subtext}`}>⚙ 設定</span>
      </div>

      {/* Status Projection */}
      <div>
        <h2 className={`crayon-underline text-sm font-semibold mb-3 ${theme.text}`}>
          今月のStatus Projection
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {outlookCards.map((item) => (
            <div key={item.label} className={`${theme.card} rounded-2xl p-4`}>
              <p className={`text-xs mb-1 ${theme.subtext}`}>{item.label}</p>
              <p className={`text-xl font-bold ${theme.text}`}>
                {item.value != null ? formatCurrency(item.value) : item.fallback}
              </p>
            </div>
          ))}
          <div className={`${theme.card} rounded-2xl p-4 flex items-center justify-between`}>
            <div>
              <p className={`text-xs mb-1 ${theme.subtext}`}>チェック待ち</p>
              <p className={`text-xl font-bold ${theme.text}`}>
                {data ? `${data.pending_check_count}件` : "3件"}
              </p>
            </div>
            <span className={`text-lg ${theme.subtext}`}>›</span>
          </div>
        </div>
      </div>

      <div className={`masking-tape ${theme.subtext}`} />

      {/* 収支サマリー */}
      <div>
        <h2 className={`crayon-underline text-sm font-semibold mb-3 ${theme.text}`}>当月の収支サマリー</h2>
        <div className={`${theme.card} rounded-2xl p-4 flex flex-col gap-2`}>
          <div className="flex justify-between text-sm">
            <span className={theme.subtext}>Inflow合計</span>
            <span className={`font-medium ${theme.accent}`}>+¥350,000</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className={theme.subtext}>Outflow合計</span>
            <span className={`font-medium ${theme.negative}`}>-¥168,000</span>
          </div>
          <div className="border-t border-slate-600/50 pt-2 flex justify-between text-sm font-semibold">
            <span className={theme.text}>差引</span>
            <span className={theme.text}>¥182,000</span>
          </div>
        </div>
      </div>

      <div className={`masking-tape ${theme.subtext}`} />

      {/* カテゴリ別Outflow */}
      <div>
        <h2 className={`crayon-underline text-sm font-semibold mb-3 ${theme.text}`}>カテゴリ別Outflow（当月）</h2>
        <div className={`${theme.card} rounded-2xl p-4`}>
          {MOCK_CATEGORIES.map((c) => (
            <div key={c.category_id} className="flex justify-between text-sm py-1">
              <span className={theme.subtext}>■ {c.category_name}</span>
              <span className={`font-medium ${theme.text}`}>{formatCurrency(c.total_value)}</span>
            </div>
          ))}
        </div>
      </div>

      <div className={`masking-tape ${theme.subtext}`} />

      {/* ResourceEntry一覧 */}
      <div>
        <h2 className={`crayon-underline text-sm font-semibold mb-3 ${theme.text}`}>ResourceEntry一覧</h2>
        <div className={`${theme.card} rounded-xl p-3 flex flex-col gap-3`}>
          {MOCK_ENTRIES.map((e, i) => (
            <div key={i} className="flex items-center justify-between">
              <div className="flex items-center gap-2 min-w-0">
                <span className={`text-xs shrink-0 ${theme.subtext}`}>{e.date}</span>
                <span className={`text-sm truncate ${theme.text}`}>{e.name}</span>
                {e.label && (
                  <LabelBadge type={e.label}>
                    {STICKER_LABELS[e.label]}
                  </LabelBadge>
                )}
                <StatusBadge status={e.status} theme={theme} />
              </div>
              <span className={`text-sm font-medium shrink-0 ml-2 ${e.value >= 0 ? theme.accent : theme.negative}`}>
                {e.value >= 0 ? "+" : "-"}{formatCurrency(e.value)}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className={`masking-tape ${theme.subtext}`} />

      {/* カレンダー */}
      <div>
        <h2 className={`crayon-underline text-sm font-semibold mb-3 ${theme.text}`}>カレンダー付箋</h2>
        <div className={`${theme.card} rounded-xl p-3`}>
          <div className="grid grid-cols-7 gap-1 mb-1">
            {WEEKDAYS.map((d) => (
              <div key={d} className={`text-center text-xs py-1 ${theme.subtext}`}>{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {CALENDAR_DAYS.map(({ day, resource_entries }) => (
              <div key={day} className="min-h-[48px] rounded-md p-1 flex flex-col">
                <span className={`text-xs mb-0.5 ${theme.subtext}`}>{day}</span>
                {resource_entries.map((item, i) => (
                  <span
                    key={i}
                    className={`calendar-label ${item.type === "supply" ? "calendar-label-supply" : "calendar-label-allocation"}`}
                  >
                    {item.label}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* タブバー */}
      <div className={`${theme.card} rounded-2xl px-2 py-2 flex justify-around`}>
        {TAB_ITEMS.map((t) => (
          <span
            key={t}
            className={`text-xs px-3 py-1 ${t === "ホーム" ? theme.text : theme.subtext} ${t === "+" ? `text-lg font-bold ${theme.accent}` : ""}`}
          >
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}
