/* =========================================================
   RSG Portal – settings. This is the ONLY file you normally edit
   after deployment (besides index.html content).
   ========================================================= */
window.RSG_CONFIG = {
  // Shown in the footer and used as the cache-busting version.
  version: "1.1",

  // Microsoft Entra ID (Azure AD) app registration – see deployment guide, step 1.
  entra: {
    clientId: "00000000-0000-0000-0000-000000000000", // Application (client) ID
    tenantId: "00000000-0000-0000-0000-000000000000"  // Directory (tenant) ID
  },

  // MUST exactly match a "Single-page application" redirect URI in the app registration.
  // Default = the folder this page is served from (works for https://portal.example.com/).
  redirectUri: window.location.origin + window.location.pathname.replace(/[^/]*$/, ""),

  // Greeting card
  showWeather: true,
  city: { name: "Riyadh", lat: 24.7136, lon: 46.6753 },

  // Text used when nobody is signed in (e.g. first visit / SSO unavailable)
  fallbackName: "Welcome"
};
