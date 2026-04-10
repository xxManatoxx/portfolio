require "rails_helper"

RSpec.describe UserRepository do
  let(:repo) { described_class.new }

  describe "#lookup" do
    let!(:user) { create(:user, firebase_uid: "test-firebase-uid-123") }

    context "存在する firebase_uid の場合" do
      subject(:result) { repo.lookup("test-firebase-uid-123") }

      it "該当する user を返すこと" do
        expect(result).to eq user
      end
    end

    context "存在しない firebase_uid の場合" do
      subject(:result) { repo.lookup("nonexistent-uid") }

      it "nil を返すこと" do
        expect(result).to be_nil
      end
    end
  end

  describe "#build" do
    subject(:result) { repo.build(firebase_uid: "build-test-uid", email: "build@example.com") }

    it "未保存の User を返す" do
      expect(result).to be_a(User)
      expect(result).not_to be_persisted
      expect(result.firebase_uid).to eq "build-test-uid"
      expect(result.email).to eq "build@example.com"
    end
  end

  describe "#persist" do
    subject(:result) { repo.persist(user) }

    let(:user) { User.new(firebase_uid: "new-firebase-uid", email: "test@example.com") }

    context "正常なパラメータの場合" do
      it "user を保存して返すこと" do
        expect { result }.to change(User, :count).by(1)
        expect(result).to be_persisted
        expect(result.firebase_uid).to eq "new-firebase-uid"
        expect(result.email).to eq "test@example.com"
      end
    end

    context "firebase_uid が重複する場合" do
      before { create(:user, firebase_uid: "new-firebase-uid") }

      it "ActiveRecord::RecordInvalid が発生すること" do
        expect { result }.to raise_error(ActiveRecord::RecordInvalid)
      end
    end
  end
end
