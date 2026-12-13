/* main.js - draws the whole portfolio from data.js */
(function () {
  "use strict";
  var S = window.SITE;
  var SINGLE = !!window.__SINGLE__;       /* true in the one-file version */
  var page = "home";
  var GH = "https://github.com/" + S.github.username;
  var clockTimer = 0;
  function L(id) { return SINGLE ? "#" + id : (id === "home" ? "index.html" : id + ".html"); }

  /* ---------- 1. HELPERS ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fixUrl(u) {
    if (!u) return "";
    return /^https?:\/\//i.test(u) ? u : "https://" + u;
  }
  function $(sel) { return document.querySelector(sel); }
    /* Opens a Gmail compose window addressed to you */
  function gmailLink() {
    return "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(S.email) +
      "&su=" + encodeURIComponent("Hello from your portfolio");
  }
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var anim = !reduceMotion && "IntersectionObserver" in window;
  if (anim) document.documentElement.classList.add("anim");

  /* Scroll reveal: anything with class "reveal" animates in when it appears */
  function reveals() {
    if (!anim) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal:not(.seen)").forEach(function (el) {
      el.classList.add("seen");
      if (el.classList.contains("row") || el.classList.contains("job")) {
        var i = Array.prototype.indexOf.call(el.parentNode.children, el);
        el.style.transitionDelay = Math.min(i, 5) * 80 + "ms";
      }
      io.observe(el);
    });
  }

  /* ---------- 2. HEADER AND FOOTER (edit the nav list here) ---------- */
  var NAV = [
    { id: "home", label: "Home" },
    { id: "projects", label: "Projects" },
    { id: "internships", label: "Internships" },
    { id: "about", label: "About" },
    { id: "contact", label: "Contact" }
  ];

  function renderChrome() {
    var links = NAV.map(function (n) {
      return '<a href="' + L(n.id) + '"' + (n.id === page ? ' aria-current="page"' : "") + ">" + n.label + "</a>";
    }).join("");

    $("#site-header").className = "site-header";
    $("#site-header").innerHTML =
      '<div class="wrap bar">' +
        '<a class="brand" href="' + L("home") + '">' + esc(S.name) + "</a>" +
        '<button class="menu-btn" id="menu-btn" aria-expanded="false" aria-controls="nav">Menu</button>' +
        '<nav class="nav" id="nav" aria-label="Main">' +
          '<span class="clock" id="clock"></span>' + links +
          '<a class="gh-btn" href="' + esc(GH) + '" target="_blank" rel="noopener">GitHub</a>' +
        "</nav>" +
      "</div>";

    $("#site-footer").className = "site-footer";
    $("#site-footer").innerHTML =
      '<div class="wrap foot">' +
                "<span>&copy; 2027 &nbsp; Made with love by " + esc(S.name) + "</span>" +
        '<span>' +
        '<a href="' + esc(gmailLink()) + '" target="_blank" rel="noopener">' + esc(S.email) + "</a></span>" +
      "</div>";

    var btn = $("#menu-btn"), nav = $("#nav");
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open);
    });

    startClock();
  }

  function startClock() {
    var el = $("#clock");
    function tick() {
      try {
        var t = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: S.timezone }).format(new Date());
        el.innerHTML = esc(S.location) + " <b>" + t + "</b>";
      } catch (e) { el.textContent = ""; }
    }
    tick();
    clearInterval(clockTimer);
    clockTimer = setInterval(tick, 20000);
  }

  /* ---------- 3. ATTENTION LENS (the red circle on the home page name) ---------- */
  function startLens(hero) {
    var lens = hero.querySelector(".lens");
    if (!lens) return;
    var section = hero.closest(".hero");
    var x = 0, y = 0, r = 0, tx = 0, ty = 0;
    var lastMove = -99999, visible = true, started = performance.now(), raf = 0;

    function radius() { return Math.max(60, Math.min(hero.offsetHeight * 0.42, hero.offsetWidth * 0.5, 230)); }
    function clamp(v, lo, hi) { return hi < lo ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, v)); }
    /* keep the whole circle inside the name box so it never gets cut flat */
    function keepInside(px, py, rad) {
      return [clamp(px, rad, hero.offsetWidth - rad), clamp(py, rad, hero.offsetHeight - rad)];
    }
    function set() {
      hero.style.setProperty("--x", x + "px");
      hero.style.setProperty("--y", y + "px");
      hero.style.setProperty("--r", r + "px");
    }

    function move(e) {
      if (e.pointerType === "touch" && e.type === "pointermove") return;
      var b = hero.getBoundingClientRect();
      tx = e.clientX - b.left;
      ty = e.clientY - b.top;
      lastMove = performance.now();
      if (reduceMotion) { r = radius(); var p = keepInside(tx, ty, r); x = p[0]; y = p[1]; set(); }
    }
    section.addEventListener("pointermove", move);
    section.addEventListener("pointerdown", move);

    if (reduceMotion) {            /* no animation: park the lens on the name */
      x = hero.offsetWidth * 0.3; y = hero.offsetHeight * 0.5; r = radius(); set();
      return;
    }

    function frame(now) {
      if (!document.body.contains(hero)) return;      /* page changed: stop */
      var idle = now - lastMove > 2600;
      var w = hero.offsetWidth, h = hero.offsetHeight;
      if (idle) {                  /* drift on its own when nobody is pointing */
        tx = w * (0.5 + 0.36 * Math.sin(now * 0.00055));
        ty = h * (0.5 + 0.30 * Math.sin(now * 0.00083 + 1.3));
      }
      var introDone = now - started > 900;
      var tr = introDone ? radius() * (idle ? 0.8 : 1) : 0;
      var p = keepInside(tx, ty, Math.max(r, tr));
      x += (p[0] - x) * 0.12;
      y += (p[1] - y) * 0.12;
      r += (tr - r) * 0.08;
      set();
      raf = visible ? requestAnimationFrame(frame) : 0;
    }
    tx = x = hero.offsetWidth * 0.2; ty = y = hero.offsetHeight * 0.5;
    raf = requestAnimationFrame(frame);

    if ("IntersectionObserver" in window) {   /* stop working when scrolled away */
      new IntersectionObserver(function (en) {
        visible = en[0].isIntersecting;
        if (visible && !raf) raf = requestAnimationFrame(frame);
      }).observe(section);
    }
  }

  /* ---------- 4. GITHUB PROJECTS ---------- */
  function loadRepos() {
    var key = "repos:" + S.github.username;
    try {
      var c = JSON.parse(sessionStorage.getItem(key));
      if (c && Date.now() - c.t < 600000) return Promise.resolve(c.d);
    } catch (e) {}
    return fetch("https://api.github.com/users/" + encodeURIComponent(S.github.username) + "/repos?per_page=100&sort=pushed")
      .then(function (res) { if (!res.ok) throw new Error(res.status); return res.json(); })
      .then(function (d) {
        try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), d: d })); } catch (e) {}
        return d;
      });
  }

  function shape(repos) {
    var hidden = S.hiddenRepos || [], over = S.projectOverrides || {}, topic = S.github.onlyTopic;
    var list = repos.filter(function (r) {
      if (r.fork || r.archived) return false;
      if (r.name.toLowerCase() === S.github.username.toLowerCase()) return false;   /* profile README repo */
      if (hidden.indexOf(r.name) !== -1) return false;
      if (topic && (r.topics || []).indexOf(topic) === -1) return false;
      return true;
    }).map(function (r) {
      var o = over[r.name] || {};
      return {
        title: o.title || r.name.replace(/[-_]+/g, " "),
        description: o.description || r.description || "",
        live: fixUrl(r.homepage),
        code: r.html_url,
        language: r.language || "",
        pushed: r.pushed_at,
        order: o.order == null ? 1000 : o.order
      };
    });
    (S.extraProjects || []).forEach(function (p) {
      list.push({ title: p.title, description: p.description || "", live: fixUrl(p.live), code: p.code || "",
        language: p.language || "", pushed: p.pushed || "", order: p.order == null ? 1000 : p.order });
    });
    list.sort(function (a, b) {
      return a.order - b.order || String(b.pushed).localeCompare(String(a.pushed));
    });
    return list;
  }

  function projectRow(p) {
    var when = p.pushed ? "Updated " + new Date(p.pushed).toLocaleDateString("en", { month: "short", year: "numeric" }) : "";
    var meta = [p.language, when].filter(Boolean).join(", ");
    var main = p.live || p.code;
    return '<div class="row reveal">' +
      (main ? '<a class="row-title" href="' + esc(main) + '" target="_blank" rel="noopener">' + esc(p.title) + "</a>"
            : '<span class="row-title">' + esc(p.title) + "</span>") +
      '<div class="row-desc"><p>' + esc(p.description) + "</p>" + (meta ? '<p class="row-meta">' + esc(meta) + "</p>" : "") + "</div>" +
      '<div class="row-actions">' +
        (p.live ? '<a class="live" href="' + esc(p.live) + '" target="_blank" rel="noopener">Live site</a>' : "") +
        (p.code ? '<a href="' + esc(p.code) + '" target="_blank" rel="noopener">Code</a>' : "") +
      "</div></div>";
  }

  var skeleton = '<div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div>';
  function failNote() {
    return '<p class="note">Could not load projects from GitHub right now. <a href="' + esc(GH) + '" target="_blank" rel="noopener">Open my GitHub profile</a>.</p>';
  }

  /* ---------- 5. PAGE LAYOUTS (each function draws one page) ---------- */
  function nameLayer(cls) {
    var lines = S.name.trim().split(/\s+/).map(function (w) {
      return '<span class="line"><span>' + esc(w) + "</span></span>";
    }).join("");
    return '<span class="layer ' + cls + '"' + (cls === "lens" ? ' aria-hidden="true"' : "") + ">" + lines + "</span>";
  }

  function jobHTML(j) {
    var org = j.url ? '<a href="' + esc(fixUrl(j.url)) + '" target="_blank" rel="noopener">' + esc(j.company) + "</a>" : esc(j.company);
    return '<article class="job reveal">' +
      '<p class="job-when">' + esc(j.period) + "<br>" + esc(j.location) + "</p>" +
      "<div><h3 class=\"display job-role\">" + esc(j.role) + "</h3>" +
      '<p class="job-org">' + org + "</p>" +
      '<ul class="job-points">' + (j.points || []).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul></div>" +
    "</article>";
  }

  function skillsHTML() {
    return S.about.skills.map(function (g) {
      return '<div class="skill-group"><h3>' + esc(g.group) + '</h3><p class="tags">' +
        g.items.map(function (i) { return "<span>" + esc(i) + "</span>"; }).join("") + "</p></div>";
    }).join("");
  }

  function contactLinks() {
    var all = [{ label: "GitHub", url: GH }].concat(S.links || []).filter(function (l) { return l.url; });
    return all.map(function (l) {
      return '<a href="' + esc(fixUrl(l.url)) + '" target="_blank" rel="noopener">' + esc(l.label) + "</a>";
    }).join("");
  }
    /* ---------- SOCIAL BUTTONS ---------- */
  function shortUrl(u) { return u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""); }

  function socialsHTML() {
    return (S.socials || []).map(function (s) {
      var url = s.url || (s.name.toLowerCase() === "github" ? GH : "");
      if (!url) return "";
      url = fixUrl(url);
      var icon = s.icon ? '<img src="' + esc(s.icon) + '" alt="">' : esc(s.name.charAt(0));
      var code = s.code || s.name;
      return '<a class="social" href="' + esc(url) + '" target="_blank" rel="noopener"' +
        ' aria-label="' + esc(s.name) + ' (opens in a new tab)" data-name="' + esc(s.name) + '" data-code="' + esc(code) + '">' +
        '<span class="ico" aria-hidden="true">' + icon + "</span>" +
        '<span class="social-name" aria-hidden="true">' + esc(reduceMotion ? s.name : code) + "</span>" +
        '<span class="tip" aria-hidden="true"><code>' + esc(code) + "</code><b>Open " + esc(s.name) + "</b>" +
        "<span>" + esc(s.note || "") + "</span><span>" + esc(shortUrl(url)) + "</span></span></a>";
    }).join("");
  }

  /* Scrambles a line of code into the button name */
  var GLYPHS = "{}[]<>/;=()#$_+*&|";
  function glyph() { return GLYPHS.charAt(Math.floor(Math.random() * GLYPHS.length)); }
  function morph(el, from, to, ms) {
    var steps = Math.max(8, Math.round(ms / 45)), n = 0;
    clearInterval(el._t);
    el.classList.add("is-code");
    el._t = setInterval(function () {
      n++;
      var p = n / steps;
      var len = Math.max(Math.ceil(to.length * p), Math.round(from.length + (to.length - from.length) * p));
      var out = "";
      for (var i = 0; i < len; i++) {
        if (i < to.length * p) out += to.charAt(i);
        else out += Math.random() < 0.55 ? (from.charAt(i) || glyph()) : glyph();
      }
      el.textContent = out;
      if (n >= steps) { clearInterval(el._t); el.textContent = to; el.classList.remove("is-code"); }
    }, 45);
  }

  function startSocials() {
    if (reduceMotion) return;
    document.querySelectorAll(".social").forEach(function (a, i) {
      var name = a.getAttribute("data-name"), code = a.getAttribute("data-code");
      var label = a.querySelector(".social-name");
      label.classList.add("is-code");                       /* starts as a line of code */
      setTimeout(function () { morph(label, code, name, 900); }, 900 + i * 180);
      a.addEventListener("mouseenter", function () { morph(label, code, name, 450); });
    });
  }

    /* ---------- RESUME SECTION ---------- */
  function resumeHTML() {
    if (!S.resume) return "";
    return '<section class="block"><div class="wrap">' +
      '<div class="block-head"><h2 class="display sec-title">Resume</h2></div>' +
      '<div class="resume-row">' +
        '<p class="resume-line">' + esc(S.resumeLine || "") + "</p>" +
        '<a class="btn btn--solid btn--big" href="' + esc(S.resume) + '" download>Download resume</a>' +
      "</div></div></section>";
  }

  var pages = {
    home: function () {
      document.title = S.name + " | " + S.role;
      $("#app").innerHTML =
        '<section class="hero"><div class="wrap">' +
          '<p class="hero-role">' + esc(S.role) + "</p>" +
          '<div class="hero-grid">' +
            '<h1 class="display hero-name" id="hero-name">' + nameLayer("base") + nameLayer("lens") + "</h1>" +
            '<div class="hero-side">' +
              "<div><p class=\"hero-lead\">" + esc(S.tagline) + "</p>" +
              '<p class="hint" id="hint" hidden>Move your cursor over the name.</p></div>' +
                            '<div class="slab"><p class="slab-text">Find me online</p>' +
                            '<div class="socials">' + socialsHTML() + "</div></div>" +
            "</div>" +
          "</div>" +
        "</div></section>" +

        '<section class="block"><div class="wrap">' +
          '<div class="block-head"><h2 class="display sec-title">Live projects</h2><a href="' + L("projects") + '">All projects</a></div>' +
          '<div class="rows" id="home-projects">' + skeleton + "</div>" +
        "</div></section>" +

        '<section class="block"><div class="wrap">' +
          '<div class="block-head"><h2 class="display sec-title">Internships</h2><a href="' + L("internships") + '">Full details</a></div>' +
          '<div class="jobs">' + S.internships.map(jobHTML).join("") + "</div>" +
        "</div></section>" +

        '<section class="block"><div class="wrap">' +
          '<div class="block-head"><h2 class="display sec-title">About</h2><a href="' + L("about") + '">More about me</a></div>' +
          '<div class="about-grid"><div class="about-text"><p>' + esc(S.about.paragraphs[0] || "") + "</p></div>" +
          "<div>" + skillsHTML() + "</div></div>" +
        "</div></section>" +
               
                resumeHTML() +
        '<section class="block"><div class="wrap">' +
          '<h2 class="display sec-title">Contact</h2>' +
          '<a class="mail" href="' + esc(gmailLink()) + '" target="_blank" rel="noopener">' + esc(S.email) + "</a>" +
        "</div></section>";

      var hero = $("#hero-name");
      startLens(hero);
            startSocials();
      if (window.matchMedia("(hover: hover)").matches && !reduceMotion) $("#hint").hidden = false;

      loadRepos().then(function (repos) {
        var list = shape(repos);
        var live = list.filter(function (p) { return p.live; });
        var pick = (live.length ? live : list).slice(0, S.homeProjectCount || 3);
        $("#home-projects").innerHTML = pick.length ? pick.map(projectRow).join("")
          : '<p class="note">Add a website link to a repo on GitHub and it will show up here.</p>';
        reveals();
      }).catch(function () {
        var list = shape([]);
        $("#home-projects").innerHTML = list.length ? list.slice(0, S.homeProjectCount || 3).map(projectRow).join("") : failNote();
        reveals();
      });
    },

    projects: function () {
      document.title = "Projects | " + S.name;
      $("#app").innerHTML =
        '<div class="wrap"><h1 class="display page-title">Projects</h1>' +
        '<p class="intro">Loaded live from my GitHub. A project marked live has a working website.</p>' +
        '<div class="block-head"><h2 class="display sec-title sec-title--sm">Live</h2></div><div class="rows" id="live">' + skeleton + "</div>" +
        '<div class="block-head" style="margin-top:3rem"><h2 class="display sec-title sec-title--sm">More on GitHub</h2></div><div class="rows" id="other"></div></div>';

      function draw(list) {
        var live = list.filter(function (p) { return p.live; });
        var other = list.filter(function (p) { return !p.live; });
        $("#live").innerHTML = live.length ? live.map(projectRow).join("")
          : '<p class="note">No live projects yet. Open a repo on GitHub, click the gear next to About, and add your website link.</p>';
        $("#other").innerHTML = other.map(projectRow).join("") || '<p class="note">Nothing else yet.</p>';
        reveals();
      }
      loadRepos().then(function (r) { draw(shape(r)); })
        .catch(function () {
          var list = shape([]);
          if (list.length) draw(list); else $("#live").innerHTML = failNote();
        });
    },

    internships: function () {
      document.title = "Internships | " + S.name;
      $("#app").innerHTML =
        '<div class="wrap"><h1 class="display page-title">Internships</h1>' +
        '<div class="jobs">' + S.internships.map(jobHTML).join("") + "</div></div>";
    },

    about: function () {
      document.title = "About | " + S.name;
      var photo = S.about.photo ? '<img class="photo" src="' + esc(S.about.photo) + '" alt="Portrait of ' + esc(S.name) + '">' : "";
      var edu = S.about.education.map(function (e) {
        return '<div class="edu"><strong>' + esc(e.title) + "</strong><span>" + esc(e.place) + ", " + esc(e.period) + "</span></div>";
      }).join("");
      $("#app").innerHTML =
        '<div class="wrap"><h1 class="display page-title">About</h1>' +
        '<div class="about-grid"><div class="about-text">' +
          S.about.paragraphs.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") +
        "</div><div>" + photo + skillsHTML() +
          '<div class="skill-group"><h3>Education</h3>' + edu + "</div></div></div></div>";
    },

    contact: function () {
      document.title = "Contact | " + S.name;
      $("#app").innerHTML =
        '<div class="wrap"><h1 class="display page-title">Contact</h1>' +
        '<a class="mail" href="' + esc(gmailLink()) + '" target="_blank" rel="noopener">' + esc(S.email) + "</a>" +
        '<div class="contact-actions">' +
          '<button class="btn btn--solid" id="copy" type="button">Copy email</button>' +
                    '<a class="btn" href="mailto:' + esc(S.email) + '">Open in mail app</a>' +
          (S.resume ? '<a class="btn" href="' + esc(S.resume) + '" download>Download resume</a>' : "") +
        "</div>" +
        '<div class="block" style="margin-top:3rem"><div class="link-list">' + contactLinks() + "</div></div></div>";

      var btn = $("#copy");
      btn.setAttribute("aria-live", "polite");
      btn.addEventListener("click", function () {
        function done() { btn.textContent = "Copied"; setTimeout(function () { btn.textContent = "Copy email"; }, 1600); }
        if (navigator.clipboard) navigator.clipboard.writeText(S.email).then(done, done); else done();
      });
    }
  };

  /* ---------- 6. START ---------- */
  /* Headings rise into view the first time they are scrolled to */
  function reveal() {
    var titles = document.querySelectorAll(".sec-title, .page-title");
    for (var i = 0; i < titles.length; i++) {
      titles[i].innerHTML = '<span class="rv"><span>' + titles[i].innerHTML + "</span></span>";
    }
    var rvs = document.querySelectorAll(".rv");
    if (!("IntersectionObserver" in window) || reduceMotion) {
      for (var j = 0; j < rvs.length; j++) rvs[j].classList.add("in");
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.2 });
    for (var k = 0; k < rvs.length; k++) io.observe(rvs[k]);
  }

  /* Thin red bar at the top that fills as you scroll */
  var bar = document.createElement("div");
  bar.id = "progress";
  document.body.appendChild(bar);
  function progress() {
    var d = document.documentElement, max = d.scrollHeight - d.clientHeight;
    bar.style.transform = "scaleX(" + (max > 0 ? d.scrollTop / max : 0) + ")";
  }
  window.addEventListener("scroll", progress, { passive: true });
  window.addEventListener("resize", progress);

  function start() {
    if (SINGLE) { var h = location.hash.replace("#", ""); page = pages[h] ? h : "home"; }
    else {
      var f = (location.pathname.split("/").pop() || "index").replace(/\.html$/, "");
      page = pages[f] ? f : "home";
    }
    renderChrome();
    (pages[page] || pages.home)();
    reveal();
    reveals();
    if (SINGLE) window.scrollTo(0, 0);
    progress();
  }
  start();
  if (SINGLE) window.addEventListener("hashchange", start);
})();