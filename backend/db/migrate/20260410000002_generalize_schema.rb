class GeneralizeSchema < ActiveRecord::Migration[7.1]
  def change
    # 1. Rename Tables
    rename_table :work_contracts, :service_agreements
    rename_table :outflow_labels, :allocation_tags
    rename_table :credit_cards, :institutional_billing
    rename_table :item_groups, :resource_groups
    rename_table :items, :resource_entries

    # 2. Rename Columns
    rename_column :resource_entries, :item_date, :entry_date
    rename_column :resource_entries, :outflow_label_id, :allocation_tag_id
    rename_column :service_agreements, :hourly_wage, :base_unit_rate
    rename_column :service_agreements, :transportation_fee, :fixed_overhead_allowance
    rename_column :service_agreements, :transportation_fee_unit, :overhead_allowance_unit

    # 3. Data Migration: Update enum values
    reversible do |dir|
      dir.up do
        execute <<-SQL
          UPDATE categories SET item_type = 'supply' WHERE item_type = 'inflow';
          UPDATE categories SET item_type = 'allocation' WHERE item_type = 'outflow';

          UPDATE resource_entries SET item_type = 'supply' WHERE item_type = 'inflow';
          UPDATE resource_entries SET item_type = 'allocation' WHERE item_type = 'outflow';

          UPDATE resource_entries SET status = 'planned' WHERE status = 'scheduled';
          UPDATE resource_entries SET status = 'committed' WHERE status = 'settled';
        SQL
      end

      dir.down do
        execute <<-SQL
          UPDATE categories SET item_type = 'inflow' WHERE item_type = 'supply';
          UPDATE categories SET item_type = 'outflow' WHERE item_type = 'allocation';

          UPDATE resource_entries SET item_type = 'inflow' WHERE item_type = 'supply';
          UPDATE resource_entries SET item_type = 'outflow' WHERE item_type = 'allocation';

          UPDATE resource_entries SET status = 'scheduled' WHERE status = 'planned';
          UPDATE resource_entries SET status = 'settled' WHERE status = 'committed';
        SQL
      end
    end
  end
end
