(() => {
  // Find the existing notifications (bell) button in the top navigation bar
  const alertsBtn = document.querySelector(
    '.p-navgroup-link--alerts, a[href*="/account/alerts"]',
  );
  if (!alertsBtn) return;

  // Create a shared dropdown panel for filtered results
  const panel = document.createElement("div");
  panel.id = "tf-split-alerts-panel";
  Object.assign(panel.style, {
    position: "fixed",
    top: "52px",
    left: "20px",
    width: "360px",
    maxHeight: "440px",
    overflowY: "auto",
    background: "#fff",
    color: "#141414",
    border: "1px solid #cbcbcb",
    borderRadius: "4px",
    boxShadow: "0 5px 15px rgba(0,0,0,0.25)",
    zIndex: "99999",
    display: "none",
    direction: "rtl",
    textAlign: "right",
    fontFamily: "inherit",
    fontSize: "13px",
  });
  document.body.appendChild(panel);

  let activeFilter = null;

  // Helper to create a matching top-bar icon button
  function createNavButton(id, title, svgPath, filterType) {
    const btn = document.createElement("a");
    btn.id = id;
    btn.href = "#";
    btn.title = title;
    btn.className = alertsBtn.className
      .replace("p-navgroup-link--alerts", "")
      .trim();
    btn.style.cursor = "pointer";
    btn.style.display = "inline-flex";
    btn.style.alignItems = "center";
    btn.style.justifyContent = "center";
    //the next line is commented out because it was causing the icon to be at the top of the button instead of centered vertically
    //btn.style.padding = "0 10px";

    btn.innerHTML = `
      <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="${svgPath}"></path>
      </svg>
    `;

    btn.addEventListener("click", async (e) => {
      e.preventDefault();
      e.stopPropagation();

      if (panel.style.display === "block" && activeFilter === filterType) {
        panel.style.display = "none";
        activeFilter = null;
        return;
      }

      activeFilter = filterType;
      const rect = btn.getBoundingClientRect();
      panel.style.top = `${rect.bottom + 6}px`;
      panel.style.left = `${Math.max(10, rect.left - 150)}px`;
      panel.style.display = "block";
      panel.innerHTML = `<div style="padding:14px; text-align:center; color:#666;">טוען ${title}...</div>`;

      await loadFilteredAlerts(filterType, title);
    });

    return btn;
  }

  // Fetch /account/alerts and filter items by type
  async function loadFilteredAlerts(filterType, title) {
    try {
      const res = await fetch("/account/alerts", {
        credentials: "same-origin",
      });
      const html = await res.text();
      const doc = new DOMParser().parseFromString(html, "text/html");

      // XenForo alert rows
      const alertRows = Array.from(
        doc.querySelectorAll(".alert, li.block-row"),
      );

      const filtered = alertRows.filter((row) => {
        const text = row.textContent || "";
        if (filterType === "quotes") {
          return text.includes("ציטט");
        }
        if (filterType === "thanks") {
          return (
            text.includes("תודה") ||
            text.includes("הגיב להודעתך") ||
            text.includes("לייק")
          );
        }
        return false;
      });

      let headerHtml = `
        <div style="padding:10px 12px; background:#f5f5f5; border-bottom:1px solid #e0e0e0; font-weight:bold; display:flex; justify-content:space-between; align-items:center;">
          <span>${title} אחרונים</span>
          <a href="/account/alerts" style="font-size:12px; font-weight:normal; color:#2577b1;">כל ההתראות</a>
        </div>
      `;

      if (!filtered.length) {
        panel.innerHTML =
          headerHtml +
          `<div style="padding:16px; text-align:center; color:#777;">לא נמצאו התראות מסוג ${title}.</div>`;
        return;
      }

      const itemsHtml = filtered
        .slice(0, 20)
        .map((row) => {
          // Clean up checkboxes or extra controls if present
          row
            .querySelectorAll("input[type='checkbox']")
            .forEach((el) => el.remove());
          return `<div style="padding:10px 12px; border-bottom:1px solid #eee; line-height:1.45;">${row.innerHTML}</div>`;
        })
        .join("");

      panel.innerHTML = headerHtml + itemsHtml;
    } catch (err) {
      panel.innerHTML = `<div style="padding:14px; color:#b00;">שגיאה בטעינת ההתראות. נסה לרענן את העמוד.</div>`;
    }
  }

  // Quote icon SVG path & Thumbs-up (תודה) icon SVG path
  const quotePath = "M6 17h3l2-4V7H5v6h3zm8 0h3l2-4V7h-6v6h3z";
  const thanksPath =
    "M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z";

  const quotesBtn = createNavButton(
    "tf-quotes-btn",
    "ציטוטים",
    quotePath,
    "quotes",
  );
  const thanksBtn = createNavButton(
    "tf-thanks-btn",
    "תודות",
    thanksPath,
    "thanks",
  );

  // Insert the 2 buttons right next to the circled bell button
  alertsBtn.insertAdjacentElement("afterend", quotesBtn);
  quotesBtn.insertAdjacentElement("afterend", thanksBtn);

  // Close dropdown when clicking anywhere outside
  document.addEventListener("click", (e) => {
    if (
      !panel.contains(e.target) &&
      e.target !== quotesBtn &&
      e.target !== thanksBtn
    ) {
      panel.style.display = "none";
      activeFilter = null;
    }
  });
})();
