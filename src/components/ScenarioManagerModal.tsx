import React, { useState } from 'react';
import { UI_COPY, tText, tV3 } from '../calendar/i18n';
import { IconPlus } from '../calendar/icons';
import { CalendarState, DemoScenario, RoleId } from '../calendar/types';
import { ConfirmDialog } from './ConfirmDialog';
import { ModalShell } from './CreateModals';

interface ScenarioManagerModalProps {
  state: CalendarState;
  isMinimized?: boolean;
  onMinimize?: () => void;
  zIndex?: number;
  onClose: () => void;
  onCreate: (name: string, description: string, targetRole?: RoleId) => void;
  onSaveCurrent: (name: string, description: string) => void;
  onUpdate: (scenarioId: string, name: string, description: string) => void;
  onDuplicate: (scenarioId: string) => void;
  onDelete: (scenarioId: string) => void;
  onRestoreBuiltIns: () => void;
  onLaunch: (scenarioId: string) => void;
}

export const ScenarioManagerModal: React.FC<ScenarioManagerModalProps> = ({
  state,
  isMinimized,
  onMinimize,
  zIndex,
  onClose,
  onCreate,
  onSaveCurrent,
  onUpdate,
  onDuplicate,
  onDelete,
  onRestoreBuiltIns,
  onLaunch,
}) => {
  const lang = state.language;
  const [formMode, setFormMode] = useState<
    null | { kind: 'create' } | { kind: 'save-current' } | { kind: 'edit'; scenario: DemoScenario }
  >(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [targetRole, setTargetRole] = useState<RoleId | ''>('');
  const [deleteTarget, setDeleteTarget] = useState<DemoScenario | null>(null);

  const openCreate = () => {
    setFormMode({ kind: 'create' });
    setName('');
    setDescription('');
    setTargetRole('');
  };

  const openSaveCurrent = () => {
    setFormMode({ kind: 'save-current' });
    setName('');
    setDescription('');
    setTargetRole('');
  };

  const openEdit = (sc: DemoScenario) => {
    setFormMode({ kind: 'edit', scenario: sc });
    setName(tText(sc.name, lang));
    setDescription(tText(sc.description, lang));
    setTargetRole(sc.targetRole ?? '');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !formMode) return;
    if (formMode.kind === 'create') {
      onCreate(name.trim(), description.trim(), targetRole || undefined);
    } else if (formMode.kind === 'save-current') {
      onSaveCurrent(name.trim(), description.trim());
    } else {
      onUpdate(formMode.scenario.id, name.trim(), description.trim());
    }
    setFormMode(null);
  };

  return (
    <>
      <ModalShell
        title={tText(UI_COPY.manageScenariosBtn, lang)}
        closeLabel={tText(UI_COPY.close, lang)}
        minimizeLabel={tV3('minimize', lang)}
        isMinimized={isMinimized}
        onMinimize={onMinimize}
        zIndex={zIndex}
        onClose={onClose}
        wide
      >
        <div className="flex flex-col gap-5">
          {/* Clear separation between demo scenarios and personal calendars */}
          <div
            className="p-3.5 rounded-xl border text-xs leading-relaxed"
            style={{
              backgroundColor: 'var(--mc-apricot-soft)',
              borderColor: 'rgba(229, 140, 82, 0.5)',
              color: 'var(--mc-apricot-ink)',
            }}
          >
            {tText(UI_COPY.scenarioDistinctBanner, lang)}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={openCreate}
              className="mc-interactive min-h-[44px] px-3.5 rounded-lg text-xs font-semibold flex items-center gap-1.5"
              style={{ backgroundColor: 'var(--mc-teal)', color: '#FFFDF8' }}
            >
              <IconPlus size={15} />
              <span>{tText(UI_COPY.createScenarioTitle, lang)}</span>
            </button>
            <button
              type="button"
              onClick={openSaveCurrent}
              className="mc-interactive min-h-[44px] px-3.5 rounded-lg text-xs font-semibold border mc-hairline hover:bg-[#EFE9DC]"
              style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
            >
              {tText(UI_COPY.saveCurrentAsScenario, lang)}
            </button>
            <button
              type="button"
              onClick={onRestoreBuiltIns}
              className="mc-interactive min-h-[44px] px-3.5 rounded-lg text-xs font-semibold border mc-hairline hover:bg-[#EFE9DC]"
              style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink-muted)' }}
            >
              {tText(UI_COPY.restoreOriginalScenarios, lang)}
            </button>
          </div>

          {formMode && (
            <form
              onSubmit={handleSubmit}
              className="p-4 rounded-xl border mc-hairline flex flex-col gap-3"
              style={{ backgroundColor: 'var(--mc-surface)' }}
            >
              <h3 className="mc-serif text-base font-semibold" style={{ color: 'var(--mc-ink)' }}>
                {formMode.kind === 'create'
                  ? tText(UI_COPY.createScenarioTitle, lang)
                  : formMode.kind === 'save-current'
                    ? tText(UI_COPY.saveCurrentAsScenario, lang)
                    : tText(UI_COPY.editLabel, lang)}
              </h3>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold" style={{ color: 'var(--mc-ink)' }}>
                  {tText(UI_COPY.scenarioNameLabel, lang)}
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
                  {tText(UI_COPY.scenarioDescriptionLabel, lang)}
                </span>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="p-3 rounded-lg border mc-hairline text-sm"
                  style={{ backgroundColor: 'var(--mc-ivory)', color: 'var(--mc-ink)' }}
                />
              </label>
              {formMode.kind === 'create' && (
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold" style={{ color: 'var(--mc-ink)' }}>
                    {tText(UI_COPY.demoSimulationLabel, lang)}
                  </span>
                  <select
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value as RoleId | '')}
                    className="min-h-[44px] px-3 rounded-lg border mc-hairline text-sm"
                    style={{ backgroundColor: 'var(--mc-ivory)', color: 'var(--mc-ink)' }}
                  >
                    <option value="">—</option>
                    {(['alex', 'maya', 'nora', 'visitor'] as RoleId[]).map((rk) => (
                      <option key={rk} value={rk}>
                        {state.people[rk]?.name ?? rk}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setFormMode(null)}
                  className="mc-interactive min-h-[44px] px-4 rounded-lg text-xs font-semibold border mc-hairline"
                  style={{ backgroundColor: 'var(--mc-ivory)', color: 'var(--mc-ink)' }}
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

          {/* Scenario List */}
          <div className="divide-y mc-hairline border-y mc-hairline">
            {state.scenarios.map((sc) => {
              const isActive = state.activeScenarioId === sc.id;
              return (
                <div key={sc.id} className="py-3.5 flex flex-col gap-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold" style={{ color: 'var(--mc-ink)' }}>
                        {tText(sc.name, lang)}
                      </div>
                      <div className="text-xs mt-0.5" style={{ color: 'var(--mc-ink-muted)' }}>
                        {sc.kind === 'built-in'
                          ? tText(UI_COPY.builtInScenarioTag, lang)
                          : tText(UI_COPY.customScenarioTag, lang)}
                        {isActive ? ' · Active' : ''}
                      </div>
                      <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--mc-ink-muted)' }}>
                        {tText(sc.description, lang)}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onLaunch(sc.id);
                        onClose();
                      }}
                      className="mc-interactive min-h-[40px] px-3 rounded-lg text-xs font-semibold"
                      style={{ backgroundColor: 'var(--mc-teal)', color: '#FFFDF8' }}
                    >
                      {tText(UI_COPY.openScenarioBtn, lang)}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(sc)}
                      className="mc-interactive min-h-[40px] px-3 rounded-lg border mc-hairline text-xs font-semibold hover:bg-[#EFE9DC]"
                      style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
                    >
                      {tText(UI_COPY.editLabel, lang)}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDuplicate(sc.id)}
                      className="mc-interactive min-h-[40px] px-3 rounded-lg border mc-hairline text-xs font-semibold hover:bg-[#EFE9DC]"
                      style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
                    >
                      {tText(UI_COPY.duplicateLabel, lang)}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(sc)}
                      className="mc-interactive min-h-[40px] px-3 rounded-lg border text-xs font-semibold hover:bg-[#FDECEC]"
                      style={{
                        backgroundColor: 'var(--mc-surface)',
                        color: 'var(--mc-danger)',
                        borderColor: 'rgba(155, 44, 44, 0.35)',
                      }}
                    >
                      {tText(UI_COPY.deleteLabel, lang)}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </ModalShell>

      {deleteTarget && (
        <ConfirmDialog
          title={tText(UI_COPY.confirmDeleteScenarioTitle, lang)}
          body={`${tText(deleteTarget.name, lang)}: ${tText(UI_COPY.confirmDeleteScenarioBody, lang)}`}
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
