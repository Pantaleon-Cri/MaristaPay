import { apiGet, apiPost } from './api.js';
import { escapeAttr, escapeHtml } from './dom.js';
import { state } from './state.js';

/* =======================
   CONFIG (STUDENTS)
======================= */
const REMOVED_STUDENTS_GET_URL = '/api/students/removed';
const RESTORE_STUDENT_POST_URL = '/api/students/restore';

/* =======================
   REMOVED STUDENTS
======================= */
export async function loadRemovedStudents() {
  const tbody = document.getElementById('removed-students-table-body');
  if (!tbody) return;

  tbody.innerHTML = `
    <tr>
      <td colspan="5" class="px-8 py-6 text-slate-400 text-sm">Loading removed students...</td>
    </tr>
  `;

  try {
    const data = await apiGet(REMOVED_STUDENTS_GET_URL);
    state.removedStudentsDb = (data.success && Array.isArray(data.students)) ? data.students : [];
    renderRemovedStudents();
  } catch (err) {
    console.error('loadRemovedStudents error:', err);
    tbody.innerHTML = `
      <tr>
        <td colspan="5" class="px-8 py-6 text-red-400 text-sm">
          Failed to load removed students. Check GET ${escapeHtml(REMOVED_STUDENTS_GET_URL)}.
        </td>
      </tr>
    `;
    lucide.createIcons();
  }
}

export function getDeptAbbrById(department_id) {
  const idNum = Number(department_id);
  const d = state.departmentsDb.find(x => Number(x.department_id) === idNum);
  return d ? d.department_abbr : (department_id ?? '-');
}

function renderRemovedStudents() {
  const tbody = document.getElementById('removed-students-table-body');
  if (!tbody) return;

  const onlyRemoved = state.removedStudentsDb.filter(s => Number(s.is_removed) === 1);

  if (!onlyRemoved.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" class="px-8 py-6 text-slate-400 text-sm">
          No soft-deleted students found (active semester).
        </td>
      </tr>
    `;
    lucide.createIcons();
    return;
  }

  tbody.innerHTML = onlyRemoved.map(s => {
    const fullName = `${s.student_firstname ?? ''} ${s.student_lastname ?? ''}`.trim();
    const deptAbbr = getDeptAbbrById(s.department_id);

    return `
      <tr class="hover:bg-slate-50/50 transition-colors">
        <td class="px-8 py-4 font-bold text-slate-800">${escapeHtml(fullName)}</td>
        <td class="px-8 py-4 font-mono text-xs text-blue-600">${escapeHtml(s.student_id)}</td>
        <td class="px-8 py-4 text-xs font-black text-slate-500">${escapeHtml(deptAbbr)}</td>
        <td class="px-8 py-4">
          <span class="px-3 py-1 bg-red-50 text-red-600 text-[10px] font-black uppercase rounded-full">
            Removed
          </span>
        </td>
        <td class="px-8 py-4 text-right">
          <button
            class="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 transition"
            title="Restore student"
            onclick="openRestoreStudentModal('${escapeAttr(s.student_id)}')"
          >
            <i data-lucide="rotate-ccw" class="w-4 h-4"></i>
          </button>
        </td>
      </tr>
    `;
  }).join('');

  lucide.createIcons();
}

/* =======================
   RESTORE CONFIRMATION MODAL (EXISTING)
======================= */
export function openRestoreStudentModal(student_id) {
  state.pendingRestoreStudentId = String(student_id ?? '');

  const s = state.removedStudentsDb.find(x => String(x.student_id) === state.pendingRestoreStudentId);
  const name = s ? `${s.student_firstname ?? ''} ${s.student_lastname ?? ''}`.trim() : '';
  const dept = s ? getDeptAbbrById(s.department_id) : '-';

  const nameEl = document.getElementById('restore-student-name');
  const idEl = document.getElementById('restore-student-id');
  const deptEl = document.getElementById('restore-student-dept');

  if (nameEl) nameEl.textContent = name || '—';
  if (idEl) idEl.textContent = state.pendingRestoreStudentId || '—';
  if (deptEl) deptEl.textContent = dept || '—';

  const modal = document.getElementById('restore-student-modal');
  modal?.classList.remove('hidden');
  lucide.createIcons();
}

export function closeRestoreStudentModal() {
  state.pendingRestoreStudentId = null;
  document.getElementById('restore-student-modal')?.classList.add('hidden');
}

export async function confirmRestoreStudent() {
  if (!state.pendingRestoreStudentId) return;

  try {
    await restoreStudent(state.pendingRestoreStudentId);
    await loadRemovedStudents();
  } finally {
    closeRestoreStudentModal();
  }
}

async function restoreStudent(studentId) {
  if (!window.CURRENT_YEAR_SEMESTER_ID) {
    throw new Error("No active semester selected.");
  }

  await apiPost(RESTORE_STUDENT_POST_URL, {
    student_id: studentId,
    year_semester_id: window.CURRENT_YEAR_SEMESTER_ID,
  });
}
