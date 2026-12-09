"use strict";
(() => {
 const $=id=>document.getElementById(id);
 const form=$("mediaForm"), input=$("mediaUrl"), button=$("inspectButton");
 const platforms=[
  {name:"YouTube",test:u=>/(^|\\.)youtube\\.com$|(^|\\.)youtu\\.be$/i.test(u.hostname),note:"แพลตฟอร์มนี้ใช้ระบบเล่นและดาวน์โหลดของ YouTube เอง ลิงก์นี้ไม่ใช่ไฟล์ดาวน์โหลดโดยตรง"},
  {name:"TikTok",test:u=>/(^|\\.)tiktok\\.com$/i.test(u.hostname),note:"เปิดโพสต์ต้นทางและใช้ตัวเลือกดาวน์โหลดที่แพลตฟอร์มอนุญาต"},
  {name:"Instagram",test:u=>/(^|\\.)instagram\\.com$/i.test(u.hostname),note:"เปิดโพสต์ต้นทาง ระบบไม่ดึงสื่อที่ต้องล็อกอินหรือถูกจำกัดสิทธิ์"},
  {name:"Facebook",test:u=>/(^|\\.)facebook\\.com$|(^|\\.)fb\\.watch$/i.test(u.hostname),note:"เปิดโพสต์ต้นทางและใช้ตัวเลือกที่เจ้าของโพสต์อนุญาต"},
  {name:"Google Drive",test:u=>/(^|\\.)drive\\.google\\.com$/i.test(u.hostname),note:"เปิดไฟล์ใน Google Drive และใช้ปุ่มดาวน์โหลดที่เจ้าของไฟล์เปิดสิทธิ์ไว้"}
 ];
 const extMap={mp4:["video","MP4"],webm:["video","WEBM"],mov:["video","MOV"],mp3:["audio","MP3"],wav:["audio","WAV"],m4a:["audio","M4A"],ogg:["audio","OGG"],png:["image","PNG"],jpg:["image","JPG"],jpeg:["image","JPEG"],gif:["image","GIF"],webp:["image","WEBP"],pdf:["pdf","PDF"]};
 function status(message,state){$("status").textContent=message;$("status").dataset.state=state||""}
 function safeUrl(raw){const url=new URL(raw);if(!["http:","https:"].includes(url.protocol))throw Error("รองรับเฉพาะลิงก์ HTTP หรือ HTTPS");if(url.username||url.password)throw Error("ไม่รองรับ URL ที่ฝังข้อมูลบัญชี");return url}
 function inspect(raw){
  const url=safeUrl(raw), platform=platforms.find(p=>p.test(url));
  const path=url.pathname.split("/").pop()||url.hostname;
  const ext=(path.match(/\\.([a-z0-9]{2,5})$/i)||[])[1]?.toLowerCase();
  const kind=extMap[ext];
  $("preview").hidden=false;$("sourceName").textContent=platform?.name|| (kind?path:"ลิงก์เว็บไซต์");
  $("sourceMeta").textContent=url.hostname+" · "+(kind?("ไฟล์ "+kind[1]):"ลิงก์ภายนอก");
  $("fileKind").textContent=kind?kind[1]:"WEB LINK";
  $("mediaStage").replaceChildren();
  $("downloadLink").hidden=true;$("editorActions").hidden=true;
  $("openSource").href=url.href;
  $("notice").textContent=platform?platform.note:kind?"พบ URL ที่มีนามสกุลไฟล์สื่อ ตัวอย่างอาจแสดงไม่ได้หากเซิร์ฟเวอร์ไม่อนุญาตให้ฝังข้ามเว็บไซต์":"ไม่พบชนิดไฟล์โดยตรง จึงเปิดลิงก์จากต้นทางได้";
  if(kind){
   const el=document.createElement(kind[0]==="image"?"img":kind[0]==="video"?"video":kind[0]==="audio"?"audio":"a");
   if(kind[0]==="pdf"){el.href=url.href;el.target="_blank";el.rel="noopener noreferrer";el.textContent="เปิดเอกสาร PDF";el.className="secondary-button"}
   else {el.src=url.href;if(kind[0]==="image")el.alt="ตัวอย่างสื่อจากลิงก์";else {el.controls=true;el.preload="metadata"}}
   $("mediaStage").append(el);
   if(kind[0]!=="pdf"){
    const link=$("downloadLink");link.href=url.href;link.download=path||("media."+ext);link.hidden=false;
    $("editorActions").hidden=false;
    $("videoEditor").hidden=kind[0]!=="video";$("pdfEditor").hidden=kind[0]!=="pdf";$("imageEditor").hidden=kind[0]!=="image";
    if(kind[0]==="pdf")$("pdfEditor").hidden=false;
   } else {$("editorActions").hidden=false;$("pdfEditor").hidden=false;$("videoEditor").hidden=true;$("imageEditor").hidden=true}
  } else if(platform){$("mediaStage").textContent="เปิดแหล่งที่มาเพื่อดูหรือดาวน์โหลดตามสิทธิ์ที่แพลตฟอร์มกำหนด"}
  else {$("mediaStage").textContent="ไม่สามารถระบุชนิดไฟล์จาก URL ได้"}
  status(platform?"ตรวจพบ "+platform.name+" — ใช้ช่องทางของแพลตฟอร์ม":kind?"ตรวจพบไฟล์ "+kind[1]:"ตรวจสอบลิงก์แล้ว","success");
 }
 form.addEventListener("submit",event=>{event.preventDefault();button.disabled=true;try{inspect(input.value.trim())}catch(error){$("preview").hidden=true;status(error.message||"ลิงก์ไม่ถูกต้อง","error")}finally{button.disabled=false}});
 input.addEventListener("paste",()=>window.setTimeout(()=>{if(input.value.trim())status("วางลิงก์แล้ว กดตรวจสอบลิงก์เพื่อดำเนินการ")},0));
})();