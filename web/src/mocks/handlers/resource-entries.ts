import type { ItemGroupResponse, ItemListResponse } from "@portfolio/api-contract";
import { http, HttpResponse } from "msw";

const mockItems: ItemListResponse = {
  items: [
    {
      id: "01961f5e-0001-7000-0000-000000000001",
      name: "Main Performance Revenue",
      item_type: "supply",
      value: 350000,
      entry_date: "2026-04-10",
      effective_date: "2026-04-10",
      status: "planned",
      cancelled_at: null,
      category: { id: "cat-001", name: "Main Performance Revenue", icon: "💰" },
      payment_method: { id: "pm-001", name: "Direct Transfer", method_type: "direct_disbursement" },
      allocation_tag: null,
      member: null,
      item_group_id: "grp-001",
    },
    {
      id: "01961f5e-0001-7000-0000-000000000002",
      name: "Operational Fixed Cost",
      item_type: "allocation",
      value: 80000,
      entry_date: "2026-04-03",
      effective_date: "2026-04-03",
      status: "planned",
      cancelled_at: null,
      category: { id: "cat-002", name: "住居", icon: "🏠" },
      payment_method: { id: "pm-001", name: "Direct Transfer", method_type: "direct_disbursement" },
      allocation_tag: null,
      member: null,
      item_group_id: "grp-002",
    },
    {
      id: "01961f5e-0001-7000-0000-000000000003",
      name: "ソフトウェアライセンス",
      item_type: "allocation",
      value: 5000,
      entry_date: "2026-04-01",
      effective_date: "2026-04-01",
      status: "committed",
      cancelled_at: null,
      category: { id: "cat-003", name: "Consumable Resource Cost", icon: "🍽" },
      payment_method: { id: "pm-002", name: "楽天カード", method_type: "credit_card" },
      allocation_tag: null,
      member: null,
      item_group_id: "grp-003",
    },
    {
      id: "01961f5e-0001-7000-0000-000000000004",
      name: "日用品",
      item_type: "allocation",
      value: 3000,
      entry_date: "2026-04-05",
      effective_date: "2026-04-05",
      status: "planned",
      cancelled_at: "2026-04-06T10:00:00Z",
      category: { id: "cat-004", name: "日用品", icon: "🧴" },
      payment_method: { id: "pm-003", name: "PayPay", method_type: "e_money" },
      allocation_tag: null,
      member: null,
      item_group_id: "grp-004",
    },
    {
      id: "01961f5e-0001-7000-0000-000000000005",
      name: "通信費",
      item_type: "allocation",
      value: 12000,
      entry_date: "2026-04-14",
      effective_date: "2026-04-14",
      status: "planned",
      cancelled_at: null,
      category: { id: "cat-005", name: "通信", icon: "📱" },
      payment_method: { id: "pm-002", name: "楽天カード", method_type: "credit_card" },
      allocation_tag: null,
      member: null,
      item_group_id: "grp-005",
    },
  ],
  meta: {
    current_page: 1,
    per_page: 20,
    total_count: 5,
    total_pages: 1,
  },
};

const mockItemGroupResponse: ItemGroupResponse = {
  id: "grp-001",
  name: "食料品",
  created_at: "2026-04-01T10:00:00Z",
  updated_at: "2026-04-01T10:00:00Z",
  items: [
    {
      id: "01961f5e-0001-7000-0000-000000000001",
      name: "食料品",
      item_type: "allocation",
      value: 5000,
      entry_date: "2026-04-01",
      effective_date: "2026-04-01",
      status: "planned",
      cancelled_at: null,
      estimated_value: null,
      memo: null,
      category: { id: "cat-003", name: "Consumable Resource Cost", icon: "🍽" },
      payment_method: { id: "pm-002", name: "楽天カード", method_type: "credit_card" },
      allocation_tag: null,
      member: null,
      item_group_id: "grp-001",
      created_at: "2026-04-01T10:00:00Z",
      updated_at: "2026-04-01T10:00:00Z",
    },
  ],
};

export const resource_entriesHandlers = [
  http.get("*/api/v1/items", () => {
    return HttpResponse.json(mockItems);
  }),

  http.post("*/api/v1/item_groups", () => {
    return HttpResponse.json(mockItemGroupResponse, { status: 201 });
  }),

  http.patch("*/api/v1/item_groups/:id", () => {
    return HttpResponse.json(mockItemGroupResponse);
  }),

  http.delete("*/api/v1/item_groups/:id", () => {
    return new HttpResponse(null, { status: 204 });
  }),
];
