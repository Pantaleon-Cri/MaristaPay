
window.history.pushState(null, "", window.location.href);
window.onpopstate = function () {
  window.history.pushState(null, "", window.location.href);
};

// ---------- State ----------
let selectedDepartmentId = "ALL";
let currentStatusId = "ALL";
let selectedYearId = "1";
let selectedSemesterId = "1";

let chartInstance = null;
let sidebarExpanded = true;

// ---------- Static Reference Data ----------
const years = [
  { year_id: "1", year_name: "2025 - 2026", is_active: true },
  { year_id: "2", year_name: "2026 - 2027", is_active: false }
];

const semesters = [
  { semester_id: "1", semester_name: "1st Semester", year_id: "1", is_active: true },
  { semester_id: "2", semester_name: "2nd Semester", year_id: "1", is_active: false },
  { semester_id: "3", semester_name: "1st Semester", year_id: "2", is_active: false },
  { semester_id: "4", semester_name: "2nd Semester", year_id: "2", is_active: false }
];

const departments = [
  { department_id: "1", department_name: "College of Computer Studies", department_abbr: "CCS" },
  { department_id: "2", department_name: "College of Business", department_abbr: "CBA" },
  { department_id: "3", department_name: "College of Education", department_abbr: "COED" },
  { department_id: "4", department_name: "College of Nursing", department_abbr: "CON" }
];

const statuses = [
  { status_id: "1", status_name: "Paid" },
  { status_id: "2", status_name: "Unpaid" }
];

// ---------- Static Active Term ----------
const activeTermCache = {
  year_id: "1",
  semester_id: "1",
  year: "2025 - 2026"
};

// ---------- Static Student Data ----------
const studentsData = [
  {
    student_id: "2025001",
    student_firstname: "Crizle",
    student_lastname: "Pantaleon",
    department_id: "1",
    department_name: "College of Computer Studies",
    department_abbr: "CCS",
    status_id: "1",
    status_name: "Paid",
    collection_staff: "Admin User",
    status_updated_by: "Admin User",
    year_id: "1",
    semester_id: "1"
  },
  {
    student_id: "2025002",
    student_firstname: "Maria",
    student_lastname: "Santos",
    department_id: "1",
    department_name: "College of Computer Studies",
    department_abbr: "CCS",
    status_id: "2",
    status_name: "Unpaid",
    collection_staff: "",
    status_updated_by: "",
    year_id: "1",
    semester_id: "1"
  },
  {
    student_id: "2025003",
    student_firstname: "John",
    student_lastname: "Dela Cruz",
    department_id: "2",
    department_name: "College of Business",
    department_abbr: "CBA",
    status_id: "1",
    status_name: "Paid",
    collection_staff: "Cashier 1",
    status_updated_by: "Cashier 1",
    year_id: "1",
    semester_id: "1"
  },
  {
    student_id: "2025004",
    student_firstname: "Angela",
    student_lastname: "Reyes",
    department_id: "2",
    department_name: "College of Business",
    department_abbr: "CBA",
    status_id: "2",
    status_name: "Unpaid",
    collection_staff: "",
    status_updated_by: "",
    year_id: "1",
    semester_id: "1"
  },
  {
    student_id: "2025005",
    student_firstname: "Paolo",
    student_lastname: "Garcia",
    department_id: "3",
    department_name: "College of Education",
    department_abbr: "COED",
    status_id: "1",
    status_name: "Paid",
    collection_staff: "Staff A",
    status_updated_by: "Staff A",
    year_id: "1",
    semester_id: "1"
  },
  {
    student_id: "2025006",
    student_firstname: "Trisha",
    student_lastname: "Mendoza",
    department_id: "3",
    department_name: "College of Education",
    department_abbr: "COED",
    status_id: "2",
    status_name: "Unpaid",
    collection_staff: "",
    status_updated_by: "",
    year_id: "1",
    semester_id: "1"
  },
  {
    student_id: "2025007",
    student_firstname: "Lea",
    student_lastname: "Fernandez",
    department_id: "4",
    department_name: "College of Nursing",
    department_abbr: "CON",
    status_id: "1",
    status_name: "Paid",
    collection_staff: "Admin User",
    status_updated_by: "Admin User",
    year_id: "1",
    semester_id: "1"
  },
  {
    student_id: "2025008",
    student_firstname: "Mark",
    student_lastname: "Torres",
    department_id: "4",
    department_name: "College of Nursing",
    department_abbr: "CON",
    status_id: "2",
    status_name: "Unpaid",
    collection_staff: "",
    status_updated_by: "",
    year_id: "1",
    semester_id: "1"
  },
  {
    student_id: "2025009",
    student_firstname: "Jessa",
    student_lastname: "Ramos",
    department_id: "1",
    department_name: "College of Computer Studies",
    department_abbr: "CCS",
    status_id: "1",
    status_name: "Paid",
    collection_staff: "Staff B",
    status_updated_by: "Staff B",
    year_id: "1",
    semester_id: "2"
  },
  {
    student_id: "2025010",
    student_firstname: "Kevin",
    student_lastname: "Lopez",
    department_id: "2",
    department_name: "College of Business",
    department_abbr: "CBA",
    status_id: "2",
    status_name: "Unpaid",
    collection_staff: "",
    status_updated_by: "",
    year_id: "1",
    semester_id: "2"
  },
  {
    student_id: "2025011",
    student_firstname: "Nicole",
    student_lastname: "Aquino",
    department_id: "3",
    department_name: "College of Education",
    department_abbr: "COED",
    status_id: "1",
    status_name: "Paid",
    collection_staff: "Cashier 2",
    status_updated_by: "Cashier 2",
    year_id: "2",
    semester_id: "3"
  },
  {
    student_id: "2025012",
    student_firstname: "Joshua",
    student_lastname: "Villanueva",
    department_id: "4",
    department_name: "College of Nursing",
    department_abbr: "CON",
    status_id: "2",
    status_name: "Unpaid",
    collection_staff: "",
    status_updated_by: "",
    year_id: "2",
    semester_id: "3"
  }
];

// ---------- Modal State ----------
window.__CURRENT_MODAL_ROWS = [];
window.getCurrentModalRows = () => window.__CURRENT_MODAL_ROWS;
window.__CURRENT_MODAL_SEARCH = "";
window.__MODAL_SEARCH_BOUND = false;

let MODAL_PAGE = 1;
let MODAL_PAGE_SIZE = 15;
let MODAL_TOTAL = 0;
let MODAL_TOTAL_PAGES = 1;

// ---------- Utilities ----------
function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function titleCase(s) {
  const x = String(s || "");
  return x.length ? x.charAt(0).toUpperCase() + x.slice(1) : x;
}

function getDeptLabelById(id) {
  if (id === "ALL") return "ALL";
  const d = departments.find(x => String(x.department_id) === String(id));
  return d ? (d.department_abbr || d.department_name || "DEPT") : "DEPT";
}

function getStatusLabelById(id) {
  if (id === "ALL") return "All Statuses";
  const s = statuses.find(x => String(x.status_id) === String(id));
  return s ? titleCase(s.status_name) : "Status";
}

function getYearLabelById(id) {
  const y = years.find(x => String(x.year_id) === String(id));
  return y ? y.year_name : "Loading...";
}

function getYearId(y) {
  return y?.year_id ?? y?.id ?? y;
}

function formatStatusUpdater(value) {
  return value == null || value === "" ? "N/A" : String(value);
}

function getSemestersForYear(yearId) {
  return semesters.filter(s => String(s.year_id) === String(yearId));
}

function chooseDefaultSemesterForYear(yearId) {
  const list = getSemestersForYear(yearId);
  if (!list.length) return null;

  const active = list.find(s => !!s.is_active);
  if (active) return active.semester_id;

  return list[0].semester_id;
}

function isPaidStatus(statusName) {
  const name = String(statusName || "").toLowerCase().trim();
  if (name.includes("unpaid")) return false;
  return name.includes("paid");
}

function isUnpaidStatus(statusName) {
  const name = String(statusName || "").toLowerCase().trim();
  return name.includes("unpaid");
}

function statusBadgeClass(statusName) {
  const name = String(statusName || "").toLowerCase().trim();

  if (isPaidStatus(name)) return "bg-green-100 text-green-700";
  if (isUnpaidStatus(name)) return "bg-red-100 text-red-700";

  return "bg-slate-100 text-slate-700";
}

// ---------- Static Filtering ----------
function getFilteredStudents() {
  return studentsData.filter(student => {
    const matchYear = selectedYearId ? String(student.year_id) === String(selectedYearId) : true;
    const matchSemester = selectedSemesterId ? String(student.semester_id) === String(selectedSemesterId) : true;
    const matchDepartment = selectedDepartmentId === "ALL"
      ? true
      : String(student.department_id) === String(selectedDepartmentId);
    const matchStatus = currentStatusId === "ALL"
      ? true
      : String(student.status_id) === String(currentStatusId);

    return matchYear && matchSemester && matchDepartment && matchStatus;
  });
}

function getUnfilteredStudentsForCards() {
  return studentsData.filter(student => {
    const matchYear = selectedYearId ? String(student.year_id) === String(selectedYearId) : true;
    const matchSemester = selectedSemesterId ? String(student.semester_id) === String(selectedSemesterId) : true;
    const matchDepartment = selectedDepartmentId === "ALL"
      ? true
      : String(student.department_id) === String(selectedDepartmentId);

    return matchYear && matchSemester && matchDepartment;
  });
}

function getByStatusCounts(list) {
  const counts = {};
  statuses.forEach(st => {
    counts[String(st.status_id)] = 0;
  });

  list.forEach(student => {
    const sid = String(student.status_id);
    counts[sid] = (counts[sid] || 0) + 1;
  });

  return counts;
}

// ============================================
// Year Dropdown
// ============================================
function toggleYearDropdown() {
  const dd = document.getElementById("year-dropdown");
  if (!dd) return;
  dd.classList.toggle("hidden");
}

function closeYearDropdown() {
  const dd = document.getElementById("year-dropdown");
  if (!dd) return;
  dd.classList.add("hidden");
}

function initYearGrid() {
  const grid = document.getElementById("year-grid");
  if (!grid) return;

  grid.innerHTML = "";

  years.forEach(y => {
    const item = document.createElement("div");
    const selected = String(getYearId(y)) === String(selectedYearId);
    item.className = `year-grid-item ${selected ? "selected" : ""}`;
    item.innerText = y.year_name;
    item.onclick = (e) => {
      e.stopPropagation();
      selectYear(getYearId(y));
    };
    grid.appendChild(item);
  });
}

function selectYear(yearId) {
  selectedYearId = yearId;

  const display = document.getElementById("current-ay-display");
  if (display) display.innerText = getYearLabelById(yearId);

  closeYearDropdown();
  initYearGrid();
  buildSemesterSelect();

  currentStatusId = "ALL";
  updateDashboard();
}

// ============================================
// Sidebar
// ============================================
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

// ============================================
// Department Buttons
// ============================================
function buildDepartmentButtons() {
  const grid = document.getElementById("college-unit-grid");
  if (!grid) return;
  grid.innerHTML = "";

  const allBtn = document.createElement("button");
  allBtn.onclick = () => selectDepartment("ALL");
  allBtn.id = "college-ALL";
  allBtn.className = `college-card ${selectedDepartmentId === "ALL" ? "active" : ""} bg-white border border-slate-200 p-4 rounded-xl transition-all text-center`;
  allBtn.innerHTML = `<p class="text-xs font-black text-slate-900">ALL</p>`;
  grid.appendChild(allBtn);

  departments.forEach(d => {
    const id = String(d.department_id);
    const label = d.department_abbr || d.department_name || `DEPT-${id}`;

    const btn = document.createElement("button");
    btn.onclick = () => selectDepartment(id);
    btn.id = `college-${id}`;
    btn.className = `college-card ${String(selectedDepartmentId) === id ? "active" : ""} bg-white border border-slate-200 p-4 rounded-xl transition-all text-center`;
    btn.innerHTML = `<p class="text-xs font-black text-slate-900">${escapeHtml(label)}</p>`;
    grid.appendChild(btn);
  });
}

function selectDepartment(departmentId) {
  selectedDepartmentId = departmentId;
  currentStatusId = "ALL";

  document.querySelectorAll(".college-card").forEach(c => c.classList.remove("active"));
  const el = document.getElementById(`college-${departmentId}`);
  if (el) el.classList.add("active");

  updateDashboard();
}

// ============================================
// Logout Modal
// ============================================
function showLogoutModal() {
  const modal = document.getElementById("logout-confirm-modal");
  if (modal) modal.classList.remove("hidden");
}

function hideLogoutConfirmModal() {
  const modal = document.getElementById("logout-confirm-modal");
  if (modal) modal.classList.add("hidden");
}

function confirmLogout() {
  hideLogoutConfirmModal();
  window.location.href = "../login/login.html";
}

// ============================================
// Semester Select
// ============================================
function buildSemesterSelect() {
  const sel = document.getElementById("semester-select");
  if (!sel) return;

  sel.innerHTML = "";
  const list = getSemestersForYear(selectedYearId);

  const stillValid = list.some(s => String(s.semester_id) === String(selectedSemesterId));
  if (!stillValid) {
    selectedSemesterId = chooseDefaultSemesterForYear(selectedYearId);
  }

  list.forEach(s => {
    const opt = document.createElement("option");
    opt.value = s.semester_id;
    opt.textContent = s.semester_name;
    sel.appendChild(opt);
  });

  if (!list.length) {
    selectedSemesterId = null;
    return;
  }

  if (selectedSemesterId != null) {
    sel.value = String(selectedSemesterId);
  } else {
    selectedSemesterId = list[0].semester_id;
    sel.value = String(selectedSemesterId);
  }

  sel.onchange = () => {
    selectedSemesterId = sel.value;
    updateDashboard();
  };

  if (typeof syncSemesterDropdownUI === "function") syncSemesterDropdownUI();
}

// ============================================
// Status Cards
// ============================================
function buildStatusCards(byStatus) {
  const grid = document.getElementById("status-stat-grid");
  if (!grid) return;

  grid.innerHTML = "";

  statuses.forEach(st => {
    const sid = String(st.status_id);
    const name = titleCase(st.status_name);
    const count = Number(byStatus?.[sid] ?? 0);
    const rawName = String(st.status_name || "").toLowerCase().trim();

    const isPaid = isPaidStatus(rawName);
    const isUnpaid = isUnpaidStatus(rawName);

    const cardBase = isPaid
      ? "p-5 bg-green-50 rounded-2xl border border-green-100 cursor-pointer hover:bg-green-100 transition-all text-center"
      : isUnpaid
        ? "p-5 bg-red-50 rounded-2xl border border-red-100 cursor-pointer hover:bg-red-100 transition-all text-center"
        : "p-5 bg-slate-50 rounded-2xl border border-slate-200 cursor-pointer hover:bg-slate-100 transition-all text-center";

    const labelBase = isPaid
      ? "text-[10px] font-bold text-green-600 uppercase tracking-wider mb-1"
      : isUnpaid
        ? "text-[10px] font-bold text-red-600 uppercase tracking-wider mb-1"
        : "text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1";

    const valueBase = isPaid
      ? "text-3xl font-black text-green-700"
      : isUnpaid
        ? "text-3xl font-black text-red-700"
        : "text-3xl font-black text-slate-700";

    const card = document.createElement("div");
    card.className = cardBase;
    card.onclick = () => filterListByStatusId(sid);

    card.innerHTML = `
      <p class="${labelBase}">${escapeHtml(name)} Students</p>
      <p class="${valueBase}">${count}</p>
    `;
    grid.appendChild(card);
  });
}

function filterListByStatusId(statusId) {
  currentStatusId = statusId;
  updateDashboard();
}

// ============================================
// Dashboard Update
// ============================================
function updateDashboard() {
  const collegeLabel = document.getElementById("preview-college-label");
  const statusLabel = document.getElementById("preview-status-label");

  if (collegeLabel) collegeLabel.innerText = getDeptLabelById(selectedDepartmentId);
  if (statusLabel) statusLabel.innerText = getStatusLabelById(currentStatusId);

  const allStudents = getUnfilteredStudentsForCards();
  const byStatusAll = getByStatusCounts(allStudents);
  const totalAll = allStudents.length;

  buildStatusCards(byStatusAll);

  let paidLikeId = null;
  for (const st of statuses) {
    const n = String(st.status_name || "").toLowerCase().trim();
    if (isPaidStatus(n)) {
      paidLikeId = String(st.status_id);
      break;
    }
  }

  const paidCountAll = paidLikeId ? Number(byStatusAll[paidLikeId] ?? 0) : 0;
  const otherCountAll = Math.max(0, totalAll - paidCountAll);

  renderChart(paidCountAll, otherCountAll, paidLikeId);

  const studentsFiltered = getFilteredStudents();
  renderTable(studentsFiltered);
}

// ============================================
// Preview Table
// ============================================
function renderTable(data) {
  const tbody = document.getElementById("student-preview-body");
  if (!tbody) return;

  tbody.innerHTML = "";

  (data || []).slice(0, 5).forEach(s => {
    const fullName = `${s.student_firstname ?? ""} ${s.student_lastname ?? ""}`.trim() || "—";
    const dept = s.department_abbr || s.department_name || getDeptLabelById(s.department_id);
    const statusName = titleCase(s.status_name || getStatusLabelById(s.status_id));
    const badge = statusBadgeClass(statusName);
    const updatedBy = formatStatusUpdater(s.collection_staff || s.status_updated_by);

    tbody.innerHTML += `
      <tr class="border-b border-slate-50 hover:bg-slate-50 transition-colors">
        <td class="py-5 font-bold text-slate-700 whitespace-nowrap">${escapeHtml(fullName)}</td>
        <td class="py-5 text-slate-500 font-mono text-xs whitespace-nowrap">${escapeHtml(dept)}</td>
        <td class="py-5 text-right whitespace-nowrap">
          <span class="px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider ${badge}">
            ${escapeHtml(statusName)}
          </span>
        </td>
        <td class="py-5 text-right text-slate-600 font-mono text-xs whitespace-nowrap">
          ${escapeHtml(updatedBy)}
        </td>
      </tr>
    `;
  });

  const showAllBtn = document.getElementById("show-all-btn");
  if (showAllBtn) showAllBtn.classList.toggle("hidden", (data || []).length <= 5);
}

// ============================================
// Chart
// ============================================
function renderChart(paidCount, otherCount, paidLikeId) {
  const canvas = document.getElementById("paymentChart");
  if (!canvas || typeof Chart === "undefined") return;

  const ctx = canvas.getContext("2d");
  if (chartInstance) chartInstance.destroy();

  const total = paidCount + otherCount;
  const pct = total > 0 ? Math.round((paidCount / total) * 100) : 0;

  chartInstance = new Chart(ctx, {
    type: "doughnut",
    data: {
      datasets: [{
        data: [paidCount, otherCount],
        backgroundColor: ["#16a34a", "#fee2e2"],
        borderWidth: 0,
        cutout: "82%"
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        tooltip: {
          enabled: true,
          callbacks: {
            label: (context) => {
              return context.dataIndex === 0 ? "Paid" : "Unpaid";
            }
          }
        }
      },
      onClick: (_, el) => {
        if (!el.length) return;
        if (el[0].index === 0 && paidLikeId) {
          filterListByStatusId(paidLikeId);
        } else {
          currentStatusId = "ALL";
          updateDashboard();
        }
      }
    },
    plugins: [{
      id: "text",
      afterDraw: (c) => {
        const { ctx, width, height } = c;
        ctx.save();
        ctx.font = "bold 24px Inter";
        ctx.fillStyle = "#1e293b";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`${pct}%`, width / 2, height / 2);
        ctx.restore();
      }
    }]
  });
}

// ============================================
// Modal Helpers
// ============================================
function mapStudentsToExportRows(students) {
  return (students || []).map(s => {
    const fullName = `${s.student_firstname ?? ""} ${s.student_lastname ?? ""}`.trim() || "—";
    const dept = s.department_abbr || s.department_name || getDeptLabelById(s.department_id);
    const statusName = titleCase(s.status_name || getStatusLabelById(s.status_id));

    return {
      id: s.student_id ?? "—",
      name: fullName,
      college: dept,
      status: statusName,
      collection_staff: (s.collection_staff == null || String(s.collection_staff).trim() === "")
        ? "N/A"
        : s.collection_staff
    };
  });
}

function getModalFilteredStudents() {
  const base = getFilteredStudents();
  const q = String(window.__CURRENT_MODAL_SEARCH || "").trim().toLowerCase();

  if (!q) return base;

  return base.filter(s => {
    const fullName = `${s.student_firstname ?? ""} ${s.student_lastname ?? ""}`.toLowerCase();
    const dept = `${s.department_abbr || s.department_name || ""}`.toLowerCase();
    const status = `${s.status_name || ""}`.toLowerCase();
    const id = `${s.student_id || ""}`.toLowerCase();
    const staff = `${s.collection_staff || s.status_updated_by || ""}`.toLowerCase();

    return (
      fullName.includes(q) ||
      dept.includes(q) ||
      status.includes(q) ||
      id.includes(q) ||
      staff.includes(q)
    );
  });
}

function renderModalTable(studentsToShow) {
  const tbody = document.getElementById("modal-table-body");
  if (!tbody) return;

  window.__CURRENT_MODAL_ROWS = mapStudentsToExportRows(studentsToShow);

  tbody.innerHTML = (studentsToShow || []).map(s => {
    const fullName = `${s.student_firstname ?? ""} ${s.student_lastname ?? ""}`.trim() || "—";
    const dept = s.department_abbr || s.department_name || getDeptLabelById(s.department_id);
    const statusName = titleCase(s.status_name || getStatusLabelById(s.status_id));
    const badge = statusBadgeClass(statusName);
    const staff = formatStatusUpdater(s.collection_staff || s.status_updated_by);

    return `
      <tr class="bg-slate-50/50 hover:bg-white border border-transparent hover:border-slate-200 transition-all rounded-lg">
        <td class="p-5 font-mono text-xs text-sky-600 font-bold">${escapeHtml(s.student_id ?? "—")}</td>
        <td class="p-5 font-bold text-slate-800">${escapeHtml(fullName)}</td>
        <td class="p-5 text-slate-500 font-semibold uppercase text-xs">${escapeHtml(dept)}</td>
        <td class="p-5 text-right">
          <span class="px-3 py-1.5 rounded-md text-[10px] font-black uppercase tracking-wider ${badge}">
            ${escapeHtml(statusName)}
          </span>
        </td>
        <td class="p-5 text-right text-slate-600 font-mono text-xs whitespace-nowrap">
          ${escapeHtml(staff)}
        </td>
      </tr>
    `;
  }).join("");

  if (window.lucide) lucide.createIcons();
}

// ============================================
// Modal Pagination
// ============================================
function renderModalPaginationBar() {
  const wrap = document.getElementById("modal-pagination-wrap");
  const info = document.getElementById("modal-pagination-info");
  const badge = document.getElementById("modal-page-badge");
  const prevBtn = document.getElementById("modal-prev-page");
  const nextBtn = document.getElementById("modal-next-page");

  if (!wrap || !info || !badge || !prevBtn || !nextBtn) return;

  if (!MODAL_TOTAL || MODAL_TOTAL <= 0) {
    wrap.classList.add("hidden");
    return;
  }

  wrap.classList.remove("hidden");
  info.textContent = `Total students: ${MODAL_TOTAL}`;
  badge.textContent = `Page ${MODAL_PAGE} / ${MODAL_TOTAL_PAGES}`;

  prevBtn.disabled = MODAL_PAGE <= 1;
  nextBtn.disabled = MODAL_PAGE >= MODAL_TOTAL_PAGES;

  prevBtn.onclick = () => loadModalPage(MODAL_PAGE - 1);
  nextBtn.onclick = () => loadModalPage(MODAL_PAGE + 1);
}

function loadModalPage(page) {
  MODAL_PAGE = Math.max(1, Number(page || 1));

  const all = getModalFilteredStudents();
  MODAL_TOTAL = all.length;
  MODAL_TOTAL_PAGES = Math.max(1, Math.ceil(MODAL_TOTAL / MODAL_PAGE_SIZE));

  if (MODAL_PAGE > MODAL_TOTAL_PAGES) MODAL_PAGE = MODAL_TOTAL_PAGES;

  const start = (MODAL_PAGE - 1) * MODAL_PAGE_SIZE;
  const end = start + MODAL_PAGE_SIZE;
  const pageRows = all.slice(start, end);

  renderModalTable(pageRows);
  renderModalPaginationBar();
}

function applyModalSearchPaged() {
  const input = document.getElementById("student-search");
  const q = String(input?.value || "").trim();

  window.__CURRENT_MODAL_SEARCH = q;
  MODAL_PAGE = 1;
  loadModalPage(1);
}

function bindModalSearchOnce() {
  if (window.__MODAL_SEARCH_BOUND) return;

  const input = document.getElementById("student-search");
  if (!input) return;

  input.addEventListener("input", applyModalSearchPaged);
  window.__MODAL_SEARCH_BOUND = true;
}

// ============================================
// Modal Open/Close
// ============================================
function openFullListModal() {
  const deptLabel = getDeptLabelById(selectedDepartmentId);
  const statusLabel = getStatusLabelById(currentStatusId);

  const subtitle = document.getElementById("modal-subtitle");
  if (subtitle) subtitle.innerText = `${deptLabel} Unit | ${statusLabel}`;

  bindModalSearchOnce();

  const input = document.getElementById("student-search");
  if (input) input.value = "";

  window.__CURRENT_MODAL_SEARCH = "";
  MODAL_PAGE = 1;

  const modal = document.getElementById("full-list-modal");
  if (modal) modal.classList.remove("hidden");

  loadModalPage(1);
}

function closeFullListModal() {
  const modal = document.getElementById("full-list-modal");
  if (modal) modal.classList.add("hidden");

  const input = document.getElementById("student-search");
  if (input) input.value = "";

  window.__CURRENT_MODAL_SEARCH = "";
  MODAL_PAGE = 1;
}

// ============================================
// Export Excel
// ============================================
window.exportCurrentExcel = function exportCurrentExcel() {
  const exportBtn = document.getElementById("export-excel-btn");
  const spinner = document.getElementById("export-spinner");
  const btnText = document.getElementById("export-btn-text");

  try {
    if (exportBtn) exportBtn.disabled = true;
    if (spinner) spinner.classList.remove("hidden");
    if (btnText) btnText.textContent = "Preparing...";

    if (typeof XLSX === "undefined") {
      alert("SheetJS (XLSX) is not loaded. Please include the XLSX script.");
      return;
    }

    const allStudents = getModalFilteredStudents();

    if (!allStudents.length) {
      alert("No records to export for the current selection.");
      return;
    }

    const rows = mapStudentsToExportRows(allStudents);

    const exportData = rows.map(r => ({
      "ID": r.id ?? "",
      "Name": r.name ?? "",
      "College": r.college ?? "",
      "Status": r.status ?? "",
      "Collection Staff": r.collection_staff ?? "N/A"
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Student Records");

    const subtitle = (
      document.getElementById("modal-subtitle")?.textContent || ""
    ).trim();

    const safeSubtitle = subtitle
      ? subtitle.replace(/[\\/:*?"<>|]/g, "-").replace(/\s+/g, " ").trim()
      : "Selection";

    XLSX.writeFile(wb, `Student_Records_${safeSubtitle}.xlsx`);
  } catch (e) {
    console.error("Export failed:", e);
    alert("Export failed. Check console for details.");
  } finally {
    if (exportBtn) exportBtn.disabled = false;
    if (spinner) spinner.classList.add("hidden");
    if (btnText) btnText.textContent = "Export Excel";
  }
};

// ============================================
// Outside Click for Year Dropdown
// ============================================
document.addEventListener("click", (e) => {
  const wrapper = document.getElementById("year-wrapper");
  const dd = document.getElementById("year-dropdown");
  if (!wrapper || !dd) return;

  if (!dd.classList.contains("hidden") && !wrapper.contains(e.target)) {
    closeYearDropdown();
  }
});

// ============================================
// Init Static Dashboard
// ============================================
window.onload = () => {
  try {
    selectedYearId = activeTermCache.year_id;
    selectedSemesterId = activeTermCache.semester_id;

    const ayDisplay = document.getElementById("current-ay-display");
    if (ayDisplay) ayDisplay.innerText = activeTermCache.year || getYearLabelById(selectedYearId);

    if (window.lucide) lucide.createIcons();

    initYearGrid();
    buildSemesterSelect();
    buildDepartmentButtons();
    updateDashboard();
  } catch (err) {
    console.error("Dashboard init error:", err);

    initYearGrid();
    buildSemesterSelect();
    buildDepartmentButtons();
    buildStatusCards({});
    renderTable([]);
  }
};