import { useEffect, useRef, useState } from "react";
import { MENTOR_MODES, MENTOR_SLOTS } from "../data/pathbridgeData";

export default function MentorModal({ opportunity, lang, onClose, onConfirm, t }) {
  const [slot, setSlot] = useState(MENTOR_SLOTS[0]);
  const [callMode, setCallMode] = useState(MENTOR_MODES[0]);
  const [note, setNote] = useState("");
  const slotRef = useRef(null);

  useEffect(() => {
    if (!opportunity) return;
    setSlot(MENTOR_SLOTS[0]);
    setCallMode(MENTOR_MODES[0]);
    setNote("");
    slotRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [opportunity, onClose]);

  if (!opportunity) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirm({
      opportunityId: opportunity.id,
      slot,
      callMode,
      note: note.trim()
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div className="w-full max-w-[460px] rounded-t-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 shadow-2xl high-contrast:shadow-none sm:rounded-2xl">
        <div className="mb-3 flex items-start justify-between gap-3">
          <h3 id="modalTitle" className="font-display m-0 text-lg font-bold text-[var(--text-primary)]">
            {t("modalTitle")}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full border border-[var(--border-color)] bg-transparent text-base font-bold text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
          >
            ×
          </button>
        </div>

        <div className="mb-4 rounded-xl bg-[var(--bg-subtle)] px-3.5 py-2.5 text-xs font-semibold text-[var(--text-primary)] sm:text-sm">
          {opportunity.title[lang]} · {opportunity.organization[lang]}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-3.5">
            <label className="mb-1 block text-sm font-bold text-[var(--text-primary)]" htmlFor="mentorSlot">
              {t("modalSlotLabel")}
            </label>
            <select
              ref={slotRef}
              id="mentorSlot"
              value={slot}
              onChange={(e) => setSlot(e.target.value)}
              className="w-full rounded-md border-[1.5px] border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] sm:text-base"
            >
              {MENTOR_SLOTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-3.5">
            <label className="mb-1 block text-sm font-bold text-[var(--text-primary)]" htmlFor="mentorMode">
              {t("modalModeLabel")}
            </label>
            <select
              id="mentorMode"
              value={callMode}
              onChange={(e) => setCallMode(e.target.value)}
              className="w-full rounded-md border-[1.5px] border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] sm:text-base"
            >
              {MENTOR_MODES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-4">
            <label className="mb-1 block text-sm font-bold text-[var(--text-primary)]" htmlFor="mentorNote">
              {t("modalNoteLabel")}
            </label>
            <textarea
              id="mentorNote"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t("modalNotePlaceholder")}
              className="w-full rounded-md border-[1.5px] border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] sm:text-base"
            />
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] bg-transparent px-4 py-2 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
            >
              {t("btnCancel")}
            </button>
            <button
              type="submit"
              className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full border-0 bg-[var(--brand-primary)] px-5 py-2 text-sm font-semibold text-[var(--brand-on-primary)] transition-opacity hover:opacity-90"
            >
              {t("btnConfirmBooking")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
