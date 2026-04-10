class CreateMembers < ActiveRecord::Migration[7.1]
  def change
    # PK: UUID v7 (gen_random_uuid() で代替)
    create_table :members, id: :uuid, default: "gen_random_uuid()", force: :cascade do |t|
      t.references :project, null: false, foreign_key: { on_delete: :cascade }, type: :uuid
      t.string :name, null: false
      t.references :user, null: true, foreign_key: { on_delete: :nullify }, type: :uuid
      t.timestamps
    end
  end
end
