import { apiGet, apiPost, apiPut } from './api.js';
import { escapeAttr, escapeHtml } from './dom.js';
import { state } from './state.js';
import { toggleModal } from './utils.js';
import { loadRemovedStudents } from './studentsRemoved.js';

/* =======================
   SMALL MODAL HELPERS
   (do not depend on toggleModal)
======================= */
function showModal(id) {
  const m = document.getElementById(id);
  if (m) m.classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
}
function hideModal(id) {
  const m = document.getElementById(id);
  if (m) m.classList.add('hidden');
}

/* =======================
   DEPARTMENTS + ACADEMIC
======================= */
export async function loadDepartments() {
  const select = document.getElementById('acad-parent');
  if (select) select.innerHTML = `<option value="">Loading...</option>`;

  try {
    const data = await apiGet('/api/departments');
    state.departmentsDb = (data.success && Array.isArray(data.departments)) ? data.departments : [];
    renderDepartmentSelect();
    await loadAcademic();
    await loadRemovedStudents();
  } catch (err) {
    console.error('loadDepartments error:', err);
    if (select) select.innerHTML = `<option value="">Failed to load departments</option>`;

    const tbody = document.getElementById('academic-table-body');
    if (tbody) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" class="px-8 py-6 text-red-400 text-sm">
            Failed to load departments. Check GET /api/departments.
          </td>
        </tr>
      `;
    }

    try { await loadRemovedStudents(); } catch {}
  }
}

function renderDepartmentSelect() {
  const select = document.getElementById('acad-parent');
  if (!select) return;

  select.innerHTML = '';

  if (!state.departmentsDb.length) {
    select.innerHTML = `<option value="">No departments</option>`;
    return;
  }

  // ✅ Include a blank option for validation
  const blank = document.createElement('option');
  blank.value = '';
  blank.textContent = 'Select department...';
  select.appendChild(blank);

  state.departmentsDb.forEach(d => {
    const opt = document.createElement('option');
    opt.value = d.department_id;
    opt.textContent = `${d.department_abbr} — ${d.department_name}`;
    select.appendChild(opt);
  });
}

async function loadCoursesByDepartmentId(department_id) {
  const data = await apiGet(`/api/courses?department_id=${encodeURIComponent(department_id)}`);
  if (!data.success || !Array.isArray(data.courses)) return [];
  return data.courses;
}

export async function loadAcademic() {
  const tbody = document.getElementById('academic-table-body');
  if (!tbody) return;

  tbody.innerHTML = `
    <tr>
      <td colspan="5" class="px-8 py-6 text-slate-400 text-sm">Loading academic structure...</td>
    </tr>
  `;

  try {
    const rows = [];

    // Departments
    for (const d of state.departmentsDb) {
      rows.push({
        id: `dept-${d.department_id}`,
        entity: 'department',
        department_id: d.department_id,
        course_id: null,
        name: d.department_name,
        abbr: d.department_abbr,
        type: 'Department',
        parent: '-',
        parent_department_id: null,
        parent_department_abbr: null,
      });
    }

    // Courses (by department)
    for (const d of state.departmentsDb) {
      const courses = await loadCoursesByDepartmentId(d.department_id);
      for (const c of courses) {
        rows.push({
          id: `course-${c.course_id}`,
          entity: 'course',
          department_id: d.department_id,
          course_id: c.course_id,
          name: c.course_name,
          abbr: c.course_abbr,
          type: 'Course',
          parent: d.department_abbr,
          parent_department_id: d.department_id,
          parent_department_abbr: d.department_abbr,
        });
      }
    }

    state.academicRowsDb = rows;
    state.academicPager.page = 1;
    renderAcademicPaginated();
  } catch (err) {
    console.error('loadAcademic error:', err);
    tbody.innerHTML = `
      <tr>
        <td colspan="5" class="px-8 py-6 text-red-400 text-sm">
          Failed to load academic structure. Check /api/courses.
        </td>
      </tr>
    `;
  }
}

/* =======================
   ACADEMIC PAGINATION
======================= */
function getAcademicTotalPages() {
  return Math.max(1, Math.ceil(state.academicRowsDb.length / state.academicPager.pageSize));
}

function getAcademicPageRows() {
  const start = (state.academicPager.page - 1) * state.academicPager.pageSize;
  return state.academicRowsDb.slice(start, start + state.academicPager.pageSize);
}

function buildPageButtons(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

  const pages = new Set([1, total, current - 1, current, current + 1]);
  const valid = [...pages].filter(p => p >= 1 && p <= total).sort((a, b) => a - b);

  const out = [];
  for (let i = 0; i < valid.length; i++) {
    out.push(valid[i]);
    if (i < valid.length - 1 && valid[i + 1] - valid[i] > 1) out.push('...');
  }
  return out;
}

function renderAcademicPaginationUI() {
  const totalPages = getAcademicTotalPages();
  state.academicPager.page = Math.min(Math.max(1, state.academicPager.page), totalPages);

  const info = document.getElementById('academic-page-info');
  const prevBtn = document.getElementById('academic-prev');
  const nextBtn = document.getElementById('academic-next');
  const numbers = document.getElementById('academic-page-numbers');

  const total = state.academicRowsDb.length;
  const startIndex = total === 0 ? 0 : (state.academicPager.page - 1) * state.academicPager.pageSize + 1;
  const endIndex = Math.min(state.academicPager.page * state.academicPager.pageSize, total);

  if (info) info.textContent = `Showing ${startIndex}-${endIndex} of ${total}`;
  if (prevBtn) prevBtn.disabled = state.academicPager.page <= 1;
  if (nextBtn) nextBtn.disabled = state.academicPager.page >= totalPages;

  if (numbers) {
    numbers.innerHTML = buildPageButtons(state.academicPager.page, totalPages).map(p => {
      if (p === '...') return `<span class="px-2 text-xs font-black text-slate-400">…</span>`;
      const isActive = p === state.academicPager.page;
      return `
        <button
          class="px-3 py-2 rounded-xl text-xs font-black border
            ${isActive ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'}"
          onclick="setAcademicPage(${p})"
        >${p}</button>
      `;
    }).join('');
  }
}

export function setAcademicPage(p) {
  state.academicPager.page = p;
  renderAcademicPaginated();
}

export function bindAcademicPaginationEvents() {
  const sizeSel = document.getElementById('academic-page-size');
  if (sizeSel) {
    // If you want it changeable, remove the next 3 lines
    sizeSel.value = String(state.academicPager.pageSize || 10);
    // sizeSel.disabled = true;
    // sizeSel.classList.add('opacity-60', 'cursor-not-allowed');

    sizeSel.addEventListener('change', () => {
      state.academicPager.pageSize = Number(sizeSel.value || 10);
      state.academicPager.page = 1;
      renderAcademicPaginated();
    });
  }

  const prevBtn = document.getElementById('academic-prev');
  const nextBtn = document.getElementById('academic-next');

  if (prevBtn) prevBtn.addEventListener('click', () => setAcademicPage(state.academicPager.page - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => setAcademicPage(state.academicPager.page + 1));
}

function renderAcademicPaginated() {
  const tbody = document.getElementById('academic-table-body');
  if (!tbody) return;

  if (!state.academicRowsDb.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" class="px-8 py-6 text-slate-400 text-sm">No academic units yet.</td>
      </tr>
    `;
    renderAcademicPaginationUI();
    if (window.lucide) lucide.createIcons();
    return;
  }

  const pageRows = getAcademicPageRows();

  tbody.innerHTML = pageRows.map(a => `
    <tr class="hover:bg-slate-50/50 transition-colors">
      <td class="px-8 py-4 font-bold text-slate-800">${escapeHtml(a.name)}</td>
      <td class="px-8 py-4 font-mono text-xs text-slate-500">${escapeHtml(a.abbr)}</td>
      <td class="px-8 py-4">
        <span class="px-3 py-1 ${a.type === 'Course' ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'} text-[10px] font-black uppercase rounded-full">
          ${escapeHtml(a.type)}
        </span>
      </td>
      <td class="px-8 py-4 font-black text-slate-400 text-[10px]">${escapeHtml(a.parent)}</td>
      <td class="px-8 py-4 text-right">
        <button
          onclick="openEditAcademic('${escapeAttr(a.id)}')"
          class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-[10px] font-black uppercase hover:bg-blue-600 transition-all"
          title="Edit"
        >
          <i data-lucide="pencil" class="w-4 h-4"></i>
          Edit
        </button>
      </td>
    </tr>
  `).join('');

  renderAcademicPaginationUI();
  if (window.lucide) lucide.createIcons();
}

/* =======================
   EDIT ACADEMIC
======================= */
export function openEditAcademic(rowId) {
  const row = state.academicRowsDb.find(r => String(r.id) === String(rowId));
  if (!row) return;

  state.editingAcademic = row;

  toggleModal('academic-modal');

  if (row.entity === 'department') toggleAcademicType('department');
  else toggleAcademicType('course');

  const nameEl = document.getElementById('acad-name');
  const abbrEl = document.getElementById('acad-abbr');
  if (nameEl) nameEl.value = row.name || '';
  if (abbrEl) abbrEl.value = row.abbr || '';

  if (row.entity === 'course') {
    const parentSel = document.getElementById('acad-parent');
    if (parentSel) parentSel.value = String(row.parent_department_id ?? row.department_id ?? '');
  }
}

/* =======================
   CONFIRM FLOW (ADD ACADEMIC)
   Save button in modal should call startAddAcademicUnit()
======================= */
export function startAddAcademicUnit() {
  const name = document.getElementById('acad-name')?.value?.trim();
  const abbr = document.getElementById('acad-abbr')?.value?.trim();

  // detect active type
  const btnDept = document.getElementById('btn-type-dept');
  const isDeptActive = btnDept?.classList.contains('bg-white');
  const type = isDeptActive ? 'Department' : 'Course';

  const needsParent = (state.selectedAcademicType === 'course');
  const deptId = document.getElementById('acad-parent')?.value?.trim();
  const deptText = document.getElementById('acad-parent')?.selectedOptions?.[0]?.textContent?.trim() || '';

  // ✅ validation -> error modal
  if (!name || !abbr || (needsParent && !deptId)) {
    showModal('academic-error-modal');
    return;
  }

  // fill confirm preview
  document.getElementById('confirm-acad-type').textContent = type;
  document.getElementById('confirm-acad-name').textContent = name;
  document.getElementById('confirm-acad-abbr').textContent = abbr;

  const parentWrap = document.getElementById('confirm-acad-parent-wrap');
  if (needsParent) {
    parentWrap?.classList.remove('hidden');
    document.getElementById('confirm-acad-parent').textContent = deptText || '—';
  } else {
    parentWrap?.classList.add('hidden');
    document.getElementById('confirm-acad-parent').textContent = '—';
  }

  showModal('academic-confirm-modal');
}

export async function confirmAddAcademicUnit() {
  hideModal('academic-confirm-modal');
  await saveAcademicUnit();
}

/* =======================
   SAVE ACADEMIC (DB)
======================= */
export async function saveAcademicUnit() {
  const name = document.getElementById('acad-name')?.value?.trim();
  const abbr = document.getElementById('acad-abbr')?.value?.trim();

  // ✅ show modal instead of alert
  if (!name || !abbr) {
    showModal('academic-error-modal');
    return;
  }

  try {
    // EDIT MODE
    if (state.editingAcademic) {
      if (state.editingAcademic.entity === 'department') {
        await apiPut(`/api/departments/${encodeURIComponent(state.editingAcademic.department_id)}`, {
          department_name: name,
          department_abbr: abbr,
        });

        state.editingAcademic = null;
        toggleModal('academic-modal');
        await loadDepartments();
        return;
      }

      if (state.editingAcademic.entity === 'course') {
        const deptId = document.getElementById('acad-parent')?.value;
        if (!deptId) {
          showModal('academic-error-modal');
          return;
        }

        await apiPut(`/api/courses/${encodeURIComponent(state.editingAcademic.course_id)}`, {
          department_id: Number(deptId),
          course_name: name,
          course_abbr: abbr,
        });

        state.editingAcademic = null;
        toggleModal('academic-modal');
        await loadDepartments();
        return;
      }
    }

    // ADD MODE
    if (state.selectedAcademicType === 'department') {
      await apiPost('/api/departments', { department_name: name, department_abbr: abbr });
      await loadDepartments();
      toggleModal('academic-modal');
    } else {
      const deptId = document.getElementById('acad-parent')?.value;
      if (!deptId) {
        showModal('academic-error-modal');
        return;
      }

      await apiPost('/api/courses', {
        department_id: Number(deptId),
        course_name: name,
        course_abbr: abbr,
      });

      // Reload all to refresh dept+course view consistently
      await loadDepartments();
      toggleModal('academic-modal');
    }

    // clear inputs after success
    const nameEl = document.getElementById('acad-name');
    const abbrEl = document.getElementById('acad-abbr');
    if (nameEl) nameEl.value = '';
    if (abbrEl) abbrEl.value = '';
  } catch (err) {
    console.error('saveAcademicUnit error:', err);
    alert(
      'Failed to save academic unit.\n\nCheck backend:\n' +
      '- POST /api/departments\n' +
      '- POST /api/courses\n' +
      '- PUT /api/departments/:id\n' +
      '- PUT /api/courses/:id\n'
    );
  }
}

/* =======================
   ACADEMIC TYPE TOGGLE
======================= */
export function toggleAcademicType(type) {
  state.selectedAcademicType = type;

  const btnDept = document.getElementById('btn-type-dept');
  const btnCourse = document.getElementById('btn-type-course');
  const parentContainer = document.getElementById('acad-dept-select-container');

  if (!btnDept || !btnCourse || !parentContainer) return;

  if (type === 'department') {
    btnDept.classList.add('bg-white', 'shadow-sm', 'text-blue-600');
    btnDept.classList.remove('text-slate-400');

    btnCourse.classList.remove('bg-white', 'shadow-sm', 'text-blue-600');
    btnCourse.classList.add('text-slate-400');

    parentContainer.classList.add('hidden');
  } else {
    btnCourse.classList.add('bg-white', 'shadow-sm', 'text-blue-600');
    btnCourse.classList.remove('text-slate-400');

    btnDept.classList.remove('bg-white', 'shadow-sm', 'text-blue-600');
    btnDept.classList.add('text-slate-400');

    parentContainer.classList.remove('hidden');
  }
}

/* =======================
   ✅ FIX: MAKE FUNCTIONS WORK WITH onclick=""
   (THIS is the reason your Save wasn't working)
======================= */
if (typeof window !== 'undefined') {
  window.loadDepartments = loadDepartments;
  window.loadAcademic = loadAcademic;

  window.setAcademicPage = setAcademicPage;
  window.bindAcademicPaginationEvents = bindAcademicPaginationEvents;

  window.openEditAcademic = openEditAcademic;
  window.saveAcademicUnit = saveAcademicUnit;
  window.toggleAcademicType = toggleAcademicType;

  // confirm flow
  window.startAddAcademicUnit = startAddAcademicUnit;
  window.confirmAddAcademicUnit = confirmAddAcademicUnit;
}
