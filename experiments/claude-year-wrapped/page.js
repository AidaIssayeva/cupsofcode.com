(() => {
  "use strict";

  const config = window.CLAUDE_WRAPPED_CONFIG || {};
  const isProduction = ["cupsofcode.com", "www.cupsofcode.com"].includes(location.hostname);
  const analyticsEnabled = isProduction && /^G-[A-Z0-9]+$/.test(config.measurementId || "");
  const thankYouKey = "cupsofcode:claude-year-wrapped:thanks:v1";

  if (analyticsEnabled) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", config.measurementId, {
      // Exclude query strings and fragments, which can contain private values.
      page_location: location.origin + location.pathname,
      page_title: document.title,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(config.measurementId);
    document.head.appendChild(script);
  }

  function track(eventName, placement) {
    if (!analyticsEnabled) return false;
    window.gtag("event", eventName, {
      send_to: config.measurementId,
      project: "claude_year_wrapped",
      placement,
      transport_type: "beacon",
    });
    return true;
  }

  // Never delay downloads or navigation for analytics. These are intent events,
  // not proof that a download completed or the plugin was installed.
  document.querySelectorAll("a[data-track]").forEach(link => {
    const record = () => track(link.dataset.track, link.dataset.location);
    link.addEventListener("click", record);
    link.addEventListener("auxclick", event => { if (event.button === 1) record(); });
  });

  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  const panels = Array.from(document.querySelectorAll(".setup-panel"));
  function selectPanel(id, focus = false) {
    tabs.forEach(tab => {
      const selected = tab.getAttribute("aria-controls") === id;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (selected && focus) tab.focus();
    });
    panels.forEach(panel => { panel.hidden = panel.id !== id; });
  }
  panels.forEach(panel => {
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", panel.id + "-tab");
    panel.tabIndex = 0;
  });
  document.getElementById("setup-tabs").hidden = false;
  selectPanel(location.hash.startsWith("#terminal") ? "terminal" : "desktop");
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectPanel(tab.getAttribute("aria-controls")));
    tab.addEventListener("keydown", event => {
      let next;
      if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
      if (event.key === "ArrowLeft") next = (index + tabs.length - 1) % tabs.length;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = tabs.length - 1;
      if (next === undefined) return;
      event.preventDefault();
      selectPanel(tabs[next].getAttribute("aria-controls"), true);
    });
  });
  window.addEventListener("hashchange", () => {
    const panel = panels.find(item => location.hash.startsWith("#" + item.id));
    if (panel) selectPanel(panel.id);
  });

  const copyStatus = document.getElementById("copy-status");
  document.querySelectorAll("button[data-copy]").forEach(button => {
    button.hidden = false;
    button.addEventListener("click", async () => {
      const source = document.getElementById(button.dataset.copy);
      try {
        await navigator.clipboard.writeText(source.textContent.trim());
        button.textContent = "Copied!";
        copyStatus.textContent = "Copied to clipboard.";
      } catch (_) {
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(source);
        selection.removeAllRanges();
        selection.addRange(range);
        button.textContent = "Select & copy";
        copyStatus.textContent = "Text selected. Press Command C on Mac or Control C on Windows to copy.";
      }
      window.setTimeout(() => { button.textContent = "Copy"; }, 2500);
    });
  });

  const thankYou = document.getElementById("thank-you");
  const thanksStatus = document.getElementById("thanks-status");
  let thanked = false;
  try { thanked = localStorage.getItem(thankYouKey) === "1"; } catch (_) { /* Storage is optional. */ }
  function showThanks(returnVisit = false) {
    thankYou.setAttribute("aria-pressed", "true");
    thankYou.querySelector("span").textContent = "Thank you!";
    thankYou.disabled = true;
    thanksStatus.textContent = returnVisit ? "You’ve already left a little love. Thank you!" : "That means a lot. Thanks for being here!";
  }
  if (thanked) showThanks(true);
  else thankYou.disabled = false;
  thankYou.addEventListener("click", () => {
    if (thanked) return;
    thanked = true;
    if (track("wrapped_thank_you", "thanks")) {
      try { localStorage.setItem(thankYouKey, "1"); } catch (_) { /* Still deduplicated for this page visit. */ }
    }
    showThanks();
  });
  window.addEventListener("storage", event => {
    if (event.key === thankYouKey && event.newValue === "1") {
      thanked = true;
      showThanks(true);
    }
  });
})();
