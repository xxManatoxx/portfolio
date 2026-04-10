require "rails_helper"

RSpec.describe ProjectRepository do
  let!(:project) { create(:project) }
  let(:repo) { described_class.new(project: project) }

  describe "#persist" do
    context "デフォルト引数（自身の project）を保存する場合" do
      subject(:result) { repo.persist }

      it "project を保存して返すこと" do
        project.name = "更新後のProject Dashboard"
        expect(result).to eq project
        expect(result.reload.name).to eq "更新後のProject Dashboard"
      end
    end

    context "引数で別の project_record を渡す場合" do
      subject(:result) { repo.persist(other_project) }

      let(:other_project) { Project.new(name: "新しいProject Dashboard") }

      it "渡された project_record を保存すること" do
        expect { result }.to change(Project, :count).by(1)
        expect(result).to be_persisted
        expect(result.name).to eq "新しいProject Dashboard"
      end
    end

    context "既存 project の属性を更新する場合" do
      subject(:result) do
        project.name = "変更後の名前"
        repo.persist(project)
      end

      it "属性が更新されること" do
        expect { result }.not_to change(Project, :count)
        expect(result.name).to eq "変更後の名前"
      end
    end
  end
end
