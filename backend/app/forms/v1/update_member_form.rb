module V1
  class UpdateMemberForm
    include ActiveModel::Model
    include ActiveModel::Attributes

    attribute :name, :string
    attribute :role, :string

    validates :name, length: { maximum: 50 }, allow_blank: true
    validates :role, inclusion: { in: ApiEnums::MEMBER_ROLE }, allow_blank: true
    validate :at_least_one_field

    def initialize(params = {})
      permitted = if params.respond_to?(:permit)
                    params.permit(:name, :role)
                  else
                    params
                  end
      super(name: permitted[:name], role: permitted[:role])
      self.name = name.presence
      self.role = role.presence
    end

    def attributes_to_update
      { name: name, role: role }.compact
    end

    private

    def at_least_one_field
      errors.add(:base, :blank) if name.blank? && role.blank?
    end
  end
end
