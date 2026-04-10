# == Schema Information
#
# Table name: payment_methods
#
#  id          :uuid             not null, primary key
#  archived_at :datetime
#  method_type :string           not null
#  name        :string           not null
#  created_at  :datetime         not null
#  updated_at  :datetime         not null
#  project_id  :uuid             not null
#
# Indexes
#
#  index_payment_methods_on_project_id  (project_id)
#
# Foreign Keys
#
#  fk_rails_...  (project_id => projects.id) ON DELETE => cascade
#
FactoryBot.define do
  factory :payment_method do
    association :project
    name { Faker::Finance.credit_card }
    method_type { "petty_cash" }
    archived_at { nil }
  end
end
