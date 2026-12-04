import PersonalRecordsPanel from './PersonalRecordsPanel';

import ExerciseProgressChart
  from '../components/ExerciseProgressChart';

import RmCalculators
  from '../components/RmCalculators';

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

      <ExerciseProgressChart
        profileId={profile.id}
      />

      <RmCalculators
        bodyWeightKg={profile.bodyWeightKg}
      />

    </div>
  );
}