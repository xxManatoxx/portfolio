# == Schema Information
#
# Table name: user_settings
#
#  id         :uuid             not null, primary key
#  settings   :jsonb            not null
#  created_at :datetime         not null
#  updated_at :datetime         not null
#  user_id    :uuid             not null
#
# Indexes
#
#  index_user_settings_on_user_id  (user_id) UNIQUE
#
# Foreign Keys
#
#  fk_rails_...  (user_id => users.id) ON DELETE => cascade
#
FactoryBot.define do
  factory :user_setting do
    association :user
    settings { {} }
  end
end
