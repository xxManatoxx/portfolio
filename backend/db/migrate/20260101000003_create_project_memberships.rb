class CreateProjectMemberships < ActiveRecord::Migration[7.1]
  def change
    # PK: UUID v7 (gen_random_uuid() で代替)
    create_table :project_memberships, id: :uuid, default: "gen_random_uuid()", force: :cascade do |t|
      t.references :user, null: false, foreign_key: { on_delete: :cascade }, type: :uuid
      t.references :project, null: false, foreign_key: { on_delete: :cascade }, type: :uuid
      t.string :role, null: false, default: "admin"
      t.timestamps
    end

    add_index :project_memberships, [:user_id, :project_id], unique: true
  end
end
