import type jaCommon from "../../messages/ja/common.json";
import type jaDashboard from "../../messages/ja/dashboard.json";
import type jaResourceEntries from "../../messages/ja/resource_entries.json";
import type jaSettings from "../../messages/ja/settings.json";

type Messages = typeof jaCommon &
  typeof jaDashboard &
  typeof jaResourceEntries &
  typeof jaSettings;

declare module "next-intl" {
  interface AppConfig {
    Locale: "ja" | "en";
    Messages: Messages;
  }
}
