/* Visitor name prompt — asks for a name every time the site is opened (once per tab/session). The name is sent to /api/visit, which emails it to the site owner. */
(function () {
  "use strict";
  var KEY = "up_visitor_name";
  var PENDING = "up_visitor_pending";
  var ENDPOINT = "/api/visit";

  /* Search engines, link-preview bots and automated audits never see the prompt. Add ?gate=1 to the URL to force it (testing). */
  var forced = /[?&]gate=1(&|$)/.test(location.search);
  var bot = /bot|crawl|spider|slurp|lighthouse|pagespeed|headless|preview|facebookexternalhit|whatsapp|telegram|bing|yandex|baidu|duckduck/i.test(navigator.userAgent) || navigator.webdriver;
  if (bot && !forced) return;

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  /* "asked already" is remembered only for this tab, so every fresh visit gets the prompt again */
  function sget(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function sset(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }

  function clean(n) { return String(n || "").replace(/\s+/g, " ").trim(); }
  /* Needs at least two words (first name + surname), each made of letters only (. ' - allowed), 2+ letters in two of them. */
  function valid(n) {
    if (n.length < 5 || n.length > 60) return false;
    if (/(.)\1{3,}/u.test(n)) return false;
    var parts = n.split(" ");
    if (parts.length < 2 || parts.length > 6) return false;
    var wordRe = /^\p{L}[\p{L}.'’\-]*$/u, long = 0;
    for (var i = 0; i < parts.length; i++) {
      if (!wordRe.test(parts[i])) return false;
      if (parts[i].replace(/[^\p{L}]/gu, "").length >= 2) long++;
    }
    return long >= 2;
  }

  function send(name) {
    try {
      return fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name, page: location.pathname, hp: "" }),
        keepalive: true
      }).then(function (r) { if (r.ok) del(PENDING); else set(PENDING, name); })
        .catch(function () { set(PENDING, name); });
    } catch (e) { set(PENDING, name); }
  }

  /* already answered in this tab (e.g. moving from the home page to a generator) -> no second prompt */
  if (valid(clean(sget(KEY))) && !forced) return;

  /* an earlier email that failed to send is retried quietly */
  var pend = clean(get(PENDING));
  if (valid(pend)) send(pend);

  var css = ".vg{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:20px;" +
    "background:rgba(18,14,30,.58);-webkit-backdrop-filter:blur(7px);backdrop-filter:blur(7px);font-family:Inter,system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif}" +
    ".vg *{box-sizing:border-box}" +
    ".vg-card{width:100%;max-width:420px;background:#fff;color:#1d1a22;border-radius:20px;padding:28px 26px 22px;box-shadow:0 24px 60px -12px rgba(0,0,0,.45);animation:vg-in .25s ease-out}" +
    ".vg-ico{width:46px;height:46px;border-radius:14px;display:grid;place-items:center;background:var(--primary,var(--maroon,#8b1a28));color:#fff;margin-bottom:14px}" +
    ".vg h2{margin:0 0 6px;font-size:1.3rem;line-height:1.25;font-weight:700}" +
    ".vg p{margin:0}.vg-d{font-size:.9rem;line-height:1.5;color:#5b5666;margin-bottom:16px!important}" +
    ".vg-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}" +
    ".vg-in{width:100%;height:50px;padding:0 14px;border:1px solid #cfd0dc;border-radius:12px;background:#fff;font:inherit;font-size:16px;color:#1d1a22;transition:border-color .15s,box-shadow .15s}" +
    ".vg-in::placeholder{color:#9a98a8}" +
    ".vg-in:focus{outline:none;border-color:var(--primary,var(--maroon,#8b1a28));box-shadow:0 0 0 4px color-mix(in srgb,var(--primary,var(--maroon,#8b1a28)) 18%,transparent)}" +
    ".vg-in[aria-invalid=true]{border-color:#c0283c}" +
    ".vg-err{margin-top:8px!important;font-size:.84rem;line-height:1.4;color:#b3203a}" +
    ".vg-btn{margin-top:14px;width:100%;height:50px;border:0;border-radius:12px;background:var(--primary,var(--maroon,#8b1a28));color:#fff;font:inherit;font-size:1rem;font-weight:600;cursor:pointer;transition:filter .15s,transform .05s}" +
    ".vg-btn:hover{filter:brightness(1.08)}.vg-btn:active{transform:translateY(1px)}.vg-btn:focus-visible{outline:3px solid #1d1a22;outline-offset:2px}" +
    ".vg-note{margin-top:14px!important;font-size:.76rem;line-height:1.5;color:#7a7687}" +
    ".vg-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}" +
    ".vg-shake{animation:vg-sh .35s}" +
    "@keyframes vg-in{from{opacity:0;transform:translateY(10px) scale(.98)}to{opacity:1;transform:none}}" +
    "@keyframes vg-sh{20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}" +
    "@media (prefers-reduced-motion:reduce){.vg-card,.vg-shake{animation:none}}";

  function show() {
    var style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);

    var wrap = document.createElement("div");
    wrap.className = "vg";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute("aria-labelledby", "vg-t");
    wrap.setAttribute("aria-describedby", "vg-d");
    wrap.innerHTML =
      '<form class="vg-card" novalidate>' +
      '<div class="vg-ico" aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></div>' +
      '<h2 id="vg-t">Welcome! What is your Name?</h2>' +
      '<p class="vg-d" id="vg-d">Please enter your full name to continue.</p>' +
      '<label class="vg-sr" for="vg-n">Full name</label>' +
      '<input class="vg-in" id="vg-n" name="name" type="text" inputmode="text" autocomplete="name" autocapitalize="words" spellcheck="false" enterkeyhint="go" maxlength="60" placeholder="Enter your name" required />' +
      '<input class="vg-hp" name="website" type="text" tabindex="-1" autocomplete="off" aria-hidden="true" />' +
      '<p class="vg-err" id="vg-e" role="alert" hidden></p>' +
      '<button class="vg-btn" type="submit">Continue</button>' +
      '<p class="vg-note">Tell us your name before exploring our tools and discovering what we have to offer. Get started and enjoy using all our features as much as you like !</p>' +
      '</form>';
    document.body.appendChild(wrap);

    /* keep the page behind the prompt untouched until a name is given */
    var hidden = [];
    Array.prototype.forEach.call(document.body.children, function (el) {
      if (el !== wrap && el.tagName !== "SCRIPT" && el.tagName !== "STYLE") {
        el.setAttribute("inert", ""); el.setAttribute("aria-hidden", "true"); hidden.push(el);
      }
    });
    var prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    var form = wrap.firstChild, input = wrap.querySelector("#vg-n"), err = wrap.querySelector("#vg-e"), card = form;
    setTimeout(function () { input.focus(); }, 60);

    input.addEventListener("input", function () {
      input.removeAttribute("aria-invalid"); err.hidden = true;
    });

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var name = clean(input.value);
      input.value = name;
      if (!valid(name)) {
        input.setAttribute("aria-invalid", "true");
        err.textContent = name.indexOf(" ") === -1 && name
          ? "Please enter your full name (for example: Rahul Sharma)."
          : "Please enter your real full name, letters only (for example: Rahul Sharma).";
        err.hidden = false;
        card.classList.remove("vg-shake"); void card.offsetWidth; card.classList.add("vg-shake");
        input.focus();
        return;
      }
      sset(KEY, name);
      if (!form.elements.website.value) send(name); /* a filled hidden field means a bot — skip the email */
      hidden.forEach(function (el) { el.removeAttribute("inert"); el.removeAttribute("aria-hidden"); });
      document.documentElement.style.overflow = prevOverflow;
      wrap.remove(); style.remove();
    });
  }

  if (document.body) show(); else document.addEventListener("DOMContentLoaded", show);
})();
