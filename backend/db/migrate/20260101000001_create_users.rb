class CreateUsers < ActiveRecord::Migration[7.1]
  def change
    # PK: UUID v7 (gen_random_uuid() で代替)
    create_table :users, id: :uuid, default: "gen_random_uuid()", force: :cascade do |t|
      t.string :firebase_uid, null: false
      t.string :email, null: false
      t.timestamps
    end

    add_index :users, :firebase_uid, unique: true
  end
end
