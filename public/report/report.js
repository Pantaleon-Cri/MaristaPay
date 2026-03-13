
const STATIC_LOGGED_USER = {
  user_firstName: "Crizle",
  user_lastName: "Pantaleon",
  role: "Administrator"
};

function logoutUser() {
  window.location.replace("/login/login.html");
}

// Prevent cached pages from showing after logout/back
window.addEventListener("pageshow", function (event) {
  if (
    event.persisted ||
    (window.performance.getEntriesByType("navigation")[0] &&
      window.performance.getEntriesByType("navigation")[0].type === "back_forward")
  ) {
    window.location.reload();
  }
});

// ----------------- STATIC REPORT DATA -----------------
let currentReportData = [];
let currentInterval = "day";
let currentSelection = "";

// Hardcoded student population
let STUDENT_POPULATION = 1000;

// Hardcoded logged in user name
let CURRENT_USER_NAME = "Crizle Pantaleon";

// Hardcoded active semester
let ACTIVE_SEMESTER_ID = 1;

// Only NON-OFFICER fees
let activeFees = [
  { name: "SG Fee", price: 150, role: "0" },
  { name: "Publication Fee", price: 120, role: "0" },
  { name: "Guidance Fee", price: 100, role: "0" },
  { name: "Library Fee", price: 200, role: "0" }
];

// ----------------- STATIC TRANSACTION DATABASE -----------------
const STATIC_REPORT_TRANSACTIONS = [
  {
    id: "RCPT-2026-0001",
    studentId: "2023-0001",
    student: "Juan Dela Cruz",
    fee: "SG Fee, Publication Fee",
    amount: 270,
    status: "Paid",
    issued_by: "Crizle Pantaleon",
    date: "2026-03-13"
  },
  {
    id: "RCPT-2026-0002",
    studentId: "2023-0002",
    student: "Maria Santos",
    fee: "Library Fee",
    amount: 200,
    status: "Paid",
    issued_by: "Crizle Pantaleon",
    date: "2026-03-13"
  },
  {
    id: "RCPT-2026-0003",
    studentId: "2023-0003",
    student: "Peter Reyes",
    fee: "Guidance Fee",
    amount: 100,
    status: "Paid",
    issued_by: "Crizle Pantaleon",
    date: "2026-03-13"
  },
  {
    id: "RCPT-2026-0004",
    studentId: "2023-0004",
    student: "Angela Torres",
    fee: "SG Fee",
    amount: 150,
    status: "Paid",
    issued_by: "Crizle Pantaleon",
    date: "2026-03-13"
  },
  {
    id: "RCPT-2026-0005",
    studentId: "2023-0005",
    student: "Kevin Ramos",
    fee: "Publication Fee, Guidance Fee",
    amount: 220,
    status: "Paid",
    issued_by: "Crizle Pantaleon",
    date: "2026-03-13"
  },
  {
    id: "RCPT-2026-0006",
    studentId: "2023-0006",
    student: "Nicole Fernandez",
    fee: "Library Fee, SG Fee",
    amount: 350,
    status: "Paid",
    issued_by: "Crizle Pantaleon",
    date: "2026-03-14"
  },
  {
    id: "RCPT-2026-0007",
    studentId: "2023-0007",
    student: "Joshua Lim",
    fee: "Guidance Fee, SG Fee",
    amount: 250,
    status: "Paid",
    issued_by: "Crizle Pantaleon",
    date: "2026-03-14"
  },
  {
    id: "RCPT-2026-0008",
    studentId: "2023-0008",
    student: "Samantha Cruz",
    fee: "Library Fee, Publication Fee",
    amount: 320,
    status: "Paid",
    issued_by: "Crizle Pantaleon",
    date: "2026-03-14"
  },
  {
    id: "RCPT-2026-0009",
    studentId: "2023-0009",
    student: "Mark Bautista",
    fee: "SG Fee, Guidance Fee, Publication Fee",
    amount: 370,
    status: "Paid",
    issued_by: "Crizle Pantaleon",
    date: "2026-03-15"
  },
  {
    id: "RCPT-2026-0010",
    studentId: "2023-0010",
    student: "Claire Mendoza",
    fee: "Library Fee",
    amount: 200,
    status: "Paid",
    issued_by: "Crizle Pantaleon",
    date: "2026-03-15"
  },
  {
    id: "RCPT-2026-0011",
    studentId: "2023-0011",
    student: "John Villanueva",
    fee: "SG Fee",
    amount: 150,
    status: "Paid",
    issued_by: "Crizle Pantaleon",
    date: "2026-03-15"
  },
  {
    id: "RCPT-2026-0012",
    studentId: "2023-0012",
    student: "Ella Aquino",
    fee: "Publication Fee",
    amount: 120,
    status: "Paid",
    issued_by: "Crizle Pantaleon",
    date: "2026-03-16"
  }
];

// ===================== PAGINATION STATE =====================
let REPORT_PAGE = 1;
let REPORT_PAGE_SIZE = 5;
let REPORT_TOTAL_PAGES = 1;
let REPORT_TOTAL_ROWS = 0;
let REPORT_TOTAL_ACTUAL = 0;

// cache for all filtered rows of the chosen period
let CURRENT_FILTERED_TRANSACTIONS = [];

window.onpageshow = function (event) {
  if (event.persisted) {
    window.location.reload();
  }
};

// ===================== DATE PICKER =====================
function toggleDatePicker() {
  const range = document.getElementById("report-range").value;
  currentInterval = range;

  document.getElementById("date-picker-day")?.classList.toggle("hidden", range !== "day");
  document.getElementById("date-picker-week")?.classList.toggle("hidden", range !== "week");
  document.getElementById("date-picker-month")?.classList.toggle("hidden", range !== "month");
}

// ===================== PERIOD FORMATTER =====================
function formatReportPeriod(interval, selection) {
  if (!selection) return "";

  if (interval === "day") {
    const d = new Date(selection);
    if (Number.isNaN(d.getTime())) return selection;
    return d.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  }

  if (interval === "month") {
    const parts = String(selection).split("-");
    if (parts.length !== 2) return selection;
    const y = Number(parts[0]);
    const m = Number(parts[1]);
    const d = new Date(y, m - 1, 1);
    if (Number.isNaN(d.getTime())) return selection;
    return d.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long"
    });
  }

  const [y, w] = String(selection).split("-W");
  if (!y || !w) return selection;
  return `Week ${w}, ${y}`;
}

// ===================== STATIC HELPERS =====================
function getLoggedUserFromLocalStorage() {
  return STATIC_LOGGED_USER;
}

function buildUserDisplayName(user) {
  if (!user) return "";
  const first =
    user.user_firstName ??
    user.user_firstname ??
    user.first_name ??
    user.firstname ??
    "";
  const last =
    user.user_lastName ??
    user.user_lastname ??
    user.last_name ??
    user.lastname ??
    "";
  const full = user.fullname ?? user.full_name ?? user.name ?? "";

  const name = `${String(first).trim()} ${String(last).trim()}`.trim();
  return name || String(full).trim() || "";
}

async function fetchCurrentUserFromApi() {
  return {
    user: {
      name: "Crizle Pantaleon",
      user_firstname: "Crizle",
      user_lastname: "Pantaleon"
    }
  };
}

async function fetchActiveTerm() {
  return {
    semester_id: 1,
    student_population: 1000
  };
}

function getISOWeek(dateStr) {
  const date = new Date(dateStr);
  const target = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNr = (target.getUTCDay() + 6) % 7;
  target.setUTCDate(target.getUTCDate() - dayNr + 3);
  const firstThursday = new Date(Date.UTC(target.getUTCFullYear(), 0, 4));
  const diff = target - firstThursday;
  const week = 1 + Math.round(diff / (7 * 24 * 60 * 60 * 1000));
  const year = target.getUTCFullYear();
  return `${year}-W${String(week).padStart(2, "0")}`;
}

async function fetchReportTransactions({ interval, target, page = 1, limit = 5 }) {
  let filtered = [...STATIC_REPORT_TRANSACTIONS];

  if (interval === "day") {
    filtered = filtered.filter(t => t.date === target);
  } else if (interval === "month") {
    filtered = filtered.filter(t => t.date.startsWith(target));
  } else if (interval === "week") {
    filtered = filtered.filter(t => getISOWeek(t.date) === target);
  }

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * limit;
  const end = start + limit;
  const rows = filtered.slice(start, end);

  const totalActual = filtered.reduce((sum, row) => sum + Number(row.amount || 0), 0);

  return {
    success: true,
    transactions: rows,
    pagination: {
      page: safePage,
      totalPages,
      total,
      total_actual: totalActual
    }
  };
}

async function fetchFeesNonOfficer() {
  return activeFees.filter(f => String(f.role) === "0").map(f => ({
    name: f.name,
    price: Number(f.price || 0),
    role: String(f.role || "0")
  }));
}

// ===================== UI HELPERS =====================
function setLoadingState(isLoading) {
  const tbody = document.getElementById("transaction-table-body");
  if (!tbody) return;

  if (isLoading) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="py-12 text-center text-slate-400 text-sm italic">
          Loading report data...
        </td>
      </tr>
    `;
  }
}

function normalizeTransactions(rows) {
  return (Array.isArray(rows) ? rows : []).map(r => ({
    id: r.id ?? r.control_number ?? "",
    studentId: r.studentId ?? r.student_id ?? "",
    student: r.student ?? r.student_name ?? "",
    fee: r.fee ?? r.allocated_fees ?? "",
    amount: Number(r.amount ?? r.total_amount ?? 0),
    status: r.status ?? "Paid",
    issued_by: r.issued_by_name ?? r.issued_by ?? "",
    issued_by_user_id: r.issued_by_user_id ?? null,
    date: r.date ?? ""
  }));
}

// ===================== TABLE RENDER =====================
function renderReportTableFromCurrentData() {
  const tbody = document.getElementById("transaction-table-body");
  if (!tbody) return;

  tbody.innerHTML = "";

  if (!Array.isArray(currentReportData) || currentReportData.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="py-12 text-center text-slate-400 text-sm italic">
          No transactions found for this period.
        </td>
      </tr>
    `;
    if (window.lucide) lucide.createIcons();
    return;
  }

  currentReportData.forEach(txn => {
    tbody.innerHTML += `
      <tr class="hover:bg-slate-50/50">
        <td class="px-6 py-4 font-mono text-[10px] text-blue-600 font-bold">${txn.id}</td>
        <td class="px-6 py-4 font-mono text-[10px] text-slate-500 font-bold">${txn.studentId}</td>
        <td class="px-6 py-4 font-bold text-slate-800">${txn.student}</td>
        <td class="px-6 py-4 text-[11px] font-medium text-slate-500">${txn.fee}</td>
        <td class="px-6 py-4 font-bold text-slate-900 text-right">
          ${Number(txn.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
        </td>
        <td class="px-6 py-4 text-center">
          <span class="px-2 py-1 bg-blue-50 text-blue-600 text-[10px] font-black uppercase rounded">${txn.status}</span>
        </td>
        <td class="px-6 py-4 text-[11px] font-semibold text-slate-700">
          ${txn.issued_by || "-"}
        </td>
      </tr>
    `;
  });

  if (window.lucide) lucide.createIcons();
}

// ===================== PAGINATION UI =====================
function renderPaginationBar() {
  const wrap = document.getElementById("pagination-wrap");
  const info = document.getElementById("pagination-info");
  const badge = document.getElementById("page-badge");
  const prevBtn = document.getElementById("prev-page");
  const nextBtn = document.getElementById("next-page");

  if (!wrap || !info || !badge || !prevBtn || !nextBtn) return;

  if (!REPORT_TOTAL_ROWS || REPORT_TOTAL_ROWS <= 0 || REPORT_TOTAL_PAGES <= 1) {
    wrap.classList.add("hidden");
    return;
  }

  wrap.classList.remove("hidden");

  const start = (REPORT_PAGE - 1) * REPORT_PAGE_SIZE + 1;
  const end = Math.min(REPORT_PAGE * REPORT_PAGE_SIZE, REPORT_TOTAL_ROWS);

  info.textContent = `Showing ${start}-${end} of ${REPORT_TOTAL_ROWS} receipts`;
  badge.textContent = `Page ${REPORT_PAGE} / ${REPORT_TOTAL_PAGES}`;

  prevBtn.disabled = REPORT_PAGE <= 1;
  nextBtn.disabled = REPORT_PAGE >= REPORT_TOTAL_PAGES;

  prevBtn.onclick = () => loadReportPage(REPORT_PAGE - 1);
  nextBtn.onclick = () => loadReportPage(REPORT_PAGE + 1);
}

async function loadReportPage(page) {
  const range = document.getElementById("report-range").value;
  const selectionEl = document.getElementById(`date-picker-${range}`);
  const selection = selectionEl ? selectionEl.value : "";

  if (!selection) return;

  REPORT_PAGE = Math.max(Number(page || 1), 1);
  setLoadingState(true);

  try {
    const api = await fetchReportTransactions({
      interval: range,
      target: selection,
      page: REPORT_PAGE,
      limit: REPORT_PAGE_SIZE
    });

    if (api.pagination) {
      REPORT_PAGE = Number(api.pagination.page || REPORT_PAGE);
      REPORT_TOTAL_PAGES = Number(api.pagination.totalPages || 1);
      REPORT_TOTAL_ROWS = Number(api.pagination.total || 0);
    } else {
      REPORT_TOTAL_PAGES = 1;
      REPORT_TOTAL_ROWS = Array.isArray(api.transactions) ? api.transactions.length : 0;
    }

    currentReportData = normalizeTransactions(api.transactions);

    const searchInput = document.getElementById("report-search");
    if (searchInput) searchInput.value = "";

    renderReportTableFromCurrentData();
    renderPaginationBar();

    if (window.lucide) lucide.createIcons();
  } catch (e) {
    console.error(e);
    alert(e?.message || "Failed to load page.");
  }
}

// ===================== REPORT SEARCH =====================
window.filterReportTable = function filterReportTable() {
  const input = document.getElementById("report-search");
  const q = (input?.value || "").toLowerCase().trim();

  if (!Array.isArray(currentReportData)) return;

  const filtered = !q
    ? currentReportData
    : currentReportData.filter(t => {
        const hay = [
          t.id,
          t.studentId,
          t.student,
          t.fee,
          t.status,
          t.issued_by
        ]
          .join(" ")
          .toLowerCase();

        return hay.includes(q);
      });

  const tbody = document.getElementById("transaction-table-body");
  if (!tbody) return;

  tbody.innerHTML = "";

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="py-12 text-center text-slate-400 text-sm italic">
          No matching transactions.
        </td>
      </tr>
    `;
  } else {
    filtered.forEach(txn => {
      tbody.innerHTML += `
        <tr class="hover:bg-slate-50/50">
          <td class="px-6 py-4 font-mono text-[10px] text-blue-600 font-bold">${txn.id}</td>
          <td class="px-6 py-4 font-mono text-[10px] text-slate-500 font-bold">${txn.studentId}</td>
          <td class="px-6 py-4 font-bold text-slate-800">${txn.student}</td>
          <td class="px-6 py-4 text-[11px] font-medium text-slate-500">${txn.fee}</td>
          <td class="px-6 py-4 font-bold text-slate-900 text-right">
            ${Number(txn.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </td>
          <td class="px-6 py-4 text-center">
            <span class="px-2 py-1 bg-blue-50 text-blue-600 text-[10px] font-black uppercase rounded">${txn.status}</span>
          </td>
          <td class="px-6 py-4 text-[11px] font-semibold text-slate-700">
            ${txn.issued_by || "-"}
          </td>
        </tr>
      `;
    });
  }

  if (window.lucide) lucide.createIcons();
};

// ===================== MAIN REPORT =====================
async function generateReport() {
  const range = document.getElementById("report-range").value;
  const selectionEl = document.getElementById(`date-picker-${range}`);
  const selection = selectionEl ? selectionEl.value : "";

  if (!selection) {
    alert("Please select a date first.");
    return;
  }

  currentSelection = selection;
  setLoadingState(true);
  REPORT_PAGE = 1;

  try {
    if (!CURRENT_USER_NAME) {
      const user = getLoggedUserFromLocalStorage();
      CURRENT_USER_NAME = buildUserDisplayName(user);
    }

    if (!CURRENT_USER_NAME) {
      const me = await fetchCurrentUserFromApi();
      CURRENT_USER_NAME =
        me?.user?.name ||
        (me?.user?.user_firstname || me?.user?.user_lastname
          ? `${me.user.user_firstname || ""} ${me.user.user_lastname || ""}`.trim()
          : "") ||
        me?.name ||
        "";
    }

    const active = await fetchActiveTerm();
    ACTIVE_SEMESTER_ID = Number(active.semester_id || 1);

    const pop = Number(active.student_population);
    if (!Number.isNaN(pop)) STUDENT_POPULATION = pop;

    const feesFromStatic = await fetchFeesNonOfficer(ACTIVE_SEMESTER_ID);
    if (feesFromStatic.length > 0) {
      activeFees = feesFromStatic;
    }

    const api = await fetchReportTransactions({
      interval: range,
      target: selection,
      page: REPORT_PAGE,
      limit: REPORT_PAGE_SIZE
    });

    if (api.pagination) {
      REPORT_PAGE = Number(api.pagination.page || 1);
      REPORT_TOTAL_PAGES = Number(api.pagination.totalPages || 1);
      REPORT_TOTAL_ROWS = Number(api.pagination.total || 0);
      REPORT_TOTAL_ACTUAL = Number(api.pagination.total_actual || 0);
    } else {
      REPORT_TOTAL_PAGES = 1;
      REPORT_TOTAL_ROWS = Array.isArray(api.transactions) ? api.transactions.length : 0;
      REPORT_TOTAL_ACTUAL = 0;
    }

    // keep full filtered set for static export
    const allApi = await fetchReportTransactions({
      interval: range,
      target: selection,
      page: 1,
      limit: 9999
    });
    CURRENT_FILTERED_TRANSACTIONS = normalizeTransactions(allApi.transactions);

    currentReportData = normalizeTransactions(api.transactions);

    const prettyPeriod = formatReportPeriod(range, selection);

    const logDateEl = document.getElementById("log-date-display");
    if (logDateEl) logDateEl.innerText = `Period: ${prettyPeriod}`;

    document.getElementById("download-btn")?.classList.remove("hidden");
    document.getElementById("report-search-wrap")?.classList.remove("hidden");

    const searchInput = document.getElementById("report-search");
    if (searchInput) searchInput.value = "";

    renderReportTableFromCurrentData();

    const statsGrid = document.getElementById("dynamic-stats-grid");
    if (statsGrid) statsGrid.innerHTML = "";

    const totalExpected = activeFees.reduce(
      (sum, f) => sum + Number(f.price || 0) * STUDENT_POPULATION,
      0
    );

    if (statsGrid) {
      statsGrid.innerHTML += `
        <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div class="flex items-center justify-between mb-4">
            <div class="bg-blue-100 p-2 rounded-lg text-blue-600">
              <i data-lucide="wallet" class="w-4 h-4"></i>
            </div>
          </div>
          <p class="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
            Actual Total Collection
          </p>
          <span id="actual-total-date" class="text-xs font-bold text-blue-600 block mb-2">
            ${prettyPeriod}
          </span>
          <h3 class="text-3xl font-black text-slate-900">
            Php ${Number(REPORT_TOTAL_ACTUAL).toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </h3>
        </div>
      `;

      statsGrid.innerHTML += `
        <div onclick="openBreakdown()" class="bg-white p-6 rounded-2xl border-2 border-slate-200 border-dashed shadow-sm cursor-pointer hover:border-blue-500 hover:bg-blue-50/30 transition-all group">
          <div class="flex items-center justify-between mb-4">
            <div class="bg-emerald-100 p-2 rounded-lg text-emerald-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <i data-lucide="calculator" class="w-4 h-4"></i>
            </div>
            <span class="text-[9px] font-black text-blue-600 bg-blue-50 px-2 py-1 rounded group-hover:bg-blue-600 group-hover:text-white transition-all">
              VIEW BREAKDOWN
            </span>
          </div>
          <p class="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
            Expected Total Collection (Non-Officer Fees)
          </p>
          <h3 class="text-3xl font-black text-slate-900">
            Php ${Number(totalExpected).toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </h3>
        </div>
      `;
    }

    if (window.lucide) lucide.createIcons();
    renderPaginationBar();
  } catch (e) {
    console.error(e);
    alert(e?.message || "Failed to compile report.");
    document.getElementById("download-btn")?.classList.add("hidden");
    document.getElementById("report-search-wrap")?.classList.add("hidden");
    document.getElementById("pagination-wrap")?.classList.add("hidden");
  }
}

// ===================== BREAKDOWN MODAL =====================
function openBreakdown() {
  const modal = document.getElementById("breakdown-modal");
  const content = document.getElementById("modal-content");
  const subtitle = document.getElementById("modal-subtitle");

  if (!modal || !content || !subtitle) return;

  subtitle.innerText = `Calculation: Student Population (${Number(STUDENT_POPULATION).toLocaleString()}) x Price`;
  content.innerHTML = "";

  activeFees.forEach(fee => {
    const total = Number(fee.price || 0) * STUDENT_POPULATION;
    content.innerHTML += `
      <div class="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
        <div>
          <p class="text-[10px] font-black text-slate-400 uppercase">Expected ${fee.name}</p>
          <p class="text-xs font-bold text-slate-600">Php ${Number(fee.price || 0)} x ${Number(STUDENT_POPULATION).toLocaleString()} students</p>
        </div>
        <p class="font-black text-slate-900 text-base">
          Php ${Number(total).toLocaleString(undefined, { minimumFractionDigits: 2 })}
        </p>
      </div>
    `;
  });

  modal.classList.remove("hidden");
  if (window.lucide) lucide.createIcons();
}

function closeModal() {
  document.getElementById("breakdown-modal")?.classList.add("hidden");
}

// ===================== EXCEL STYLES + HELPERS =====================
const borderThin = {
  top: { style: "thin", color: { rgb: "94A3B8" } },
  bottom: { style: "thin", color: { rgb: "94A3B8" } },
  left: { style: "thin", color: { rgb: "94A3B8" } },
  right: { style: "thin", color: { rgb: "94A3B8" } }
};

const titleStyle = {
  font: { bold: true, color: { rgb: "FFFFFF" } },
  fill: { fgColor: { rgb: "0F172A" } },
  alignment: { horizontal: "center", vertical: "center" },
  border: borderThin
};

const headerStyle = {
  font: { bold: true, color: { rgb: "FFFFFF" } },
  fill: { fgColor: { rgb: "1E293B" } },
  alignment: { horizontal: "center", vertical: "center", wrapText: true },
  border: borderThin
};

const denomTitleStyle = {
  font: { bold: true, color: { rgb: "1F2937" } },
  fill: { fgColor: { rgb: "CFE2F3" } },
  alignment: { horizontal: "center", vertical: "center" },
  border: borderThin
};

const denomHeaderStyle = {
  font: { bold: true, color: { rgb: "1F2937" } },
  fill: { fgColor: { rgb: "B6D7F2" } },
  alignment: { horizontal: "center", vertical: "center", wrapText: true },
  border: borderThin
};

function setStyle(ws, addr, style) {
  if (!ws[addr]) ws[addr] = { t: "s", v: "" };
  ws[addr].s = { ...(ws[addr].s || {}), ...style };
}

function borderRange(ws, rangeA1) {
  const r = XLSX.utils.decode_range(rangeA1);
  for (let R = r.s.r; R <= r.e.r; R++) {
    for (let C = r.s.c; C <= r.e.c; C++) {
      const a = XLSX.utils.encode_cell({ r: R, c: C });
      ws[a] = ws[a] || { t: "s", v: "" };
      ws[a].s = ws[a].s || {};
      ws[a].s.border = borderThin;
      ws[a].s.alignment = ws[a].s.alignment || { vertical: "center" };
    }
  }
}

// ===================== EXCEL EXPORT =====================
window.downloadExcel = async function downloadExcel() {
  const exportBtn = document.getElementById("download-btn");

  try {
    if (exportBtn) {
      exportBtn.disabled = true;
      exportBtn.dataset.oldText = exportBtn.innerHTML;
      exportBtn.innerHTML = "Exporting...";
    }

    if (typeof XLSX === "undefined") {
      alert("Excel library not loaded. Please include xlsx.full.min.js");
      return;
    }

    const range = document.getElementById("report-range").value;
    const selection = document.getElementById(`date-picker-${range}`)?.value || "";

    if (!selection) {
      alert("Please select a date first.");
      return;
    }

    const allResp = await fetchReportTransactions({
      interval: range,
      target: selection,
      page: 1,
      limit: 9999
    });

    let allTxns = normalizeTransactions(allResp.transactions);

    if (!allTxns || allTxns.length === 0) {
      alert("No data to export for this period.");
      return;
    }

    const feeTotals = new Map();
    activeFees.forEach(f => feeTotals.set(f.name, 0));

    allTxns.forEach(t => {
      const feeNames = String(t.fee || "")
        .split(",")
        .map(x => x.trim())
        .filter(Boolean);

      feeNames.forEach(name => {
        const feeObj = activeFees.find(f => f.name === name);
        if (feeObj) {
          feeTotals.set(name, (feeTotals.get(name) || 0) + Number(feeObj.price || 0));
        }
      });
    });

    const totalActual = allTxns.reduce((sum, row) => sum + Number(row.amount || 0), 0);
    const denoms = [1000, 500, 200, 100, 50, 20, 10, 5, 1];

    // Sheet 1
    const logRows = [];
    logRows.push(["TRANSACTION LOG", "", "", "", "", "", ""]);
    logRows.push([
      "Reference ID",
      "Student ID",
      "Student Name",
      "Allocated Fees",
      "Total Amount",
      "Status",
      "Collection Staff"
    ]);

    allTxns.forEach(t => {
      logRows.push([
        t.id,
        t.studentId,
        t.student,
        t.fee,
        Number(t.amount || 0),
        t.status,
        t.issued_by || ""
      ]);
    });

    const wsLog = XLSX.utils.aoa_to_sheet(logRows);

    wsLog["!cols"] = [
      { wch: 16 },
      { wch: 14 },
      { wch: 22 },
      { wch: 30 },
      { wch: 14 },
      { wch: 12 },
      { wch: 18 }
    ];

    wsLog["!merges"] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 6 } }];

    for (let r = 3; r <= logRows.length; r++) {
      const cell = wsLog[`E${r}`];
      if (cell) cell.z = "#,##0.00";
    }

    // Sheet 2
    const bRows = [];

    bRows.push(["AMOUNT BREAKDOWN", "", "", "", "DENOMINATION BREAKDOWN", "", ""]);
    bRows.push(["Metric", "Value", "", "", "Denomination", "No. of Pieces", "Amount"]);
    bRows.push(["Report Period", selection, "", "", "", "", ""]);
    bRows.push([
      "Population",
      `${Number(STUDENT_POPULATION || 0).toLocaleString()} Students`,
      "",
      "",
      "",
      "",
      ""
    ]);
    bRows.push(["", "", "", "", "", "", ""]);

    activeFees.forEach(fee => {
      const v = Number(feeTotals.get(fee.name) || 0);
      bRows.push([`${fee.name} (Total)`, v, "", "", "", "", ""]);
    });

    bRows.push(["TOTAL COLLECTION", totalActual, "", "", "", "", ""]);
    bRows.push(["", "", "", "", "", "", ""]);

    const denomStartExcelRow = 3;
    denoms.forEach((d, i) => {
      const excelRow = denomStartExcelRow + i;
      const idx = excelRow - 1;

      while (bRows.length <= idx) {
        bRows.push(["", "", "", "", "", "", ""]);
      }

      bRows[idx][4] = d;
      bRows[idx][5] = "";
      bRows[idx][6] = { f: `E${excelRow}*F${excelRow}` };
    });

    const denomTotalRow = denomStartExcelRow + denoms.length;
    while (bRows.length < denomTotalRow) {
      bRows.push(["", "", "", "", "", "", ""]);
    }

    bRows[denomTotalRow - 1][4] = "TOTAL CASH COLLECTED";
    bRows[denomTotalRow - 1][6] = {
      f: `SUM(G${denomStartExcelRow}:G${denomTotalRow - 1})`
    };

    bRows.push(["", "", "", "", "", "", ""]);
    bRows.push(["Received By:", "", "", "", "", "", ""]);
    bRows.push(["", "", "", "", "", "", ""]);
    bRows.push([CURRENT_USER_NAME || "", "", "", "", "", "", ""]);

    const wsB = XLSX.utils.aoa_to_sheet(bRows);

    wsB["!cols"] = [
      { wch: 26 },
      { wch: 22 },
      { wch: 2 },
      { wch: 2 },
      { wch: 16 },
      { wch: 16 },
      { wch: 18 }
    ];

    wsB["!merges"] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 1 } },
      { s: { r: 0, c: 4 }, e: { r: 0, c: 6 } }
    ];

    const pesoFmt = '"₱" #,##0.00';
    for (let r = 3; r <= bRows.length; r++) {
      const cell = wsB[`B${r}`];
      if (cell && typeof cell.v !== "string") {
        cell.z = pesoFmt;
      }
    }

    for (let r = denomStartExcelRow; r <= denomTotalRow; r++) {
      const cell = wsB[`G${r}`];
      if (cell) cell.z = pesoFmt;
    }

    // basic styles
    setStyle(wsLog, "A1", titleStyle);
    for (let c = 0; c <= 6; c++) {
      setStyle(wsLog, XLSX.utils.encode_cell({ r: 1, c }), headerStyle);
    }
    borderRange(wsLog, `A1:G${logRows.length}`);

    setStyle(wsB, "A1", titleStyle);
    setStyle(wsB, "E1", denomTitleStyle);
    for (let c = 0; c <= 1; c++) {
      setStyle(wsB, XLSX.utils.encode_cell({ r: 1, c }), headerStyle);
    }
    for (let c = 4; c <= 6; c++) {
      setStyle(wsB, XLSX.utils.encode_cell({ r: 1, c }), denomHeaderStyle);
    }
    borderRange(wsB, `A1:G${bRows.length}`);

    const safeSelection = selection.replace(/[\\/:*?"<>|]/g, "-");

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, wsLog, "Transaction Log");
    XLSX.utils.book_append_sheet(wb, wsB, "Breakdowns");

    XLSX.writeFile(wb, `MaristaPay_Financial_Report_${safeSelection}.xlsx`);
  } catch (err) {
    console.error("Export failed:", err);
    alert(err?.message || "Export failed. Check console.");
  } finally {
    if (exportBtn) {
      exportBtn.disabled = false;
      exportBtn.innerHTML = exportBtn.dataset.oldText || "Export Excel";
      delete exportBtn.dataset.oldText;
    }
  }
};

// ===================== MISC =====================
function handleLogout() {
  location.reload();
}

window.onload = async () => {
  if (window.lucide) lucide.createIcons();

  const searchInput = document.getElementById("report-search");
  if (searchInput) searchInput.value = "";

  const user = getLoggedUserFromLocalStorage();
  CURRENT_USER_NAME = buildUserDisplayName(user);

  if (!CURRENT_USER_NAME) {
    const me = await fetchCurrentUserFromApi();
    CURRENT_USER_NAME =
      me?.user?.name ||
      (me?.user?.user_firstname || me?.user?.user_lastname
        ? `${me.user.user_firstname || ""} ${me.user.user_lastname || ""}`.trim()
        : "") ||
      "";
  }

  document.getElementById("pagination-wrap")?.classList.add("hidden");
};

// ===================== SIDEBAR STATE =====================
let sidebarExpanded = true;

function __toggleSidebarDesktop() {
  sidebarExpanded = !sidebarExpanded;
  const sb = document.getElementById("sidebar");
  const icon = document.getElementById("sidebar-toggle-icon");

  if (!sb || !icon) return;

  sb.classList.toggle("sidebar-expanded", sidebarExpanded);
  sb.classList.toggle("sidebar-collapsed", !sidebarExpanded);

  icon.setAttribute("data-lucide", sidebarExpanded ? "chevron-left" : "menu");
  document.querySelectorAll(".sidebar-text").forEach(t =>
    t.classList.toggle("hidden", !sidebarExpanded)
  );

  if (window.lucide) lucide.createIcons();
}

window.__toggleSidebarDesktop = __toggleSidebarDesktop;

// ===================== LOGOUT MODAL =====================
function showLogoutModal() {
  document.getElementById("logout-confirm-modal")?.classList.remove("hidden");
}

function hideLogoutConfirmModal() {
  document.getElementById("logout-confirm-modal")?.classList.add("hidden");
}

function confirmLogout() {
  hideLogoutConfirmModal();
  window.location.href = "../login/login.html";
}