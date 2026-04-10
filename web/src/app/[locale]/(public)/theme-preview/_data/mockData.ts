export type LabelType = "organization" | "child" | "personal";
export type ItemStatus = "planned" | "committed";

export type MockCategory = {
  category_id: number;
  category_name: string;
  total_value: number;
};

export type MockResourceEntry = {
  date: string;
  name: string;
  label: LabelType | null;
  status: ItemStatus;
  value: number;
};

export type MockPCResourceEntry = MockResourceEntry & {
  cat: string;
  pay: string;
};

export type CalendarResourceEntry = {
  label: string;
  labelFull: string;
  type: "supply" | "allocation";
};

export type CalendarDay = {
  day: number;
  resource_entries: CalendarResourceEntry[];
};

export const MOCK_CATEGORIES: MockCategory[] = [
  { category_id: 1, category_name: "住居", total_value: 80000 },
  { category_id: 2, category_name: "Consumable Resource Cost", total_value: 45000 },
  { category_id: 3, category_name: "通信", total_value: 12000 },
  { category_id: 4, category_name: "日用品", total_value: 31000 },
];

export const MOCK_ENTRIES: MockResourceEntry[] = [
  { date: "4/3", name: "Operational Fixed Cost", label: "organization", status: "planned", value: -80000 },
  { date: "4/1", name: "食料品", label: "personal", status: "committed", value: -5000 },
  { date: "4/5", name: "日用品", label: "child", status: "planned", value: -3000 },
  { date: "4/10", name: "Main Performance Revenue", label: null, status: "committed", value: 350000 },
  { date: "4/14", name: "通信費", label: "organization", status: "planned", value: -12000 },
];

export const MOCK_PC_ENTRIES: MockPCResourceEntry[] = [
  { date: "4/3", name: "Operational Fixed Cost", cat: "住居", pay: "Direct Transfer", label: "organization", status: "planned", value: -80000 },
  { date: "4/1", name: "食料品", cat: "Consumable Resource Cost", pay: "Institutional CardA", label: "personal", status: "committed", value: -5000 },
  { date: "4/5", name: "日用品", cat: "日用品", pay: "電子マネー", label: "child", status: "planned", value: -3000 },
  { date: "4/10", name: "Main Performance Revenue", cat: "Main Performance Revenue", pay: "Direct Transfer", label: null, status: "committed", value: 350000 },
  { date: "4/14", name: "通信費", cat: "通信", pay: "口座引落", label: "organization", status: "planned", value: -12000 },
];

export const CALENDAR_DAYS: CalendarDay[] = [
  { day: 1, resource_entries: [{ label: "-5k", labelFull: "食料品 -5,000", type: "allocation" }] },
  { day: 2, resource_entries: [] },
  { day: 3, resource_entries: [{ label: "-80k", labelFull: "Operational Fixed Cost -80,000", type: "allocation" }] },
  { day: 4, resource_entries: [] },
  { day: 5, resource_entries: [{ label: "-3k", labelFull: "日用品 -3,000", type: "allocation" }] },
  { day: 6, resource_entries: [] },
  { day: 7, resource_entries: [] },
  { day: 8, resource_entries: [] },
  { day: 9, resource_entries: [] },
  {
    day: 10,
    resource_entries: [
      { label: "+350k", labelFull: "Main Performance Revenue +350,000", type: "supply" },
      { label: "-12k", labelFull: "通信費 -12,000", type: "allocation" },
    ],
  },
  { day: 11, resource_entries: [] },
  { day: 12, resource_entries: [{ label: "-2k", labelFull: "雑費 -2,000", type: "allocation" }] },
  { day: 13, resource_entries: [] },
  { day: 14, resource_entries: [{ label: "-8k", labelFull: "交際費 -8,000", type: "allocation" }] },
];

export function formatCurrency(value: number): string {
  return `¥${Math.abs(value).toLocaleString("ja-JP")}`;
}
