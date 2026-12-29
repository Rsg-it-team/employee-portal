/* =========================================================
   RSG Employee Portal – page logic
   Needs: bootstrap.bundle.min.js, msal-browser.min.js, config.js (loaded before this file)
   Sections:
     1. helpers            5. cybersecurity posters
     2. greeting/footer    6. policies & tips & docs
     3. Microsoft sign-in  7. CEO video
     4. weather
   ========================================================= */
(function () {
  "use strict";

  var cfg = window.RSG_CONFIG || {};

  /* ---------- 1. helpers ---------- */
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function lsGet(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked */ } }
  function ssGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function ssSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* ignore */ } }
  // Lists are plain script files (assets/data/*.js) so they also work when index.html
  // is opened straight from disk (file://), where browsers block reading JSON files.
  function getData(name, file) {
    return window[name] ? Promise.resolve(window[name])
      : Promise.reject(new Error(file + " is missing or has a typo (check commas and quotes)"));
  }
  function tip(el, text) {
    el.setAttribute("title", text);
    if (window.bootstrap) new bootstrap.Tooltip(el, { placement: "top", trigger: "hover" });
  }

  var ICON = {
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="10" r="3.2"/><path d="M5.6 18.4c1.4-2.3 3.7-3.6 6.4-3.6s5 1.3 6.4 3.6"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="#e5484d"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="#f5a524" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>',
    partly: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.7" stroke-linecap="round"><path stroke="#f5a524" d="M8 3.5v1.6M3.5 8h1.6M4.8 4.8l1.1 1.1M11.2 4.8l-1.1 1.1"/><path stroke="#f5a524" d="M5.8 10.4A3.2 3.2 0 0 1 11 6.4"/><path stroke="#5aa9e6" fill="#eaf5fd" d="M7.5 19.5h10a3.5 3.5 0 0 0 .4-7 5 5 0 0 0-9.6 1.3A2.9 2.9 0 0 0 7.5 19.5z"/></svg>',
    cloud: '<svg viewBox="0 0 24 24" fill="#eaf5fd" stroke="#5aa9e6" stroke-width="1.7"><path d="M6.5 19h11a4 4 0 0 0 .5-8 5.5 5.5 0 0 0-10.6 1.5A3.3 3.3 0 0 0 6.5 19z"/></svg>',
    rain: '<svg viewBox="0 0 24 24" fill="#eaf5fd" stroke="#5aa9e6" stroke-width="1.7" stroke-linecap="round"><path d="M6.5 15h11a4 4 0 0 0 .5-8 5.5 5.5 0 0 0-10.6 1.5A3.3 3.3 0 0 0 6.5 15z"/><path fill="none" d="M8.5 18l-1 2.5M12.5 18l-1 2.5M16.5 18l-1 2.5"/></svg>',
    storm: '<svg viewBox="0 0 24 24" fill="#eaf5fd" stroke="#5aa9e6" stroke-width="1.7" stroke-linejoin="round"><path d="M6.5 15h11a4 4 0 0 0 .5-8 5.5 5.5 0 0 0-10.6 1.5A3.3 3.3 0 0 0 6.5 15z"/><path fill="#f5a524" stroke="#f5a524" d="M12.5 15.5l-2 3.5h2.5l-1.5 3"/></svg>',
    fog: '<svg viewBox="0 0 24 24" fill="none" stroke="#8aa0b2" stroke-width="1.8" stroke-linecap="round"><path d="M4 9h16M3 13h18M5 17h14"/></svg>',
    file: '<svg viewBox="0 0 24 24"><path fill="#c0392b" d="M6 2h8l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"/><path fill="#fff" opacity=".85" d="M14 2v5h5z"/><path stroke="#fff" stroke-width="1.5" d="M7.5 12.5h8M7.5 15.5h8M7.5 18.5h5"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="#08918f" stroke-width="2" stroke-linecap="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
    tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 5.5V11l9.5 9.5 8-8L11 3H5.5A2.5 2.5 0 0 0 3 5.5z"/></svg>',
    muted: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M22 9l-6 6M16 9l6 6"/></svg>',
    sound: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>'
  };

  /* ---------- 2. greeting + footer ---------- */
  function greetingText() {
    var h = new Date().getHours();
    return h < 12 ? "Good Morning!" : h < 18 ? "Good Afternoon!" : "Good Evening!";
  }
  function initHeader() {
    var g = $("userGreeting"); if (g) g.textContent = greetingText();
    var y = $("footerYear"); if (y) y.textContent = new Date().getFullYear();
    var v = $("footerVersion"); if (v && cfg.version) v.textContent = cfg.version;
  }

  /* ---------- 3. Microsoft sign-in (Entra ID, MSAL) ----------
     New tab:   name + photo painted instantly from this browser's cache (no network).
     First run: silent sign-in in a hidden frame, using the Windows/Edge work session.
                If the browser blocks that, ONE normal redirect per browser session
                (on a company laptop it completes by itself, no password).            */
  var USER_KEY = "rsg.portal.user.v2";
  var SSO_TRIED = "rsg.portal.sso.redirected";
  var SCOPES = ["User.Read"];
  var PHOTO_MAX_AGE = 7 * 24 * 3600 * 1000;

  function renderUser(u) {
    var nameEl = $("userName");
    if (!nameEl) return;
    nameEl.textContent = (u && u.name) || cfg.fallbackName || "Welcome";
    nameEl.classList.remove("is-loading");
    nameEl.title = (u && u.email) || "";
    var av = $("userAvatar");
    if (av) av.innerHTML = (u && u.photo) ? '<img alt="" src="' + u.photo + '">' : ICON.user;
  }
  function showSignIn(onClick) {
    var a = $("signInLink"); if (!a) return;
    a.classList.remove("d-none");
    a.onclick = function (e) { e.preventDefault(); onClick(); };
  }
  function hideSignIn() { var a = $("signInLink"); if (a) a.classList.add("d-none"); }

  function loadPhoto(app, account, user) {
    if (user.photo && user.photoAt && Date.now() - user.photoAt < PHOTO_MAX_AGE) return;
    app.acquireTokenSilent({ scopes: SCOPES, account: account })
      .then(function (r) {
        return fetch("https://graph.microsoft.com/v1.0/me/photos/96x96/$value", {
          headers: { Authorization: "Bearer " + r.accessToken }
        });
      })
      .then(function (res) { return res.ok ? res.blob() : null; })
      .then(function (blob) {
        user.photoAt = Date.now();
        if (!blob) { lsSet(USER_KEY, user); return; }
        var fr = new FileReader();
        fr.onload = function () { user.photo = fr.result; lsSet(USER_KEY, user); renderUser(user); };
        fr.readAsDataURL(blob);
      })
      .catch(function () { /* no photo or consent missing: keep the icon */ });
  }

  function initIdentity() {
    var e = cfg.entra || {};
    var configured = e.clientId && !/^0+(-0+)*$/.test(e.clientId) && e.tenantId && !/^0+(-0+)*$/.test(e.tenantId);
    var cached = lsGet(USER_KEY);
    if (cached) renderUser(cached); else { var n = $("userName"); if (n) n.classList.add("is-loading"); }

    if (!configured || !window.msal) {
      if (!cached) renderUser(null);
      if (!configured) console.warn("[RSG] Microsoft sign-in is off: set entra.clientId and entra.tenantId in assets/js/config.js");
      return;
    }

    var app = new msal.PublicClientApplication({
      auth: {
        clientId: e.clientId,
        authority: "https://login.microsoftonline.com/" + e.tenantId,
        // hidden-frame (silent) sign-ins land on an empty page instead of loading the whole portal again
        redirectUri: cfg.silentRedirectUri || cfg.redirectUri,
        navigateToLoginRequestUrl: false
      },
      cache: { cacheLocation: "localStorage" }
    });

    function useAccount(account) {
      app.setActiveAccount(account);
      var same = cached && cached.email === account.username;
      var user = {
        name: account.name || account.username,
        email: account.username || "",
        photo: same ? cached.photo : "",
        photoAt: same ? cached.photoAt : 0
      };
      renderUser(user);
      lsSet(USER_KEY, user);
      hideSignIn();
      loadPhoto(app, account, user);
    }
    function redirectLogin() {
      app.loginRedirect({ scopes: SCOPES, domainHint: e.domainHint, redirectUri: cfg.redirectUri });
    }

    app.initialize()
      .then(function () { return app.handleRedirectPromise(); })
      .then(function (result) {
        var account = (result && result.account) || app.getActiveAccount() || app.getAllAccounts()[0];
        if (account) { useAccount(account); return; }
        return app.ssoSilent({ scopes: SCOPES, domainHint: e.domainHint })
          .then(function (r) { useAccount(r.account); })
          .catch(function (err) {
            console.info("[RSG] Silent sign-in not possible:", err && err.errorCode);
            if (!ssGet(SSO_TRIED)) { ssSet(SSO_TRIED, "1"); redirectLogin(); return; }
            if (!cached) renderUser(null);
            showSignIn(redirectLogin);
          });
      })
      .catch(function (err) {
        console.info("[RSG] Sign-in error:", err && (err.errorCode || err.message));
        if (!cached) renderUser(null);
        showSignIn(redirectLogin);
      });
  }

  /* ---------- 4. weather (Open-Meteo, no API key) ---------- */
  var WX_KEY = "rsg.portal.weather.v2";
  function wxIcon(code) {
    if (code === 0) return ICON.sun;
    if (code <= 2) return ICON.partly;
    if (code === 3) return ICON.cloud;
    if (code <= 48) return ICON.fog;
    if (code <= 67 || (code >= 80 && code <= 82)) return ICON.rain;
    if (code <= 77 || (code >= 85 && code <= 86)) return ICON.cloud;
    return ICON.storm;
  }
  function renderWeather(w) {
    var box = $("userWeather"), loc = $("userLocation");
    if (box) box.innerHTML = '<span class="wx-icon">' + wxIcon(w.code) + '</span><span class="wx-temp">' + Math.round(w.temp) + "°</span>";
    if (loc) loc.innerHTML = '<span class="wx-pin">' + ICON.pin + "</span>" + esc(w.city);
  }
  function fetchWeather(lat, lon, city) {
    var url = "https://api.open-meteo.com/v1/forecast?latitude=" + lat.toFixed(3) + "&longitude=" + lon.toFixed(3) +
      "&current=temperature_2m,weather_code";
    var cityP = city ? Promise.resolve(city) :
      fetch("https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=" + lat + "&longitude=" + lon + "&localityLanguage=en")
        .then(function (r) { return r.json(); })
        .then(function (j) { return j.city || j.locality || cfg.weather.city.name; })
        .catch(function () { return cfg.weather.city.name; });
    return Promise.all([fetch(url).then(function (r) { return r.json(); }), cityP]).then(function (a) {
      var w = { temp: a[0].current.temperature_2m, code: a[0].current.weather_code, city: a[1], t: Date.now() };
      lsSet(WX_KEY, w);
      renderWeather(w);
    });
  }
  function initWeather() {
    var wc = cfg.weather || {};
    if (!wc.enabled || !wc.city) return;
    var c = lsGet(WX_KEY);
    if (c) renderWeather(c);
    if (c && Date.now() - c.t < 30 * 60 * 1000) return;          // fresh for 30 min
    var fallback = function () { fetchWeather(wc.city.lat, wc.city.lon, wc.city.name).catch(function () {}); };
    if (wc.useDeviceLocation && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        function (p) { fetchWeather(p.coords.latitude, p.coords.longitude, "").catch(fallback); },
        fallback,
        { timeout: 6000, maximumAge: 3600 * 1000 }
      );
    } else fallback();
  }

  /* ---------- 5. cybersecurity posters (assets/data/posters.js) ---------- */
  function initPosters() {
    var grid = $("posterGrid");
    if (!grid) return;
    getData("RSG_POSTERS", "assets/data/posters.js").then(function (data) {
      var list = data.posters || [], folder = data.folder || "";
      grid.innerHTML = list.map(function (p, i) {
        return '<button type="button" class="poster-thumb" data-i="' + i + '" aria-label="' + esc(p.title) + '">' +
          '<img loading="lazy" alt="" src="' + esc(folder + "thumbs/" + p.image) + '"></button>';
      }).join("");
      [].forEach.call(grid.querySelectorAll(".poster-thumb"), function (b) {
        tip(b, list[+b.getAttribute("data-i")].title || "Cybersecurity poster");
      });

      var modalEl = $("posterModal");
      var modal = bootstrap.Modal.getOrCreateInstance(modalEl);
      var img = $("posterImage"), title = $("posterTitle"), count = $("posterCount");
      var dialog = modalEl.querySelector(".modal-dialog"), expandBtn = $("posterExpand");
      var cur = 0;
      // Full page: the poster fills the screen width and scrolls (for tall A4 posters)
      function setExpanded(on) {
        modalEl.classList.toggle("poster-expanded", on);
        dialog.classList.toggle("modal-fullscreen", on);
        dialog.classList.toggle("modal-xl", !on);
        dialog.classList.toggle("modal-dialog-centered", !on);
        expandBtn.textContent = on ? "Fit to screen" : "Full page";
        modalEl.querySelector(".poster-stage").scrollTop = 0;
      }
      function show(i) {
        cur = (i + list.length) % list.length;
        img.src = folder + list[cur].image;
        $("posterOpen").href = folder + list[cur].image;
        title.textContent = list[cur].title || "Cybersecurity Awareness";
        count.textContent = (cur + 1) + " / " + list.length;
        modalEl.querySelector(".poster-stage").scrollTop = 0;
      }
      expandBtn.onclick = function () { setExpanded(!modalEl.classList.contains("poster-expanded")); };
      img.addEventListener("click", function () { setExpanded(!modalEl.classList.contains("poster-expanded")); });
      // mark tall (A4) posters so the "Full page" button is highlighted for them
      img.addEventListener("load", function () {
        img.classList.toggle("is-portrait", img.naturalHeight > img.naturalWidth * 1.15);
      });
      modalEl.addEventListener("hidden.bs.modal", function () { setExpanded(false); });
      grid.addEventListener("click", function (ev) {
        var b = ev.target.closest(".poster-thumb");
        if (!b) return;
        var t = bootstrap.Tooltip.getInstance(b); if (t) t.hide();
        show(+b.getAttribute("data-i"));
        modal.show();
      });
      $("posterPrev").onclick = function () { show(cur - 1); };
      $("posterNext").onclick = function () { show(cur + 1); };
      modalEl.addEventListener("keydown", function (ev) {
        if (ev.key === "ArrowLeft") show(cur - 1);
        if (ev.key === "ArrowRight") show(cur + 1);
      });
    }).catch(function (err) { grid.innerHTML = '<p class="text-muted small mb-0">Posters could not be loaded: ' + esc(err.message) + '</p>'; console.warn(err); });
  }

  /* ---------- 6. policies & tips & docs (assets/data/policies.js) ---------- */
  var OFFICE = /\.(docx?|xlsx?|pptx?)$/i;

  // Address a document opens at in a NEW TAB:
  //   PDF / image → the file itself (Edge shows it with its built-in viewer)
  //   Word / Excel / PowerPoint → Microsoft's free Office web viewer
  //   "url" items → the link as given
  function docHref(item) {
    if (!item.file) return item.url || "#";
    var abs = new URL(item.file, window.location.href).href;
    return OFFICE.test(item.file)
      ? "https://view.officeapps.live.com/op/view.aspx?src=" + encodeURIComponent(abs)
      : abs;
  }
  function openDocument(item) {
    if (item.url && !item.file) { window.open(item.url, "_blank", "noopener"); return; }
    var abs = new URL(item.file, window.location.href).href;
    var frame = $("docFrame");
    $("docTitle").textContent = item.title;
    $("docOpen").href = docHref(item);            // "Open in new tab" button
    $("docDownload").href = abs;
    $("docDownload").setAttribute("download", "");
    if (OFFICE.test(item.file)) {
      // Office files are shown with Microsoft's free web viewer (the portal must be reachable on the internet).
      frame.src = "https://view.officeapps.live.com/op/embed.aspx?src=" + encodeURIComponent(abs);
    } else {
      frame.src = abs + (/\.pdf$/i.test(abs) ? "#view=FitH" : "");
    }
    bootstrap.Modal.getOrCreateInstance($("docModal")).show();
  }

  function initPolicies() {
    var root = $("policiesList");
    if (!root) return;
    getData("RSG_POLICIES", "assets/data/policies.js").then(function (data) {
      var deps = data.departments || [], items = [], anyNew = false;
      var html = deps.map(function (d, di) {
        var did = "pol-d" + di;
        var groups = (d.groups || []).map(function (g, gi) {
          var gid = did + "-g" + gi;
          var lis = (g.items || []).map(function (it) {
            items.push(it);
            if (it["new"]) anyNew = true;
            return '<li><a href="' + esc(docHref(it)) + '" target="_blank" rel="noopener" class="pol-doc" data-k="' + (items.length - 1) + '">' +
              '<span class="pol-ico">' + (it.file ? ICON.file : ICON.link) + "</span>" +
              '<span class="pol-name">' + esc(it.title) + "</span>" +
              (it["new"] ? '<span class="badge-new">New</span>' : "") + "</a></li>";
          }).join("");
          return '<div class="pol-group">' +
            '<button class="pol-toggle pol-sub collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#' + gid + '" aria-expanded="false">' +
            esc(g.name) + '<span class="pol-count">' + (g.items || []).length + "</span></button>" +
            '<div id="' + gid + '" class="collapse"><ul class="pol-docs">' +
            (lis || '<li class="pol-empty">No documents yet</li>') + "</ul></div></div>";
        }).join("");
        return '<div class="pol-dept">' +
          '<button class="pol-toggle pol-main collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#' + did + '" aria-expanded="false">' +
          '<span class="pol-tag">' + ICON.tag + "</span>" + esc(d.name) + "</button>" +
          '<div id="' + did + '" class="collapse"><div class="pol-groups">' + groups + "</div></div></div>";
      }).join("");
      root.innerHTML = html || '<p class="text-muted small mb-0">No departments yet.</p>';
      [].forEach.call(root.querySelectorAll(".pol-doc"), function (a) {
        var it = items[+a.getAttribute("data-k")];
        var where = it.file ? it.file.split("/").pop() : "Opens in a new tab";
        tip(a, it.title + " – " + where);
      });
      var badge = $("policiesNew"); if (badge && anyNew) badge.classList.remove("d-none");
      root.addEventListener("click", function (ev) {
        var a = ev.target.closest(".pol-doc");
        if (!a) return;
        var t = bootstrap.Tooltip.getInstance(a); if (t) t.hide();
        // Ctrl/Shift/middle-click keeps the browser's own "open in new tab"
        if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.button === 1) return;
        // normal click: full-screen preview inside the portal (with an "Open in new tab" button)
        ev.preventDefault();
        openDocument(items[+a.getAttribute("data-k")]);
      });
      $("docModal").addEventListener("hidden.bs.modal", function () { $("docFrame").src = "about:blank"; });
    }).catch(function (err) { root.innerHTML = '<p class="text-muted small mb-0">Documents could not be loaded: ' + esc(err.message) + '</p>'; console.warn(err); });
  }

  /* ---------- 7. CEO video ---------- */
  function initCeoVideo() {
    var v = $("ceoVideo"), btn = $("ceoSound"), c = cfg.ceoVideo || {};
    if (!v) return;
    if (c.poster) v.poster = c.poster;
    var fallback = function () {
      v.classList.add("d-none");
      btn.classList.add("d-none");
      $("ceoFallback").classList.remove("d-none");
    };
    if (!c.src) { fallback(); return; }
    v.addEventListener("error", fallback, true);
    v.src = c.src;
    var p = v.play(); if (p && p.catch) p.catch(function () { /* autoplay blocked: poster + controls stay */ });
    btn.innerHTML = ICON.muted + "<span>Sound</span>";
    btn.onclick = function () {
      v.muted = !v.muted;
      if (!v.muted && v.paused) v.play();
      btn.innerHTML = (v.muted ? ICON.muted : ICON.sound) + "<span>" + (v.muted ? "Sound" : "Mute") + "</span>";
    };
    // Don't play in background tabs (many new tabs = many videos)
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) v.pause(); else if (v.muted) v.play().catch(function () {});
    });
  }

  /* ---------- 8. design variation (light / dark) ---------- */
  var THEME_KEY = "rsg.portal.theme";
  function applyTheme(t) {
    if (t === "dark") document.documentElement.setAttribute("data-theme", "dark");
    else document.documentElement.removeAttribute("data-theme");
  }
  function initTheme() {
    var box = $("themeSwitcher"); if (!box) return;
    var current = "light";
    try { current = localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light"; } catch (e) { /* ignore */ }
    applyTheme(current);
    [].forEach.call(box.querySelectorAll('input[name="rsgTheme"]'), function (r) {
      r.checked = r.value === current;
      r.addEventListener("change", function () {
        applyTheme(r.value);
        try { localStorage.setItem(THEME_KEY, r.value); } catch (e) { /* ignore */ }
      });
    });
    var btn = $("themeToggle");
    btn.addEventListener("click", function (ev) {
      ev.stopPropagation();
      var open = box.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("click", function (ev) {
      if (!box.contains(ev.target)) { box.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); }
    });
  }

  /* ---------- go ---------- */
  function start() {
    initTheme();
    initHeader();
    initIdentity();
    initWeather();
    initCeoVideo();
    initPosters();
    initPolicies();
    [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]')).forEach(function (el) { new bootstrap.Tooltip(el); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
