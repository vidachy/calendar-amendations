import React, { useState } from 'react';
import { UI_COPY, tText, tV3 } from '../calendar/i18n';
import { CalendarSymbol, IconLock, IconPlus } from '../calendar/icons';
import { SimulatedQrCode } from '../calendar/qr';
import { canManageMembers, getMemberCalendarRole } from '../calendar/selectors';
import {
  BilingualText,
  CalendarMemberRole,
  CalendarState,
  InviteStatus,
  MemberId,
} from '../calendar/types';
import { ModalShell } from './CreateModals';

const ASSIGNABLE_ROLES: CalendarMemberRole[] = [
  'administrator',
  'coordinator',
  'editor',
  'participant',
  'guest',
];

const ROLE_COPY: Record<CalendarMemberRole, BilingualText> = {
  owner: UI_COPY.roleOwner,
  administrator: UI_COPY.roleAdministrator,
  coordinator: UI_COPY.roleCoordinator,
  editor: UI_COPY.roleEditor,
  participant: UI_COPY.roleParticipant,
  guest: UI_COPY.roleGuest,
};

const INVITE_STATUS_COPY: Record<InviteStatus, BilingualText> = {
  pending: UI_COPY.invitePending,
  accepted: UI_COPY.inviteAccepted,
  declined: UI_COPY.inviteDeclined,
  expired: UI_COPY.inviteExpired,
  revoked: UI_COPY.inviteRevoked,
};

const STATUS_INK: Record<InviteStatus, string> = {
  pending: 'var(--mc-apricot-ink)',
  accepted: 'var(--mc-teal)',
  declined: 'var(--mc-ink-muted)',
  expired: 'var(--mc-ink-muted)',
  revoked: 'var(--mc-danger)',
};

interface InvitationsModalProps {
  state: CalendarState;
  isMinimized?: boolean;
  onMinimize?: () => void;
  zIndex?: number;
  onClose: () => void;
  onAddFictionalMember: (name: string, email: string, username: string) => void;
  onInviteMembers: (calendarId: string, memberIds: MemberId[], role: CalendarMemberRole) => void;
  onAccept: (calendarId: string, memberId: MemberId) => void;
  onDecline: (calendarId: string, memberId: MemberId) => void;
  onExpire: (calendarId: string, memberId: MemberId) => void;
  onRevoke: (calendarId: string, memberId: MemberId) => void;
  onResend: (calendarId: string, memberId: MemberId) => void;
  onChangeMemberRole: (calendarId: string, memberId: MemberId, role: CalendarMemberRole) => void;
  onRemoveMember: (calendarId: string, memberId: MemberId) => void;
  onLeave: (calendarId: string, memberId: MemberId) => void;
}

export const InvitationsModal: React.FC<InvitationsModalProps> = ({
  state,
  isMinimized,
  onMinimize,
  zIndex,
  onClose,
  onAddFictionalMember,
  onInviteMembers,
  onAccept,
  onDecline,
  onExpire,
  onRevoke,
  onResend,
  onChangeMemberRole,
  onRemoveMember,
  onLeave,
}) => {
  const lang = state.language;
  const role = state.currentRole;

  const manageable =
    role === 'visitor'
      ? []
      : state.calendars.filter(
          (c) =>
            !c.isArchived &&
            (c.ownerId === role ||
              c.memberIds.includes(role) ||
              c.invites.some((i) => i.memberId === role))
        );

  // Add new fictional member form
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [showAddMember, setShowAddMember] = useState(false);

  // Per-calendar invite builder state
  const [searchByCal, setSearchByCal] = useState<Record<string, string>>({});
  const [selectedByCal, setSelectedByCal] = useState<Record<string, MemberId[]>>({});
  const [roleByCal, setRoleByCal] = useState<Record<string, CalendarMemberRole>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [openQrKey, setOpenQrKey] = useState<Record<string, boolean>>({});

  const allPeopleIds = Object.keys(state.people).filter((id) => id !== 'visitor');

  const handleCopyLink = (key: string, link: string) => {
    try {
      void navigator.clipboard?.writeText(link);
    } catch {
      // Clipboard may be unavailable inside restricted iframes; still show visual confirmation
    }
    setCopiedKey(key);
    setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1800);
  };

  const toggleCandidate = (calId: string, memberId: MemberId) => {
    setSelectedByCal((prev) => {
      const curr = prev[calId] ?? [];
      const exists = curr.includes(memberId);
      return {
        ...prev,
        [calId]: exists ? curr.filter((x) => x !== memberId) : [...curr, memberId],
      };
    });
  };

  const handleAddMemberSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddFictionalMember(newName.trim(), newEmail.trim(), newUsername.trim());
    setNewName('');
    setNewEmail('');
    setNewUsername('');
    setShowAddMember(false);
  };

  return (
    <ModalShell
      title={tText(UI_COPY.accessModalTitle, lang)}
      closeLabel={tText(UI_COPY.close, lang)}
      minimizeLabel={tV3('minimize', lang)}
      isMinimized={isMinimized}
      onMinimize={onMinimize}
      zIndex={zIndex}
      onClose={onClose}
      wide
    >
      <div className="flex flex-col gap-5">
        {/* Offline simulation disclaimer */}
        <div
          className="p-3 rounded-xl border mc-hairline flex items-start gap-2.5 text-xs leading-relaxed"
          style={{ backgroundColor: 'var(--mc-ivory-strong)', color: 'var(--mc-ink-muted)' }}
        >
          <IconLock size={15} className="shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold" style={{ color: 'var(--mc-ink)' }}>
              {tText(UI_COPY.simulatedInviteDisclaimer, lang)}
            </div>
            <p className="mt-0.5">{tText(UI_COPY.accessModalIntro, lang)}</p>
          </div>
        </div>

        {/* Add new fictional member dynamically */}
        {role !== 'visitor' && (
          <section
            className="p-3.5 rounded-xl border mc-hairline flex flex-col gap-3"
            style={{ backgroundColor: 'var(--mc-surface)' }}
          >
            <button
              type="button"
              onClick={() => setShowAddMember((v) => !v)}
              className="mc-interactive min-h-[40px] flex items-center justify-between gap-2 text-xs font-semibold text-start"
              style={{ color: 'var(--mc-teal)' }}
            >
              <span className="flex items-center gap-1.5">
                <IconPlus size={15} />
                <span>{tText(UI_COPY.addFictionalMemberHeading, lang)}</span>
              </span>
              <span style={{ color: 'var(--mc-ink-muted)' }}>{showAddMember ? '−' : '+'}</span>
            </button>

            {showAddMember && (
              <form onSubmit={handleAddMemberSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder={tText(UI_COPY.memberNamePlaceholder, lang)}
                  className="min-h-[44px] px-3 rounded-lg border mc-hairline text-xs"
                  style={{ backgroundColor: 'var(--mc-ivory)', color: 'var(--mc-ink)' }}
                />
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder={tText(UI_COPY.memberEmailPlaceholder, lang)}
                  className="min-h-[44px] px-3 rounded-lg border mc-hairline text-xs"
                  style={{ backgroundColor: 'var(--mc-ivory)', color: 'var(--mc-ink)' }}
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    placeholder={tText(UI_COPY.memberUsernamePlaceholder, lang)}
                    className="flex-1 min-w-0 min-h-[44px] px-3 rounded-lg border mc-hairline text-xs"
                    style={{ backgroundColor: 'var(--mc-ivory)', color: 'var(--mc-ink)' }}
                  />
                  <button
                    type="submit"
                    className="mc-interactive min-h-[44px] px-3.5 rounded-lg text-xs font-semibold shrink-0"
                    style={{ backgroundColor: 'var(--mc-teal)', color: '#FFFDF8' }}
                  >
                    {tText(UI_COPY.addMemberBtn, lang)}
                  </button>
                </div>
              </form>
            )}
          </section>
        )}

        {manageable.length === 0 ? (
          <p className="text-sm" style={{ color: 'var(--mc-ink-muted)' }}>
            {tText(UI_COPY.noSharedCalendarsManage, lang)}
          </p>
        ) : (
          <div className="flex flex-col gap-5">
            {manageable.map((cal) => {
              const canManage = canManageMembers(cal, role);
              const query = (searchByCal[cal.id] ?? '').trim().toLowerCase();
              const availableCandidates = allPeopleIds
                .filter((id) => !cal.memberIds.includes(id))
                .filter((id) => {
                  if (!query) return true;
                  const p = state.people[id];
                  if (!p) return false;
                  return (
                    p.name.toLowerCase().includes(query) ||
                    (p.email ?? '').toLowerCase().includes(query) ||
                    (p.username ?? '').toLowerCase().includes(query)
                  );
                });
              const selectedList = selectedByCal[cal.id] ?? [];
              const inviteRole = roleByCal[cal.id] ?? 'participant';

              return (
                <section
                  key={cal.id}
                  className="p-4 rounded-xl border mc-hairline flex flex-col gap-4"
                  style={{ backgroundColor: 'var(--mc-surface)' }}
                >
                  <div className="flex items-start gap-2.5">
                    <span
                      className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                      style={{ backgroundColor: cal.softBg, color: cal.textColor }}
                    >
                      <CalendarSymbol symbol={cal.symbol} size={15} />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold" style={{ color: 'var(--mc-ink)' }}>
                        {tText(cal.name, lang)}
                      </h3>
                      <div className="text-xs" style={{ color: 'var(--mc-ink-muted)' }}>
                        {tText(UI_COPY.privacyOwnerLabel, lang)}: {state.people[cal.ownerId]?.name ?? cal.ownerId}
                        {' · '}
                        {cal.memberIds.length} {tText(UI_COPY.membersLabel, lang)}
                      </div>
                    </div>
                  </div>

                  {/* Current members with roles, remove, and leave */}
                  <div className="flex flex-col gap-1.5">
                    <div className="text-xs font-semibold" style={{ color: 'var(--mc-ink-muted)' }}>
                      {tText(UI_COPY.membersLabel, lang)}
                    </div>
                    <ul className="divide-y mc-hairline">
                      {cal.memberIds.map((mId) => {
                        const person = state.people[mId];
                        const isCalOwner = mId === cal.ownerId;
                        const mRole = isCalOwner
                          ? 'owner'
                          : cal.memberRoles?.[mId] ?? getMemberCalendarRole(cal, role) ?? 'participant';

                        return (
                          <li
                            key={mId}
                            className="py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
                          >
                            <div className="min-w-0">
                              <div className="font-medium truncate" style={{ color: 'var(--mc-ink)' }}>
                                {person?.name ?? mId}
                              </div>
                              {(person?.username || person?.email) && (
                                <div className="text-[11px] truncate" style={{ color: 'var(--mc-ink-muted)' }}>
                                  {[person?.username ? `@${person.username}` : '', person?.email ?? '']
                                    .filter(Boolean)
                                    .join(' · ')}
                                </div>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                              {isCalOwner || !canManage ? (
                                <span
                                  className="text-xs font-semibold px-2 py-1"
                                  style={{ color: isCalOwner ? 'var(--mc-teal)' : 'var(--mc-ink-muted)' }}
                                >
                                  {tText(ROLE_COPY[mRole], lang)}
                                </span>
                              ) : (
                                <select
                                  aria-label={`${tText(UI_COPY.roleLabel, lang)} ${person?.name ?? mId}`}
                                  value={mRole}
                                  onChange={(e) =>
                                    onChangeMemberRole(
                                      cal.id,
                                      mId,
                                      e.target.value as CalendarMemberRole
                                    )
                                  }
                                  className="min-h-[36px] px-2 rounded border mc-hairline text-xs"
                                  style={{ backgroundColor: 'var(--mc-ivory)', color: 'var(--mc-ink)' }}
                                >
                                  {ASSIGNABLE_ROLES.map((rk) => (
                                    <option key={rk} value={rk}>
                                      {tText(ROLE_COPY[rk], lang)}
                                    </option>
                                  ))}
                                </select>
                              )}

                              {!isCalOwner && canManage && (
                                <button
                                  type="button"
                                  onClick={() => onRemoveMember(cal.id, mId)}
                                  className="mc-interactive min-h-[36px] px-2.5 rounded border mc-hairline font-semibold hover:bg-[#FDECEC]"
                                  style={{ color: 'var(--mc-danger)', backgroundColor: 'var(--mc-ivory)' }}
                                >
                                  {tText(UI_COPY.remove, lang)}
                                </button>
                              )}

                              {!isCalOwner && (mId === role || canManage) && (
                                <button
                                  type="button"
                                  onClick={() => onLeave(cal.id, mId)}
                                  className="mc-interactive min-h-[36px] px-2.5 rounded border mc-hairline font-semibold hover:bg-[#EFE9DC]"
                                  style={{ color: 'var(--mc-ink-muted)', backgroundColor: 'var(--mc-ivory)' }}
                                >
                                  {mId === role
                                    ? tText(UI_COPY.leave, lang)
                                    : tText(UI_COPY.simulateLeave, lang)}
                                </button>
                              )}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  {/* Invitations list (all 5 statuses + simulated link & offline QR) */}
                  {cal.invites.length > 0 && (
                    <div className="flex flex-col gap-2 pt-2 border-t mc-hairline">
                      <div className="text-xs font-semibold" style={{ color: 'var(--mc-ink-muted)' }}>
                        {tText(UI_COPY.pendingInvitesLabel, lang)}
                      </div>
                      <ul className="flex flex-col gap-2.5">
                        {cal.invites.map((inv) => {
                          const key = `${cal.id}:${inv.memberId}`;
                          const qrVisible = Boolean(openQrKey[key]);
                          const person = state.people[inv.memberId];

                          return (
                            <li
                              key={key}
                              className="p-3 rounded-lg border mc-hairline flex flex-col gap-2 text-xs"
                              style={{ backgroundColor: 'var(--mc-ivory)' }}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="min-w-0">
                                  <span className="font-semibold" style={{ color: 'var(--mc-ink)' }}>
                                    {person?.name ?? inv.memberId}
                                  </span>
                                  <span className="ms-2" style={{ color: 'var(--mc-ink-muted)' }}>
                                    {tText(ROLE_COPY[inv.role ?? 'participant'], lang)}
                                  </span>
                                </div>
                                <span className="font-semibold" style={{ color: STATUS_INK[inv.status] }}>
                                  {tText(INVITE_STATUS_COPY[inv.status], lang)}
                                  {inv.resentCount ? ` (${inv.resentCount}×)` : ''}
                                </span>
                              </div>

                              {/* Status action controls */}
                              <div className="flex flex-wrap gap-1.5">
                                {inv.status === 'pending' && (canManage || inv.memberId === role) && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => onAccept(cal.id, inv.memberId)}
                                      className="mc-interactive min-h-[36px] px-2.5 rounded font-semibold"
                                      style={{ backgroundColor: 'var(--mc-teal)', color: '#FFFDF8' }}
                                    >
                                      {tText(UI_COPY.accept, lang)}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => onDecline(cal.id, inv.memberId)}
                                      className="mc-interactive min-h-[36px] px-2.5 rounded border mc-hairline font-semibold"
                                      style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
                                    >
                                      {tText(UI_COPY.decline, lang)}
                                    </button>
                                  </>
                                )}
                                {inv.status === 'pending' && canManage && (
                                  <button
                                    type="button"
                                    onClick={() => onExpire(cal.id, inv.memberId)}
                                    className="mc-interactive min-h-[36px] px-2.5 rounded border mc-hairline font-semibold"
                                    style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink-muted)' }}
                                  >
                                    {tText(UI_COPY.markExpiredLabel, lang)}
                                  </button>
                                )}
                                {canManage && inv.status !== 'accepted' && (
                                  <button
                                    type="button"
                                    onClick={() => onResend(cal.id, inv.memberId)}
                                    className="mc-interactive min-h-[36px] px-2.5 rounded border mc-hairline font-semibold"
                                    style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-teal)' }}
                                  >
                                    {tText(UI_COPY.resendLabel, lang)}
                                  </button>
                                )}
                                {canManage && inv.status !== 'revoked' && (
                                  <button
                                    type="button"
                                    onClick={() => onRevoke(cal.id, inv.memberId)}
                                    className="mc-interactive min-h-[36px] px-2.5 rounded border mc-hairline font-semibold hover:bg-[#FDECEC]"
                                    style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-danger)' }}
                                  >
                                    {tText(UI_COPY.revoke, lang)}
                                  </button>
                                )}
                                {inv.qrPayload && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setOpenQrKey((prev) => ({ ...prev, [key]: !prev[key] }))
                                    }
                                    className="mc-interactive min-h-[36px] px-2.5 rounded border mc-hairline font-semibold"
                                    style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
                                  >
                                    {tText(UI_COPY.qrCodeLabel, lang)}
                                  </button>
                                )}
                              </div>

                              {/* Simulated Invite Link & Offline QR */}
                              {inv.inviteLink && (
                                <div className="flex flex-wrap items-center gap-2 pt-1 border-t mc-hairline">
                                  <span
                                    className="text-[11px] font-mono break-all flex-1 min-w-[160px]"
                                    style={{ color: 'var(--mc-ink-muted)' }}
                                  >
                                    {tText(UI_COPY.inviteLinkLabel, lang)}: {inv.inviteLink}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleCopyLink(key, inv.inviteLink!)}
                                    className="mc-interactive min-h-[34px] px-2.5 rounded border mc-hairline text-[11px] font-semibold"
                                    style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-teal)' }}
                                  >
                                    {copiedKey === key
                                      ? tText(UI_COPY.copiedLabel, lang)
                                      : tText(UI_COPY.copyLinkLabel, lang)}
                                  </button>
                                </div>
                              )}

                              {qrVisible && inv.qrPayload && (
                                <div className="flex items-center gap-3 pt-1">
                                  <SimulatedQrCode
                                    payload={inv.qrPayload}
                                    size={92}
                                    label={`${tText(UI_COPY.qrCodeLabel, lang)} ${person?.name ?? inv.memberId}`}
                                  />
                                  <div className="text-[11px] leading-relaxed" style={{ color: 'var(--mc-ink-muted)' }}>
                                    <div className="font-semibold" style={{ color: 'var(--mc-ink)' }}>
                                      {tText(UI_COPY.qrCodeLabel, lang)}
                                    </div>
                                    <div className="font-mono break-all">{inv.qrPayload}</div>
                                    <div>{tText(UI_COPY.simulatedInviteDisclaimer, lang)}</div>
                                  </div>
                                </div>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}

                  {/* Former members */}
                  {cal.leftMemberIds.length > 0 && (
                    <div className="text-xs pt-2 border-t mc-hairline" style={{ color: 'var(--mc-ink-muted)' }}>
                      {tText(UI_COPY.leftMembersLabel, lang)}:{' '}
                      {cal.leftMemberIds.map((id) => state.people[id]?.name ?? id).join(', ')}
                    </div>
                  )}

                  {/* Search & multi-select invite builder */}
                  {canManage && (
                    <div className="flex flex-col gap-2.5 pt-3 border-t mc-hairline">
                      <div className="flex flex-wrap gap-2">
                        <input
                          type="search"
                          value={searchByCal[cal.id] ?? ''}
                          onChange={(e) =>
                            setSearchByCal((prev) => ({ ...prev, [cal.id]: e.target.value }))
                          }
                          placeholder={tText(UI_COPY.searchMembersPlaceholder, lang)}
                          className="flex-1 min-w-[180px] min-h-[44px] px-3 rounded-lg border mc-hairline text-xs"
                          style={{ backgroundColor: 'var(--mc-ivory)', color: 'var(--mc-ink)' }}
                        />
                        <select
                          aria-label={tText(UI_COPY.roleLabel, lang)}
                          value={inviteRole}
                          onChange={(e) =>
                            setRoleByCal((prev) => ({
                              ...prev,
                              [cal.id]: e.target.value as CalendarMemberRole,
                            }))
                          }
                          className="min-h-[44px] px-3 rounded-lg border mc-hairline text-xs"
                          style={{ backgroundColor: 'var(--mc-ivory)', color: 'var(--mc-ink)' }}
                        >
                          {ASSIGNABLE_ROLES.map((rk) => (
                            <option key={rk} value={rk}>
                              {tText(ROLE_COPY[rk], lang)}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="text-[11px]" style={{ color: 'var(--mc-ink-muted)' }}>
                        {tText(UI_COPY.selectMultipleHint, lang)}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-40 overflow-y-auto">
                        {availableCandidates.map((mId) => {
                          const p = state.people[mId];
                          const checked = selectedList.includes(mId);
                          return (
                            <label
                              key={mId}
                              className="flex items-center gap-2 min-h-[40px] px-2.5 rounded-lg border mc-hairline cursor-pointer text-xs"
                              style={{
                                backgroundColor: checked ? 'var(--mc-mint-soft)' : 'var(--mc-ivory)',
                                color: 'var(--mc-ink)',
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleCandidate(cal.id, mId)}
                                className="w-4 h-4 accent-[#00645C] shrink-0"
                              />
                              <span className="min-w-0 truncate">
                                <span className="font-medium">{p?.name ?? mId}</span>
                                {p?.username && (
                                  <span className="ms-1 text-[11px]" style={{ color: 'var(--mc-ink-muted)' }}>
                                    @{p.username}
                                  </span>
                                )}
                              </span>
                            </label>
                          );
                        })}
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="button"
                          disabled={selectedList.length === 0}
                          onClick={() => {
                            onInviteMembers(cal.id, selectedList, inviteRole);
                            setSelectedByCal((prev) => ({ ...prev, [cal.id]: [] }));
                          }}
                          className="mc-interactive min-h-[44px] px-4 rounded-lg text-xs font-semibold disabled:opacity-45 disabled:cursor-not-allowed"
                          style={{ backgroundColor: 'var(--mc-teal)', color: '#FFFDF8' }}
                        >
                          {tText(UI_COPY.sendSimulatedInvitesBtn, lang)}
                          {selectedList.length > 0 ? ` (${selectedList.length})` : ''}
                        </button>
                      </div>
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}
      </div>
    </ModalShell>
  );
};
