import React, { useMemo, useState } from 'react';
import { UI_COPY, tText, tV3 } from '../calendar/i18n';
import { CalendarSymbol, IconPlus } from '../calendar/icons';
import {
  canDeleteOrTransferCalendar,
  canEditCalendar,
  canLeaveCalendar,
  getMemberCalendarRole,
  getVisibleCalendars,
} from '../calendar/selectors';
import {
  BilingualText,
  CalendarDefinition,
  CalendarMemberRole,
  CalendarState,
  CalendarSymbolId,
  MemberId,
} from '../calendar/types';
import { ConfirmDialog } from './ConfirmDialog';
import { CALENDAR_PRESETS, ModalShell, SYMBOL_OPTIONS } from './CreateModals';

const MEMBER_ROLE_COPY: Record<CalendarMemberRole, BilingualText> = {
  owner: UI_COPY.roleOwner,
  administrator: UI_COPY.roleAdministrator,
  coordinator: UI_COPY.roleCoordinator,
  editor: UI_COPY.roleEditor,
  participant: UI_COPY.roleParticipant,
  guest: UI_COPY.roleGuest,
};

interface CalendarManagerModalProps {
  state: CalendarState;
  isMinimized?: boolean;
  onMinimize?: () => void;
  zIndex?: number;
  onClose: () => void;
  onCreate: (payload: {
    name: string;
    description: string;
    symbol: CalendarSymbolId;
    color: string;
    softBg: string;
    textColor: string;
    visibility: 'private' | 'shared' | 'public';
    isSensitive: boolean;
  }) => void;
  onUpdate: (payload: {
    calendarId: string;
    name: string;
    description: string;
    symbol: CalendarSymbolId;
    color: string;
    softBg: string;
    textColor: string;
    visibility: 'private' | 'shared' | 'public';
    isSensitive: boolean;
  }) => void;
  onDuplicate: (calendarId: string) => void;
  onArchive: (calendarId: string) => void;
  onRestore: (calendarId: string) => void;
  onToggleShowArchived: () => void;
  onDelete: (calendarId: string) => void;
  onTransferOwnership: (calendarId: string, newOwnerId: MemberId) => void;
  onLeave: (calendarId: string, memberId: MemberId) => void;
}

export const CalendarManagerModal: React.FC<CalendarManagerModalProps> = ({
  state,
  isMinimized,
  onMinimize,
  zIndex,
  onClose,
  onCreate,
  onUpdate,
  onDuplicate,
  onArchive,
  onRestore,
  onToggleShowArchived,
  onDelete,
  onTransferOwnership,
  onLeave,
}) => {
  const lang = state.language;
  const role = state.currentRole;
  const [search, setSearch] = useState('');
  const [formMode, setFormMode] = useState<null | { kind: 'create' } | { kind: 'edit'; cal: CalendarDefinition }>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [symbol, setSymbol] = useState<CalendarSymbolId>('people');
  const [presetIdx, setPresetIdx] = useState(1);
  const [visibility, setVisibility] = useState<'private' | 'shared' | 'public'>('shared');
  const [isSensitive, setIsSensitive] = useState(false);

  const [transferTarget, setTransferTarget] = useState<Record<string, MemberId>>({});
  const [deleteTarget, setDeleteTarget] = useState<CalendarDefinition | null>(null);

  const allRoleCalendars = useMemo(() => getVisibleCalendars(state, true), [state]);
  const archivedCount = allRoleCalendars.filter((c) => c.isArchived).length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allRoleCalendars.filter((cal) => {
      if (cal.isArchived && !state.showArchivedCalendars) return false;
      if (!q) return true;
      return (
        tText(cal.name, lang).toLowerCase().includes(q) ||
        tText(cal.description, lang).toLowerCase().includes(q)
      );
    });
  }, [allRoleCalendars, search, state.showArchivedCalendars, lang]);

  const openCreateForm = () => {
    setFormMode({ kind: 'create' });
    setName('');
    setDescription('');
    setSymbol('people');
    setPresetIdx(1);
    setVisibility('shared');
    setIsSensitive(false);
  };

  const openEditForm = (cal: CalendarDefinition) => {
    setFormMode({ kind: 'edit', cal });
    setName(tText(cal.name, lang));
    setDescription(tText(cal.description, lang));
    setSymbol(cal.symbol);
    const idx = CALENDAR_PRESETS.findIndex((p) => p.color === cal.color);
    setPresetIdx(idx >= 0 ? idx : 0);
    setVisibility(cal.visibility);
    setIsSensitive(Boolean(cal.isSensitivePersonal));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !formMode) return;
    const preset = CALENDAR_PRESETS[presetIdx];
    if (formMode.kind === 'create') {
      onCreate({
        name,
        description,
        symbol,
        color: preset.color,
        softBg: preset.softBg,
        textColor: preset.textColor,
        visibility,
        isSensitive,
      });
    } else {
      onUpdate({
        calendarId: formMode.cal.id,
        name,
        description,
        symbol,
        color: preset.color,
        softBg: preset.softBg,
        textColor: preset.textColor,
        visibility,
        isSensitive,
      });
    }
    setFormMode(null);
  };

  return (
    <>
      <ModalShell
        title={tText(UI_COPY.manageCalendars, lang)}
        closeLabel={tText(UI_COPY.close, lang)}
        minimizeLabel={tV3('minimize', lang)}
        isMinimized={isMinimized}
        onMinimize={onMinimize}
        zIndex={zIndex}
        onClose={onClose}
        wide
      >
        <div className="flex flex-col gap-5">
          {/* Top toolbar */}
          <div className="flex flex-wrap items-center gap-2 justify-between">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`${tText(UI_COPY.searchLabel, lang)}…`}
              aria-label={tText(UI_COPY.searchLabel, lang)}
              className="flex-1 min-w-[180px] min-h-[44px] px-3 rounded-lg border mc-hairline text-sm"
              style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
            />
            {archivedCount > 0 && (
              <label className="flex items-center gap-2 min-h-[44px] px-2 text-xs font-medium cursor-pointer" style={{ color: 'var(--mc-ink-muted)' }}>
                <input
                  type="checkbox"
                  checked={state.showArchivedCalendars}
                  onChange={onToggleShowArchived}
                  className="w-4 h-4 accent-[#00645C]"
                />
                <span>
                  {tText(UI_COPY.showArchivedLabel, lang)} ({archivedCount})
                </span>
              </label>
            )}
            {role !== 'visitor' && (
              <button
                type="button"
                onClick={openCreateForm}
                className="mc-interactive min-h-[44px] px-4 rounded-lg text-xs font-semibold flex items-center gap-1.5 shrink-0"
                style={{ backgroundColor: 'var(--mc-teal)', color: '#FFFDF8' }}
              >
                <IconPlus size={15} />
                <span>{tText(UI_COPY.createCalendarTitle, lang)}</span>
              </button>
            )}
          </div>

          {/* Inline Create / Edit Form */}
          {formMode && (
            <form
              onSubmit={handleFormSubmit}
              className="p-4 rounded-xl border mc-hairline flex flex-col gap-3.5"
              style={{ backgroundColor: 'var(--mc-surface)' }}
            >
              <h3 className="mc-serif text-base font-semibold" style={{ color: 'var(--mc-ink)' }}>
                {formMode.kind === 'create'
                  ? tText(UI_COPY.createCalendarTitle, lang)
                  : tText(UI_COPY.editCalendar, lang)}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold" style={{ color: 'var(--mc-ink)' }}>
                    {tText(UI_COPY.calendarNameLabel, lang)}
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="min-h-[44px] px-3 rounded-lg border mc-hairline text-sm"
                    style={{ backgroundColor: 'var(--mc-ivory)', color: 'var(--mc-ink)' }}
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold" style={{ color: 'var(--mc-ink)' }}>
                    {tText(UI_COPY.calendarVisibilityLabel, lang)}
                  </span>
                  <select
                    value={visibility}
                    onChange={(e) => setVisibility(e.target.value as 'private' | 'shared' | 'public')}
                    className="min-h-[44px] px-3 rounded-lg border mc-hairline text-sm"
                    style={{ backgroundColor: 'var(--mc-ivory)', color: 'var(--mc-ink)' }}
                  >
                    <option value="private">{tText(UI_COPY.visibilityPrivate, lang)}</option>
                    <option value="shared">{tText(UI_COPY.visibilityShared, lang)}</option>
                    <option value="public">{tText(UI_COPY.visibilityPublic, lang)}</option>
                  </select>
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold" style={{ color: 'var(--mc-ink)' }}>
                  {tText(UI_COPY.calendarDescriptionLabel, lang)}
                </span>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="p-3 rounded-lg border mc-hairline text-sm"
                  style={{ backgroundColor: 'var(--mc-ivory)', color: 'var(--mc-ink)' }}
                />
              </label>

              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold" style={{ color: 'var(--mc-ink)' }}>
                  {tText(UI_COPY.calendarSymbolLabel, lang)}
                </span>
                <div className="flex flex-wrap gap-2">
                  {SYMBOL_OPTIONS.map((sym) => {
                    const active = symbol === sym;
                    return (
                      <button
                        key={sym}
                        type="button"
                        onClick={() => setSymbol(sym)}
                        className="mc-interactive min-h-[44px] min-w-[44px] rounded-lg border flex items-center justify-center"
                        style={{
                          backgroundColor: active ? 'var(--mc-teal)' : 'var(--mc-ivory)',
                          color: active ? '#FFFDF8' : 'var(--mc-ink)',
                          borderColor: active ? 'var(--mc-teal)' : 'var(--mc-border)',
                        }}
                        aria-label={sym}
                      >
                        <CalendarSymbol symbol={sym} size={18} />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold" style={{ color: 'var(--mc-ink)' }}>
                  {tText(UI_COPY.calendarColorLabel, lang)}
                </span>
                <div className="flex flex-wrap gap-2">
                  {CALENDAR_PRESETS.map((p, idx) => {
                    const active = presetIdx === idx;
                    return (
                      <button
                        key={p.color}
                        type="button"
                        onClick={() => setPresetIdx(idx)}
                        className="mc-interactive min-h-[44px] px-3 rounded-lg border text-xs font-semibold flex items-center gap-2"
                        style={{
                          backgroundColor: p.softBg,
                          color: p.textColor,
                          borderColor: active ? p.color : 'transparent',
                          boxShadow: active ? `0 0 0 2px ${p.color}` : 'none',
                        }}
                      >
                        <CalendarSymbol symbol={symbol} size={14} />
                        <span>{tText(p.label, lang)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="flex items-start gap-2.5 min-h-[40px] cursor-pointer text-xs leading-relaxed">
                <input
                  type="checkbox"
                  checked={isSensitive}
                  onChange={(e) => setIsSensitive(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#00645C]"
                />
                <span style={{ color: 'var(--mc-ink)' }}>
                  {tText(UI_COPY.calendarSensitiveLabel, lang)}
                </span>
              </label>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setFormMode(null)}
                  className="mc-interactive min-h-[44px] px-4 rounded-lg text-xs font-semibold border mc-hairline"
                  style={{ color: 'var(--mc-ink)', backgroundColor: 'var(--mc-ivory)' }}
                >
                  {tText(UI_COPY.cancel, lang)}
                </button>
                <button
                  type="submit"
                  className="mc-interactive min-h-[44px] px-4 rounded-lg text-xs font-semibold"
                  style={{ backgroundColor: 'var(--mc-teal)', color: '#FFFDF8' }}
                >
                  {tText(UI_COPY.save, lang)}
                </button>
              </div>
            </form>
          )}

          {/* Calendar List */}
          <div className="divide-y mc-hairline border-y mc-hairline">
            {filtered.map((cal) => {
              const myRole = getMemberCalendarRole(cal, role);
              const editable = canEditCalendar(cal, role);
              const ownerActions = canDeleteOrTransferCalendar(cal, role);
              const leavable = canLeaveCalendar(cal, role);
              const transferCandidates = Object.keys(state.people).filter(
                (id) => id !== 'visitor' && id !== cal.ownerId
              );
              const chosenTransfer =
                transferTarget[cal.id] && transferCandidates.includes(transferTarget[cal.id])
                  ? transferTarget[cal.id]
                  : transferCandidates[0];
              const visLabel =
                cal.visibility === 'private'
                  ? tText(UI_COPY.visibilityPrivate, lang)
                  : cal.visibility === 'shared'
                    ? tText(UI_COPY.visibilityShared, lang)
                    : tText(UI_COPY.visibilityPublic, lang);

              return (
                <div key={cal.id} className="py-4 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <span
                        className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                        style={{ backgroundColor: cal.softBg, color: cal.textColor }}
                      >
                        <CalendarSymbol symbol={cal.symbol} size={16} />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <h3 className="text-sm font-semibold" style={{ color: 'var(--mc-ink)' }}>
                            {tText(cal.name, lang)}
                          </h3>
                          {cal.isArchived && (
                            <span className="text-xs font-semibold" style={{ color: 'var(--mc-apricot-ink)' }}>
                              · {tText(UI_COPY.archivedLabel, lang)}
                            </span>
                          )}
                        </div>
                        <div className="text-xs mt-0.5" style={{ color: 'var(--mc-ink-muted)' }}>
                          {visLabel} · {tText(UI_COPY.privacyOwnerLabel, lang)}:{' '}
                          {state.people[cal.ownerId]?.name ?? cal.ownerId} · {cal.memberIds.length}
                          {myRole ? ` · ${tText(MEMBER_ROLE_COPY[myRole], lang)}` : ''}
                        </div>
                        <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--mc-ink-muted)' }}>
                          {tText(cal.description, lang)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Per-calendar actions */}
                  {role !== 'visitor' && (
                    <div className="flex flex-wrap items-center gap-2">
                      {editable && (
                        <button
                          type="button"
                          onClick={() => openEditForm(cal)}
                          className="mc-interactive min-h-[40px] px-3 rounded-lg border mc-hairline text-xs font-semibold hover:bg-[#EFE9DC]"
                          style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
                        >
                          {tText(UI_COPY.editLabel, lang)}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDuplicate(cal.id)}
                        className="mc-interactive min-h-[40px] px-3 rounded-lg border mc-hairline text-xs font-semibold hover:bg-[#EFE9DC]"
                        style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
                      >
                        {tText(UI_COPY.duplicateLabel, lang)}
                      </button>
                      {editable && (
                        <button
                          type="button"
                          onClick={() => (cal.isArchived ? onRestore(cal.id) : onArchive(cal.id))}
                          className="mc-interactive min-h-[40px] px-3 rounded-lg border mc-hairline text-xs font-semibold hover:bg-[#EFE9DC]"
                          style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
                        >
                          {cal.isArchived
                            ? tText(UI_COPY.restoreLabel, lang)
                            : tText(UI_COPY.archiveLabel, lang)}
                        </button>
                      )}
                      {leavable && (
                        <button
                          type="button"
                          onClick={() => onLeave(cal.id, role)}
                          className="mc-interactive min-h-[40px] px-3 rounded-lg border mc-hairline text-xs font-semibold hover:bg-[#EFE9DC]"
                          style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink-muted)' }}
                        >
                          {tText(UI_COPY.leave, lang)}
                        </button>
                      )}
                      {ownerActions && (
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(cal)}
                          className="mc-interactive min-h-[40px] px-3 rounded-lg border text-xs font-semibold hover:bg-[#FDECEC]"
                          style={{
                            backgroundColor: 'var(--mc-surface)',
                            color: 'var(--mc-danger)',
                            borderColor: 'rgba(155, 44, 44, 0.35)',
                          }}
                        >
                          {tText(UI_COPY.deleteLabel, lang)}
                        </button>
                      )}
                    </div>
                  )}

                  {/* Ownership transfer row (owner only) */}
                  {ownerActions && transferCandidates.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <select
                        aria-label={tText(UI_COPY.transferOwnership, lang)}
                        value={chosenTransfer}
                        onChange={(e) =>
                          setTransferTarget((prev) => ({ ...prev, [cal.id]: e.target.value }))
                        }
                        className="min-h-[40px] px-2.5 rounded-lg border mc-hairline text-xs"
                        style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
                      >
                        {transferCandidates.map((id) => (
                          <option key={id} value={id}>
                            {state.people[id]?.name ?? id}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => onTransferOwnership(cal.id, chosenTransfer)}
                        className="mc-interactive min-h-[40px] px-3 rounded-lg border mc-hairline text-xs font-semibold hover:bg-[#EFE9DC]"
                        style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-teal)' }}
                      >
                        {tText(UI_COPY.transferOwnership, lang)}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </ModalShell>

      {deleteTarget && (
        <ConfirmDialog
          title={tText(UI_COPY.confirmDeleteCalendarTitle, lang)}
          body={`${tText(deleteTarget.name, lang)}: ${tText(UI_COPY.confirmDeleteCalendarBody, lang)}`}
          confirmLabel={tText(UI_COPY.deleteLabel, lang)}
          cancelLabel={tText(UI_COPY.cancel, lang)}
          onConfirm={() => {
            onDelete(deleteTarget.id);
            setDeleteTarget(null);
          }}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </>
  );
};
