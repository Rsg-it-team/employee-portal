/* =========================================================
   RSG Portal – user identity, greeting and weather
   Depends on: vendor/msal-browser.min.js, config.js
   Flow:
     1. Paint instantly from the local cache (no flicker on every new tab).
     2. If MSAL already has an account -> use it (name comes from the ID token,
        no network needed).
     3. Otherwise try ONE silent sign-in (prompt=none) using the user's existing
        Microsoft session. If that is not possible, show a small "Sign in" link.
   ========================================================= */
(function () {
  "use strict";

  var cfg = window.RSG_CONFIG || {};
  var USER_KEY = "rsg.portal.user.v1";
  var WX_KEY = "rsg.portal.weather.v1";
  var SSO_TRIED = "rsg.portal.sso.tried";       // sessionStorage: prevents redirect loops
  var SCOPES = ["User.Read"];

  function $(id) { return document.getElementById(id); }
  function lsGet(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked */ } }
  function ssGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function ssSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* ignore */ } }

  /* ---------- footer (dynamic year + version) ---------- */
  function renderFooter() {
    var y = $("footerYear"), v = $("footerVersion");
    if (y) y.textContent = new Date().getFullYear();
    if (v && cfg.version) v.textContent = cfg.version;
  }

  /* ---------- greeting ---------- */
  function greetingText() {
    var h = new Date().getHours();
    if (h < 12) return "Good Morning!";
    if (h < 18) return "Good Afternoon!";
    return "Good Evening!";
  }

  /* "muhammad.mudassir@rsg.edu.sa" -> "Muhammad Mudassir" (fallback only) */
  function nameFromEmail(email) {
    if (!email) return "";
    return email.split("@")[0]
      .split(/[._\-]+/)
      .filter(Boolean)
      .map(function (p) { return p.charAt(0).toUpperCase() + p.slice(1).toLowerCase(); })
      .join(" ");
  }

  function renderUser(u) {
    var nameEl = $("userName");
    if (!nameEl) return;
    nameEl.textContent = (u && u.name) || cfg.fallbackName || "Welcome";
    nameEl.classList.remove("is-loading");
    nameEl.title = (u && u.email) || "";
    if (u && u.photo) {
      var av = $("userAvatar");
      if (av) {
        var img = document.createElement("img");
        img.alt = "";
        img.src = u.photo;
        av.textContent = "";
        av.appendChild(img);
      }
    }
  }

  function showSignIn(onClick) {
    var a = $("signInLink");
    if (!a) return;
    a.classList.remove("d-none");
    a.onclick = function (e) { e.preventDefault(); onClick(); };
  }
  function hideSignIn() { var a = $("signInLink"); if (a) a.classList.add("d-none"); }

  /* ---------- photo via Microsoft Graph (optional, best effort) ---------- */
  function fetchPhoto(msalApp, account, user) {
    return msalApp.acquireTokenSilent({ scopes: SCOPES, account: account })
      .then(function (r) {
        return fetch("https://graph.microsoft.com/v1.0/me/photos/96x96/$value", {
          headers: { Authorization: "Bearer " + r.accessToken }
        });
      })
      .then(function (res) { return res.ok ? res.blob() : null; })
      .then(function (blob) {
        if (!blob) return;
        return new Promise(function (resolve) {
          var fr = new FileReader();
          fr.onload = function () { user.photo = fr.result; renderUser(user); lsSet(USER_KEY, user); resolve(); };
          fr.readAsDataURL(blob);
        });
      })
      .catch(function () { /* no photo / token needs interaction -> keep icon */ });
  }

  /* ---------- sign-in ---------- */
  function initIdentity() {
    var e = cfg.entra || {};
    var configured = e.clientId && !/^0+(-0+)*$/.test(e.clientId) && e.tenantId;

    var cached = lsGet(USER_KEY);
    if (cached) renderUser(cached); else { var n = $("userName"); if (n) n.classList.add("is-loading"); }

    if (!configured || !window.msal) {
      if (!cached) renderUser(null);
      if (!configured) console.warn("[RSG] Entra clientId/tenantId not set in assets/js/config.js");
      return;
    }

    var app = new msal.PublicClientApplication({
      auth: {
        clientId: e.clientId,
        authority: "https://login.microsoftonline.com/" + e.tenantId,
        redirectUri: cfg.redirectUri,
        navigateToLoginRequestUrl: false
      },
      cache: { cacheLocation: "localStorage" }
    });

    function useAccount(account) {
      var user = {
        name: account.name || nameFromEmail(account.username),
        email: account.username || "",
        photo: (cached && cached.email === account.username && cached.photo) || ""
      };
      renderUser(user);
      lsSet(USER_KEY, user);
      hideSignIn();
      fetchPhoto(app, account, user);
    }

    function interactive() {
      app.loginRedirect({ scopes: SCOPES, redirectUri: cfg.redirectUri });
    }

    app.initialize()
      .then(function () { return app.handleRedirectPromise(); })
      .then(function (result) {
        var account = (result && result.account) || app.getAllAccounts()[0];
        if (account) { app.setActiveAccount(account); useAccount(account); return; }

        // No account yet -> ONE silent attempt per browser session, then fall back to a link.
        if (!ssGet(SSO_TRIED)) {
          ssSet(SSO_TRIED, "1");
          app.loginRedirect({ scopes: SCOPES, prompt: "none", redirectUri: cfg.redirectUri });
          return;
        }
        if (!cached) renderUser(null);
        showSignIn(interactive);
      })
      .catch(function (err) {
        // prompt=none failed (no Microsoft session / consent needed) -> manual link
        console.info("[RSG] Silent sign-in not available:", err && err.errorCode);
        if (!cached) renderUser(null);
        showSignIn(interactive);
      });
  }

  /* ---------- weather (Open-Meteo, no API key) ---------- */
  function wxIcon(code) {
    if (code === 0) return "sunny-outline";
    if (code <= 2) return "partly-sunny-outline";
    if (code <= 48) return "cloud-outline";
    if (code <= 67 || (code >= 80 && code <= 82)) return "rainy-outline";
    if (code <= 77 || (code >= 85 && code <= 86)) return "snow-outline";
    return "thunderstorm-outline";
  }

  function renderWeather(w) {
    var box = $("userWeather");
    if (!box || !w) return;
    box.innerHTML = "";
    var ic = document.createElement("ion-icon");
    ic.setAttribute("name", wxIcon(w.code));
    box.appendChild(ic);
    box.appendChild(document.createTextNode(" " + Math.round(w.temp) + "°"));
    var loc = $("userLocation");
    if (loc && cfg.city) loc.textContent = cfg.city.name;
  }

  function initWeather() {
    if (!cfg.showWeather || !cfg.city) return;
    var c = lsGet(WX_KEY);
    if (c) renderWeather(c);
    if (c && Date.now() - c.t < 30 * 60 * 1000) return; // fresh for 30 min
    var url = "https://api.open-meteo.com/v1/forecast?latitude=" + cfg.city.lat +
      "&longitude=" + cfg.city.lon + "&current=temperature_2m,weather_code";
    fetch(url)
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var w = { temp: j.current.temperature_2m, code: j.current.weather_code, t: Date.now() };
        lsSet(WX_KEY, w);
        renderWeather(w);
      })
      .catch(function () { /* offline: keep cached value */ });
  }

  /* ---------- go ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    renderFooter();
    var g = $("userGreeting"); if (g) g.textContent = greetingText();
    initWeather();
    initIdentity();
  });
})();
