"use strict";
(() => {
 const script=document.currentScript, root=new URL("../../",script.src), area=new URL("customize/",root), login=new URL("login.html",area);
 if(location.pathname===login.pathname)return;
 document.documentElement.classList.add("workshop-auth-pending");
 const redirect=()=>{login.searchParams.set("returnTo",location.pathname+location.search+location.hash);location.replace(login.href)};
 function withTimeout(task,label){return Promise.race([task,new Promise((_,reject)=>setTimeout(()=>reject(new Error(label)),12000))])}
 function gate(title,message,showSignOut){
  document.documentElement.classList.remove("workshop-auth-pending");document.documentElement.classList.add("workshop-auth-denied");
  const node=document.createElement("main");node.id="workshopAccessGate";node.className="workshop-access-gate";
  const card=document.createElement("section");card.className="workshop-access-card";card.setAttribute("role","alert");
  const mark=document.createElement("span");mark.className="workshop-access-mark";mark.textContent="04";
  const kicker=document.createElement("p");kicker.className="workshop-access-kicker";kicker.textContent="CLASSVERSE · ADMIN ACCESS";
  const h=document.createElement("h1");h.textContent=title;const p=document.createElement("p");p.className="workshop-access-message";p.textContent=message;
  const actions=document.createElement("div");actions.className="workshop-access-actions";
  const a=document.createElement("a");a.className="workshop-access-primary";a.href=login.href;a.textContent="ไปหน้าเข้าสู่ระบบ";actions.append(a);
  if(showSignOut){const b=document.createElement("button");b.className="workshop-access-secondary";b.type="button";b.textContent="ออกจากระบบ";b.onclick=async()=>{await window.classroomAuthClient.auth.signOut();redirect()};actions.append(b)}
  card.append(mark,kicker,h,p,actions);node.append(card);document.body.append(node);
 }
 async function start(){
  const cfg=window.CLASSROOM_CONFIG||{};
  if(!cfg.supabaseUrl||!cfg.supabaseAnonKey||!window.supabase?.createClient){gate("ยังตรวจสอบสิทธิ์ไม่ได้","ระบบยืนยันตัวตนยังไม่พร้อมใช้งาน กรุณาลองใหม่ภายหลัง",false);return}
  const client=window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});window.classroomAuthClient=client;
  try{
   const {data,error}=await withTimeout(client.auth.getSession(),"หมดเวลารอระบบยืนยันตัวตน กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองใหม่");if(error)throw error;
   if(!data.session){redirect();return}
   const {error:adminError}=await withTimeout(client.rpc("seatmap_admin_requests"),"หมดเวลารอตรวจสอบสิทธิ์ผู้ดูแล กรุณาลองใหม่อีกครั้ง");
   if(adminError){
    if(/admin only|permission denied|not authorized|42501/i.test(String(adminError.message||""))){
     gate("บัญชีนี้ไม่มีสิทธิ์ผู้ดูแล","พื้นที่ปรับแต่งเปิดให้เฉพาะบัญชีที่ได้รับสิทธิ์ Admin เท่านั้น หากใช้บัญชีผิด สามารถออกจากระบบแล้วเข้าสู่ระบบด้วยบัญชีผู้ดูแลได้",true);return;
    }
    throw adminError;
   }
   document.documentElement.classList.remove("workshop-auth-pending");document.documentElement.classList.add("workshop-auth-ready");
   client.auth.onAuthStateChange(event=>{if(event==="SIGNED_OUT")redirect()});
  }catch(err){console.error("Workshop auth check failed",err);gate("เชื่อมต่อระบบสิทธิ์ไม่สำเร็จ","ไม่สามารถตรวจสอบบัญชีผู้ดูแลกับฐานข้อมูลได้ โปรดลองอีกครั้งเมื่อระบบกลับมาออนไลน์",false)}
 }
 start();
})();