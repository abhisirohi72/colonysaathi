// Interactive Prototype Logic for ColonySaathi

const state = {
  lang: "hi",
  role: "committee", // 'committee' | 'resident' | 'admin'
  page: "dashboard",
  houseSearch: "",
  houseFilter: "all",
  complaintFilter: "all",
  waTemplate: "bill",
  residentHouseId: "A-104",
  pendingPhotoData: null,
};

const NAV_BY_ROLE = {
  committee: [
    { id: "dashboard", icon: "📊" },
    { id: "houses", icon: "🏠" },
    { id: "bills", icon: "🧾" },
    { id: "payments", icon: "💰" },
    { id: "expenses", icon: "📉" },
    { id: "reports", icon: "📑" },
    { id: "complaints", icon: "🛠️", badge: () => DEMO_DATA.complaints.filter(c => c.status !== "Hal Ho Gayi").length },
    { id: "notices", icon: "📢" },
    { id: "whatsapp", icon: "💬" },
  ],
  resident: [
    { id: "res_home", icon: "🏠" },
    { id: "res_receipts", icon: "🧾" },
    { id: "res_complaints", icon: "🛠️" },
    { id: "res_notices", icon: "📢" },
  ],
  admin: [
    { id: "admin_colonies", icon: "🏘️" },
    { id: "admin_plans", icon: "💳" },
  ],
};

function fmt(num) {
  return "₹" + Number(num || 0).toLocaleString("en-IN");
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function showToast(msg) {
  const container = document.getElementById("toastContainer");
  if (!container) return;
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

function nowTimeLabel() {
  return new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
}

function todayDateLabel() {
  return new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

// ---------- Modal Helpers ----------
function openModal(title, bodyHtml, footerHtml = "") {
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalBody").innerHTML = bodyHtml;
  document.getElementById("modalFooter").innerHTML = footerHtml;
  document.getElementById("modalOverlay").classList.remove("hidden");
}

function closeModal() {
  state.pendingPhotoData = null;
  document.getElementById("modalOverlay").classList.add("hidden");
}

function handlePhotoSelect(input) {
  const file = input.files && input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    state.pendingPhotoData = e.target.result;
    const prev = document.getElementById("photoUploadPreview");
    if (prev) {
      prev.innerHTML = `<img src="${state.pendingPhotoData}" style="max-height:90px;border-radius:8px;border:1px solid var(--border)" />`;
    }
  };
  reader.readAsDataURL(file);
}

// ---------- Navigation & Chrome ----------
function renderChrome() {
  document.getElementById("brandTagline").textContent = I18N[state.lang].tagline;
  document.getElementById("roleLabel").textContent = I18N[state.lang].roleLabel;
  document.getElementById("auditNote").textContent = I18N[state.lang].auditNote;
  document.getElementById("resetBtnText").textContent = I18N[state.lang].resetBtn;
  document.getElementById("langText").textContent = I18N[state.lang].langBtn;
  document.getElementById("topbarBreadcrumb").textContent = I18N[state.lang].nav[state.page] || "Dashboard";

  if (state.role === "admin") {
    document.getElementById("activeColonyLabel").textContent = "SaaS Platform";
    document.getElementById("activeColonyName").textContent = "ColonySaathi HQ";
    document.getElementById("activeColonyMeta").textContent = `${DEMO_DATA.saasColonies.length} Colonies Active`;
  } else if (state.role === "resident") {
    const h = DEMO_DATA.houses.find(x => x.id === state.residentHouseId) || DEMO_DATA.houses[0];
    state.residentHouseId = h.id;
    document.getElementById("activeColonyLabel").textContent = I18N[state.lang].activeColony;
    document.getElementById("activeColonyName").textContent = DEMO_DATA.colony.name;
    document.getElementById("activeColonyMeta").textContent = `Ghar ${h.id} • ${h.resident}`;
  } else {
    document.getElementById("activeColonyLabel").textContent = I18N[state.lang].activeColony;
    document.getElementById("activeColonyName").textContent = DEMO_DATA.colony.name;
    document.getElementById("activeColonyMeta").textContent = `${DEMO_DATA.houses.length} Ghar (Demo) • ${DEMO_DATA.colony.month}`;
  }

  document.querySelectorAll(".role-pill").forEach(btn => {
    const r = btn.dataset.role;
    btn.textContent = I18N[state.lang].roles[r];
    btn.classList.toggle("active", r === state.role);
  });

  const nav = document.getElementById("sidebarNav");
  nav.innerHTML = NAV_BY_ROLE[state.role]
    .map(item => {
      const label = I18N[state.lang].nav[item.id];
      const badgeCount = item.badge ? item.badge() : 0;
      return `
        <button class="nav-item ${state.page === item.id ? "active" : ""}" onclick="navigate('${item.id}')">
          <span class="nav-item-left">
            <span>${item.icon}</span>
            <span>${label}</span>
          </span>
          ${badgeCount > 0 ? `<span class="nav-badge">${badgeCount}</span>` : ""}
        </button>
      `;
    })
    .join("");
}

function navigate(pageId) {
  state.page = pageId;
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("sidebarBackdrop").classList.remove("open");
  renderChrome();
  renderPage();
}

function switchRole(role) {
  state.role = role;
  state.page = NAV_BY_ROLE[role][0].id;
  renderChrome();
  renderPage();
}

// ---------- Page Router ----------
function renderPage() {
  const main = document.getElementById("mainContent");
  const pages = {
    dashboard: renderDashboard,
    houses: renderHouses,
    bills: renderBills,
    payments: renderPayments,
    expenses: renderExpenses,
    reports: renderReports,
    complaints: renderComplaints,
    notices: renderNotices,
    whatsapp: renderWhatsApp,
    res_home: renderResidentHome,
    res_receipts: renderResidentReceipts,
    res_complaints: renderResidentComplaints,
    res_notices: renderNotices,
    admin_colonies: renderAdminColonies,
    admin_plans: renderAdminPlans,
  };
  main.innerHTML = (pages[state.page] || renderDashboard)();
}

// ---------- Committee Views ----------
function renderDashboard() {
  const hi = state.lang === "hi";
  const fin = getFinancialSummary();

  const trend = [...DEMO_DATA.monthlyTrend, { month: "Nov", income: fin.totalCollected, expense: fin.totalExpenses }];
  const maxTrend = Math.max(140000, ...trend.map(m => Math.max(m.income, m.expense)));

  const barsHtml = trend
    .map(m => {
      const incH = Math.max(8, Math.round((m.income / maxTrend) * 125));
      const expH = Math.max(8, Math.round((m.expense / maxTrend) * 125));
      return `
        <div class="bar-col">
          <div class="bar-pair">
            <div class="bar bar-income" style="height:${incH}px" title="${m.month} Aaya: ${fmt(m.income)}"></div>
            <div class="bar bar-expense" style="height:${expH}px" title="${m.month} Kharcha: ${fmt(m.expense)}"></div>
          </div>
          <div class="bar-label">${m.month}</div>
        </div>
      `;
    })
    .join("");

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">${hi ? "Aaj ka Hisaab — November 2026" : "Dashboard — November 2026"}</h1>
        <p class="page-subtitle">${hi ? "Colony ka poora paisa, kharcha aur bakaaya ek nazar mein (Live updates)" : "Live colony collection, expenses, and pending dues"}</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-secondary" onclick="openExpenseModal()">📉 ${hi ? "Kharcha Likhein" : "Add Expense"}</button>
        <button class="btn btn-primary" onclick="openPaymentModal()">💰 ${hi ? "Paisa Entry & Raseed" : "Record Payment"}</button>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-top"><span class="kpi-label">${hi ? "Is Mahine Total Aaya" : "Total Collection (Nov)"}</span><span class="kpi-icon">📥</span></div>
        <div class="kpi-value green">${fmt(fin.totalCollected)}</div>
        <div class="kpi-sub">${hi ? `${DEMO_DATA.payments.length} raseedein + baaki ghar` : `${DEMO_DATA.payments.length} receipts recorded`}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-top"><span class="kpi-label">${hi ? "Total Kharcha Hua" : "Total Expenses"}</span><span class="kpi-icon">📤</span></div>
        <div class="kpi-value red">${fmt(fin.totalExpenses)}</div>
        <div class="kpi-sub">${hi ? `${DEMO_DATA.expenses.length} bills (photo proof ke saath)` : `${DEMO_DATA.expenses.length} bills with photo proof`}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-top"><span class="kpi-label">${hi ? "Is Mahine Bacha Hua" : "Net Surplus (Nov)"}</span><span class="kpi-icon">🏦</span></div>
        <div class="kpi-value teal">${fmt(fin.netSurplus)}</div>
        <div class="kpi-sub">${hi ? `Kul Colony Fund: ${fmt(fin.closingBalance)}` : `Total Fund: ${fmt(fin.closingBalance)}`}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-top"><span class="kpi-label">${hi ? "Bakaaya (Pending)" : "Pending Dues"}</span><span class="kpi-icon">⏳</span></div>
        <div class="kpi-value">${fmt(fin.totalDue)}</div>
        <div class="kpi-sub">${hi ? `${fin.dueHouses.length} gharo se paisa aana baki hai` : `${fin.dueHouses.length} houses pending`}</div>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-header">
          <h2 class="card-title">${hi ? "6 Mahine ka Aaya vs Kharcha" : "6-Month Income vs Expense"}</h2>
          <span class="badge badge-teal">${hi ? "Live Chart" : "Live Chart"}</span>
        </div>
        <div class="bar-chart">${barsHtml}</div>
        <div class="chart-legend">
          <span><span class="legend-dot" style="background:var(--primary)"></span>${hi ? "Paisa Aaya" : "Income"}</span>
          <span><span class="legend-dot" style="background:var(--accent)"></span>${hi ? "Kharcha" : "Expense"}</span>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">${hi ? "Turant Kaam Karein" : "Quick Actions"}</h2>
        </div>
        <div class="quick-actions">
          <button class="quick-btn" onclick="openPaymentModal()">
            <div class="quick-btn-icon">🧾</div>
            <div class="quick-btn-title">${hi ? "Paisa Lena & Raseed" : "Collect & Receipt"}</div>
            <div class="quick-btn-sub">${hi ? "Cash / UPI / Bank entry" : "Instant receipt"}</div>
          </button>
          <button class="quick-btn" onclick="openExpenseModal()">
            <div class="quick-btn-icon">📸</div>
            <div class="quick-btn-title">${hi ? "Naya Kharcha Likhein" : "Log Expense"}</div>
            <div class="quick-btn-sub">${hi ? "Bill ki photo ke saath" : "With bill photo"}</div>
          </button>
          <button class="quick-btn" onclick="openNoticeModal()">
            <div class="quick-btn-icon">📢</div>
            <div class="quick-btn-title">${hi ? "Notice Bhejein" : "Send Notice"}</div>
            <div class="quick-btn-sub">${hi ? "Meeting, Paani band, Event" : "Broadcast notice"}</div>
          </button>
          <button class="quick-btn" onclick="openAddHouseModal()">
            <div class="quick-btn-icon">🏠</div>
            <div class="quick-btn-title">${hi ? "Naya Ghar Jodein" : "Add House"}</div>
            <div class="quick-btn-sub">${hi ? "Malik ya Kirayedaar" : "Owner or Tenant"}</div>
          </button>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h2 class="card-title">${hi ? "Haal hi ka Audit Record (Koi Entry Delete Nahi Hoti)" : "Recent Audit Trail (Immutable Log)"}</h2>
        <button class="btn btn-secondary btn-sm" onclick="navigate('reports')">${hi ? "Poori Report Dekhein" : "View Full Report"}</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>${hi ? "Samay" : "Time"}</th>
              <th>${hi ? "Kisne Kiya" : "Performed By"}</th>
              <th>${hi ? "Kaam" : "Action"}</th>
              <th>${hi ? "Jaankari" : "Details"}</th>
            </tr>
          </thead>
          <tbody>
            ${DEMO_DATA.auditLog
              .slice(0, 6)
              .map(
                a => `
              <tr>
                <td>${escapeHtml(a.time)}</td>
                <td><strong>${escapeHtml(a.user)}</strong></td>
                <td><span class="badge badge-blue">${escapeHtml(a.action)}</span></td>
                <td>${escapeHtml(a.detail)}</td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderHouses() {
  const hi = state.lang === "hi";
  const filtered = DEMO_DATA.houses.filter(h => {
    const matchesSearch =
      h.id.toLowerCase().includes(state.houseSearch.toLowerCase()) ||
      h.resident.toLowerCase().includes(state.houseSearch.toLowerCase());
    const due = h.maintenance + h.water + h.parking + h.arrears - h.paid;
    if (state.houseFilter === "due") return matchesSearch && due > 0;
    if (state.houseFilter === "paid") return matchesSearch && due <= 0;
    if (state.houseFilter === "vacant") return matchesSearch && h.occupancy === "Khaali";
    return matchesSearch;
  });

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">${hi ? "Ghar aur Logon ka Record" : "Houses & Residents"}</h1>
        <p class="page-subtitle">${hi ? "Kaun se ghar mein kaun rehta hai — malik ya kirayedaar, khaali ya bhara hua" : "Owner/Tenant status, occupancy, and monthly dues"}</p>
      </div>
      <button class="btn btn-primary" onclick="openAddHouseModal()">+ ${hi ? "Naya Ghar Jodein" : "Add House"}</button>
    </div>

    <div class="card">
      <div class="filter-bar">
        <input class="input" style="min-width:240px;flex:1" placeholder="${hi ? "Ghar No. ya Naam khojein (e.g. A-104, Sharma)..." : "Search house or resident..."}"
          value="${escapeHtml(state.houseSearch)}" oninput="state.houseSearch=this.value; renderPage()" />
        <select class="select" onchange="state.houseFilter=this.value; renderPage()">
          <option value="all" ${state.houseFilter === "all" ? "selected" : ""}>${hi ? "Sabhi Ghar" : "All Houses"} (${DEMO_DATA.houses.length})</option>
          <option value="due" ${state.houseFilter === "due" ? "selected" : ""}>${hi ? "Jinka Bakaaya Hai" : "Payment Pending"}</option>
          <option value="paid" ${state.houseFilter === "paid" ? "selected" : ""}>${hi ? "Paisa Aa Gaya" : "Fully Paid"}</option>
          <option value="vacant" ${state.houseFilter === "vacant" ? "selected" : ""}>${hi ? "Khaali Ghar" : "Vacant"}</option>
        </select>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>${hi ? "Ghar No." : "House"}</th>
              <th>${hi ? "Rehne Wale" : "Resident"}</th>
              <th>${hi ? "Malik / Kirayedaar" : "Type"}</th>
              <th>${hi ? "Status" : "Occupancy"}</th>
              <th>${hi ? "Kul Bill" : "Total Bill"}</th>
              <th>${hi ? "Bakaaya" : "Balance Due"}</th>
              <th>${hi ? "Action" : "Action"}</th>
            </tr>
          </thead>
          <tbody>
            ${filtered.length === 0
              ? `<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:24px">${hi ? "Koi ghar nahi mila" : "No houses match your search"}</td></tr>`
              : filtered
                  .map(h => {
                    const totalBill = h.maintenance + h.water + h.parking + h.arrears;
                    const due = totalBill - h.paid;
                    return `
                      <tr>
                        <td><strong>${escapeHtml(h.id)}</strong></td>
                        <td>${escapeHtml(h.resident)}<br><small style="color:var(--text-muted)">📞 ${escapeHtml(h.phone)}</small></td>
                        <td><span class="badge ${h.type === "Malik" ? "badge-teal" : "badge-amber"}">${escapeHtml(h.type)}</span></td>
                        <td><span class="badge ${h.occupancy === "Bhara Hua" ? "badge-green" : "badge-gray"}">${escapeHtml(h.occupancy)}</span></td>
                        <td>${fmt(totalBill)}</td>
                        <td>${due > 0 ? `<span class="badge badge-red">${fmt(due)} Baki</span>` : `<span class="badge badge-green">✓ Jama</span>`}</td>
                        <td>
                          ${due > 0
                            ? `<button class="btn btn-primary btn-sm" onclick="openPaymentModal('${escapeHtml(h.id)}')">${hi ? "Paisa Lein" : "Collect"}</button>`
                            : `<button class="btn btn-secondary btn-sm" onclick="showToast('${escapeHtml(h.id)} ka poora hisaab clear hai!')">✓ Clear</button>`}
                        </td>
                      </tr>
                    `;
                  })
                  .join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderBills() {
  const hi = state.lang === "hi";
  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">${hi ? "Mahine ka Bill — November 2026" : "Monthly Bills — November 2026"}</h1>
        <p class="page-subtitle">${hi ? "Har ghar ka maintenance, paani, aur parking bill apne aap banta hai" : "Auto-generated monthly maintenance, water & parking bills"}</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-whatsapp" onclick="showToast('${hi ? `Sabhi ${DEMO_DATA.houses.length} gharo ko WhatsApp par bill bhej diya gaya!` : "WhatsApp bills sent to all houses!"}')">💬 ${hi ? "Sabko WhatsApp Bill Bhejein" : "Send All via WhatsApp"}</button>
      </div>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>${hi ? "Ghar" : "House"}</th>
              <th>${hi ? "Naam" : "Resident"}</th>
              <th>Maintenance</th>
              <th>${hi ? "Paani" : "Water"}</th>
              <th>Parking</th>
              <th>${hi ? "Pichhla Bakaaya" : "Arrears"}</th>
              <th>${hi ? "Kul Bill" : "Total"}</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${DEMO_DATA.houses
              .map(h => {
                const total = h.maintenance + h.water + h.parking + h.arrears;
                const due = total - h.paid;
                return `
                  <tr>
                    <td><strong>${escapeHtml(h.id)}</strong></td>
                    <td>${escapeHtml(h.resident)}</td>
                    <td>${fmt(h.maintenance)}</td>
                    <td>${fmt(h.water)}</td>
                    <td>${fmt(h.parking)}</td>
                    <td>${h.arrears > 0 ? `<span style="color:var(--danger);font-weight:700">${fmt(h.arrears)}</span>` : "₹0"}</td>
                    <td><strong>${fmt(total)}</strong></td>
                    <td>${due > 0 ? `<span class="badge badge-red">${fmt(due)} Baki</span>` : `<span class="badge badge-green">Paid</span>`}</td>
                  </tr>
                `;
              })
              .join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderPayments() {
  const hi = state.lang === "hi";
  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">${hi ? "Paisa Lena aur Raseed Dena" : "Payments & Receipts"}</h1>
        <p class="page-subtitle">${hi ? "Cash, UPI, ya Bank se paisa aaye — entry karein aur turant raseed payein" : "Record Cash, UPI or Bank payments and generate instant receipts"}</p>
      </div>
      <button class="btn btn-primary" onclick="openPaymentModal()">+ ${hi ? "Naya Paisa Entry Karein" : "Record New Payment"}</button>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>${hi ? "Raseed No." : "Receipt #"}</th>
              <th>${hi ? "Taarikh" : "Date"}</th>
              <th>${hi ? "Ghar" : "House"}</th>
              <th>${hi ? "Rakam" : "Amount"}</th>
              <th>${hi ? "Tareeka" : "Mode"}</th>
              <th>${hi ? "Entry Kisne Ki" : "Recorded By"}</th>
              <th>${hi ? "Raseed" : "Receipt"}</th>
            </tr>
          </thead>
          <tbody>
            ${DEMO_DATA.payments
              .map(
                (p, idx) => `
              <tr>
                <td><strong>${escapeHtml(p.receiptNo)}</strong></td>
                <td>${escapeHtml(p.date)}</td>
                <td><strong>${escapeHtml(p.houseId)}</strong> — ${escapeHtml(p.resident)}</td>
                <td><strong style="color:var(--success)">${fmt(p.amount)}</strong></td>
                <td><span class="badge badge-blue">${escapeHtml(p.mode)}</span><br><small style="color:var(--text-muted)">${escapeHtml(p.ref)}</small></td>
                <td>${escapeHtml(p.by)}</td>
                <td>
                  <button class="btn btn-secondary btn-sm" onclick="openReceiptModal(${idx})">🧾 ${hi ? "Raseed Dekhein" : "View Receipt"}</button>
                </td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderExpenses() {
  const hi = state.lang === "hi";
  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">${hi ? "Colony ka Kharcha" : "Colony Expenses"}</h1>
        <p class="page-subtitle">${hi ? "Bijli, safai, security, paani, repair — har kharche ka hisaab bill photo ke saath" : "Track every expense with bill photo proof"}</p>
      </div>
      <button class="btn btn-primary" onclick="openExpenseModal()">+ ${hi ? "Naya Kharcha Likhein" : "Add Expense"}</button>
    </div>

    <div class="info-banner">
      <span>🔒</span>
      <span>${hi ? "Niyam: Koi bhi kharcha entry delete nahi hoti. Agar galti hui ho to 'Sudhaar' button se edit karein — purana record bhi dikhta rahega." : "Rule: Expenses cannot be silently deleted. Corrections record an audit note."}</span>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>${hi ? "Taarikh" : "Date"}</th>
              <th>${hi ? "Category" : "Category"}</th>
              <th>${hi ? "Kharcha Kahan Hua" : "Description"}</th>
              <th>${hi ? "Rakam" : "Amount"}</th>
              <th>${hi ? "Bill Photo" : "Photo"}</th>
              <th>${hi ? "Sudhaar" : "Edit"}</th>
            </tr>
          </thead>
          <tbody>
            ${DEMO_DATA.expenses
              .map(
                (e, idx) => `
              <tr>
                <td><strong>${escapeHtml(e.id)}</strong></td>
                <td>${escapeHtml(e.date)}</td>
                <td><span class="badge badge-amber">${escapeHtml(e.category)}</span></td>
                <td>
                  <strong>${escapeHtml(e.title)}</strong><br>
                  <small style="color:var(--text-muted)">${escapeHtml(e.mode)} • ${escapeHtml(e.by)}</small>
                  ${e.editedNote ? `<div style="margin-top:4px"><span class="badge badge-blue">✏️ ${escapeHtml(e.editedNote)}</span></div>` : ""}
                </td>
                <td><strong style="color:var(--danger)">${fmt(e.amount)}</strong></td>
                <td>
                  <button class="photo-thumb" onclick="openPhotoModal('expense', ${idx})" title="Bill Photo Dekhein">
                    ${e.photoData ? `<img src="${e.photoData}" alt="bill" />` : "📄"}
                  </button>
                </td>
                <td>
                  <button class="btn btn-secondary btn-sm" onclick="openEditExpenseModal(${idx})">✏️ ${hi ? "Sudhaar" : "Edit"}</button>
                </td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderReports() {
  const hi = state.lang === "hi";
  const fin = getFinancialSummary();
  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">${hi ? "Mahine ka Saaf Hisaab-Kitaab" : "Monthly Financial Report"}</h1>
        <p class="page-subtitle">${hi ? "Kitna aaya, kitna gaya, kitna bacha — live calculation" : "Live transparent cashflow summary"}</p>
      </div>
      <button class="btn btn-secondary" onclick="window.print()">🖨️ ${hi ? "Print / PDF Banayein" : "Print / Save PDF"}</button>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-header"><h2 class="card-title">${hi ? "November 2026 — Summary" : "November 2026 Summary"}</h2></div>
        <div class="receipt-row"><span>${hi ? "Pichhle mahine ka bacha paisa (Opening)" : "Opening Balance"}</span><strong>${fmt(DEMO_DATA.colony.openingBalance)}</strong></div>
        <div class="receipt-row"><span>${hi ? "(+) Is mahine total paisa aaya" : "(+) Total Collected"}</span><strong style="color:var(--success)">+ ${fmt(fin.totalCollected)}</strong></div>
        <div class="receipt-row"><span>${hi ? "(-) Total kharcha hua" : "(-) Total Expenses"}</span><strong style="color:var(--danger)">- ${fmt(fin.totalExpenses)}</strong></div>
        <div class="receipt-row"><span>${hi ? "Is mahine ka bacha (Net Surplus)" : "Net Surplus (Nov)"}</span><strong>${fmt(fin.netSurplus)}</strong></div>
        <div class="receipt-row receipt-total"><span>${hi ? "Abhi Colony ke Paas Kul Fund (Closing)" : "Closing Fund Balance"}</span><span style="color:var(--primary)">${fmt(fin.closingBalance)}</span></div>
      </div>

      <div class="card">
        <div class="card-header"><h2 class="card-title">${hi ? "Audit Trail (Koi Delete Nahi)" : "Immutable Audit Log"}</h2></div>
        <div style="display:flex;flex-direction:column;gap:10px;max-height:320px;overflow-y:auto">
          ${DEMO_DATA.auditLog
            .map(
              a => `
            <div style="padding:10px;border:1px solid var(--border);border-radius:8px;background:var(--surface-alt)">
              <div style="display:flex;justify-content:space-between;font-size:0.78rem;color:var(--text-muted)">
                <strong>${escapeHtml(a.user)}</strong><span>${escapeHtml(a.time)}</span>
              </div>
              <div style="font-size:0.86rem;margin-top:3px">${escapeHtml(a.detail)}</div>
            </div>`
            )
            .join("")}
        </div>
      </div>
    </div>
  `;
}

function renderComplaints() {
  const hi = state.lang === "hi";
  const list = DEMO_DATA.complaints.filter(c => state.complaintFilter === "all" || c.status === state.complaintFilter);
  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">${hi ? "Shikayat Box (Complaints)" : "Complaints"}</h1>
        <p class="page-subtitle">${hi ? "Nal kharab ho ya light band — photo ke saath shikayat aur live status" : "Track resident issues with photo proof and committee replies"}</p>
      </div>
      <div class="header-actions">
        <select class="select" onchange="state.complaintFilter=this.value; renderPage()">
          <option value="all" ${state.complaintFilter === "all" ? "selected" : ""}>${hi ? "Sabhi Shikayat" : "All"}</option>
          <option value="Nayi" ${state.complaintFilter === "Nayi" ? "selected" : ""}>Nayi</option>
          <option value="Chal Rahi Hai" ${state.complaintFilter === "Chal Rahi Hai" ? "selected" : ""}>Chal Rahi Hai</option>
          <option value="Hal Ho Gayi" ${state.complaintFilter === "Hal Ho Gayi" ? "selected" : ""}>Hal Ho Gayi</option>
        </select>
        <button class="btn btn-primary" onclick="openComplaintModal()">+ ${hi ? "Shikayat Darj Karein" : "Add Complaint"}</button>
      </div>
    </div>

    <div style="display:grid;gap:14px">
      ${list
        .map(c => {
          const idx = DEMO_DATA.complaints.indexOf(c);
          const badge = c.status === "Hal Ho Gayi" ? "badge-green" : c.status === "Nayi" ? "badge-red" : "badge-amber";
          return `
            <div class="card" style="margin:0">
              <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap">
                <div style="flex:1;min-width:240px">
                  <span class="badge ${badge}">${escapeHtml(c.status)}</span>
                  <span class="badge badge-gray">${escapeHtml(c.category)}</span>
                  <h3 style="margin-top:8px;font-size:1.02rem">${escapeHtml(c.title)}</h3>
                  <p style="font-size:0.84rem;color:var(--text-muted);margin-top:2px">🏠 ${escapeHtml(c.houseId)} (${escapeHtml(c.resident)}) • 📅 ${escapeHtml(c.date)}</p>
                  ${c.reply ? `<p style="margin-top:8px;font-size:0.86rem;background:#f0fdfa;padding:8px 10px;border-radius:8px;border-left:3px solid var(--primary)"><strong>Committee Jawab:</strong> ${escapeHtml(c.reply)}</p>` : ""}
                </div>
                <div style="display:flex;align-items:center;gap:8px">
                  ${c.hasPhoto || c.photoData ? `<button class="photo-thumb" onclick="openPhotoModal('complaint', ${idx})">${c.photoData ? `<img src="${c.photoData}" alt="complaint" />` : "📷"}</button>` : ""}
                  <button class="btn btn-primary btn-sm" onclick="openReplyComplaintModal(${idx})">💬 ${hi ? "Jawab / Update" : "Reply / Update"}</button>
                </div>
              </div>
            </div>`;
        })
        .join("")}
    </div>
  `;
}

function renderNotices() {
  const hi = state.lang === "hi";
  const isCommittee = state.role === "committee";
  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">${hi ? "Notice aur Programme" : "Notices & Events"}</h1>
        <p class="page-subtitle">${hi ? "Meeting, festival ya paani band ki khabar — sabko ek saath" : "Important colony announcements"}</p>
      </div>
      ${isCommittee ? `<button class="btn btn-primary" onclick="openNoticeModal()">+ ${hi ? "Naya Notice Bhejein" : "Post Notice"}</button>` : ""}
    </div>

    <div style="display:grid;gap:14px">
      ${DEMO_DATA.notices
        .map(
          n => `
        <div class="card" style="margin:0">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <span class="badge badge-teal">${escapeHtml(n.type)}</span>
            <span style="font-size:0.8rem;color:var(--text-muted)">📅 ${escapeHtml(n.date)}</span>
          </div>
          <h3 style="font-size:1.05rem">${escapeHtml(n.title)}</h3>
          <p style="font-size:0.9rem;color:var(--text-muted);margin-top:6px">${escapeHtml(n.body)}</p>
        </div>`
        )
        .join("")}
    </div>
  `;
}

function renderWhatsApp() {
  const hi = state.lang === "hi";
  const templates = {
    bill: `🏘️ *Shanti Niketan Colony*\nNamaste Rajesh Sharma Ji (Ghar A-104),\n\nAapka *November 2026* ka maintenance bill ban gaya hai:\n• Maintenance: ₹2,000\n• Paani: ₹200\n• Parking: ₹300\n*Kul Rakam: ₹2,500*\n\nKripya 10 tareekh tak jama karein. Dhanyavaad!`,
    receipt: `✅ *Paisa Jama Raseed*\nNamaste Mahesh Gupta Ji (Ghar A-101),\n\nAapke *₹2,500* (UPI) jama ho gaye hain.\nRaseed No: *REC-2026-1101*\nTaarikh: 05 Nov 2026\n\nColonySaathi par poora hisaab dekhein.`,
    reminder: `⏰ *Bakaaya Yaad-Dilaana*\nNamaste Sunita Verma Ji (Ghar A-102),\n\nAapka *₹4,400* maintenance bakaaya hai (pichhla + is mahine ka).\nKripya jald jama karein taaki colony ke kaam na rukein.`,
    complaint: `🛠️ *Shikayat Update (CMP-81)*\nNamaste Rajesh Ji,\n\nAapki shikayat ("Park ke paas wala nal leak") par committee ka jawab:\n_"Plumber ko bol diya hai, aaj shaam 5 baje aayega."_`,
  };

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">${hi ? "Official WhatsApp Messages" : "WhatsApp Notification Center"}</h1>
        <p class="page-subtitle">${hi ? "Approved templates se time par message — koi personal WhatsApp hack ya spam nahi" : "Official approved templates — automatic & manual alerts"}</p>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-header"><h2 class="card-title">${hi ? "Template Chunein" : "Select Template"}</h2></div>
        <div style="display:flex;flex-direction:column;gap:8px">
          <button class="btn ${state.waTemplate === "bill" ? "btn-primary" : "btn-secondary"}" onclick="state.waTemplate='bill';renderPage()">🧾 ${hi ? "Bill Banne par Message" : "New Bill Alert"}</button>
          <button class="btn ${state.waTemplate === "receipt" ? "btn-primary" : "btn-secondary"}" onclick="state.waTemplate='receipt';renderPage()">✅ ${hi ? "Paisa Aane par Raseed" : "Payment Receipt"}</button>
          <button class="btn ${state.waTemplate === "reminder" ? "btn-primary" : "btn-secondary"}" onclick="state.waTemplate='reminder';renderPage()">⏰ ${hi ? "Bakaaya Reminder" : "Due Reminder"}</button>
          <button class="btn ${state.waTemplate === "complaint" ? "btn-primary" : "btn-secondary"}" onclick="state.waTemplate='complaint';renderPage()">🛠️ ${hi ? "Shikayat ka Jawab" : "Complaint Reply"}</button>
        </div>
        <div style="margin-top:16px">
          <button class="btn btn-whatsapp" style="width:100%;justify-content:center" onclick="showToast('${hi ? "Demo WhatsApp message bheja gaya!" : "Demo WhatsApp message sent!"}')">
            📤 ${hi ? "Test Message Bhejein (Demo)" : "Send Test Message"}
          </button>
        </div>
      </div>

      <div class="wa-phone">
        <div class="wa-header">
          <span>💬</span>
          <span>Shanti Niketan Colony (Official) ✓</span>
        </div>
        <div class="wa-bubble">${escapeHtml(templates[state.waTemplate])}<div class="wa-time">10:32 AM ✓✓</div></div>
      </div>
    </div>
  `;
}

// ---------- Resident Views ----------
function renderResidentHome() {
  const hi = state.lang === "hi";
  const fin = getFinancialSummary();
  const h = DEMO_DATA.houses.find(x => x.id === state.residentHouseId) || DEMO_DATA.houses[0];
  const total = h.maintenance + h.water + h.parking + h.arrears;
  const due = Math.max(0, total - h.paid);

  const houseOptions = DEMO_DATA.houses
    .map(x => `<option value="${escapeHtml(x.id)}" ${x.id === h.id ? "selected" : ""}>Ghar ${escapeHtml(x.id)} — ${escapeHtml(x.resident)}</option>`)
    .join("");

  return `
    <div class="resident-hero">
      <div>
        <div class="resident-hero-meta">🏠 ${escapeHtml(DEMO_DATA.colony.name)} • ${escapeHtml(h.type)}</div>
        <h1 style="font-size:1.6rem;margin-top:4px">${hi ? `Namaste, ${escapeHtml(h.resident)} Ji!` : `Welcome, ${escapeHtml(h.resident)}`}</h1>
        <p style="font-size:0.86rem;color:#cbd5e1;margin-top:4px">${hi ? "Apna bill, raseed, aur shikayat yahin se dekhein" : "View your monthly bill, receipts, and complaints"}</p>
      </div>
      <div>
        <label style="font-size:0.74rem;color:#99f6e4;display:block;margin-bottom:4px;font-weight:700">${hi ? "Demo ke liye Ghar badlein:" : "Switch Demo House:"}</label>
        <select class="select" onchange="state.residentHouseId=this.value; renderChrome(); renderPage();">${houseOptions}</select>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-top"><span class="kpi-label">${hi ? "Mera Bakaaya Bill (Nov)" : "My Due Bill (Nov)"}</span><span class="kpi-icon">🧾</span></div>
        <div class="kpi-value ${due > 0 ? "red" : "green"}">${due > 0 ? fmt(due) : "₹0 (Paid)"}</div>
        <div class="kpi-sub">${due > 0 ? (hi ? "10 Nov tak jama karna hai" : "Due by 10 Nov") : (hi ? "Aapka bill jama ho chuka hai" : "All clear!")}</div>
        ${due > 0 ? `<button class="btn btn-primary btn-sm" style="margin-top:12px" onclick="payAsResident()">💳 ${hi ? "Abhi UPI se Pay Karein (Demo)" : "Pay Now via UPI (Demo)"}</button>` : ""}
      </div>
      <div class="kpi-card">
        <div class="kpi-top"><span class="kpi-label">${hi ? "Colony ka Kul Fund" : "Colony Fund Balance"}</span><span class="kpi-icon">🏦</span></div>
        <div class="kpi-value teal">${fmt(fin.closingBalance)}</div>
        <div class="kpi-sub">${hi ? `Is mahine ${fmt(fin.totalCollected)} aaya • ${fmt(fin.totalExpenses)} kharcha` : `${fmt(fin.totalCollected)} in • ${fmt(fin.totalExpenses)} spent`}</div>
      </div>
    </div>

    <div class="card">
      <div class="card-header"><h2 class="card-title">${hi ? "Mere Bill ka Hisaab" : "My Bill Breakdown"}</h2></div>
      <div class="receipt-row"><span>Maintenance Charge</span><strong>${fmt(h.maintenance)}</strong></div>
      <div class="receipt-row"><span>Paani (Water)</span><strong>${fmt(h.water)}</strong></div>
      <div class="receipt-row"><span>Parking</span><strong>${fmt(h.parking)}</strong></div>
      <div class="receipt-row"><span>Pichhla Bakaaya (Arrears)</span><strong>${fmt(h.arrears)}</strong></div>
      <div class="receipt-row"><span>Jama Ho Chuka (Paid)</span><strong style="color:var(--success)">- ${fmt(h.paid)}</strong></div>
      <div class="receipt-row receipt-total"><span>${hi ? "Abhi Dena Baki" : "Balance Due"}</span><span>${fmt(due)}</span></div>
    </div>
  `;
}

function renderResidentReceipts() {
  const hi = state.lang === "hi";
  const myPayments = DEMO_DATA.payments.filter(p => p.houseId === state.residentHouseId);
  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">${hi ? "Meri Raseedein" : "My Receipts"}</h1>
        <p class="page-subtitle">${hi ? `Ghar ${state.residentHouseId} ki sabhi jama ki gayi raseedein` : `Receipts for House ${state.residentHouseId}`}</p>
      </div>
    </div>
    <div class="card">
      ${myPayments.length === 0
        ? `<p style="color:var(--text-muted)">${hi ? "Is mahine abhi koi payment jama nahi hui hai. 'Mera Ghar & Bill' par jaakar Pay Now dabayein!" : "No payments recorded this month yet."}</p>`
        : `<div class="table-wrap"><table><thead><tr><th>Raseed No.</th><th>Taarikh</th><th>Rakam</th><th>Mode</th><th>Action</th></tr></thead><tbody>
            ${myPayments
              .map(p => {
                const idx = DEMO_DATA.payments.indexOf(p);
                return `<tr><td><strong>${escapeHtml(p.receiptNo)}</strong></td><td>${escapeHtml(p.date)}</td><td><strong>${fmt(p.amount)}</strong></td><td>${escapeHtml(p.mode)}</td><td><button class="btn btn-secondary btn-sm" onclick="openReceiptModal(${idx})">🧾 Download</button></td></tr>`;
              })
              .join("")}
          </tbody></table></div>`}
    </div>
  `;
}

function renderResidentComplaints() {
  const hi = state.lang === "hi";
  const mine = DEMO_DATA.complaints.filter(c => c.houseId === state.residentHouseId);
  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">${hi ? "Meri Shikayatein" : "My Complaints"}</h1>
        <p class="page-subtitle">${hi ? "Photo ke saath shikayat bhejein aur status dekhein" : "Submit issues with photo and track progress"}</p>
      </div>
      <button class="btn btn-primary" onclick="openComplaintModal()">+ ${hi ? "Nayi Shikayat Bhejein" : "New Complaint"}</button>
    </div>
    <div style="display:grid;gap:14px">
      ${mine.length === 0
        ? `<div class="card"><p style="color:var(--text-muted)">${hi ? "Is ghar se abhi koi shikayat nahi hai." : "No complaints submitted yet."}</p></div>`
        : mine
            .map(c => {
              const idx = DEMO_DATA.complaints.indexOf(c);
              const badge = c.status === "Hal Ho Gayi" ? "badge-green" : c.status === "Nayi" ? "badge-red" : "badge-amber";
              return `
                <div class="card" style="margin:0">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:12px">
                    <div>
                      <span class="badge ${badge}">${escapeHtml(c.status)}</span>
                      <h3 style="margin-top:8px">${escapeHtml(c.title)}</h3>
                      <p style="font-size:0.84rem;color:var(--text-muted)">📅 ${escapeHtml(c.date)} • ${escapeHtml(c.category)}</p>
                    </div>
                    ${c.hasPhoto || c.photoData ? `<button class="photo-thumb" onclick="openPhotoModal('complaint', ${idx})">${c.photoData ? `<img src="${c.photoData}" alt="photo" />` : "📷"}</button>` : ""}
                  </div>
                  ${c.reply ? `<p style="margin-top:10px;font-size:0.86rem;background:#f0fdfa;padding:8px 10px;border-radius:8px"><strong>Committee:</strong> ${escapeHtml(c.reply)}</p>` : ""}
                </div>`;
            })
            .join("")}
    </div>
  `;
}

// ---------- Super Admin Views ----------
function renderAdminColonies() {
  const hi = state.lang === "hi";
  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">${hi ? "Upar Wala Admin — Saari Colonies" : "Super Admin — All Colonies"}</h1>
        <p class="page-subtitle">${hi ? "Nayi colony jodein aur unka plan manage karein" : "Manage onboarded colonies and SaaS plans"}</p>
      </div>
      <button class="btn btn-primary" onclick="openAddColonyModal()">+ ${hi ? "Nayi Colony Jodein" : "Add Colony"}</button>
    </div>

    <div class="kpi-grid">
      <div class="kpi-card"><div class="kpi-top"><span class="kpi-label">Total Colonies</span><span class="kpi-icon">🏘️</span></div><div class="kpi-value teal">${DEMO_DATA.saasColonies.length}</div></div>
      <div class="kpi-card"><div class="kpi-top"><span class="kpi-label">Total Ghar (Units)</span><span class="kpi-icon">🏠</span></div><div class="kpi-value">${DEMO_DATA.saasColonies.reduce((s, c) => s + Number(c.houses), 0)}</div></div>
      <div class="kpi-card"><div class="kpi-top"><span class="kpi-label">Active Paid Plans</span><span class="kpi-icon">💳</span></div><div class="kpi-value green">${DEMO_DATA.saasColonies.filter(c => c.status === "Active").length}</div></div>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table>
          <thead><tr><th>Colony</th><th>City</th><th>Ghar</th><th>Plan</th><th>Status</th><th>Renewal</th></tr></thead>
          <tbody>
            ${DEMO_DATA.saasColonies
              .map(
                c => `
              <tr>
                <td><strong>${escapeHtml(c.name)}</strong></td>
                <td>${escapeHtml(c.city)}</td>
                <td>${c.houses}</td>
                <td>${escapeHtml(c.plan)}</td>
                <td><span class="badge ${c.status === "Active" ? "badge-green" : "badge-amber"}">${escapeHtml(c.status)}</span></td>
                <td>${escapeHtml(c.renewal)}</td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderAdminPlans() {
  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">SaaS Plans & Pricing</h1>
        <p class="page-subtitle">Har colony ke size ke hisaab se simple plans</p>
      </div>
    </div>
    <div class="kpi-grid">
      <div class="card"><h3>Basic</h3><div class="kpi-value">₹599/mo</div><p class="kpi-sub">Up to 50 Ghar • Billing, Raseed, Kharcha</p></div>
      <div class="card" style="border:2px solid var(--primary)"><h3>Standard (Popular)</h3><div class="kpi-value teal">₹999/mo</div><p class="kpi-sub">Up to 100 Ghar • + WhatsApp Alerts & Shikayat</p></div>
      <div class="card"><h3>Pro</h3><div class="kpi-value">₹1,499/mo</div><p class="kpi-sub">Unlimited Ghar • + Staff Haziri & Custom Reports</p></div>
    </div>
  `;
}

// ---------- Interactive Modals & Validated Form Submissions ----------
function setFormError(msg) {
  const el = document.getElementById("modalFormError");
  if (el) el.textContent = msg;
}

function openPaymentModal(preselectHouse = "") {
  const hi = state.lang === "hi";
  const options = DEMO_DATA.houses
    .map(h => `<option value="${escapeHtml(h.id)}" ${h.id === preselectHouse ? "selected" : ""}>${escapeHtml(h.id)} — ${escapeHtml(h.resident)}</option>`)
    .join("");
  const target = DEMO_DATA.houses.find(h => h.id === preselectHouse) || DEMO_DATA.houses[0];
  const suggestedDue = Math.max(500, target.maintenance + target.water + target.parking + target.arrears - target.paid);

  openModal(
    hi ? "Paisa Entry Karein & Raseed Banayein" : "Record Payment",
    `
      <div class="form-group"><label class="form-label">${hi ? "Ghar Chunein" : "Select House"}</label><select id="payHouse" class="select form-control">${options}</select></div>
      <div class="form-group"><label class="form-label">${hi ? "Rakam (₹)" : "Amount (₹)"}</label><input id="payAmount" type="number" min="1" class="input form-control" value="${suggestedDue}" /></div>
      <div class="form-group"><label class="form-label">${hi ? "Paisa Kaise Aaya" : "Payment Mode"}</label>
        <select id="payMode" class="select form-control"><option>UPI</option><option>Cash</option><option>Bank</option></select>
      </div>
      <div class="form-group"><label class="form-label">${hi ? "Reference / Note" : "Reference"}</label><input id="payRef" class="input form-control" value="UPI/${Math.floor(100000 + Math.random() * 900000)}" /></div>
      <div id="modalFormError" class="form-error"></div>
    `,
    `<button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
     <button class="btn btn-primary" onclick="submitPayment()">✓ ${hi ? "Save Karein & Raseed Dekhein" : "Save & View Receipt"}</button>`
  );
}

function submitPayment() {
  const houseId = document.getElementById("payHouse").value;
  const amount = Number(document.getElementById("payAmount").value);
  const mode = document.getElementById("payMode").value;
  const ref = document.getElementById("payRef").value.trim() || "Manual Entry";
  if (!amount || amount <= 0) {
    setFormError("Kripya sahi rakam (₹) daalein.");
    return false;
  }

  const house = DEMO_DATA.houses.find(h => h.id === houseId);
  if (house) house.paid += amount;

  const recNo = `REC-2026-${1101 + DEMO_DATA.payments.length}`;
  DEMO_DATA.payments.unshift({
    receiptNo: recNo,
    date: todayDateLabel(),
    houseId,
    resident: house ? house.resident : "",
    amount,
    mode,
    ref,
    by: "Treasurer (S. Kapoor)",
  });
  DEMO_DATA.auditLog.unshift({
    time: nowTimeLabel(),
    user: "Treasurer (S. Kapoor)",
    action: "Paisa Entry",
    detail: `Ghar ${houseId} se ${fmt(amount)} (${mode}) mile — ${recNo}`,
  });

  saveDemoData();
  closeModal();
  renderChrome();
  renderPage();
  openReceiptModal(0);
  showToast(`Raseed ${recNo} ban gayi!`);
  return true;
}

function openReceiptModal(idx) {
  const p = DEMO_DATA.payments[idx];
  if (!p) return;
  openModal(
    `Official Raseed — ${p.receiptNo}`,
    `
      <div class="receipt-box">
        <div class="receipt-head">
          <div style="font-size:1.1rem;font-weight:800">🏘️ ${escapeHtml(DEMO_DATA.colony.name)}</div>
          <div style="font-size:0.8rem;color:var(--text-muted)">${escapeHtml(DEMO_DATA.colony.city)} • Official Maintenance Receipt</div>
        </div>
        <div class="receipt-row"><span>Raseed No:</span><strong>${escapeHtml(p.receiptNo)}</strong></div>
        <div class="receipt-row"><span>Taarikh:</span><strong>${escapeHtml(p.date)}</strong></div>
        <div class="receipt-row"><span>Ghar No:</span><strong>${escapeHtml(p.houseId)}</strong></div>
        <div class="receipt-row"><span>Naam:</span><strong>${escapeHtml(p.resident)}</strong></div>
        <div class="receipt-row"><span>Mode:</span><strong>${escapeHtml(p.mode)} (${escapeHtml(p.ref)})</strong></div>
        <div class="receipt-row receipt-total"><span>Kul Jama Rakam:</span><span style="color:var(--success)">${fmt(p.amount)}</span></div>
        <div style="text-align:center;margin-top:12px;font-size:0.78rem;color:var(--text-muted)">✓ Verified by ${escapeHtml(p.by)}</div>
      </div>
    `,
    `<button class="btn btn-whatsapp" onclick="showToast('Raseed WhatsApp par share ki gayi!')">💬 WhatsApp Share</button>
     <button class="btn btn-primary" onclick="window.print()">🖨️ Print / PDF</button>`
  );
}

function openExpenseModal() {
  state.pendingPhotoData = null;
  openModal(
    "Naya Kharcha Likhein",
    `
      <div class="form-group"><label class="form-label">Category</label>
        <select id="expCat" class="select form-control"><option>Bijli</option><option>Safai</option><option>Security</option><option>Paani</option><option>Repair</option></select>
      </div>
      <div class="form-group"><label class="form-label">Kharcha Kahan Hua *</label><input id="expTitle" class="input form-control" placeholder="e.g. Park Light Bulb Change" /></div>
      <div class="form-group"><label class="form-label">Rakam (₹) *</label><input id="expAmt" type="number" min="1" class="input form-control" placeholder="e.g. 1200" /></div>
      <div class="form-group"><label class="form-label">Payment Mode</label>
        <select id="expMode" class="select form-control"><option>Cash</option><option>UPI</option><option>Bank</option></select>
      </div>
      <div class="form-group"><label class="form-label">Bill ki Photo (Optional)</label><input type="file" accept="image/*" class="input form-control" onchange="handlePhotoSelect(this)" /><div id="photoUploadPreview" style="margin-top:8px"></div></div>
      <div id="modalFormError" class="form-error"></div>
    `,
    `<button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
     <button class="btn btn-primary" onclick="submitExpense()">✓ Save Kharcha</button>`
  );
}

function submitExpense() {
  const category = document.getElementById("expCat").value;
  const title = document.getElementById("expTitle").value.trim();
  const amount = Number(document.getElementById("expAmt").value);
  const mode = document.getElementById("expMode").value;
  if (!title) {
    setFormError("Kripya kharche ka vivran (description) likhein.");
    return false;
  }
  if (!amount || amount <= 0) {
    setFormError("Kripya sahi rakam (₹) daalein.");
    return false;
  }

  const id = `EXP-${401 + DEMO_DATA.expenses.length}`;
  DEMO_DATA.expenses.unshift({
    id,
    date: todayDateLabel(),
    category,
    title,
    amount,
    mode,
    hasPhoto: true,
    photoData: state.pendingPhotoData,
    photoLabel: state.pendingPhotoData ? "Uploaded Bill Photo" : `${category} Bill Slip`,
    by: "Committee",
    editedNote: null,
  });
  DEMO_DATA.auditLog.unshift({
    time: nowTimeLabel(),
    user: "Committee",
    action: "Kharcha Entry",
    detail: `${id}: ${title} (${fmt(amount)})`,
  });

  saveDemoData();
  closeModal();
  renderChrome();
  renderPage();
  showToast(`Kharcha ${id} record ho gaya!`);
  return true;
}

function openEditExpenseModal(idx) {
  const e = DEMO_DATA.expenses[idx];
  if (!e) return;
  openModal(
    `Kharcha Sudhaar — ${e.id}`,
    `
      <div class="info-banner" style="margin-bottom:14px"><span>🔒</span><span>Purana record delete nahi hoga — sudhaar ka note hamesha dikhega.</span></div>
      <div class="form-group"><label class="form-label">Kharcha Vivran *</label><input id="editExpTitle" class="input form-control" value="${escapeHtml(e.title)}" /></div>
      <div class="form-group"><label class="form-label">Nayi Rakam (₹) *</label><input id="editExpAmt" type="number" min="1" class="input form-control" value="${e.amount}" /></div>
      <div class="form-group"><label class="form-label">Sudhaar ki Wajah (Reason) *</label><input id="editExpReason" class="input form-control" placeholder="e.g. Mistri ka extra bill joda" /></div>
      <div id="modalFormError" class="form-error"></div>
    `,
    `<button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
     <button class="btn btn-primary" onclick="submitEditExpense(${idx})">✓ Sudhaar Save Karein</button>`
  );
}

function submitEditExpense(idx) {
  const e = DEMO_DATA.expenses[idx];
  const newTitle = document.getElementById("editExpTitle").value.trim();
  const newAmt = Number(document.getElementById("editExpAmt").value);
  const reason = document.getElementById("editExpReason").value.trim();
  if (!newTitle || !newAmt || newAmt <= 0 || !reason) {
    setFormError("Kripya vivran, rakam aur sudhaar ki wajah bhar dein.");
    return false;
  }

  const oldAmt = e.amount;
  e.title = newTitle;
  e.amount = newAmt;
  e.editedNote = `Sudhaar: ${fmt(oldAmt)} → ${fmt(newAmt)} (${reason})`;
  DEMO_DATA.auditLog.unshift({
    time: nowTimeLabel(),
    user: "Committee",
    action: "Kharcha Sudhaar",
    detail: `${e.id}: ${fmt(oldAmt)} ko ${fmt(newAmt)} kiya gaya (${reason})`,
  });

  saveDemoData();
  closeModal();
  renderPage();
  showToast("Sudhaar audit trail ke saath save ho gaya!");
  return true;
}

function openAddHouseModal() {
  openModal(
    "Naya Ghar / Member Jodein",
    `
      <div class="form-group"><label class="form-label">Ghar No. *</label><input id="hId" class="input form-control" placeholder="e.g. C-302" /></div>
      <div class="form-group"><label class="form-label">Rehne Wale ka Naam *</label><input id="hName" class="input form-control" placeholder="e.g. Vivek Mishra" /></div>
      <div class="form-group"><label class="form-label">Phone</label><input id="hPhone" class="input form-control" value="98290-55110" /></div>
      <div class="form-group"><label class="form-label">Malik / Kirayedaar</label>
        <select id="hType" class="select form-control"><option>Malik</option><option>Kirayedaar</option></select>
      </div>
      <div class="form-group"><label class="form-label">Monthly Maintenance (₹)</label><input id="hMaint" type="number" class="input form-control" value="2000" /></div>
      <div id="modalFormError" class="form-error"></div>
    `,
    `<button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
     <button class="btn btn-primary" onclick="submitHouse()">✓ Ghar Jodein</button>`
  );
}

function submitHouse() {
  const id = document.getElementById("hId").value.trim().toUpperCase();
  const resident = document.getElementById("hName").value.trim();
  const phone = document.getElementById("hPhone").value.trim() || "98290-00000";
  const type = document.getElementById("hType").value;
  const maintenance = Number(document.getElementById("hMaint").value) || 2000;
  if (!id || !resident) {
    setFormError("Kripya Ghar No. aur Naam dono likhein.");
    return false;
  }

  DEMO_DATA.houses.unshift({
    id,
    resident,
    phone,
    type,
    occupancy: "Bhara Hua",
    maintenance,
    water: 200,
    parking: 300,
    arrears: 0,
    paid: 0,
  });
  DEMO_DATA.auditLog.unshift({
    time: nowTimeLabel(),
    user: "Committee",
    action: "Naya Ghar",
    detail: `Ghar ${id} (${resident} - ${type}) joda gaya`,
  });

  saveDemoData();
  closeModal();
  renderChrome();
  renderPage();
  showToast(`Ghar ${id} add ho gaya!`);
  return true;
}

function openNoticeModal() {
  openModal(
    "Naya Notice Bhejein",
    `
      <div class="form-group"><label class="form-label">Type</label>
        <select id="nType" class="select form-control"><option>Meeting</option><option>Paani Band</option><option>Festival</option><option>Zaroori Suchna</option></select>
      </div>
      <div class="form-group"><label class="form-label">Title *</label><input id="nTitle" class="input form-control" placeholder="e.g. Ravivar Safai Abhiyan" /></div>
      <div class="form-group"><label class="form-label">Message *</label><textarea id="nBody" class="textarea form-control" rows="3" placeholder="Sabhi gharo ke liye sandesh likhein..."></textarea></div>
      <div id="modalFormError" class="form-error"></div>
    `,
    `<button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
     <button class="btn btn-primary" onclick="submitNotice()">📢 Post & Notify</button>`
  );
}

function submitNotice() {
  const type = document.getElementById("nType").value;
  const title = document.getElementById("nTitle").value.trim();
  const body = document.getElementById("nBody").value.trim();
  if (!title || !body) {
    setFormError("Kripya Notice ka Title aur Message dono likhein.");
    return false;
  }

  DEMO_DATA.notices.unshift({
    id: `NOT-${22 + DEMO_DATA.notices.length}`,
    date: todayDateLabel(),
    type,
    title,
    body,
  });
  DEMO_DATA.auditLog.unshift({
    time: nowTimeLabel(),
    user: "Committee",
    action: "Naya Notice",
    detail: `${type}: ${title}`,
  });

  saveDemoData();
  closeModal();
  renderPage();
  showToast("Notice sabko bhej diya gaya!");
  return true;
}

function openComplaintModal() {
  state.pendingPhotoData = null;
  const options = DEMO_DATA.houses
    .map(h => `<option value="${escapeHtml(h.id)}" ${h.id === state.residentHouseId ? "selected" : ""}>${escapeHtml(h.id)} — ${escapeHtml(h.resident)}</option>`)
    .join("");
  openModal(
    "Nayi Shikayat Bhejein",
    `
      ${state.role === "committee" ? `<div class="form-group"><label class="form-label">Ghar Chunein</label><select id="cHouse" class="select form-control">${options}</select></div>` : ""}
      <div class="form-group"><label class="form-label">Category</label>
        <select id="cCat" class="select form-control"><option>Paani / Nal</option><option>Bijli / Light</option><option>Safai</option><option>Security</option></select>
      </div>
      <div class="form-group"><label class="form-label">Kya dikkat hai? *</label><input id="cTitle" class="input form-control" placeholder="e.g. Lift ki light nahi jal rahi" /></div>
      <div class="form-group"><label class="form-label">Photo Attach Karein (Optional)</label><input type="file" accept="image/*" class="input form-control" onchange="handlePhotoSelect(this)" /><div id="photoUploadPreview" style="margin-top:8px"></div></div>
      <div id="modalFormError" class="form-error"></div>
    `,
    `<button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
     <button class="btn btn-primary" onclick="submitComplaint()">🛠️ Shikayat Bhejein</button>`
  );
}

function submitComplaint() {
  const title = document.getElementById("cTitle").value.trim();
  if (!title) {
    setFormError("Kripya apni shikayat likhein.");
    return false;
  }
  const houseSelect = document.getElementById("cHouse");
  const houseId = (houseSelect && houseSelect.value) ? houseSelect.value : state.residentHouseId;
  const h = DEMO_DATA.houses.find(x => x.id === houseId) || DEMO_DATA.houses[0];

  DEMO_DATA.complaints.unshift({
    id: `CMP-${82 + DEMO_DATA.complaints.length}`,
    date: todayDateLabel(),
    houseId: h.id,
    resident: h.resident,
    category: document.getElementById("cCat").value,
    title,
    status: "Nayi",
    hasPhoto: true,
    photoData: state.pendingPhotoData,
    reply: "",
  });

  saveDemoData();
  closeModal();
  renderChrome();
  renderPage();
  showToast("Shikayat darj ho gayi hai!");
  return true;
}

function openReplyComplaintModal(idx) {
  const c = DEMO_DATA.complaints[idx];
  if (!c) return;
  openModal(
    `Shikayat Update — ${c.id}`,
    `
      <p style="font-size:0.9rem;margin-bottom:12px"><strong>${escapeHtml(c.houseId)}:</strong> ${escapeHtml(c.title)}</p>
      <div class="form-group"><label class="form-label">Status</label>
        <select id="cmpStatus" class="select form-control">
          <option value="Nayi" ${c.status === "Nayi" ? "selected" : ""}>Nayi</option>
          <option value="Chal Rahi Hai" ${c.status === "Chal Rahi Hai" ? "selected" : ""}>Chal Rahi Hai</option>
          <option value="Hal Ho Gayi" ${c.status === "Hal Ho Gayi" ? "selected" : ""}>Hal Ho Gayi</option>
        </select>
      </div>
      <div class="form-group"><label class="form-label">Committee Jawab</label>
        <textarea id="cmpReply" class="textarea form-control" rows="3" placeholder="e.g. Electrician bhej diya hai...">${escapeHtml(c.reply)}</textarea>
      </div>
    `,
    `<button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
     <button class="btn btn-primary" onclick="submitReplyComplaint(${idx})">✓ Save Update</button>`
  );
}

function submitReplyComplaint(idx) {
  const c = DEMO_DATA.complaints[idx];
  if (!c) return false;
  c.status = document.getElementById("cmpStatus").value;
  c.reply = document.getElementById("cmpReply").value.trim() || "Update saved.";
  saveDemoData();
  closeModal();
  renderChrome();
  renderPage();
  showToast(`Shikayat ${c.id} update ho gayi!`);
  return true;
}

function payAsResident() {
  const h = DEMO_DATA.houses.find(x => x.id === state.residentHouseId);
  if (!h) return;
  const total = h.maintenance + h.water + h.parking + h.arrears;
  const due = Math.max(0, total - h.paid);
  if (due <= 0) return;

  h.paid = total;
  const recNo = `REC-2026-${1101 + DEMO_DATA.payments.length}`;
  DEMO_DATA.payments.unshift({
    receiptNo: recNo,
    date: todayDateLabel(),
    houseId: h.id,
    resident: h.resident,
    amount: due,
    mode: "UPI",
    ref: `UPI/RES${Math.floor(1000 + Math.random() * 9000)}`,
    by: "Self (Resident App)",
  });
  DEMO_DATA.auditLog.unshift({
    time: nowTimeLabel(),
    user: `${h.resident} (${h.id})`,
    action: "Online UPI Payment",
    detail: `Ghar ${h.id} ne ${fmt(due)} online pay kiya — ${recNo}`,
  });

  saveDemoData();
  renderChrome();
  renderPage();
  openReceiptModal(0);
  showToast("Payment safal! Raseed taiyaar hai.");
}

function openAddColonyModal() {
  openModal(
    "Nayi Colony Jodein",
    `
      <div class="form-group"><label class="form-label">Colony Name *</label><input id="colName" class="input form-control" placeholder="e.g. Prem Nagar Society" /></div>
      <div class="form-group"><label class="form-label">City *</label><input id="colCity" class="input form-control" placeholder="e.g. Udaipur" /></div>
      <div class="form-group"><label class="form-label">Total Ghar *</label><input id="colHouses" type="number" min="1" class="input form-control" value="75" /></div>
      <div class="form-group"><label class="form-label">Plan</label>
        <select id="colPlan" class="select form-control"><option>Basic (₹599/mo)</option><option selected>Standard (₹999/mo)</option><option>Pro (₹1,499/mo)</option></select>
      </div>
      <div id="modalFormError" class="form-error"></div>
    `,
    `<button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
     <button class="btn btn-primary" onclick="submitColony()">✓ Colony Add Karein</button>`
  );
}

function submitColony() {
  const name = document.getElementById("colName").value.trim();
  const city = document.getElementById("colCity").value.trim();
  const houses = Number(document.getElementById("colHouses").value);
  const plan = document.getElementById("colPlan").value;
  if (!name || !city || !houses || houses <= 0) {
    setFormError("Kripya Colony Name, City aur Ghar ki sankhya sahi bhar dein.");
    return false;
  }

  DEMO_DATA.saasColonies.unshift({
    name,
    city,
    houses,
    plan,
    status: "Trial (14 days)",
    renewal: "13 Dec 2026",
  });

  saveDemoData();
  closeModal();
  renderChrome();
  renderPage();
  showToast(`Colony "${name}" add ho gayi!`);
  return true;
}

function openPhotoModal(kind, idx) {
  const item = kind === "expense" ? DEMO_DATA.expenses[idx] : DEMO_DATA.complaints[idx];
  if (!item) return;
  const label = kind === "expense" ? item.photoLabel : `Complaint Photo (${item.id})`;
  const desc = item.title;
  const body = item.photoData
    ? `<div style="text-align:center"><img src="${item.photoData}" style="max-width:100%;max-height:360px;border-radius:10px;border:1px solid var(--border)" /><div style="font-size:0.86rem;color:var(--text-muted);margin-top:10px">${escapeHtml(desc)}</div></div>`
    : `<div style="background:#f1f5f9;border:1px dashed #94a3b8;border-radius:10px;padding:36px 20px;text-align:center">
        <div style="font-size:3rem">🧾📸</div>
        <div style="font-weight:700;margin-top:8px">${escapeHtml(label)}</div>
        <div style="font-size:0.86rem;color:var(--text-muted);margin-top:4px">${escapeHtml(desc)}</div>
        <div style="font-size:0.75rem;color:var(--primary);margin-top:10px">(Tip: Naya Kharcha ya Shikayat banate waqt apni photo upload karke dekhein — wo yahan asli dikhegi!)</div>
      </div>`;

  openModal(label, body, `<button class="btn btn-primary" onclick="closeModal()">Band Karein</button>`);
}

// ---------- Init ----------
if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".role-pill").forEach(btn => {
      btn.addEventListener("click", () => switchRole(btn.dataset.role));
    });

    document.getElementById("langToggle").addEventListener("click", () => {
      state.lang = state.lang === "hi" ? "en" : "hi";
      renderChrome();
      renderPage();
    });

    document.getElementById("resetDemoBtn").addEventListener("click", () => {
      resetDemoData();
      renderChrome();
      renderPage();
      showToast("Demo data shuru se reset ho gaya!");
    });

    document.getElementById("modalCloseBtn").addEventListener("click", closeModal);
    document.getElementById("modalOverlay").addEventListener("click", e => {
      if (e.target.id === "modalOverlay") closeModal();
    });

    document.getElementById("mobileMenuBtn").addEventListener("click", () => {
      document.getElementById("sidebar").classList.toggle("open");
      document.getElementById("sidebarBackdrop").classList.toggle("open");
    });
    document.getElementById("sidebarBackdrop").addEventListener("click", () => {
      document.getElementById("sidebar").classList.remove("open");
      document.getElementById("sidebarBackdrop").classList.remove("open");
    });

    renderChrome();
    renderPage();
  });
}
