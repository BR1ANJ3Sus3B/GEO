'use strict';
const $ = id => document.getElementById(id);
let map, marker, accuracyCircle, destinationMarker, path, current, destination, watchId = null, arrived = false, installPrompt;
const points = [];
const arrivalRadius = 50;
function status(message) { $('coordenadas').textContent = message; }
function initMap() {
  if (!window.L) { $('mapFallback').textContent = 'Mapa no disponible. Conéctate a internet para cargar Leaflet. Las coordenadas siguen funcionando.'; return; }
  $('mapFallback').remove();
  map = L.map('mapa').setView([23.6,-102.5],5);
  const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
  tiles.on('tileerror',()=>{$('mapStatus').textContent='Algunas teselas no están disponibles. Revisa tu conexión.';});
  tiles.on('load',()=>{if(navigator.onLine) $('mapStatus').textContent='Mapa: OpenStreetMap · Leaflet';});
  path = L.polyline([], {color:'#1976d2',weight:4}).addTo(map);
  map.on('click', e => setDestination(e.latlng.lat,e.latlng.lng));
}
function supported() {
  if (!window.isSecureContext) { status('Abre la aplicación mediante HTTPS o localhost.'); return false; }
  if (!navigator.geolocation) { status('Este navegador no admite geolocalización.'); return false; }
  return true;
}
const options = {enableHighAccuracy:true,timeout:20000,maximumAge:0};
function onError(err) {
  const messages = {1:'Permiso denegado. Habilita la ubicación en el navegador y el sistema.',2:'Ubicación no disponible. Revisa GPS y conexión.',3:'Tiempo de espera agotado. Intenta de nuevo.'};
  status(messages[err.code] || 'No fue posible obtener la ubicación.');
  if(err.code === 1) stopTracking();
}
function updatePosition(pos, follow = false) {
  const {latitude,longitude,accuracy} = pos.coords;
  current = [latitude,longitude];
  $('lat').textContent=latitude.toFixed(6); $('lng').textContent=longitude.toFixed(6); $('accuracy').textContent=Math.round(accuracy)+' m';
  status('Ubicación actualizada: '+new Date(pos.timestamp).toLocaleTimeString('es-MX'));
  if(map) {
    if(!marker) { marker=L.circleMarker(current,{radius:9,color:'#fff',weight:3,fillColor:'#1976d2',fillOpacity:1}).addTo(map).bindPopup('Tu ubicación actual'); accuracyCircle=L.circle(current,{radius:accuracy,color:'#1976d2',weight:1,fillOpacity:.09}).addTo(map); map.setView(current,16); }
    else { marker.setLatLng(current); accuracyCircle.setLatLng(current).setRadius(accuracy); if(!follow) map.setView(current,16); }
  }
  if(follow) { points.push(current); if(points.length>2000) points.shift(); if(path) path.setLatLngs(points); }
  updateDistance();
  window.planet?.update(current,destination,points,!follow);
}
function stopTracking() { if(watchId!==null) navigator.geolocation.clearWatch(watchId); watchId=null; $('tracking').textContent='Inactivo'; $('watch').disabled=false; $('stop').disabled=true; }
function setDestination(lat,lng) {
  if(!Number.isFinite(lat)||!Number.isFinite(lng)||Math.abs(lat)>90||Math.abs(lng)>180) return;
  destination=[lat,lng]; arrived=false; $('destLat').value=lat.toFixed(6); $('destLng').value=lng.toFixed(6);
  if(map) { if(destinationMarker) destinationMarker.setLatLng(destination); else destinationMarker=L.circleMarker(destination,{radius:10,color:'#fff',weight:3,fillColor:'#e87924',fillOpacity:1}).addTo(map).bindPopup('Destino'); }
  updateDistance();
  window.planet?.update(current,destination,points);
}
function distanceMeters(a,b) { const r=Math.PI/180; const dLat=(b[0]-a[0])*r,dLng=(b[1]-a[1])*r; const h=Math.sin(dLat/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(dLng/2)**2; return 6371000*2*Math.asin(Math.sqrt(Math.min(1,h))); }
function vibrate() { try { return typeof navigator.vibrate==='function' && navigator.vibrate([200,100,200,100,400]); } catch { return false; } }
function updateDistance() {
  if(!destination || !current) { $('distance').textContent='—'; $('arrival').textContent=destination?'Esperando ubicación':'Sin destino'; return; }
  const d=distanceMeters(current,destination); $('distance').textContent=d>=1000?(d/1000).toFixed(2)+' km':Math.round(d)+' m';
  if(d<=arrivalRadius) { $('arrival').textContent='¡Llegaste al destino!'; if(!arrived && $('autoVibrate').checked) { if(!vibrate()) $('arrival').textContent+=' (aviso visual)'; } arrived=true; }
  else { $('arrival').textContent='En camino'; if(d>70) arrived=false; }
}
$('btn-ubicar').addEventListener('click',()=>{if(supported()){status('Buscando ubicación…');navigator.geolocation.getCurrentPosition(p=>updatePosition(p),onError,options);}});
$('watch').addEventListener('click',()=>{if(!supported()||watchId!==null)return; points.length=0;if(path)path.setLatLngs([]);status('Iniciando seguimiento…'); watchId=navigator.geolocation.watchPosition(p=>updatePosition(p,true),onError,options);$('tracking').textContent='Activo';$('watch').disabled=true;$('stop').disabled=false;});
$('stop').addEventListener('click',()=>{stopTracking();status('Seguimiento detenido.');});
$('destination').addEventListener('submit',e=>{e.preventDefault();setDestination(Number($('destLat').value),Number($('destLng').value));if(map&&destination)map.setView(destination,16);});
$('clear').addEventListener('click',()=>{destination=null;arrived=false;if(destinationMarker){destinationMarker.remove();destinationMarker=null;}$('destination').reset();updateDistance();window.planet?.update(current,destination,points);});
$('vibrate').addEventListener('click',()=>{status(vibrate()?'Vibración solicitada.':'Vibración no disponible; este es el aviso visual.');});
$('center').addEventListener('click',()=>{if(current){if(map)map.setView(current,16);window.planet?.center(current);}else status('Obtén tu ubicación primero.');});
function network(){ $('network').textContent=navigator.onLine?'● En línea':'● Sin conexión'; }
window.addEventListener('online',network);window.addEventListener('offline',network);network();initMap();
window.planet = new Planet($('globe'),setDestination);
function switchView(street){$('space').hidden=street;$('mapa').hidden=!street;$('planetView').setAttribute('aria-pressed',String(!street));$('streetView').setAttribute('aria-pressed',String(street));if(street){map?.invalidateSize();if(current)map?.setView(current,16);}else planet.draw();}
$('planetView').onclick=()=>switchView(false);$('streetView').onclick=()=>switchView(true);
$('zoomIn').onclick=()=>planet.zoom(1.2);$('zoomOut').onclick=()=>planet.zoom(1/1.2);
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('install').hidden=false;});
$('install').addEventListener('click',async()=>{if(installPrompt){await installPrompt.prompt();installPrompt=null;$('install').hidden=true;}});
window.addEventListener('appinstalled',()=>{$('install').hidden=true;});
if('serviceWorker' in navigator && window.isSecureContext) window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(err=>console.warn('Service Worker:',err)));
