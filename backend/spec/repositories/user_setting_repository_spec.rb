require "rails_helper"

RSpec.describe UserSettingRepository do
  let(:user) { create(:user) }
  let(:repo) { described_class.new(user: user) }

  describe "#find_or_initialize" do
    subject(:result) { repo.find_or_initialize }

    context "user_setting が存在する場合" do
      let!(:user_setting) { create(:user_setting, user: user, settings: { "theme" => "dark" }) }

      it "既存の user_setting を返すこと" do
        expect(result).to eq user_setting
        expect(result).to be_persisted
      end
    end

    context "user_setting が存在しない場合" do
      it "新規の user_setting を初期化して返すこと" do
        expect(result).not_to be_persisted
        expect(result.user).to eq user
        expect(result.settings).to eq({})
      end
    end
  end

  describe "#persist" do
    context "新規 user_setting の場合" do
      subject(:result) do
        setting = user.build_user_setting(settings: { "theme" => "starfield" })
        repo.persist(setting)
      end

      it "user_setting を保存すること" do
        expect { result }.to change(UserSetting, :count).by(1)
        expect(result).to be_persisted
        expect(result.settings).to eq({ "theme" => "starfield" })
      end
    end

    context "既存 user_setting の更新の場合" do
      subject(:result) do
        user_setting.settings = { "theme" => "dark" }
        repo.persist(user_setting)
      end

      let!(:user_setting) { create(:user_setting, user: user, settings: { "theme" => "starfield" }) }

      it "user_setting を更新すること" do
        expect { result }.not_to change(UserSetting, :count)
        expect(result.settings).to eq({ "theme" => "dark" })
      end
    end
  end
end
