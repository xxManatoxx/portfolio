/**
 * Enum ラベル定義（SSoT）
 *
 * FE/BE 共通で使用する enum の日本語ラベルを一元管理する。
 * make api-gen 時に JSON を生成し、FE 用 TS・BE 用 JSON として配布される。
 *
 * key: openapi.json の components/schemas 名（PascalCase）
 * value: { enumValue: "日本語ラベル" }
 */
export const enumLabels: Record<string, Record<string, string>> = {
  ItemType: {
    supply: "供給",
    allocation: "配分",
  },
  ItemStatus: {
    planned: "計画",
    committed: "確定",
  },
  MemberRole: {
    admin: "管理者",
    editor: "編集者",
    viewer: "閲覧者",
  },
  MethodType: {
    institutional_billing: "法人決済",
    digital_asset: "デジタルアセット",
    cash: "小口現金",
    direct_disbursement: "銀行振込",
    distributed_settlement: "長期債務",
    other: "その他",
  },
  ShiftStatus: {
    authorized: "承認済み",
    voided: "無効",
  },
  CancellationReason: {
    incident: "事由発生",
    operational_adjustment: "運用調整",
    resource_constraint: "リソース制約",
    other: "その他",
  },
  ActivityLogAction: {
    create: "作成",
    update: "更新",
    delete: "削除",
    cancel: "キャンセル",
  },
  DigitalAssetTransactionType: {
    provision: "供給",
    utilization: "利用",
  },
  OperationalOverheadUnit: {
    daily: "日額",
    monthly: "月額",
  },
  ItemSort: {
    effective_date_desc: "計上日 新しい順",
    effective_date_asc: "計上日 古い順",
    value_desc: "金額 高い順",
    value_asc: "金額 低い順",
  },
  Theme: {
    starfield: "Starfield",
    aurora: "Aurora",
    sakura: "Bloom",
    ocean: "Ocean",
    forest: "Forest",
    sunset: "Sunset",
    lavender: "Lavender",
    monochrome: "Monochrome",
    citrus: "Citrus",
    mint: "Mint",
    ember: "Ember",
    arctic: "Arctic",
  },
};
