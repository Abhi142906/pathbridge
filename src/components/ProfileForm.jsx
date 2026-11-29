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
      className="rounded-2xl border-[1.5px] border-[var(--border-color)] bg-[var(--bg-surface)] p-4 shadow-sm high-contrast:shadow-none sm:p-5 lg:sticky lg:top-20"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 id="profileHeading" className="m-0 text-lg font-extrabold text-[var(--text-primary)]">
            {t("profileTitle")}
          </h2>
          <p className="mt-1 mb-0 text-sm text-[var(--text-secondary)]">{t("profileDesc")}</p>
        </div>

        <button
          type="button"
          onClick={() => setMobileCollapsed((prev) => !prev)}
          aria-expanded={!mobileCollapsed}
          className="inline-flex shrink-0 cursor-pointer items-center rounded-md border-[1.5px] border-[var(--border-strong)] bg-[var(--bg-subtle)] px-2.5 py-1.5 text-xs font-bold text-[var(--text-primary)] lg:hidden"
        >
          {mobileCollapsed ? t("editProfileToggle") : "▲"}
        </button>
      </div>

      {mobileCollapsed && (
        <div className="mt-3 rounded-lg border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] lg:hidden">
          {profile.fullName || "Student"} • {profile.educationLevel} • {formatINR(profile.annualIncome)}{" "}
          {t("perYear")} • {profile.cityTier}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className={`mt-4 ${mobileCollapsed ? "hidden lg:block" : "block"}`}
      >
        <div className="mb-3.5">
          <label className="mb-1 block text-sm font-bold text-[var(--text-primary)]" htmlFor="fullName">
            {t("labelFullName")}
          </label>
          <input
            type="text"
            id="fullName"
            value={profile.fullName}
            onChange={(e) => onFieldChange("fullName", e.target.value)}
            placeholder={t("fullNamePlaceholder")}
            required
            className="w-full rounded-md border-[1.5px] border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] sm:text-base"
          />
        </div>

        <div className="mb-3.5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-1">
          <div>
            <label
              className="mb-1 block text-sm font-bold text-[var(--text-primary)]"
              htmlFor="educationLevel"
            >
              {t("labelEducation")}
            </label>
            <select
              id="educationLevel"
              value={profile.educationLevel}
              onChange={(e) => onFieldChange("educationLevel", e.target.value)}
              className="w-full rounded-md border-[1.5px] border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] sm:text-base"
            >
              <option value="School 9-12">{t("eduSchool")}</option>
              <option value="Diploma">{t("eduDiploma")}</option>
              <option value="Undergraduate">{t("eduUG")}</option>
              <option value="Postgraduate">{t("eduPG")}</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-bold text-[var(--text-primary)]" htmlFor="cityTier">
              {t("labelCityTier")}
            </label>
            <select
              id="cityTier"
              value={profile.cityTier}
              onChange={(e) => onFieldChange("cityTier", e.target.value)}
              className="w-full rounded-md border-[1.5px] border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] sm:text-base"
            >
              <option value="Tier-1 Metro">{t("tier1")}</option>
              <option value="Tier-2 City">{t("tier2")}</option>
              <option value="Tier-3/Rural Town">{t("tier3")}</option>
            </select>
          </div>
        </div>

        <div className="mb-3.5">
          <label className="mb-1 block text-sm font-bold text-[var(--text-primary)]" htmlFor="annualIncome">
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
            className="w-full rounded-md border-[1.5px] border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] sm:text-base"
          />
          <span className="mt-1 block text-xs text-[var(--text-muted)]">
            {formatINR(profile.annualIncome)} {t("perYear")}
          </span>
        </div>

        <div className="mb-4">
          <span className="mb-1 block text-sm font-bold text-[var(--text-primary)]">
            {t("labelSpecialCategories")}
          </span>
          <span className="mb-2 block text-xs text-[var(--text-muted)]">
            {t("specialCatHint")}
          </span>
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-1" role="group" aria-label="Special Eligibility Categories">
            {SPECIAL_CATEGORIES.map((cat) => {
              const selected = (profile.specialCategories || []).includes(cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onToggleSpecialCategory(cat.id)}
                  className={`flex min-h-9 cursor-pointer items-center justify-between gap-2 rounded-lg border-[1.5px] px-3 py-1.5 text-left text-xs font-semibold transition-colors sm:text-[0.83rem] ${
                    selected
                      ? "border-[var(--brand-primary)] bg-[var(--bg-accent-soft)] text-[var(--brand-primary)] high-contrast:border-[#ffeb3b] high-contrast:bg-[#ffeb3b] high-contrast:text-black"
                      : "border-[var(--border-color)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <span aria-hidden="true">{cat.icon}</span>
                    <span>{lang === "hi" ? cat.hi : cat.en}</span>
                  </span>
                  <span className="font-extrabold">{selected ? "✓" : "+"}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mb-4">
          <span className="mb-1.5 block text-sm font-bold text-[var(--text-primary)]">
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
                  className={`inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-full border-[1.5px] px-2.5 py-1 text-xs font-semibold transition-colors sm:text-[0.83rem] ${
                    isActive
                      ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white high-contrast:border-[#ffeb3b] high-contrast:bg-[#ffeb3b] high-contrast:text-black"
                      : "border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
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
            className="inline-flex min-h-10 flex-1 cursor-pointer items-center justify-center rounded-md border-[1.5px] border-transparent bg-[var(--brand-primary)] px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-[var(--brand-primary-hover)] high-contrast:font-extrabold high-contrast:text-black"
          >
            {t("btnSaveProfile")}
          </button>
          <button
            type="button"
            onClick={onResetDemo}
            className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-md border-[1.5px] border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-bold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
          >
            {t("btnReset")}
          </button>
        </div>

        {saveFeedbackVisible && (
          <div
            role="status"
            aria-live="polite"
            className="mt-3 rounded-md border border-[var(--success)] bg-[var(--bg-success-soft)] px-3 py-2 text-xs font-semibold text-[var(--success)] sm:text-sm"
          >
            {t("savedToast")}
          </div>
        )}
      </form>
    </aside>
  );
}
