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
class User < ApplicationRecord
  has_many :project_memberships, dependent: :destroy
  has_many :projects, through: :project_memberships
  has_one :user_setting, dependent: :destroy

  validates :firebase_uid, presence: true, uniqueness: true
  validates :email, presence: true
end
