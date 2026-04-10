class CreateUserSettings < ActiveRecord::Migration[7.1]
  def change
    create_table :user_settings, id: :uuid, default: -> { "gen_random_uuid()" } do |t|
      t.uuid :user_id, null: false
      t.jsonb :settings, null: false, default: {}
      t.timestamps
    end

    add_index :user_settings, :user_id, unique: true
    add_foreign_key :user_settings, :users, on_delete: :cascade
  end
end
