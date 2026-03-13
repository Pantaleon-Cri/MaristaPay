// sidebar.js
import { state } from './state.js';
import { getLoggedUser, getLoggedUserId } from './storage.js';

/**
 * Returns the "best available" logged user object.
 * Priority:
 *  1) window.__SESSION_USER__ (fresh from /api/users/me if you set it)
 *  2) localStorage user via getLoggedUser()
 */
function resolveUser() {
  return window.__SESSION_USER__ || getLoggedUser();
}

function buildFullName(user) {
  const fn =
    user?.user_firstname ??
    user?.user_firstName ??
    user?.first_name ??
    user?.firstname ??
    user?.firstName ??
    '';

  const ln =
    user?.user_lastname ??
    user?.user_lastName ??
    user?.last_name ??
    user?.lastname ??
    user?.lastName ??
    '';

  const full = `${fn} ${ln}`.trim();
  return full || user?.name || 'USER';
}

function resolveUserId(user) {
  const uid =
    user?.user_id ??
    user?.id ??
    user?.userId ??
    user?.userID ??
    (typeof getLoggedUserId === 'function' ? getLoggedUserId() : null);

  return uid != null ? String(uid) : '';
}

/**
 * Apply logged user info to UI.
 * - Name goes to #user-role
 * - Account name/id fields are filled if present
 * - Does NOT modify #user-role-label so "Administrator" stays hard-coded
 */
export function applyLoggedUserToUI() {
  const user = resolveUser();
  if (!user) return false;

  const fullName = buildFullName(user);

  // ✅ NAME goes here
  const sidebarNameEl = document.getElementById('user-rolee');
  if (sidebarNameEl) {
    sidebarNameEl.textContent = fullName;
  }

  // ✅ Populate account form name
  const accName = document.getElementById('acc-name');
  if (accName) {
    accName.value = fullName;
  }

  // ✅ Populate account form ID
  const accId = document.getElementById('acc-id');
  if (accId) {
    accId.value = resolveUserId(user);
  }

  return true;
}

/**
 * ✅ IMPORTANT:
 * Sometimes init.js calls applyLoggedUserToUI() before log_user.js finishes
 * fetching the session user. This helper retries a few times so the
 * name is applied once the session user becomes available.
 */
export async function applyLoggedUserToUIWithRetry({
  tries = 10,
  delayMs = 80,
} = {}) {
  for (let i = 0; i < tries; i++) {
    const ok = applyLoggedUserToUI();
    if (ok) return true;
    await new Promise(r => setTimeout(r, delayMs));
  }
  return false;
}

/**
 * Sidebar expand/collapse toggle for DESKTOP.
 * Uses:
 *  - state.sidebarExpanded if available
 *  - falls back to state.sidebarExpanded = true default
 */
export function __toggleSidebarDesktop() {
  // Use state if it has sidebarExpanded, otherwise create it
  if (typeof state.sidebarExpanded !== 'boolean') {
    state.sidebarExpanded = true;
  }

  state.sidebarExpanded = !state.sidebarExpanded;

  const sb = document.getElementById('sidebar');
  const icon = document.getElementById('sidebar-toggle-icon');
  if (!sb || !icon) return;

  sb.classList.toggle('sidebar-expanded', state.sidebarExpanded);
  sb.classList.toggle('sidebar-collapsed', !state.sidebarExpanded);

  icon.setAttribute(
    'data-lucide',
    state.sidebarExpanded ? 'chevron-left' : 'menu'
  );

  document
    .querySelectorAll('.sidebar-text')
    .forEach(t => t.classList.toggle('hidden', !state.sidebarExpanded));

  if (window.lucide) lucide.createIcons();
}

/**
 * ✅ Expose functions for pages that still call these via inline onclick or wrappers.
 */
window.applyLoggedUserToUI = applyLoggedUserToUI;
window.applyLoggedUserToUIWithRetry = applyLoggedUserToUIWithRetry;
window.__toggleSidebarDesktop = __toggleSidebarDesktop;