class CategoryOutflowSummary
  attr_reader :category_id, :category_name, :total_value

  def initialize(category_id:, category_name:, total_value:)
    @category_id = category_id
    @category_name = category_name
    @total_value = total_value
    freeze
  end
end
