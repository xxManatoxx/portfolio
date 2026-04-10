require "rails_helper"

RSpec.describe ResourceGroupRepository do
  include_context "project_setup"
  let(:category) { create(:category, project: project, item_type: "allocation") }
  let(:repo) { described_class.new(project: project) }

  let(:resource_group) do
    ActsAsTenant.with_tenant(project) do
      create(:resource_group, project: project)
    end
  end

  let!(:resource_entry) do
    ActsAsTenant.with_tenant(project) do
      create(:resource_entry, project: project, resource_group: resource_group, category: category)
    end
  end

  describe "#find" do
    subject(:result) { ActsAsTenant.with_tenant(project) { repo.find(resource_group.id) } }

    it "project スコープ内の group を返す" do
      expect(result).to eq resource_group
    end

    context "存在しない ID の場合" do
      subject(:result) { ActsAsTenant.with_tenant(project) { repo.find("00000000-0000-0000-0000-000000000000") } }

      it "ActiveRecord::RecordNotFound が発生する" do
        expect { result }.to raise_error(ActiveRecord::RecordNotFound)
      end
    end
  end

  describe "#find_for_update" do
    subject(:result) { ActsAsTenant.with_tenant(project) { repo.find_for_update(resource_group.id) } }

    it "project スコープ内の group を返す" do
      expect(result).to eq resource_group
    end

    context "存在しない ID の場合" do
      subject(:result) do
        ActsAsTenant.with_tenant(project) do
          repo.find_for_update("00000000-0000-0000-0000-000000000000")
        end
      end

      it "ActiveRecord::RecordNotFound が発生する" do
        expect { result }.to raise_error(ActiveRecord::RecordNotFound)
      end
    end
  end

  describe "#find_with_resource_entries" do
    subject(:result) { ActsAsTenant.with_tenant(project) { repo.find_with_resource_entries(resource_group.id) } }

    it "resource_entries を eager load して返す" do
      expect(result).to eq resource_group
      expect(result.association(:resource_entries)).to be_loaded
    end
  end

  describe "#build" do
    subject(:result) { repo.build(name: "テストグループ") }

    it "未保存の ResourceGroup を返す" do
      ActsAsTenant.with_tenant(project) do
        expect(result).to be_a(ResourceGroup)
        expect(result).not_to be_persisted
        expect(result.name).to eq "テストグループ"
        expect(result.project).to eq project
      end
    end
  end

  describe "#build_item" do
    subject(:result) { repo.build_item(group: group, attributes: attributes) }

    let(:group) do
      ActsAsTenant.with_tenant(project) { create(:resource_group, project: project) }
    end
    let(:attributes) do
      {
        item_type: "allocation", name: "テスト", value: 1000,
        category_id: category.id, entry_date: Date.current,
        effective_date: Date.current, status: "planned"
      }
    end

    it "未保存の ResourceEntry を返す" do
      ActsAsTenant.with_tenant(project) do
        expect(result).to be_a(ResourceEntry)
        expect(result).not_to be_persisted
        expect(result.project).to eq project
        expect(result.resource_group).to eq group
        expect(result.value).to eq 1000
      end
    end
  end

  describe "#persist" do
    let(:new_group) { ResourceGroup.new(project: project, name: "テスト") }

    it "group を保存する" do
      ActsAsTenant.with_tenant(project) do
        expect { repo.persist(new_group) }.to change(ResourceGroup, :count).by(1)
        expect(new_group).to be_persisted
      end
    end
  end

  describe "#add_items" do
    let(:new_group) do
      ActsAsTenant.with_tenant(project) { create(:resource_group, project: project) }
    end
    let(:new_item) do
      ResourceEntry.new(
        project: project, resource_group: new_group, item_type: "allocation",
        name: "テスト", value: 1000, category_id: category.id,
        entry_date: Date.current, effective_date: Date.current, status: "planned"
      )
    end

    it "ResourceEntry インスタンスを保存する" do
      ActsAsTenant.with_tenant(project) do
        expect { repo.add_items([new_item]) }.to change(ResourceEntry, :count).by(1)
      end
    end
  end

  describe "#clear_items" do
    it "group の resource_entries を全削除する" do
      ActsAsTenant.with_tenant(project) do
        expect { repo.clear_items(resource_group) }.to change(ResourceEntry, :count).by(-1)
        expect(resource_group.resource_entries.reload).to be_empty
      end
    end
  end

  describe "#destroy" do
    it "cascade で resource_entries も削除する" do
      ActsAsTenant.with_tenant(project) do
        expect { repo.destroy(resource_group) }
          .to change(ResourceGroup, :count).by(-1)
          .and change(ResourceEntry, :count).by(-1)
      end
    end
  end

  describe "テナント分離" do
    let(:other_project) { create(:project) }
    let(:other_group) do
      ActsAsTenant.with_tenant(other_project) do
        create(:resource_group, project: other_project)
      end
    end

    it "他テナントの group にアクセスできない" do
      other_group
      ActsAsTenant.with_tenant(project) do
        expect { repo.find(other_group.id) }
          .to raise_error(ActiveRecord::RecordNotFound)
      end
    end
  end
end
