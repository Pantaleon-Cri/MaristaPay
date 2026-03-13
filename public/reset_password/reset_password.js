const state = {
  error: "",
  success: "",
  isLoading: false,
};

function getToken() {
  const params = new URLSearchParams(window.location.search);
  return params.get("token") || "";
}

function renderReset() {
  const token = getToken();

  return `
  <div class="min-h-screen flex items-center justify-center bg-slate-50 p-4">
    <div class="w-full max-w-md bg-white rounded-[2rem] shadow-2xl p-10 relative overflow-hidden">
      <div class="absolute top-0 left-0 w-full h-2 bg-blue-600"></div>

      <div class="flex flex-col items-center mb-10">
        <img src="/assets/payment.png" class="w-12 h-12" />
        <h1 class="text-3xl font-black text-slate-800">MaristaPay</h1>
        <p class="text-xs uppercase tracking-[0.2em] text-slate-400">
          Notre Dame of Marbel University
        </p>
      </div>

      <h2 class="text-xl font-black text-slate-800 mb-2">Reset Password</h2>
      <p class="text-sm text-slate-400 mb-6">
        Enter your new password below.
      </p>

      ${
        !token
          ? `<div class="p-3 bg-yellow-50 text-yellow-700 text-xs font-bold rounded-xl mb-4">
               Missing reset token. Please use the link from your email.
             </div>`
          : ``
      }

      <form id="reset-form" class="space-y-6">
        <input
          id="password"
          type="password"
          placeholder="New password"
          required
          ${!token || state.isLoading ? "disabled" : ""}
          class="w-full px-4 py-4 bg-slate-50 border-2 rounded-2xl outline-none focus:border-blue-600 disabled:opacity-60"
        />

        <input
          id="confirm"
          type="password"
          placeholder="Confirm password"
          required
          ${!token || state.isLoading ? "disabled" : ""}
          class="w-full px-4 py-4 bg-slate-50 border-2 rounded-2xl outline-none focus:border-blue-600 disabled:opacity-60"
        />

        ${
          state.error
            ? `<div class="p-3 bg-red-50 text-red-600 text-xs font-bold rounded-xl">${state.error}</div>`
            : ""
        }

        ${
          state.success
            ? `<div class="p-3 bg-green-50 text-green-700 text-xs font-bold rounded-xl">${state.success}</div>`
            : ""
        }

        <button
          type="submit"
          ${!token || state.isLoading ? "disabled" : ""}
          class="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-2xl shadow-xl disabled:opacity-60 disabled:cursor-not-allowed"
        >
          ${state.isLoading ? "UPDATING..." : "RESET PASSWORD"}
        </button>

        <a href="/login/login.html"
           class="block text-center text-xs font-bold text-slate-500 hover:underline">
          Back to login
        </a>
      </form>
    </div>
  </div>
  `;
}

function handleReset(e) {
  e.preventDefault();

  const token = getToken();
  const password = document.getElementById("password")?.value || "";
  const confirm = document.getElementById("confirm")?.value || "";

  state.error = "";
  state.success = "";

  if (!token) {
    state.error = "Invalid or missing reset token. Please use the reset link from your email.";
    updateUI();
    return;
  }

  // ✅ Match your backend rule (auth.js uses >= 4)
  // You can keep 6 if you want stricter.
  if (password.length < 6) {
    state.error = "Password must be at least 6 characters";
    updateUI();
    return;
  }

  if (password !== confirm) {
    state.error = "Passwords do not match";
    updateUI();
    return;
  }

  state.isLoading = true;
  updateUI();

  // ✅ UPDATED endpoint:
  // Since your router is mounted: app.use('/api/login', authRouter)
  // Reset endpoint is: POST /api/login/reset-password
  fetch("/api/login/reset-password", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token, password }),
  })
    .then(async (res) => {
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.message || "Reset failed");
      return data;
    })
    .then((data) => {
      state.isLoading = false;
      state.success = data?.message || "Password updated successfully. You may now log in.";
      state.error = "";
      updateUI();

      // ✅ Auto redirect to login after success
      setTimeout(() => {
        window.location.href = "/login/login.html";
      }, 1500);
    })
    .catch((err) => {
      state.isLoading = false;
      state.success = "";
      state.error = err?.message || "Reset failed";
      updateUI();
    });
}

function updateUI() {
  const app = document.getElementById("app");
  if (!app) return;

  app.innerHTML = renderReset();

  const form = document.getElementById("reset-form");
  if (form) form.addEventListener("submit", handleReset);
}

document.addEventListener("DOMContentLoaded", updateUI);
