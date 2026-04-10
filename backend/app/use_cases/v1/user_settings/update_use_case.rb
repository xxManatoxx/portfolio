module V1
  module UserSettings
    class UpdateUseCase < AuthenticatedBaseUseCase
      def initialize(user:, form:)
        super(user: user)
        @form = form
      end

      private

      def execute
        repo = UserSettingRepository.new(user: @user)

        ApplicationRecord.transaction do
          setting = repo.find_or_initialize
          authorize setting, :update?
          setting.theme = @form.theme
          repo.persist(setting)
        end
      end
    end
  end
end
