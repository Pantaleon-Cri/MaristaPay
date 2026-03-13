import { apiRequest } from './api.js';
import { state } from './state.js';
import { getLoggedUserId } from './storage.js';

/* =======================
   CONFIG (ACCOUNT / PASSWORD)
   - Tries multiple endpoints
   - Tries multiple payload keys (password / user_password / new_password)
======================= */
const CHANGE_PASSWORD_ENDPOINTS = [
  // Option A
  (userId) => ({
    method: 'PATCH',
    url: `/api/users/${encodeURIComponent(userId)}/password`,
    // payload variants tried below
  }),

  // Option B
  (userId) => ({
    method: 'PATCH',
    url: `/api/users/password`,
  }),

  // Option C
  (userId) => ({
    method: 'PUT',
    url: `/api/users/${encodeURIComponent(userId)}`,
  }),
];

// Different backends name these differently
function buildPasswordPayloadVariants(userId, pw) {
  const idNum = Number(userId);

  return [
    // most common
    { password: pw },
    { new_password: pw },
    { user_password: pw },

    // common when endpoint requires id in body
    { user_id: idNum, password: pw },
    { user_id: idNum, new_password: pw },
    { user_id: idNum, user_password: pw },

    // sometimes they use id
    { id: idNum, password: pw },
    { id: idNum, new_password: pw },
    { id: idNum, user_password: pw },
  ];
}

/* =======================
   FRIENDLY ERROR MESSAGES (ADDED)
======================= */
function normalizeErrText(err) {
  const msg = String(err?.message || err || '').trim();
  return msg;
}

function friendlyMessageForEmailSend(err) {
  const msg = normalizeErrText(err).toLowerCase();

  // ✅ MOST IMPORTANT: detect 409 Conflict (duplicate)
  if (err?.status === 409) {
    return "Email already used.";
  }

  // ✅ fallback keyword detection (if backend doesn't use 409)
  if (
    msg.includes("already") && msg.includes("email") ||
    msg.includes("already used") ||
    msg.includes("already exists") ||
    msg.includes("duplicate") ||
    msg.includes("unique") ||
    msg.includes("constraint") ||
    msg.includes("taken")
  ) {
    return "Email already used.";
  }

  if (msg.includes("invalid email") || (msg.includes("email") && msg.includes("invalid"))) {
    return "Please enter a valid email address.";
  }
  if (msg.includes("already verified") || (msg.includes("already") && msg.includes("verified"))) {
    return "Your email is already verified.";
  }
  if (msg.includes("too many") || msg.includes("rate") || msg.includes("429")) {
    return "Too many requests. Please wait a bit and try again.";
  }
  if (msg.includes("unauthorized") || msg.includes("forbidden") || msg.includes("401") || msg.includes("403")) {
    return "Your session expired. Please log in again.";
  }

  return "Failed to send the verification code. Please try again.";
}


function friendlyMessageForEmailVerify(err) {
  const msg = normalizeErrText(err).toLowerCase();

  // Most common: wrong code
  if (
    msg.includes('wrong code') ||
    msg.includes('invalid code') ||
    msg.includes('incorrect code') ||
    (msg.includes('code') && msg.includes('invalid')) ||
    msg.includes('verification code is incorrect')
  ) {
    return 'Wrong verification code. Please try again.';
  }

  // Expired code
  if (msg.includes('expired') || (msg.includes('code') && msg.includes('expire'))) {
    return 'Verification code expired. Please request a new code.';
  }

  // No code / missing
  if (msg.includes('missing') && msg.includes('code')) {
    return 'Please enter the verification code.';
  }

  // Attempts / throttling
  if (msg.includes('too many') || msg.includes('rate') || msg.includes('429')) {
    return 'Too many attempts. Please wait a bit and try again.';
  }

  // Auth/session issues
  if (msg.includes('unauthorized') || msg.includes('forbidden') || msg.includes('401') || msg.includes('403')) {
    return 'Your session expired. Please log in again.';
  }

  return 'Verification failed. Please try again.';
}

function friendlyMessageForPasswordChange(err) {
  const msg = normalizeErrText(err).toLowerCase();

  if (msg.includes('weak') || msg.includes('password') && msg.includes('short')) {
    return 'Password is too weak. Please use a stronger password.';
  }
  if (msg.includes('same password') || (msg.includes('password') && msg.includes('same'))) {
    return 'New password must be different from your current password.';
  }
  if (msg.includes('unauthorized') || msg.includes('forbidden') || msg.includes('401') || msg.includes('403')) {
    return 'Your session expired. Please log in again.';
  }
  if (msg.includes('not found') || msg.includes('user') && msg.includes('not')) {
    return 'Account not found. Please check your Account ID.';
  }

  return 'Failed to update password. Please try again.';
}

/* =======================
   ACCOUNT INPUTS
======================= */
export function getAccountPasswordInputs() {
  const accIdEl = document.getElementById('acc-id');

  const currentEl =
    document.getElementById('acc-current-pass') ||
    document.getElementById('current-password') ||
    document.getElementById('acc-old-pass') ||
    document.getElementById('old-password');

  const newEl =
    document.getElementById('acc-new-pass') ||
    document.getElementById('new-password') ||
    document.getElementById('acc-pass') ||
    document.getElementById('password');

  const confirmEl =
    document.getElementById('acc-confirm-pass') ||
    document.getElementById('confirm-password') ||
    document.getElementById('acc-pass-confirm') ||
    document.getElementById('password-confirm');

  const userIdRaw = (accIdEl?.value ?? '').trim() || getLoggedUserId();

  return {
    userIdRaw,
    currentPassword: (currentEl?.value ?? '').trim(),
    newPassword: (newEl?.value ?? '').trim(),
    confirmPassword: (confirmEl?.value ?? '').trim(),
    currentEl,
    newEl,
    confirmEl,
  };
}

/* =======================
   CHANGE PASSWORD MODAL
======================= */
export function ensureChangePasswordModal() {
  if (document.getElementById('change-pass-modal')) return;

  if (!document.getElementById('change-pass-modal-styles')) {
    const style = document.createElement('style');
    style.id = 'change-pass-modal-styles';
    style.textContent = `
      .chgpw-overlay{
        position:fixed; inset:0; display:none; align-items:center; justify-content:center;
        background:rgba(2,6,23,.55); backdrop-filter:blur(4px);
        z-index:9999; padding:16px;
      }
      .chgpw-overlay.chgpw-open{display:flex;}
      .chgpw-card{
        width:min(560px,92vw); border-radius:18px; background:#fff;
        box-shadow:0 20px 60px rgba(2,6,23,.35); overflow:hidden;
        transform:translateY(6px) scale(.98); opacity:0;
        animation:chgpw-pop .18s ease-out forwards;
      }
      @keyframes chgpw-pop{to{transform:translateY(0) scale(1); opacity:1;}}
      .chgpw-head{
        display:flex; gap:12px; align-items:flex-start; padding:18px 18px 10px;
        background:linear-gradient(180deg, rgba(59,130,246,.10), rgba(59,130,246,0));
      }
      .chgpw-icon{
        width:44px; height:44px; border-radius:14px; display:grid; place-items:center;
        background:rgba(59,130,246,.12); color:rgb(37,99,235); flex:0 0 auto;
      }
      .chgpw-title{font-weight:900; font-size:16px; color:#0f172a; margin:0; line-height:1.2;}
      .chgpw-sub{margin:6px 0 0; font-size:12px; color:#475569; line-height:1.5;}
      .chgpw-x{
        margin-left:auto; border:0; background:transparent; cursor:pointer;
        padding:8px; border-radius:12px; color:#475569;
      }
      .chgpw-x:hover{background:rgba(15,23,42,.06);}
      .chgpw-body{padding:0 18px 16px;}
      .chgpw-meta{
        margin-top:10px; border:1px solid #e2e8f0; background:#f8fafc;
        border-radius:14px; padding:12px; display:grid; gap:10px;
      }
      .chgpw-row{display:flex; justify-content:space-between; gap:12px; font-size:12px; align-items:center;}
      .chgpw-label{color:#64748b; font-weight:800; text-transform:uppercase; font-size:10px; letter-spacing:.06em;}
      .chgpw-value{color:#0f172a; font-weight:900;}
      .chgpw-pill{
        padding:6px 10px; border-radius:999px; font-size:10px; font-weight:900;
        background:#e2e8f0; color:#0f172a; letter-spacing:.06em; text-transform:uppercase;
      }
      .chgpw-status{
        margin-top:10px;
        border-radius:14px;
        padding:10px 12px;
        font-size:12px;
        display:none;
        border:1px solid #e2e8f0;
        background:#fff;
        color:#0f172a;
        line-height:1.4;
        white-space:pre-line;
      }
      .chgpw-status.chgpw-show{display:block;}
      .chgpw-actions{padding:14px 18px 18px; display:flex; justify-content:flex-end; gap:10px;}
      .chgpw-btn{border:0; cursor:pointer; border-radius:14px; padding:10px 14px; font-size:12px; font-weight:900; letter-spacing:.02em;}
      .chgpw-cancel{background:#e2e8f0; color:#0f172a;}
      .chgpw-cancel:hover{background:#cbd5e1;}
      .chgpw-primary{background:#2563eb; color:#fff;}
      .chgpw-primary:hover{filter:brightness(.95);}
      .chgpw-primary:disabled{opacity:.6; cursor:not-allowed;}
      .chgpw-ok{background:#16a34a; color:#fff;}
      .chgpw-ok:hover{filter:brightness(.95);}
    `;
    document.head.appendChild(style);
  }

  const overlay = document.createElement('div');
  overlay.id = 'change-pass-modal';
  overlay.className = 'chgpw-overlay hidden';
  overlay.innerHTML = `
    <div class="chgpw-card" role="dialog" aria-modal="true" aria-labelledby="chgpw-title">
      <div class="chgpw-head">
        <div class="chgpw-icon">
          <i data-lucide="key-round" class="w-4 h-4"></i>
        </div>

        <div>
          <h3 id="chgpw-title" class="chgpw-title">Update password</h3>
          <p class="chgpw-sub">Please confirm you want to update the account password.</p>
        </div>

        <button class="chgpw-x" type="button" aria-label="Close" id="chgpw-close-btn">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>

      <div class="chgpw-body">
        <div class="chgpw-meta">
          <div class="chgpw-row">
            <span class="chgpw-label">User ID</span>
            <span class="chgpw-value" id="chgpw-user-id">—</span>
          </div>
          <div class="chgpw-row">
            <span class="chgpw-label">New password</span>
            <span class="chgpw-pill" id="chgpw-pw-mask">••••••</span>
          </div>
        </div>

        <div class="chgpw-status" id="chgpw-status"></div>
      </div>

      <div class="chgpw-actions">
        <button class="chgpw-btn chgpw-cancel" type="button" id="chgpw-cancel-btn">Cancel</button>
        <button class="chgpw-btn chgpw-primary" type="button" id="chgpw-confirm-btn">Confirm</button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  const close = () => closeChangePasswordModal();
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });
  document.getElementById('chgpw-close-btn')?.addEventListener('click', close);
  document.getElementById('chgpw-cancel-btn')?.addEventListener('click', close);
  document.getElementById('chgpw-confirm-btn')?.addEventListener('click', () => {
    confirmChangePasswordModal().catch(() => {});
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const m = document.getElementById('change-pass-modal');
      if (m && !m.classList.contains('hidden')) close();
    }
  });

  if (window.lucide?.createIcons) window.lucide.createIcons();
}

export function setChangePasswordStatus(message, kind = 'info') {
  const box = document.getElementById('chgpw-status');
  if (!box) return;

  box.textContent = message ?? '';
  box.classList.add('chgpw-show');

  if (kind === 'error') {
    box.style.borderColor = 'rgba(239,68,68,.35)';
    box.style.background = 'rgba(239,68,68,.06)';
  } else if (kind === 'success') {
    box.style.borderColor = 'rgba(22,163,74,.35)';
    box.style.background = 'rgba(22,163,74,.06)';
  } else if (kind === 'loading') {
    box.style.borderColor = 'rgba(37,99,235,.25)';
    box.style.background = 'rgba(37,99,235,.05)';
  } else {
    box.style.borderColor = '#e2e8f0';
    box.style.background = '#fff';
  }
}

export function clearChangePasswordStatus() {
  const box = document.getElementById('chgpw-status');
  if (!box) return;
  box.textContent = '';
  box.classList.remove('chgpw-show');
  box.style.borderColor = '#e2e8f0';
  box.style.background = '#fff';
}

export function openChangePasswordModal({ userId, newPassword, refs }) {
  ensureChangePasswordModal();

  state.pendingChangePassword = {
    userId: String(userId ?? '').trim(),
    newPassword: String(newPassword ?? ''),
    refs: refs || null,
  };

  const idEl = document.getElementById('chgpw-user-id');
  const maskEl = document.getElementById('chgpw-pw-mask');

  if (idEl) idEl.textContent = state.pendingChangePassword.userId || '—';
  if (maskEl) {
    const len = Math.max(4, Math.min(12, state.pendingChangePassword.newPassword.length || 6));
    maskEl.textContent = '•'.repeat(len);
  }

  clearChangePasswordStatus();

  const confirmBtn = document.getElementById('chgpw-confirm-btn');
  if (confirmBtn) {
    confirmBtn.disabled = false;
    confirmBtn.textContent = 'Confirm';
    confirmBtn.onclick = null;
    confirmBtn.classList.remove('chgpw-ok');
    confirmBtn.classList.add('chgpw-primary');
  }

  const modal = document.getElementById('change-pass-modal');
  if (!modal) return;

  modal.classList.remove('hidden');
  modal.classList.add('chgpw-open');

  if (window.lucide?.createIcons) window.lucide.createIcons();
}

export function closeChangePasswordModal() {
  state.pendingChangePassword = { userId: null, newPassword: null, refs: null };

  const modal = document.getElementById('change-pass-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('chgpw-open');
}

/* =======================
   MAIN CONFIRM HANDLER
======================= */
export async function confirmChangePasswordModal() {
  const userIdRaw = state.pendingChangePassword.userId;
  const newPassword = state.pendingChangePassword.newPassword;

  if (!userIdRaw || !/^\d+$/.test(String(userIdRaw))) {
    setChangePasswordStatus('Invalid Account ID. Please check your Account ID field.', 'error');
    return;
  }
  if (!newPassword) {
    setChangePasswordStatus('New password is empty. Please type a new password first.', 'error');
    return;
  }

  const btn = document.getElementById('chgpw-confirm-btn');
  if (btn) btn.disabled = true;

  try {
    setChangePasswordStatus('Updating password…', 'loading');

    const result = await changePasswordPlaintext(Number(userIdRaw), newPassword);

    // If backend replies but doesn't set success, still show what it returned.
    if (result && typeof result === 'object' && result.success === false) {
      throw new Error(result.message || 'Password update failed');
    }

    setChangePasswordStatus('Password updated successfully.', 'success');

    if (btn) {
      btn.disabled = false;
      btn.textContent = 'Done';
      btn.classList.remove('chgpw-primary');
      btn.classList.add('chgpw-ok');
      btn.onclick = () => closeChangePasswordModal();
    }

    const refs = state.pendingChangePassword.refs;
    if (refs?.currentEl) refs.currentEl.value = '';
    if (refs?.newEl) refs.newEl.value = '';
    if (refs?.confirmEl) refs.confirmEl.value = '';
  } catch (err) {
    // keep technical logs for dev
    console.error('confirmChangePasswordModal error:', err);

    // show user-friendly message only
    setChangePasswordStatus(friendlyMessageForPasswordChange(err), 'error');

    if (btn) {
      btn.disabled = false;
      btn.textContent = 'Confirm';
      btn.onclick = null;
    }
  }
}

/* =======================
   PASSWORD UPDATE (SMART FALLBACK)
======================= */
async function changePasswordPlaintext(userId, newPassword) {
  let lastErr = null;

  for (const makeEndpoint of CHANGE_PASSWORD_ENDPOINTS) {
    const ep = makeEndpoint(userId);

    // Try multiple payload variants for that endpoint
    const payloads = buildPasswordPayloadVariants(userId, newPassword);

    for (const payload of payloads) {
      try {
        const resp = await apiRequest(ep.method, ep.url, payload);

        // backend might return string or non-json → apiRequest may wrap {success:true}
        if (resp && typeof resp === 'object' && resp.success === false) {
          throw new Error(resp.message || 'Password update failed');
        }

        // Some APIs return { affectedRows: 0 } — treat as failure
        if (resp && typeof resp === 'object') {
          if ('affectedRows' in resp && Number(resp.affectedRows) === 0) {
            throw new Error('No rows updated');
          }
          if ('changedRows' in resp && Number(resp.changedRows) === 0) {
            // Not always an error, but usually means no update happened
            // We'll still allow it if success isn't false.
          }
        }

        return resp;
      } catch (err) {
        lastErr = err;
      }
    }
  }

  throw lastErr || new Error('Password update failed');
}

/* =======================
   ACCOUNT SUBMIT HANDLER
======================= */
export async function updateAccount(e) {
  e.preventDefault();

  const { userIdRaw, newPassword, confirmPassword, currentEl, newEl, confirmEl } =
    getAccountPasswordInputs();

  if (!userIdRaw) {
    openChangePasswordModal({
      userId: '',
      newPassword: '',
      refs: { currentEl, newEl, confirmEl },
    });
    setChangePasswordStatus('Missing Account ID. Please make sure Account ID is filled.', 'error');
    return;
  }

  if (!/^\d+$/.test(String(userIdRaw))) {
    openChangePasswordModal({
      userId: userIdRaw,
      newPassword: '',
      refs: { currentEl, newEl, confirmEl },
    });
    setChangePasswordStatus('Account ID must be numeric.', 'error');
    return;
  }

  if (!newPassword) {
    openChangePasswordModal({
      userId: userIdRaw,
      newPassword: '',
      refs: { currentEl, newEl, confirmEl },
    });
    setChangePasswordStatus('Please enter your new password.', 'error');
    newEl?.focus?.();
    return;
  }

  if (confirmEl && confirmPassword !== newPassword) {
    openChangePasswordModal({
      userId: userIdRaw,
      newPassword,
      refs: { currentEl, newEl, confirmEl },
    });
    setChangePasswordStatus('New password and confirm password do not match.', 'error');
    confirmEl?.focus?.();
    return;
  }

  openChangePasswordModal({
    userId: userIdRaw,
    newPassword,
    refs: { currentEl, newEl, confirmEl },
  });
}

/* =======================
   BIND ACCOUNT FORM
======================= */
export function bindAccountForm() {
  const accForm =
    document.getElementById('account-form') ||
    document.querySelector('form[data-account-form="true"]') ||
    document.querySelector('form#account');

  if (accForm && !accForm.__bound_updateAccount) {
    accForm.addEventListener('submit', updateAccount);
    accForm.__bound_updateAccount = true;
  }
}

/* =========================================================
   ✅ EMAIL VERIFICATION (ADDED)
   Uses your backend routes:
   - GET   /api/users/me
   - PATCH /api/users/me/email/send-code   body: { email }
   - PATCH /api/users/me/email/verify-code body: { code }
========================================================= */

function setEmailMsg(text, isError = false) {
  const msg = document.getElementById('email-msg');
  if (!msg) return;
  msg.textContent = text || '';
  msg.className = isError
    ? 'text-xs font-bold text-red-500'
    : 'text-xs font-bold text-slate-400';
}

function setEmailStatusUI(verified) {
  const status = document.getElementById('email-status');
  const pill = document.getElementById('email-status-pill');

  if (status) status.textContent = verified ? 'Verified' : 'Not verified';

  if (pill) {
    pill.classList.remove('hidden');
    if (verified) {
      pill.textContent = 'verified';
      pill.className =
        'text-[10px] font-black uppercase px-2 py-1 rounded-lg bg-green-100 text-green-700';
    } else {
      pill.textContent = 'unverified';
      pill.className =
        'text-[10px] font-black uppercase px-2 py-1 rounded-lg bg-yellow-100 text-yellow-700';
    }
  }
}

function isValidEmail(email) {
  const e = String(email || '').trim();

  // Practical RFC-ish email validation:
  // - local part: letters/digits and common specials
  // - domain: labels separated by dots
  // - TLD: letters only, 2-24 chars (prevents ".com2131")
  const re =
    /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,24}$/;

  return re.test(e);
}
/**
 * Load email + verified status into the UI
 * Requires backend session to be set (req.session.user_id at login)
 */
export async function loadAccountEmailUI() {
  const emailInput = document.getElementById('acc-email');
  if (!emailInput) return; // no email UI on this page

  try {
    setEmailMsg('Loading…');
    const resp = await apiRequest('GET', '/api/users/me');

    // Expecting { success:true, user:{ email, email_verified } }
    const u = resp?.user;
    if (!resp?.success || !u) {
      setEmailMsg('Unable to load account info. Please refresh and try again.', true);
      setEmailStatusUI(false);
      return;
    }

    emailInput.value = u.email || '';
    setEmailStatusUI(Boolean(u.email_verified));
    setEmailMsg('');
  } catch (err) {
    console.error('loadAccountEmailUI error:', err);
    setEmailMsg('Unable to load account info. Please refresh and try again.', true);
    setEmailStatusUI(false);
  }
}

async function sendEmailVerificationCode() {
  const emailInput = document.getElementById('acc-email');
  const sendBtn = document.getElementById('btn-send-email');

  if (!emailInput || !sendBtn) return;

  const email = (emailInput.value || '').trim();
  if (!isValidEmail(email)) {
    setEmailMsg('Please enter a valid email.', true);
    emailInput.focus?.();
    return;
  }

  sendBtn.disabled = true;
  const oldText = sendBtn.textContent;
  sendBtn.textContent = 'Sending…';

  try {
    setEmailMsg('Sending verification code…');
    const resp = await apiRequest('PATCH', '/api/users/me/email/send-code', { email });

    if (resp && typeof resp === 'object' && resp.success === false) {
      throw new Error(resp.message || 'Failed to send verification code');
    }

    setEmailStatusUI(false);
    setEmailMsg('Code sent. Check your email, then enter the code and click Verify.');
  } catch (err) {
    console.error('sendEmailVerificationCode error:', err);
    setEmailMsg(friendlyMessageForEmailSend(err), true);
  } finally {
    sendBtn.disabled = false;
    sendBtn.textContent = oldText || 'Send';
  }
}

async function verifyEmailCode() {
  // Optional UI (only works if you add these IDs)
  const codeInput =
    document.getElementById('acc-email-code') ||
    document.getElementById('email-code') ||
    document.getElementById('verify-code');

  const verifyBtn =
    document.getElementById('btn-verify-email') ||
    document.getElementById('verify-email-btn');

  if (!codeInput || !verifyBtn) {
    // if you haven't added the verify UI yet, guide through message
    setEmailMsg(
      'To verify, add an input with id="acc-email-code" and a button with id="btn-verify-email".',
      true
    );
    return;
  }

  const code = String(codeInput.value || '').trim();
  if (!code) {
    setEmailMsg('Please enter the verification code.', true);
    codeInput.focus?.();
    return;
  }

  verifyBtn.disabled = true;
  const oldText = verifyBtn.textContent;
  verifyBtn.textContent = 'Verifying…';

  try {
    setEmailMsg('Verifying code…');
    const resp = await apiRequest('PATCH', '/api/users/me/email/verify-code', { code });

    if (resp && typeof resp === 'object' && resp.success === false) {
      throw new Error(resp.message || 'Verification failed');
    }

    setEmailStatusUI(true);
    setEmailMsg('Email verified successfully.');
  } catch (err) {
    console.error('verifyEmailCode error:', err);
    setEmailStatusUI(false);
    setEmailMsg(friendlyMessageForEmailVerify(err), true);
  } finally {
    verifyBtn.disabled = false;
    verifyBtn.textContent = oldText || 'Verify';
  }
}

/**
 * Call this on page load for your settings/account page
 * It will:
 * - load current email status
 * - bind Send + Verify buttons
 */
export function bindAccountEmailVerification() {
  const emailInput = document.getElementById('acc-email');
  const sendBtn = document.getElementById('btn-send-email');

  if (!emailInput || !sendBtn) return;

  // load initial status from backend
  loadAccountEmailUI();

  // bind send
  if (!sendBtn.__bound_sendEmail) {
    sendBtn.addEventListener('click', (e) => {
      e.preventDefault();
      sendEmailVerificationCode().catch(() => {});
    });
    sendBtn.__bound_sendEmail = true;
  }

  // bind verify (only if UI exists)
  const verifyBtn =
    document.getElementById('btn-verify-email') ||
    document.getElementById('verify-email-btn');

  if (verifyBtn && !verifyBtn.__bound_verifyEmail) {
    verifyBtn.addEventListener('click', (e) => {
      e.preventDefault();
      verifyEmailCode().catch(() => {});
    });
    verifyBtn.__bound_verifyEmail = true;
  }
}
