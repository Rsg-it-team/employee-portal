/* =========================================================
   RSG Employee Portal – settings
   This is the only JavaScript file you normally edit.
   After changing it: commit + push (Azure deploys in ~1–2 min).
   ========================================================= */
window.RSG_CONFIG = {
  // Shown in the footer. Also add it to the ?v= of portal.css / portal.js / config.js / data files
  // in index.html whenever you change those files, so browsers fetch the new copy.
  version: "1.3",

  // ---- Microsoft sign-in (Entra ID app registration – see README, step 2) ----
  entra: {
    clientId: "00000000-0000-0000-0000-000000000000", // Application (client) ID
    tenantId: "00000000-0000-0000-0000-000000000000", // Directory (tenant) ID
    domainHint: "rsg.org.sa"                           // skips the "pick an account" screen
  },
  // Both must be added as "Single-page application" redirect URIs in the app registration, exactly.
  redirectUri: window.location.origin + "/",
  silentRedirectUri: window.location.origin + "/blank.html",

  // ---- Weather in the greeting card ----
  weather: {
    enabled: true,
    useDeviceLocation: true,          // browser asks once per laptop; if refused → default city
    city: { name: "Riyadh", lat: 24.7136, lon: 46.6753 }
  },

  // ---- "One Minute From the CEO" ----
  ceoVideo: {
    src: "assets/media/ceo-message.mp4",   // MP4 (H.264), 720p, under ~15 MB. Can also be a full https:// URL.
    poster: "assets/media/ceo-poster.jpg"  // shown before the video plays and if the file is missing
  },

  // Text used when nobody is signed in yet
  fallbackName: "Welcome"
};
