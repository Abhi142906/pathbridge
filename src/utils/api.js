import { DEFAULT_STATE, STORAGE_KEY } from "../data/pathbridgeData";

export function loadPersistedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      profile: { ...DEFAULT_STATE.profile, ...(parsed.profile || {}) },
      oppState: { ...DEFAULT_STATE.oppState, ...(parsed.oppState || {}) }
    };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

export function persistState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted browser contexts
  }
}

export async function apiRequest(path, options = {}) {
  if (typeof window !== "undefined" && window.location.protocol === "file:") {
    return null;
  }
  const res = await fetch(path, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options
  });
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody.error || `Request failed (${res.status})`);
  }
  return res.json();
}

export function mergeServerSnapshot(prevState, snapshot) {
  if (!snapshot) return prevState;
  const nextOppState = { ...prevState.oppState };

  if (Array.isArray(snapshot.opportunities)) {
    snapshot.opportunities.forEach((opp) => {
      nextOppState[opp.id] = {
        status: opp.application?.status || "Saved",
        checkedDocs: Array.isArray(opp.application?.checkedDocs) ? opp.application.checkedDocs : [],
        note: typeof opp.application?.note === "string" ? opp.application.note : "",
        mentorSlot: opp.mentorBooking?.slot || null
      };
    });
  }

  return {
    ...prevState,
    profile: snapshot.profile
      ? { ...DEFAULT_STATE.profile, ...snapshot.profile }
      : prevState.profile,
    profileSaved:
      typeof snapshot.profileSaved === "boolean" ? snapshot.profileSaved : prevState.profileSaved,
    oppState: nextOppState
  };
}
