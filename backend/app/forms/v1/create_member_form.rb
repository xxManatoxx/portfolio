module V1
  class CreateMemberForm
    include ActiveModel::Model
    include ActiveModel::Attributes

    attribute :name, :string
    attribute :role, :string
    attribute :email, :string

    validates :name, presence: true, length: { maximum: 50 }
    validates :role, inclusion: { in: ApiEnums::MEMBER_ROLE }, allow_blank: true
    validates :email, format: { with: URI::MailTo::EMAIL_REGEXP }, allow_blank: true

    def initialize(params = {})
      permitted = if params.respond_to?(:permit)
                    params.permit(:name, :role, :email)
                  else
                    params
                  end
      super(name: permitted[:name], role: permitted[:role], email: permitted[:email])
      self.role = role.presence || "admin"
      self.email = email.presence
    end
  end
end
