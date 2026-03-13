/**
 * init.js (UPDATED for Option A)
 * ✅ You removed inline onsubmit and added: <form id="account-form">
 * ✅ This file binds the account form via bindAccountForm()
 * ✅ Keeps everything else identical
 */

import { applyLoggedUserToUI, __toggleSidebarDesktop } from './sidebar.js';
import { loadRoles } from './roles.js';
import {
  loadStaff,
  ensureDeleteStaffModal,
  openDeleteStaffModal,
  confirmDeleteStaff,
  closeDeleteStaffModal,
  saveStaff,
} from './staff.js';
import {
  loadDepartments,
  bindAcademicPaginationEvents,
  setAcademicPage,
  openEditAcademic,
  saveAcademicUnit,
  toggleAcademicType,
} from './academic.js';
import {
  loadRemovedStudents,
  openRestoreStudentModal,
  confirmRestoreStudent,
  closeRestoreStudentModal,
} from './studentsRemoved.js';
import {
  ensureChangePasswordModal,
  openChangePasswordModal,
  confirmChangePasswordModal,
  closeChangePasswordModal,
  bindAccountForm,
  bindAccountEmailVerification, // ✅ ADDED
} from './accountPassword.js';
import { toggleModal } from './utils.js';

/* =======================
   Expose needed functions to window
   so inline onclick="..." still works
======================= */
window.toggleSidebar = toggleSidebar;
window.toggleModal = toggleModal;

// Staff
window.openDeleteStaffModal = openDeleteStaffModal;
window.confirmDeleteStaff = confirmDeleteStaff;
window.closeDeleteStaffModal = closeDeleteStaffModal;
window.saveStaff = saveStaff;

// Removed students
window.openRestoreStudentModal = openRestoreStudentModal;
window.confirmRestoreStudent = confirmRestoreStudent;
window.closeRestoreStudentModal = closeRestoreStudentModal;

// Academic
window.setAcademicPage = setAcademicPage;
window.openEditAcademic = openEditAcademic;
window.saveAcademicUnit = saveAcademicUnit;
window.toggleAcademicType = toggleAcademicType;

// Change password modal buttons (the modal uses these)
window.openChangePasswordModal = openChangePasswordModal;
window.confirmChangePasswordModal = confirmChangePasswordModal;
window.closeChangePasswordModal = closeChangePasswordModal;
window.__toggleSidebarDesktop = __toggleSidebarDesktop;
/* =======================
   INIT
======================= */
window.addEventListener('load', async () => {
  try {
    // Sidebar + user info
    applyLoggedUserToUI();

    // Pagination controls
    bindAcademicPaginationEvents();

    // Inject modals early (so they exist before any click)
    ensureDeleteStaffModal();
    ensureChangePasswordModal();

    // Load data
    await loadRoles();
    await loadStaff();
    await loadDepartments();
    await loadRemovedStudents();

    // ✅ Option A: bind account form by ID (NO inline onsubmit anymore)
    // Make sure your HTML form is:
    // <form id="account-form" ...>
    bindAccountForm();

    // ✅ ADDED: bind email send/verify UI
    bindAccountEmailVerification();
  } catch (e) {
    console.error('INIT error:', e);
  } finally {
    if (window.lucide) lucide.createIcons();
  }
  
});
