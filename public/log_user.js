// routes/term (log_user.js)

// ================================
// CONFIG
// ================================
 // <-- make sure this matches your backend port

// ================================
// --------- SAFE USER NAME SETUP (UPDATED) ----------
// ✅ Tries session first: GET /api/users/me (requires credentials: "include")
// ✅ Falls back to localStorage "loggedUser"
// ✅ If no user found → redirect to /login/login.html
// ================================

// ---------- MOCK BACKEND FOR STATIC PROTOTYPE ----------
// All network interactions are intercepted below. Data is stored in
// memory so actions like add/edit/delete work without a server.
(function(){
  const sampleUser = {
    user_id: 12345,
    user_firstname: "John",
    user_lastname: "Doe",
    role: "1",
    role_name: "Admin"
  };

  const sampleTerm = {
    success: true,
    semester: "1st Semester",
    year: "2025",
    semester_id: 1,
    year_semester_id: 1
  };

  const mockDb = {
    users: [sampleUser],
    terms: [sampleTerm],
    fees: [
      { fee_id: 1, fee_name: "Registration", fee_amount: 500, role: "1", semester_id: 1 },
      { fee_id: 2, fee_name: "Lab Fee", fee_amount: 150, role: "0", semester_id: 1 }
    ],
    departments: [
      { id: 1, name: "Computer Science" },
      { id: 2, name: "Business Administration" }
    ],
    statuses: [
      { id: 1, status_name: "Active" },
      { id: 2, status_name: "Inactive" }
    ],
    students: [
      { student_id: 1, first_name: "Alice", last_name: "Smith", department_id: 1, is_officer: false },
      { student_id: 2, first_name: "Bob", last_name: "Johnson", department_id: 2, is_officer: true }
    ],
    courses: [
      { id: 1, department_id: 1, course_name: "CS101" },
      { id: 2, department_id: 2, course_name: "BUS201" }
    ]
  };

  const originalFetch = window.fetch;

  window.fetch = async function(url, options={}) {
    const method = (options.method || 'GET').toUpperCase();
    // simple url normalization (remove querystring)
    const path = url.split('?')[0];
    console.log('[MOCK_FETCH]', method, path);

    // LOGIN / SESSION
    if (path === '/api/login' && method === 'POST') {
      return new Response(JSON.stringify({ success: true, user: sampleUser, redirect: '/dashboard/dashboard.html' }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    if (path === '/api/users/me') {
      return new Response(JSON.stringify({ success: true, user: sampleUser }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }

    // BACKUP ROUTES
    if (path === '/api/backup/login' && method === 'POST') {
      return new Response(JSON.stringify({ success: true, message: 'Login successful', redirect: '/backup_management/backup.html' }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    if (path === '/api/backup/session') {
      return new Response(JSON.stringify({ success: true, user: { name: 'BackupAdmin', type: 'admin' } }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    if (path === '/api/backup/settings' && method === 'GET') {
      return new Response(JSON.stringify({ success: true, data: { is_enabled: 1, frequency: 'daily', backup_time: '00:00:00', keep_last_files: 30, backup_path: './backups' } }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    if (path === '/api/backup/settings' && method === 'POST') {
      return new Response(JSON.stringify({ success: true, message: 'Settings saved' }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    if (path === '/api/backup/run' && method === 'POST') {
      return new Response(JSON.stringify({ success: true, message: 'Backup completed successfully.' }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    if (path === '/api/backup/history') {
      const logs = [
        { file_name: 'backup1.zip', created_at: new Date().toISOString(), size: 1024 * 1024, status: 'Available' }
      ];
      return new Response(JSON.stringify({ success: true, data: logs }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    if (path.startsWith('/api/backup/download')) {
      // in static prototype just return 404 or empty
      return new Response(null, { status: 404 });
    }
    if (path === '/api/backup/logout' && method === 'POST') {
      return new Response(JSON.stringify({ success: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }

    // TERM
    if (path === '/api/term/active') {
      return new Response(JSON.stringify(sampleTerm), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    if (path === '/api/term/update' && method === 'POST') {
      // pretend to update and echo back
      try {
        const body = JSON.parse(options.body || '{}');
        sampleTerm.semester = body.semester || sampleTerm.semester;
        sampleTerm.year = body.year || sampleTerm.year;
      } catch {}
      return new Response(JSON.stringify({ success: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    if (path === '/api/term/years') {
      return new Response(JSON.stringify({ success: true, years: [ { year_id: 1, year_name: '2024-2025' } ] }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    if (path.startsWith('/api/term/years/') && method === 'PUT') {
      return new Response(JSON.stringify({ success: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    if (path === '/api/term/semesters') {
      return new Response(JSON.stringify({ success: true, semesters: [ { semester_id: 1, semester_name: '1st Semester' } ] }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    if (path.startsWith('/api/term/semesters/') && method === 'PUT') {
      return new Response(JSON.stringify({ success: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }

    // DASHBOARD (students) - used by dashboard.js modal and charts
    if (path.startsWith('/api/dashboard')) {
      // ignore query params, return all students with minimal pagination
      const students = mockDb.students.map(s => ({
        ...s,
        student_firstname: s.first_name || '',
        student_lastname: s.last_name || '',
        department_abbr: mockDb.departments.find(d=>d.id===s.department_id)?.name.slice(0,3).toUpperCase() || '',
        status_id: 1,
        status_name: 'Active',
        collection_staff: 'System'
      }));
      return new Response(JSON.stringify({ success: true, students, pagination: { page:1, limit: students.length, total: students.length, totalPages: 1 } }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }

    // FEES
    if (path.startsWith('/api/fees')) {
      if (method === 'GET') {
        return new Response(JSON.stringify({ success: true, fees: mockDb.fees }), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      if (method === 'POST') {
        try {
          const body = JSON.parse(options.body || '{}');
          const newFee = { ...body, fee_id: mockDb.fees.length + 1 };
          mockDb.fees.push(newFee);
          return new Response(JSON.stringify({ success: true, fee: newFee }), { status: 200, headers: { 'Content-Type': 'application/json' } });
        } catch (e) {}
      }
      if (method === 'PUT') {
        try {
          const body = JSON.parse(options.body || '{}');
          const idx = mockDb.fees.findIndex(f => f.fee_id === body.fee_id);
          if (idx > -1) {
            mockDb.fees[idx] = { ...mockDb.fees[idx], ...body };
            return new Response(JSON.stringify({ success: true, fee: mockDb.fees[idx] }), { status: 200, headers: { 'Content-Type': 'application/json' } });
          }
        } catch (e) {}
      }
      if (method === 'DELETE') {
        const parts = path.split('/');
        const id = Number(parts[parts.length-1]);
        mockDb.fees = mockDb.fees.filter(f => f.fee_id !== id);
        return new Response(JSON.stringify({ success: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
    }

    // DEPARTMENTS
    if (path === '/api/departments') {
      return new Response(JSON.stringify({ success: true, departments: mockDb.departments }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }

    // STATUS
    if (path === '/api/status') {
      return new Response(JSON.stringify({ success: true, statuses: mockDb.statuses }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }

    // STUDENTS
    if (path === '/api/students/active-semester') {
      return new Response(JSON.stringify({ success: true, students: mockDb.students }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    if (path === '/api/students/add' && method === 'POST') {
      try {
        const body = JSON.parse(options.body || '{}');
        const newStudent = { ...body, student_id: mockDb.students.length + 1 };
        mockDb.students.push(newStudent);
        return new Response(JSON.stringify({ success: true, student: newStudent }), { status: 200, headers: { 'Content-Type': 'application/json' } });
      } catch {};
    }
    if (path === '/api/students/toggle-officer' && method === 'POST') {
      try {
        const body = JSON.parse(options.body || '{}');
        const stu = mockDb.students.find(s => s.student_id === body.student_id);
        if (stu) { stu.is_officer = body.is_officer; }
      } catch {}
      return new Response(JSON.stringify({ success: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }

    // COURSES
    if (path.startsWith('/api/courses')) {
      return new Response(JSON.stringify({ success: true, courses: mockDb.courses }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }

    // FALLBACK: generic success
    return new Response(JSON.stringify({ success: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
})();

window.addEventListener("DOMContentLoaded", () => {
  console.log("[INIT] DOMContentLoaded fired");
  loadActiveTerm();

  // Auto-bind excel input change so simulateExcelUpload runs even if onchange is missing
  bindExcelImportInput();
});

/* ================================
   ✅ NEW HELPERS FOR LOGGED USER
================================ */

// Get logged user from session (backend)
async function fetchSessionUser() {
  try {
    const res = await fetch(`/api/users/me`, {
      method: "GET",
      credentials: "include", // ✅ this is required for session cookies
    });

    const data = await res.json().catch(() => null);

    if (!res.ok || !data?.success || !data?.user) return null;
    return data.user;
  } catch (err) {
    console.warn("[USER] Session fetch failed:", err);
    return null;
  }
}

// Get logged user from localStorage fallback
function getLocalUser() {
  try {
    const userRaw = localStorage.getItem("loggedUser");
    return userRaw ? JSON.parse(userRaw) : null;
  } catch (e) {
    console.error("[USER] Failed to parse loggedUser:", e);
    return null;
  }
}

// Apply user name to UI element
function setUserNameToUI(user) {
  const userRoleEl = document.getElementById("user-role");
  if (!userRoleEl) return;

  const first =
    user.user_firstname ??
    user.user_firstName ??
    user.user_first_name ??
    "";

  const last =
    user.user_lastname ??
    user.user_lastName ??
    user.user_last_name ??
    "";

  const name = `${first} ${last}`.trim();

  userRoleEl.textContent = name || user.name || "USER";
}

// Main loader
async function loadLoggedUserToUI() {
  console.log("[USER] Loading logged user...");

  // don't try to redirect when we're already on a login page
  const p = window.location.pathname || "";
  if (p.includes("/login/login.html") || p.includes("/backup_management/backup_login.html")) {
    console.log("[USER] on login page, skipping redirect");
    return;
  }

  // 1) session first
  let user = await fetchSessionUser();

  // 2) fallback to localStorage
  if (!user) user = getLocalUser();

  // 3) if still none -> redirect
  if (!user) {
    console.warn("[USER] No logged user found. Redirecting to login...");
    window.location.href = "/login/login.html";
    return;
  }

  // ✅ IMPORTANT FIX:
  // Make the "source of truth" available to module scripts (sidebar.js)
  // so it won't overwrite the UI with stale localStorage data.
  window.__SESSION_USER__ = user;

  // Also sync localStorage so getLoggedUser() returns the same user everywhere
  try {
    localStorage.setItem("loggedUser", JSON.stringify(user));
  } catch (e) {
    console.warn("[USER] Failed to sync loggedUser to localStorage:", e);
  }

  // ✅ STORE CURRENT USER ID GLOBALLY (so student.js can log it)
  const uid =
    user.user_id ??
    user.id ??
    user.userId ??
    user.userID ??
    null;

  window.CURRENT_USER_ID = uid ? Number(uid) : null;

  // (optional) debug
  console.log("[USER] CURRENT_USER_ID set to:", window.CURRENT_USER_ID);

  setUserNameToUI(user);
  console.log("[USER] Logged user loaded:", user);
}

// ================================
// --------- ACTIVE TERM ----------
// ================================
function loadActiveTerm() {
  console.log("[TERM] Loading active term...");

  fetch(`/api/term/active`)
    .then((res) => {
      console.log("[TERM] Response status:", res.status);
      return res.json();
    })
    .then((data) => {
      console.log("[TERM] Active term payload:", data);

      // IMPORTANT: some pages don't have #active-term
      const activeTermEl = document.getElementById("active-term");
      if (activeTermEl) {
        if (data.success) {
          const semLabel = data.semester || data.semester_name || "Semester";
          const yearLabel = data.year || data.year_name || "Year";
          activeTermEl.textContent = `${semLabel} ${yearLabel}`;
        } else {
          activeTermEl.textContent = "No active term";
        }
      }

      // ✅ Set CURRENT_YEAR_SEMESTER_ID
      // Prefer year_semester_id if your backend uses that,
      // else fallback to semester_id (some APIs return only this).
      const possibleId =
        data.year_semester_id ??
        data.yearSemesterId ??
        data.year_semester?.id ??
        data.active_year_semester_id ??
        data.semester_id ?? // <-- IMPORTANT fallback
        data.id ??
        null;

      if (data.success && possibleId != null) {
        window.CURRENT_YEAR_SEMESTER_ID = Number(possibleId);
        console.log(
          "[TERM] CURRENT_YEAR_SEMESTER_ID set to:",
          window.CURRENT_YEAR_SEMESTER_ID
        );
      } else {
        console.warn(
          "[TERM] No usable term id found. CURRENT_YEAR_SEMESTER_ID remains:",
          window.CURRENT_YEAR_SEMESTER_ID
        );
      }
    })
    .catch((err) => {
      console.error("[TERM] Failed to load active term:", err);
      const activeTermEl = document.getElementById("active-term");
      if (activeTermEl) activeTermEl.textContent = "Error loading term";
    });
}

// ================================
// BIND INPUT (so the function runs)
// ================================
function bindExcelImportInput() {
  // ✅ include your real input id: excel-upload
  const candidates = [
    "excel-upload",
    "excel-file",
    "import-excel",
    "student-excel",
    "file-excel",
    "excelUpload",
  ];
  let input = null;

  for (const id of candidates) {
    const el = document.getElementById(id);
    if (el && el.tagName === "INPUT" && el.type === "file") {
      input = el;
      break;
    }
  }

  if (!input) {
    console.warn(
      "[BIND] No file input found to bind. If import doesn't run, set your input id to one of:",
      candidates
    );
    return;
  }

  // Avoid double binding
  if (input.dataset.bound === "1") return;
  input.dataset.bound = "1";

  input.addEventListener("change", (event) => {
    console.log(
      "[BIND] File input change detected:",
      event.target?.files?.[0]?.name
    );
    // If your HTML already calls simulateExcelUpload(event), this still runs.
    // But we prevent duplicates by the bound flag above.
    simulateExcelUpload(event);
  });

  console.log("[BIND] Excel import input bound:", input.id);
}

// =====================================================
// EXCEL IMPORT
// =====================================================
async function simulateExcelUpload(event) {
  console.log("[IMPORT] simulateExcelUpload called");

  const file = event?.target?.files?.[0];
  if (!file) {
    console.warn("[IMPORT] No file selected");
    return;
  }

  console.log("[IMPORT] Selected file:", {
    name: file.name,
    size: file.size,
    type: file.type,
  });

  /* ================================
     UI HELPERS
  ================================= */
  const uiAlert = (message, type = "info", title = "Notice", subtitle = "") => {
    console.log(`[ALERT:${type}] ${title} - ${subtitle}`, message);

    if (typeof window.openAlert === "function") {
      window.openAlert({
        type,
        title,
        subtitle,
        message: String(message ?? ""),
      });
      try {
        window.lucide?.createIcons?.();
      } catch (_) {}
    } else {
      alert(String(message ?? ""));
    }
  };

  const uiConfirm = async ({
    title = "Confirm",
    subtitle = "Please confirm your action.",
    message = "Continue?",
    okText = "Yes",
    okClass = "bg-blue-600 hover:bg-blue-700",
    cancelText = "Cancel",
  } = {}) => {
    if (typeof window.openConfirm === "function") {
      try {
        return Boolean(
          await window.openConfirm({
            title,
            subtitle,
            message,
            okText,
            okClass,
            cancelText,
          })
        );
      } catch {
        return confirm(message);
      }
    }
    return confirm(message);
  };

  const showImportResult = (uploaded, skipped, invalid) => {
    if (typeof window.showImportResult === "function") {
      window.showImportResult(uploaded, skipped, invalid);
      return;
    }

    alert(
      `Import Summary\n\nUploaded: ${uploaded}\nSkipped (duplicates): ${skipped}\nInvalid rows: ${invalid}`
    );
  };

  /* ================================
     REQUIRED ACTIVE TERM
  ================================= */
  if (!window.CURRENT_YEAR_SEMESTER_ID) {
    uiAlert("No active semester found.", "warning", "No Active Term");
    event.target.value = "";
    return;
  }

  /* ================================
     NAME NORMALIZER + PARSER
     Accepts:
       - "Last, First Middle"  (preferred for your Excel)
       - "First Middle Last"   (fallback)
     Normalizes capitalization:
       "pANTALEON" -> "Pantaleon"
       "DEL ROSARIO" -> "Del Rosario"
       "o’connor" -> "O’Connor"
  ================================= */

  const LOWER_PARTICLES = new Set([
    "de",
    "del",
    "dela",
    "da",
    "dos",
    "das",
    "la",
    "las",
    "los",
    "y",
    "van",
    "von",
    "bin",
    "binti",
    "ibn",
  ]);

  function smartCapWord(word) {
    const w = String(word ?? "").trim();
    if (!w) return "";

    // Keep all-caps abbreviations like "III", "IV", "Jr" is handled later
    if (/^[A-Z]{2,}$/.test(w)) return w;

    // Handle apostrophes / curly apostrophes: O'Connor, Dela Cruz etc.
    const parts = w.split(/([’'])/); // keep the apostrophe separators
    for (let i = 0; i < parts.length; i++) {
      if (parts[i] === "'" || parts[i] === "’") continue;
      const p = parts[i].toLowerCase();
      parts[i] = p.charAt(0).toUpperCase() + p.slice(1);
    }
    return parts.join("");
  }

  function normalizeNamePhrase(name) {
    const cleaned = String(name ?? "").replace(/\s+/g, " ").trim();
    if (!cleaned) return "";

    const tokens = cleaned.split(" ").filter(Boolean);

    const out = tokens.map((tok) => {
      const lower = tok.toLowerCase();

      if (["jr", "jr.", "sr", "sr.", "ii", "iii", "iv", "v"].includes(lower)) {
        return lower.toUpperCase().replace(".", "") === "JR"
          ? "Jr."
          : lower.toUpperCase().replace(".", "") === "SR"
          ? "Sr."
          : lower.toUpperCase();
      }

      if (LOWER_PARTICLES.has(lower)) return lower;

      if (tok.includes("-")) {
        return tok
          .split("-")
          .filter(Boolean)
          .map(smartCapWord)
          .join("-");
      }

      return smartCapWord(tok);
    });

    if (out.length && LOWER_PARTICLES.has(out[0])) {
      out[0] = smartCapWord(out[0]);
    }

    return out.join(" ").replace(/\s+/g, " ").trim();
  }

  function parseStudentFullName(fullNameRaw) {
    const raw = String(fullNameRaw ?? "").trim();
    if (!raw) return { firstName: "", lastName: "" };

    if (raw.includes(",")) {
      const parts = raw.split(",").map((s) => s.trim()).filter(Boolean);
      const lastPart = parts.shift() || "";
      const firstPart = parts.join(" ").trim();

      const lastName = normalizeNamePhrase(lastPart);
      const firstName = normalizeNamePhrase(firstPart);

      return { firstName, lastName };
    }

    const pieces = raw.split(/\s+/).filter(Boolean);
    if (pieces.length === 1) {
      return { firstName: normalizeNamePhrase(pieces[0]), lastName: "" };
    }

    const lastTokens = [pieces.pop()];
    while (
      pieces.length &&
      LOWER_PARTICLES.has(pieces[pieces.length - 1].toLowerCase())
    ) {
      lastTokens.unshift(pieces.pop());
    }

    const firstName = normalizeNamePhrase(pieces.join(" "));
    const lastName = normalizeNamePhrase(lastTokens.join(" "));
    return { firstName, lastName };
  }

  /* ================================
     FILE READER
  ================================= */
  const reader = new FileReader();

  reader.onerror = () => {
    uiAlert("Failed to read file.", "error", "Import Failed");
  };

  reader.onload = async function (e) {
    try {
      if (typeof XLSX === "undefined") {
        uiAlert("SheetJS not loaded.", "error", "Import Failed");
        return;
      }

      const bytes = new Uint8Array(e.target.result);
      const workbook = XLSX.read(bytes, { type: "array" });

      const sheetName = workbook.SheetNames[0];
      if (!sheetName) {
        uiAlert("Excel file has no sheets.", "error");
        return;
      }

      const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], {
        defval: "",
      });

      if (!rows.length) {
        uiAlert("Excel file is empty.", "warning");
        return;
      }

      const requiredCols = ["student_id", "student_fullname", "department_id"];
      const headers = Object.keys(rows[0] || {});
      const missing = requiredCols.filter((c) => !headers.includes(c));

      if (missing.length) {
        uiAlert("Missing columns: " + missing.join(", "), "error");
        return;
      }

      const mapped = [];
      let invalid = 0;

      rows.forEach((r, i) => {
        const studentId = String(r.student_id ?? "").trim();
        const deptId = parseInt(r.department_id, 10);
        const fullName = String(r.student_fullname ?? "").trim();

        if (!studentId || Number.isNaN(deptId) || !fullName) {
          console.warn(
            `[IMPORT] Skipping row ${i + 2}: missing student_id/department_id/student_fullname`,
            r
          );
          invalid++;
          return;
        }

        const { firstName, lastName } = parseStudentFullName(fullName);

        if (!firstName) {
          console.warn(
            `[IMPORT] Skipping row ${i + 2}: could not parse first name from "${fullName}"`,
            r
          );
          invalid++;
          return;
        }

        const courseIdRaw = r.course_id ?? null;
        const statusIdRaw = r.status_id ?? null;

        mapped.push({
          student_id: studentId,
          student_firstname: firstName,
          student_lastname: lastName,
          department_id: deptId,
          course_id:
            courseIdRaw !== null && String(courseIdRaw).trim() !== ""
              ? parseInt(courseIdRaw, 10)
              : null,
          year_semester_id: Number(window.CURRENT_YEAR_SEMESTER_ID),
          status_id:
            statusIdRaw !== null && String(statusIdRaw).trim() !== ""
              ? parseInt(statusIdRaw, 10)
              : 1,
          is_officer:
            String(r.is_officer ?? "").toLowerCase() === "true" ||
            r.is_officer === 1 ||
            r.is_officer === true,
        });
      });

      if (!mapped.length) {
        uiAlert("No valid rows found.", "warning");
        return;
      }

     const ok = await uiConfirm({
  title: "Confirm Student Import",
  subtitle: "Please review before continuing",
  message:
    `You are about to upload ${mapped.length} students.\n\n` +
    `Invalid rows skipped: ${invalid}\n\n` +
    `⚠️ Warning:\n` +
    `If a student in this Excel file exists in the Deleted Students list, ` +
    `they will be restored and removed from Deleted Students.\n\n` +
    `Please make sure the file only contains students you want to import.`,
  okText: "Continue Upload",
  okClass: "bg-orange-600 hover:bg-orange-700",
});
      if (!ok) return;

      const res = await fetch(`/api/students/import`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ students: mapped }),
      });

      const contentType = res.headers.get("content-type") || "";
      const raw = await res.text();

      console.log("[IMPORT] HTTP", res.status, "Content-Type:", contentType);
      console.log("[IMPORT] Raw response:", raw);

      let out = null;
      if (contentType.includes("application/json")) {
        out = raw ? JSON.parse(raw) : null;
      } else {
        uiAlert(
          `Import failed: server returned non-JSON (HTTP ${res.status}).\nCheck endpoint: /api/students/import`,
          "error",
          "Import Failed"
        );
        return;
      }

      if (!res.ok || !out?.success) {
        uiAlert(out?.message || `Import failed (HTTP ${res.status}).`, "error");
        return;
      }

      showImportResult(out.uploaded || 0, out.skipped || 0, invalid);

      if (window.loadStudents) await window.loadStudents();
    } catch (err) {
      console.error(err);
      uiAlert(err?.message || "Unexpected import error.", "error");
    }
  };

  reader.readAsArrayBuffer(file);
  event.target.value = "";
}

window.simulateExcelUpload = simulateExcelUpload;