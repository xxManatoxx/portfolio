require "rails_helper"

RSpec.describe ActivityLogRepository do
  include_context "project_setup"
  let(:repo) { described_class.new(project: project) }

  describe "#build_and_persist" do
    subject(:result) do
      ActsAsTenant.with_tenant(project) do
        repo.build_and_persist(attributes: attributes)
      end
    end

    let(:resource_group) do
      ActsAsTenant.with_tenant(project) do
        create(:resource_group, project: project)
      end
    end

    let(:attributes) do
      {
        actor_name: "テストユーザー",
        action: "create",
        target_type: "ResourceGroup",
        target_id: resource_group.id,
        summary: "Consumables Outflow を登録しました"
      }
    end

    it "ActivityLog をビルドして保存し返すこと" do
      expect { result }.to change(ActivityLog, :count).by(1)
      expect(result).to be_persisted
      expect(result.project).to eq project
      expect(result.actor_name).to eq "テストユーザー"
      expect(result.action).to eq "create"
    end
  end

  describe "#persist" do
    let(:resource_group) do
      ActsAsTenant.with_tenant(project) do
        create(:resource_group, project: project)
      end
    end

    let(:activity_log) do
      ActivityLog.new(
        project: project,
        actor_name: "テストユーザー",
        action: "create",
        target_type: "ResourceGroup",
        target_id: resource_group.id,
        summary: "Consumables Outflow を登録しました"
      )
    end

    it "ActivityLog を保存して返すこと" do
      ActsAsTenant.with_tenant(project) do
        result = nil
        expect { result = repo.persist(activity_log) }.to change(ActivityLog, :count).by(1)

        expect(result).to be_persisted
        expect(result.actor_name).to eq "テストユーザー"
        expect(result.action).to eq "create"
        expect(result.target_type).to eq "ResourceGroup"
        expect(result.target_id).to eq resource_group.id
        expect(result.summary).to eq "Consumables Outflow を登録しました"
        expect(result.project).to eq project
      end
    end
  end
end
