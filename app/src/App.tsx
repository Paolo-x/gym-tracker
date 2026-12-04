import { useEffect, useState } from 'react';

import OnboardingPage from './pages/OnboardingPage';
import { getProfile } from './services/profileService';
import type { Profile } from './models/Profile';

function App() {
  const [profile, setProfile] = useState<Profile | undefined>();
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
      <OnboardingPage onProfileCreated={setProfile} />
    );
  }

  return (
    <main>
      <h1>GymTracker</h1>
      <p>by Paolo</p>

      <h2>Bienvenido, {profile.name}</h2>

      <p>¿Listo para entrenar?</p>
    </main>
  );
}

export default App;