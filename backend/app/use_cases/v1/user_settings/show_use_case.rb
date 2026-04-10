module V1
  module UserSettings
    class ShowUseCase < AuthenticatedBaseUseCase
      private

      def execute
        repo = UserSettingRepository.new(user: @user)
        setting = repo.find_or_initialize
        authorize setting, :show?
        setting
      end
    end
  end
end
