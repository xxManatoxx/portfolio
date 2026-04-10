# E2E テスト用シードデータ
# 使い方: docker compose exec web rails runner db/seeds/e2e.rb
#
# Firebase Auth Emulator で作成済みのユーザーの firebase_uid を
# 環境変数 E2E_FIREBASE_UID で受け取る。

firebase_uid = ENV.fetch("E2E_FIREBASE_UID")
email = ENV.fetch("E2E_USER_EMAIL", "test@example.com")

# --- User ---
user = User.find_or_create_by!(firebase_uid: firebase_uid) do |u|
  u.email = email
end

# --- Project ---
project = Project.find_or_create_by!(name: "テストProject Dashboard")

# --- Membership ---
ProjectMembership.find_or_create_by!(user: user, project: project) do |m|
  m.role = "admin"
end

# --- テナントスコープ設定 ---
ActsAsTenant.current_tenant = project

# --- Categories ---
[
  { name: "Consumables Outflow", item_type: "outflow" },
  { name: "交通費", item_type: "outflow" },
  { name: "日用品", item_type: "outflow" },
  { name: "Main Revenue", item_type: "inflow" }
].each do |attrs|
  Category.find_or_create_by!(name: attrs[:name], item_type: attrs[:item_type])
end

# --- Member ---
Member.find_or_create_by!(user: user, project: project) do |m|
  m.name = "テストユーザー"
end

# --- 結果出力（Playwright から stdout 経由で読み取る） ---
$stdout.puts JSON.generate({
                             user_id: user.id,
                             project_id: project.id,
                             email: user.email,
                             firebase_uid: user.firebase_uid
                           })
