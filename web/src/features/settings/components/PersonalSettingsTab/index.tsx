'use client';

import { AccountSection } from './AccountSection';
import { LanguageSection } from './LanguageSection';
import { ThemeSection } from './ThemeSection';

export function PersonalSettingsTab() {
  return (
    <div className="space-y-8">
      <LanguageSection />
      <ThemeSection />
      <AccountSection />
    </div>
  );
}
