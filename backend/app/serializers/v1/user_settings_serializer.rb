module V1
  class UserSettingsSerializer
    include Alba::Resource

    attributes :id

    attribute :theme, &:theme

    attribute :updated_at do |obj|
      obj.updated_at&.iso8601
    end
  end
end
