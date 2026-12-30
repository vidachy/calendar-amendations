import React, { useState } from 'react';
import { UI_COPY, tText } from '../calendar/i18n';
import { getVisibleCalendars } from '../calendar/selectors';
import { CalendarState, EventRecord } from '../calendar/types';
import { ModalShell } from './CreateModals';

interface EventEditorModalProps {
  state: CalendarState;
  editingEvent?: EventRecord | null;
  onClose: () => void;
  onCreate: (payload: {
    title: string;
    calendarId: string;
    date: string;
    startTime: string;
    endTime: string;
    location: string;
    note: string;
    privateOwnerOnly: boolean;
  }) => void;
  onUpdate: (payload: {
    eventId: string;
    title: string;
    date: string;
    startTime: string;
    endTime: string;
    location: string;
    description: string;
    privateOwnerOnly: boolean;
    scope: 'single' | 'series';
  }) => void;
}

export const EventEditorModal: React.FC<EventEditorModalProps> = ({
  state,
  editingEvent = null,
  onClose,
  onCreate,
  onUpdate,
}) => {
  const lang = state.language;
  const visibleCals = getVisibleCalendars(state);
  const isEdit = Boolean(editingEvent);
  const isRecurring = Boolean(editingEvent?.seriesId);

  const [title, setTitle] = useState(editingEvent ? tText(editingEvent.title, lang) : '');
  const [calendarId, setCalendarId] = useState(
    editingEvent?.calendarLinks[0]?.calendarId ?? visibleCals[0]?.id ?? 'cal-personal'
  );
  const [date, setDate] = useState(editingEvent?.date ?? state.selectedDate);
  const [startTime, setStartTime] = useState(editingEvent?.startTime ?? '15:00');
  const [endTime, setEndTime] = useState(editingEvent?.endTime ?? '16:00');
  const [location, setLocation] = useState(editingEvent ? tText(editingEvent.location, lang) : '');
  const [description, setDescription] = useState(
    editingEvent ? tText(editingEvent.description, lang) : ''
  );
  const [privateOwnerOnly, setPrivateOwnerOnly] = useState(
    editingEvent ? Boolean(editingEvent.privateOwnerOnly) : calendarId === 'cal-personal'
  );
  const [scope, setScope] = useState<'single' | 'series'>('single');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (isEdit && editingEvent) {
      onUpdate({
        eventId: editingEvent.id,
        title,
        date,
        startTime,
        endTime,
        location,
        description,
        privateOwnerOnly,
        scope: isRecurring ? scope : 'single',
      });
    } else {
      onCreate({
        title,
        calendarId,
        date,
        startTime,
        endTime,
        location,
        note: description,
        privateOwnerOnly,
      });
    }
    onClose();
  };

  return (
    <ModalShell
      title={isEdit ? tText(UI_COPY.editEvent, lang) : tText(UI_COPY.createEventTitle, lang)}
      closeLabel={tText(UI_COPY.close, lang)}
      onClose={onClose}
    >
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        {isEdit && isRecurring && (
          <fieldset
            className="p-3 rounded-xl border mc-hairline flex flex-col gap-2"
            style={{ backgroundColor: 'var(--mc-surface)' }}
          >
            <legend className="text-xs font-semibold px-1" style={{ color: 'var(--mc-ink-muted)' }}>
              {tText(UI_COPY.recurringScopePrompt, lang)}
            </legend>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ['single', UI_COPY.applyToSingleOnly],
                  ['series', UI_COPY.applyToEntireSeries],
                ] as const
              ).map(([val, label]) => {
                const active = scope === val;
                return (
                  <button
                    key={val}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setScope(val)}
                    className="mc-interactive min-h-[40px] px-3 rounded-lg border text-xs font-semibold"
                    style={{
                      backgroundColor: active ? 'var(--mc-teal)' : 'var(--mc-ivory)',
                      color: active ? '#FFFDF8' : 'var(--mc-ink)',
                      borderColor: active ? 'var(--mc-teal)' : 'var(--mc-border)',
                    }}
                  >
                    {tText(label, lang)}
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold" style={{ color: 'var(--mc-ink)' }}>
            {tText(UI_COPY.eventTitleLabel, lang)}
          </span>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="min-h-[44px] px-3 rounded-lg border mc-hairline text-sm"
            style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
          />
        </label>

        {!isEdit && (
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold" style={{ color: 'var(--mc-ink)' }}>
              {tText(UI_COPY.eventCalendarLabel, lang)}
            </span>
            <select
              value={calendarId}
              onChange={(e) => setCalendarId(e.target.value)}
              className="min-h-[44px] px-3 rounded-lg border mc-hairline text-sm"
              style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
            >
              {visibleCals.map((c) => (
                <option key={c.id} value={c.id}>
                  {tText(c.name, lang)}
                </option>
              ))}
            </select>
          </label>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold" style={{ color: 'var(--mc-ink)' }}>
              {tText(UI_COPY.eventDateLabel, lang)}
            </span>
            <input
              type="date"
              required
              disabled={isEdit && isRecurring && scope === 'series'}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="min-h-[44px] px-3 rounded-lg border mc-hairline text-sm mc-tabular disabled:opacity-55"
              style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold" style={{ color: 'var(--mc-ink)' }}>
              {tText(UI_COPY.eventStartLabel, lang)}
            </span>
            <input
              type="time"
              required
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="min-h-[44px] px-3 rounded-lg border mc-hairline text-sm mc-tabular"
              style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold" style={{ color: 'var(--mc-ink)' }}>
              {tText(UI_COPY.eventEndLabel, lang)}
            </span>
            <input
              type="time"
              required
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="min-h-[44px] px-3 rounded-lg border mc-hairline text-sm mc-tabular"
              style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
            />
          </label>
        </div>

        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold" style={{ color: 'var(--mc-ink)' }}>
            {tText(UI_COPY.eventLocationLabel, lang)}
          </span>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="min-h-[44px] px-3 rounded-lg border mc-hairline text-sm"
            style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold" style={{ color: 'var(--mc-ink)' }}>
            {tText(UI_COPY.eventNoteLabel, lang)}
          </span>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="p-3 rounded-lg border mc-hairline text-sm"
            style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
          />
        </label>

        <label className="flex items-start gap-2.5 min-h-[44px] cursor-pointer text-xs leading-relaxed">
          <input
            type="checkbox"
            checked={privateOwnerOnly}
            onChange={(e) => setPrivateOwnerOnly(e.target.checked)}
            className="mt-0.5 w-4 h-4 accent-[#00645C]"
          />
          <span style={{ color: 'var(--mc-ink)' }}>
            {tText(UI_COPY.eventSensitiveCheck, lang)}
          </span>
        </label>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="mc-interactive min-h-[44px] px-4 rounded-lg text-sm font-semibold border mc-hairline"
            style={{ color: 'var(--mc-ink)', backgroundColor: 'var(--mc-surface)' }}
          >
            {tText(UI_COPY.cancel, lang)}
          </button>
          <button
            type="submit"
            className="mc-interactive min-h-[44px] px-5 rounded-lg text-sm font-semibold"
            style={{ backgroundColor: 'var(--mc-teal)', color: '#FFFDF8' }}
          >
            {tText(UI_COPY.save, lang)}
          </button>
        </div>
      </form>
    </ModalShell>
  );
};
