module V1
  class ProjectForm
    include ActiveModel::Model
    include ActiveModel::Attributes

    attribute :name, :string

    validates :name, presence: true, length: { maximum: 50 }

    def initialize(params = {})
      permitted = if params.respond_to?(:permit)
                    params.permit(:name)
                  else
                    params
                  end
      super(name: permitted[:name])
    end
  end
end
