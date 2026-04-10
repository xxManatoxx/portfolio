module V1
  class ProjectSerializer
    include Alba::Resource

    attributes :id, :name

    attribute :member_count do |obj|
      obj.members.size
    end

    attribute :created_at do |obj|
      obj.created_at&.iso8601
    end

    attribute :updated_at do |obj|
      obj.updated_at&.iso8601
    end
  end
end
