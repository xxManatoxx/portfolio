require "rails_helper"

RSpec.describe V1::Auth::RegisterUseCase do
  let(:firebase_uid) { SecureRandom.hex(28) }
  let(:email) { Faker::Internet.email }

  describe "#call" do
    context "初回登録の場合" do
      it "User と UserSetting が作成され V1::AuthResult(status: created) を返す" do
        result = nil
        expect do
          result = described_class.new(firebase_uid: firebase_uid, email: email).call
        end.to change(User, :count).by(1)
                                   .and change(UserSetting, :count).by(1)

        expect(result).to be_a(V1::AuthResult)
        expect(result.status).to eq "created"
        expect(result.user.firebase_uid).to eq firebase_uid
        expect(result.user.user_setting).to be_present
      end
    end

    context "重複 firebase_uid の場合" do
      before { create(:user, firebase_uid: firebase_uid) }

      it "User を作成せず V1::AuthResult(status: exist) を返す" do
        result = nil
        expect do
          result = described_class.new(firebase_uid: firebase_uid, email: email).call
        end.not_to change(User, :count)

        expect(result).to be_a(V1::AuthResult)
        expect(result.status).to eq "exist"
      end
    end
  end
end
