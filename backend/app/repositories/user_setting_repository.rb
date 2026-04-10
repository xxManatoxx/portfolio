class UserSettingRepository
  def initialize(user:)
    @user = user
  end

  def find_or_initialize
    @user.user_setting || @user.build_user_setting(settings: {})
  end

  def persist(setting)
    setting.save!
    setting
  end
end
