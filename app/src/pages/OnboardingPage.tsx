import { useState, type FormEvent } from 'react';

import { createProfile } from '../services/profileService';
import type { Profile } from '../models/Profile';

interface OnboardingPageProps {
  onProfileCreated: (profile: Profile) => void;
}

export default function OnboardingPage({
  onProfileCreated,
}: OnboardingPageProps) {

  const [name, setName] = useState('');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError('');
    setSaving(true);

    try {
      const profile = await createProfile({
        name,
        bodyWeightKg: Number(weight.replace(',', '.')),
        heightCm: Number(height.replace(',', '.')),
      });

      onProfileCreated(profile);

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'No se pudo guardar el perfil.'
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="onboarding">
      <header className="onboarding-header">
        <h1>GymTracker</h1>
        <p>by Paolo</p>
      </header>

      <section className="onboarding-card">
        <h2>Bienvenido</h2>
        <p>Comencemos configurando tu perfil.</p>

        <form onSubmit={handleSubmit}>

          <label htmlFor="name">Nombre</label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Tu nombre"
            required
          />

          <label htmlFor="weight">Peso corporal (kg)</label>
          <input
            id="weight"
            type="text"
            inputMode="decimal"
            value={weight}
            onChange={(event) => setWeight(event.target.value)}
            placeholder="75,5"
            required
          />

          <label htmlFor="height">Estatura (cm)</label>
          <input
            id="height"
            type="text"
            inputMode="decimal"
            value={height}
            onChange={(event) => setHeight(event.target.value)}
            placeholder="176"
            required
          />

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" disabled={saving}>
            {saving ? 'Guardando...' : 'Comenzar'}
          </button>

        </form>
      </section>
    </main>
  );
}