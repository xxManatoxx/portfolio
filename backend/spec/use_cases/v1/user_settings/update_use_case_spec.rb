require "rails_helper"

RSpec.describe V1::UserSettings::UpdateUseCase do
  let(:user) { create(:user) }

  let(:form) do
    V1::UserSettingsForm.new(theme: "dark")
  end

  describe "#call" do
    subject(:result) do
      described_class.new(user: user, form: form).call
    end

    context "正常系（UserSetting が存在しない場合）" do
      it "UserSetting を 1 件作成する" do
        expect { result }.to change(UserSetting, :count).by(1)
      end

      it "theme が更新された UserSetting を返す" do
        setting = result
        expect(setting).to be_a(UserSetting)
        expect(setting.theme).to eq "dark"
      end
    end

    context "正常系（UserSetting が既に存在する場合）" do
      let!(:user_setting) { create(:user_setting, user: user, settings: { "theme" => "starfield" }) }

      it "UserSetting の件数は変わらない" do
        expect { result }.not_to change(UserSetting, :count)
      end

      it "theme が更新される" do
        setting = result
        expect(setting.theme).to eq "dark"
      end
    end
  end
end
