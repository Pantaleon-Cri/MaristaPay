import { state } from './state.js';

export function toggleModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.toggle('hidden');

  const isNowHidden = modal?.classList?.contains('hidden');
  if (id === 'academic-modal' && isNowHidden) {
    state.editingAcademic = null;
    const nameEl = document.getElementById('acad-name');
    const abbrEl = document.getElementById('acad-abbr');
    if (nameEl) nameEl.value = '';
    if (abbrEl) abbrEl.value = '';
  }
}
