require "rails_helper"

RSpec.describe V1::UserSettings::ShowUseCase do
  let(:user) { create(:user) }

  describe "#call" do
    subject(:result) do
      described_class.new(user: user).call
    end

    context "UserSetting が存在する場合" do
      let!(:user_setting) { create(:user_setting, user: user, settings: { "theme" => "dark" }) }

      it "既存の UserSetting を返す" do
        expect(result).to eq user_setting
        expect(result.theme).to eq "dark"
      end
    end

    context "UserSetting が存在しない場合" do
      it "新しい UserSetting を初期化して返す" do
        expect(result).to be_a(UserSetting)
        expect(result).to be_new_record
        expect(result.user).to eq user
      end

      it "デフォルトのテーマが適用される" do
        expect(result.theme).to eq UserSetting::DEFAULT_THEME
      end
    end
  end
end
