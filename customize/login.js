"use strict";
(() => {
 const script=document.currentScript,root=new URL("../",script.src),area=new URL("customize/",root),fallback=new URL("index.html",area),params=new URLSearchParams(location.search);
 const $=id=>document.getElementById(id),form=$("workshopLoginForm"),email=$("workshopEmail"),password=$("workshopPassword"),submit=$("workshopLoginSubmit"),notice=$("workshopLoginNotice"),signOut=$("workshopSignOut");
 function target(){const p=params.get("returnTo")||fallback.pathname;if(!p.startsWith(area.pathname)||p.startsWith(new URL("login.html",area).pathname))return fallback.href;return new URL(p,location.origin).href}
 function say(s,error=false){notice.textContent=s;notice.dataset.state=error?"error":"info"}
 async function init(){
  const cfg=window.CLASSROOM_CONFIG||{};if(!cfg.supabaseUrl||!cfg.supabaseAnonKey||!window.supabase?.createClient){say("ระบบเข้าสู่ระบบยังไม่พร้อมใช้งาน กรุณาลองใหม่ภายหลัง",true);submit.disabled=true;return}
  const db=window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});window.classroomAuthClient=db;
  const checkAdmin=async()=>{const {error}=await db.rpc("seatmap_admin_requests");if(!error)return true;if(/admin only|permission denied|not authorized|42501/i.test(String(error.message||"")))return false;throw error};
  try{const {data,error}=await db.auth.getSession();if(error)throw error;if(data.session){if(await checkAdmin()){location.replace(target());return}say("บัญชีที่เข้าสู่ระบบอยู่ยังไม่ได้รับสิทธิ์ Admin สามารถเปลี่ยนไปใช้บัญชีผู้ดูแลได้",true);signOut.hidden=false}}catch(e){say("ตรวจสอบสถานะบัญชีไม่สำเร็จ: "+e.message,true)}
  form.addEventListener("submit",async e=>{e.preventDefault();if(submit.disabled)return;submit.disabled=true;submit.textContent="กำลังตรวจสอบ…";say("กำลังเข้าสู่ระบบและตรวจสอบสิทธิ์ผู้ดูแล");
   try{const {data,error}=await db.auth.signInWithPassword({email:email.value.trim(),password:password.value});if(error)throw error;if(!(await checkAdmin())){await db.auth.signOut();throw new Error("บัญชีนี้ไม่มีสิทธิ์ Admin ใน ClassVerse")}location.replace(target())}
   catch(err){say(err.message||"เข้าสู่ระบบไม่สำเร็จ กรุณาตรวจสอบอีเมลและรหัสผ่าน",true);submit.disabled=false;submit.textContent="เข้าสู่ระบบผู้ดูแล"}
  });
  signOut.addEventListener("click",async()=>{signOut.disabled=true;const {error}=await db.auth.signOut();signOut.disabled=false;if(error)say("ออกจากระบบไม่สำเร็จ: "+error.message,true);else{signOut.hidden=true;say("ออกจากระบบแล้ว สามารถเข้าสู่ระบบด้วยบัญชีผู้ดูแลได้")}});
 }
 init();
})();