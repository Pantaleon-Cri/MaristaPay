import { apiGet, apiPost, apiRequest } from './api.js';
import { escapeAttr, escapeHtml } from './dom.js';
import { state } from './state.js';
import { getLoggedUser } from './storage.js';

/* =======================
   CONFIG (BACKEND ROUTES)
======================= */
const UPDATE_ROLE_ENDPOINTS = [
  (roleId) => ({ method: 'PATCH', url: `/api/roles/${encodeURIComponent(roleId)}` }),
];

const SOFT_DELETE_ROLE_ENDPOINTS = [
  (roleId) => ({ method: 'PATCH', url: `/api/roles/${encodeURIComponent(roleId)}/soft-delete` }),
];

const RESTORE_ROLE_ENDPOINTS = [
  (roleId) => ({ method: 'PATCH', url: `/api/roles/${encodeURIComponent(roleId)}/restore` }),
];

/* =======================
   PUBLIC HELPERS
======================= */
export function getRoleNameByUserRoleField(userRoleValue) {
  const idNum = Number(userRoleValue);
  if (!Number.isFinite(idNum)) return 'Unknown';
  const r = (state.rolesDb || []).find(x => Number(x.role_id) === idNum);
  return r ? r.role_name : 'Unknown';
}

/* =======================
   LOAD ROLES (MAIN)
======================= */
export async function loadRoles() {
  const select = document.getElementById('staff-role');
  if (select) select.innerHTML = `<option value="">Loading roles...</option>`;

  try {
    const data = await apiGet('/api/roles');
    state.rolesDb = (data.success && Array.isArray(data.roles)) ? data.roles : [];
  } catch (err) {
    console.error('loadRoles error:', err);
    state.rolesDb = state.rolesDb || [];
  }

  renderRolesSelect();
  renderRolesTable();
  syncSidebarRoleLabel();

  ensureRoleEditModal();
  ensureRoleAddModal();
  ensureRoleSoftDeleteModal();
}

/* =======================
   STAFF ROLE SELECT
   only ACTIVE roles (not deleted)
======================= */
function renderRolesSelect() {
  const select = document.getElementById('staff-role');
  if (!select) return;

  select.innerHTML = '';

  const ph = document.createElement('option');
  ph.value = '';
  ph.textContent = 'Select role';
  select.appendChild(ph);

  const roles = (state.rolesDb || []).filter(r => Number(r.role_deleted || 0) === 0);

  if (!roles.length) {
    const opt = document.createElement('option');
    opt.value = '';
    opt.textContent = 'No roles found';
    select.appendChild(opt);
    return;
  }

  roles.forEach(r => {
    const opt = document.createElement('option');
    opt.value = String(r.role_id);
    opt.textContent = String(r.role_name ?? '');
    select.appendChild(opt);
  });
}

/* =======================
   SIDEBAR ROLE LABEL
======================= */
function syncSidebarRoleLabel() {
  const user = getLoggedUser();
  if (!user) return;

  const roleId = user.role_id ?? user.role;
  if (roleId == null) return;

  const roleName = getRoleNameByUserRoleField(roleId);
  const text = roleName !== 'Unknown' ? roleName : String(roleId ?? '');

  const elA = document.getElementById('user-role-label');
  const elB = document.getElementById('user-role');
  if (elA) elA.textContent = text;
  if (elB) elB.textContent = text;
}

/* =======================
   ROLE TABLE RENDER
   shows active + deleted
======================= */
function renderRolesTable() {
  const tbody = document.getElementById('role-table-body');
  if (!tbody) return;

  const all = (state.rolesDb || []).slice();

  const active = all
    .filter(r => Number(r.role_deleted || 0) === 0)
    .sort((a, b) => String(a.role_name).localeCompare(String(b.role_name)));

  const deleted = all
    .filter(r => Number(r.role_deleted || 0) === 1)
    .sort((a, b) => String(a.role_name).localeCompare(String(b.role_name)));

  const rows = [];

  // Active header
  rows.push(`
    <tr>
      <td colspan="2" class="px-8 py-3 bg-slate-50 text-[10px] font-black uppercase text-slate-400">
        Active Roles
      </td>
    </tr>
  `);

  if (!active.length) {
    rows.push(`
      <tr>
        <td colspan="2" class="px-8 py-6 text-slate-400 font-bold">No active roles.</td>
      </tr>
    `);
  } else {
    rows.push(...active.map(r => `
      <tr class="hover:bg-slate-50/50 transition-colors">
        <td class="px-8 py-4 font-black text-slate-900">
          ${escapeHtml(String(r.role_name ?? ''))}
        </td>

        <td class="px-8 py-4 text-right space-x-2">
          <button
            class="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-slate-900/5 text-slate-700 hover:bg-slate-900/10 transition"
            title="Edit role"
            onclick="openEditRoleModal('${escapeAttr(String(r.role_id))}')"
          >
            <i data-lucide="pencil" class="w-4 h-4"></i>
          </button>

          <button
            class="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 transition"
            title="Soft delete role"
            onclick="openSoftDeleteRoleModal('${escapeAttr(String(r.role_id))}')"
          >
            <i data-lucide="trash-2" class="w-4 h-4"></i>
          </button>
        </td>
      </tr>
    `));
  }

  // Deleted header
  rows.push(`
    <tr>
      <td colspan="2" class="px-8 py-3 bg-slate-50 text-[10px] font-black uppercase text-slate-400">
        Deleted Roles
      </td>
    </tr>
  `);

  if (!deleted.length) {
    rows.push(`
      <tr>
        <td colspan="2" class="px-8 py-6 text-slate-400 font-bold">No deleted roles.</td>
      </tr>
    `);
  } else {
    rows.push(...deleted.map(r => `
      <tr class="hover:bg-slate-50/50 transition-colors opacity-80">
        <td class="px-8 py-4 font-black text-slate-700">
          ${escapeHtml(String(r.role_name ?? ''))}
        </td>

        <td class="px-8 py-4 text-right space-x-2">
          <button
            class="inline-flex items-center justify-center px-4 h-9 rounded-xl bg-blue-600 text-white text-xs font-black hover:bg-blue-700 transition"
            title="Restore role"
            onclick="restoreRole('${escapeAttr(String(r.role_id))}')"
          >
            Restore
          </button>
        </td>
      </tr>
    `));
  }

  tbody.innerHTML = rows.join('');
  if (window.lucide) lucide.createIcons();
}

/* =======================
   UTIL
======================= */
function getRoleById(roleId) {
  const id = String(roleId ?? '');
  return (state.rolesDb || []).find(r => String(r.role_id) === id);
}

/* =======================
   ADD ROLE MODAL
======================= */
function ensureRoleAddModal() {
  if (document.getElementById('role-add-modal')) return;

  const overlay = document.createElement('div');
  overlay.id = 'role-add-modal';
  overlay.className =
    'hidden fixed inset-0 z-[220] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm';

  overlay.innerHTML = `
    <div class="bg-white w-full max-w-md rounded-3xl shadow-2xl p-8">
      <h3 class="text-xl font-black text-slate-900 uppercase tracking-tight">Add Role</h3>
      <p class="text-sm text-slate-500 font-medium mt-2">Create a new role name.</p>

      <div class="mt-5">
        <label class="text-[10px] font-black text-slate-400 uppercase block mb-1">Role Name</label>
        <input id="role-add-name"
          type="text"
          class="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="e.g., Treasurer"
        />
        <p id="role-add-msg" class="text-xs font-bold text-slate-400 mt-2"></p>
      </div>

      <div class="mt-8 flex gap-3 justify-end">
        <button id="role-add-cancel"
          class="px-6 py-3 bg-slate-100 text-slate-700 font-black rounded-xl text-xs uppercase hover:bg-slate-200 transition-all">
          Cancel
        </button>
        <button id="role-add-save"
          class="px-6 py-3 bg-blue-600 text-white font-black rounded-xl text-xs uppercase shadow-lg hover:bg-blue-700 transition-all">
          Save
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  const close = () => closeAddRoleModal();

  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  document.getElementById('role-add-cancel')?.addEventListener('click', close);
  document.getElementById('role-add-save')?.addEventListener('click', () => {
    confirmAddRole().catch(() => {});
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const m = document.getElementById('role-add-modal');
      if (m && !m.classList.contains('hidden')) close();
    }
  });

  if (window.lucide) lucide.createIcons();
}

function openAddRoleModal() {
  ensureRoleAddModal();
  const msg = document.getElementById('role-add-msg');
  const input = document.getElementById('role-add-name');
  if (msg) msg.textContent = '';
  if (input) input.value = '';
  document.getElementById('role-add-modal')?.classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
}

function closeAddRoleModal() {
  document.getElementById('role-add-modal')?.classList.add('hidden');
}

async function confirmAddRole() {
  const btn = document.getElementById('role-add-save');
  const msg = document.getElementById('role-add-msg');
  const input = document.getElementById('role-add-name');

  const name = input?.value?.trim().replace(/\s+/g, ' ');
  if (!name) {
    if (msg) msg.textContent = 'Please enter a role name.';
    return;
  }

  // prevent duplicates locally (active + deleted)
  const dup = (state.rolesDb || []).some(r => String(r.role_name ?? '').trim().toLowerCase() === name.toLowerCase());
  if (dup) {
    if (msg) msg.textContent = 'Role name already exists.';
    return;
  }

  if (btn) btn.disabled = true;
  if (msg) msg.textContent = '';

  try {
    await apiPost('/api/roles', { role_name: name });
    await loadRoles();
    closeAddRoleModal();
  } catch (err) {
    console.error('confirmAddRole error:', err);
    if (msg) msg.textContent = 'Failed to add role. Check POST /api/roles';
  } finally {
    if (btn) btn.disabled = false;
  }
}

/* =======================
   EDIT ROLE MODAL (your existing)
======================= */
function ensureRoleEditModal() {
  if (document.getElementById('role-edit-modal')) return;

  const overlay = document.createElement('div');
  overlay.id = 'role-edit-modal';
  overlay.className =
    'hidden fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm';

  overlay.innerHTML = `
    <div class="bg-white w-full max-w-md rounded-3xl shadow-2xl p-8">
      <div class="flex items-start gap-4">
        <span class="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
          <i data-lucide="pencil" class="w-5 h-5"></i>
        </span>

        <div class="min-w-0 flex-1">
          <h3 class="text-lg font-black text-slate-900 uppercase tracking-tight">Edit Role</h3>
          <p class="text-sm text-slate-500 font-medium mt-2">Update role name.</p>

          <div class="mt-4">
            <label class="text-[10px] font-black text-slate-400 uppercase block mb-1">Role Name</label>
            <input id="role-edit-name"
              type="text"
              class="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Role name"
            />
            <p id="role-edit-msg" class="text-xs font-bold text-slate-400 mt-2"></p>
          </div>
        </div>
      </div>

      <div class="mt-8 flex gap-3 justify-end">
        <button id="role-edit-cancel"
          class="px-6 py-3 bg-slate-100 text-slate-700 font-black rounded-xl text-xs uppercase hover:bg-slate-200 transition-all">
          Cancel
        </button>
        <button id="role-edit-save"
          class="px-6 py-3 bg-blue-600 text-white font-black rounded-xl text-xs uppercase shadow-lg hover:bg-blue-700 transition-all">
          Save
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  const close = () => closeEditRoleModal();

  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  document.getElementById('role-edit-cancel')?.addEventListener('click', close);
  document.getElementById('role-edit-save')?.addEventListener('click', () => {
    confirmEditRole().catch(() => {});
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const m = document.getElementById('role-edit-modal');
      if (m && !m.classList.contains('hidden')) close();
    }
  });

  if (window.lucide) lucide.createIcons();
}

function openEditRoleModal(roleId) {
  state.pendingEditRoleId = String(roleId ?? '').trim();
  if (!state.pendingEditRoleId) return;

  ensureRoleEditModal();

  const role = getRoleById(state.pendingEditRoleId);
  const input = document.getElementById('role-edit-name');
  const msg = document.getElementById('role-edit-msg');

  if (input) input.value = role?.role_name ?? '';
  if (msg) msg.textContent = '';

  document.getElementById('role-edit-modal')?.classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
}

function closeEditRoleModal() {
  state.pendingEditRoleId = null;
  document.getElementById('role-edit-modal')?.classList.add('hidden');
}

async function confirmEditRole() {
  if (!state.pendingEditRoleId) return;

  const btn = document.getElementById('role-edit-save');
  const msg = document.getElementById('role-edit-msg');
  const input = document.getElementById('role-edit-name');

  const newName = input?.value?.trim().replace(/\s+/g, ' ');
  if (!newName) {
    if (msg) msg.textContent = 'Please enter a role name.';
    return;
  }

  const dup = (state.rolesDb || []).some(r =>
    String(r.role_id) !== String(state.pendingEditRoleId) &&
    String(r.role_name ?? '').trim().toLowerCase() === newName.toLowerCase()
  );
  if (dup) {
    if (msg) msg.textContent = 'Role name already exists.';
    return;
  }

  if (btn) btn.disabled = true;
  if (msg) msg.textContent = '';

  try {
    await updateRoleNameById(state.pendingEditRoleId, newName);
    await loadRoles();
    closeEditRoleModal();
  } catch (err) {
    console.error('confirmEditRole error:', err);
    if (msg) msg.textContent = 'Failed to update role.';
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function updateRoleNameById(roleId, roleName) {
  let lastErr = null;
  for (const make of UPDATE_ROLE_ENDPOINTS) {
    const ep = make(roleId);
    try {
      const resp = await apiRequest(ep.method, ep.url, { role_name: String(roleName) });
      if (resp && typeof resp === 'object' && resp.success === false) {
        throw new Error(resp.message || 'Update failed');
      }
      return resp;
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('Update failed');
}

/* =======================
   SOFT DELETE MODAL
======================= */
function ensureRoleSoftDeleteModal() {
  if (document.getElementById('role-softdel-modal')) return;

  const overlay = document.createElement('div');
  overlay.id = 'role-softdel-modal';
  overlay.className =
    'hidden fixed inset-0 z-[230] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm';

  overlay.innerHTML = `
    <div class="bg-white w-full max-w-md rounded-3xl shadow-2xl p-8">
      <h3 class="text-lg font-black text-slate-900 uppercase tracking-tight">Soft Delete Role</h3>
      <p class="text-sm text-slate-500 font-medium mt-2">
        This role will be moved to Deleted Roles.
      </p>

      <div class="mt-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
        <p class="text-[10px] font-black text-slate-400 uppercase">Role</p>
        <p id="role-softdel-name" class="text-sm font-black text-slate-900 truncate">—</p>
      </div>

      <p id="role-softdel-msg" class="text-xs font-bold text-slate-400 mt-3"></p>

      <div class="mt-8 flex gap-3 justify-end">
        <button id="role-softdel-cancel"
          class="px-6 py-3 bg-slate-100 text-slate-700 font-black rounded-xl text-xs uppercase hover:bg-slate-200 transition-all">
          Cancel
        </button>
        <button id="role-softdel-confirm"
          class="px-6 py-3 bg-slate-900 text-white font-black rounded-xl text-xs uppercase shadow-lg hover:bg-slate-800 transition-all">
          Delete
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  const close = () => closeSoftDeleteRoleModal();

  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  document.getElementById('role-softdel-cancel')?.addEventListener('click', close);
  document.getElementById('role-softdel-confirm')?.addEventListener('click', () => {
    confirmSoftDeleteRole().catch(() => {});
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const m = document.getElementById('role-softdel-modal');
      if (m && !m.classList.contains('hidden')) close();
    }
  });

  if (window.lucide) lucide.createIcons();
}

function openSoftDeleteRoleModal(roleId) {
  state.pendingSoftDeleteRoleId = String(roleId ?? '').trim();
  if (!state.pendingSoftDeleteRoleId) return;

  ensureRoleSoftDeleteModal();

  const role = getRoleById(state.pendingSoftDeleteRoleId);
  document.getElementById('role-softdel-name').textContent = role?.role_name ?? '—';
  document.getElementById('role-softdel-msg').textContent = '';

  document.getElementById('role-softdel-modal')?.classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
}

function closeSoftDeleteRoleModal() {
  state.pendingSoftDeleteRoleId = null;
  document.getElementById('role-softdel-modal')?.classList.add('hidden');
}

async function confirmSoftDeleteRole() {
  if (!state.pendingSoftDeleteRoleId) return;

  const btn = document.getElementById('role-softdel-confirm');
  const msg = document.getElementById('role-softdel-msg');

  if (btn) btn.disabled = true;
  if (msg) msg.textContent = '';

  try {
    await softDeleteRoleById(state.pendingSoftDeleteRoleId);
    await loadRoles();
    closeSoftDeleteRoleModal();
  } catch (err) {
    console.error('confirmSoftDeleteRole error:', err);
    if (msg) msg.textContent = 'This role cannot be deleted because it is currently assigned to one or more users.';
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function softDeleteRoleById(roleId) {
  let lastErr = null;
  for (const make of SOFT_DELETE_ROLE_ENDPOINTS) {
    const ep = make(roleId);
    try {
      const resp = await apiRequest(ep.method, ep.url);
      if (resp && typeof resp === 'object' && resp.success === false) {
        throw new Error(resp.message || 'Soft delete failed');
      }
      return resp;
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('Soft delete failed');
}

/* =======================
   RESTORE (no modal)
======================= */
async function restoreRole(roleId) {
  const id = String(roleId ?? '').trim();
  if (!id) return;

  try {
    await restoreRoleById(id);
    await loadRoles();
  } catch (err) {
    console.error('restoreRole error:', err);
    alert('Failed to restore role.');
  }
}

async function restoreRoleById(roleId) {
  let lastErr = null;
  for (const make of RESTORE_ROLE_ENDPOINTS) {
    const ep = make(roleId);
    try {
      const resp = await apiRequest(ep.method, ep.url);
      if (resp && typeof resp === 'object' && resp.success === false) {
        throw new Error(resp.message || 'Restore failed');
      }
      return resp;
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('Restore failed');
}

/* =======================
   EXPOSE for inline onclick
======================= */
window.openAddRoleModal = () => openAddRoleModal();
window.openEditRoleModal = (roleId) => openEditRoleModal(roleId);
window.openSoftDeleteRoleModal = (roleId) => openSoftDeleteRoleModal(roleId);
window.restoreRole = (roleId) => restoreRole(roleId);