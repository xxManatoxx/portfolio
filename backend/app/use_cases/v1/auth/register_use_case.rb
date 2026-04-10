module V1
  module Auth
    class RegisterUseCase < PublicBaseUseCase
      def initialize(firebase_uid:, email:)
        super()
        @firebase_uid = firebase_uid
        @email = email
      end

      private

      def execute
        repo = UserRepository.new

        existing = repo.lookup(@firebase_uid)
        return V1::AuthResult.new(status: "exist", user: existing) if existing

        ApplicationRecord.transaction do
          user = repo.build(firebase_uid: @firebase_uid, email: @email)
          repo.persist(user)
          UserSettingRepository.new(user: user).persist(user.build_user_setting(settings: {}))
          V1::AuthResult.new(status: "created", user: user)
        end
      rescue ActiveRecord::RecordNotUnique
        # 同時リクエストで先に登録された場合、既存ユーザーを返す
        existing = repo.lookup(@firebase_uid)
        V1::AuthResult.new(status: "exist", user: existing)
      end
    end
  end
end
