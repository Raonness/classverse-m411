"use strict";
document.addEventListener("DOMContentLoaded", async () => {
  const SUPABASE_URL = "https://uazwviifldjdqthizkem.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_dH0spM9Y7turVOM6fhkaZg_yfYGnTdB";
  const { createClient } = window.supabase || {};
  const topicList = document.getElementById("topicList");
  const adminDialog = document.getElementById("adminDialog");
  const adminPanel = document.getElementById("adminPanel");
  const adminError = document.getElementById("adminError");
  const topicError = document.getElementById("topicError");
  const topicType = document.getElementById("topicType");
  const pollOptions = document.getElementById("pollOptions");
  const pollOptionsLabel = document.getElementById("pollOptionsLabel");

  if (!createClient) {
    topicList.textContent = "ไม่สามารถโหลดระบบเชื่อมต่อได้ กรุณาลองใหม่ภายหลัง";
    return;
  }

  const client = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });

  const isAdmin = async () => {
    const { data: { user } } = await client.auth.getUser();
    if (!user) return false;
    const { data, error } = await client.from("classroom_admins")
      .select("user_id").eq("user_id", user.id).maybeSingle();
    return !error && Boolean(data);
  };

  const makeTopicCard = (topic) => {
    const card = document.createElement("article");
    card.className = "topic-card";
    const top = document.createElement("div");
    top.className = "topic-card__top";
    const tag = document.createElement("span");
    tag.className = "topic-tag";
    tag.textContent = topic.topic_type === "poll" ? "แบบโหวต" : "แสดงความคิดเห็น";
    const state = document.createElement("span");
    state.className = "topic-state";
    state.textContent = topic.status === "open" ? "เปิดรับความคิดเห็น" : "ปิดหัวข้อ";
    top.append(tag, state);
    const title = document.createElement("h3");
    title.textContent = topic.title;
    const description = document.createElement("p");
    description.textContent = topic.description || "ไม่มีรายละเอียดเพิ่มเติม";
    const footer = document.createElement("div");
    footer.className = "topic-card__footer";
    const note = document.createElement("span");
    note.textContent = "ระบบยืนยันตัวตนสมาชิกกำลังรอข้อมูลรายชื่อ 5 หลัก";
    footer.append(note);
    if (topic.status === "open") {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "text-button topic-action";
      button.textContent = "ร่วมแสดงความคิดเห็น";
      button.addEventListener("click", () => document.getElementById("verifyDialog").showModal());
      footer.append(button);
    }
    card.append(top, title, description, footer);
    return card;
  };

  const loadTopics = async () => {
    topicList.replaceChildren();
    const { data, error } = await client.from("stage_topics")
      .select("id,title,description,topic_type,poll_options,status,created_at")
      .order("created_at", { ascending: false });
    if (error) {
      const message = document.createElement("p");
      message.className = "board-loading";
      message.textContent = "โหลดหัวข้อไม่สำเร็จ กรุณารีเฟรชหน้าเว็บ";
      topicList.append(message);
      return;
    }
    if (!data.length) {
      const empty = document.createElement("article");
      empty.className = "topic-card topic-card--empty";
      const title = document.createElement("h3");
      title.textContent = "ยังไม่มีหัวข้อที่เปิดให้แสดงความคิดเห็น";
      const desc = document.createElement("p");
      desc.textContent = "เมื่อแอดมินสร้างหัวข้อ รายการจะปรากฏในพื้นที่นี้";
      empty.append(title, desc);
      topicList.append(empty);
      return;
    }
    data.forEach(topic => topicList.append(makeTopicCard(topic)));
  };

  const refreshAdminState = async () => {
    const allowed = await isAdmin();
    adminPanel.hidden = !allowed;
    document.getElementById("openAdminLogin").textContent = allowed ? "แอดมินออนไลน์" : "เข้าสู่ระบบแอดมิน ↗";
    return allowed;
  };

  document.getElementById("openAdminLogin").addEventListener("click", async () => {
    if (await refreshAdminState()) {
      adminPanel.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    adminError.textContent = "";
    adminDialog.showModal();
  });

  document.getElementById("adminSignIn").addEventListener("click", async () => {
    const email = document.getElementById("adminEmail").value.trim();
    const password = document.getElementById("adminPassword").value;
    adminError.textContent = "";
    if (!email || !password) {
      adminError.textContent = "กรุณากรอกอีเมลและรหัสผ่าน";
      return;
    }
    const { error } = await client.auth.signInWithPassword({ email, password });
    if (error) {
      adminError.textContent = "เข้าสู่ระบบไม่สำเร็จ กรุณาตรวจสอบข้อมูลบัญชี";
      return;
    }
    if (!(await isAdmin())) {
      await client.auth.signOut();
      adminError.textContent = "บัญชีนี้ยังไม่ได้รับสิทธิ์ผู้ดูแล Stage";
      return;
    }
    adminDialog.close();
    document.getElementById("adminPassword").value = "";
    await refreshAdminState();
  });

  document.getElementById("adminSignOut").addEventListener("click", async () => {
    await client.auth.signOut();
    await refreshAdminState();
  });

  topicType.addEventListener("change", () => {
    const isPoll = topicType.value === "poll";
    pollOptions.hidden = !isPoll;
    pollOptionsLabel.hidden = !isPoll;
  });

  document.getElementById("topicForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    topicError.textContent = "";
    if (!(await isAdmin())) {
      topicError.textContent = "เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่";
      await refreshAdminState();
      return;
    }
    const title = document.getElementById("topicTitle").value.trim();
    const description = document.getElementById("topicDescription").value.trim();
    const type = topicType.value;
    const options = pollOptions.value.split("\n").map(value => value.trim()).filter(Boolean);
    if (type === "poll" && options.length < 2) {
      topicError.textContent = "แบบโหวตต้องมีตัวเลือกอย่างน้อย 2 ข้อ";
      return;
    }
    const { data: { user } } = await client.auth.getUser();
    const { error } = await client.from("stage_topics").insert({
      title, description, topic_type: type,
      poll_options: type === "poll" ? options : [],
      status: document.getElementById("topicStatus").value,
      created_by: user.id
    });
    if (error) {
      topicError.textContent = "บันทึกหัวข้อไม่สำเร็จ กรุณาลองใหม่";
      return;
    }
    event.target.reset();
    pollOptions.hidden = true;
    pollOptionsLabel.hidden = true;
    await loadTopics();
  });

  await refreshAdminState();
  await loadTopics();
  client.auth.onAuthStateChange(() => {
    window.setTimeout(refreshAdminState, 0);
  });
});