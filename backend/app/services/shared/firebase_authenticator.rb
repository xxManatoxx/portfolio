require "net/http"
require "json"
require "openssl"

module Shared
  class FirebaseAuthenticator
    FIREBASE_PROJECT_ID = ENV.fetch("FIREBASE_PROJECT_ID", "test-project")
    CERTS_URL = "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com".freeze

    def self.verify(token)
      return decode_emulator_token(token) if emulator_mode?

      payload, = JWT.decode(token, nil, true, {
                              algorithm: "RS256",
                              iss: "https://securetoken.google.com/#{FIREBASE_PROJECT_ID}",
                              verify_iss: true,
                              aud: FIREBASE_PROJECT_ID,
                              verify_aud: true,
                              leeway: 30,
                              jwks: ->(_options) { fetch_public_keys }
                            })
      payload
    rescue JWT::DecodeError
      nil
    end

    def self.emulator_mode?
      ENV["FIREBASE_AUTH_EMULATOR_HOST"].present?
    end

    # エミュレーターは署名なし JWT なので検証スキップ
    def self.decode_emulator_token(token)
      JWT.decode(token, nil, false).first
    rescue JWT::DecodeError
      nil
    end

    # 公開鍵をインメモリキャッシュ（クラス変数で簡易実装）
    @cached_keys = nil
    @cache_expires_at = nil

    def self.fetch_public_keys
      if @cached_keys.nil? || Time.current > @cache_expires_at
        response = Net::HTTP.get_response(URI(CERTS_URL))
        certs = JSON.parse(response.body)
        @cached_keys = certs.values.map { |cert| OpenSSL::X509::Certificate.new(cert).public_key }
        @cache_expires_at = 6.hours.from_now
      end
      { keys: @cached_keys.map { |k| JWT::JWK.new(k) } }
    end
  end
end
