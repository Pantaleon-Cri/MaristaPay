const state = {
  error: "",
  success: "",
  isLoading: false,
};

function renderForgotPassword() {
  return `
  <div class="min-h-screen flex items-center justify-center bg-slate-50 p-4">
    <div class="w-full max-w-md bg-white rounded-[2rem] shadow-2xl p-10 border border-white relative overflow-hidden">
      <div class="absolute top-0 left-0 w-full h-2 bg-blue-600"></div>

      <div class="flex flex-col items-center mb-10">
        <div>
          <img src="/assets/payment.png" class="w-12 h-12 text-white" alt="Logo">
        </div>
        <h1 class="text-3xl font-black text-slate-800 tracking-tight">MaristaPay</h1>
        <p class="text-slate-400 font-medium mt-1 uppercase text-xs tracking-[0.2em]">
          Notre Dame of Marbel University
        </p>
      </div>

      <div class="mb-6">
        <h2 class="text-xl font-black text-slate-800">Forgot Password</h2>
        <p class="text-slate-400 text-sm font-medium mt-1">
          Enter your email and we’ll send a password reset link.
        </p>
      </div>

      <form id="forgot-form" class="space-y-6">
        <!-- Email -->
        <div>
          <label class="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Email</label>
          <div class="relative mt-2">
            <input
              id="forgot-email"
              type="email"
              placeholder="you@ndmu.edu.ph"
              required
              class="w-full px-4 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-blue-600 focus:bg-white transition-all font-medium"
              value=""
            />
          </div>
        </div>

        ${
          state.error
            ? `<div class="p-3 bg-red-50 text-red-600 text-xs font-bold rounded-xl flex items-center gap-2">
                 <img src="/assets/alert-circle-svgrepo-com.svg" class="w-4 h-4" alt="Error Icon"/>
                 ${state.error}
               </div>`
            : ""
        }

        ${
          state.success
            ? `<div class="p-3 bg-green-50 text-green-700 text-xs font-bold rounded-xl flex items-center gap-2">
                 <span class="w-4 h-4 inline-flex items-center justify-center font-black">✓</span>
                 ${state.success}
               </div>`
            : ""
        }

        <button
          type="submit"
          class="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-2xl transition-all active:scale-[0.97] shadow-xl shadow-blue-200 flex justify-center items-center gap-2"
        >
          ${state.isLoading ? "SENDING..." : "SEND RESET LINK"}
        </button>

        <div class="pt-2">
          <a href="/login/login.html" class="block text-center text-xs font-bold text-slate-500 hover:text-blue-600 hover:underline">
            Back to login
          </a>
        </div>
      </form>
    </div>
  </div>
  `;
}

function handleForgotPassword(e) {
  e.preventDefault();

  const email = document.getElementById("forgot-email")?.value?.trim();

  state.error = "";
  state.success = "";

  if (!email) {
    state.error = "Please enter your email";
    state.isLoading = false;
    updateUI();
    return;
  }

  // simple email validation
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!emailOk) {
    state.error = "Please enter a valid email address";
    state.isLoading = false;
    updateUI();
    return;
  }

  state.isLoading = true;
  updateUI();

  // ✅ UPDATED endpoint to match server mount:
  // app.use('/api/login', authRouter)
  // => POST /api/login/forgot-password
  fetch("/api/login/forgot-password", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  })
    .then(async (res) => {
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.message || "Request failed");
      return data;
    })
    .then((data) => {
      state.isLoading = false;

      if (!data?.success) {
        state.error = data?.message || "Unable to process request";
        updateUI();
        return;
      }

      state.success = data?.message || "If your email exists, we sent a reset link.";
      updateUI();
    })
    .catch((err) => {
      console.error(err);
      state.isLoading = false;
      state.error = err?.message || "Server error, try again later";
      updateUI();
    });
}


function updateUI() {
  const app = document.getElementById("app");
  if (!app) return;

  app.innerHTML = renderForgotPassword();

  const form = document.getElementById("forgot-form");
  if (form) form.addEventListener("submit", handleForgotPassword);
}

document.addEventListener("DOMContentLoaded", updateUI);
