"use strict";
document.addEventListener("DOMContentLoaded",()=>{
 const tabs=[...document.querySelectorAll(".step")],panels=[...document.querySelectorAll(".stage-panel")];
 const previous=document.getElementById("previousStep"),next=document.getElementById("nextStep");let active=0;
 function showStep(index){active=Math.max(0,Math.min(3,index));tabs.forEach((tab,i)=>{const selected=i===active;tab.classList.toggle("is-active",selected);tab.setAttribute("aria-selected",String(selected));tab.tabIndex=selected?0:-1;panels[i].hidden=!selected;});previous.disabled=active===0;next.disabled=active===3;next.innerHTML=active===3?"เสร็จสิ้น <span>✓</span>":'ถัดไป <span>→</span>'; }
 tabs.forEach((tab)=>tab.addEventListener("click",()=>showStep(Number(tab.dataset.step))));
 previous.addEventListener("click",()=>showStep(active-1));next.addEventListener("click",()=>showStep(active+1));
 document.getElementById("loginPreview").addEventListener("submit",event=>{event.preventDefault();document.getElementById("loginFeedback").textContent="ตรวจสอบรูปแบบข้อมูลแล้ว — หน้าจอนี้ยังไม่ได้เชื่อมระบบยืนยันตัวตน";});
 showStep(0);
});