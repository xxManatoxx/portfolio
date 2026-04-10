# == Schema Information
#
# Table name: users
#
#  id           :uuid             not null, primary key
#  email        :string           not null
#  firebase_uid :string           not null
#  created_at   :datetime         not null
#  updated_at   :datetime         not null
#
# Indexes
#
#  index_users_on_firebase_uid  (firebase_uid) UNIQUE
#
FactoryBot.define do
  factory :user do
    firebase_uid { SecureRandom.hex(28) }
    email { Faker::Internet.email }
  end
end
