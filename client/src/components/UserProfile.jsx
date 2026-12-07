import React from 'react';
import ProfileSummaryBanner from './profile/ProfileSummaryBanner';
import PersonalInformationCard from './profile/PersonalInformationCard';
import ActiveSessionsTable from './profile/ActiveSessionsTable';
import VerificationJourneyStepper from './profile/VerificationJourneyStepper';

export {
  ProfileSummaryBanner,
  PersonalInformationCard,
  ActiveSessionsTable,
  VerificationJourneyStepper,
};

export const UserProfile = ({ profile, onProfileUpdated, sessions = [] }) => {
  return (
    <div className="space-y-6">
      <ProfileSummaryBanner profile={profile} />
      <VerificationJourneyStepper />
      <PersonalInformationCard profile={profile} onProfileUpdated={onProfileUpdated} />
      <ActiveSessionsTable sessions={sessions} />
    </div>
  );
};

export default UserProfile;
