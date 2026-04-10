# 共通カレンダーコンポーネント

## 概要

カレンダーグリッドの構造・月ナビゲーション・曜日/祝日の色分けを共通化したUIコンポーネント。
セル内のコンテンツと操作だけを利用側が差し替える。

## 装飾

日付セル内のItemValueサマリーは **付箋デザイン** で表示する。
→ [Project Dashboardデザインシステム - カレンダー日付Activity Item](./project-design.md#4-カレンダー日付Activity Item-付箋デザイン)

## 利用画面

| 画面 | renderDay の内容 | インタラクション |
|---|---|---|
| カレンダー画面（calendar） | ItemValueサマリー（Inflow/Outflow） | タップでItem詳細へ遷移 |
| シフト一括登録（shift-bulk-new） | 選択チェック状態 | タップで選択トグル |

## Props 定義

| Prop | 型 | 必須 | 説明 |
|---|---|---|---|
| `month` | `string` | Yes | 表示月。`yyyy-MM` 形式 |
| `minMonth` | `string` | No | ナビゲーション下限月。未指定は制限なし |
| `maxMonth` | `string` | No | ナビゲーション上限月。未指定は制限なし |
| `onMonthChange` | `(month: string) => void` | No | 月変更時のコールバック |
| `renderDay` | `(date: Date) => ReactNode` | Yes | 各日付セルの内容をレンダリングする関数 |
| `onDayClick` | `(date: Date) => void` | No | 日付セルクリック時のコールバック |
| `holidays` | `Date[]` | No | 祝日の日付一覧。指定した日は日曜と同じ赤系で表示 |

## カレンダー配色（ダークテーマ共通）

土曜・日曜・祝日の色分けはコンポーネント内で自動適用する。
`renderDay` の返すコンテンツは日付セルの内側にレンダリングされる。

| 種別 | 背景色 | 文字色 | Tailwind class | HEX |
|---|---|---|---|---|
| アプリ背景 | ![#111827](https://placehold.co/16x16/111827/111827) | - | `bg-gray-900` | `#111827` |
| 平日（通常） | ![#1f2937](https://placehold.co/16x16/1f2937/1f2937) | ![#f3f4f6](https://placehold.co/16x16/f3f4f6/f3f4f6) | `bg-gray-800 text-gray-100` | bg: `#1f2937` / text: `#f3f4f6` |
| 土曜 | ![#1e3a5f](https://placehold.co/16x16/1e3a5f/1e3a5f) | ![#bfdbfe](https://placehold.co/16x16/bfdbfe/bfdbfe) | `bg-blue-900 text-blue-200` | bg: `#1e3a5f` / text: `#bfdbfe` |
| 日曜・祝日 | ![#7f1d1d](https://placehold.co/16x16/7f1d1d/7f1d1d) | ![#fecaca](https://placehold.co/16x16/fecaca/fecaca) | `bg-red-900 text-red-200` | bg: `#7f1d1d` / text: `#fecaca` |

## 配色ルール

- 土曜・日曜・祝日の背景色はコンポーネントが自動付与する
- `holidays` prop に渡した日付は日曜と同じ赤系で表示
- セル内コンテンツの文字色は `renderDay` 側で自由に上書き可能

## 使用イメージ（擬似コード）

```tsx
// カレンダー画面
<Calendar
  month="2026-04"
  onMonthChange={setMonth}
  holidays={holidays}
  renderDay={(date) => <TransactionSummaryCell date={date} />}
  onDayClick={(date) => router.push(`/transactions/new?date=${date}`)}
/>

// シフト一括登録（モーダル内）
<Calendar
  month={currentMonth}
  minMonth={startMonth}
  maxMonth={endMonth}
  onMonthChange={setCurrentMonth}
  holidays={holidays}
  renderDay={(date) => <ShiftSelectCell date={date} selected={selectedDates.has(date)} />}
  onDayClick={(date) => toggleDate(date)}
/>
```

## 祝日データの取得方針

祝日の色分けに必要な祝日データは `@holiday-jp/holiday_jp` パッケージで取得する。
外部APIへの依存を避け、年次メンテナンスはパッケージ更新で対応する。

```ts
import Holidays from "@holiday-jp/holiday_jp";

const isHoliday = (date: Date): boolean =>
  Holidays.isHoliday(date);
```
