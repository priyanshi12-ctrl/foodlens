/** Household profile — local only (no login, never leaves the device). */
const KEY = "fl_profile";

export const EMPTY_PROFILE = {
  diabetes: false,
  bp: false,
  child: false,
  allergens: [], // subset of: milk, nuts, egg, gluten, peanut, soy
};

export function loadProfile() {
  try {
    const p = JSON.parse(localStorage.getItem(KEY));
    return p ? { ...EMPTY_PROFILE, ...p } : { ...EMPTY_PROFILE };
  } catch {
    return { ...EMPTY_PROFILE };
  }
}

export function saveProfile(p) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* storage blocked — profile stays for this session only */
  }
}

export function profileActive(p) {
  return !!p && (p.diabetes || p.bp || p.child || (p.allergens || []).length > 0);
}
