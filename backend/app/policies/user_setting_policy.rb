class UserSettingPolicy
  attr_reader :user, :record

  def initialize(user, record)
    @user = user
    @record = record
  end

  def show?
    owner_or_new_record?
  end

  def update?
    owner_or_new_record?
  end

  private

  def owner_or_new_record?
    record.new_record? || record.user_id == user.id
  end
end
