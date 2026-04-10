module V1
  class CategoryOutflowSummarySerializer
    include Alba::Resource

    attributes :category_id, :category_name, :total_value
  end
end
