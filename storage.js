const PROFILE_KEY = "kerjaready_profile_v2";

export function getSavedProfile() {
  try {
    return JSON.parse(localStorage.getItem(PROFILE_KEY) || "null");
  } catch (error) {
    console.warn("Could not read saved profile:", error);
    return null;
  }
}

export function saveProfile(profile) {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    return true;
  } catch (error) {
    console.warn("Could not save profile:", error);
    return false;
  }
}
