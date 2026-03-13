const saveSettingsBtn = document.getElementById("saveSettingsBtn");
const runBackupBtn = document.getElementById("runBackupBtn");
const backupMessage = document.getElementById("backupMessage");
const backupTableBody = document.getElementById("backupTableBody");

const autoBackup = document.getElementById("autoBackup");
const frequency = document.getElementById("frequency");
const backupTime = document.getElementById("backupTime");
const keepFiles = document.getElementById("keepFiles");
const backupPath = document.getElementById("backupPath");

const logoutBtn = document.getElementById("logoutBtn");
const currentUserText = document.getElementById("currentUserText");

function redirectToLogin() {
  window.location.href = "/backup_management/backup_login.html";
}

function clearBackupClientAuth() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem("userData");
  localStorage.removeItem("authUser");
  localStorage.removeItem("backupUser");
  sessionStorage.clear();
}

function setMessage(text, color = "#374151") {
  if (!backupMessage) return;
  backupMessage.textContent = text;
  backupMessage.style.color = color;
}

async function checkBackupSession() {
  try {
    const res = await fetch("/api/backup/session", {
      method: "GET",
      headers: {
        "Content-Type": "application/json"
      }
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      clearBackupClientAuth();
      redirectToLogin();
      return null;
    }

    if (currentUserText && data.user) {
      currentUserText.textContent = `Logged in as: ${data.user.name} (${data.user.type})`;
    }

    // optional local marker for frontend only
    if (data.user) {
      localStorage.setItem("backupUser", JSON.stringify(data.user));
    }

    return data.user;
  } catch (error) {
    console.error("Session check failed:", error.message);
    clearBackupClientAuth();
    redirectToLogin();
    return null;
  }
}

async function handleUnauthorizedResponse(res) {
  if (res.status === 401) {
    clearBackupClientAuth();
    redirectToLogin();
    return true;
  }
  return false;
}

async function loadBackupSettings() {
  try {
    const res = await fetch("/api/backup/settings", {
      method: "GET",
      headers: {
        "Content-Type": "application/json"
      }
    });

    if (await handleUnauthorizedResponse(res)) return;
    if (!res.ok) throw new Error("Failed to load backup settings");

    const result = await res.json();
    const data = result.data || {};

    autoBackup.value = String(data.is_enabled ?? 1);
    frequency.value = data.frequency ?? "daily";
    backupTime.value = (data.backup_time || "00:00:00").slice(0, 5);
    keepFiles.value = data.keep_last_files ?? 30;
    backupPath.value = data.backup_path ?? "/home/maristapay/backup";
  } catch (error) {
    console.error("Error loading settings:", error.message);
    setMessage("Failed to load backup settings.", "red");
  }
}

async function saveBackupSettings() {
  try {
    const payload = {
      is_enabled: Number(autoBackup.value),
      frequency: frequency.value,
      backup_time: `${backupTime.value}:00`,
      keep_last_files: Number(keepFiles.value)
    };

    const res = await fetch("/api/backup/settings", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (await handleUnauthorizedResponse(res)) return;

    const data = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(data.message || "Failed to save settings");
    }

    setMessage(data.message || "Backup settings saved successfully.", "green");
    await loadBackupSettings();
  } catch (error) {
    setMessage(error.message, "red");
  }
}

async function runBackupNow() {
  try {
    setMessage("Running backup...", "#374151");

    const res = await fetch("/api/backup/run", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      }
    });

    if (await handleUnauthorizedResponse(res)) return;

    const data = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(data.message || "Backup failed");
    }

    setMessage(data.message || "Backup completed successfully.", "green");
    await loadBackupLogs();
  } catch (error) {
    setMessage(error.message, "red");
  }
}

async function loadBackupLogs() {
  try {
    const res = await fetch("/api/backup/history", {
      method: "GET",
      headers: {
        "Content-Type": "application/json"
      }
    });

    if (await handleUnauthorizedResponse(res)) return;
    if (!res.ok) throw new Error("Failed to load backup history");

    const result = await res.json();
    const logs = result.data || [];

    if (!logs.length) {
      backupTableBody.innerHTML = `
        <tr>
          <td colspan="5" class="empty-row">No backup records yet.</td>
        </tr>
      `;
      return;
    }

    backupTableBody.innerHTML = logs.map((log) => {
      const statusText = log.status || "Available";
      const statusClass =
        statusText.toLowerCase() === "available"
          ? "status-success"
          : "status-failed";

      const fileName = log.file_name || "";
      const fileSize = formatBytes(log.size || 0);

      return `
        <tr>
          <td>${escapeHtml(fileName)}</td>
          <td>${formatDate(log.created_at)}</td>
          <td>${fileSize}</td>
          <td class="${statusClass}">${escapeHtml(statusText)}</td>
          <td>
            <a class="download-link" href="/api/backup/download/${encodeURIComponent(fileName)}">Download</a>
          </td>
        </tr>
      `;
    }).join("");
  } catch (error) {
    console.error("Error loading logs:", error.message);
    backupTableBody.innerHTML = `
      <tr>
        <td colspan="5" class="empty-row">Failed to load backup records.</td>
      </tr>
    `;
  }
}

async function logoutBackupUser() {
  try {
    const res = await fetch("/api/backup/logout", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      }
    });

    let data = {};
    try {
      data = await res.json();
    } catch (_) {
      data = {};
    }

    clearBackupClientAuth();

    if (!res.ok || !data.success) {
      throw new Error(data.message || "Logout failed");
    }

    redirectToLogin();
  } catch (error) {
    clearBackupClientAuth();
    redirectToLogin();
  }
}

function formatBytes(bytes) {
  if (!bytes || bytes === 0) return "0 Bytes";

  const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));

  return `${(bytes / Math.pow(1024, i)).toFixed(2)} ${sizes[i]}`;
}

function formatDate(dateString) {
  if (!dateString) return "-";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString();
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

if (saveSettingsBtn) {
  saveSettingsBtn.addEventListener("click", saveBackupSettings);
}

if (runBackupBtn) {
  runBackupBtn.addEventListener("click", runBackupNow);
}

if (logoutBtn) {
  logoutBtn.addEventListener("click", logoutBackupUser);
}

document.addEventListener("DOMContentLoaded", async () => {
  const user = await checkBackupSession();
  if (!user) return;

  await loadBackupSettings();
  await loadBackupLogs();
});