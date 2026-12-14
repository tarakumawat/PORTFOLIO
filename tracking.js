// tracking.js: sends events to Google Tag Manager
(function () {
  function send(name, params) {
    window.dataLayer = window.dataLayer || [];
    var data = { event: name };
    for (var k in params) data[k] = params[k];
    window.dataLayer.push(data);
  }

  // 1. Click tracking
  document.addEventListener("click", function (e) {
    var el = e.target.closest("a, button");
    if (!el) return;
    var href = (el.getAttribute("href") || "").toLowerCase();
    var text = (el.innerText || el.getAttribute("aria-label") || "").trim().slice(0, 60);

    var custom = el.getAttribute("data-track");
    if (custom) return send(custom, { link_text: text });

    if (/\.(pdf|docx?|zip)$/.test(href.split("?")[0])) return send("file_download", { link_text: text });
    if (href.startsWith("mailto:")) return send("contact_email_click", { link_text: text });
    if (href.startsWith("tel:")) return send("contact_phone_click", { link_text: text });
    if (href.includes("linkedin.com")) return send("click_linkedin", { link_text: text });
    if (href.includes("github.com")) return send("click_github", { link_text: text });
    if (href.startsWith("http") && !href.includes(location.hostname)) {
      return send("click_external_link", { link_text: text });
    }
  });

  // 2. Section views
  var sections = document.querySelectorAll("section[id]");
  if ("IntersectionObserver" in window && sections.length) {
    var seen = {};
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var id = entry.target.id;
        if (entry.isIntersecting && !seen[id]) {
          seen[id] = true;
          send("section_view", { section_name: id });
        }
      });
    }, { threshold: 0.4 });
    sections.forEach(function (s) { observer.observe(s); });
  }

  // 3. Scroll depth
  var marks = { 25: false, 50: false, 75: false, 100: false };
  window.addEventListener("scroll", function () {
    var h = document.documentElement;
    var pct = ((h.scrollTop + window.innerHeight) / h.scrollHeight) * 100;
    Object.keys(marks).forEach(function (m) {
      if (!marks[m] && pct >= Number(m)) {
        marks[m] = true;
        send("scroll_depth", { percent: Number(m) });
      }
    });
  }, { passive: true });

  // 4. Time on page
  [30, 60, 120].forEach(function (sec) {
    setTimeout(function () { send("time_on_page", { seconds: sec }); }, sec * 1000);
  });
})();
