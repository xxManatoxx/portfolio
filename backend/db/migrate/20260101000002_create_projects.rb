class CreateProjects < ActiveRecord::Migration[7.1]
  def change
    # PK: UUID v7 (gen_random_uuid() で代替)
    create_table :projects, id: :uuid, default: "gen_random_uuid()", force: :cascade do |t|
      t.string :name, null: false
      t.timestamps
    end
  end
end
