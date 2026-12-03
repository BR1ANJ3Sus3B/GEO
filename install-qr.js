'use strict';
(()=>{
const $=id=>document.getElementById(id), canvas=$('installQR'), input=$('qrUrl');
let active='';
function reset(message){active='';canvas.hidden=true;$('qrPlaceholder').hidden=false;$('copyQR').disabled=true;$('saveQR').disabled=true;$('qrStatus').textContent=message;}
function generate(raw){
  try {
    const u=new URL(raw);
    if(u.protocol!=='https:'||u.username||u.password||/^(localhost|127\.|0\.0\.0\.0|\[::1\])/i.test(u.hostname)) throw new Error('Usa una dirección HTTPS accesible desde el teléfono, no localhost.');
    u.hash='';const link=u.href;
    const qr=new window.LocalQRCode(-1,1);qr.addData(link);qr.make();
    const count=qr.getModuleCount(), scale=Math.max(4,Math.floor(256/(count+8))),size=(count+8)*scale;
    canvas.width=canvas.height=size;const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,size,size);ctx.fillStyle='#000';
    for(let r=0;r<count;r++)for(let c=0;c<count;c++)if(qr.isDark(r,c))ctx.fillRect((c+4)*scale,(r+4)*scale,scale,scale);
    active=link;input.value=link;canvas.hidden=false;$('qrPlaceholder').hidden=true;$('copyQR').disabled=false;$('saveQR').disabled=false;$('qrStatus').textContent='QR listo. Comprueba que el enlace sea accesible desde el celular.';
  } catch(e){reset(e.message||'No se pudo generar el QR. Comprueba la dirección.');}
}
$('qrForm').addEventListener('submit',e=>{e.preventDefault();generate(input.value.trim());});
input.addEventListener('input',()=>reset('Pulsa Generar QR para actualizar el código.'));
$('showQR').addEventListener('click',()=>$('qrPanel').scrollIntoView({behavior:'smooth'}));
$('copyQR').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(active);$('qrStatus').textContent='Enlace copiado.';}catch{input.select();$('qrStatus').textContent='Selecciona y copia el enlace manualmente.';}});
$('saveQR').addEventListener('click',()=>{if(!active)return;const a=document.createElement('a');a.href=canvas.toDataURL('image/png');a.download='GeoPWA-QR.png';a.click();});
if(location.protocol==='https:'){const u=new URL('./',location.href);input.value=u.href;generate(u.href);}else reset('Publica GeoPWA en GitHub Pages u otro alojamiento HTTPS y pega aquí su URL.');
})();
