"use strict";
(() => {
  const script = document.currentScript;
  const root = new URL("../", script.src);
  const area = new URL("customize/", root);
  const fallback = new URL("index.html", area);
  const params = new URLSearchParams(location.search);

  const $ = (id) => document.getElementById(id);
  const form = $("workshopLoginForm");
  const email = $("workshopEmail");
  const password = $("workshopPassword");
  const submit = $("workshopLoginSubmit");
  const notice = $("workshopLoginNotice");
  const signOut = $("workshopSignOut");

  function destination() {
    const requested = params.get("returnTo") || fallback.pathname;
    const loginPath = new URL("login.html", area).pathname;

    if (!requested.startsWith(area.pathname) || requested.startsWith(loginPath)) {
      return fallback.href;
    }

    return new URL(requested, location.origin).href;
  }

  function showMessage(message, isError = false) {
    notice.textContent = message;
    notice.dataset.state = isError ? "error" : "info";
  }

  async function initialize() {
    const config = window.CLASSROOM_CONFIG || {};
    if (!config.supabaseUrl || !config.supabaseAnonKey || !window.supabase?.createClient) {
      showMessage("ระบบเข้าสู่ระบบยังไม่พร้อมใช้งาน กรุณาลองใหม่ภายหลัง", true);
      submit.disabled = true;
      return;
    }

    const client = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });
    window.classroomAuthClient = client;

    try {
      const { data, error } = await client.auth.getSession();
      if (error) throw error;

      if (data.session) {
        location.replace(destination());
        return;
      }
    } catch (error) {
      showMessage("ตรวจสอบสถานะบัญชีไม่สำเร็จ: " + error.message, true);
    }

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (submit.disabled) return;

      submit.disabled = true;
      submit.textContent = "กำลังเข้าสู่ระบบ…";
      showMessage("กำลังตรวจสอบบัญชี");

      try {
        const { error } = await client.auth.signInWithPassword({
          email: email.value.trim(),
          password: password.value
        });
        if (error) throw error;

        // Successful sign-in is the only gate for Category 04.
        // Return directly to the originally requested sub-tool.
        location.replace(destination());
      } catch (error) {
        showMessage(error.message || "เข้าสู่ระบบไม่สำเร็จ กรุณาตรวจสอบข้อมูลแล้วลองอีกครั้ง", true);
        submit.disabled = false;
        submit.textContent = "เข้าสู่ระบบ";
      }
    });

    signOut.addEventListener("click", async () => {
      signOut.disabled = true;
      const { error } = await client.auth.signOut();
      signOut.disabled = false;

      if (error) {
        showMessage("ออกจากระบบไม่สำเร็จ: " + error.message, true);
      } else {
        signOut.hidden = true;
        showMessage("ออกจากระบบแล้ว สามารถเข้าสู่ระบบด้วยบัญชีอื่นได้");
      }
    });
  }

  initialize();
})();