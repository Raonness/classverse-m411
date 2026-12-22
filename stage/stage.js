"use strict";
document.addEventListener("DOMContentLoaded",()=>{
 const dialog=document.getElementById("verifyDialog"),entry=document.getElementById("entryStep"),confirm=document.getElementById("confirmStep"),action=document.getElementById("actionStep");
 const number=document.getElementById("studentNumber"),error=document.getElementById("verifyError");
 const adminDialog=document.getElementById("adminDialog");
 document.getElementById("openAdminLogin").addEventListener("click",()=>adminDialog.showModal());
 document.getElementById("adminSignIn").addEventListener("click",()=>{document.getElementById("adminError").textContent="ระบบเข้าสู่ระบบแอดมินยังไม่ได้เชื่อมต่อระบบยืนยันตัวตน";});
 const show=(step)=>[entry,confirm,action].forEach(panel=>panel.hidden=panel!==step);
 // Student identifiers must be checked on the server against the private roster.
 document.getElementById("checkStudent").addEventListener("click",()=>{if(!/^[0-9]{5}$/.test(number.value)){error.textContent="กรุณากรอกเลขประจำตัวให้ครบ 5 หลัก";return;}error.textContent="ระบบตรวจสอบรายชื่อยังไม่พร้อมใช้งาน กรุณาติดต่อแอดมิน";});
 document.getElementById("backToEntry").addEventListener("click",()=>show(entry));
 document.getElementById("continueAction").addEventListener("click",()=>{document.getElementById("confirmError").textContent="ยังไม่สามารถดำเนินการต่อได้จนกว่าจะเชื่อมระบบตรวจสอบข้อมูลกับฐานข้อมูลรายชื่อ";});
 document.getElementById("submitResponse").addEventListener("click",()=>{document.getElementById("actionError").textContent="ยังไม่สามารถส่งได้ เนื่องจากระบบยืนยันตัวตนและบันทึกข้อมูลยังไม่เชื่อมต่อ";});
 window.openStageVerification=()=>{number.value="";error.textContent="";show(entry);dialog.showModal();};
});