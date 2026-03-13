import { apiGet, apiPost, apiRequest } from './api.js';
import { escapeAttr, escapeHtml } from './dom.js';
import { state } from './state.js';
import { getRoleNameByUserRoleField } from './roles.js';
import { toggleModal } from './utils.js';

/* =======================
   CONFIG (STAFF DELETE)
======================= */
const DELETE_STAFF_ENDPOINTS = [
  (userId) => ({ method: 'DELETE', url: `/api/users/${encodeURIComponent(userId)}` }),
];

/* =======================
   STAFF ROLE UPDATE CONFIG
   (Adjust method/url/body if your backend differs)
======================= */
const UPDATE_STAFF_ROLE_ENDPOINTS = [
  (userId) => ({ method: 'PATCH', url: `/api/users/${encodeURIComponent(userId)}/role` }),
];

function isAdminUser(u) {
  const roleName = String(getRoleNameById(u?.role) || '').toLowerCase().trim();
  return roleName === 'admin';
}
/* =======================
   ROLE OPTIONS (FROM DB)
   We will fetch from /api/roles
   Expected: { success: true, roles: [{ role_id, role_name }] }
======================= */
async function loadRoles() {
  // cache roles so modal/select can use role_name but save role_id
  if (Array.isArray(state.rolesDb) && state.rolesDb.length) return state.rolesDb;

  const data = await apiGet('/api/roles');
  state.rolesDb = (data.success && Array.isArray(data.roles)) ? data.roles : [];
  return state.rolesDb;
}

function getRoleNameById(roleId) {
  const id = String(roleId ?? '');
  const r = (state.rolesDb || []).find(x => String(x.role_id) === id);
  return r?.role_name || '';
}

function buildRoleOptionsHtml(selectedRoleId) {
  const selectedId = String(selectedRoleId ?? '');
  const roles = Array.isArray(state.rolesDb) ? state.rolesDb : [];

  if (!roles.length) {
    return `<option value="">No roles found</option>`;
  }

  return [
    `<option value="">Select role</option>`,
    ...roles.map(r => {
      const val = String(r.role_id);
      const name = String(r.role_name ?? '');
      const selected = val === selectedId ? 'selected' : '';
      return `<option value="${escapeAttr(val)}" ${selected}>${escapeHtml(name)}</option>`;
    }),
  ].join('');
}

export async function loadStaff() {
  const tbody = document.getElementById('staff-table-body');
  if (!tbody) return;

  tbody.innerHTML = `
    <tr>
      <td colspan="4" class="px-8 py-6 text-slate-400 text-sm">Loading staff...</td>
    </tr>
  `;

  try {
    // Load roles first so role names render properly
    try {
      await loadRoles();
    } catch (e) {
      console.warn('loadRoles failed (role names may not render):', e);
      state.rolesDb = state.rolesDb || [];
    }

    const data = await apiGet('/api/users');
    state.staffDb = (data.success && Array.isArray(data.users)) ? data.users : [];
    renderStaff();
  } catch (err) {
    console.error('loadStaff error:', err);
    tbody.innerHTML = `
      <tr>
        <td colspan="4" class="px-8 py-6 text-red-400 text-sm">
          Failed to load staff. Check GET /api/users.
        </td>
      </tr>
    `;
  }
}

/* ---------- STAFF DELETE MODAL ---------- */
export function ensureDeleteStaffModal() {
  if (document.getElementById('delete-staff-modal')) return;

  if (!document.getElementById('delete-staff-modal-styles')) {
    const style = document.createElement('style');
    style.id = 'delete-staff-modal-styles';
    style.textContent = `
      .delstaff-overlay{
        position:fixed; inset:0; display:none; align-items:center; justify-content:center;
        background:rgba(2,6,23,.55); backdrop-filter:blur(4px);
        z-index:9999; padding:16px;
      }
      .delstaff-overlay.delstaff-open{display:flex;}
      .delstaff-card{
        width:min(520px,92vw); border-radius:18px; background:#fff;
        box-shadow:0 20px 60px rgba(2,6,23,.35); overflow:hidden;
        transform:translateY(6px) scale(.98); opacity:0;
        animation:delstaff-pop .18s ease-out forwards;
      }
      @keyframes delstaff-pop{to{transform:translateY(0) scale(1); opacity:1;}}
      .delstaff-head{display:flex; gap:12px; align-items:flex-start; padding:18px 18px 10px;
        background:linear-gradient(180deg, rgba(239,68,68,.10), rgba(239,68,68,0));
      }
      .delstaff-icon{width:44px; height:44px; border-radius:14px; display:grid; place-items:center;
        background:rgba(239,68,68,.12); color:rgb(220,38,38); flex:0 0 auto;
      }
      .delstaff-title{font-weight:900; font-size:16px; color:#0f172a; margin:0; line-height:1.2;}
      .delstaff-sub{margin:6px 0 0; font-size:12px; color:#475569; line-height:1.5;}
      .delstaff-body{padding:0 18px 16px;}
      .delstaff-meta{margin-top:10px; border:1px solid #e2e8f0; background:#f8fafc;
        border-radius:14px; padding:12px; display:grid; gap:6px;
      }
      .delstaff-row{display:flex; justify-content:space-between; gap:12px; font-size:12px;}
      .delstaff-label{color:#64748b; font-weight:800; text-transform:uppercase; font-size:10px; letter-spacing:.06em;}
      .delstaff-value{color:#0f172a; font-weight:800;}
      .delstaff-actions{padding:14px 18px 18px; display:flex; justify-content:flex-end; gap:10px;}
      .delstaff-btn{border:0; cursor:pointer; border-radius:14px; padding:10px 14px; font-size:12px; font-weight:900; letter-spacing:.02em;}
      .delstaff-cancel{background:#e2e8f0; color:#0f172a;}
      .delstaff-cancel:hover{background:#cbd5e1;}
      .delstaff-danger{background:#ef4444; color:#fff;}
      .delstaff-danger:hover{filter:brightness(.95);}
      .delstaff-danger:disabled{opacity:.6; cursor:not-allowed;}
      .delstaff-x{margin-left:auto; border:0; background:transparent; cursor:pointer; padding:8px; border-radius:12px; color:#475569;}
      .delstaff-x:hover{background:rgba(15,23,42,.06);}
    `;
    document.head.appendChild(style);
  }

  const overlay = document.createElement('div');
  overlay.id = 'delete-staff-modal';
  overlay.className = 'delstaff-overlay hidden';
  overlay.innerHTML = `
    <div class="delstaff-card" role="dialog" aria-modal="true" aria-labelledby="delstaff-title">
      <div class="delstaff-head">
        <div class="delstaff-icon">
          <i data-lucide="user-minus" class="w-5 h-5"></i>
        </div>
        <div>
          <h3 id="delstaff-title" class="delstaff-title">Remove staff/user?</h3>
          <p class="delstaff-sub">This action will permanently delete the staff/user record.</p>
        </div>
        <button class="delstaff-x" type="button" aria-label="Close" id="delete-staff-close-btn">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <div class="delstaff-body">
        <div class="delstaff-meta">
          <div class="delstaff-row">
            <span class="delstaff-label">Name</span>
            <span class="delstaff-value" id="delete-staff-name">—</span>
          </div>
          <div class="delstaff-row">
            <span class="delstaff-label">User ID</span>
            <span class="delstaff-value" id="delete-staff-id">—</span>
          </div>
        </div>
      </div>

      <div class="delstaff-actions">
        <button class="delstaff-btn delstaff-cancel" type="button" id="delete-staff-cancel-btn">Cancel</button>
        <button class="delstaff-btn delstaff-danger" type="button" id="delete-staff-confirm-btn">Delete</button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  const close = () => closeDeleteStaffModal();
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  document.getElementById('delete-staff-close-btn')?.addEventListener('click', close);
  document.getElementById('delete-staff-cancel-btn')?.addEventListener('click', close);
  document.getElementById('delete-staff-confirm-btn')?.addEventListener('click', () => {
    confirmDeleteStaff().catch(() => {});
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const m = document.getElementById('delete-staff-modal');
      if (m && !m.classList.contains('hidden')) close();
    }
  });

  lucide.createIcons();
}

export function openDeleteStaffModal(user_id) {
  state.pendingDeleteStaffId = String(user_id ?? '').trim();
  if (!state.pendingDeleteStaffId) return;

  // ✅ block opening delete modal for Admin
  const u = state.staffDb.find(x => String(x.user_id) === state.pendingDeleteStaffId);
  if (u && isAdminUser(u)) {
    alert('Admin accounts cannot be deleted.');
    state.pendingDeleteStaffId = null;
    return;
  }

  ensureDeleteStaffModal();

  const name = u ? `${u.user_firstname ?? ''} ${u.user_lastname ?? ''}`.trim() : state.pendingDeleteStaffId;

  const nameEl = document.getElementById('delete-staff-name');
  const idEl = document.getElementById('delete-staff-id');
  if (nameEl) nameEl.textContent = name || '—';
  if (idEl) idEl.textContent = state.pendingDeleteStaffId || '—';

  const modal = document.getElementById('delete-staff-modal');
  if (!modal) return;

  modal.classList.remove('hidden');
  modal.classList.add('delstaff-open');
  lucide.createIcons();
}

export function closeDeleteStaffModal() {
  state.pendingDeleteStaffId = null;
  const modal = document.getElementById('delete-staff-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('delstaff-open');
}

export async function confirmDeleteStaff() {
  if (!state.pendingDeleteStaffId) return;

  const btn = document.getElementById('delete-staff-confirm-btn');
  if (btn) btn.disabled = true;

  try {
    await deleteStaffById(state.pendingDeleteStaffId);
    await loadStaff();
  } catch (err) {
    console.error('confirmDeleteStaff error:', err);
    alert(
      'Failed to delete staff.\n\n' +
      'Make sure your backend has:\n' +
      'DELETE /api/users/:id\n'
    );
  } finally {
    if (btn) btn.disabled = false;
    closeDeleteStaffModal();
  }
}

async function deleteStaffById(userId) {
  let lastErr = null;

  for (const make of DELETE_STAFF_ENDPOINTS) {
    const ep = make(userId);
    try {
      const resp = await apiRequest(ep.method, ep.url);
      if (resp && typeof resp === 'object' && resp.success === false) {
        throw new Error(resp.message || 'Delete failed');
      }
      return resp;
    } catch (err) {
      lastErr = err;
    }
  }

  throw lastErr || new Error('Delete failed');
}

/* =======================
   EDIT ROLE MODAL (USES ROLE TABLE)
   - Dropdown shows role_name
   - value saved to users.role is role_id
======================= */
export function ensureEditStaffRoleModal() {
  if (document.getElementById('edit-staff-role-modal')) return;

  if (!document.getElementById('edit-staff-role-modal-styles')) {
    const style = document.createElement('style');
    style.id = 'edit-staff-role-modal-styles';
    style.textContent = `
      .editstaff-overlay{position:fixed; inset:0; z-index:10000; display:none; align-items:center; justify-content:center;
        background:rgba(2,6,23,.55); backdrop-filter:blur(4px); padding:16px;}
      .editstaff-overlay.editstaff-open{display:flex;}
      .editstaff-card{width:min(520px,92vw); border-radius:22px; background:#fff; box-shadow:0 20px 60px rgba(2,6,23,.35);
        overflow:hidden; transform:translateY(6px) scale(.98); opacity:0; animation:editstaff-pop .18s ease-out forwards;}
      @keyframes editstaff-pop{to{transform:translateY(0) scale(1); opacity:1;}}
      .editstaff-head{display:flex; gap:12px; align-items:flex-start; padding:18px 18px 10px;
        background:linear-gradient(180deg, rgba(59,130,246,.12), rgba(59,130,246,0));}
      .editstaff-icon{width:44px; height:44px; border-radius:14px; display:grid; place-items:center;
        background:rgba(59,130,246,.14); color:rgb(37,99,235); flex:0 0 auto;}
      .editstaff-title{font-weight:900; font-size:16px; color:#0f172a; margin:0; line-height:1.2;}
      .editstaff-sub{margin:6px 0 0; font-size:12px; color:#475569; line-height:1.5;}
      .editstaff-x{margin-left:auto; border:0; background:transparent; cursor:pointer; padding:8px; border-radius:12px; color:#475569;}
      .editstaff-x:hover{background:rgba(15,23,42,.06);}
      .editstaff-body{padding:0 18px 16px;}
      .editstaff-meta{margin-top:10px; border:1px solid #e2e8f0; background:#f8fafc; border-radius:14px; padding:12px; display:grid; gap:10px;}
      .editstaff-row{display:flex; justify-content:space-between; gap:12px; font-size:12px;}
      .editstaff-label{color:#64748b; font-weight:800; text-transform:uppercase; font-size:10px; letter-spacing:.06em;}
      .editstaff-value{color:#0f172a; font-weight:900;}
      .editstaff-select{width:100%; margin-top:8px; padding:10px 12px; border-radius:14px; border:1px solid #e2e8f0; background:#fff;
        font-weight:800; font-size:12px; outline:none;}
      .editstaff-msg{font-size:12px; font-weight:800; color:#64748b; margin-top:8px;}
      .editstaff-actions{padding:14px 18px 18px; display:flex; justify-content:flex-end; gap:10px;}
      .editstaff-btn{border:0; cursor:pointer; border-radius:14px; padding:10px 14px; font-size:12px; font-weight:900; letter-spacing:.02em;}
      .editstaff-cancel{background:#e2e8f0; color:#0f172a;}
      .editstaff-cancel:hover{background:#cbd5e1;}
      .editstaff-save{background:#2563eb; color:#fff;}
      .editstaff-save:hover{filter:brightness(.95);}
      .editstaff-save:disabled{opacity:.6; cursor:not-allowed;}
    `;
    document.head.appendChild(style);
  }

  const overlay = document.createElement('div');
  overlay.id = 'edit-staff-role-modal';
  overlay.className = 'editstaff-overlay hidden';
  overlay.innerHTML = `
    <div class="editstaff-card" role="dialog" aria-modal="true" aria-labelledby="editstaff-title">
      <div class="editstaff-head">
        <div class="editstaff-icon">
          <i data-lucide="pencil" class="w-5 h-5"></i>
        </div>
        <div>
          <h3 id="editstaff-title" class="editstaff-title">Edit staff role</h3>
          <p class="editstaff-sub">Dropdown shows role name, but saves role ID.</p>
        </div>
        <button class="editstaff-x" type="button" aria-label="Close" id="edit-staff-close-btn">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <div class="editstaff-body">
        <div class="editstaff-meta">
          <div class="editstaff-row">
            <span class="editstaff-label">Name</span>
            <span class="editstaff-value" id="edit-staff-name">—</span>
          </div>

          <div class="editstaff-row">
            <span class="editstaff-label">User ID</span>
            <span class="editstaff-value" id="edit-staff-id">—</span>
          </div>

          <div>
            <span class="editstaff-label">Role</span>
            <select id="edit-staff-role" class="editstaff-select">
              <option value="">Loading roles...</option>
            </select>
            <div id="edit-staff-msg" class="editstaff-msg"></div>
          </div>
        </div>
      </div>

      <div class="editstaff-actions">
        <button class="editstaff-btn editstaff-cancel" type="button" id="edit-staff-cancel-btn">Cancel</button>
        <button class="editstaff-btn editstaff-save" type="button" id="edit-staff-save-btn">Save</button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  const close = () => closeEditStaffRoleModal();
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  document.getElementById('edit-staff-close-btn')?.addEventListener('click', close);
  document.getElementById('edit-staff-cancel-btn')?.addEventListener('click', close);
  document.getElementById('edit-staff-save-btn')?.addEventListener('click', () => {
    confirmEditStaffRole().catch(() => {});
  });

  const roleSel = () => document.getElementById('edit-staff-role');


  const applyOtherVisibility = () => {
    const sel = roleSel();
    const wrap = otherWrap();
    const input = otherInput();
    if (!sel || !wrap || !input) return;

    if (sel.value === OTHER_ROLE_VALUE) {
      wrap.classList.add('show');
      input.focus();
    } else {
      wrap.classList.remove('show');
      input.value = '';
    }
  };

  const selEl = roleSel();
  if (selEl && !selEl.__otherBound) {
    selEl.addEventListener('change', applyOtherVisibility);
    selEl.__otherBound = true;
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const m = document.getElementById('edit-staff-role-modal');
      if (m && !m.classList.contains('hidden')) close();
    }
  });

  lucide.createIcons();
}

export async function openEditStaffRoleModal(user_id) {
  state.pendingEditStaffId = String(user_id ?? '').trim();
  if (!state.pendingEditStaffId) return;

  ensureEditStaffRoleModal();

  // ensure roles loaded from DB, then fill select with role_name but value=role_id
  try {
    await loadRoles();
  } catch (e) {
    console.error('Failed to load roles for modal:', e);
    state.rolesDb = [];
  }

  const u = state.staffDb.find(x => String(x.user_id) === state.pendingEditStaffId);
  const name = u ? `${u.user_firstname ?? ''} ${u.user_lastname ?? ''}`.trim() : state.pendingEditStaffId;

  const nameEl = document.getElementById('edit-staff-name');
  const idEl = document.getElementById('edit-staff-id');
  const roleEl = document.getElementById('edit-staff-role');
  const msgEl = document.getElementById('edit-staff-msg');

  if (nameEl) nameEl.textContent = name || '—';
  if (idEl) idEl.textContent = state.pendingEditStaffId || '—';
  if (msgEl) msgEl.textContent = '';

  // IMPORTANT:
  // users.role column contains role_id (but stored as varchar)
  const currentRoleId = (u?.role != null) ? String(u.role) : '';

  if (roleEl) {
    roleEl.innerHTML = buildRoleOptionsHtml(currentRoleId);
    roleEl.value = currentRoleId || '';
  }

  const modal = document.getElementById('edit-staff-role-modal');
  if (!modal) return;

  modal.classList.remove('hidden');
  modal.classList.add('editstaff-open');
  lucide.createIcons();
}

export function closeEditStaffRoleModal() {
  state.pendingEditStaffId = null;
  const modal = document.getElementById('edit-staff-role-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('editstaff-open');
}

export async function confirmEditStaffRole() {
  if (!state.pendingEditStaffId) return;

  const btn = document.getElementById('edit-staff-save-btn');
  const msgEl = document.getElementById('edit-staff-msg');
  const roleEl = document.getElementById('edit-staff-role');

  const newRoleId = roleEl?.value?.trim();

  if (!newRoleId) {
    if (msgEl) msgEl.textContent = 'Please select a role.';
    return;
  }

  // role_id is INT in roles table, but users.role is varchar(50)
  // still validate it is numeric before sending
  if (!/^\d+$/.test(newRoleId)) {
    if (msgEl) msgEl.textContent = 'Role ID must be numeric.';
    return;
  }

  if (btn) btn.disabled = true;
  if (msgEl) msgEl.textContent = '';

  try {
    await updateStaffRoleById(state.pendingEditStaffId, newRoleId);
    await loadStaff(); // re-renders using role_name in frontend
    closeEditStaffRoleModal();
  } catch (err) {
    console.error('confirmEditStaffRole error:', err);
    if (msgEl) msgEl.textContent = 'Failed to update role. Check PATCH /api/users/:id';
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function updateStaffRoleById(userId, roleId) {
  let lastErr = null;

  for (const make of UPDATE_STAFF_ROLE_ENDPOINTS) {
    const ep = make(userId);
    try {
      // Backend should update users.role = roleId (string is OK)
      // If your backend expects { role_id: roleId } change below.
      const resp = await apiRequest(ep.method, ep.url, { role: String(roleId) });

      if (resp && typeof resp === 'object' && resp.success === false) {
        throw new Error(resp.message || 'Update role failed');
      }
      return resp;
    } catch (err) {
      lastErr = err;
    }
  }

  throw lastErr || new Error('Update role failed');
}

/* ---------- STAFF TABLE RENDER ---------- */
function renderStaff() {
  const tbody = document.getElementById('staff-table-body');
  if (!tbody) return;

  if (!state.staffDb.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="4" class="px-8 py-6 text-slate-400 text-sm">No staff records yet.</td>
      </tr>
    `;
    lucide.createIcons();
    return;
  }

  tbody.innerHTML = state.staffDb.map(u => {
    const fullName = `${u.user_firstname ?? ''} ${u.user_lastname ?? ''}`.trim();

    // u.role is role_id (stored as varchar). We display role_name.
    const roleName =
      getRoleNameById(u.role) ||
      getRoleNameByUserRoleField(u.role) ||
      `Role #${escapeHtml(String(u.role ?? ''))}`;

    // ✅ block delete UI for Admin role
    const roleNameLower = String(roleName || '').toLowerCase().trim();
    const isAdmin = roleNameLower === 'admin';

    return `
      <tr class="hover:bg-slate-50/50 transition-colors">
        <td class="px-8 py-4 font-bold text-slate-800">${escapeHtml(fullName)}</td>
        <td class="px-8 py-4 font-mono text-xs text-blue-600">${escapeHtml(u.user_id)}</td>
        <td class="px-8 py-4">
          <span class="px-3 py-1 bg-slate-100 text-slate-600 text-[10px] font-black uppercase rounded-full">
            ${escapeHtml(roleName)}
          </span>
        </td>

        <td class="px-8 py-4 text-right space-x-2">
          <button
            class="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-slate-900/5 text-slate-700 hover:bg-slate-900/10 transition"
            title="Edit role"
            onclick="openEditStaffRoleModal('${escapeAttr(u.user_id)}')"
          >
            <i data-lucide="pencil" class="w-4 h-4"></i>
          </button>

          ${
            isAdmin
              ? `
                <button
                  class="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-slate-200 text-slate-400 cursor-not-allowed"
                  title="Admin accounts cannot be deleted"
                  type="button"
                  disabled
                >
                  <i data-lucide="lock" class="w-4 h-4"></i>
                </button>
              `
              : `
                <button
                  class="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 transition"
                  title="Remove staff"
                  onclick="openDeleteStaffModal('${escapeAttr(u.user_id)}')"
                >
                  <i data-lucide="user-minus" class="w-4 h-4"></i>
                </button>
              `
          }
        </td>
      </tr>
    `;
  }).join('');

  lucide.createIcons();
}

/* ---------- EXPOSE FUNCTIONS FOR onclick ---------- */
window.openDeleteStaffModal = openDeleteStaffModal;
window.openEditStaffRoleModal = (userId) => openEditStaffRoleModal(userId);

/* ---------- CREATE STAFF ---------- */
export async function saveStaff() {
  const fullname = document.getElementById('staff-name')?.value?.trim();
  const userIdRaw = document.getElementById('staff-id')?.value?.trim();
  const roleIdRaw = document.getElementById('staff-role')?.value;
  const password = document.getElementById('staff-pass')?.value;

  if (!fullname || !userIdRaw || !roleIdRaw || !password) {
    alert('Please complete all staff fields.');
    return;
  }

  if (!/^\d+$/.test(userIdRaw)) {
    alert('User ID must be numeric because user_id is INT in your database.');
    return;
  }

  // role must be numeric role_id (will be stored in users.role varchar)
  if (!/^\d+$/.test(String(roleIdRaw))) {
    alert('Please select a valid role.');
    return;
  }

  try {
    await apiPost('/api/users', {
      user_id: Number(userIdRaw),
      fullname,
      password,
      role: String(roleIdRaw), // ✅ store role_id, not role_name
    });

    await loadStaff();
    toggleModal('staff-modal');

    document.getElementById('staff-name').value = '';
    document.getElementById('staff-id').value = '';
    document.getElementById('staff-pass').value = '';
    document.getElementById('staff-role').value = '';
  } catch (err) {
    console.error('saveStaff error:', err);
    alert(
      'Failed to create staff.\n\nMost common causes:\n' +
      '- POST /api/users field names mismatch (must be user_id, fullname, password, role)\n' +
      '- user_id already exists\n'
    );
  }
}