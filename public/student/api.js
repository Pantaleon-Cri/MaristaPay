// api.js

// -----------------------------
// CENTRALIZED API ENDPOINTS
// -----------------------------
const API = {
  activeTerm: '/api/term/active',
  updateTerm: '/api/term/update',
  departments: '/api/departments',
  statuses: '/api/status',
  students: '/api/students',
  courses: '/api/courses',
  toggleOfficer: '/api/students/toggle-officer'
};

// -----------------------------
// FETCH ACTIVE TERM
// -----------------------------
export async function fetchActiveTerm() {
  try {
    const res = await fetch(API.activeTerm);
    return await res.json();
  } catch (err) {
    console.error('Failed to fetch active term', err);
    return { success: false, message: err.message };
  }
}

// -----------------------------
// FETCH DEPARTMENTS
// -----------------------------
export async function fetchDepartments() {
  try {
    const res = await fetch(API.departments);
    return await res.json();
  } catch (err) {
    console.error('Failed to fetch departments', err);
    return { success: false, message: err.message };
  }
}

// -----------------------------
// FETCH STATUSES
// -----------------------------
export async function fetchStatuses() {
  try {
    const res = await fetch(API.statuses);
    return await res.json();
  } catch (err) {
    console.error('Failed to fetch statuses', err);
    return { success: false, message: err.message };
  }
}

// -----------------------------
// FETCH STUDENTS (ACTIVE SEMESTER)
// -----------------------------
export async function fetchStudents() {
  try {
    const res = await fetch(`${API.students}/active-semester`);
    return await res.json();
  } catch (err) {
    console.error('Failed to fetch students', err);
    return { success: false, message: err.message };
  }
}

// -----------------------------
// FETCH COURSES BY DEPARTMENT
// -----------------------------
export async function fetchCourses(departmentId) {
  try {
    const res = await fetch(`${API.courses}?department_id=${encodeURIComponent(departmentId)}`);
    return await res.json();
  } catch (err) {
    console.error('Failed to fetch courses', err);
    return { success: false, courses: [], message: err.message };
  }
}

// -----------------------------
// ADD STUDENT
// -----------------------------
export async function addStudent(payload) {
  try {
    const res = await fetch(`${API.students}/add`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const text = await res.text();
    let data = null;

    try {
      data = text ? JSON.parse(text) : null;
    } catch (_) {
      data = null;
    }

    if (!data || typeof data !== 'object') {
      return {
        success: false,
        message: `Server returned ${res.status} but response was not JSON.`
      };
    }

    if (!res.ok) {
      return {
        success: false,
        message: data.message || `Failed to add student (HTTP ${res.status})`
      };
    }

    return data;

  } catch (err) {
    console.error('Failed to add student', err);
    return { success: false, message: err.message };
  }
}

// -----------------------------
// TOGGLE OFFICER STATUS
// -----------------------------
export async function toggleOfficerStatus(studentId, isOfficer, yearSemesterId = window.CURRENT_YEAR_SEMESTER_ID) {
  try {
    const res = await fetch(API.toggleOfficer, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        student_id: studentId,
        year_semester_id: Number(yearSemesterId),
        is_officer: isOfficer
      })
    });

    const text = await res.text();

    try {
      return JSON.parse(text);
    } catch {
      return {
        success: false,
        message: `Toggle officer route not returning JSON (HTTP ${res.status}). Response: ${text?.slice(0, 200) || ""}`
      };
    }
  } catch (err) {
    console.error("Failed to toggle officer status", err);
    return { success: false, message: err.message || String(err) };
  }
}

// -----------------------------
// UPDATE TERM
// -----------------------------
export async function updateTerm(payload) {
  try {
    const res = await fetch(API.updateTerm, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return await res.json();
  } catch (err) {
    console.error('Failed to update term', err);
    return { success: false, message: err.message };
  }
}
