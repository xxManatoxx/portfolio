require "rails_helper"

RSpec.describe V1::ResourceEntries::IndexUseCase do
  include_context "project_setup"

  let(:membership) { create(:project_membership, user: user, project: project, role: "viewer") }
  let(:category) { create(:category, project: project, item_type: "allocation") }
  let(:resource_group) { create(:resource_group, project: project) }

  let!(:resource_entries) do
    ActsAsTenant.with_tenant(project) do
      (1..25).map do |i|
        create(:resource_entry,
               project: project,
               resource_group: resource_group,
               category: category,
               value: i * 1000,
               effective_date: Date.current.beginning_of_month + (i % 28))
      end
    end
  end

  let(:form) { V1::ResourceEntrySearchForm.new(form_params) }
  let(:form_params) { {} }

  describe "#call" do
    subject(:use_case) do
      described_class.new(member: membership, project: project, form: form)
    end

    it "resource_entries と pagy メタデータを返す" do
      ActsAsTenant.with_tenant(project) do
        result = use_case.call
        expect(result[:items]).to be_an(ActiveRecord::Relation)
        expect(result[:items].size).to eq 20
        expect(result[:pagy].count).to eq 25
        expect(result[:pagy].pages).to eq 2
      end
    end

    context "page=2 の場合" do
      let(:form_params) { { page: 2 } }

      it "2ページ目のResourceEntryを返す" do
        ActsAsTenant.with_tenant(project) do
          result = use_case.call
          expect(result[:items].size).to eq 5
          expect(result[:pagy].page).to eq 2
        end
      end
    end

    context "認可エラー" do
      let(:membership) { nil }

      it "Pundit::NotAuthorizedError が発生する" do
        ActsAsTenant.with_tenant(project) do
          expect { use_case.call }.to raise_error(Pundit::NotAuthorizedError)
        end
      end
    end
  end
end
