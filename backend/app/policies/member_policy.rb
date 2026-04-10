class MemberPolicy < ApplicationPolicy
  def index? = viewer_or_above?
  def create? = admin?
  def update? = admin?
end
