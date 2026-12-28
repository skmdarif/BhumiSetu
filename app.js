(function () {
  "use strict";

  // Fill these two after deploying support-relay/worker.js on Cloudflare Workers:
  const SUPPORT_RELAY_URL = "https://bhumisetu-support.ebhumi-arif.workers.dev";
  const TELEGRAM_BOT_URL = "https://t.me/BhumiSetu_bot";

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
      if (result) result.textContent = "অনুগ্রহ করে সমস্যার সংক্ষিপ্ত বিবরণ লিখুন।";
      return;
    }

    const formatted = `[BhumiSetu v1.0.0 • 24/7 Support]\nDevice ID: ${dev}\nTopic: ${topic}\nIssue: ${details}`;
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
          if (result) result.textContent = `সরাসরি টেলিগ্রাম সাপোর্টে পাঠানো হয়েছে ✓ (${data.ticketId || "SENT"})।`;
          return;
        }
      } catch { }
    }

    if (result) result.textContent = "সাপোর্ট বার্তা কপি হয়েছে — টেলিগ্রাম বটে পেস্ট করুন (অথবা রিলে URL যুক্ত করুন)।";
  });

  document.getElementById("ghPingPortalBtn")?.addEventListener("click", async () => {
    const out = document.getElementById("ghPingStatus");
    if (out) out.textContent = "বাংলারভূমি সার্ভার পরীক্ষা করা হচ্ছে...";
    const started = Date.now();
    try {
      await fetch("https://banglarbhumi.gov.in/BanglarBhumi/Home.action", { mode: "no-cors", cache: "no-store" });
      if (out) out.textContent = `বাংলারভূমি সার্ভার সাড়া দিয়েছে (${Date.now() - started} ms)।`;
    } catch {
      if (out) out.textContent = "সরাসরি কানেকশন পাওয়া যায়নি বা ব্রাউজার থেকে ব্লক করা হয়েছে।";
    }
  });
})();
