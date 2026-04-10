class CreateActivityLogs < ActiveRecord::Migration[7.1]
  def change
    create_table :activity_logs, id: :uuid do |t|
      t.references :project, null: false, foreign_key: true, type: :uuid
      t.string :actor_name, null: false
      t.string :action, null: false
      t.string :target_type, null: false
      t.uuid :target_id, null: false
      t.text :summary

      t.datetime :created_at, null: false, default: -> { "CURRENT_TIMESTAMP" }
    end

    add_index :activity_logs, %i[project_id created_at]
    add_index :activity_logs, %i[target_type target_id]
  end
end
