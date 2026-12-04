import { useEffect, useState } from 'react';

import {
  HashRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router';

import OnboardingPage from './pages/OnboardingPage';
import HomePage from './pages/HomePage';
import RoutinesPage from './pages/RoutinesPage';
import WorkoutPage from './pages/WorkoutPage';
import ProgressPage from './pages/ProgressPage';
import ProfilePage from './pages/ProfilePage';

import MainLayout from './layouts/MainLayout';

import { getProfile } from './services/profileService';

import type { Profile } from './models/Profile';

function App() {

  const [profile, setProfile] =
    useState<Profile | undefined>();

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState('');

  useEffect(() => {

    let active = true;

    async function loadProfile() {

      try {

        const savedProfile = await getProfile();

        if (active) {
          setProfile(savedProfile);
        }

      } catch {

        if (active) {
          setError('No se pudo cargar el perfil.');
        }

      } finally {

        if (active) {
          setLoading(false);
        }
      }
    }

    void loadProfile();

    return () => {
      active = false;
    };

  }, []);

  if (loading) {
    return <p>Cargando GymTracker...</p>;
  }

  if (error) {
    return <p role="alert">{error}</p>;
  }

  if (!profile) {

    return (
      <OnboardingPage
        onProfileCreated={setProfile}
      />
    );
  }

  return (
    <HashRouter>

      <Routes>

        <Route element={<MainLayout />}>

          <Route
            index
            element={
              <HomePage profile={profile} />
            }
          />

          <Route
            path="routines"
            element={
              <RoutinesPage
                profile={profile}
                onProfileChanged={setProfile}
              />
            }
          />

          <Route
            path="workout"
            element={
              <WorkoutPage profile={profile} />
            }
          />

          <Route
            path="progress"
            element={
              <ProgressPage profile={profile} />
            }
          />

          <Route
            path="profile"
            element={
              <ProfilePage
                profile={profile}
                onProfileChanged={setProfile}
              />
            }
          />

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />

        </Route>

      </Routes>

    </HashRouter>
  );
}

export default App;