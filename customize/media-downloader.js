"use strict";
(() => {
 const $=id=>document.getElementById(id);
 const form=$("mediaForm"), input=$("mediaUrl"), button=$("inspectButton");
 const platforms=[
  {name:"YouTube",test:u=>/(^|\.)youtube\.com$|(^|\.)youtu\.be$/i.test(u.hostname),note:"แพลตฟอร์มนี้ใช้ระบบเล่นและดาวน์โหลดของ YouTube เอง ลิงก์นี้ไม่ใช่ไฟล์ดาวน์โหลดโดยตรง"},
  {name:"TikTok",test:u=>/(^|\.)tiktok\.com$/i.test(u.hostname),note:"เปิดโพสต์ต้นทางและใช้ตัวเลือกดาวน์โหลดที่แพลตฟอร์มอนุญาต"},
  {name:"Instagram",test:u=>/(^|\.)instagram\.com$/i.test(u.hostname),note:"เปิดโพสต์ต้นทาง ระบบไม่ดึงสื่อที่ต้องล็อกอินหรือถูกจำกัดสิทธิ์"},
  {name:"Facebook",test:u=>/(^|\.)facebook\.com$|(^|\.)fb\.watch$/i.test(u.hostname),note:"เปิดโพสต์ต้นทางและใช้ตัวเลือกที่เจ้าของโพสต์อนุญาต"},
  {name:"Google Drive",test:u=>/(^|\.)drive\.google\.com$/i.test(u.hostname),note:"เปิดไฟล์ใน Google Drive และใช้ปุ่มดาวน์โหลดที่เจ้าของไฟล์เปิดสิทธิ์ไว้"}
 ];
 const extMap={mp4:["video","MP4"],webm:["video","WEBM"],mov:["video","MOV"],mp3:["audio","MP3"],wav:["audio","WAV"],m4a:["audio","M4A"],ogg:["audio","OGG"],png:["image","PNG"],jpg:["image","JPG"],jpeg:["image","JPEG"],gif:["image","GIF"],webp:["image","WEBP"],pdf:["pdf","PDF"]};
 function status(message,state){$("status").textContent=message;$("status").dataset.state=state||""}
 function safeUrl(raw){const url=new URL(raw);if(!["http:","https:"].includes(url.protocol))throw Error("รองรับเฉพาะลิงก์ HTTP หรือ HTTPS");if(url.username||url.password)throw Error("ไม่รองรับ URL ที่ฝังข้อมูลบัญชี");return url}
 function inspect(raw){
  const url=safeUrl(raw), platform=platforms.find(p=>p.test(url));
  const path=decodeURIComponent(url.pathname.split("/").pop()||url.hostname);
  const ext=(path.match(/\.([a-z0-9]{2,5})$/i)||[])[1]?.toLowerCase();
  const kind=extMap[ext];
  $("preview").hidden=false;$("sourceName").textContent=platform?.name|| (kind?path:"ลิงก์เว็บไซต์");
  $("sourceMeta").textContent=url.hostname+" · "+(kind?("ไฟล์ "+kind[1]):"ลิงก์ภายนอก");
  $("fileKind").textContent=kind?kind[1]:"WEB LINK";
  $("mediaStage").replaceChildren();
  $("nextStep").hidden=false;
  const downloadLink=$("downloadLink");
  downloadLink.hidden=false;
  downloadLink.removeAttribute("aria-disabled");
  downloadLink.removeAttribute("tabindex");
  downloadLink.href="#";
  downloadLink.removeAttribute("download");
  downloadLink.querySelector("strong").textContent="ดาวน์โหลดไฟล์นี้";
  downloadLink.querySelector("small").textContent="ตรวจสอบชนิดไฟล์ก่อนดาวน์โหลด";
  $("videoEditor").hidden=true;$("pdfEditor").hidden=true;$("imageEditor").hidden=true;
  $("openSource").href=url.href;
  $("notice").textContent=platform?platform.note:kind?"พบ URL ที่มีนามสกุลไฟล์สื่อ ตัวอย่างอาจแสดงไม่ได้หากเซิร์ฟเวอร์ไม่อนุญาตให้ฝังข้ามเว็บไซต์":"ไม่พบชนิดไฟล์โดยตรง จึงเปิดลิงก์จากต้นทางได้";
  if(kind){
   let el;
   if(kind[0]==="pdf"){
    el=document.createElement("iframe");el.src=url.href;el.title="ตัวอย่างเอกสาร PDF";el.loading="lazy";el.className="pdf-preview";
    el.addEventListener("error",()=>{$("mediaStage").textContent="เบราว์เซอร์ไม่สามารถแสดงตัวอย่าง PDF จากลิงก์นี้ได้ โปรดเลือกเปิดลิงก์ต้นทาง"});
   } else {
    el=document.createElement(kind[0]==="image"?"img":kind[0]);
    el.src=url.href;
    if(kind[0]==="image"){el.alt="ตัวอย่างสื่อจากลิงก์";el.addEventListener("error",()=>{$("mediaStage").textContent="ไม่สามารถโหลดตัวอย่างภาพได้ โปรดตรวจสอบสิทธิ์การเข้าถึงลิงก์"} ,{once:true})}
    else {el.controls=true;el.preload="metadata";el.addEventListener("error",()=>{$("mediaStage").textContent="ไม่สามารถเล่นตัวอย่างสื่อนี้ได้จากลิงก์ปัจจุบัน โปรดตรวจสอบลิงก์หรือเปิดต้นทาง"},{once:true})}
   }
   $("mediaStage").append(el);
   downloadLink.href=url.href;downloadLink.download=path||("media."+ext);
   downloadLink.querySelector("small").textContent="บันทึกไฟล์ "+kind[1]+" ลงในอุปกรณ์";
   $("videoEditor").hidden=kind[0]!=="video";$("pdfEditor").hidden=kind[0]!=="pdf";$("imageEditor").hidden=kind[0]!=="image";
   $("nextStepHelp").textContent="เลือกดาวน์โหลดไฟล์นี้ หรือเปิดเครื่องมือที่ตรงกับชนิดไฟล์";
  } else {
   downloadLink.removeAttribute("href");
   downloadLink.setAttribute("aria-disabled","true");
   downloadLink.setAttribute("tabindex","-1");
   downloadLink.querySelector("strong").textContent="ยังดาวน์โหลดจากลิงก์นี้ไม่ได้";
   downloadLink.querySelector("small").textContent="เปิดต้นทางเพื่อใช้ตัวเลือกดาวน์โหลดที่เว็บไซต์อนุญาต";
   $("mediaStage").textContent=platform?"ลิงก์นี้เป็นหน้าแพลตฟอร์ม ไม่ใช่ไฟล์สื่อโดยตรง จึงแสดงตัวอย่างหรือดาวน์โหลดจากที่นี่ไม่ได้":"ยังระบุชนิดไฟล์ไม่ได้ โปรดเปิดลิงก์ต้นทางเพื่อตรวจสอบ";
   $("nextStepHelp").textContent="ลิงก์นี้ไม่ใช่ไฟล์โดยตรง เลือกเปิดต้นทางเพื่อดูตัวอย่างและใช้ตัวเลือกที่เว็บไซต์อนุญาต";
  }
  status(platform?"ตรวจพบ "+platform.name+" — แสดงข้อมูลลิงก์แล้ว":kind?"ตรวจพบไฟล์ "+kind[1]+" — ตรวจสอบตัวอย่างก่อนเลือกขั้นตอนต่อไป":"ตรวจสอบลิงก์แล้ว — ไม่พบไฟล์สื่อโดยตรง","success");
 }
 $("downloadLink").addEventListener("click",event=>{if($("downloadLink").getAttribute("aria-disabled")==="true")event.preventDefault()});
 form.addEventListener("submit",event=>{event.preventDefault();button.disabled=true;try{inspect(input.value.trim())}catch(error){$("preview").hidden=true;status(error.message||"ลิงก์ไม่ถูกต้อง","error")}finally{button.disabled=false}});
 input.addEventListener("paste",()=>window.setTimeout(()=>{if(input.value.trim())status("วางลิงก์แล้ว กดตรวจสอบลิงก์เพื่อดูตัวอย่างก่อนเลือกขั้นตอนต่อไป")},0));
})();