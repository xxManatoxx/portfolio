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
class UserSetting < ApplicationRecord
  belongs_to :user

  validates :user_id, uniqueness: true

  DEFAULT_THEME = "starfield".freeze

  def theme
    settings&.dig("theme") || DEFAULT_THEME
  end

  def theme=(value)
    self.settings = (settings || {}).merge("theme" => value)
  end
end
