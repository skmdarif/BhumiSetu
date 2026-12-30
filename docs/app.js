(function () {
  "use strict";

  const SUPPORT_RELAY_URL = "https://bhumisetu-support.ebhumi-arif.workers.dev";
  const TELEGRAM_BOT_URL = "https://t.me/BhumiSetu_bot";

  function escapeHtml(text) {
    return String(text || "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  // Render Notice Banner from updates-data.js
  const noticeMount = document.getElementById("bsNoticeMount");
  const nb = window.BS_NOTICE_BANNER;
  if (noticeMount && nb && nb.active) {
    noticeMount.innerHTML = `
      <div class="notice-banner">
        <div>
          <span class="notice-pill">${escapeHtml(nb.badge || "NOTICE")}</span>
          <strong>${escapeHtml(nb.title)}</strong> — ${escapeHtml(nb.message)}
        </div>
        <small style="font-weight:700;opacity:0.9;">${escapeHtml(nb.date || "")}</small>
      </div>
    `;
  }

  // Render Filterable Updates / Changelog Timeline from updates-data.js
  function renderUpdates(tagFilter = "ALL") {
    const listEl = document.getElementById("bsUpdatesList");
    if (!listEl) return;
    const all = Array.isArray(window.BS_UPDATES) ? window.BS_UPDATES : [];
    const items = tagFilter === "ALL" ? all : all.filter(u => u.tag === tagFilter);
    listEl.innerHTML = items.map(u => `
      <article class="update-item">
        <div class="update-head">
          <div>
            <span class="tag tag-${escapeHtml(u.tag)}">${escapeHtml(u.tag)}</span>
            <strong style="margin-left:8px;font-size:12.5px;color:#7dd3fc;">${escapeHtml(u.version)}</strong>
          </div>
          <span style="font-size:12px;color:#94a3b8;font-weight:700;">${escapeHtml(u.date)}</span>
        </div>
        <h3>${escapeHtml(u.title)}</h3>
        <p>${escapeHtml(u.summary)}</p>
        <ul>${(u.highlights || []).map(h => `<li>${escapeHtml(h)}</li>`).join("")}</ul>
      </article>
    `).join("") || '<div class="update-item">এই বিভাগে এখনো কোনো আপডেট নেই।</div>';
  }

  document.querySelectorAll(".filter-btn[data-tag]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderUpdates(btn.dataset.tag || "ALL");
    });
  });
  renderUpdates("ALL");

  const tgLink = document.getElementById("supTgBotLink");
  if (tgLink && TELEGRAM_BOT_URL.length > "https://t.me/".length) {
    tgLink.href = TELEGRAM_BOT_URL;
    tgLink.style.display = "inline-block";
  }

  document.getElementById("supBuildBtn")?.addEventListener("click", async () => {
    const dev = (document.getElementById("supDeviceId")?.value || "").trim() || "BS-NOT-SET";
    const topic = document.getElementById("supTopic")?.value || "General";
    const details = (document.getElementById("supDetails")?.value || "").trim();
    const result = document.getElementById("supResult");

    if (!details) {
      if (result) result.textContent = "অনুগ্রহ করে সংক্ষিপ্ত বিবরণ লিখুন।";
      return;
    }

    const formatted = `[BhumiSetu v1.0.1 • Support 9AM-2AM]\nDevice ID: ${dev}\nTopic: ${topic}\nMessage: ${details}`;
    try { await navigator.clipboard.writeText(formatted); } catch { }

    if (/^https:\/\//i.test(SUPPORT_RELAY_URL)) {
      if (result) result.textContent = "টেলিগ্রাম সাপোর্টে পাঠানো হচ্ছে...";
      try {
        const res = await fetch(SUPPORT_RELAY_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            deviceId: dev,
            category: topic,
            message: details,
            source: "GitHub Dashboard",
            pageUrl: window.location.href
          })
        });
        const data = await res.json().catch(() => null);
        if (res.ok && data && data.sentToTelegram) {
          document.getElementById("supDetails").value = "";
          if (result) result.textContent = `সরাসরি টেলিগ্রাম সাপোর্টে পাঠানো হয়েছে ✓ (${data.ticketId || "SENT"})। (সময়: সকাল ৯:০০ – রাত ২:০০)`;
          return;
        }
      } catch { }
    }

    if (result) result.textContent = "বার্তা কপি হয়েছে — @BhumiSetu_bot-এ পেস্ট করুন।";
  });

  document.getElementById("ghPingPortalBtn")?.addEventListener("click", async () => {
    const box = document.getElementById("ghSpeedBox");
    const titleEl = document.getElementById("ghSpeedTitle");
    const descEl = document.getElementById("ghSpeedDesc");
    if (titleEl) titleEl.textContent = "বাংলারভূমি সার্ভার স্পিড পরীক্ষা হচ্ছে...";
    if (box) box.className = "speed-box";

    const started = Date.now();
    const checked12h = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
    try {
      await fetch("https://banglarbhumi.gov.in/BanglarBhumi/Home.action", { mode: "no-cors", cache: "no-store" });
      const ms = Date.now() - started;
      if (ms <= 1200) {
        if (box) box.className = "speed-box speed-fast";
        if (titleEl) titleEl.textContent = `🟢 সার্ভার স্পিড: দ্রুত (Fast • ${ms} ms)`;
        if (descEl) descEl.textContent = `বাংলারভূমি পোর্টাল স্বাভাবিক ও দ্রুত চলছে। প্রিন্ট ও মিউটেশন কাজের জন্য উপযুক্ত সময় (${checked12h})।`;
      } else {
        if (box) box.className = "speed-box speed-slow";
        if (titleEl) titleEl.textContent = `🟡 সার্ভার স্পিড: ধীর (Slow • ${ms} ms)`;
        if (descEl) descEl.textContent = `সার্ভারে চাপ বেশি রয়েছে। পেজ বা ওটিপি লোড হতে একটু সময় লাগতে পারে (${checked12h})।`;
      }
    } catch {
      if (box) box.className = "speed-box speed-down";
      if (titleEl) titleEl.textContent = "🔴 সার্ভার সংযোগ পাওয়া যায়নি (Blocked / Offline)";
      if (descEl) descEl.textContent = `বাংলারভূমি সার্ভার সাড়া দেয়নি অথবা ব্রাউজার থেকে ব্লক করা হয়েছে (${checked12h})।`;
    }
  });
})();
