"use client";

import { useTheme } from "@/hooks/useTheme";

import { LabelBadge } from "./LabelBadge";
import { StatusBadge } from "./StatusBadge";

export function DesignElementsCatalog() {
  const { theme } = useTheme();

  return (
    <div className="project-ruled-bg p-6 flex flex-col gap-5">
      <h2 className={`crayon-underline text-base font-bold ${theme.text}`}>
        デザイン要素カタログ
      </h2>

      {/* クレヨン下線 */}
      <div>
        <p className={`text-xs mb-2 ${theme.subtext}`}>クレヨン下線</p>
        <div className="flex flex-col gap-3">
          <p className={`crayon-underline text-lg font-bold ${theme.text}`}>太線（ページタイトル）</p>
          <p className={`crayon-underline text-base font-semibold ${theme.text}`}>太線（セクション）</p>
          <p className={`crayon-underline-sm text-sm font-medium ${theme.subtext}`}>細線（サブセクション）</p>
        </div>
      </div>

      {/* 付箋ラベル */}
      <div>
        <p className={`text-xs mb-2 ${theme.subtext}`}>ResourceEntryLabel</p>
        <div className="flex gap-3 flex-wrap">
          <LabelBadge type="organization">Organization Group</LabelBadge>
          <LabelBadge type="child">子供</LabelBadge>
          <LabelBadge type="personal">個人</LabelBadge>
        </div>
      </div>

      {/* ステータス */}
      <div>
        <p className={`text-xs mb-2 ${theme.subtext}`}>ステータス</p>
        <div className="flex gap-3 flex-wrap">
          <StatusBadge status="planned" theme={theme} />
          <StatusBadge status="committed" theme={theme} />
        </div>
      </div>

      {/* マスキングテープ */}
      <div>
        <p className={`text-xs mb-2 ${theme.subtext}`}>マスキングテープ風セパレーター</p>
        <div className={`masking-tape ${theme.subtext}`} />
      </div>

      <p className={`text-xs ${theme.subtext}`}>
        ※ 全ての装飾色はテーマカラーの切り替えに自動追従します
      </p>
    </div>
  );
}
