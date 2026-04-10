module V1
  class MemberSerializer
    include Alba::Resource

    attributes :id, :name, :role

    attribute :has_user do |obj|
      obj.user_id.present?
    end

    attribute :has_work_contract do |obj|
      obj.service_agreement.present?
    end

    attribute :created_at do |obj|
      obj.created_at&.iso8601
    end

    attribute :updated_at do |obj|
      obj.updated_at&.iso8601
    end
  end
end
