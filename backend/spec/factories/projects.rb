# == Schema Information
#
# Table name: projects
#
#  id         :uuid             not null, primary key
#  name       :string           not null
#  created_at :datetime         not null
#  updated_at :datetime         not null
#
FactoryBot.define do
  factory :project do
    name { Faker::Company.name }
  end
end
