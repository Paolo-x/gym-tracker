import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';

import {
  Trophy,
  Plus,
  Pencil,
  Trash2,
  X,
  Check,
  MoreVertical,
  TrendingUp,
  History,
  ChevronDown,
} from 'lucide-react';

import {
  getPersonalRecords,
  savePersonalRecord,
  deletePersonalRecord,
  calculateRecordComparison,
} from '../services/personalRecordService';

import type {
  SavePersonalRecordInput,
} from '../services/personalRecordService';

import { defaultPersonalRecords }
  from '../constants/personalRecords';

import type {
  PersonalRecordKey,
} from '../constants/personalRecords';

import { getLocalDate } from '../utils/dateUtils';
import type { Profile } from '../models/Profile';

import type {
  PersonalRecordDetails,
} from '../models/PersonalRecordHistory';

import './ProgressPage.css';

interface ProgressPageProps {
  profile: Profile;
}

interface RecordDraft {
  mode: 'CREATE' | 'UPDATE' | 'EDIT';
  recordKey: PersonalRecordKey | '';
  weight: string;
  date: string;
}

interface RecordCardProps {
  details: PersonalRecordDetails;
  weighted: boolean;
  busy: boolean;
  onUpdate: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

interface ConfirmationData {
  title: string;
  message: string;
  confirmLabel: string;
  danger?: boolean;
  action: () => Promise<void>;
}

interface ConfirmationDialogProps {
  data: ConfirmationData;
  onCancel: () => void;
  onConfirm: () => void;
}

function formatWeight(weight: number): string {
  return new Intl.NumberFormat('es-CL', {
    maximumFractionDigits: 3,
  }).format(weight);
}

function formatDate(date: string): string {
  return new Intl.DateTimeFormat('es-CL', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${date}T12:00:00`));
}

function formatSigned(value: number): string {
  const rounded = Number(value.toFixed(3));

  return `${rounded > 0 ? '+' : ''}${formatWeight(rounded)}`;
}

function formatComparison(
  previousWeight: number,
  currentWeight: number
): string {

  const comparison = calculateRecordComparison(
    previousWeight,
    currentWeight
  );

  const weightText =
    `${formatSigned(comparison.differenceKg)} kg`;

  if (comparison.percentage === null) {
    return weightText;
  }

  const percentage = Number(
    comparison.percentage.toFixed(2)
  );

  return `${weightText} (${formatSigned(percentage)} %)`;
}

function getComparisonClass(
  previousWeight: number,
  currentWeight: number
): string {

  if (currentWeight > previousWeight) {
    return 'record-comparison-positive';
  }

  if (currentWeight < previousWeight) {
    return 'record-comparison-negative';
  }

  return 'record-comparison-neutral';
}

function ConfirmationDialog({
  data,
  onCancel,
  onConfirm,
}: ConfirmationDialogProps) {

  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {

    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog?.open) {
        dialog.close();
      }
    };

  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="record-confirmation-dialog"
      aria-labelledby="record-confirmation-title"
      aria-describedby="record-confirmation-message"
      onCancel={event => {
        event.preventDefault();
        onCancel();
      }}
    >

      <h2 id="record-confirmation-title">
        {data.title}
      </h2>

      <p id="record-confirmation-message">
        {data.message}
      </p>

      <div className="record-confirmation-actions">

        <button
          type="button"
          className="secondary-button"
          autoFocus
          onClick={onCancel}
        >
          Cancelar
        </button>

        <button
          type="button"
          className={
            `primary-button ${
              data.danger ? 'record-danger-confirm' : ''
            }`
          }
          onClick={onConfirm}
        >
          {data.confirmLabel}
        </button>

      </div>

    </dialog>
  );
}

function RecordCard({
  details,
  weighted,
  busy,
  onUpdate,
  onEdit,
  onDelete,
}: RecordCardProps) {

  const { record, history } = details;

  const [menuOpen, setMenuOpen] = useState(false);

  const [informationOpen, setInformationOpen] =
    useState(false);

  const previous = history[history.length - 2];
  const first = history[0];

  const informationId = `rm-information-${record.id}`;

  return (
    <article className="personal-record-card">

      <div className="record-card-header">

        <div>
          <h3>{record.exerciseName}</h3>

          {weighted && (
            <span className="record-load-label">
              Lastre
            </span>
          )}
        </div>

        <div className="record-menu">

          <button
            type="button"
            className="record-icon-button"
            aria-label={`Opciones de ${record.exerciseName}`}
            aria-expanded={menuOpen}
            disabled={busy}
            onClick={() =>
              setMenuOpen(previous => !previous)
            }
          >
            <MoreVertical size={20} />
          </button>

          {menuOpen && (

            <div className="record-menu-options">

              <button
                type="button"
                className="record-menu-delete"
                disabled={busy}
                onClick={() => {
                  setMenuOpen(false);
                  onDelete();
                }}
              >
                <Trash2 size={16} />
                Eliminar RM
              </button>

            </div>

          )}

        </div>

      </div>

      {/* Peso actual y botón de información */}

      <div className="record-main-row">

        <div className="record-weight">

          {formatWeight(record.weightKg)}

          <span>kg × 1</span>

        </div>

        <button
          type="button"
          className={
            `record-information-button ${
              informationOpen ? 'record-information-active' : ''
            }`
          }
          aria-expanded={informationOpen}
          aria-controls={informationId}
          onClick={() =>
            setInformationOpen(previous => !previous)
          }
        >

          <span>
            {informationOpen
              ? 'Menos información'
              : 'Más información'}
          </span>

          <ChevronDown size={16} />

        </button>

      </div>

      {/* Información secundaria */}

      <div
        id={informationId}
        hidden={!informationOpen}
      >

        {informationOpen && (

          <div className="record-information-content">

            <p className="record-date">
              Fecha: {formatDate(record.date)}
            </p>

            {previous ? (

              <div className="record-comparison">

                <p>
                  Récord anterior:{' '}
                  {formatWeight(previous.weightKg)} kg × 1
                </p>

                <strong
                  className={getComparisonClass(
                    previous.weightKg,
                    record.weightKg
                  )}
                >
                  {formatComparison(
                    previous.weightKg,
                    record.weightKg
                  )}
                </strong>

              </div>

            ) : (

              <p className="record-first-mark">
                Primera marca registrada
              </p>

            )}

            <details className="record-history">

              <summary>

                <History size={16} />

                <span>
                  Ver historial ({history.length})
                </span>

                <ChevronDown
                  size={16}
                  className="record-history-chevron"
                />

              </summary>

              <div className="record-history-list">

                {[...history].reverse().map(item => {

                  const previousItem = history.find(
                    entry =>
                      entry.sequence === item.sequence - 1
                  );

                  return (
                    <div
                      className="record-history-item"
                      key={item.id}
                    >

                      <div>

                        <strong>
                          {formatWeight(item.weightKg)} kg × 1
                        </strong>

                        <span>
                          {formatDate(item.date)}
                        </span>

                      </div>

                      {previousItem ? (

                        <span
                          className={getComparisonClass(
                            previousItem.weightKg,
                            item.weightKg
                          )}
                        >
                          {formatComparison(
                            previousItem.weightKg,
                            item.weightKg
                          )}
                        </span>

                      ) : (

                        <span className="record-history-initial">
                          Marca inicial
                        </span>

                      )}

                    </div>
                  );
                })}

              </div>

              {first && history.length > 1 && (

                <div className="record-total-progress">

                  <span>Variación acumulada</span>

                  <strong
                    className={getComparisonClass(
                      first.weightKg,
                      record.weightKg
                    )}
                  >
                    {formatComparison(
                      first.weightKg,
                      record.weightKg
                    )}
                  </strong>

                </div>

              )}

            </details>

          </div>

        )}

      </div>

      {/* Acciones siempre visibles */}

      <div className="record-card-actions">

        <button
          type="button"
          className="primary-button record-update-button"
          disabled={busy}
          onClick={onUpdate}
        >
          <TrendingUp size={16} />
          Actualizar RM
        </button>

        <button
          type="button"
          className="secondary-button record-edit-button"
          disabled={busy}
          onClick={onEdit}
        >
          <Pencil size={15} />
          Editar RM
        </button>

      </div>

    </article>
  );
}

export default function PersonalRecordsPanel({
  profile,
}: ProgressPageProps) {

  const profileId = profile.id;

  const [records, setRecords] =
    useState<PersonalRecordDetails[]>([]);

  const [draft, setDraft] =
    useState<RecordDraft | null>(null);

  const [confirmation, setConfirmation] =
    useState<ConfirmationData | null>(null);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [error, setError] = useState('');
  const [loadError, setLoadError] = useState('');
  const [message, setMessage] = useState('');

  const [reloadVersion, setReloadVersion] = useState(0);

  const editorRef = useRef<HTMLElement>(null);

  const editorOpen = draft !== null;

  useEffect(() => {

    let active = true;

    async function loadRecords() {

      try {

        const result = await getPersonalRecords(profileId);

        if (active) {
          setRecords(result);
          setLoadError('');
        }

      } catch {

        if (active) {
          setLoadError(
            'No se pudieron cargar las marcas personales.'
          );
        }

      } finally {

        if (active) {
          setLoading(false);
        }

      }
    }

    void loadRecords();

    return () => {
      active = false;
    };

  }, [profileId, reloadVersion]);

  useEffect(() => {

    if (editorOpen) {
      editorRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }

  }, [editorOpen]);

  const recordsByKey = new Map(
    records.map(details => [
      details.record.recordKey,
      details,
    ])
  );

  const registeredRecords = defaultPersonalRecords.filter(
    item => recordsByKey.has(item.key)
  );

  const availableRecords = defaultPersonalRecords.filter(
    item => !recordsByKey.has(item.key)
  );

  const selectedDefinition = defaultPersonalRecords.find(
    item => item.key === draft?.recordKey
  );

  const selectedRecord = draft
    ? recordsByKey.get(draft.recordKey)
    : undefined;

  const highestWeight = selectedRecord
    ? Math.max(
        selectedRecord.record.weightKg,
        ...selectedRecord.history.map(
          item => item.weightKg
        )
      )
    : 0;

  const parsedWeight = Number(
    draft?.weight.trim().replace(',', '.')
  );

  const validWeight =
    Boolean(draft) &&
    /^\d+(?:[.,]\d+)?$/.test(
      draft?.weight.trim() ?? ''
    ) &&
    Number.isFinite(parsedWeight);

  const canPreviewImprovement =
    draft?.mode === 'UPDATE' &&
    validWeight &&
    selectedRecord &&
    parsedWeight > highestWeight;

  const minDate = draft?.mode === 'UPDATE'
    ? selectedRecord?.record.date
    : undefined;

  function resetMessages() {
    setError('');
    setMessage('');
  }

  function openNewRecord() {

    if (availableRecords.length === 0) {
      return;
    }

    setDraft({
      mode: 'CREATE',
      recordKey: '',
      weight: '',
      date: getLocalDate(),
    });

    resetMessages();
  }

  function openRecordEditor(
    details: PersonalRecordDetails,
    mode: 'UPDATE' | 'EDIT'
  ) {

    const definition = defaultPersonalRecords.find(
      item =>
        item.key === details.record.recordKey
    );

    if (!definition) {
      return;
    }

    setDraft({
      mode,

      recordKey: definition.key,

      weight: mode === 'EDIT'
        ? String(details.record.weightKg).replace('.', ',')
        : '',

      date: mode === 'EDIT'
        ? details.record.date
        : getLocalDate(),
    });

    resetMessages();
  }

  function closeEditor() {

    if (busy) {
      return;
    }

    setDraft(null);
    setError('');
  }

  async function persistRecord(
    input: SavePersonalRecordInput
  ) {

    setBusy(true);
    resetMessages();

    try {

      const saved = await savePersonalRecord(input);

      setRecords(previous => [

        ...previous.filter(
          item =>
            item.record.recordKey !== saved.record.recordKey
        ),

        saved,
      ]);

      setDraft(null);

      if (input.mode === 'UPDATE') {

        setMessage(
          '¡Nuevo récord personal registrado!'
        );

      } else if (input.mode === 'EDIT') {

        setMessage(
          'RM corregido sin registrar un nuevo récord.'
        );

      } else {

        setMessage(
          'Primera marca personal guardada.'
        );
      }

    } catch (error) {

      setError(
        error instanceof Error
          ? error.message
          : 'No se pudo guardar la marca personal.'
      );

    } finally {

      setBusy(false);
    }
  }

  async function handleSave(
    event: FormEvent<HTMLFormElement>
  ) {

    event.preventDefault();

    if (!draft || busy || confirmation) {
      return;
    }

    if (!draft.recordKey || !selectedDefinition) {
      setError('Selecciona un ejercicio.');
      return;
    }

    if (
      !validWeight ||
      parsedWeight < 0 ||
      (
        !selectedDefinition.weighted &&
        parsedWeight === 0
      )
    ) {
      setError('Introduce un peso válido.');
      return;
    }

    if (
      draft.mode === 'UPDATE' &&
      parsedWeight <= highestWeight
    ) {
      setError(
        `El nuevo RM debe superar los ${
          formatWeight(highestWeight)
        } kg.`
      );
      return;
    }

    if (
      !draft.date ||
      draft.date > getLocalDate() ||
      (minDate && draft.date < minDate)
    ) {
      setError('La fecha no es válida.');
      return;
    }

    const input: SavePersonalRecordInput = {
      profileId,
      recordKey: draft.recordKey,
      weightKg: parsedWeight,
      date: draft.date,
      mode: draft.mode,
    };

    if (draft.mode === 'EDIT') {

      setConfirmation({

        title: '¿Confirmar corrección del RM?',

        message:
          `Modificarás tu marca de ${
            selectedDefinition.name
          }.\n\n` +

          `Peso: ${
            formatWeight(selectedRecord?.record.weightKg ?? 0)
          } kg → ${formatWeight(parsedWeight)} kg.\n` +

          `Fecha: ${
            selectedRecord
              ? formatDate(selectedRecord.record.date)
              : '—'
          } → ${formatDate(draft.date)}.\n\n` +

          'Esta modificación es únicamente una corrección. ' +
          'No se registrará como un nuevo récord ni como una nueva mejora. ' +
          'Las comparaciones existentes se recalcularán con los datos corregidos.',

        confirmLabel: 'Confirmar edición',

        action: () => persistRecord(input),
      });

      return;
    }

    if (draft.mode === 'UPDATE') {

      setConfirmation({

        title: '¿Registrar nuevo récord?',

        message:
          `${selectedDefinition.name}\n\n` +
          `${formatWeight(parsedWeight)} kg × 1\n\n` +

          'Mejora respecto a tu marca actual: ' +

          formatComparison(
            selectedRecord?.record.weightKg ?? 0,
            parsedWeight
          ) +

          '.\n\nTu récord anterior se conservará en el historial.',

        confirmLabel: 'Confirmar RM',

        action: () => persistRecord(input),
      });

      return;
    }

    await persistRecord(input);
  }

  async function removeRecord(
    details: PersonalRecordDetails
  ) {

    setBusy(true);
    resetMessages();

    try {

      await deletePersonalRecord(
        profileId,
        details.record.id
      );

      setRecords(previous =>
        previous.filter(
          item => item.record.id !== details.record.id
        )
      );

      if (
        draft?.recordKey === details.record.recordKey
      ) {
        setDraft(null);
      }

      setMessage('Marca personal eliminada.');

    } catch (error) {

      setError(
        error instanceof Error
          ? error.message
          : 'No se pudo eliminar la marca personal.'
      );

    } finally {

      setBusy(false);
    }
  }

  function requestDelete(
    details: PersonalRecordDetails
  ) {

    setConfirmation({

      title: '¿Eliminar récord personal?',

      message:
        `Se eliminará el RM de ${
          details.record.exerciseName
        } y todo su historial de marcas.\n\n` +

        'Tus entrenamientos no se verán afectados. ' +
        'Esta acción no se puede deshacer.',

      confirmLabel: 'Eliminar RM',

      danger: true,

      action: () => removeRecord(details),
    });
  }

  function confirmAction() {

    if (!confirmation || busy) {
      return;
    }

    const action = confirmation.action;

    setConfirmation(null);

    void action();
  }

  return (
    <section className="progress-page">

      <h1>Progreso</h1>

      <section className="home-card personal-records-section">

        <div className="section-header">

          <h2>Mis RM</h2>

          <Trophy size={24} />

        </div>

        {loading ? (

          <p>Cargando marcas personales...</p>

        ) : loadError ? (

          <>

            <p className="form-error" role="alert">
              {loadError}
            </p>

            <button
              type="button"
              className="secondary-button full-width"
              onClick={() => {
                setLoading(true);
                setReloadVersion(previous => previous + 1);
              }}
            >
              Reintentar
            </button>

          </>

        ) : (

          <>

            {registeredRecords.length === 0 ? (

              <div className="record-empty-state">

                <Trophy size={36} />

                <p>
                  No hay récords personales registrados.
                </p>

                <p>Registra uno para comenzar.</p>

              </div>

            ) : (

              <div className="personal-records-list">

                {registeredRecords.map(item => {

                  const details = recordsByKey.get(item.key);

                  if (!details) {
                    return null;
                  }

                  return (
                    <RecordCard
                      key={details.record.id}
                      details={details}
                      weighted={item.weighted}
                      busy={busy}
                      onUpdate={() =>
                        openRecordEditor(details, 'UPDATE')
                      }
                      onEdit={() =>
                        openRecordEditor(details, 'EDIT')
                      }
                      onDelete={() =>
                        requestDelete(details)
                      }
                    />
                  );
                })}

              </div>

            )}

            {availableRecords.length > 0 && (

              <button
                type="button"
                className="secondary-button full-width"
                disabled={busy}
                onClick={openNewRecord}
              >
                <Plus size={18} />
                Agregar RM
              </button>

            )}

          </>

        )}

        {message && (

          <p
            className="record-success-message"
            role="status"
          >
            {message}
          </p>

        )}

        {error && !draft && (

          <p className="form-error" role="alert">
            {error}
          </p>

        )}

      </section>

      {draft && (

        <section
          ref={editorRef}
          className="home-card record-editor"
        >

          <div className="section-header">

            <h2>
              {draft.mode === 'CREATE'
                ? 'Agregar RM'
                : draft.mode === 'UPDATE'
                  ? 'Actualizar RM'
                  : 'Editar RM'}
            </h2>

            <button
              type="button"
              className="record-icon-button"
              aria-label="Cerrar editor"
              disabled={busy}
              onClick={closeEditor}
            >
              <X size={22} />
            </button>

          </div>

          <form
            className="record-form"
            onSubmit={event => void handleSave(event)}
          >

            {draft.mode === 'EDIT' && (

              <div className="record-edit-warning">

                Esta opción sirve únicamente para
                corregir un error en tu marca.
                No registrará un nuevo progreso.

              </div>

            )}

            <label htmlFor="record-exercise">
              Ejercicio
            </label>

            {draft.mode === 'CREATE' ? (

              <select
                id="record-exercise"
                value={draft.recordKey}
                disabled={busy}
                required
                onChange={event => {

                  const definition = availableRecords.find(
                    item => item.key === event.target.value
                  );

                  setDraft({
                    ...draft,
                    recordKey: definition?.key ?? '',
                  });

                  setError('');
                }}
              >

                <option value="">
                  Seleccionar ejercicio
                </option>

                {availableRecords.map(item => (

                  <option
                    key={item.key}
                    value={item.key}
                  >
                    {item.name}
                  </option>

                ))}

              </select>

            ) : (

              <input
                id="record-exercise"
                value={selectedDefinition?.name ?? ''}
                readOnly
              />

            )}

            {draft.mode === 'UPDATE' && selectedRecord && (

              <div className="record-current-mark">

                <span>RM actual</span>

                <strong>
                  {formatWeight(
                    selectedRecord.record.weightKg
                  )} kg × 1
                </strong>

                {highestWeight >
                  selectedRecord.record.weightKg && (

                  <p>
                    Debes superar tu mayor marca
                    histórica de {formatWeight(highestWeight)} kg.
                  </p>

                )}

              </div>

            )}

            <label htmlFor="record-weight">

              {draft.mode === 'UPDATE'
                ? selectedDefinition?.weighted
                  ? 'Nuevo lastre máximo (kg)'
                  : 'Nuevo RM (kg)'
                : selectedDefinition?.weighted
                  ? 'Lastre máximo (kg)'
                  : 'Peso máximo (kg)'}

            </label>

            <div className="record-weight-field">

              <input
                id="record-weight"
                type="text"
                inputMode="decimal"
                placeholder="Ingresar peso"
                value={draft.weight}
                disabled={busy}
                required
                onChange={event => {

                  const value = event.target.value;

                  if (/^\d*([.,]\d*)?$/.test(value)) {

                    setDraft({
                      ...draft,
                      weight: value,
                    });

                    setError('');
                  }
                }}
              />

              <span>× 1 rep</span>

            </div>

            {selectedDefinition?.weighted && (

              <p className="record-field-help">
                Introduce solamente el lastre,
                sin sumar tu peso corporal.
              </p>

            )}

            {canPreviewImprovement && selectedRecord && (

              <div className="record-improvement-preview">

                <TrendingUp size={22} />

                <div>

                  <span>Nueva mejora estimada</span>

                  <strong>
                    {formatComparison(
                      selectedRecord.record.weightKg,
                      parsedWeight
                    )}
                  </strong>

                </div>

              </div>

            )}

            <label htmlFor="record-date">
              Fecha del récord
            </label>

            <input
              id="record-date"
              type="date"
              min={minDate}
              max={getLocalDate()}
              value={draft.date}
              disabled={busy}
              required
              onChange={event => {

                setDraft({
                  ...draft,
                  date: event.target.value,
                });

                setError('');
              }}
            />

            {error && (

              <p className="form-error" role="alert">
                {error}
              </p>

            )}

            <button
              type="submit"
              className="primary-button full-width"
              disabled={busy || !draft.recordKey}
            >

              <Check size={18} />

              {busy
                ? 'Guardando...'
                : draft.mode === 'UPDATE'
                  ? 'Registrar nuevo RM'
                  : draft.mode === 'EDIT'
                    ? 'Guardar corrección'
                    : 'Guardar RM'}

            </button>

            <button
              type="button"
              className="secondary-button full-width"
              disabled={busy}
              onClick={closeEditor}
            >
              Cancelar
            </button>

          </form>

        </section>

      )}

      {confirmation && (

        <ConfirmationDialog
          data={confirmation}
          onCancel={() => setConfirmation(null)}
          onConfirm={confirmAction}
        />

      )}

    </section>
  );
}