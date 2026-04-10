class MakeCategoryIdNullableOnItems < ActiveRecord::Migration[7.1]
  def change
    change_column_null :items, :category_id, true
  end
end
