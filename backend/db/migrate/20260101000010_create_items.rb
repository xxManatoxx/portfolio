class CreateItems < ActiveRecord::Migration[7.1]
  def change
    # PK: UUID v7 (gen_random_uuid() で代替)
    create_table :items, id: :uuid, default: "gen_random_uuid()", force: :cascade do |t|
      t.references :project, null: false, foreign_key: { on_delete: :cascade }, type: :uuid
      t.references :item_group, null: false, foreign_key: { on_delete: :cascade }, type: :uuid
      t.references :category, null: false, foreign_key: { on_delete: :restrict }, type: :uuid
      t.references :payment_method, null: true, foreign_key: { on_delete: :restrict }, type: :uuid
      t.references :member, null: true, foreign_key: { on_delete: :nullify }, type: :uuid
      t.references :outflow_label, null: true, foreign_key: { on_delete: :nullify }, type: :uuid
      t.string :item_type, null: false
      t.string :name, null: false
      t.integer :value, null: false
      t.date :item_date, null: false
      t.date :effective_date, null: false
      t.string :status, null: false, default: "scheduled"
      t.integer :estimated_value
      t.text :memo
      t.datetime :cancelled_at
      t.timestamps
    end

    # 複合インデックス（t.references が単一カラムインデックスを自動追加するため複合のみ追加）
    add_index :items, [:project_id, :effective_date]
    add_index :items, [:project_id, :status, :effective_date]
  end
end
