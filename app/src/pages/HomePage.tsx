import type { Profile } from '../models/Profile';

interface HomePageProps {
  profile: Profile;
}

export default function HomePage({ profile }: HomePageProps) {
  return (
    <section>
      <header>
        <h1>GymTracker</h1>
        <p>by Paolo</p>
      </header>

      <h2>Bienvenido, {profile.name}</h2>
      <p>¿Listo para entrenar?</p>
    </section>
  );
}