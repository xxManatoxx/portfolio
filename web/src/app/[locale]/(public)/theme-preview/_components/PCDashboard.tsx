"use client";

import { useTheme } from "@/hooks/useTheme";

import {
  CALENDAR_DAYS,
  formatCurrency,
  MOCK_CATEGORIES,
  MOCK_PC_ENTRIES,
} from "../_data/mockData";
import { LabelBadge } from "./LabelBadge";
import { StatusBadge } from "./StatusBadge";

const STICKER_LABELS = {
  organization: "Organization Group",
  child: "子供",
  personal: "個人",
} as const;

const SIDEBAR_ITEMS = [
  { label: "ホーム", isActive: true },
  { label: "カレンダー", isActive: false },
  { label: "ResourceEntry", isActive: false },
  { label: "シフト", isActive: false },
  { label: "設定", isActive: false },
] as const;

const OUTLOOK_CARDS = [
  { label: "今月のStatus Projection", value: "¥182,000" },
  { label: "来月のStatus Projection", value: "¥145,000" },
  { label: "年間のStatus Projection", value: "¥520,000" },
  { label: "チェック待ち", value: "3件" },
] as const;

const TABLE_HEADERS = ["Effective Date", "ResourceEntry Name", "カテゴリ", "Payment Method", "Label", "状態", "Value"] as const;

const WEEKDAYS = ["月", "火", "水", "木", "金", "土", "日"] as const;

export function PCDashboard() {
  const { theme } = useTheme();

  return (
    <div className="project-ruled-bg flex min-h-[700px]">
      {/* サイドバー */}
      <nav className={`${theme.card} w-48 shrink-0 p-4 flex flex-col gap-1 border-r border-slate-600/30 rounded-none`}>
        <span className={`font-bold text-sm mb-4 ${theme.text}`}>[Project Name]</span>
        {SIDEBAR_ITEMS.map((item) => (
          <div
            key={item.label}
            className={`text-sm px-3 py-2 rounded-lg ${
              item.isActive ? `${theme.text} bg-white/10` : theme.subtext
            }`}
          >
            {item.label}
          </div>
        ))}
        <div className="mt-auto">
          <div className={`text-sm px-3 py-2 rounded-lg text-center ${theme.accent} bg-white/5`}>
            + 登録
          </div>
        </div>
      </nav>

      {/* メインコンテンツ */}
      <main className="flex-1 p-6 flex flex-col gap-5 overflow-auto">
        {/* Status Projectionカード横並び */}
        <div>
          <h2 className={`crayon-underline text-sm font-semibold mb-3 ${theme.text}`}>ホーム</h2>
          <div className="grid grid-cols-4 gap-3">
            {OUTLOOK_CARDS.map((item) => (
              <div key={item.label} className={`${theme.card} rounded-2xl p-4`}>
                <p className={`text-xs mb-1 ${theme.subtext}`}>{item.label}</p>
                <p className={`text-lg font-bold ${theme.text}`}>{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className={`masking-tape ${theme.subtext}`} />

        {/* 収支サマリー + カテゴリ 2カラム */}
        <div className="grid grid-cols-2 gap-4">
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
        </div>

        <div className={`masking-tape ${theme.subtext}`} />

        {/* ResourceEntry一覧（テーブル形式） */}
        <div>
          <h2 className={`crayon-underline text-sm font-semibold mb-3 ${theme.text}`}>ResourceEntry一覧</h2>
          <div className={`${theme.card} rounded-xl overflow-hidden`}>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-600/30">
                  {TABLE_HEADERS.map((h) => (
                    <th key={h} className={`text-left px-4 py-2 font-medium ${theme.subtext}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {MOCK_PC_ENTRIES.map((e, i) => (
                  <tr key={i} className="border-b border-slate-600/20">
                    <td className={`px-4 py-2 ${theme.subtext}`}>{e.date}</td>
                    <td className={`px-4 py-2 ${theme.text}`}>{e.name}</td>
                    <td className={`px-4 py-2 ${theme.subtext}`}>{e.cat}</td>
                    <td className={`px-4 py-2 ${theme.subtext}`}>{e.pay}</td>
                    <td className="px-4 py-2">
                      {e.label ? (
                        <LabelBadge type={e.label}>
                          {STICKER_LABELS[e.label]}
                        </LabelBadge>
                      ) : (
                        <span className={theme.subtext}>—</span>
                      )}
                    </td>
                    <td className="px-4 py-2">
                      <StatusBadge status={e.status} theme={theme} />
                    </td>
                    <td className={`px-4 py-2 text-right font-medium ${e.value >= 0 ? theme.accent : theme.negative}`}>
                      {e.value >= 0 ? "+" : "-"}{formatCurrency(e.value)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className={`masking-tape ${theme.subtext}`} />

        {/* カレンダー（PC版: フルテキスト） */}
        <div>
          <h2 className={`crayon-underline text-sm font-semibold mb-3 ${theme.text}`}>カレンダー付箋</h2>
          <div className={`${theme.card} rounded-xl p-4`}>
            <div className="grid grid-cols-7 gap-2 mb-2">
              {WEEKDAYS.map((d) => (
                <div key={d} className={`text-center text-xs font-medium py-1 ${theme.subtext}`}>{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-2">
              {CALENDAR_DAYS.map(({ day, resource_entries }) => (
                <div key={day} className="min-h-[68px] rounded-md p-1.5 flex flex-col">
                  <span className={`text-xs mb-1 ${theme.subtext}`}>{day}</span>
                  {resource_entries.map((item, i) => (
                    <span
                      key={i}
                      className={`calendar-label ${item.type === "supply" ? "calendar-label-supply" : "calendar-label-allocation"}`}
                    >
                      {item.labelFull}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
