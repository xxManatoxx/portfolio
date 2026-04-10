'use client';

import { useGetApiV1Members, useGetApiV1Projects } from '@portfolio/api-contract';
import { useTranslations } from 'next-intl';

import { useTheme } from '@/hooks/useTheme';

import { MemberListSection } from './MemberListSection';
import { ProjectNameSection } from './ProjectNameSection';
import { ServiceAgreementSection } from './ServiceAgreementSection';
import { SettingsMenuSection } from './SettingsMenuSection';

export function ProjectSettingsTab() {
  const { theme } = useTheme();
  const tCommon = useTranslations();
  const { data: membersData, isLoading: isMembersLoading } = useGetApiV1Members();
  const { data: projectsData, isLoading: isProjectsLoading } = useGetApiV1Projects();
  const members = membersData?.members ?? [];
  const currentProjectName = projectsData?.projects?.[0]?.name ?? '';

  if (isMembersLoading || isProjectsLoading) {
    return <p className={theme.subtext}>{tCommon('loading')}</p>;
  }

  return (
    <div className="space-y-8">
      <ProjectNameSection initialName={currentProjectName} />
      <MemberListSection members={members} />
      <ServiceAgreementSection members={members} />
      <SettingsMenuSection />
    </div>
  );
}
