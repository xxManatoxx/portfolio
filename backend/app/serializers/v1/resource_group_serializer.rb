module V1
  class ResourceGroupSerializer
    include Alba::Resource

    attributes :id, :name

    attribute :created_at do |obj|
      obj.created_at&.iso8601
    end

    attribute :updated_at do |obj|
      obj.updated_at&.iso8601
    end

    association :resource_entries, key: :items, resource: V1::ResourceEntryInGroupSerializer
  end
end
