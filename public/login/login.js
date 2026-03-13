/**
 * STATIC LOGIN PAGE (UI/UX DEMO ONLY)
 *
 * - No API
 * - No state
 * - No dynamic rendering
 * - No localStorage
 * - No authentication
 * - Pure static UI
 *
 * Clicking LOGIN simply redirects to dashboard.
 */

document.addEventListener("DOMContentLoaded", function () {

  const app = document.getElementById("app");

  app.innerHTML = `
  <div class="min-h-screen flex items-center justify-center bg-slate-50 p-4">
    <div class="w-full max-w-md bg-white rounded-[2rem] shadow-2xl p-10 border border-white relative overflow-hidden">

      <div class="absolute top-0 left-0 w-full h-2 bg-blue-600"></div>

      <div class="flex flex-col items-center mb-10">

        <img src="/assets/payment.png" class="w-12 h-12 mb-3"/>

        <h1 class="text-3xl font-black text-slate-800 tracking-tight">
          MaristaPay
        </h1>

        <p class="text-slate-400 font-medium mt-1 uppercase text-xs tracking-[0.2em]">
          Notre Dame of Marbel University
        </p>
      </div>

      <form id="login-form" class="space-y-6">

        <!-- User ID -->
        <div>
          <label class="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">
            User Identification
          </label>

          <div class="relative mt-2">
            <img src="/assets/user-svgrepo-com.svg"
              class="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5"/>

            <input
              type="text"
              placeholder="Enter ID"
              class="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-blue-600 focus:bg-white transition-all font-medium"
            />
          </div>
        </div>

        <!-- Password -->
        <div>
          <label class="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">
            Password
          </label>

          <div class="relative mt-2">
            <img src="/assets/lock-password-svgrepo-com.svg"
              class="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5"/>

            <input
              type="password"
              placeholder="••••••••"
              class="w-full pl-12 pr-12 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-blue-600 focus:bg-white transition-all font-medium"
            />
          </div>

          <div class="mt-2 flex justify-start">
            <a
              href="/forgot_pass/forgot_pass.html"
              class="text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline"
            >
              Forgot password?
            </a>
          </div>
        </div>

        <button
          type="submit"
          class="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-2xl transition-all active:scale-[0.97] shadow-xl shadow-blue-200 flex justify-center items-center gap-2"
        >
          LOGIN
        </button>

      </form>

    </div>
  </div>
  `;

  // Static redirect for UI demo
  const form = document.getElementById("login-form");

  form.addEventListener("submit", function(e){
    e.preventDefault();

    // simply redirect
    window.location.href = "../dashboard/dashboard.html";
  });

});