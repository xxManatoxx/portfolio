# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[7.1].define(version: 2026_04_10_000002) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "pgcrypto"
  enable_extension "plpgsql"

  create_table "activity_logs", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "project_id", null: false
    t.string "actor_name", null: false
    t.string "action", null: false
    t.string "target_type", null: false
    t.uuid "target_id", null: false
    t.text "summary"
    t.datetime "created_at", default: -> { "CURRENT_TIMESTAMP" }, null: false
    t.index ["project_id", "created_at"], name: "index_activity_logs_on_project_id_and_created_at"
    t.index ["project_id"], name: "index_activity_logs_on_project_id"
    t.index ["target_type", "target_id"], name: "index_activity_logs_on_target_type_and_target_id"
  end

  create_table "allocation_tags", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "project_id", null: false
    t.string "name", null: false
    t.string "color"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["project_id"], name: "index_allocation_tags_on_project_id"
  end

  create_table "categories", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "project_id", null: false
    t.string "name", null: false
    t.string "icon"
    t.string "item_type", null: false
    t.datetime "archived_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["project_id"], name: "index_categories_on_project_id"
  end

  create_table "institutional_billing", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "payment_method_id", null: false
    t.integer "closing_day", null: false
    t.integer "settlement_day", null: false
    t.integer "settlement_offset_months", default: 1, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["payment_method_id"], name: "index_institutional_billing_on_payment_method_id", unique: true
  end

  create_table "members", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "project_id", null: false
    t.string "name", null: false
    t.uuid "user_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "role", default: "admin", null: false
    t.index ["project_id"], name: "index_members_on_project_id"
    t.index ["user_id"], name: "index_members_on_user_id"
  end

  create_table "payment_methods", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "project_id", null: false
    t.string "name", null: false
    t.string "method_type", null: false
    t.datetime "archived_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["project_id"], name: "index_payment_methods_on_project_id"
  end

  create_table "project_memberships", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "user_id", null: false
    t.uuid "project_id", null: false
    t.string "role", default: "admin", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["project_id"], name: "index_project_memberships_on_project_id"
    t.index ["user_id", "project_id"], name: "index_project_memberships_on_user_id_and_project_id", unique: true
    t.index ["user_id"], name: "index_project_memberships_on_user_id"
  end

  create_table "projects", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "name", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
  end

  create_table "resource_entries", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "project_id", null: false
    t.uuid "item_group_id", null: false
    t.uuid "category_id"
    t.uuid "payment_method_id"
    t.uuid "member_id"
    t.uuid "allocation_tag_id"
    t.string "item_type", null: false
    t.string "name", null: false
    t.integer "value", null: false
    t.date "entry_date", null: false
    t.date "effective_date", null: false
    t.string "status", default: "scheduled", null: false
    t.integer "estimated_value"
    t.text "memo"
    t.datetime "cancelled_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["allocation_tag_id"], name: "index_resource_entries_on_allocation_tag_id"
    t.index ["category_id"], name: "index_resource_entries_on_category_id"
    t.index ["item_group_id"], name: "index_resource_entries_on_item_group_id"
    t.index ["member_id"], name: "index_resource_entries_on_member_id"
    t.index ["payment_method_id"], name: "index_resource_entries_on_payment_method_id"
    t.index ["project_id", "effective_date"], name: "index_resource_entries_on_project_id_and_effective_date"
    t.index ["project_id", "status", "effective_date"], name: "idx_on_project_id_status_effective_date_07b073afdc"
    t.index ["project_id"], name: "index_resource_entries_on_project_id"
  end

  create_table "resource_groups", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "project_id", null: false
    t.string "name", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["project_id"], name: "index_resource_groups_on_project_id"
  end

  create_table "service_agreements", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "project_id", null: false
    t.uuid "member_id", null: false
    t.integer "base_unit_rate", null: false
    t.integer "fixed_overhead_allowance", default: 0, null: false
    t.string "overhead_allowance_unit", default: "daily", null: false
    t.integer "closing_day", null: false
    t.integer "settlement_day", null: false
    t.integer "settlement_offset_months", default: 1, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["member_id"], name: "index_service_agreements_on_member_id", unique: true
    t.index ["project_id"], name: "index_service_agreements_on_project_id"
  end

  create_table "user_settings", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "user_id", null: false
    t.jsonb "settings", default: {}, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["user_id"], name: "index_user_settings_on_user_id", unique: true
  end

  create_table "users", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "firebase_uid", null: false
    t.string "email", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["firebase_uid"], name: "index_users_on_firebase_uid", unique: true
  end

  add_foreign_key "activity_logs", "projects"
  add_foreign_key "allocation_tags", "projects", on_delete: :cascade
  add_foreign_key "categories", "projects", on_delete: :cascade
  add_foreign_key "institutional_billing", "payment_methods", on_delete: :cascade
  add_foreign_key "members", "projects", on_delete: :cascade
  add_foreign_key "members", "users", on_delete: :nullify
  add_foreign_key "payment_methods", "projects", on_delete: :cascade
  add_foreign_key "project_memberships", "projects", on_delete: :cascade
  add_foreign_key "project_memberships", "users", on_delete: :cascade
  add_foreign_key "resource_entries", "allocation_tags", on_delete: :nullify
  add_foreign_key "resource_entries", "categories", on_delete: :restrict
  add_foreign_key "resource_entries", "members", on_delete: :nullify
  add_foreign_key "resource_entries", "payment_methods", on_delete: :restrict
  add_foreign_key "resource_entries", "projects", on_delete: :cascade
  add_foreign_key "resource_entries", "resource_groups", column: "item_group_id", on_delete: :cascade
  add_foreign_key "resource_groups", "projects", on_delete: :cascade
  add_foreign_key "service_agreements", "members", on_delete: :cascade
  add_foreign_key "service_agreements", "projects", on_delete: :cascade
  add_foreign_key "user_settings", "users", on_delete: :cascade
end
