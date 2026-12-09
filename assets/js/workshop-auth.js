"use strict";
(() => {
  const script = document.currentScript;
  const root = new URL("../../", script.src);
  const area = new URL("customize/", root);
  const login = new URL("login.html", area);

  if (location.pathname === login.pathname) return;

  document.documentElement.classList.add("workshop-auth-pending");

  const redirectToLogin = () => {
    login.searchParams.set("returnTo", location.pathname + location.search + location.hash);
    location.replace(login.href);
  };

  function showAccessError(title, message) {
    document.documentElement.classList.remove("workshop-auth-pending");
    document.documentElement.classList.add("workshop-auth-denied");

    const main = document.createElement("main");
    main.className = "workshop-access-gate";
    const card = document.createElement("section");
    card.className = "workshop-access-card";
    card.setAttribute("role", "alert");

    const mark = document.createElement("span");
    mark.className = "workshop-access-mark";
    mark.textContent = "04";

    const kicker = document.createElement("p");
    kicker.className = "workshop-access-kicker";
    kicker.textContent = "CLASSVERSE · CATEGORY 04";

    const heading = document.createElement("h1");
    heading.textContent = title;

    const description = document.createElement("p");
    description.className = "workshop-access-message";
    description.textContent = message;

    const actions = document.createElement("div");
    actions.className = "workshop-access-actions";
    const link = document.createElement("a");
    link.className = "workshop-access-primary";
    link.href = login.href;
    link.textContent = "ไปหน้าเข้าสู่ระบบ";
    actions.append(link);

    card.append(mark, kicker, heading, description, actions);
    main.append(card);
    document.body.append(main);
  }

  async function start() {
    const config = window.CLASSROOM_CONFIG || {};
    if (!config.supabaseUrl || !config.supabaseAnonKey || !window.supabase?.createClient) {
      showAccessError("ระบบเข้าสู่ระบบยังไม่พร้อม", "ไม่สามารถโหลดการตั้งค่าการเข้าสู่ระบบได้ กรุณารีเฟรชหน้าเว็บหรือลองใหม่ภายหลัง");
      return;
    }

    const client = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });
    window.classroomAuthClient = client;

    try {
      const { data, error } = await client.auth.getSession();
      if (error) throw error;

      // Category 04 checks only for a valid signed-in session.
      // Do not call additional admin RPCs here; they can block valid users from opening sub-tools.
      if (!data.session) {
        redirectToLogin();
        return;
      }

      document.documentElement.classList.remove("workshop-auth-pending");
      document.documentElement.classList.add("workshop-auth-ready");

      client.auth.onAuthStateChange((event) => {
        if (event === "SIGNED_OUT") redirectToLogin();
      });
    } catch (error) {
      console.error("Category 04 session check failed", error);
      showAccessError("ตรวจสอบการเข้าสู่ระบบไม่สำเร็จ", "ไม่สามารถอ่านสถานะการเข้าสู่ระบบได้ กรุณารีเฟรชหน้าเว็บแล้วลองอีกครั้ง");
    }
  }

  start();
})();