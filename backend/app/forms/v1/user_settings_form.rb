module V1
  class UserSettingsForm
    include ActiveModel::Model
    include ActiveModel::Attributes

    attribute :theme, :string

    validates :theme, presence: true, inclusion: { in: ApiEnums::THEME }

    def initialize(params = {})
      permitted = if params.respond_to?(:permit)
                    params.permit(:theme)
                  else
                    params
                  end
      super(theme: permitted[:theme])
    end
  end
end
