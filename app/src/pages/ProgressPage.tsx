import PersonalRecordsPanel from './PersonalRecordsPanel';

import RmCalculators from '../components/RmCalculators';

import type { Profile } from '../models/Profile';

interface ProgressPageProps {
  profile: Profile;
}

export default function ProgressPage({
  profile,
}: ProgressPageProps) {

  return (
    <div className="progress-screen">

      <PersonalRecordsPanel
        profile={profile}
      />

      <RmCalculators
        bodyWeightKg={profile.bodyWeightKg}
      />

    </div>
  );
}