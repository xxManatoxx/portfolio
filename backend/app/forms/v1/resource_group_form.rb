module V1
  class ResourceGroupForm
    include ActiveModel::Model
    include ActiveModel::Attributes

    attribute :name, :string

    attr_reader :items

    validates :name, presence: true, length: { maximum: 100 }
    validate :items_must_be_present
    validate :items_must_be_valid

    def initialize(params = {})
      permitted = if params.respond_to?(:permit)
                    params.permit(:name,
                                  items: V1::ResourceEntryForm::PERMITTED_ATTRIBUTES,
                                  resource_entries: V1::ResourceEntryForm::PERMITTED_ATTRIBUTES)
                  else
                    params
                  end
      super(name: permitted[:name])
      @items = (permitted[:items] || permitted[:resource_entries] || []).map { |e| V1::ResourceEntryForm.new(e) }
    end

    private

    def items_must_be_present
      errors.add(:items, :blank) if @items.empty?
    end

    def items_must_be_valid
      @items.each_with_index do |resource_entry_form, i|
        next if resource_entry_form.valid?

        resource_entry_form.errors.each do |error|
          errors.add(:"items[#{i}].#{error.attribute}", error.message)
        end
      end
    end
  end
end
