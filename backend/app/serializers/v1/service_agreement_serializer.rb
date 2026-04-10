module V1
  class ServiceAgreementSerializer
    include Alba::Resource

    attributes :id, :member_id, :base_unit_rate, :fixed_overhead_allowance,
               :overhead_allowance_unit, :closing_day, :settlement_day,
               :settlement_offset_months

    attribute :member_name do |obj|
      obj.member.name
    end

    attribute :created_at do |obj|
      obj.created_at&.iso8601
    end

    attribute :updated_at do |obj|
      obj.updated_at&.iso8601
    end
  end
end
