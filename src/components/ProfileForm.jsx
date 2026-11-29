import { useState } from "react";
import { AVAILABLE_SKILLS, SPECIAL_CATEGORIES } from "../data/pathbridgeData";
import { formatINR } from "../utils/matcher";

export default function ProfileForm({
  profile,
  lang,
  saveFeedbackVisible,
  onFieldChange,
  onToggleSkill,
  onToggleSpecialCategory,
  onSaveProfile,
  onResetDemo,
  t
}) {
  const [mobileCollapsed, setMobileCollapsed] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveProfile();
  };

  return (
    <aside
      aria-labelledby="profileHeading"
      className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 id="profileHeading" className="font-display m-0 text-xl font-bold text-[var(--text-primary)]">
            {t("profileTitle")}
          </h2>
          <p className="mt-1 mb-0 text-xs text-[var(--text-secondary)] sm:text-sm">
            {t("profileDesc")}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setMobileCollapsed((prev) => !prev)}
          aria-expanded={!mobileCollapsed}
          className="inline-flex shrink-0 cursor-pointer items-center rounded-full border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-1 text-xs font-semibold text-[var(--text-primary)] lg:hidden"
        >
          {mobileCollapsed ? t("editProfileToggle") : "▲"}
        </button>
      </div>

      {mobileCollapsed && (
        <div className="mt-3 rounded-xl bg-[var(--bg-subtle)] px-3.5 py-2.5 text-xs font-medium text-[var(--text-secondary)] lg:hidden">
          {profile.fullName || "Student"} · {profile.educationLevel} · {formatINR(profile.annualIncome)}{" "}
          {t("perYear")} · {profile.cityTier}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className={`mt-5 ${mobileCollapsed ? "hidden lg:block" : "block"}`}
      >
        <div className="mb-4">
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]" htmlFor="fullName">
            {t("labelFullName")}
          </label>
          <input
            type="text"
            id="fullName"
            value={profile.fullName}
            onChange={(e) => onFieldChange("fullName", e.target.value)}
            placeholder={t("fullNamePlaceholder")}
            required
            className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
          />
        </div>

        <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
              htmlFor="educationLevel"
            >
              {t("labelEducation")}
            </label>
            <select
              id="educationLevel"
              value={profile.educationLevel}
              onChange={(e) => onFieldChange("educationLevel", e.target.value)}
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
            >
              <option value="School 9-12">{t("eduSchool")}</option>
              <option value="Diploma">{t("eduDiploma")}</option>
              <option value="Undergraduate">{t("eduUG")}</option>
              <option value="Postgraduate">{t("eduPG")}</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]" htmlFor="cityTier">
              {t("labelCityTier")}
            </label>
            <select
              id="cityTier"
              value={profile.cityTier}
              onChange={(e) => onFieldChange("cityTier", e.target.value)}
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
            >
              <option value="Tier-1 Metro">{t("tier1")}</option>
              <option value="Tier-2 City">{t("tier2")}</option>
              <option value="Tier-3/Rural Town">{t("tier3")}</option>
            </select>
          </div>
        </div>

        <div className="mb-5">
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]" htmlFor="annualIncome">
            {t("labelIncome")}
          </label>
          <input
            type="number"
            id="annualIncome"
            min="0"
            step="10000"
            value={profile.annualIncome}
            onChange={(e) => onFieldChange("annualIncome", Math.max(0, Number(e.target.value) || 0))}
            placeholder={t("incomePlaceholder")}
            className="font-mono-num w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
          />
          <span className="font-mono-num mt-1 block text-xs text-[var(--text-muted)]">
            {formatINR(profile.annualIncome)} {t("perYear")}
          </span>
        </div>

        <div className="mb-5">
          <div className="mb-1 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              {t("labelSpecialCategories")}
            </span>
            {(profile.specialCategories || []).length > 0 && (
              <span className="font-mono-num rounded-full bg-[var(--bg-accent-soft)] px-2 py-0.5 text-[0.7rem] font-bold text-[var(--brand-primary)]">
                {(profile.specialCategories || []).length} {t("selectedCountSuffix")}
              </span>
            )}
          </div>
          <span className="mb-2.5 block text-xs text-[var(--text-muted)]">
            {t("specialCatHint")}
          </span>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" role="group" aria-label="Special Eligibility Categories">
            {SPECIAL_CATEGORIES.map((cat) => {
              const selected = (profile.specialCategories || []).includes(cat.id);
              return (
                <label
                  key={cat.id}
                  className={`flex min-h-10 cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                    selected
                      ? "border-[var(--brand-primary)] bg-[var(--bg-accent-soft)] text-[var(--brand-primary)]"
                      : "border-[var(--border-color)] bg-[var(--bg-page)] text-[var(--text-primary)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selected}
                    onChange={() => onToggleSpecialCategory(cat.id)}
                    className="h-4 w-4 shrink-0 cursor-pointer accent-[var(--brand-primary)]"
                  />
                  <span>{lang === "hi" ? cat.hi : cat.en}</span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="mb-6">
          <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            {t("labelSkills")}
          </span>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Skills and Interests">
            {AVAILABLE_SKILLS.map((skill) => {
              const isActive = profile.skills.includes(skill.id);
              return (
                <button
                  key={skill.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => onToggleSkill(skill.id)}
                  className={`inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                    isActive
                      ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                      : "border-[var(--border-color)] bg-[var(--bg-page)] text-[var(--text-primary)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <span>{isActive ? "✓" : "+"}</span>
                  <span>{lang === "hi" ? skill.hi : skill.en}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="submit"
            className="inline-flex min-h-10 flex-1 cursor-pointer items-center justify-center rounded-full border-0 bg-[var(--brand-primary)] px-5 py-2 text-sm font-semibold text-[var(--brand-on-primary)] transition-opacity hover:opacity-90"
          >
            {t("btnSaveProfile")}
          </button>
          <button
            type="button"
            onClick={onResetDemo}
            className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] bg-transparent px-4 py-2 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
          >
            {t("btnReset")}
          </button>
        </div>

        {saveFeedbackVisible && (
          <div
            role="status"
            aria-live="polite"
            className="mt-3 rounded-xl bg-[var(--bg-success-soft)] px-3.5 py-2 text-xs font-semibold text-[var(--success)]"
          >
            {t("savedToast")}
          </div>
        )}
      </form>
    </aside>
  );
}
