class ResourceGroupPolicy < ApplicationPolicy
  def show? = viewer_or_above?
  def create? = editor_or_above?
  def update? = editor_or_above?
  def destroy? = admin?
end
