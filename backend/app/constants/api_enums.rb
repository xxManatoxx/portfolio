# frozen_string_literal: true

# enums.json（make api-gen で生成）を読み込み、定数として公開するモジュール。
#
# 参照例:
#   ApiEnums::MEMBER_ROLE          #=> %w[admin editor viewer]
#   ApiEnums::MEMBER_ROLE_LABELS   #=> { "admin" => "管理者", ... }
#   ApiEnums::MEMBER_ROLE_ENUM     #=> { admin: "admin", editor: "editor", ... }
#
# Regenerate: make api-gen
module ApiEnums
  JSON_PATH = Rails.root.join("app/constants/enums.json").freeze

  raw = JSON.parse(File.read(JSON_PATH))

  raw.each do |name, resource_entry|
    const_name = name.gsub(/([a-z])([A-Z])/, '\1_\2').upcase
    values = resource_entry["values"].freeze
    labels = resource_entry["labels"].freeze
    enum_hash = values.to_h { |v| [v.to_sym, v] }.freeze # rubocop:disable Rails/IndexBy -- symbol keys required for Rails enum

    const_set(const_name, values)
    const_set("#{const_name}_LABELS", labels)
    const_set("#{const_name}_ENUM", enum_hash)
  end
end
