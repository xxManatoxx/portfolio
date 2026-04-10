module V1
  class AuthResult
    attr_reader :status, :user

    def initialize(status:, user: nil)
      @status = status
      @user = user
      freeze
    end
  end
end
