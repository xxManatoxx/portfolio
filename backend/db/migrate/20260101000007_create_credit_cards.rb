class CreateCreditCards < ActiveRecord::Migration[7.1]
  def change
    # PK: UUID v7 (gen_random_uuid() で代替)
    create_table :credit_cards, id: :uuid, default: "gen_random_uuid()", force: :cascade do |t|
      t.references :payment_method, null: false, foreign_key: { on_delete: :cascade }, type: :uuid,
                   index: { unique: true }
      t.integer :closing_day, null: false
      t.integer :settlement_day, null: false
      t.integer :settlement_offset_months, null: false, default: 1
      t.timestamps
    end
  end
end
