// -----------------------------
// STATIC LOGIN CHECK
// -----------------------------


window.onpageshow = function (event) {
  if (event.persisted) {
    window.location.reload();
  }
};

function logoutUser() {
  localStorage.clear();
  window.location.replace('/login/login.html');
}

window.addEventListener('pageshow', function (event) {
  const navEntry = window.performance.getEntriesByType("navigation")[0];
  if (event.persisted || (navEntry && navEntry.type === 'back_forward')) {
    window.location.replace('/login/login.html');
  }
});

// -----------------------------
// HARDCODED STATIC DATA
// -----------------------------
let activeSemesterId = 1;

const activeTermData = {
  semester_id: 1,
  semester: "1st Semester",
  year: "2025-2026"
};

let feesDb = [
  {
    fee_id: 1,
    fee_name: "Institutional Fee",
    fee_amount: 1500,
    role: "1"
  },
  {
    fee_id: 2,
    fee_name: "Library Fee",
    fee_amount: 750,
    role: "0"
  },
  {
    fee_id: 3,
    fee_name: "Athletic Fee",
    fee_amount: 500,
    role: "0"
  },
  {
    fee_id: 4,
    fee_name: "Leadership Fee",
    fee_amount: 1200,
    role: "1"
  }
];

// -----------------------------
// STATIC ACTIVE SEMESTER DISPLAY
// -----------------------------
function loadActiveSemester() {
  activeSemesterId = activeTermData.semester_id;

  const termEl = document.getElementById("active-term");
  if (termEl) {
    termEl.textContent = `${activeTermData.semester} • ${activeTermData.year}`;
  }
}

// -----------------------------
// RENDER FEES TABLE
// -----------------------------
function renderFees() {
  const tbody = document.getElementById('fee-table-body');
  if (!tbody) return;

  tbody.innerHTML = '';

  if (!Array.isArray(feesDb) || feesDb.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="4" class="py-16 sm:py-20 text-center text-slate-400 italic text-sm">
          No fees configured. Click "Add New Fee" to begin.
        </td>
      </tr>`;
    return;
  }

  feesDb.forEach((fee, index) => {
    let roleText = '-';
    if (fee.role === "1") roleText = "For Officer";
    else if (fee.role === "0") roleText = "For Non-Officer";

    tbody.innerHTML += `
      <tr class="hover:bg-slate-50/50 transition-colors">
        <td class="px-3 sm:px-6 py-3 sm:py-4 font-bold text-slate-800">${fee.fee_name}</td>
        <td class="px-3 sm:px-6 py-3 sm:py-4 font-mono font-bold text-blue-600">
          ₱${Number(fee.fee_amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
        </td>
        <td class="px-3 sm:px-6 py-3 sm:py-4 font-bold text-slate-800">${roleText}</td>
        <td class="px-3 sm:px-6 py-3 sm:py-4 text-right space-x-2">
          <button onclick="openFeeEditor(${index})" class="p-2 text-slate-400 hover:text-blue-600 transition-colors">
            <i data-lucide="edit-3" class="w-4 h-4"></i>
          </button>
          <button onclick="deleteFee(${fee.fee_id})" class="p-2 text-slate-400 hover:text-red-600 transition-colors">
            <i data-lucide="trash-2" class="w-4 h-4"></i>
          </button>
        </td>
      </tr>
    `;
  });

  if (window.lucide) lucide.createIcons();
}

// -----------------------------
// OPEN MODAL FOR ADD/EDIT
// -----------------------------
function openFeeEditor(index = -1) {
  const modal = document.getElementById('fee-editor-modal');
  if (!modal) return;

  const title = document.getElementById('fee-modal-title');
  const roleSelect = document.getElementById('fee-role-select');

  if (index > -1) {
    title.innerText = "Edit Institutional Fee";
    document.getElementById('edit-fee-index').value = index;
    document.getElementById('fee-name-input').value = feesDb[index].fee_name;
    document.getElementById('fee-amount-input').value = feesDb[index].fee_amount;
    roleSelect.value = String(feesDb[index].role);
  } else {
    title.innerText = "Add New Fee";
    document.getElementById('edit-fee-index').value = -1;
    document.getElementById('fee-name-input').value = "";
    document.getElementById('fee-amount-input').value = "";
    roleSelect.value = "1";
  }

  modal.classList.remove('hidden');
}

// -----------------------------
// CLOSE MODAL
// -----------------------------
function closeFeeEditor() {
  const modal = document.getElementById('fee-editor-modal');
  if (!modal) return;
  modal.classList.add('hidden');
}

// -----------------------------
// SAVE STATIC FEE
// -----------------------------
function saveFee() {
  const name = document.getElementById('fee-name-input').value.trim();
  const amount = parseFloat(document.getElementById('fee-amount-input').value);
  const role = document.getElementById('fee-role-select').value;
  const index = parseInt(document.getElementById('edit-fee-index').value);

  if (!name || isNaN(amount)) {
    return alert("Please enter valid fee name and amount");
  }

  if (index === -1) {
    const newFee = {
      fee_id: Date.now(),
      fee_name: name,
      fee_amount: amount,
      role: role
    };
    feesDb.push(newFee);
  } else {
    feesDb[index].fee_name = name;
    feesDb[index].fee_amount = amount;
    feesDb[index].role = role;
  }

  closeFeeEditor();
  renderFees();
}

// -----------------------------
// DELETE STATIC FEE
// -----------------------------
function deleteFee(fee_id) {
  if (!confirm("Are you sure you want to delete this fee?")) return;

  feesDb = feesDb.filter(fee => fee.fee_id !== fee_id);
  renderFees();
}

// -----------------------------
// LOAD STATIC FEES
// -----------------------------
function loadFees() {
  loadActiveSemester();
  renderFees();
}

// -----------------------------
// SIDEBAR TOGGLE
// -----------------------------
let sidebarExpanded = true;

function __toggleSidebarDesktop() {
  const sb = document.getElementById('sidebar');
  const icon = document.getElementById('sidebar-toggle-icon');
  if (!sb || !icon) return;

  sidebarExpanded = !sidebarExpanded;

  sb.classList.toggle('sidebar-expanded', sidebarExpanded);
  sb.classList.toggle('sidebar-collapsed', !sidebarExpanded);

  icon.setAttribute('data-lucide', sidebarExpanded ? 'chevron-left' : 'menu');

  document.querySelectorAll('.sidebar-text').forEach(t => {
    t.classList.toggle('hidden', !sidebarExpanded);
  });

  if (window.lucide) lucide.createIcons();
}

window.__toggleSidebarDesktop = __toggleSidebarDesktop;

// -----------------------------
// INIT
// -----------------------------
window.addEventListener("DOMContentLoaded", () => {
  loadFees();
});

// -----------------------------
// LOGOUT MODAL FUNCTIONS
// -----------------------------
function showLogoutModal() {
  document.getElementById('logout-confirm-modal').classList.remove('hidden');
}

function hideLogoutConfirmModal() {
  document.getElementById('logout-confirm-modal').classList.add('hidden');
}

function confirmLogout() {
  hideLogoutConfirmModal();
  window.location.href = "../login/login.html";
}