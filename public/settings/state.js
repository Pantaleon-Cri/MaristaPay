/**
 * Shared app state to keep behavior identical to original settings.js
 */
export const state = {
  sidebarExpanded: true,
  selectedAcademicType: 'department',

  rolesDb: [],
  staffDb: [],
  departmentsDb: [],
  academicRowsDb: [],
  removedStudentsDb: [],

  editingAcademic: null,

  pendingDeleteStaffId: null,
  pendingRestoreStudentId: null,
  pendingChangePassword: { userId: null, newPassword: null, refs: null },

  academicPager: { page: 1, pageSize: 5 },
};
