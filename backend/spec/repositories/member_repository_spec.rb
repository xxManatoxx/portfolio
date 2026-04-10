require "rails_helper"

RSpec.describe MemberRepository do
  include_context "project_setup"

  let(:repo) { described_class.new(project: project) }

  let(:member) do
    ActsAsTenant.with_tenant(project) do
      create(:member, project: project, user: user)
    end
  end

  describe "#find" do
    subject(:result) { repo.find(member.id) }

    context "存在する ID の場合" do
      it "project スコープ内の member を返すこと" do
        ActsAsTenant.with_tenant(project) do
          expect(result).to eq member
        end
      end
    end

    context "存在しない ID の場合" do
      subject(:result) { repo.find("00000000-0000-0000-0000-000000000000") }

      it "ActiveRecord::RecordNotFound が発生すること" do
        ActsAsTenant.with_tenant(project) do
          expect { result }.to raise_error(ActiveRecord::RecordNotFound)
        end
      end
    end
  end

  describe "#find_with_service_agreement" do
    subject(:result) { repo.find_with_service_agreement(member.id) }

    let!(:service_agreement) do
      ActsAsTenant.with_tenant(project) do
        create(:service_agreement, project: project, member: member)
      end
    end

    it "service_agreement を eager load して返すこと" do
      ActsAsTenant.with_tenant(project) do
        expect(result).to eq member
        expect(result.association(:service_agreement)).to be_loaded
      end
    end
  end

  describe "#lookup_by_user" do
    subject(:result) { repo.lookup_by_user(user) }

    context "user に紐づく member が存在する場合" do
      before { member }

      it "該当する member を返すこと" do
        ActsAsTenant.with_tenant(project) do
          expect(result).to eq member
        end
      end
    end

    context "user に紐づく member が存在しない場合" do
      subject(:result) { repo.lookup_by_user(other_user) }

      let(:other_user) { create(:user) }

      it "nil を返すこと" do
        ActsAsTenant.with_tenant(project) do
          expect(result).to be_nil
        end
      end
    end
  end

  describe "#build" do
    subject(:result) { repo.build(name: "新メンバー", role: "editor") }

    it "未保存の Member を返す" do
      ActsAsTenant.with_tenant(project) do
        expect(result).to be_a(Member)
        expect(result).not_to be_persisted
        expect(result.name).to eq "新メンバー"
        expect(result.role).to eq "editor"
        expect(result.project).to eq project
      end
    end
  end

  describe "#persist" do
    context "新規 member の場合" do
      subject(:result) do
        new_member = Member.new(project: project, name: "テストメンバー")
        repo.persist(new_member)
      end

      it "member を保存すること" do
        ActsAsTenant.with_tenant(project) do
          expect { result }.to change(Member, :count).by(1)
          expect(result).to be_persisted
          expect(result.name).to eq "テストメンバー"
        end
      end
    end

    context "既存 member の更新の場合" do
      subject(:result) do
        member.name = "更新後の名前"
        repo.persist(member)
      end

      it "member を更新すること" do
        member
        ActsAsTenant.with_tenant(project) do
          expect { result }.not_to change(Member, :count)
          expect(result.name).to eq "更新後の名前"
        end
      end
    end
  end

  describe "テナント分離" do
    let(:other_project) { create(:project) }
    let(:other_member) do
      ActsAsTenant.with_tenant(other_project) do
        create(:member, project: other_project)
      end
    end

    it "他テナントの member にアクセスできないこと" do
      other_member
      ActsAsTenant.with_tenant(project) do
        expect { repo.find(other_member.id) }
          .to raise_error(ActiveRecord::RecordNotFound)
      end
    end
  end
end
