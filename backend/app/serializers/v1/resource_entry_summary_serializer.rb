module V1
  class ResourceEntrySummarySerializer
    include Alba::Resource

    attributes :id, :item_type, :name, :value, :entry_date, :effective_date,
               :status, :item_group_id

    attribute :cancelled_at do |obj|
      obj.cancelled_at&.iso8601
    end

    association :category do
      attributes :id, :name, :icon
    end

    attribute :payment_method do |obj|
      if obj.payment_method
        { id: obj.payment_method.id, name: obj.payment_method.name,
          method_type: obj.payment_method.method_type }
      end
    end

    attribute :allocation_tag do |obj|
      { id: obj.allocation_tag.id, name: obj.allocation_tag.name } if obj.allocation_tag
    end

    attribute :member do |obj|
      { id: obj.member.id, name: obj.member.name } if obj.member
    end
  end
end
