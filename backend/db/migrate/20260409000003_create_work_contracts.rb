class CreateWorkContracts < ActiveRecord::Migration[7.1]
  def change
    create_table :work_contracts, id: :uuid, default: -> { "gen_random_uuid()" } do |t|
      t.uuid :project_id, null: false
      t.uuid :member_id, null: false
      t.integer :hourly_wage, null: false
      t.integer :transportation_fee, null: false, default: 0
      t.string :transportation_fee_unit, null: false, default: "daily"
      t.integer :closing_day, null: false
      t.integer :settlement_day, null: false
      t.integer :settlement_offset_months, null: false, default: 1
      t.timestamps
    end

    add_index :work_contracts, :member_id, unique: true
    add_index :work_contracts, :project_id
    add_foreign_key :work_contracts, :projects, on_delete: :cascade
    add_foreign_key :work_contracts, :members, on_delete: :cascade
  end
end
