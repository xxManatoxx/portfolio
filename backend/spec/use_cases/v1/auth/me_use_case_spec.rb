require "rails_helper"

RSpec.describe V1::Auth::MeUseCase do
  let(:firebase_uid) { SecureRandom.hex(28) }

  describe "#call" do
    context "登録済みユーザーの場合" do
      let!(:user) { create(:user, firebase_uid: firebase_uid) }

      it "V1::AuthResult(status: exist) とユーザーを返す" do
        result = described_class.new(firebase_uid: firebase_uid).call

        expect(result).to be_a(V1::AuthResult)
        expect(result.status).to eq "exist"
        expect(result.user).to eq user
      end
    end

    context "未登録ユーザーの場合" do
      it "V1::AuthResult(status: new_user) を返す" do
        result = described_class.new(firebase_uid: firebase_uid).call

        expect(result).to be_a(V1::AuthResult)
        expect(result.status).to eq "new_user"
      end
    end
  end
end
