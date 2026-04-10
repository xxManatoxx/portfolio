module V1
  module Auth
    class MeUseCase < PublicBaseUseCase
      def initialize(firebase_uid:)
        super()
        @firebase_uid = firebase_uid
      end

      private

      def execute
        repo = UserRepository.new

        user = repo.lookup(@firebase_uid)
        return V1::AuthResult.new(status: "exist", user: user) if user

        V1::AuthResult.new(status: "new_user")
      end
    end
  end
end
