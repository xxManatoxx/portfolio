# == Schema Information
#
# Table name: resource_entries
#
#  id                  :uuid             not null, primary key
#  cancelled_at        :datetime
#  effective_date      :date             not null
#  entry_date          :date             not null
#  estimated_value     :integer
#  memo                :text
#  name                :string           not null
#  item_type :string           not null
#  status              :string           default(NULL), not null
#  value               :integer          not null
#  created_at          :datetime         not null
#  updated_at          :datetime         not null
#  allocation_tag_id   :uuid
#  category_id         :uuid
#  member_id           :uuid
#  payment_method_id   :uuid
#  project_id          :uuid             not null
#  item_group_id   :uuid             not null
#
# Indexes
#
#  idx_on_project_id_status_effective_date_07b073afdc       (project_id,status,effective_date)
#  index_resource_entries_on_allocation_tag_id              (allocation_tag_id)
#  index_resource_entries_on_category_id                    (category_id)
#  index_resource_entries_on_member_id                      (member_id)
#  index_resource_entries_on_payment_method_id              (payment_method_id)
#  index_resource_entries_on_project_id                     (project_id)
#  index_resource_entries_on_project_id_and_effective_date  (project_id,effective_date)
#  index_resource_entries_on_item_group_id              (item_group_id)
#
# Foreign Keys
#
#  fk_rails_...  (allocation_tag_id => allocation_tags.id) ON DELETE => nullify
#  fk_rails_...  (category_id => categories.id) ON DELETE => restrict
#  fk_rails_...  (member_id => members.id) ON DELETE => nullify
#  fk_rails_...  (payment_method_id => payment_methods.id) ON DELETE => restrict
#  fk_rails_...  (project_id => projects.id) ON DELETE => cascade
#  fk_rails_...  (item_group_id => resource_groups.id) ON DELETE => cascade
#
FactoryBot.define do
  factory :resource_entry do
    association :project
    association :resource_group
    association :category
    payment_method { nil }
    member { nil }
    allocation_tag { nil }
    item_type { "allocation" }
    name { Faker::Commerce.product_name }
    value { Faker::Number.between(from: 100, to: 100_000) }
    entry_date { Date.current }
    effective_date { entry_date }
    status { "planned" }
    estimated_value { nil }
    memo { nil }
    cancelled_at { nil }
  end
end
