import { useState } from 'react';

import type { FormEvent } from 'react';

import { Link } from 'react-router';

import {
  ArrowLeft,
  UserRound,
  Check,
} from 'lucide-react';

import { updateProfile } from '../services/profileService';

import type { Profile } from '../models/Profile';

import './ProfilePage.css';

interface ProfilePageProps {
  profile: Profile;
  onProfileChanged: (profile: Profile) => void;
}

function parseNumber(value: string): number {

  const normalized = value.trim().replace(',', '.');

  if (!/^\d+(?:\.\d+)?$/.test(normalized)) {
    return NaN;
  }

  return Number(normalized);
}

export default function ProfilePage({
  profile,
  onProfileChanged,
}: ProfilePageProps) {

  const [name, setName] = useState(profile.name);

  const [weight, setWeight] = useState(
    String(profile.bodyWeightKg).replace('.', ',')
  );

  const [height, setHeight] = useState(
    String(profile.heightCm).replace('.', ',')
  );

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const initial = profile.name
    .trim()
    .charAt(0)
    .toUpperCase();

  const hasChanges =
    name.trim() !== profile.name ||
    parseNumber(weight) !== profile.bodyWeightKg ||
    parseNumber(height) !== profile.heightCm;

  function clearMessages() {
    setError('');
    setMessage('');
  }

  function updateNumericField(
    value: string,
    setter: (value: string) => void
  ) {

    if (!/^\d*([.,]\d*)?$/.test(value)) {
      return;
    }

    setter(value);
    clearMessages();
  }

  async function handleSave(
    event: FormEvent<HTMLFormElement>
  ) {

    event.preventDefault();

    if (saving || !hasChanges) {
      return;
    }

    setSaving(true);
    clearMessages();

    try {

      const updated = await updateProfile(
        profile.id,
        {
          name,
          bodyWeightKg: parseNumber(weight),
          heightCm: parseNumber(height),
        }
      );

      onProfileChanged(updated);

      setName(updated.name);

      setWeight(
        String(updated.bodyWeightKg).replace('.', ',')
      );

      setHeight(
        String(updated.heightCm).replace('.', ',')
      );

      setMessage('Perfil actualizado correctamente.');

    } catch (error) {

      setError(
        error instanceof Error
          ? error.message
          : 'No se pudo actualizar el perfil.'
      );

    } finally {

      setSaving(false);
    }
  }

  return (
    <section className="profile-page">

      <header className="profile-page-header">

        <Link
          to="/"
          className="profile-back-button"
          aria-label="Volver a Inicio"
        >
          <ArrowLeft size={22} />
        </Link>

        <h1>Mi perfil</h1>

      </header>

      <section className="home-card profile-edit-card">

        <div className="profile-identity">

          <div className="profile-large-avatar">
            {initial}
          </div>

          <h2>{profile.name}</h2>

        </div>

        <div className="section-header">

          <h2>Datos personales</h2>

          <UserRound size={22} />

        </div>

        <form
          className="profile-edit-form"
          onSubmit={event => void handleSave(event)}
        >

          <label htmlFor="profile-name">
            Nombre
          </label>

          <input
            id="profile-name"
            type="text"
            autoComplete="given-name"
            value={name}
            disabled={saving}
            required
            onChange={event => {
              setName(event.target.value);
              clearMessages();
            }}
          />

          <label htmlFor="profile-weight">
            Peso corporal (kg)
          </label>

          <input
            id="profile-weight"
            type="text"
            inputMode="decimal"
            value={weight}
            disabled={saving}
            required
            onChange={event =>
              updateNumericField(
                event.target.value,
                setWeight
              )
            }
          />

          <label htmlFor="profile-height">
            Estatura (cm)
          </label>

          <input
            id="profile-height"
            type="text"
            inputMode="decimal"
            value={height}
            disabled={saving}
            required
            onChange={event =>
              updateNumericField(
                event.target.value,
                setHeight
              )
            }
          />

          {error && (

            <p className="form-error" role="alert">
              {error}
            </p>

          )}

          {message && (

            <p
              className="profile-success-message"
              role="status"
            >
              {message}
            </p>

          )}

          <button
            type="submit"
            className="primary-button full-width"
            disabled={saving || !hasChanges}
          >
            <Check size={18} />

            {saving
              ? 'Guardando...'
              : 'Guardar cambios'}

          </button>

        </form>

      </section>

    </section>
  );
}