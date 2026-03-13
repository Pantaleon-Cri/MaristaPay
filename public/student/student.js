
(() => {
  // ----------------- STATIC DATA -----------------
  let studentDb = [
    {
      student_id: "2025-0001",
      student_firstname: "John",
      student_lastname: "Dela Cruz",
      department_id: 1,
      course_id: 101,
      status_id: 2,
      is_officer: 1
    },
    {
      student_id: "2025-0002",
      student_firstname: "Maria",
      student_lastname: "Santos",
      department_id: 2,
      course_id: 201,
      status_id: 1,
      is_officer: 0
    },
    {
      student_id: "2025-0003",
      student_firstname: "Paolo",
      student_lastname: "Reyes",
      department_id: 3,
      course_id: 301,
      status_id: 4,
      is_officer: 0
    },
    {
      student_id: "2025-0004",
      student_firstname: "Angelica",
      student_lastname: "Ramos",
      department_id: 1,
      course_id: 102,
      status_id: 2,
      is_officer: 1
    },
    {
      student_id: "2025-0005",
      student_firstname: "Joshua",
      student_lastname: "Lim",
      department_id: 4,
      course_id: 401,
      status_id: 1,
      is_officer: 0
    },
    {
      student_id: "2025-0006",
      student_firstname: "Christine",
      student_lastname: "Yu",
      department_id: 2,
      course_id: 202,
      status_id: 3,
      is_officer: 1
    },
    {
      student_id: "2025-0007",
      student_firstname: "Karl",
      student_lastname: "Mendoza",
      department_id: 1,
      course_id: 101,
      status_id: 2,
      is_officer: 0
    },
    {
      student_id: "2025-0008",
      student_firstname: "Denise",
      student_lastname: "Flores",
      department_id: 3,
      course_id: 302,
      status_id: 2,
      is_officer: 0
    },
    {
      student_id: "2025-0009",
      student_firstname: "Renz",
      student_lastname: "Bautista",
      department_id: 4,
      course_id: 401,
      status_id: 1,
      is_officer: 1
    },
    {
      student_id: "2025-0010",
      student_firstname: "Patricia",
      student_lastname: "Gomez",
      department_id: 1,
      course_id: 101,
      status_id: 4,
      is_officer: 0
    },
    {
      student_id: "2025-0011",
      student_firstname: "Mika",
      student_lastname: "Tan",
      department_id: 2,
      course_id: 201,
      status_id: 2,
      is_officer: 0
    },
    {
      student_id: "2025-0012",
      student_firstname: "Erik",
      student_lastname: "Castillo",
      department_id: 4,
      course_id: 402,
      status_id: 1,
      is_officer: 0
    }
  ];

  const departmentData = [
    { department_id: 1, department_abbr: "CCS", department_name: "College of Computer Studies" },
    { department_id: 2, department_abbr: "CBA", department_name: "College of Business Administration" },
    { department_id: 3, department_abbr: "COE", department_name: "College of Education" },
    { department_id: 4, department_abbr: "COEGR", department_name: "College of Engineering" }
  ];

  const courseData = {
    1: [
      { course_id: 101, course_name: "BSIT" },
      { course_id: 102, course_name: "BSCS" }
    ],
    2: [
      { course_id: 201, course_name: "BSBA" },
      { course_id: 202, course_name: "BSA" }
    ],
    3: [
      { course_id: 301, course_name: "BSED" },
      { course_id: 302, course_name: "BEED" }
    ],
    4: [
      { course_id: 401, course_name: "BSCE" },
      { course_id: 402, course_name: "BSEE" }
    ]
  };

  const yearData = [
    { year_id: 1, year_name: "2024-2025", is_active: false },
    { year_id: 2, year_name: "2025-2026", is_active: true },
    { year_id: 3, year_name: "2026-2027", is_active: false }
  ];

  const semesterData = {
    1: [
      { semester_id: 11, semester_name: "1st Semester", is_active: false },
      { semester_id: 12, semester_name: "2nd Semester", is_active: false }
    ],
    2: [
      { semester_id: 21, semester_name: "1st Semester", is_active: false },
      { semester_id: 22, semester_name: "2nd Semester", is_active: true },
      { semester_id: 23, semester_name: "Summer", is_active: false }
    ],
    3: [
      { semester_id: 31, semester_name: "1st Semester", is_active: false },
      { semester_id: 32, semester_name: "2nd Semester", is_active: false }
    ]
  };

  const statusData = [
    { status_id: 1, status_name: "UNPAID" },
    { status_id: 2, status_name: "PAID" },
    { status_id: 3, status_name: "REFUND" },
    { status_id: 4, status_name: "PENDING" }
  ];

  let feesDb = [
    { fee_id: 1, fee_name: "SSG Fee", fee_amount: 120, role: "0", semester_id: 22 },
    { fee_id: 2, fee_name: "Membership Fee", fee_amount: 80, role: "0", semester_id: 22 },
    { fee_id: 3, fee_name: "Event Contribution", fee_amount: 150, role: "0", semester_id: 22 },
    { fee_id: 4, fee_name: "Officer Fee", fee_amount: 200, role: "1", semester_id: 22 },
    { fee_id: 5, fee_name: "Leadership Fee", fee_amount: 100, role: "1", semester_id: 22 }
  ];

  let receiptStore = {
    "2025-0001": [
      {
        control_number: "TXN-DEMO-001",
        payment_date: "2026-03-13T09:15:00",
        total_amount: 200,
        issued_by: 1,
        issued_by_name: "CRIZLE PANTALEON",
        items: [
          { fee_id: 1, fee_name: "SSG Fee", amount_paid: 120 },
          { fee_id: 2, fee_name: "Membership Fee", amount_paid: 80 }
        ]
      }
    ],
    "2025-0002": [],
    "2025-0003": [],
    "2025-0004": [
      {
        control_number: "TXN-DEMO-002",
        payment_date: "2026-03-12T11:20:00",
        total_amount: 300,
        issued_by: 1,
        issued_by_name: "CRIZLE PANTALEON",
        items: [
          { fee_id: 4, fee_name: "Officer Fee", amount_paid: 200 },
          { fee_id: 5, fee_name: "Leadership Fee", amount_paid: 100 }
        ]
      }
    ]
  };

  // ----------------- GLOBAL VARIABLES -----------------
  let departmentMap = {};
  let statusMap = {};
  window.CURRENT_YEAR_SEMESTER_ID = 22;
  window.CURRENT_USER_ID = 1;

  let activeStudent = null;

  let currentPage = 1;
  let pageSize = 7;
  let filteredStudentDb = [];

  const paymentCacheByStudent = {};

  let receiptLocked = false;

  let lastReceipt = {
    controlNumber: null,
    dateISO: null,
    issuedBy: null,
    studentName: null,
    items: []
  };

  let receiptMode = "PAY";
  let editStatusStudentId = null;

  // ----------------- FALLBACK UTILITIES -----------------
  function __toggleSidebarDesktop() {
    const sb = document.getElementById("sidebar");
    if (!sb) return;
    sb.classList.toggle("sidebar-collapsed");
    sb.classList.toggle("sidebar-expanded");
  }

  function money(n) {
    const v = Number(n || 0);
    return v.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function getStudentRoleString(student) {
    return student?.is_officer ? "1" : "0";
  }

  function lockTotal(amount = 0) {
    const totalDisplay = document.getElementById("total-display");
    if (totalDisplay) totalDisplay.innerText = "₱" + money(amount);
  }

  function unlockTotal() {
    calculateTotalFees();
  }

  function calculateTotalFees() {
    const selected = [...document.querySelectorAll("#fees-container .fee-checkbox:checked")].filter(cb => !cb.disabled);
    const total = selected.reduce((sum, cb) => sum + Number(cb.getAttribute("data-price") || 0), 0);
    const totalDisplay = document.getElementById("total-display");
    if (totalDisplay) totalDisplay.innerText = "₱" + money(total);
    return total;
  }

  // ----------------- UI ALERT / CONFIRM -----------------
  function hasModalAlert() {
    return typeof window.openAlert === "function";
  }

  function hasModalConfirm() {
    return typeof window.openConfirm === "function";
  }

  function uiAlert(message, type = "info", title = "Notice", subtitle = "") {
    if (hasModalAlert()) {
      window.openAlert({ type, title, subtitle, message: String(message ?? "") });
    } else {
      alert(String(message ?? ""));
    }
  }

  function uiConfirm({
    title = "Confirm",
    subtitle = "Please confirm your action.",
    message = "Are you sure you want to continue?",
    okText = "Yes, Continue",
    okClass = "bg-slate-900 hover:bg-slate-800",
    cancelText = "Cancel"
  } = {}) {
    if (hasModalConfirm()) {
      try {
        const maybePromise = window.openConfirm({
          title,
          subtitle,
          message,
          okText,
          okClass,
          cancelText
        });

        if (maybePromise && typeof maybePromise.then === "function") {
          return maybePromise;
        }
      } catch (e) {
        console.warn("openConfirm fallback:", e);
      }

      return new Promise((resolve) => {
        window.openConfirm({
          title,
          subtitle,
          message,
          okText,
          okClass,
          cancelText,
          onConfirm: () => resolve(true)
        });

        const originalClose = window.closeConfirm;
        if (typeof originalClose === "function") {
          window.closeConfirm = function () {
            try {
              originalClose();
            } finally {
              resolve(false);
              window.closeConfirm = originalClose;
            }
          };
        }
      });
    }

    return Promise.resolve(confirm(message));
  }

  // ----------------- RENDER HELPERS -----------------
  function getDepartmentLabel(departmentId) {
    const dept = departmentData.find(d => String(d.department_id) === String(departmentId));
    return dept ? dept.department_abbr : "N/A";
  }

  function getCourseLabel(courseId) {
    for (const key in courseData) {
      const found = courseData[key].find(c => String(c.course_id) === String(courseId));
      if (found) return found.course_name;
    }
    return "N/A";
  }

  function getStatusBadge(statusId) {
    const statusName = statusMap[statusId] || "UNKNOWN";

    let cls = "bg-slate-100 text-slate-700";
    if (Number(statusId) === 1) cls = "bg-red-100 text-red-700";
    if (Number(statusId) === 2) cls = "bg-green-100 text-green-700";
    if (Number(statusId) === 3) cls = "bg-amber-100 text-amber-700";
    if (Number(statusId) === 4) cls = "bg-blue-100 text-blue-700";

    return `<span class="px-3 py-1 rounded-full text-[10px] font-black uppercase ${cls}">${statusName}</span>`;
  }

  function renderStudentsTable(students, statusMapArg, departmentMapArg, tbodyId) {
    const tbody = document.getElementById(tbodyId);
    if (!tbody) return;

    if (!students.length) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" class="px-6 py-10 text-center text-slate-400 font-semibold">
            No student records found.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = students.map((s) => {
      const fullName = `${s.student_firstname} ${s.student_lastname}`;
      const dept = getDepartmentLabel(s.department_id);

      return `
        <tr class="hover:bg-slate-50 transition">
          <td class="px-6 py-4 font-mono font-bold text-slate-700">${s.student_id}</td>
          <td class="px-6 py-4">
            <div class="font-black text-slate-900">${fullName}</div>
            <div class="text-xs text-slate-400 font-semibold">${getCourseLabel(s.course_id)}</div>
          </td>
          <td class="px-6 py-4 text-sm font-bold text-slate-700">${dept}</td>
          <td class="px-6 py-4 text-center">
            <label class="inline-flex items-center justify-center cursor-pointer">
              <input
                type="checkbox"
                class="sr-only peer"
                ${s.is_officer ? "checked" : ""}
                onchange="toggleOfficer('${s.student_id}', this.checked)"
              >
              <div class="w-12 h-6 bg-slate-200 rounded-full relative peer peer-checked:bg-blue-600 transition">
                <div class="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition peer-checked:translate-x-6"></div>
              </div>
            </label>
          </td>
          <td class="px-6 py-4">
            ${getStatusBadge(s.status_id)}
          </td>
          <td class="px-6 py-4">
            <div class="flex flex-wrap gap-2 justify-center">
              <button onclick="openPayment('${s.student_id}')" class="px-3 py-2 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase hover:bg-blue-700 transition">
                Pay
              </button>
              <button onclick="openEditStudentStatus('${s.student_id}')" class="px-3 py-2 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase hover:bg-slate-700 transition">
                Edit
              </button>
              <button onclick="removeStudent('${s.student_id}')" class="px-3 py-2 bg-red-600 text-white rounded-xl text-[10px] font-black uppercase hover:bg-red-700 transition">
                Delete
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join("");
  }

  function renderDepartments(map, selectId) {
    const select = document.getElementById(selectId);
    if (!select) return;

    if (selectId === "filter-college") {
      select.innerHTML = `<option value="All">All Colleges</option>`;
      departmentData.forEach((d) => {
        const opt = document.createElement("option");
        opt.value = d.department_id;
        opt.textContent = `${d.department_abbr} - ${d.department_name}`;
        select.appendChild(opt);
      });
    }
  }

  // ----------------- RECEIPT MODE HELPERS -----------------
  function setReceiptMode(mode) {
    receiptMode = mode === "REPRINT" ? "REPRINT" : "PAY";

    const payBtn = document.getElementById("btn-pay-now");
    const feesContainer = document.getElementById("fees-container");

    if (payBtn) {
      if (receiptMode === "REPRINT") payBtn.classList.add("hidden");
      else payBtn.classList.remove("hidden");
    }

    if (feesContainer) {
      if (receiptMode === "REPRINT") feesContainer.classList.add("pointer-events-none", "opacity-70");
      else feesContainer.classList.remove("pointer-events-none", "opacity-70");
    }
  }

  function resetReprintUI() {
    const sel = document.getElementById("reprint-select");
    if (sel) sel.value = "";
    setReceiptMode("PAY");
  }

  function setupReprintControls() {
    const sel = document.getElementById("reprint-select");
    if (sel && !sel.dataset.bound) {
      sel.addEventListener("change", () => {
        if (sel.value) {
          setReceiptMode("REPRINT");
        } else {
          receiptLocked = false;
          unlockTotal();
          setReceiptMode("PAY");
        }
      });
      sel.dataset.bound = "1";
    }
  }

  // ----------------- TERM / SEMESTER -----------------
  async function loadActiveTerm() {
    const activeYear = yearData.find(y => y.is_active) || yearData[0];
    const activeSem = (semesterData[activeYear.year_id] || []).find(s => s.is_active) || (semesterData[activeYear.year_id] || [])[0];

    window.CURRENT_YEAR_SEMESTER_ID = activeSem ? activeSem.semester_id : null;

    const el = document.getElementById("active-term");
    if (el && activeYear && activeSem) {
      el.textContent = `${activeSem.semester_name} ${activeYear.year_name}`;
    }
  }

  async function populateYearDropdown(selectedYearId = null) {
    const select = document.getElementById("select-year");
    if (!select) return;

    select.innerHTML = "";

    yearData.forEach((y) => {
      const option = document.createElement("option");
      option.value = y.year_id;
      option.textContent = y.year_name;
      if (selectedYearId ? String(y.year_id) === String(selectedYearId) : y.is_active) option.selected = true;
      select.appendChild(option);
    });
  }

  async function populateSemesterDropdown(yearId = null, selectedSemesterId = null) {
    const select = document.getElementById("select-sem");
    if (!select) return;

    const sems = semesterData[yearId] || [];
    select.innerHTML = "";

    if (!sems.length) {
      select.innerHTML = `<option value="">No semesters found</option>`;
      return;
    }

    sems.forEach((s) => {
      const opt = document.createElement("option");
      opt.value = s.semester_id;
      opt.textContent = s.semester_name;
      if (selectedSemesterId ? String(s.semester_id) === String(selectedSemesterId) : s.is_active) opt.selected = true;
      select.appendChild(opt);
    });
  }

  window.requestUpdateTerm = async function requestUpdateTerm() {
    const yearInput = document.getElementById("input-ay")?.value.trim();
    const semInput = document.getElementById("input-sem-manual")?.value.trim();

    const yearSelect = document.getElementById("select-year");
    const semSelect = document.getElementById("select-sem");

    const yearName = yearInput || yearSelect?.selectedOptions?.[0]?.textContent?.trim();
    const semName = semInput || semSelect?.selectedOptions?.[0]?.textContent?.trim();

    if (!yearName || !semName) {
      uiAlert("Please select or enter both Academic Year and Semester.", "warning", "Missing Fields");
      return;
    }

    const ok = await uiConfirm({
      title: "Update Term",
      subtitle: "This will change the active academic year and semester.",
      message: `Are you sure you want to update the term to:\n${yearName} — ${semName}?`,
      okText: "Yes, Update",
      okClass: "bg-blue-600 hover:bg-blue-800",
      cancelText: "Cancel"
    });

    if (!ok) return;

    yearData.forEach(y => y.is_active = false);

    let matchedYear = yearData.find(y => y.year_name === yearName);
    if (!matchedYear) {
      const newYearId = Math.max(...yearData.map(y => y.year_id)) + 1;
      matchedYear = { year_id: newYearId, year_name: yearName, is_active: true };
      yearData.push(matchedYear);
      semesterData[newYearId] = [
        { semester_id: newYearId * 10 + 1, semester_name: semName, is_active: true }
      ];
    } else {
      matchedYear.is_active = true;
    }

    if (!semesterData[matchedYear.year_id]) semesterData[matchedYear.year_id] = [];
    semesterData[matchedYear.year_id].forEach(s => s.is_active = false);

    let matchedSem = semesterData[matchedYear.year_id].find(s => s.semester_name === semName);
    if (!matchedSem) {
      const newSemId = matchedYear.year_id * 10 + semesterData[matchedYear.year_id].length + 1;
      matchedSem = { semester_id: newSemId, semester_name: semName, is_active: true };
      semesterData[matchedYear.year_id].push(matchedSem);
    } else {
      matchedSem.is_active = true;
    }

    uiAlert("Term updated successfully!", "success", "Updated");

    const ay = document.getElementById("input-ay");
    const sm = document.getElementById("input-sem-manual");
    if (ay) ay.value = "";
    if (sm) sm.value = "";

    await loadActiveTerm();
    await populateYearDropdown(matchedYear.year_id);
    await populateSemesterDropdown(matchedYear.year_id, matchedSem.semester_id);
    await loadStudents();

    toggleModal("modal-semester");
  };

  // ----------------- STATIC LOADERS -----------------
  async function loadDepartments() {
    departmentMap = {};
    departmentData.forEach((d) => {
      departmentMap[d.department_id] = d.department_abbr;
    });

    renderDepartments(departmentMap, "filter-college");

    const deptSelect = document.getElementById("select-department");
    if (deptSelect) {
      deptSelect.innerHTML = `<option value="">Select College</option>`;
      departmentData.forEach((d) => {
        deptSelect.innerHTML += `<option value="${d.department_id}">${d.department_abbr} - ${d.department_name}</option>`;
      });
      deptSelect.onchange = (e) => loadCourses(e.target.value);
    }
  }

  async function loadStatuses() {
    statusMap = {};
    const select = document.getElementById("filter-status");
    if (!select) return;

    select.innerHTML = `<option value="All">All Status</option>`;
    statusData.forEach((s) => {
      statusMap[s.status_id] = s.status_name;
      const opt = document.createElement("option");
      opt.value = s.status_id;
      opt.textContent = s.status_name;
      select.appendChild(opt);
    });

    if (typeof window.syncFilterDropdownUI === "function") {
      window.syncFilterDropdownUI();
    }
  }

  async function loadStudents() {
    if (!window.CURRENT_YEAR_SEMESTER_ID) return;

    if (typeof window.filterStudents === "function") {
      window.filterStudents();
    } else {
      filteredStudentDb = [...studentDb];
      currentPage = 1;
      renderStudentsPage();
    }
  }

  async function loadCourses(departmentId) {
    const select = document.getElementById("select-course");
    if (!select) return;

    if (!departmentId) {
      select.innerHTML = "<option value=''>Select Course</option>";
      return;
    }

    const courses = courseData[departmentId] || [];
    if (!courses.length) {
      select.innerHTML = "<option value=''>No courses available</option>";
      return;
    }

    select.innerHTML = courses.map((c) => `<option value="${c.course_id}">${c.course_name}</option>`).join("");
  }

  async function loadFees() {
    // already hardcoded
  }

  // ----------------- MODALS -----------------
  function toggleModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;

    modal.classList.toggle("hidden");

    if (!modal.classList.contains("hidden")) {
      if (modalId === "modal-semester") {
        const activeYear = yearData.find(y => y.is_active) || yearData[0];
        const activeSem = (semesterData[activeYear.year_id] || []).find(s => s.is_active) || (semesterData[activeYear.year_id] || [])[0];

        populateYearDropdown(activeYear?.year_id);
        populateSemesterDropdown(activeYear?.year_id, activeSem?.semester_id);

        const yearSel = document.getElementById("select-year");
        if (yearSel && !yearSel.dataset.bound) {
          yearSel.addEventListener("change", async () => {
            await populateSemesterDropdown(yearSel.value, null);
          });
          yearSel.dataset.bound = "1";
        }
      }
    }

    if (window.lucide) lucide.createIcons();
  }

  // ----------------- ADD STUDENT -----------------
  async function handleManualAdd(e) {
    e.preventDefault();
    const form = e.target;

    const payload = {
      student_id: form.sid.value.trim(),
      student_firstname: form.fname.value.trim(),
      student_lastname: form.lname.value.trim(),
      department_id: parseInt(form.department_id.value),
      course_id: parseInt(form.course_id.value),
      status_id: 1,
      year_semester_id: Number(window.CURRENT_YEAR_SEMESTER_ID),
      is_officer: 0
    };

    if (!payload.student_id || !payload.student_firstname || !payload.student_lastname || !payload.department_id || !payload.course_id) {
      uiAlert("Please fill in all required fields.", "warning", "Missing Fields");
      return;
    }

    const exists = studentDb.some(s => String(s.student_id).toLowerCase() === String(payload.student_id).toLowerCase());
    if (exists) {
      uiAlert(`Duplicate: ${payload.student_id} already exists.`, "error", "Duplicate Student");
      return;
    }

    studentDb.unshift(payload);

    uiAlert("Student added successfully", "success", "Student Added");

    form.reset();
    toggleModal("modal-add-student");
    await loadStudents();
  }

  // ----------------- TOGGLE OFFICER -----------------
  async function toggleOfficer(studentId, isChecked) {
    const student = studentDb.find(s => String(s.student_id) === String(studentId));
    if (!student) {
      uiAlert("Student not found.", "error", "Update Failed");
      return;
    }

    student.is_officer = isChecked ? 1 : 0;
    await loadStudents();
  }

  // ----------------- PAGINATION -----------------
  function getTotalPages() {
    return Math.max(1, Math.ceil((filteredStudentDb.length || 0) / pageSize));
  }

  function renderPaginationUI() {
    const info = document.getElementById("pagination-info");
    const btnPrev = document.getElementById("btn-prev");
    const btnNext = document.getElementById("btn-next");
    const pageButtons = document.getElementById("page-buttons");

    const total = filteredStudentDb.length || 0;
    const totalPages = getTotalPages();

    currentPage = Math.min(Math.max(1, currentPage), totalPages);

    const startIndex = total === 0 ? 0 : (currentPage - 1) * pageSize + 1;
    const endIndex = Math.min(currentPage * pageSize, total);

    if (info) info.textContent = `Showing ${startIndex}–${endIndex} of ${total}`;

    if (btnPrev) btnPrev.disabled = currentPage === 1;
    if (btnNext) btnNext.disabled = currentPage === totalPages;

    if (pageButtons) {
      const pages = [];
      const push = (p) => pages.push(p);

      if (totalPages <= 7) {
        for (let i = 1; i <= totalPages; i++) push(i);
      } else {
        push(1);
        if (currentPage > 3) push("...");
        const start = Math.max(2, currentPage - 1);
        const end = Math.min(totalPages - 1, currentPage + 1);
        for (let i = start; i <= end; i++) push(i);
        if (currentPage < totalPages - 2) push("...");
        push(totalPages);
      }

      pageButtons.innerHTML = pages
        .map((p) => {
          if (p === "...") return `<span class="px-2 text-slate-400 text-xs font-black">…</span>`;
          const active = p === currentPage;
          return `
            <button type="button" data-page="${p}"
              class="px-3 py-2 rounded-xl text-xs font-black border
              ${active ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"}">
              ${p}
            </button>
          `;
        })
        .join("");

      pageButtons.querySelectorAll("button[data-page]").forEach((btn) => {
        btn.addEventListener("click", () => {
          currentPage = Number(btn.dataset.page);
          renderStudentsPage();
        });
      });
    }
  }

  function renderStudentsPage() {
    const totalPages = getTotalPages();
    currentPage = Math.min(Math.max(1, currentPage), totalPages);

    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;

    const pageSlice = (filteredStudentDb || []).slice(start, end);

    renderStudentsTable(pageSlice, statusMap, departmentMap, "student-table-body");
    if (window.lucide) lucide.createIcons();
    renderPaginationUI();
  }

  // ----------------- FILTER STUDENTS -----------------
  window.filterStudents = function filterStudents() {
    const searchRaw = (document.getElementById("search-id")?.value || "").toLowerCase().trim();
    const search = searchRaw.replace(/\s+/g, " ");

    const status = document.getElementById("filter-status")?.value || "All";
    const department = document.getElementById("filter-college")?.value || "All";

    filteredStudentDb = (studentDb || []).filter((s) => {
      const studentIdStr = String(s.student_id ?? "").toLowerCase();
      const first = String(s.student_firstname ?? "").toLowerCase().trim();
      const last = String(s.student_lastname ?? "").toLowerCase().trim();

      const full = `${first} ${last}`.replace(/\s+/g, " ").trim();
      const fullRev = `${last} ${first}`.replace(/\s+/g, " ").trim();

      const matchesSearch =
        !search ||
        studentIdStr.includes(search) ||
        first.includes(search) ||
        last.includes(search) ||
        full.includes(search) ||
        fullRev.includes(search);

      const matchesStatus = status === "All" || String(s.status_id) === String(status);
      const matchesDept = department === "All" || String(s.department_id) === String(department);

      return matchesSearch && matchesStatus && matchesDept;
    });

    currentPage = 1;
    renderStudentsPage();
  };

  // ----------------- RECEIPTS / PAYMENTS -----------------
  function generateControlNumber() {
    return "TXN-" + Math.random().toString(36).substr(2, 9).toUpperCase();
  }

  function getVisibleFeeCheckboxes() {
    const all = [...document.querySelectorAll("#fees-container .fee-checkbox")];
    return all.filter((cb) => cb.offsetParent !== null);
  }

  async function fetchStudentPayments(student_id) {
    const receipts = receiptStore[student_id] || [];
    return receipts.flatMap(r =>
      (r.items || []).map(item => ({
        fee_id: item.fee_id,
        amount_paid: item.amount_paid,
        control_number: r.control_number,
        payment_date: r.payment_date
      }))
    );
  }

  async function fetchStudentTransactions(student_id) {
    return receiptStore[student_id] || [];
  }

  async function fetchReceiptByControlNumber(controlNumber) {
    for (const sid in receiptStore) {
      const found = (receiptStore[sid] || []).find(r => r.control_number === controlNumber);
      if (found) return found;
    }
    throw new Error("Receipt not found.");
  }

  function renderReceiptWithAlreadyPaid({
    availableFees,
    paidFeeIdsBefore,
    currentTxnFeeIds = [],
    controlNumber = null,
    paymentDate = null
  }) {
    const recFeesList = document.getElementById("rec-fees-list");
    const recTotal = document.getElementById("rec-total");
    const recTid = document.getElementById("rec-tid");
    const recDate = document.getElementById("rec-date");

    if (!recFeesList || !recTotal || !recTid || !recDate) return;

    if (controlNumber) recTid.innerText = controlNumber;
    if (paymentDate) {
      recDate.innerText = new Date(paymentDate).toLocaleString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
    }

    const currentSet = new Set(currentTxnFeeIds.map(Number).filter((n) => Number.isFinite(n)));
    const paidBeforeSet = new Set([...paidFeeIdsBefore].map(Number));

    let total = 0;
    const lines = [];

    for (const fee of availableFees) {
      const feeId = Number(fee.fee_id);
      const feeName = fee.fee_name;
      const price = Number(fee.fee_amount || 0);

      if (paidBeforeSet.has(feeId) && !currentSet.has(feeId)) {
        lines.push(`
          <div class="flex justify-between items-center">
            <span class="font-bold">${feeName}</span>
            <span class="text-[10px] font-black text-emerald-600 uppercase">Already Paid</span>
          </div>
        `);
        continue;
      }

      if (currentSet.has(feeId)) {
        total += price;
        lines.push(`
          <div class="flex justify-between">
            <span class="font-bold">${feeName}</span>
            <span class="font-mono font-bold">₱${money(price)}</span>
          </div>
        `);
      }
    }

    if (lines.length === 0) {
      recFeesList.innerHTML = `<p class="text-slate-400 italic">No fees selected</p>`;
      recTotal.innerText = "₱0.00";
      if (!controlNumber) recTid.innerText = "---";
      if (!paymentDate) recDate.innerText = "---";
      return;
    }

    recFeesList.innerHTML = lines.join("");
    recTotal.innerText = "₱" + money(total);
  }

  function renderReceiptFromLastReceipt({ paidFeeIdsBefore, availableFees }) {
    const recFeesList = document.getElementById("rec-fees-list");
    const recTotal = document.getElementById("rec-total");
    const recTid = document.getElementById("rec-tid");
    const recDate = document.getElementById("rec-date");
    const issuerEl = document.getElementById("rec-issuer-name");
    const studentEl = document.getElementById("rec-student");

    if (!recFeesList || !recTotal || !recTid || !recDate) return;

    recTid.innerText = lastReceipt.controlNumber || "---";
    recDate.innerText = lastReceipt.dateISO
      ? new Date(lastReceipt.dateISO).toLocaleString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit"
        })
      : "---";

    if (issuerEl) issuerEl.innerText = lastReceipt.issuedBy || issuerEl.innerText || "Cashier";
    if (studentEl) studentEl.innerText = lastReceipt.studentName || studentEl.innerText || "";

    const paidBeforeSet = new Set([...paidFeeIdsBefore].map(Number));
    const feeMap = new Map((availableFees || []).map((f) => [Number(f.fee_id), f]));

    const lines = [];
    let total = 0;

    if (Array.isArray(availableFees) && availableFees.length) {
      for (const fee of availableFees) {
        const feeId = Number(fee.fee_id);
        const wasInLastReceipt = (lastReceipt.items || []).some((x) => Number(x.fee_id) === feeId);

        if (paidBeforeSet.has(feeId) && !wasInLastReceipt) {
          lines.push(`
            <div class="flex justify-between items-center">
              <span class="font-bold">${fee.fee_name}</span>
              <span class="text-[10px] font-black text-emerald-600 uppercase">Already Paid</span>
            </div>
          `);
        }
      }
    }

    for (const it of lastReceipt.items || []) {
      const feeId = Number(it.fee_id);
      const amt = Number(it.amount_paid || 0);
      total += amt;

      const displayName = it.fee_name || feeMap.get(feeId)?.fee_name || `Fee #${feeId}`;

      lines.push(`
        <div class="flex justify-between">
          <span class="font-bold">${displayName}</span>
          <span class="font-mono font-bold">₱${money(amt)}</span>
        </div>
      `);
    }

    recFeesList.innerHTML = lines.length ? lines.join("") : `<p class="text-slate-400 italic">No fees selected</p>`;
    recTotal.innerText = "₱" + money(total);
  }

  function renderReceiptFromDbReceipt(receipt) {
    const tidEl = document.getElementById("rec-tid");
    const dateEl = document.getElementById("rec-date");
    const issuerEl = document.getElementById("rec-issuer-name");
    const listEl = document.getElementById("rec-fees-list");
    const totalEl = document.getElementById("rec-total");

    if (!tidEl || !dateEl || !issuerEl || !listEl || !totalEl) return;

    tidEl.innerText = receipt.control_number || "---";
    dateEl.innerText = receipt.payment_date
      ? new Date(receipt.payment_date).toLocaleString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit"
        })
      : "---";
    issuerEl.innerText = receipt.issued_by_name || receipt.issued_by || "Cashier";

    listEl.innerHTML = (receipt.items || [])
      .map((it) => {
        const amt = Number(it.amount_paid || 0);
        return `
          <div class="flex justify-between">
            <span class="font-bold">${it.fee_name || `Fee #${it.fee_id}`}</span>
            <span class="font-mono font-bold">₱${money(amt)}</span>
          </div>
        `;
      })
      .join("");

    const total = Number(receipt.total_amount || 0);
    totalEl.innerText = "₱" + money(total);
  }

  async function refreshReprintSelect() {
    if (!activeStudent) return;

    const reprintSelect = document.getElementById("reprint-select");
    if (!reprintSelect) return;

    const txns = await fetchStudentTransactions(activeStudent.student_id);

    if (!txns.length) {
      reprintSelect.innerHTML = `<option value="">No previous receipts</option>`;
      return;
    }

    reprintSelect.innerHTML =
      `<option value="">Select a receipt...</option>` +
      txns
        .map((t) => {
          const dt = t.payment_date ? new Date(t.payment_date) : null;
          const label = `${t.control_number} — ${dt ? dt.toLocaleString() : ""} — ₱${money(t.total_amount)}`;
          return `<option value="${t.control_number}">${label}</option>`;
        })
        .join("");
  }

  async function handleReprintReceipt() {
    if (!activeStudent) return uiAlert("No student selected.", "warning", "Reprint");

    const sel = document.getElementById("reprint-select");
    const cn = sel?.value;
    if (!cn) return uiAlert("Please select a receipt to reprint.", "warning", "Reprint");

    try {
      setReceiptMode("REPRINT");
      lockTotal();
      receiptLocked = true;

      const receipt = await fetchReceiptByControlNumber(cn);
      renderReceiptFromDbReceipt(receipt);
    } catch (err) {
      console.error(err);
      uiAlert(err.message || "Failed to reprint receipt.", "error", "Reprint Failed");
    }
  }

  // ----------------- OPEN PAYMENT -----------------
  async function openPayment(studentId) {
    unlockTotal();

    activeStudent = studentDb.find((s) => s.student_id === studentId);
    if (!activeStudent) return;

    setupPayButton();
    setupReprintControls();

    receiptLocked = false;
    lastReceipt = { controlNumber: null, dateISO: null, issuedBy: null, studentName: null, items: [] };

    resetReprintUI();

    const studentName = `${activeStudent.student_firstname} ${activeStudent.student_lastname}`;
    const payName = document.getElementById("pay-student-name");
    const recStudent = document.getElementById("rec-student");
    const recIssuer = document.getElementById("rec-issuer-name");

    if (payName) payName.innerText = `${studentName} (${activeStudent.student_id})`;
    if (recStudent) recStudent.innerText = studentName;

    const issuerName = document.getElementById("user-role")?.innerText || "Cashier";
    if (recIssuer) recIssuer.innerText = issuerName;

    const studentRole = getStudentRoleString(activeStudent);
    const termId = Number(window.CURRENT_YEAR_SEMESTER_ID);

    const availableFees = (feesDb || [])
      .filter((fee) => Number(fee.semester_id) === termId)
      .filter((fee) => String(fee.role) === String(studentRole));

    const payments = await fetchStudentPayments(activeStudent.student_id);
    const paidFeeIds = new Set(payments.map((p) => Number(p.fee_id)).filter((n) => Number.isFinite(n)));
    paymentCacheByStudent[activeStudent.student_id] = { payments, paidFeeIds };

    await refreshReprintSelect();

    const feesContainer = document.getElementById("fees-container");
    if (!feesContainer) return;

    feesContainer.innerHTML = "";

    const getPaidFeeIdsNow = () => paymentCacheByStudent[activeStudent.student_id]?.paidFeeIds || paidFeeIds;

    const startNewSelectionSessionIfNeeded = () => {
      if (!receiptLocked) return;

      receiptLocked = false;
      unlockTotal();

      lastReceipt = { controlNumber: null, dateISO: null, issuedBy: null, studentName: null, items: [] };

      const recTid = document.getElementById("rec-tid");
      const recDate = document.getElementById("rec-date");
      if (recTid) recTid.innerText = "---";
      if (recDate) recDate.innerText = "---";
    };

    if (availableFees.length === 0) {
      feesContainer.innerHTML = `<p class="text-slate-400 italic text-xs">No applicable fees for this student (this semester)</p>`;
    } else {
      availableFees.forEach((fee) => {
        const priceFormatted = money(fee.fee_amount);
        const isPaid = getPaidFeeIdsNow().has(Number(fee.fee_id));

        const label = document.createElement("label");
        label.className =
          "flex items-center justify-between p-3 bg-white rounded-lg border border-slate-100 cursor-pointer hover:border-blue-300";

        label.innerHTML = `
          <div class="flex items-center gap-3">
            <input
              type="checkbox"
              class="fee-checkbox w-5 h-5 rounded text-blue-600"
              data-fee-id="${fee.fee_id}"
              data-fee="${fee.fee_name}"
              data-price="${fee.fee_amount}"
            >
            <span class="font-bold text-sm">${fee.fee_name}</span>
          </div>
          <span class="font-mono text-xs font-bold">₱${priceFormatted}</span>
        `;

        const cb = label.querySelector("input.fee-checkbox");

        if (isPaid) {
          cb.checked = false;
          cb.disabled = true;
          label.classList.add("opacity-60", "cursor-not-allowed");
          label.classList.remove("cursor-pointer", "hover:border-blue-300");
        } else {
          cb.addEventListener("change", () => {
            startNewSelectionSessionIfNeeded();

            calculateTotalFees();

            const selectedIds = [...document.querySelectorAll("#fees-container .fee-checkbox:checked")]
              .filter((x) => !x.disabled)
              .map((x) => Number(x.getAttribute("data-fee-id")))
              .filter((n) => Number.isFinite(n));

            const paidNow = getPaidFeeIdsNow();

            renderReceiptWithAlreadyPaid({
              availableFees,
              paidFeeIdsBefore: paidNow,
              currentTxnFeeIds: selectedIds,
              controlNumber: null,
              paymentDate: null
            });
          });
        }

        feesContainer.appendChild(label);
      });
    }

    calculateTotalFees();

    renderReceiptWithAlreadyPaid({
      availableFees,
      paidFeeIdsBefore: getPaidFeeIdsNow(),
      currentTxnFeeIds: [],
      controlNumber: null,
      paymentDate: null
    });

    const recTid = document.getElementById("rec-tid");
    const recDate = document.getElementById("rec-date");
    if (recTid) recTid.innerText = "---";
    if (recDate) recDate.innerText = "---";

    document.getElementById("payment-modal")?.classList.remove("hidden");
    if (window.lucide) lucide.createIcons();
  }

  function closePayment() {
    unlockTotal();
    document.getElementById("payment-modal")?.classList.add("hidden");
    activeStudent = null;
  }

  function setupPayButton() {
    const payBtn = document.getElementById("btn-pay-now");
    if (!payBtn) return;
    if (payBtn.dataset.bound === "1") return;

    payBtn.addEventListener("click", handlePayNow);
    payBtn.dataset.bound = "1";
  }

  // ----------------- PAY NOW -----------------
  async function handlePayNow() {
    const payBtn = document.getElementById("btn-pay-now");
    if (payBtn?.disabled) return;

    if (!activeStudent) {
      uiAlert("No active student selected.", "warning", "Payment");
      return;
    }

    if (receiptMode === "REPRINT") {
      uiAlert(
        "Currently viewing a previous receipt. Clear the reprint selection to continue paying.",
        "warning",
        "Payment"
      );
      return;
    }

    const termId = Number(window.CURRENT_YEAR_SEMESTER_ID);
    if (!Number.isFinite(termId) || termId <= 0) {
      uiAlert("No active term found.", "warning", "Payment");
      return;
    }

    const studentRole = getStudentRoleString(activeStudent);

    const availableFees = (feesDb || [])
      .filter((fee) => Number(fee.semester_id) === termId)
      .filter((fee) => String(fee.role) === String(studentRole));

    const paidFeeIdsBefore = paymentCacheByStudent[activeStudent.student_id]?.paidFeeIds || new Set();

    const checked = [...document.querySelectorAll("#fees-container .fee-checkbox:checked")].filter(
      (cb) => !cb.disabled
    );

    if (checked.length === 0) {
      uiAlert("Please select at least one unpaid fee to pay.", "warning", "Payment");
      return;
    }

    const selectedItems = checked
      .map((cb) => ({
        fee_id: Number(cb.getAttribute("data-fee-id")),
        fee_name: cb.getAttribute("data-fee") || cb.dataset.fee || "Fee",
        amount_paid: Number(cb.getAttribute("data-price"))
      }))
      .filter((x) => Number.isFinite(x.fee_id) && x.fee_id > 0 && Number.isFinite(x.amount_paid));

    const feesToPay = selectedItems.map((x) => ({ fee_id: x.fee_id, amount_paid: x.amount_paid }));
    if (feesToPay.length === 0) {
      uiAlert("Could not read selected fees.", "error", "Payment Failed");
      return;
    }

    const visibleFeeIds = getVisibleFeeCheckboxes()
      .map((cb) => Number(cb.getAttribute("data-fee-id")))
      .filter((n) => Number.isFinite(n) && n > 0);

    const confirmPay = await uiConfirm({
      title: "Confirm Payment",
      subtitle: "Please verify before proceeding.",
      message: "Are you sure this student already paid these selected fees?",
      okText: "Yes, Confirm Payment",
      okClass: "bg-green-600 hover:bg-green-700",
      cancelText: "Cancel"
    });

    if (!confirmPay) return;

    const controlNumber = generateControlNumber();
    const issuedByName = document.getElementById("user-role")?.innerText || "Cashier";
    const studentName = `${activeStudent.student_firstname} ${activeStudent.student_lastname}`;

    payBtn.disabled = true;
    payBtn.classList.add("opacity-60", "cursor-not-allowed");
    payBtn.textContent = "PROCESSING...";

    try {
      const now = new Date();

      const newReceipt = {
        control_number: controlNumber,
        payment_date: now.toISOString(),
        total_amount: selectedItems.reduce((s, i) => s + Number(i.amount_paid || 0), 0),
        issued_by: window.CURRENT_USER_ID || 1,
        issued_by_name: issuedByName,
        items: selectedItems.map(item => ({
          fee_id: item.fee_id,
          fee_name: item.fee_name,
          amount_paid: item.amount_paid
        }))
      };

      if (!receiptStore[activeStudent.student_id]) {
        receiptStore[activeStudent.student_id] = [];
      }
      receiptStore[activeStudent.student_id].unshift(newReceipt);

      // status logic
      const allApplicableFees = availableFees.map(f => Number(f.fee_id));
      const paidAfterCandidate = new Set([
        ...[...paidFeeIdsBefore],
        ...selectedItems.map(i => Number(i.fee_id))
      ]);

      const allPaid = allApplicableFees.length > 0 && allApplicableFees.every(id => paidAfterCandidate.has(id));
      activeStudent.status_id = allPaid ? 2 : 4;

      lastReceipt = {
        controlNumber,
        dateISO: now.toISOString(),
        issuedBy: issuedByName,
        studentName,
        items: selectedItems
      };

      receiptLocked = true;

      renderReceiptFromLastReceipt({ paidFeeIdsBefore, availableFees });

      lockTotal(selectedItems.reduce((s, i) => s + Number(i.amount_paid || 0), 0));

      const payments = await fetchStudentPayments(activeStudent.student_id);
      const paidFeeIdsAfter = new Set(
        payments.map((p) => Number(p.fee_id)).filter((n) => Number.isFinite(n))
      );
      paymentCacheByStudent[activeStudent.student_id] = { payments, paidFeeIds: paidFeeIdsAfter };

      document.querySelectorAll("#fees-container .fee-checkbox").forEach((cb) => {
        const feeId = Number(cb.getAttribute("data-fee-id"));
        if (paidFeeIdsAfter.has(feeId)) {
          cb.checked = false;
          cb.disabled = true;
          cb.closest("label")?.classList.add("opacity-60", "cursor-not-allowed");
          cb.closest("label")?.classList.remove("cursor-pointer", "hover:border-blue-300");
        }
      });

      calculateTotalFees();

      if (typeof window.filterStudents === "function") {
        window.filterStudents();
      } else {
        filteredStudentDb = studentDb;
        const totalPages = getTotalPages();
        currentPage = Math.min(currentPage, totalPages);
        renderStudentsPage();
      }

      await refreshReprintSelect();

      uiAlert("Payment processed successfully.", "success", "Payment Successful");
    } catch (err) {
      console.error(err);
      uiAlert(err.message || "Payment failed.", "error", "Payment Failed");
    } finally {
      payBtn.disabled = false;
      payBtn.classList.remove("opacity-60", "cursor-not-allowed");
      payBtn.textContent = "PAY";
    }
  }

  // ----------------- REMOVE STUDENT -----------------
  async function removeStudent(studentId) {
    const student = (studentDb || []).find((s) => String(s.student_id) === String(studentId));
    const st = student ? Number(student.status_id) : null;

    if (!student || ![1, 3].includes(st)) {
      const label =
        st === 1 ? "UNPAID" :
        st === 2 ? "PAID" :
        st === 3 ? "REFUND" :
        st === 4 ? "PENDING" :
        "UNKNOWN";

      uiAlert(
        `Delete is only allowed for UNPAID or REFUND status. Current status: ${label}.`,
        "warning",
        "Delete Blocked"
      );
      return;
    }

    const fullName = `${student.student_firstname} ${student.student_lastname}`.trim() || "this student";

    const ok = await uiConfirm({
      title: "Delete Student",
      subtitle: "This will perform a soft delete.",
      message: `Remove ${fullName} with ID ${studentId}?`,
      okText: "Yes, Delete",
      okClass: "bg-red-600 hover:bg-red-700"
    });

    if (!ok) return;

    studentDb = (studentDb || []).filter((s) => String(s.student_id) !== String(studentId));

    if (activeStudent && String(activeStudent.student_id) === String(studentId)) {
      closePayment();
    }

    if (typeof window.filterStudents === "function") {
      window.filterStudents();
    } else {
      filteredStudentDb = studentDb;
      currentPage = Math.min(currentPage, getTotalPages());
      renderStudentsPage();
    }

    uiAlert("Student deleted (static demo only).", "success", "Deleted");
  }

  // ----------------- EDIT STATUS -----------------
  window.openEditStudentStatus = function openEditStudentStatus(studentId) {
    const student = (studentDb || []).find((s) => String(s.student_id) === String(studentId));
    if (!student) return uiAlert("Student not found.", "error", "Edit Status");

    editStatusStudentId = studentId;

    const currentStatusId = Number(student.status_id);
    const name = `${student.student_firstname} ${student.student_lastname}`.trim();
    const label = document.getElementById("edit-status-student");
    if (label) label.textContent = `${name} (${studentId})`;

    const sel = document.getElementById("edit-status-select");
    if (!sel) return uiAlert("Status dropdown not found.", "error", "Edit Status");

    sel.innerHTML = "";

    let allowed = [];

    if (currentStatusId === 1) {
      allowed = [1];
    } else if (currentStatusId === 2 || currentStatusId === 4) {
      allowed = [currentStatusId, 3];
    } else if (currentStatusId === 3) {
      allowed = [3, 1];
    } else {
      allowed = [currentStatusId];
    }

    allowed.forEach((id) => {
      const statusName = statusMap[id] || `Status ${id}`;
      const opt = document.createElement("option");
      opt.value = String(id);
      opt.textContent = statusName;
      if (id === currentStatusId) opt.selected = true;
      sel.appendChild(opt);
    });

    const hint = document.getElementById("edit-status-hint");
    if (hint) {
      if (currentStatusId === 1) {
        hint.textContent = "Unpaid students cannot be changed to Refund.";
        hint.className = "text-xs text-slate-500";
      } else if (currentStatusId === 2 || currentStatusId === 4) {
        hint.textContent = "Only Paid/Pending students can be set to Refund.";
        hint.className = "text-xs text-slate-500";
      } else {
        hint.textContent = "";
      }
    }

    toggleModal("modal-edit-status");
  };

  window.openStatusWarning = function openStatusWarning() {
    const modal = document.getElementById("modal-status-warning");
    if (!modal) {
      return Promise.resolve(confirm("Changing this status will remove the student's payment records for this semester. Continue?"));
    }

    modal.classList.remove("hidden");
    if (window.lucide) lucide.createIcons();

    return new Promise((resolve) => {
      window.closeStatusWarning = function closeStatusWarning(result) {
        modal.classList.add("hidden");
        resolve(!!result);
      };
    });
  };

  window.saveStudentStatus = async function saveStudentStatus() {
    if (!editStatusStudentId) return;

    const student = (studentDb || []).find((s) => String(s.student_id) === String(editStatusStudentId));
    if (!student) {
      editStatusStudentId = null;
      return uiAlert("Student not found.", "error", "Edit Status");
    }

    const currentStatusId = Number(student.status_id);
    const sel = document.getElementById("edit-status-select");
    const newStatusId = Number(sel?.value);

    if (currentStatusId === 1 && newStatusId === 3) {
      return uiAlert("Unpaid students cannot be changed to Refund.", "warning", "Edit Status Blocked");
    }

    const allowed =
      currentStatusId === 1 ? [1] :
      (currentStatusId === 2 || currentStatusId === 4) ? [2, 4, 3] :
      currentStatusId === 3 ? [3, 1] :
      [currentStatusId];

    if (!allowed.includes(newStatusId)) {
      return uiAlert("Invalid status change for this student.", "warning", "Edit Status Blocked");
    }

    const ok = await window.openStatusWarning();
    if (!ok) return;

    try {
      student.status_id = newStatusId;

      // demo behavior: when switching to refund, clear receipts for current semester student display
      if (newStatusId === 3) {
        receiptStore[student.student_id] = [];
      }

      toggleModal("modal-edit-status");
      uiAlert("Status updated.", "success", "Updated");

      await loadStudents();
    } catch (err) {
      console.error(err);
      uiAlert(err.message || "Update failed.", "error", "Edit Status Failed");
    } finally {
      editStatusStudentId = null;
    }
  };

  // ----------------- PRINT -----------------
  function issueAndPrint() {
    const tidEl = document.getElementById("rec-tid");
    const currentTid = (tidEl?.innerText || "---").trim();

    if (!currentTid || currentTid === "---") {
      uiAlert("No saved transaction yet. Please click PAY first before printing.", "warning", "Print Receipt");
      return;
    }

    const receiptNode =
      document.getElementById("receipt-paper") ||
      document.getElementById("receipt-body-template");

    const receiptHTML = receiptNode?.outerHTML || "";
    const printContainer = document.getElementById("print-container");
    if (!printContainer) {
      uiAlert("Print container not found.", "error", "Print Receipt");
      return;
    }

    printContainer.classList.remove("hidden");
    printContainer.innerHTML = `
      <div class="print-page-layout">
        <div class="receipt-copy">
          ${receiptHTML}
        </div>
      </div>
    `;

    document.body.classList.add("printing");

    setTimeout(() => {
      window.print();

      setTimeout(() => {
        document.body.classList.remove("printing");
        printContainer.innerHTML = "";
        printContainer.classList.add("hidden");
      }, 500);
    }, 100);
  }

  // ----------------- INIT -----------------
  document.addEventListener("DOMContentLoaded", async () => {
    if (window.lucide) lucide.createIcons();

    await loadActiveTerm();
    await loadDepartments();
    await loadStatuses();
    await loadStudents();
    await loadFees();

    setupPayButton();
    setupReprintControls();

    document.getElementById("select-department")?.addEventListener("change", (e) => loadCourses(e.target.value));

    const addStudentForm = document.getElementById("form-add-student");
    if (addStudentForm) addStudentForm.addEventListener("submit", handleManualAdd);

    document.getElementById("btn-prev")?.addEventListener("click", () => {
      currentPage = Math.max(1, currentPage - 1);
      renderStudentsPage();
    });

    document.getElementById("btn-next")?.addEventListener("click", () => {
      currentPage = Math.min(getTotalPages(), currentPage + 1);
      renderStudentsPage();
    });

    document.getElementById("page-size")?.addEventListener("change", (e) => {
      pageSize = Number(e.target.value) || 7;
      currentPage = 1;
      renderStudentsPage();
    });

    const searchEl = document.getElementById("search-id");
    const statusEl = document.getElementById("filter-status");
    const deptEl = document.getElementById("filter-college");

    searchEl?.addEventListener("input", () => window.filterStudents());
    statusEl?.addEventListener("change", () => window.filterStudents());
    deptEl?.addEventListener("change", () => window.filterStudents());
  });

  // ----------------- EXPORTS TO WINDOW -----------------
  window.toggleOfficer = toggleOfficer;
  window.openPayment = openPayment;
  window.calculateTotalFees = calculateTotalFees;
  window.__toggleSidebarDesktop = __toggleSidebarDesktop;
  window.toggleModal = toggleModal;
  window.closePayment = closePayment;
  window.issueAndPrint = issueAndPrint;
  window.handleManualAdd = handleManualAdd;
  window.handlePayNow = handlePayNow;
  window.removeStudent = removeStudent;
  window.loadStudents = loadStudents;
  window.handleReprintReceipt = handleReprintReceipt;
})();
