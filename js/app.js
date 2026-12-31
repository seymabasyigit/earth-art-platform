const $=q=>document.querySelector(q),main=$('main'),d=$('dialog'),toast=$('#toast'),player=$('#player'), reduced=matchMedia('(prefers-reduced-motion: reduce)')
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll('>','&gt;')
let state={fav:[],collections:[],visits:[],plans:[],likes:[],lang:'en',name:'',seen:[],account:null,guest:false}
try{Object.assign(state,JSON.parse(localStorage.earthV1||'{}'))}catch{}
if(state.tickets){state.plans=state.tickets;delete state.tickets}
function persist(){try{localStorage.earthV1=JSON.stringify(state)}catch{notify('Storage unavailable. Changes last for this session.')}}
let timer,slide=0,stream,scanId=0
function notify(t){toast.textContent=t;toast.className='show';clearTimeout(timer);timer=setTimeout(()=>toast.className='',2600)}
const paths={read:'M5 7h14M5 12h14M5 17h9',search:'M17 17l5 5 M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0',save:'M5 3h14v18l-7-4.7L5 21Z',person:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M4 21v-2a8 5 0 0 1 16 0v2',scan:'M3 8V5q0-2 2-2h3m8 0h3q2 0 2 2v3M3 16v3q0 2 2 2h3m8 0h3q2 0 2-2v-3M2 12h20',down:'M6 9l6 6 6-6',prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',close:'M5 5l14 14M19 5L5 19',listen:'M3 16v-5a9 9 0 0 1 18 0v5M3 13h4v8H5q-2 0-2-2zm18 0h-4v8h2q2 0 2-2z',filter:'M2 7h5m4 0h11M2 17h11m4 0h5M7 5h4v4H7zM13 15h4v4h-4z',menu:'M2 7h20M2 16h20',add:'M12 3v18M3 12h18',check:'M3 12l6 6L21 5',zoom:'M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6',pin:'M12 22S4 14 4 10a8 8 0 1 1 16 0q0 4-8 12 M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0'}
/* what kind of story it is: icon and word on the picture */
/* Photographs of the newer museums load from Wikimedia Commons. If one cannot load, a picture from the museum's collection takes its place. */
const photos={"czar": ["Kraków, Muzeum Czartoryskich - fotopolska.eu (228163).jpg", "CC BY-SA 3.0", "Danuta B."], "uff": ["Piazzale degli Uffizi perspective view, Florence, Italy, August 2025.jpg", "CC BY 4.0", "Verum3414"], "vat": ["Circular staircase of the Vatican Museums 02.jpg", "CC0", "Wilfredo Rodríguez"], "dre": ["Dresden - Zwinger Sempergalerie.jpg", "CC BY 2.0", "Fred Romero"], "pra": ["Fachada frontal Museo del Prado.JPG", "CC BY-SA 3.0", "Wikimedia Commons contributor"], "khm": ["Kunsthistorisches Museum Wien 2022-08-08 01.jpg", "CC0", "Leonhard Lenz"], "ngi": ["National Gallery of Ireland, Merrion Square Entrance Façade.jpg", "CC BY-SA 4.0", "David Kernan"], "rij": ["South facade of the Rijksmuseum Amsterdam (DSCF0528).jpg", "CC BY 4.0", "Trougnouf (Benoit Brummer)"], "wal": ["Hertford House, London.jpg", "CC BY-SA 4.0", "Simon Burchell"], "rus": ["2018 SPb Mikhailovsky Palace 01.jpg", "CC BY-SA 4.0", "Andrey Korzun"], "mar": ["Musée Marmottan Monet, Paris, from street.jpg", "CC BY-SA 4.0", "Gerda Arendt"], "ors": ["Musee d'Orsay and Pont Royal, North-West view 140402 1.jpg", "CC BY-SA 3.0", "DXR"], "cou": ["The courtyard of Somerset House, London, 2016.jpg", "CC BY-SA 4.0", "Bjørn Erik Pedersen"], "nas": ["Nasjonalmuseet på Vestbanen, Oslo.jpg", "CC BY-SA 4.0", "Ssu"], "tat": ["Tate Britain 2020.jpg", "CC BY 4.0", "Julian Herzog"], "bel": ["Upper Belvedere facade, Vienna.jpg", "CC BY-SA 4.0", "Christian David"], "tre": ["7221.1. Москва. «Новая Третьяковка».jpg", "CC BY-SA 4.0", "GAlexandrova"], "asc": ["Museo comunale Ascona.jpg", "CC0", "Astrometallico"], "per": ["Peramuzesi nighttime.jpg", "CC BY-SA 3.0", "Free smyrnan"], "arc": ["İstanbul Arkeoloji Müzeleri (ana bina, Arkeoloji Müzesi) - Mart 2013.JPG", "CC BY-SA 3.0", "VikiPicture"], "mod": ["Exterior of Istanbul Modern.jpg", "CC BY-SA 4.0", "Maurice Flesier"], "sab": ["Sakip-Sabanci-Museum.jpg", "CC BY-SA 3.0", "Edal"], "res": ["İstanbul Resim ve HeykelMüzesi.jpg", "CC BY-SA 4.0", "Duha bitar"], "tie": ["Turkey, Istanbul, Museum of Turkish and Islamic Art (Ibrahim Pasha Palace) (3944731567).jpg", "CC BY 2.0", "Dave Proffer"]}
const spare={"czar": "ermine", "uff": "venus", "vat": "adam", "dre": "sistine", "pra": "garden", "khm": "hunters", "ngi": "taking", "rij": "milkmaid", "wal": "swing", "rus": "ninth", "mar": "impression", "ors": "moulin", "cou": "folies", "nas": "scream", "tat": "shalott", "bel": "kiss", "tre": "blacksquare", "asc": "school", "per": "tile-per", "arc": "tile-arc", "mod": "tile-mod", "sab": "tile-sab", "res": "tile-res", "tie": "tile-tie"},missing=new Set
function fallBack(i){missing.add(i);document.querySelectorAll(`img[data-far="${i}"]`).forEach(m=>{if(m.src.startsWith('http'))m.src=pics[spare[i]]});document.querySelectorAll(`[data-credit="${i}"]`).forEach(c=>c.innerHTML=credit(i))}
const credit=i=>!photos[i]?'':missing.has(i)?(db[spare[i]]?'From the collection: '+L(spare[i],0,'line'):''):`Photo: ${ext('commons.wikimedia.org/wiki/File:'+encodeURIComponent(photos[i][0].replaceAll(' ','_')),esc(photos[i][2])+', '+photos[i][1])}`
document.addEventListener('error',e=>{const i=e.target.dataset?.far;if(i&&!missing.has(i))fallBack(i)},true)
{const probe=new Image();probe.onerror=()=>Object.keys(photos).forEach(fallBack);probe.src=pics['photo-rij']}
const badge=(i,t)=>`<span class="fmt">${i==='inside'?sun:icon(i)}<b>${t}</b></span>`
const icon=i=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[i]}"/></svg>`
const sun=`<svg class="sun" viewBox="-24 -24 48 48" aria-hidden="true"><path d="M0.0 -19.9L0.8 -21.5L1.7 -22.3L2.6 -22.8L3.5 -23.2L4.4 -23.3L5.3 -23.3L6.2 -23.2L7.1 -22.9L7.8 -22.4L8.6 -21.8L9.2 -21.0L9.7 -20.1L10.1 -19.0L10.0 -17.3L11.5 -18.2L12.6 -18.5L13.6 -18.5L14.6 -18.3L15.5 -18.0L16.3 -17.5L17.0 -17.0L17.5 -16.3L18.0 -15.5L18.3 -14.6L18.5 -13.6L18.5 -12.6L18.2 -11.5L17.3 -10.0L19.0 -10.1L20.1 -9.7L21.0 -9.2L21.8 -8.6L22.4 -7.8L22.9 -7.1L23.2 -6.2L23.3 -5.3L23.3 -4.4L23.2 -3.5L22.8 -2.6L22.3 -1.7L21.5 -0.8L19.9 -0.0L21.5 0.8L22.3 1.7L22.8 2.6L23.2 3.5L23.3 4.4L23.3 5.3L23.2 6.2L22.9 7.1L22.4 7.8L21.8 8.6L21.0 9.2L20.1 9.7L19.0 10.1L17.3 10.0L18.2 11.5L18.5 12.6L18.5 13.6L18.3 14.6L18.0 15.5L17.5 16.3L17.0 17.0L16.3 17.5L15.5 18.0L14.6 18.3L13.6 18.5L12.6 18.5L11.5 18.2L10.0 17.3L10.1 19.0L9.7 20.1L9.2 21.0L8.6 21.8L7.8 22.4L7.1 22.9L6.2 23.2L5.3 23.3L4.4 23.3L3.5 23.2L2.6 22.8L1.7 22.3L0.8 21.5L0.0 19.9L-0.8 21.5L-1.7 22.3L-2.6 22.8L-3.5 23.2L-4.4 23.3L-5.3 23.3L-6.2 23.2L-7.1 22.9L-7.8 22.4L-8.6 21.8L-9.2 21.0L-9.7 20.1L-10.1 19.0L-10.0 17.3L-11.5 18.2L-12.6 18.5L-13.6 18.5L-14.6 18.3L-15.5 18.0L-16.3 17.5L-17.0 17.0L-17.5 16.3L-18.0 15.5L-18.3 14.6L-18.5 13.6L-18.5 12.6L-18.2 11.5L-17.3 10.0L-19.0 10.1L-20.1 9.7L-21.0 9.2L-21.8 8.6L-22.4 7.8L-22.9 7.1L-23.2 6.2L-23.3 5.3L-23.3 4.4L-23.2 3.5L-22.8 2.6L-22.3 1.7L-21.5 0.8L-19.9 0.0L-21.5 -0.8L-22.3 -1.7L-22.8 -2.6L-23.2 -3.5L-23.3 -4.4L-23.3 -5.3L-23.2 -6.2L-22.9 -7.1L-22.4 -7.8L-21.8 -8.6L-21.0 -9.2L-20.1 -9.7L-19.0 -10.1L-17.3 -10.0L-18.2 -11.5L-18.5 -12.6L-18.5 -13.6L-18.3 -14.6L-18.0 -15.5L-17.5 -16.3L-17.0 -17.0L-16.3 -17.5L-15.5 -18.0L-14.6 -18.3L-13.6 -18.5L-12.6 -18.5L-11.5 -18.2L-10.0 -17.3L-10.1 -19.0L-9.7 -20.1L-9.2 -21.0L-8.6 -21.8L-7.8 -22.4L-7.1 -22.9L-6.2 -23.2L-5.3 -23.3L-4.4 -23.3L-3.5 -23.2L-2.6 -22.8L-1.7 -22.3L-0.8 -21.5ZM-0.6 -15.6L-1.2 -16.2L-1.9 -16.5L-2.5 -16.8L-3.2 -16.9L-3.9 -16.9L-4.5 -16.8L-5.1 -16.6L-5.7 -16.2L-6.2 -15.8L-6.7 -15.3L-7.0 -14.6L-7.3 -13.8L-7.2 -12.5L-8.3 -13.2L-9.1 -13.4L-9.9 -13.4L-10.6 -13.3L-11.2 -13.0L-11.8 -12.7L-12.3 -12.3L-12.7 -11.8L-13.0 -11.2L-13.3 -10.6L-13.4 -9.9L-13.4 -9.1L-13.2 -8.3L-12.5 -7.2L-13.8 -7.3L-14.6 -7.0L-15.3 -6.7L-15.8 -6.2L-16.2 -5.7L-16.6 -5.1L-16.8 -4.5L-16.9 -3.9L-16.9 -3.2L-16.8 -2.5L-16.5 -1.9L-16.2 -1.2L-15.6 -0.6L-14.4 0.0L-15.6 0.6L-16.2 1.2L-16.5 1.9L-16.8 2.5L-16.9 3.2L-16.9 3.9L-16.8 4.5L-16.6 5.1L-16.2 5.7L-15.8 6.2L-15.3 6.7L-14.6 7.0L-13.8 7.3L-12.5 7.2L-13.2 8.3L-13.4 9.1L-13.4 9.9L-13.3 10.6L-13.0 11.2L-12.7 11.8L-12.3 12.3L-11.8 12.7L-11.2 13.0L-10.6 13.3L-9.9 13.4L-9.1 13.4L-8.3 13.2L-7.2 12.5L-7.3 13.8L-7.0 14.6L-6.7 15.3L-6.2 15.8L-5.7 16.2L-5.1 16.6L-4.5 16.8L-3.9 16.9L-3.2 16.9L-2.5 16.8L-1.9 16.5L-1.2 16.2L-0.6 15.6L0.0 14.4L0.6 15.6L1.2 16.2L1.9 16.5L2.5 16.8L3.2 16.9L3.9 16.9L4.5 16.8L5.1 16.6L5.7 16.2L6.2 15.8L6.7 15.3L7.0 14.6L7.3 13.8L7.2 12.5L8.3 13.2L9.1 13.4L9.9 13.4L10.6 13.3L11.2 13.0L11.8 12.7L12.3 12.3L12.7 11.8L13.0 11.2L13.3 10.6L13.4 9.9L13.4 9.1L13.2 8.3L12.5 7.2L13.8 7.3L14.6 7.0L15.3 6.7L15.8 6.2L16.2 5.7L16.6 5.1L16.8 4.5L16.9 3.9L16.9 3.2L16.8 2.5L16.5 1.9L16.2 1.2L15.6 0.6L14.4 -0.0L15.6 -0.6L16.2 -1.2L16.5 -1.9L16.8 -2.5L16.9 -3.2L16.9 -3.9L16.8 -4.5L16.6 -5.1L16.2 -5.7L15.8 -6.2L15.3 -6.7L14.6 -7.0L13.8 -7.3L12.5 -7.2L13.2 -8.3L13.4 -9.1L13.4 -9.9L13.3 -10.6L13.0 -11.2L12.7 -11.8L12.3 -12.3L11.8 -12.7L11.2 -13.0L10.6 -13.3L9.9 -13.4L9.1 -13.4L8.3 -13.2L7.2 -12.5L7.3 -13.8L7.0 -14.6L6.7 -15.3L6.2 -15.8L5.7 -16.2L5.1 -16.6L4.5 -16.8L3.9 -16.9L3.2 -16.9L2.5 -16.8L1.9 -16.5L1.2 -16.2L0.6 -15.6L0.0 -14.4Z"/></svg>`
const logo=`<a href="#home" aria-label="EARTH home" class="logo">${sun}<svg class="word" viewBox="0 -1 404.8 102" aria-hidden="true"><path d="M0.0 0.0L0.0 100.0L38.8 100.0L38.8 93.4L7.3 93.4L7.3 63.2L33.6 63.2L33.6 56.6L7.3 56.6L7.3 6.6L38.8 6.6L38.8 0.0Z"/><path d="M168.3 100.0L110.0 0.0L51.8 100.0L68.0 100.0L86.6 68.1L133.2 68.1L152.1 100.0ZM93.5 56.1L109.8 27.9L126.4 56.1Z"/><path d="M176.3 0.0L176.3 100.0L191.0 100.0L191.0 78.3L213.8 100.0L233.9 100.0L198.2 66.0Q202.7 64.9 206.8 62.7Q215.2 58.3 220.1 50.5Q225.0 42.8 225.0 33.6Q225.0 17.7 214.9 8.8Q205.0 0.0 187.2 0.0ZM191.0 54.1L191.0 13.1Q199.7 13.8 204.5 18.2Q210.3 23.4 210.3 33.7Q210.3 39.5 207.4 44.1Q204.5 48.8 199.4 51.5Q195.5 53.6 191.0 54.1Z"/><path d="M282.7 12.9L305.5 12.9L305.5 0.0L244.9 0.0L244.9 12.9L267.9 12.9L267.9 100.0L282.7 100.0Z"/><path d="M324.5 0.0L324.5 100.0L331.9 100.0L331.9 63.0L397.5 63.0L397.5 100.0L404.8 100.0L404.8 0.0L397.5 0.0L397.5 56.3L331.9 56.3L331.9 0.0Z"/></svg></a>`
const L=(id,t=0,cl='')=>`<a class="${cl}" href="#${id}">${t||db[id]?.name}</a>`,B=(act,t,cl='pill',label='')=>`<button type="button" data-act="${act}" class="${cl}" ${label?`title="${esc(label)}" aria-label="${esc(label)}"`:''}>${t}</button>`,I=(a,i,title,c='round')=>B(a,icon(i),c,title),img=(id,alt='',cls='')=>{if(/^[am]$/.test(db[id]?.k||'')&&!hasPicRaw(id)&&!/^http/.test(pics[db[id]?.img||id]||''))return blank(id,cls);const k=db[id]?.img||id,far=/^http/.test(pics[k]||''),f=far?spare[id]:'';const _s=far&&missing.has(id)?pics[f]:pics[k];if(!_s)return blank(id,cls);return `<img src="${_s}" alt="${esc(alt)}" class="${cls}"${far?` data-far="${id}"`:''}>`},ext=(url,t)=>`<a class="line" href="https://${url}" target="_blank" rel="noopener">${t}</a>`
const viewAll=(k,what)=>`<a class="line" href="#${k}" aria-label="View all ${what}">View All</a>`
const nav=L('home','Home')+`<details class="drop"><summary>Explore ${icon('down')}</summary><div>${Object.entries(kinds).map(([i,t])=>L(i,t)).join('')}</div></details>`+L('map','Art Map')
/* ways to browse on the left, the symbol and EARTH in the middle, search, profile and scan on the right */
$('header').innerHTML=`<div class="tools lead">${I('browse','menu','Menu','bare menu')}<nav>${nav}</nav>${L('gallery','<span>My Collections</span>','bare gallery')}</div>${logo.replace('class="logo"','class="logo mark"')}<div class="tools">${I('search','search','Search','bare')}${L('profile',icon('person')+'<span class="sr">Profile</span>','bare profile')}${L('story','Our Story','bare ours')}${B('scan',icon('scan')+' Scan','pill dark scan')}</div>`
$('footer').innerHTML=logo+`<div class="row">${L('w','Artworks')}${L('m','Museums')}${L('e','Exhibitions')}${L('gallery','My Collections')}${L('profile','Profile')}${L('story','Our Story')}${L('sources','Sources')}</div>`
function modal(title,html,cls=''){d.className=cls;d.innerHTML=`<div class="dialogbar">${B('dialogback',returnIcon,'goback','Back')}<h2 id="dialogtitle">${title}</h2>${I('close','close','Close')}</div>${html}`;if(!d.open)d.showModal();d.scrollTop=0;d.querySelector('input:not([type=file]):not([type=checkbox])')?.focus()}
function stopCam(){stream?.getTracks().forEach(x=>x.stop());stream=null}
d.onclose=()=>{stopCam();scanId++}
d.onclick=e=>{if(e.target===d&&e.clientX<d.getBoundingClientRect().left)d.close()}
const row=t=>`<div class="row">${t}</div>`,cap=t=>t.replace(/(^|\s)(\p{Ll})/gu,(m,a,b)=>a+b.toUpperCase()),hand=t=>{let i=t.indexOf('|');if(i<0){t=cap(t);i=t.indexOf(' ')}return i<0?t:`${t.slice(0,i)} <em class="hand">${t.slice(i+1)}</em>`},head=(t,a='')=>`<div class="row spread heading"><h2>${hand(t)}</h2>${a}</div>`,title=(t,s='')=>`<div class="top">${B('back',returnIcon,'goback','Back')}<h1>${t}</h1><p>${s}</p></div>`,count=(n,one,many=one+'s')=>n+' '+(n===1?one:many),tag=t=>`<div class="tag">${t}</div>`,empty=(t,a='')=>`<div class="empty"><p>${t}</p>${a}</div>`,audioBtn=(i,short=false)=>B('audio:'+i,icon('listen')+(short?'':' Listen to Audio Guide'),short?'round listen':'pill listen','Listen to Audio Guide'),favorite=(i,short=false)=>B('fav:'+i,icon('save')+(short?'':state.fav.includes(i)?' Saved':' Add to My Collections'),(short?'round':'pill')+(state.fav.includes(i)?' saved':''),state.fav.includes(i)?'Saved. Remove from My Collections':'Add to My Collections')
const nice=d=>new Date(d+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})
const today=()=>new Date().toLocaleDateString('sv-SE'),showStatus=o=>o.more[0]>today()?'Upcoming':o.more[1]<today()?'Past':'Current'

function grid(arr,cls=''){
 if(!arr.length)return empty('No matches. Try another filter.')
 const kindsHere=[...new Set(arr.map(i=>db[i].k))]
 if(kindsHere.length>1){const parts=kindsHere.map(k=>arr.filter(i=>db[i].k===k)),html=parts.map(p=>grid(p,cls)).join('');return parts.length===2&&parts[0].length===1&&db[parts[0][0]].k==='p'&&parts[1].length===1?`<div class="duo">${html}</div>`:html}
 const K=kindsHere[0]
 return `<div class="grid cards of-${K} n${Math.min(arr.length,4)}${arr.length%2?' odd':''} ${cls}">`+arr.map(i=>{
  const o=db[i],k=o.k,title=`<h3>${o.name}</h3>`,first=plain(o.body).split('||')[0].split('. ')[0].replace(/\.$/,'')+'.'
  const body={
   /* artworks: the painting stands in front of a wall in its own colour, and both turn towards the pointer */
   w:()=>`<div class="card tilt" data-tone="${i}" style="background:${toneNow(i)}">${title}<span>${db[o.a].name} · ${o.sub}</span><div class="float">${img(i)}</div></div>`,
   /* artists: small, a face and a name */
   a:()=>`<div class="crop">${img(i)}</div><div>${title}<span>${o.sub.split(' · ')[0]}</span>${(p=>p&&db[p]?`<b class="chip" style="${paint(moveInk[p])}">${db[p].name}</b>`:'')(school(i))}</div>`,
   /* museums: photographs side by side, the one you choose opens */
   m:()=>`<div class="crop">${img(i)}<b class="visit">Explore museum <i class=go></i></b></div>${title}<span>${icon('pin')}${o.sub}</span>`,
   /* exhibitions: quiet until chosen, then the exhibition's colour takes over */
   e:()=>`<div class="bill2" style="${paint(showInk[i])};--tint:${showTint[i]}"><div class="facts">${title}<div><b>${db[o.m].name}</b><span>${o.sub}</span></div><i class="coin">${showStatus(o)}</i></div>${img(i)}</div>`,
   /* articles: wide, picture beside the words */
   j:()=>`<div class="crop">${img(i)}</div><div class="words2">${badge('read','Article')}${title}<p>${first}</p><span>${o.sub} · ${Math.ceil(plain(o.body).split(/\s+/).length/210)} min read</span></div>`,
   /* movements: flat colour, the name, a painting in the shape of the sun */
   p:()=>`<div class="poster" style="${paint(moveInk[i]||moveInk.imp)}"><h3>${o.name}</h3><div class="petal">${hasPicRaw(i)?img(i):blank(i,'',(moveInk[i]||moveInk.imp)[0])}</div><p>${o.sub}</p></div>`}[k]()
  return `<article class="type-${k}">${L(i,body)}${k==='w'?favorite(i,true):''}</article>`}).reduce((all,a,n)=>all+(K==='m'&&n%5===0?(n?'</div>':'')+'<div class="strip">':'')+a,'')+(K==='m'?'<i class="gap"></i>'.repeat((5-arr.length%5)%5)+'</div>':'')+'</div>'
}
function choices(){return `<div class="choices"><strong>Your Interests</strong>${state.likes.map(x=>B('delike:'+x,db[x].name+' ×','pill','Remove '+db[x].name)).join('')||'<span>All movements</span>'}${I('interests','filter','Edit Interests','bare tune')}</div>`}

const showTint={eyck:token('accent-oxidized-teal-deep'),renoirlove:token('cherry-500'),hoogstraten:token('accent-terracotta-deep'),raphaelmet:token('accent-muted-orchid-deep'),madrid:token('accent-ultramarine'),bullshow:token('accent-antique-gold-deep'),birds:token('accent-french-blue-deep')}
const pair=(a,b)=>[token(a),token(b)],moveInk={imp:pair('ground-powder-blue','accent-ultramarine'),edo:pair('cherry-500','cherry-100'),dut:pair('accent-oxidized-teal-deep','ground-butter-cream'),post:pair('ground-butter-cream','cherry-500'),ren:pair('cherry-200','cherry-600'),abs:pair('accent-muted-orchid','neutral-700'),north:pair('accent-olive-sage-deep','ground-pistachio-milk'),ear:pair('ground-peach-clay','accent-terracotta-deep'),bar:pair('artwork-aubergine','ground-rose-water'),roc:pair('ground-rose-water','accent-dusty-rose-deep'),neo:pair('artwork-parchment','accent-ultramarine'),rom:pair('accent-ultramarine-deep','ground-powder-blue'),pre:pair('artwork-moss-green','neutral-50'),sec:pair('accent-antique-gold','neutral-700'),exp:pair('accent-terracotta-deep','ground-peach-clay')}
/* ground, letter */
const rooms={story:[token('cherry-100'),token('cherry-500')]}
const showInk={eyck:pair('accent-oxidized-teal-deep','ground-butter-cream'),renoirlove:pair('cherry-200','cherry-600'),hoogstraten:pair('accent-terracotta-deep','ground-peach-clay'),raphaelmet:pair('accent-muted-orchid-deep','ground-lilac-mist'),madrid:[token('accent-ultramarine'),token('cherry-100')],bullshow:[token('accent-antique-gold'),token('neutral-700')],birds:[token('accent-french-blue'),token('neutral-700')]}
const bookInk=[[token('cherry-100'),token('cherry-500')],[token('cherry-600'),token('cherry-100')],[token('accent-oxidized-teal-deep'),token('ground-butter-cream')],[token('ground-butter-cream'),token('cherry-600')],[token('accent-ultramarine'),token('ground-powder-blue')]]
const hashN=t=>[...String(t)].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7),blankInk=(id,avoid)=>{const P=Object.values(moveInk).filter(v=>v[0]!==avoid);return P[hashN(id)%P.length]},blank=(id,cls='',avoid)=>{const [bg,fg]=blankInk(id,avoid);return `<span class="noimg ${cls}" role="img" aria-label="" aria-hidden="true" style="--bk:${bg};--fk:${fg}"><i></i></span>`};let paintTurn=0;const paint=v=>{if(!v||!v[0]){const P=Object.values(moveInk);v=P[paintTurn++%P.length]}const [bg,ink]=v;return `--ground:${bg};--letter:${ink}`}
function jacket(ids){
 return `<div class="jacket" aria-hidden="true">${ids.slice(0,3).reverse().map(i=>img(i)).join('')||sun}</div>`
}
function covers(limit=Infinity,cl='deck'){
 return `<div class="anthology ${cl}">${state.collections.slice(0,limit).map((c,n)=>{
 let ids=[...new Set([c.cover,...c.ids])].filter(Boolean)
 return `<a href="#collection/${n}" class="volume" style="${paint(bookInk[n%bookInk.length])}">${jacket(ids)}<div><span>${pad(n+1)} &nbsp; / &nbsp; ${c.ids.length} ${c.ids.length===1?'work':'works'}</span><h3>${esc(c.name)}</h3>${c.note?`<p>${esc(c.note)}</p>`:''}<span class="turn">View collection <i class=go></i></span></div></a>`}).join('')}</div>`
}
function shelf(f,home=true){
 let picks=[...new Set([...state.fav.slice().reverse(),...f])]
 return `<section class="studio" style="${paint(bookInk[0])}"><div><h2>${hand(home?'My Collections':'Your First Collection')}</h2><p>Which works would you hang together?</p>${row(B('curate','Start with an artwork <i class=go></i>','pill')+(home?L('gallery','My Collections','line'):''))}</div><button class="lift" data-act="curate" aria-label="Pick a first artwork">${jacket(picks)}</button></section>`
}
function curate(){
 let choices=[...new Set([...state.fav.slice().reverse(),...feed()])]
 modal('Choose Your First Work',`<div class="seed">${choices.map(i=>B('seed:'+i,img(i)+`<span>${db[i].name}</span>`,'seedArt')).join('')}</div>`,'wide curating')
}
function spotlight(rest){
 /* one painting a day, from the works that did not make the first row */
 const day=Math.floor(Date.now()/864e5),i=rest[day%rest.length],o=db[i]
 return `<section class="spot"><div class="wall">${img(i)}</div><div class="label"><div>${tag('Artwork of the day')}<h2>${L(i)}</h2></div><div><p>${L(o.a,db[o.a].name,'line')} · ${o.sub}<br>${o.medium} · ${db[o.m].name}</p><p>${o.body.split('. ')[0].replace(/\.$/,'')}.</p>${row(L(i,'Explore artwork <i class=go></i>','pill dark')+favorite(i,true))}</div></div></section>`
}
/* First visit of a session: the letters of EARTH are windows on today's picture. They grow until you are inside it, then it takes its place in the stack.
   Any key, click or scroll skips it, and it never plays with reduced motion. */
async function intro(){
 if(route()!=='home'||reduced.matches||!document.body?.append)return
 try{if(sessionStorage.getItem('earth-intro'))return;sessionStorage.setItem('earth-intro','1')}catch{return}
 const card=$('.editionArt[data-place="0"] img');if(!card)return
 const box=document.createElement('div'),cv=document.createElement('canvas'),pic=new Image()
 box.className='overture';box.setAttribute('aria-hidden','true');pic.src=card.src;pic.alt='';box.append(pic,cv);document.body.append(box);document.documentElement.classList.add('opening')
 let gone=false
 const events=['pointerdown','wheel','keydown','touchstart','hashchange']
 function dismiss(){if(gone)return;gone=true;box.remove();document.documentElement.classList.remove('opening');for(let k of events)window.removeEventListener(k,dismiss,true)}
 for(let k of events)window.addEventListener(k,dismiss,{capture:true,passive:true})
 const w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio||1,2),x=cv.getContext('2d'),glyphs=markPaths.map(p=>new Path2D(p))
 cv.width=w*dpr;cv.height=h*dpr
 const small=Math.min(w*.74,860)/markWidth,big=Math.max(h/10.5,w/56)*1.1
 function draw(k){
  const z=small*Math.pow(big/small,k),cx=w/2+(markT-markWidth/2)*small*(1-k),cy=h/2+(6-50)*small*(1-k)
  x.setTransform(dpr,0,0,dpr,0,0);x.globalCompositeOperation='source-over';x.fillStyle=token('cherry-500');x.fillRect(0,0,w,h)
  x.globalCompositeOperation='destination-out';x.translate(cx,cy);x.scale(z,z);x.translate(-markT,-6);for(const g of glyphs)x.fill(g)
 }
 x.fillStyle=token('cherry-500');x.fillRect(0,0,cv.width,cv.height)
 if(!await Promise.race([pic.decode().then(()=>true,()=>false),new Promise(r=>setTimeout(()=>r(false),1500))]))return dismiss()
 const start=performance.now()
 requestAnimationFrame(function frame(now){
  if(gone)return
  const k=Math.min(1,Math.max(0,((now-start)/1000-.75)/1))
  draw(k<.5?4*k**3:1-(-2*k+2)**3/2)
  if(k<1)return requestAnimationFrame(frame)
  cv.remove();box.style.background='none'
  const r=card.getBoundingClientRect(),cwid=card.offsetWidth,chei=card.offsetHeight,edge=getComputedStyle(card).borderTopWidth
  pic.animate([{left:0,top:0,width:w+'px',height:h+'px',borderWidth:'0px',transform:'none'},{left:r.x+r.width/2-cwid/2+'px',top:r.y+r.height/2-chei/2+'px',width:cwid+'px',height:chei+'px',borderWidth:edge,transform:'rotate(-2deg)'}],{duration:780,easing:'cubic-bezier(.77,0,.175,1)',fill:'forwards'}).finished.then(dismiss,dismiss)
 })
}
/* Type and pictures that answer the scroll. Nothing here hides text: with reduced motion, or without this script, every heading simply stands in place. */
let beat=0,lines=[]
function setType(){
 lines=[]
 if(reduced.matches)return onScroll()
 main.querySelectorAll('.heading h2,.studio h2,.insert h2,.about h2,.spot h2,.step h2').forEach(h=>{
  const text=h.textContent.trim(),one=!/\s/.test(text);let k=0
  const walkText=node=>[...node.childNodes].forEach(c=>{
   if(c.nodeType===1)return walkText(c)
   const f=document.createDocumentFragment()
   for(const part of c.data.split(one?/(?=.)/su:/(\s+)/)){if(!part)continue;if(/^\s+$/.test(part)){f.append(part);continue}const w=document.createElement('span');w.className='w';w.style.setProperty('--k',k++);w.textContent=part;f.append(w)}
   c.replaceWith(f)})
  walkText(h);if(one&&!h.querySelector('a'))h.setAttribute('aria-label',text)
  /* artwork page: short headings travel as far as a seven-word one, so every section moves alike */
  if(!one&&k>1&&h.closest('.band>.heading'))h.style.setProperty('--reach',Math.max(1,6/(k-1)).toFixed(2))
  h.classList.add(one?'letters':'words');lines.push(h)})
 main.querySelectorAll('.about>div>p,main[data-kind=j] .copy>p:not(:first-of-type)').forEach(p=>{
  const go=n=>[...n.childNodes].forEach(c=>{if(c.nodeType===1)return go(c);const t=document.createElement('template');t.innerHTML=c.data.split(/(\s+)/).map(x=>/^\s*$/.test(x)?x:`<span class="r">${esc(x)}</span>`).join('');c.replaceWith(t.content)});go(p);p.classList.add('read');lines.push(p)})
 onScroll()
}
function onScroll(){beat||=requestAnimationFrame(()=>{beat=0
 const H=innerHeight,left=document.documentElement.scrollHeight-H-scrollY,put=(el,k,v)=>el.style.setProperty(k,v.toFixed(3))
 for(const el of lines){
  const b=el.getBoundingClientRect(),top=b.top-Math.max(0,0)
  if(el.classList.contains('read')){const p=Math.min(1,Math.max(0,(H*.92-b.top)/(b.height+H*.3))),W=el.querySelectorAll('.r'),n=left<4?W.length:Math.round(p*W.length);if(el.n!==n){el.n=n;W.forEach((w,i)=>w.classList.toggle('on',i<n))}continue}
  let p=left<4?1:Math.min(1,Math.max(0,(H-top)/(H*.42)));put(el,'--p',1-(1-p)**2)}
 const m=$('svg.mast');if(m&&!reduced.matches)put(m,'--q',Math.min(1,scrollY/(H*.8)))
 const w=$('.wall');if(w&&!reduced.matches){const b=w.getBoundingClientRect();put(w,'--p',Math.min(1,Math.max(0,(H-b.top)/(H+b.height))))}
 document.querySelectorAll('.easel').forEach(e=>{const t=e.getBoundingClientRect();if(!t.width)return
  const S=e.parentElement.querySelectorAll('.step');[...e.children].forEach((a,n)=>{const cut=n?S[n].getBoundingClientRect().top-t.top:0;a.style.clipPath=`inset(${Math.max(0,Math.min(t.height,cut))}px 0 0 0)`;a.style.pointerEvents=cut<t.height/2?'':'none'})})
 const J=main.querySelectorAll('.jump button');if(J.length){let on=0;J.forEach((_,n)=>{if($('#group-'+n).getBoundingClientRect().top<H*.4)on=n});if(left<4)on=J.length-1;J.forEach((b,n)=>n===on?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'))}
})}
/* artworks turn towards the pointer */
document.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||reduced.matches)return
 const c=e.target.closest?.('article')?.querySelector('.tilt');if(document.tilted&&document.tilted!==c)['--x','--y'].forEach(p=>document.tilted.style.removeProperty(p))
 document.tilted=c;if(!c)return
 const b=c.closest('article').getBoundingClientRect();c.style.setProperty('--x',((e.clientX-b.left)/b.width*2-1).toFixed(3));c.style.setProperty('--y',((e.clientY-b.top)/b.height*2-1).toFixed(3))
},{passive:true})
/* the wall behind each painting takes its colour as soon as it is known */
main.addEventListener('pointerover',e=>{const r=e.target.closest('.strip');if(r&&!r.style.minHeight&&innerWidth>650)r.style.minHeight=r.offsetHeight+'px'})
addEventListener('resize',()=>main.querySelectorAll('.strip').forEach(r=>r.style.minHeight=''))
function hang(){main.querySelectorAll('[data-tone]').forEach(c=>{const i=c.dataset.tone;if(artGround[i]||i.startsWith('w-'))return fit(c);deriveTone(i).then(t=>{c.style.background=t;fit(c)}).catch(()=>{})})}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll)
function placeMap(){const c=$('canvas.place');if(!c||!window.Globe)return;const lat=+c.dataset.lat,lon=+c.dataset.lon,g=new Globe(c,{onPick(){},world:'js/world50.json',max:160,soft:true});g.rot=[-lon,-lat];g.z=13;g.set([{id:'x',kind:'dot',n:c.dataset.city,city:c.dataset.city,ll:[lat,lon]}],'x')}

function artwork(i){
let o=db[i],museum=db[o.m],a=db[o.a],p=db[o.p],secs=Math.round(window.TAPES?.[i+'-en']?.d||0),[lat,lon,url,street]=museum.more,addr=(street?street+', ':'')+museum.sub
let map=`https://www.openstreetmap.org/export/embed.html?bbox=${lon-.006},${lat-.004},${lon+.006},${lat+.004}&amp;layer=mapnik&amp;marker=${lat},${lon}`
let link=(label,key)=>`<h3>${label}</h3>${L(key,img(key)+`<strong>${db[key].name} <i class=go></i></strong>`,'entry '+db[key].k)}`
let section=(name,key,list)=>!list.length&&!companion[key]?'':`<section class="band">${head(name,viewAll(key,'of '+name.split('|').at(-1)))}${list.length?grid(list.slice(0,3),'three'):ext(companion[key][1],companion[key][0]+' · Museum record <i class=go></i>')}</section>`
let peers=x=>W.filter(y=>y!==i&&db[y][x]===o[x]),byHim=peers('a'),there=peers('m'),near=byHim.length&&there.length?[]:peers('p').filter(x=>!byHim.includes(x)&&!there.includes(x))
return `<section class="artHero" data-tone="${i}" style="background:${toneNow(i)}">${title(o.name,L(o.a,a.name,'line')+' · '+o.sub)}<div class="detail"><div class="frame bare2"><div class="stage">${img(i,o.name,'original')}</div></div><div class="copy">${row(B('replay',sun+' Step Inside','pill dark discover')+I('zoom:'+i,'zoom','Zoom artwork','round')+favorite(i,true)+'')}<dl>${[['Technique & material',o.medium],...(dimensions[W.indexOf(i)]?[['Dimensions',dimensions[W.indexOf(i)]+' cm']]:[]),['Period',p.sub],['Movement',L(o.p,p.name,'line')]].map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>${B('audio:'+i,`${icon('listen')}<span><b>Listen to Audio Guide</b><small>${o.name} · ${a.name}${secs?' · '+Math.floor(secs/60)+':'+pad(secs%60):''}</small></span><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 4.5l12 7.5-12 7.5Z"/></svg></i>`,'guide')}</div></div></section>
<section class="about band" data-tone="${i}" style="background:${toneNow(i)}"><div><h2>${hand('About the Artwork')}</h2><p>${o.body}</p>${readings[i]?`<p>${readings[i][0]}</p>`:''}<p>${p.body}</p></div><aside>${link('Artist',o.a)}<a class="venue" href="#${o.m}">${img(o.m)}<h3>${museum.name} <i class=go></i></h3></a><p>${addr}</p>${ext('www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(museum.name+', '+addr),'Get Directions <i class=go></i>')}${window.Globe?`<canvas class="place" data-lat="${lat}" data-lon="${lon}" data-city="${museum.sub.split(',')[0]}" role="img" aria-label="Map with ${museum.name} marked"></canvas>`:`<iframe loading="lazy" title="Map of ${museum.name}" src="${map}"></iframe>`}</aside></section>`+
(byHim.length?section('More By|'+a.name,o.a,byHim):'')+(told=>told.length?section('Related Articles','j',told):'')(ids('j').filter(j=>db[j].more.includes(i)))+(near.length?section('More From|'+p.name,o.p,near):'')+(there.length?section('Also At|'+museum.name,o.m,there):'')}

const GATED=['fav','collect','create','seed','curate','assign','visit','stamps','plan','book','edit','editprofile','upload','note','delike','interests']
function goHome(){d.open&&d.close();if(location.hash==='#home'||!location.hash)render();else location.hash='home'}
function guestPrompt(action,i){const what={fav:'add favourites',collect:'build collections',create:'build collections',seed:'build collections',curate:'build collections',assign:'build collections',visit:'collect museum stamps',stamps:'see your museum stamps',plan:'plan visits',book:'plan visits'}[action]||'save to your account',name=db[i]?.name
 modal(name?`Sign In To Save ${esc(name)}`:'Sign In To Continue',`<div class="gate"><p>You are browsing as a guest. Create a free account or sign in to ${what}. Everything you save stays in your account.</p><div class="gatebtns">${L('signin','Sign In','pill dark')}${L('signin/up','Create Account','pill')}${B('close','Keep Browsing','pill ghost')}</div></div>`,'gatebox')}
const onbSlides=()=>[
 ['--ground:#DFE6EE;--letter:#303D60','01 · Movements','Find Your Movement',`<div class="ob-move"><b>Impressionism</b><div class="ob-fl">${img('im')}</div><span>1860s–1890s</span></div>`],
 ['--ground:#252d48;--letter:#faf8f3','02 · Artworks And Articles','Read Every Story Behind A Work',`<div class="ob-art"><figure>${img('star')}<figcaption>The Starry Night<small>Vincent van Gogh · 1889</small></figcaption></figure><div>${['window','blue','rhythm'].filter(x=>db[x]).map(x=>`<p>${img(db[x].img?x:'star')}<span>${db[x].name}<small>${db[x].sub}</small></span></p>`).join('')}</div></div>`],
 ['--ground:#241f20;--letter:#faf8f3','03 · Scan','Scan A Painting, Hear Its Story',`<div class="ob-scan"><div>${img('pearl')}<i></i><p><b>Girl with a Pearl Earring</b><br>Found · Audio Guide Ready</p></div></div>`],
 ['--ground:#f6e1e5;--letter:#741f32','04 · My Collections','Build Your Own Collections',`<div class="ob-coll">${img('iris')}${img('star')}${img('im')}<p><b>Blue Hours</b><br>12 Works · Made By You</p></div>`],
 ['--ground:#303d60;--letter:#f6e1e5','05 · Exhibitions And Museums','Exhibitions, With The Museum Beside Them',`<div class="ob-show"><small>Current · 15 Oct 2026 – 17 Jan 2027</small><b>Masterpieces From Madrid</b>${img('maur')}<p><span><b>Mauritshuis</b>The Hague</span><span><b>Open Today</b>10:00–18:00</span><span><b>Tickets</b>From €19.50</span></p></div>`],
 ['--ground:#f4e8c9;--letter:#5b3a1a','06 · Museum Passport','Collect A Stamp At Every Museum',`<div class="ob-stamp"><em>+1 Stamp · Mauritshuis</em>${[1,2,3].map(n=>`<span class="ob-s s${n}">${img(['maur','star','pearl'][n-1])}<small>EARTH</small></span>`).join('')}</div>`]]
function signin(n){const up=n==='up',sl=onbSlides()
 return `<div class="auth"><section class="onb" aria-label="What you can do with EARTH">${sl.map(([v,k,t,body],i)=>`<div class="slide" style="${v};animation-delay:${i*3.5-21}s" aria-hidden="${i?'true':'false'}">${body}<div class="cap"><small>${k}</small><h2>${t}</h2></div></div>`).join('')}<div class="dots" aria-hidden="true">${sl.map((_,i)=>`<i style="animation-delay:${i*3.5-21}s"></i>`).join('')}</div><ul class="sr">${sl.map(x=>`<li>${x[2]}</li>`).join('')}</ul></section>
 <div class="authform"><nav class="seg2" aria-label="Account">${L('signin','Sign In',up?'':'on')}${L('signin/up','Sign Up',up?'on':'')}</nav><h1>${up?'Create Your <em>Account</em>':'Welcome <em>Back</em>'}</h1><p class="lede">${up?'Save favourites, build collections and keep a stamp from every museum you visit.':'Pick up your collections, your passport and the stories you saved.'}</p>
 <form id="auth" data-up="${up?1:''}">${up?'<label>Name<input name="name" autocomplete="name" required></label>':''}<label>Email<input type="email" name="email" autocomplete="email" required placeholder="you@example.com"></label><label>Password<input type="password" name="password" minlength="8" required autocomplete="${up?'new':'current'}-password" placeholder="${up?'At least 8 characters':'Your password'}"></label>${up?'<label class="check"><input type="checkbox" required> I agree to the Terms and the Privacy Notice.</label>':''}<button class="pill dark wide" type="submit">${up?'Create Account':'Sign In'}</button></form>
 <div class="or"><i></i>Or<i></i></div>${B('auth','Continue Without An Account','pill wide')}<p class="note">As a guest you can read every story, artwork and exhibition. Saving favourites, building collections and earning stamps need an account.</p></div></div>`}

const XIMG={"durer": "img/a-img-albrecht-d-rer.jpg", "gentileschi": "img/a-img-artemisia-gentileschi.jpg", "greco": "img/a-img-el-greco.jpg", "hals": "img/a-img-frans-hals.jpg", "giotto": "img/a-img-giotto.jpg", "courbet": "img/a-img-gustave-courbet.jpg", "holbein": "img/a-img-hans-holbein-the-younger.jpg", "repin": "img/a-img-ilya-repin.jpg", "turner": "img/a-img-j-m-w-turner.jpg", "ingres": "img/a-img-jean-auguste-dominique-ingres.jpg", "sargent": "img/a-img-john-singer-sargent.jpg", "vigee": "img/a-img-lisabeth-vig-e-le-brun.jpg", "hamdi": "img/a-img-osman-hamdi-bey.jpg", "rubens": "img/a-img-peter-paul-rubens.jpg", "titian": "img/a-img-titian.jpg", "hiroshige": "img/a-img-utagawa-hiroshige.jpg", "homer": "img/a-img-winslow-homer.jpg", "apk": "img/m-img-alte-pinakothek.jpg", "bel": "img/m-img-belvedere.jpg", "bri": "img/m-img-british-museum.jpg", "uff": "img/m-img-gallerie-degli-uffizi.jpg", "arc": "img/m-img-istanbul-archaeological-museums.jpg", "khm": "img/m-img-kunsthistorisches-museum.jpg", "maur": "img/m-img-mauritshuis.jpg", "ors": "img/m-img-mus-e-d-orsay.jpg", "lou": "img/m-img-mus-e-du-louvre.jpg", "pra": "img/m-img-museo-del-prado.jpg", "moma": "img/m-img-museum-of-modern-art.jpg", "tre": "img/m-img-new-tretyakov-gallery.jpg", "pma": "img/m-img-philadelphia-museum-of-art.jpg", "rij": "img/m-img-rijksmuseum.jpg", "gug": "img/m-img-solomon-r-guggenheim-museum.jpg", "tmo": "img/m-img-tate-modern.jpg", "metny": "img/m-img-the-metropolitan-museum-of-art.jpg", "lon": "img/m-img-the-national-gallery.jpg", "vgm": "img/m-img-van-gogh-museum.jpg", "bor#work": "img/m-work-galleria-borghese.jpg", "uff#work": "img/m-work-gallerie-degli-uffizi.jpg", "mod#work": "img/m-work-istanbul-modern.jpg", "krm#work": "img/m-work-kr-ller-m-ller-museum.jpg", "orr#work": "img/m-work-mus-e-de-l-orangerie.jpg", "ngi#work": "img/m-work-national-gallery-of-ireland.jpg", "tre#work": "img/m-work-new-tretyakov-gallery.jpg", "ste#work": "img/m-work-stedelijk-museum.jpg", "wal#work": "img/m-work-the-wallace-collection.jpg", "abe": "img/p-img-abstract-expressionism.jpg", "nou": "img/p-img-art-nouveau.jpg", "bau": "img/p-img-bauhaus.jpg", "byz": "img/p-img-byzantine-art.jpg", "cub": "img/p-img-cubism.jpg", "dad": "img/p-img-dada.jpg", "fau": "img/p-img-fauvism.jpg", "fut": "img/p-img-futurism.jpg", "got": "img/p-img-gothic.jpg", "man": "img/p-img-mannerism.jpg", "rea": "img/p-img-realism.jpg", "vnc": "img/p-img-venetian-school.jpg", "min": "img/p-img-minimalism.jpg", "pop": "img/p-img-pop-art.jpg", "sym": "img/p-img-symbolism.jpg", "w-madonna": "img/w-w-madonna.jpg", "w-medusa": "img/w-w-medusa.jpg", "w-venus-de-milo": "img/w-w-venus-de-milo.jpg", "w-the-tempest": "img/w-w-the-tempest.jpg", "w-madame-de-pompadour": "img/w-w-madame-de-pompadour.jpg", "w-venus-of-willendorf": "img/w-w-venus-of-willendorf.jpg", "w-the-school-of-athens": "img/w-w-the-school-of-athens.jpg", "w-senecio": "img/w-w-senecio.jpg", "w-ishtar-gate": "img/w-w-ishtar-gate.jpg", "w-winged-victory-of-samothrace": "img/w-w-winged-victory-of-samothrace.jpg", "w-the-potato-eaters": "img/w-w-the-potato-eaters.jpg", "w-reply-of-the-zaporozhian-cossacks": "img/w-w-reply-of-the-zaporozhian-cossacks.jpg", "w-luncheon-on-the-grass": "img/w-w-luncheon-on-the-grass.jpg", "w-wheatfield-with-crows": "img/w-w-wheatfield-with-crows.jpg", "w-olympia": "img/w-w-olympia.jpg", "w-bedroom-in-arles": "img/w-w-bedroom-in-arles.jpg", "w-virgin-of-vladimir": "img/w-w-virgin-of-vladimir.jpg", "w-augustus-of-prima-porta": "img/w-w-augustus-of-prima-porta.jpg", "w-standard-of-ur": "img/w-w-standard-of-ur.jpg", "sta": "img/m-img-sta.jpg", "thy": "img/m-img-thy.jpg", "alb": "img/m-img-alb.jpg", "tie": "img/m-img-tie.jpg", "bkm": "img/m-img-bkm.jpg", "w-paris-street-rainy-day": "img/w-w-paris-street-rainy-day.jpg", "w-at-the-moulin-rouge": "img/w-w-at-the-moulin-rouge.jpg", "w-the-old-guitarist": "img/w-w-the-old-guitarist.jpg"},LOGOS={"chi": "img/m-logo-art-institute-of-chicago.png", "bel": "img/m-logo-belvedere.png", "khm": "img/m-logo-kunsthistorisches-museum.png", "maur": "img/m-logo-mauritshuis.png", "mfa": "img/m-logo-museum-of-fine-arts-boston.png", "moma": "img/m-logo-museum-of-modern-art.png", "nga": "img/m-logo-national-gallery-of-art.png", "rij": "img/m-logo-rijksmuseum.png", "sta": "img/m-logo-st-del-museum.png", "vgm": "img/m-logo-van-gogh-museum.png"}
for(const [k,p] of Object.entries(XIMG)){const work=k.endsWith('#work'),id=k.replace('#work','');if(!db[id])continue
 if(db[id].k==='m'){if(work&&!LOGOS[id]){pics['x-'+id]=p;db[id].img='x-'+id}else if(!work&&(LOGOS[id]||!XIMG[id+'#work'])&&!hasPicRaw(id)){pics['x-'+id]=p;db[id].img='x-'+id}}
 else if(!hasPicRaw(id)){pics['x-'+id]=p;db[id].img='x-'+id}}
function hasPicRaw(i){const v=pics[db[i]?.img||i]||'';return !!v&&!/^data:image\/svg/.test(v)&&!/^http/.test(v)}

{const pool={},seen={};for(const [id,o] of Object.entries(db)){if(o.k==='w'&&hasPicRaw(id))(pool[o.m]=pool[o.m]||[]).push(o.img||id)}
 for(const [id,o] of Object.entries(db)){if(o.k==='m'&&!hasPicRaw(id)&&pool[id]?.length)db[id].img=pool[id][0]}
 const arts=Object.entries(db).filter(([i,o])=>o.k==='a').map(([i,o])=>[i,o.name.split(' ').at(-1)]).filter(([i,l])=>l.length>3)
 for(const [id,o] of Object.entries(db)){if(o.k!=='e'||hasPicRaw(id))continue;const hit=arts.find(([i,l])=>o.name.includes(l)&&(hasPicRaw(i)||Object.values(db).some(w=>w.k==='w'&&w.a===i&&hasPicRaw(w.id||''))));if(hit&&hasPicRaw(hit[0])){db[id].img=db[hit[0]].img||hit[0];continue};const P=[...(hasPicRaw(o.m)?[db[o.m].img||o.m]:[]),...(pool[o.m]||[])];if(!P.length)continue;const n=seen[o.m]=(seen[o.m]||0)+1;db[id].img=P[(n-1)%P.length]}}

function sourcesPage(){const S=[['Museums And Collections',[['The Museum of Modern Art','Collection records, essays and provenance for The Starry Night and modern works.','moma.org'],['The Metropolitan Museum of Art','Collection records and exhibition listings.','metmuseum.org'],['Rijksmuseum','Collection records for Dutch Golden Age works.','rijksmuseum.nl'],['Mauritshuis','Collection, exhibitions and visitor information.','mauritshuis.nl'],['Musée d’Orsay','Impressionist and Post-Impressionist collection records.','musee-orsay.fr'],['The National Gallery, London','Collection records and exhibition listings.','nationalgallery.org.uk'],['Art Institute of Chicago','Open-access collection records.','artic.edu'],['Museo del Prado','Collection records for Spanish and Flemish painting.','museodelprado.es'],['Gallerie degli Uffizi','Collection records for Renaissance painting.','uffizi.it'],['Van Gogh Museum','Collection and research on Vincent van Gogh.','vangoghmuseum.nl']]],['Letters And Research',[['Vincent van Gogh: The Letters','Annotated edition of the complete letters, Van Gogh Museum and Huygens Institute.','vangoghletters.org'],['Richard Thomson, Vincent van Gogh: The Starry Night','The Museum of Modern Art, New York, 2008.',''],['Smarthistory','Art history essays and videos by specialists.','smarthistory.org'],['Encyclopaedia Britannica','Biographies, movements and periods.','britannica.com']]],['Images And Data',[['Wikimedia Commons','Public-domain images of artworks, museum buildings and museum logos.','commons.wikimedia.org'],['Wikidata','Links between artworks, artists, movements and museums.','wikidata.org'],['Google Arts & Culture','High-resolution views of works in partner museums.','artsandculture.google.com']]]]
 return title('Sources','Where the facts, dates and pictures come from')+`<p class="srcintro">The facts, dates and pictures on EARTH come from the museums that hold the works and from the references below. Images are in the public domain unless noted. Museum logos belong to their museums.</p>`+S.map(([h,rows])=>`<section class="srcs"><h2>${h}</h2><ol>${rows.map(([n,d,u])=>`<li><b>${n}</b><span>${d}</span>${u?`<a href="https://${u}" target="_blank" rel="noopener">${u}</a>`:'<i></i>'}</li>`).join('')}</ol></section>`).join('')}
function profile(){
return title('Profile',`${count(state.fav.length,'favorite')} · ${count(state.collections.length,'collection')} · ${count(state.visits.length,'visit')} · ${state.lang==='tr'?'Türkçe':'English'}`)+`<div class="identity"><span class="monogram">${state.photo?`<img alt="" src="${esc(state.photo)}">`:icon('person')}</span><div class="idtext"><strong>${esc(state.name)||'Guest'}</strong>${state.city?' · '+esc(state.city):''}${state.bio?`<div>${esc(state.bio)}</div>`:''}</div>${B('editprofile','Edit Profile')}</div>`+passBand()}
const stampOf=(i,v)=>STAMPS[i]?stamp(i,v):img(i,db[i].name)
const folio=(i,v)=>`<article class="folio">${B('enlarge:'+i,stampOf(i,v),v?'print':'print blank')}<h3>${L(i)}</h3><p>${db[i].sub}</p>${v?`<time datetime="${v.date}">${nice(v.date)}</time>`:''}${B('visit:'+i,v?'Record another visit':'Record visit','line')}</article>`
function passBand(){const been=[...new Set(state.visits.map(v=>v.id))],rest=Object.keys(editions).filter(i=>db[i]&&STAMPS[i]&&!been.includes(i))
return `<section class="insert passbook"><div class="passhead"><h2>${hand('Museum Passport')}</h2>${rest.length?B('stamps','See Other Museum Stamps','line'):''}</div><p>${been.length?count(been.length,'stamp')+' collected.':'Your first museum visit will earn a stamp.'}</p>
${been.length?`<div class="album">${been.map(i=>folio(i,state.visits.find(v=>v.id===i))).join('')}</div>`:row(L('m','Find a museum','pill'))}</section>`}
function otherStamps(){const been=state.visits.map(v=>v.id),rest=Object.keys(editions).filter(i=>db[i]&&STAMPS[i]&&!been.includes(i));modal('Other Museum Stamps',`<p>${count(rest.length,'stamp')} waiting. Record a visit to collect one.</p><div class="album">${rest.map(i=>folio(i)).join('')}</div>`,'stampbook')}

let photo
function editProfile(){
photo=state.photo

modal('Edit Profile',`<form id="settings"><label>Profile photo<input type="file" id="avatar" accept="image/jpeg,image/png,image/webp"></label><label>Display name<input name="username" value="${esc(state.name)}" autocomplete="nickname" maxlength="42"></label><label>Short bio<input name="bio" value="${esc(state.bio)}" maxlength="140"></label><label>Location<input name="city" value="${esc(state.city)}" maxlength="60"></label><label>Audio language<select name="lang"><option value="en">English</option><option value="tr" ${state.lang==='tr'?'selected':''}>Türkçe</option></select></label>${row('<button class="pill dark">Save changes</button>'+B('close','Cancel'))}</form><div class="row small">${B('interests','Edit Interests','line')}${L('planner','Visit Planner','line')}${L('credits','Image credits','line')}</div>`)
$('#avatar').onchange=async e=>{let input=e.target,file=input.files[0];if(!file)return
let save=input.form.querySelector('button');save.disabled=true
try{let image=await createImageBitmap(file),c=document.createElement('canvas'),s=Math.min(image.width,image.height);c.width=c.height=240;c.getContext('2d').drawImage(image,(image.width-s)/2,(image.height-s)/2,s,s,0,0,240,240);if(input.isConnected)photo=c.toDataURL('image/jpeg',.88);image.close();input.setCustomValidity('')}catch{input.setCustomValidity('Choose a different photo.');input.reportValidity()}finally{save.disabled=false}}}


function feed(){let fav=[...state.fav,...state.collections.flatMap(c=>c.ids)],score=i=>{let o=db[i];return +state.likes.includes(o.p)*100+state.visits.filter(v=>v.id===o.m).length*3+fav.reduce((a,x)=>a+(db[x].a===o.a?4:db[x].p===o.p?2:0),0)-Number(fav.includes(i))*10}
return PW.slice().sort((a,b)=>score(b)-score(a))}


const slides=['iris','pearl','sun','supp','red','sunday','bridge','bird','star','bull','lisa','im','fuji','wave']
const pad=n=>String(n).padStart(2,'0'),wrap=n=>(slides.length+n%slides.length)%slides.length


const markPaths=["M0.0 0.0L0.0 100.0L35.9 100.0L35.9 96.1L4.4 96.1L4.4 62.1L30.7 62.1L30.7 58.3L4.4 58.3L4.4 3.9L35.9 3.9L35.9 0.0Z", "M195.1 100.0L137.4 0.0L79.9 100.0L95.2 100.0L113.7 67.7L160.8 67.7L179.8 100.0ZM120.3 56.3L137.2 26.7L154.5 56.3Z", "M219.1 0.0L219.1 100.0L233.0 100.0L233.0 77.6L256.4 100.0L275.3 100.0L239.9 65.9Q244.6 64.8 249.0 62.5Q257.3 58.1 262.1 50.4Q267.0 42.6 267.0 33.5Q267.0 17.6 257.0 8.8Q247.2 0.0 229.6 0.0ZM233.0 54.5L233.0 12.4Q242.2 13.0 247.2 17.7Q253.1 23.1 253.1 33.6Q253.1 39.5 250.1 44.2Q247.1 49.0 242.0 51.8Q237.8 54.1 233.0 54.5Z", "M346.4 12.3L369.2 12.3L369.2 0.0L309.3 0.0L309.3 12.3L332.4 12.3L332.4 100.0L346.4 100.0Z", "M419.2 0.0L419.2 100.0L423.6 100.0L423.6 61.9L492.1 61.9L492.1 100.0L496.5 100.0L496.5 0.0L492.1 0.0L492.1 58.0L423.6 58.0L423.6 0.0Z"],markWidth=496.5,markT=339.2
const mast=`<svg aria-hidden="true" class="mast" viewBox="0 0 496.5 100" preserveAspectRatio="xMidYMin meet">${markPaths.map(d=>`<path d="${d}"/>`).join('')}</svg>`
function spread(n,current=slide){return wrap(n-current+7)-7}
function printCard(i,n){
 const place=spread(n)
 return `<button type="button" class="editionArt" data-place="${place}" data-act="print:${n}" aria-label="${place?'Show':'Explore'} ${db[i].name}" ${Math.abs(place)>1?'inert':''}>${img(i,db[i].name)}</button>`
}
function issueInfo(){
 const i=slides[slide],o=db[i]
 return `<h1>${L(i)}</h1><p>${L(o.a)} <span>·</span> ${o.sub} <span>·</span> ${L(o.p)}</p>`
}
function issueTools(){
 const i=slides[slide]
 return `${L(i,'Explore artwork','pill dark')}`
}
const printSave=()=>favorite(slides[slide],true).replace('class="round','class="round white lens')
function orbit(){return `<section class="issue" aria-roledescription="carousel" aria-label="Art selection">
<div class="printRoom">${mast}<div class="prints">${slides.map(printCard).join('')}${printSave()}<div class="issueTools">${issueTools()}</div></div></div>
<div class="colophon"><span class="folioNo">${pad(slide+1)} <i>/</i> ${pad(slides.length)}</span>${I('prev','prev','Previous artwork')}<div class="issueInfo" aria-live="polite" aria-atomic="true">${issueInfo()}</div>${I('next','next','Next artwork')}</div></section>`}
function pick(n){
 const area=$('.issue')
 if(!area||slide===wrap(n))return
 slide=wrap(n)
 area.querySelectorAll('.editionArt').forEach((el,j)=>{
  const place=spread(j)
  el.dataset.place=place
  el.inert=Math.abs(place)>1
  el.setAttribute('aria-label',(place?'Show ':'Explore ')+db[slides[j]].name)
 })
 $('.issueInfo').innerHTML=issueInfo()
 $('.issueTools').innerHTML=issueTools()
 $('.lens').outerHTML=printSave();placeLens()
 if(!reduced.matches)for(const s of ['.lens','.issueTools'])$(s).animate([{opacity:0},{opacity:0}],600)
 $('.folioNo').innerHTML=pad(slide+1)+' <i>/</i> '+pad(slides.length)
 if(!reduced.matches)$('.issueInfo').animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:420,easing:'ease-out'})
}


/* the save button sits in the upper right corner of the front painting, which leans by 2 degrees */
function placeLens(){
 const lens=$('.lens'),art=$('.editionArt[data-place="0"]'),pic=art?.querySelector('img')
 if(!lens||!pic)return
 const x=pic.offsetWidth/2-42,y=42-pic.offsetHeight/2
 lens.style.left=art.offsetLeft+x+y*.035-22+'px'
 lens.style.top=art.offsetTop+y-x*.035-22+'px'
 /* the explore button lies along the lower edge of the same painting */
 const open=$('.prints .issueTools'),low=pic.offsetHeight/2-46
 open.style.width=Math.min(pic.offsetWidth-44,420)+'px'
 open.style.left=art.offsetLeft+low*.035+'px'
 open.style.top=art.offsetTop+low+'px'
}
document.addEventListener('load',e=>{if(e.target.closest?.('.editionArt'))placeLens()},true)
addEventListener('resize',placeLens)
for(const k of ['pointerover','focusin'])document.addEventListener(k,e=>{if(e.target.closest?.('.prints'))placeLens()})
let dragStart=null,suppressTap=false
document.addEventListener('pointerdown',e=>{
 const art=e.target.closest('.editionArt')
 if(!art||e.button!==0||!e.isPrimary)return
 suppressTap=false
 dragStart={art,x:e.clientX,y:e.clientY,id:e.pointerId}
 art.setPointerCapture(e.pointerId)
})
document.addEventListener('pointermove',e=>{
 if(!dragStart||e.pointerId!==dragStart.id)return
 const {art,x,y}=dragStart,dx=e.clientX-x
 if(Math.abs(dx)>7&&Math.abs(dx)>Math.abs(e.clientY-y)){
  suppressTap=true
  if(!reduced.matches){art.classList.add('held');art.style.setProperty('--shift',Math.max(-200,Math.min(200,dx))+'px')}
 }
})
function releasePrint(e){
 if(!dragStart||e.pointerId!==dragStart.id)return
 const {art,x,y}=dragStart,dx=e.clientX-x
 dragStart=null
 art.classList.remove('held');art.style.removeProperty('--shift')
 if(e.type==='pointerup'&&Math.abs(dx)>40&&Math.abs(dx)>Math.abs(e.clientY-y)){suppressTap=true;pick(slide+(dx<0?1:-1))}
 setTimeout(()=>suppressTap=false,180)
}
document.addEventListener('pointercancel',releasePrint)
document.addEventListener('pointerup',releasePrint)
document.addEventListener('keydown',e=>{
 if(!$('.issue')||d.open||e.altKey||e.metaKey||e.ctrlKey||scrollY>innerHeight*.65||e.target.closest('aside,input,textarea,select'))return
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return
 e.preventDefault()
 const restore=e.target.closest('.editionArt')
 pick(slide+(e.key==='ArrowLeft'?-1:1))
 if(restore)$('.editionArt[data-place="0"]').focus({preventScroll:true})
})

function featureRows(list){return grid(list,'three stories')}
function home(){let f=feed(),top=db[f[0]],told=ids('j').filter(j=>db[j].more.includes(top.id)),extras=[...new Set([top.p,...told,...ids('j')])].slice(0,Math.max(3,told.length+1)),artists=[...new Set(f.map(i=>db[i].a))].slice(0,5)
return orbit()+`<div class="page selection">${choices()}${head('Picked for you')}${grid(f.slice(0,3),'curated')}</div>
${spotlight(f.slice(3).filter(i=>['star','wave','bridge','sunday','red','supp','im','fuji'].includes(i)))}
<div class="page">${head('Follow the art',viewAll('j','stories'))}${grid([...new Set([...told,...ids('j')])].slice(0,3))}</div><div class="page moves">${head('Find your movement',viewAll('p','movements'))}${grid([...new Set([top.p,...['exp','abs','imp'].filter(p=>p!==top.p)])].slice(0,3))}</div><div class="page">${head('Exhibitions to explore',viewAll('e','exhibitions'))}${grid(shows().slice(0,3))}</div><div class="page artists">${head('Meet the artists',viewAll('a','artists'))}${grid(artists)}</div><div class="page">${head('Museum index',viewAll('m','museums'))}${grid(M.slice(0,5))}</div>`}

function filters(items,active,act){return '<div class="filters" role="group" aria-label="Filter">'+items.map(([id,t])=>B(act+':'+id,t,'pill '+(id===active?'dark':'')).replace('<button',`<button aria-pressed="${id===active}"`)).join('')+'</div>'}
function front3(list){
 return `<div class="front">${list.map((i,n)=>{const o=db[i],art=o.img;return `<article data-tone="${art}" style="background:${toneNow(art)}">${L(i,`<div class="crop">${img(i)}</div><div class="says">${badge('read','Article')}<h3>${o.name}</h3>${n?'':`<p>${plain(o.body).split('||')[0]}</p>`}<span>${o.sub} · ${Math.ceil(plain(o.body).split(/\s+/).length/210)} min read</span></div>`)}</article>`}).join('')}</div>`
}
function stories(opt='All'){
 const tape=i=>`<article class="tape">${B('audio:'+i,`<span class="crop">${img(i)}</span><span class="who"><b>${db[i].name}</b><span>${db[db[i].a].name} · ${time(i)}</span></span><i class="press"><span class="sr">Listen</span>${icon('listen')}</i>`,'play')}</article>`
 const time=i=>{const s=Math.round(window.TAPES?.[i+'-en']?.d||60);return Math.floor(s/60)+':'+pad(s%60)}
 const front=['nine','gold','water'],topic=t=>ids('j').filter(i=>!front.includes(i)&&t.test(db[i].sub))
 const groups=[
  ['Highlighted Stories','',front3(front)],
  ['Looking Closely','',grid(topic(/^(Looking|Visual)/))],
  ['Making','',grid(topic(/^(Studio|Materials|Conservation)/))],
  ['History And Places','',grid(topic(/^(History|Places|Nature|News)/))],
  ['Audio Guides','',`<div class="tapes">${['iris','sunday','fuji','bull','supp','bird'].map(tape).join('')}</div>`],
  ['Step Inside','',grid(['star','ninth','kiss'])],
  ['Artists',viewAll('a','artists'),grid(ids('a').slice(0,5))],
  ['Movements',viewAll('p','movements'),grid(['imp','bar','sec'])],
  ['Exhibitions',viewAll('e','exhibitions'),grid(shows().slice(0,3))]]
 return title('Stories',`${count(ids('j').length,'article')} and 6 audio guides`)+filters(['All',...groups.slice(1).map(g=>g[0])].map(t=>[t,t]),opt,'filter')+groups.filter(g=>opt==='All'||g[0]===opt).map(([t,a,body],n)=>`<section class="group" id="group-${n}">${head(t,a)}${body}</section>`).join('')
}
/* coloured panels pass on the left, the picture stands still on the right and changes with them */
function walk(steps){
 const stacks=steps.some(x=>Array.isArray(x[0]));return `<div class="walk${stacks?' stacks':''}"><div class="passes">${steps.map(([pic,link,name,body],n)=>`<section class="step" style="${paint(bookInk[n%bookInk.length])}"><a class="still" href="#${link}" tabindex="-1" aria-hidden="true">${Array.isArray(pic)?jacket(pic):img(pic)}</a><div class="panel">${body}</div></section>`).join('')}</div><div class="easel" aria-hidden="true">${stacks?'':steps.map(([pic,link])=>`<a href="#${link}" tabindex="-1">${img(pic)}</a>`).join('')}</div></div>`
}
const eras=CATALOGUE.eras
/* every long list opens in groups and grows on request */
let pages=1
const land=i=>db[i].sub.split(', ').at(-1),CONTINENTS={Europe:'Albania,Austria,Belgium,Bulgaria,Croatia,Czechia,Denmark,Estonia,Finland,France,Germany,Greece,Hungary,Iceland,Ireland,Italy,Latvia,Lithuania,Luxembourg,Netherlands,Norway,Poland,Portugal,Romania,Russia,Serbia,Slovakia,Slovenia,Spain,Sweden,Switzerland,Ukraine,United Kingdom,Vatican City',Americas:'Argentina,Brazil,Canada,Chile,Colombia,Cuba,Mexico,Peru,United States,Uruguay',Asia:'Armenia,Azerbaijan,Bangladesh,China,Georgia,India,Indonesia,Iran,Israel,Japan,Jordan,Kazakhstan,Lebanon,Malaysia,Pakistan,Philippines,Qatar,Saudi Arabia,Singapore,South Korea,Taiwan,Thailand,Türkiye,United Arab Emirates,Uzbekistan,Vietnam',Africa:'Egypt,Ethiopia,Ghana,Kenya,Morocco,Nigeria,Senegal,South Africa,Tunisia',Oceania:'Australia,New Zealand'}
const region=i=>Object.keys(CONTINENTS).find(c=>CONTINENTS[c].split(',').includes(land(i))),eraOf=p=>Object.keys(eras).find(e=>eras[e].includes(p)),school=i=>(db[related(i)[0]]||{}).p||AMOVE[i]
const plural={w:['work'],a:['artist'],m:['museum'],p:['movement'],e:['exhibition']}
function groupsOf(k,list){
 if(k==='a')return ids('p').map(p=>[L(p),db[p].sub,list.filter(i=>school(i)===p),moveInk[p]])
 if(k==='p')return Object.keys(eras).map((e,n)=>[e,'',eras[e].filter(i=>list.includes(i)),CATALOGUE.ink(n)])
 if(k==='e')return ['Current','Upcoming','Past'].map((t,n)=>[t,['On now','Opening soon','Closed'][n],list.filter(i=>showStatus(db[i])===t),[moveInk.dut,moveInk.sec,moveInk.neo][n]])
 return [...new Set(list.map(land))].sort((a,b)=>a.localeCompare(b,'en')).map((c,n)=>[c,'',list.filter(i=>land(i)===c),CATALOGUE.ink(n)])}
function listing(k,opt='All'){if(k==='j')return stories(opt)
 let list=k==='e'?shows():ids(k).filter(i=>i!=='unk')
 const choices=k==='e'?['Current','Upcoming','Past']:k==='m'?['Online museums',...Object.keys(CONTINENTS)]:Object.keys(eras)
 if(opt!=='All')list=list.filter(i=>k==='e'?showStatus(db[i])===opt:k==='w'?eraOf(db[i].p)===opt:k==='a'?eraOf(school(i))===opt:k==='p'?eras[opt]?.includes(i):opt==='Online museums'?online[i]:region(i)===opt)
 const total=k==='w'?count(list.length,'work')+' in '+count(new Set(list.map(i=>db[i].m)).size,'museum'):k==='m'?count(list.length,'museum')+' in '+count(new Set(list.map(land)).size,'country','countries'):k==='e'?count(list.length,'exhibition')+' at '+count(new Set(list.map(i=>db[i].m)).size,'museum'):k==='p'?count(list.length,'movement')+' and periods':count(list.length,'artist')+' in the catalogue'
 let body,all=list.length
 if(k!=='e'){list=[...list.filter(hasPic),...list.filter(i=>!hasPic(i))];body=`<h2 class="sr">${kinds[k]}</h2><div class="paged">${grid(list)}</div>`}
 else{const sets=groupsOf(k,list).filter(g=>g[2].length).map(g=>[g[0],g[1],[...g[2].filter(hasPic),...g[2].filter(i=>!hasPic(i))],g[3]]);body=`<div class="schools of-${k} paged">${sets.map(([t,sub,a,ink])=>`<section><div class="sign"><h2>${t}</h2>${sub?`<p>${sub}</p>`:''}<b class="chip" style="${paint(ink||moveInk.imp)}">${count(a.length,plural[k][0])}</b></div>${grid(a)}</section>`).join('')}</div>`}
 return title(kinds[k],total)+filters(['All',...choices].map(i=>[i,i]),opt,'filter')+(opt==='Online museums'?'<p>Choose a museum to view its works online and open its digital collection.</p>':'')+body+`<div class="moreband"><p role="status">Showing ${all} of ${all}</p>${B('more','View More','pill')}</div>`}
const hasPic=i=>hasPicRaw(i)
function pageList(){const P=main.querySelector('.paged');if(!P)return;const arts=[...P.querySelectorAll('article')];if(!arts.length)return;arts.forEach(a=>a.hidden=false);const top=arts[0].getBoundingClientRect().top,cols=Math.max(1,arts.filter(a=>Math.abs(a.getBoundingClientRect().top-top)<4).length),lim=cols*10*(pages||1)
 arts.forEach((a,n)=>a.hidden=n>=lim);P.querySelectorAll('section').forEach(x=>x.hidden=![...x.querySelectorAll('article')].some(a=>!a.hidden));const shown=Math.min(lim,arts.length),band=main.querySelector('.moreband');if(band){band.hidden=shown>=arts.length;band.querySelector('p').textContent=`Showing ${shown} of ${arts.length}`}}
addEventListener('resize',()=>{clearTimeout(pageList.t);pageList.t=setTimeout(pageList,150)})

const showWord={eyck:'Van Eyck',renoirlove:'Renoir',hoogstraten:'Hoogstraten',raphaelmet:'Raphael',madrid:'Madrid',bullshow:'The Bull',birds:'Birds'}
/* what is on now comes first, then what is next, then what has closed */
const shows=()=>{const o={Current:0,Upcoming:1,Past:2};return ids('e').sort((a,b)=>o[showStatus(db[a])]-o[showStatus(db[b])]||(showStatus(db[a])==='Past'?-1:1)*db[a].more[0].localeCompare(db[b].more[0]))}
function exhibition(i){
 const o=db[i],word=showWord[i],now=showStatus(o)
 const run=`<div class="run" aria-hidden="true" style="--turn:${Math.round(o.name.length*3.3)}s">${`<span>${o.name}</span>`.repeat(4)}</div>`
 return `${title(o.name,now+' · '+L(o.m,db[o.m].name+', '+db[o.m].sub.split(',')[0],'line'))}<section class="stage2${reduced.matches?' held':''}">${run}<div class="xpic">${img(i,o.name)}${run}</div>${B('hold','<i></i>','round',(reduced.matches?'Play':'Pause')+' the moving title')}</section><section class="showInfo"><h2>${o.sub}</h2><div class="copy">${o.body.split('||').map(t=>`<p>${t}</p>`).join('')}${row(audioBtn(i)+(now!=='Past'?B('plan:'+o.m+':'+i,'Plan a visit','pill dark'):''))}${db[o.m].more[2]?`<p>Admission and hours are on the ${ext(db[o.m].more[2],'museum’s website')}.</p>`:'<p>Check admission and hours with the museum before you travel.</p>'}</div></section>
${!related(o.m).length?'':head('From the collection',L(o.m,db[o.m].name,'line'))+grid(related(o.m).sort((a,b)=>(b===o.img)-(a===o.img)).slice(0,3),'three')}${head('More exhibitions',viewAll('e','exhibitions'))}${grid(shows().filter(x=>x!==i).slice(0,3),'three')}`
}
const bios={"michelangelo": ["He signed letters as a sculptor and complained about being made to paint. Then he covered some five hundred square metres of the Sistine ceiling, largely by his own hand, in about four years.", "He trained in the workshop of Domenico Ghirlandaio and studied the sculptures in the Medici garden. The Pietà and the David made him famous before he was thirty. Pope Julius II then called him to Rome for a tomb and gave him a ceiling instead.", "He returned to the Sistine Chapel in 1536 to paint The Last Judgment on the altar wall. In his seventies he took charge of the new St Peter’s and designed its dome. He was still carving another Pietà a few days before he died at eighty-eight."], "raphael": ["He absorbed Leonardo’s softness and Michelangelo’s force and made both look effortless. He died at thirty-seven with a workshop of around fifty and Rome in mourning.", "His father was a painter at the court of Urbino, and Raphael ran a workshop of his own while still in his teens. Four years in Florence taught him how to group figures so that they seem to lean into one another.", "Pope Julius II brought him to Rome in 1508 to decorate his private rooms, where he painted The School of Athens. He also designed tapestries, buildings and prints, and was put in charge of the city’s antiquities. He is buried in the Pantheon."], "botticelli": ["A Florentine who barely left Florence and painted for the Medici circle. Forgotten for centuries, he was rediscovered in the nineteenth and has not been out of fashion since.", "Born Alessandro Filipponi, he learned to paint with Fra Filippo Lippi. By the 1470s he had a workshop in the street where he grew up. He made altarpieces, portraits and banners, and in 1481 he was called to Rome to paint walls in the Sistine Chapel.", "Primavera and The Birth of Venus brought ancient myth back on the scale of an altarpiece. After the preacher Savonarola rose and fell in the 1490s, his pictures grew stranger and more urgent. He asked to be buried in the church of Ognissanti, a few steps from home."], "vaneyck": ["Court painter and diplomat to Philip the Good of Burgundy. He did not invent oil paint, as legend has it, but nobody before him had made it do so much. His birth date is an estimate.", "He is first recorded in 1422, already a master, at the court of John of Bavaria in The Hague. Three years later Philip the Good hired him as painter and valet, and sent him on missions whose purpose the accounts describe as secret. One of them took him to Portugal to paint the duke’s future bride.", "The Ghent Altarpiece, begun by his brother Hubert, was finished in 1432. He settled in Bruges, signed and dated his pictures when almost nobody else did, and often added a motto that plays on his name: as I can."], "bosch": ["He took his name from his home town and left no letters to explain himself. A respectable member of a religious brotherhood, he painted the least respectable dreams of his century.", "His grandfather, father and uncles were painters too, and the family house stood on the market square. Around 1480 he married Aleid van de Meervenne, who came from a wealthy family, and could afford to paint more or less what he wanted.", "Around twenty-five paintings are now accepted as his. Philip II of Spain collected them eagerly, and this is why several of the most important hang in Madrid. Four centuries later the Surrealists claimed him as an ancestor."], "bruegel": ["He crossed the Alps to see Italy and brought home mountains instead of gods. His subject was the crowd: how people work, play, fall over and fail to notice.", "He joined the Antwerp painters’ guild in 1551 and earned his living by designing prints for the publisher Hieronymus Cock. Sketches made in the Alps went on feeding his landscapes for the rest of his life.", "He moved to Brussels in 1563 and married Mayken Coecke, the daughter of his old teacher. Hunters in the Snow belongs to a series on the times of the year, painted in 1565 for the merchant Nicolaes Jonghelinck. His two sons, Pieter and Jan, were small children when he died, and both became painters."], "caravaggio": ["Street models as saints, a single raking light, and a police record. He killed a man in 1606 and spent his last four years on the run, painting faster and darker.", "Michelangelo Merisi took the name of his family’s town in Lombardy. He arrived in Rome around 1592 and painted fruit and flowers for others before Cardinal del Monte noticed him. The pictures for the Contarelli Chapel, shown in 1600, made him the most talked-about painter in the city.", "After the killing he fled to Naples, Malta and Sicily, leaving altarpieces behind at every stop. He died in Porto Ercole in 1610, at thirty-eight, on his way back to Rome in hope of a pardon. Painters from Utrecht to Seville were already copying his light."], "velazquez": ["Painter to Philip IV for nearly four decades. Up close his brushwork dissolves into dabs; from three metres it becomes silk, dust and air. Manet called him the painter of painters.", "He trained in Seville with Francisco Pacheco, whose daughter Juana he married. His first pictures show kitchens, water sellers and tavern tables. In 1623 a portrait of the young Philip IV won him a place at court.", "Two journeys to Italy loosened his brush. On the second he painted Pope Innocent X, who is said to have found the likeness too truthful. Late in life he was admitted to the Order of Santiago, and the red cross on his chest in Las Meninas was added after the picture was finished."], "rembrandt": ["Rich, famous, then bankrupt, and better at every stage. He never travelled to Italy; he said there was enough Italian art in Amsterdam to study.", "The son of a miller, he left university for painting and studied in Amsterdam with Pieter Lastman. He settled in the city around 1631, married Saskia van Uylenburgh and bought a grand house that he never finished paying for.", "Saskia died in 1642, the year of The Night Watch. In 1656 he was declared insolvent and his collection was sold. His late portraits, painted with thick, scraped and rubbed colour, are among the most searching ever made. About eighty of his self-portraits survive in paint, print and drawing."], "fragonard": ["He dashed off portraits in about an hour and could make a hedge look like it was gossiping. The Revolution ended his market; his former protégé David helped find him a museum post.", "He came to Paris as a child, studied briefly with Chardin and then with Boucher, and won the Rome Prize in 1752. In Italy he drew the gardens of the Villa d’Este with his friend Hubert Robert.", "He turned away from an official career to paint for private collectors. Around 1771 Madame du Barry ordered four large panels on the progress of love for her pavilion at Louveciennes, then returned them. He kept them for years. They are now in the Frick Collection in New York."], "david": ["Painter to the king, then to the Revolution that beheaded him, then to Napoleon. He voted for the first of those deaths himself, and died in exile in Brussels.", "It took him four attempts to win the Rome Prize. The antiquities he saw in Italy gave him a new, stripped-down way of telling a story, and Oath of the Horatii made his name when he showed it in Rome and then in Paris in 1785.", "During the Revolution he organised its festivals and painted its martyr in The Death of Marat. He was imprisoned twice after the fall of Robespierre. Napoleon later made him First Painter, and his studio trained a whole generation, Gros and Ingres among them."], "gericault": ["He made three paintings for exhibition and died at thirty-two after riding accidents. For the largest he interviewed survivors, studied hospital patients and shaved his head to stop himself going out.", "He was wealthy enough not to need commissions, and passionate about horses. His first Salon picture, a charging officer painted in 1812, was the work of a twenty-one-year-old. In Rome he studied Michelangelo and the riderless horse races of the carnival.", "The Raft of the Medusa divided Paris in 1819, and he took it to London, where thousands paid to see it. Back in France he painted portraits of people with mental illness that treat each sitter with unusual attention. Five of them survive."], "delacroix": ["As a young man he posed for one of the bodies in Géricault’s Raft. His notes on colour were read closely by the Impressionists and by Van Gogh.", "Dante, Byron and Shakespeare gave him his first subjects, and critics accused him of painting with a drunken broom. In 1832 he travelled to Morocco and Algeria. The notebooks he filled there supplied him with colour and light for thirty years.", "He decorated libraries and churches across Paris, wrote a journal that painters still read, and was refused by the Academy seven times before it elected him in 1857. His last studio, on the place de Furstenberg, is now a museum."], "goya": ["He painted the Spanish court with unnerving honesty, lost his hearing in 1793, and kept a private record of war and folly that was not published until long after he died.", "He began by designing tapestries of picnics and games for the royal palaces, and became First Court Painter in 1799. In the same year he published Los Caprichos, eighty prints that mock superstition, vanity and power.", "During the war with Napoleon he made the etchings now called The Disasters of War. In his seventies he covered the walls of his house near Madrid with the Black Paintings, which were never meant for visitors. He left Spain in 1824 and died in Bordeaux, still trying out new techniques."], "aivazovsky": ["An Armenian from a Black Sea port who painted some six thousand pictures, mostly of the sea and mostly from memory. He worked for Russian tsars and for Ottoman sultans in Istanbul.", "He grew up beside the harbour of Feodosia in Crimea and won a place at the Imperial Academy in Saint Petersburg. A journey to Italy made him known across Europe. Turner is said to have admired his work in Rome.", "He could finish a large sea in a few days. He returned to Feodosia, built a house with a studio facing the shore, and gave the town a gallery, a school and a water supply. The Ninth Wave was painted when he was thirty-three."], "renoir": ["He began as a porcelain decorator and never lost the taste for a glowing surface. Friends posed for his crowds, usually after lunch.", "He met Monet, Sisley and Bazille in the studio of Charles Gleyre, and in 1869 he and Monet painted side by side at La Grenouillère, a bathing place on the Seine. He took part in the first Impressionist exhibition in 1874.", "A visit to Italy in 1881 made him look for firmer outlines. Arthritis drove him south, and in 1907 he bought an estate at Cagnes. When his hands stiffened, the brush was placed between his fingers. His second son, Jean, became one of the great film directors."], "manet": ["He wanted the Salon’s approval and kept producing scandals instead. The Impressionists treated him as their leader, though he never exhibited with them.", "He came from a well-to-do family, failed the navy’s entrance examination and copied old masters in the Louvre. In 1863 The Luncheon on the Grass was shown among the rejected pictures. Two years later Olympia needed guards.", "Zola and Baudelaire defended him, and Berthe Morisot, who married his brother, was one of his most frequent sitters. A Bar at the Folies-Bergère was his last major painting. He was already seriously ill, and built the counter in his studio so that Suzon could pose there."], "degas": ["He called his ballet pictures an excuse to paint movement and pretty cloth, and planned every “spontaneous” crop. He preferred the word realist to Impressionist.", "He was trained to draw like Ingres, and copied in the Louvre for years. A relative’s cotton office in New Orleans, racecourses, laundries and hat shops all became subjects, but he returned most often to the dancers of the Paris Opéra. About half of his work shows them.", "As his eyesight failed he moved from oil to pastel and to modelling in wax. Little Dancer Aged Fourteen, shown in 1881 with real hair and a cloth skirt, was the only sculpture he exhibited. The bronzes were cast after his death."], "rousseau": ["A Paris toll collector who painted on Sundays, taught himself, and was laughed at until Picasso gave a banquet in his honour. He never saw a jungle; he saw the botanical garden.", "He worked for the Paris customs service, collecting duty at the city gates, and began to paint seriously around the age of forty. From 1886 he showed almost every year at the Salon des Indépendants, where no jury could refuse him.", "He offered The Sleeping Gypsy to the mayor of his home town, Laval, who declined it. The picture vanished and was found in 1924 in a plumber’s shop in Paris. By then Picasso, Delaunay and Apollinaire had made him a hero of the new art."], "munch": ["Illness and death in childhood gave him his subject. He made it general enough that everyone recognises it, and returned to the same few images for decades.", "His mother died when he was five and his sister Sophie when he was thirteen. The Sick Child, which he began at twenty-one, was the first of many returns to that room. In 1892 an exhibition in Berlin was closed after a week, and the scandal made him known.", "He planned his pictures as a series, The Frieze of Life, about love, anxiety and death. The Scream exists in four painted and drawn versions and a print. He left more than a thousand paintings to the city of Oslo, which now keeps them in a museum of their own."], "klimt": ["The son of a gold engraver and first president of the Vienna Secession. Byzantine mosaics seen in Ravenna in 1903 pushed him into his golden phase.", "He began as a successful decorator of theatres, working with his brother Ernst. The ceiling paintings he made for the University of Vienna caused such an outcry that he gave back his fee and never took another public commission.", "He spent his summers on the Attersee painting square landscapes, often through a small cardboard viewfinder. The Belvedere bought The Kiss in 1908, straight from the exhibition and before he considered it finished. He died after a stroke in February 1918."], "waterhouse": ["Born in Rome to English painters, he arrived a generation after the Pre-Raphaelites and kept their poems and heroines, painted with a looser, French-influenced brush.", "His family moved back to London when he was a child, and he entered the Royal Academy Schools in 1870, first to study sculpture. He became an Academician in 1895. He left few letters, so most of what we know about him comes from the pictures.", "He painted Tennyson’s Lady of Shalott three times, at different moments of the poem. The first, from 1888, belonged to the sugar merchant Henry Tate and entered the gallery that he gave to the nation."], "malevich": ["He named his art Suprematism: the supremacy of pure feeling over the depiction of things. The square he began with was hung at his own funeral.", "He was born near Kyiv into a Polish family and moved between towns with his father, who worked in sugar factories. In 1913 he designed sets and costumes for the opera Victory over the Sun, where a black square first appeared.", "In December 1915 he hung thirty-nine abstract paintings in Petrograd at an exhibition called 0,10. He taught in Vitebsk with El Lissitzky and showed in Berlin in 1927. When abstraction fell out of favour in the Soviet Union he returned to figures, and signed some of them with a tiny black square."], "werefkin": ["Called the Russian Rembrandt in her youth, she stopped painting for a decade to support Jawlensky’s career, then returned with a colour of her own. Her Munich salon helped shape the Blue Rider circle.", "She studied with Ilya Repin and lost part of the use of her right hand in a hunting accident, then taught herself to paint again. In 1896 she moved to Munich with Alexej Jawlensky.", "The summers of 1908 and 1909 in Murnau, with Jawlensky, Gabriele Münter and Kandinsky, helped to change the course of painting. War drove her to Switzerland in 1914. She settled in Ascona and founded the artists’ group The Great Bear there in 1924."], "mon": ["Claude Monet was born in Paris and grew up in Le Havre, where Eugène Boudin persuaded him to carry his canvas outside. Painting in front of the subject, quickly and in changing light, became the habit of a lifetime.", "In 1874 he showed a hazy view of Le Havre harbour called Impression, Sunrise. A critic turned the title into a joke, and the joke became the name of the movement. In the 1890s he painted haystacks and the front of Rouen Cathedral again and again, moving from canvas to canvas as the hours passed.", "He settled in Giverny in 1883 and ten years later began to dig a pond, plant water lilies and build the Japanese bridge. The garden was his last great subject. He went on painting it through cataracts and an eye operation. The large panels he promised to France opened to the public in Paris in 1927, a few months after his death."], "ver": ["Johannes Vermeer spent his whole life in Delft. He joined the painters’ guild in 1653, dealt in pictures and helped to run the family inn. He worked slowly. Only about three dozen paintings survive.", "Most of them show one or two people in a quiet room, lit from a window on the left. He laid in cool shadows with costly ultramarine made from lapis lazuli and placed small dots of light on bread, brass and pearls. Many scholars think that he studied the effects of a camera obscura, although nothing proves that he owned one.", "The French invasion of 1672 ruined the art market and Vermeer with it. He died three years later, in debt, leaving his wife Catharina and eleven children. His name faded until the 1860s, when the critic Théophile Thoré-Bürger wrote about him with such enthusiasm that museums began to look for his work."], "hok": ["Katsushika Hokusai was born in Edo, now Tokyo, and entered the workshop of the print designer Katsukawa Shunshō at about eighteen. He changed his artist’s name more than thirty times, often to mark a new way of working.", "He drew everything: actors, ghosts, waves, birds, people at work. The first volume of his sketchbooks, the Hokusai Manga, appeared in 1814 and was used by generations of artists. He was about seventy when he began Thirty-Six Views of Mount Fuji, which includes The Great Wave. The series sold so well that ten more views were added. Its deep blue came from a pigment newly imported from Europe.", "His daughter Ōi, a gifted painter, worked beside him in his later years. He died in 1849 at eighty-eight. Within a few decades his prints were hanging in the studios of Paris, where Monet and Van Gogh studied them."], "van": ["Vincent van Gogh was born in Zundert, in the south of the Netherlands. He worked for an art dealer, taught and preached before he decided, at twenty-seven, to become an artist. Everything we know of his painting fits into the ten years that followed.", "His early pictures are dark. In Paris, from 1886, he met the Impressionists, collected Japanese prints and let colour in. Two years later he moved to Arles in search of stronger light. There he painted the Sunflowers for a house he hoped to share with other artists. Paul Gauguin stayed for nine weeks.", "After a breakdown he entered the asylum at Saint-Rémy, where he painted Irises in the garden and The Starry Night from memory and from the view at his window. His brother Theo supported him throughout. After both brothers had died, Theo’s widow, Jo van Gogh-Bonger, published the letters and lent the paintings until the world knew them."], "kan": ["Vasily Kandinsky was born in Moscow and trained in law and economics. At thirty he turned down a university post and moved to Munich to learn to paint. He later said that one of Monet’s haystacks, in which he could not at first recognise the subject, had shown him what colour could do on its own.", "Around 1910 he began to leave recognisable objects behind. In Concerning the Spiritual in Art he compared colours to musical sounds, and with Franz Marc he founded the group called The Blue Rider.", "From 1922 he taught at the Bauhaus. His paintings there became clearer and more geometric. Composition 8, with its circles, grids and sharp diagonals, comes from these years, and he considered it one of the high points of the period. The school closed in 1933 under pressure from the Nazis. Kandinsky moved to Neuilly, near Paris, and worked there until his death."], "leo": ["Leonardo da Vinci was born near the Tuscan town of Vinci and trained in Florence in the workshop of Andrea del Verrocchio. He finished very little. Fewer than twenty paintings are generally accepted as his.", "In Milan he worked for Ludovico Sforza as a painter, engineer and designer of festivals. For The Last Supper he avoided true fresco, which has to be painted fast, and used tempera and oil on dry plaster. It let him work slowly, and it began to flake within his lifetime.", "Thousands of pages of notes survive, on water, flight, bones, light and machines, mostly in mirror writing. Looking closely was one activity for him, whether the result was a drawing of a heart or the softened edge of a smile. He carried the Mona Lisa with him to France, where King Francis I gave him a house near Amboise. He died there in 1519."], "seu": ["Georges Seurat was born in Paris and studied at the École des Beaux-Arts. He read what scientists such as Chevreul and Rood had written about colour and wanted to give painting a method as clear as theirs.", "He placed small touches of separate colours side by side so that they would mix in the viewer’s eye. His first large picture, Bathers at Asnières, was turned down by the Salon in 1884, and he helped to found an exhibition without a jury.", "A Sunday on La Grande Jatte took him about two years and dozens of studies made on the island. It was shown in 1886 at the last Impressionist exhibition, where the critic Félix Fénéon found a name for the new style: Neo-Impressionism. Seurat worked in near secrecy and hid his private life even from friends. He died in 1891 at thirty-one."], "fab": ["Carel Fabritius was born in Middenbeemster, north of Amsterdam, the son of a schoolmaster who also painted. In the early 1640s he worked in Rembrandt’s studio and became one of the most original painters to leave it.", "Around 1650 he moved to Delft. Where Rembrandt set lit figures against the dark, Fabritius often did the opposite and placed dark shapes against a pale, sunlit wall. He was also fascinated by perspective and by pictures that deceive the eye. The Goldfinch does both with very few strokes.", "He painted it in 1654. In October of that year the city’s gunpowder store exploded and destroyed a large part of Delft. Fabritius was killed in his studio at thirty-two, and much of his work was probably lost with him. Only about a dozen paintings are known today. Vermeer, ten years younger and living in the same city, owned some of his pictures."], "pot": ["Paulus Potter was born in Enkhuizen and learned to paint from his father, Pieter. He joined the painters’ guild in Delft in 1646 and later worked in The Hague and Amsterdam.", "Other artists used cattle to fill a landscape. Potter made them the subject. He is said to have walked in the fields with a sketchbook, and his animals have weight, wet noses and a mood of their own. In The Bull, painted when he was about twenty-one, he used a canvas more than three metres wide, a size that was normally kept for history painting. Looked at closely, the animal seems to be put together from studies of several bulls of different ages.", "In Amsterdam he had the support of Nicolaes Tulp, the doctor in Rembrandt’s famous Anatomy Lesson. Potter died in 1654 at twenty-eight and left about a hundred paintings."]}
function detail(i){if(db[i].k==='w')return artwork(i);if(db[i].k==='e')return exhibition(i);let o=db[i],k=o.k,w=k==='w',m=k==='m',e=k==='e',j=k==='j',links=w?[o.a,o.p,o.m]:e?['maur']:j?o.more:related(i),others=w?W.filter(x=>x!==i&&(db[x].p===o.p||db[x].m===o.m||db[x].a===o.a)):[],articles=ids('j').filter(x=>db[x].more.some(r=>w?r===i:links.includes(r)||r===i))
let more=w?[...others,...articles,...ids('a').filter(a=>a!==o.a&&related(a).some(x=>db[x].p===o.p)),...({leo:['ver','kan'],mon:['hok','van'],van:['hok'],hok:['mon'],kan:['seu'],ver:['leo'],seu:['kan']}[o.a]||[])]:m?shows().filter(e=>db[e].m===i):e?related('maur'):j?ids('j').filter(x=>x!==i&&db[x].more.some(r=>o.more.includes(r))).slice(0,2):[...new Set([...links.map(x=>k==='a'?db[x].p:db[x].a),...articles])]
const all=[...new Set(more)],people=k==='p'?all.filter(x=>db[x].k==='a'):[],rest=all.filter(x=>!people.includes(x))
return `${title(o.name,o.sub)}<div class="detail"><div class="frame bare2"><div class="stage">${img(i,o.name,'original')}</div>${m&&STAMPS[i]?`<img class="peek" src="stamp/${STAMPS[i]}" alt="${esc(o.name)} stamp" style="rotate:${[-7,-5,-9,-4,-6,-8,5,-3][[...i].reduce((a,c)=>a+c.charCodeAt(0),0)%8]}deg">`:''}${photos[i]?`<p class="credit" data-credit="${i}">${credit(i)}</p>`:''}</div><div class="copy">${(bios[i]||o.body.split('||')).map(t=>`<p>${t}</p>`).join('')}${row((j||k==='p'?'':audioBtn(i))+ (w?favorite(i)+B('collect:'+i,'Add to collection','line'):''))}${m?`<p class="at">${icon('pin')} ${o.more[3]?o.more[3]+' · ':''}${o.sub}</p>${row(B('plan:'+i,'Plan a visit','pill dark')+B('visit:'+i,'Record visit'))}<p>For opening hours and admission, please visit the museum’s website.</p>${o.more[2]?`<p>${ext(o.more[2],'Official museum website <i class=go></i>')}</p>`:''}${online[i]?ext(online[i],'Explore online collection'):''}`:e?`<p>${L('maur','Mauritshuis, The Hague','line')}</p>${showStatus(o)!=='Past'?B('plan:maur:'+i,'Plan a visit','pill dark'):''}`:''}</div></div>${links.length?head(j?'In this story':m?'In the collection':'Works')+grid(links.slice(0,12),'three'):''}${people.length?head(people.length>1?'Artists':'Artist',viewAll('a','artists'))+grid(people,'people'):''}${rest.length&&!(k==='a'&&(rest.length=Math.min(rest.length,12),0))?head(m?'Exhibitions':people.length?'Related Articles':'Keep exploring')+grid(rest):''}`}
const online={maur:'www.mauritshuis.nl/en/our-collection/',chi:'www.artic.edu/collection',metny:'www.metmuseum.org/art/collection',moma:'www.moma.org/collection/',nga:'www.nga.gov/artworks',cen:'cenacolovinciano.org/en/',lou:'collections.louvre.fr/en/',gug:'www.guggenheim.org/collection-online',get:'www.getty.edu/art/collection/',lon:'www.nationalgallery.org.uk/paintings'}
const drop=$('.drop'),shut=()=>{drop.open=false}
document.addEventListener('click',e=>{if(!e.target.closest('.drop summary'))shut()})
drop.addEventListener('keydown',e=>{if(e.key==='Escape'&&drop.open){shut();drop.firstElementChild.focus()}})
drop.addEventListener('focusout',e=>{if(e.relatedTarget&&!drop.contains(e.relatedTarget))shut()})
document.addEventListener('click',e=>{const b=e.target.closest('[data-act^="jump:"]');if(!b)return;e.stopPropagation();const g=$('#group-'+b.dataset.act.slice(5));g.scrollIntoView({behavior:reduced.matches?'auto':'smooth',block:'start'});const h=g.querySelector('h2');h.tabIndex=-1;h.focus({preventScroll:true})},true)
function browse(){modal('Menu',`<div class="menuitems">${L('home','Home')}<h3>Explore</h3><div class="sub">${Object.entries(kinds).map(([i,t])=>L(i,t)).join('')}</div>${Object.entries({map:'Art Map',gallery:'My Collections',profile:'Profile',story:'Our Story'}).map(([i,t])=>L(i,t)).join('')}</div>`)}
function search(){modal('Search EARTH',`<input aria-label="Search catalogue" type="search" placeholder="Artwork, artist, city or movement…" id="query"><div id="results"></div>`);$('#query').oninput=()=>{let q=$('#query').value.toLowerCase().trim(),hits=!q?[]:Object.values(db).filter(o=>[o.name,o.sub,db[o.a]?.name,db[o.m]?.sub,db[o.p]?.name,o.medium,kinds[o.k]].join(' ').toLowerCase().includes(q));$('#results').innerHTML=!q?'<p>Search artworks, artists, museums, movements and exhibitions.</p>':hits.slice(0,60).map(o=>L(o.id,img(o.id)+`<div>${o.name}<br><small>${kinds[o.k]}</small></div>`,'result')).join('')||empty('No results. Try Monet, Milan or a title.')};$('#query').oninput()}
function interests(){modal('Edit Interests','<p>Choose the movements you want to see more often. Your favorites, collections and museum visits also shape your selection.</p>'+ids('p').map(i=>`<label class="result"><input type="checkbox" value="${i}" ${state.likes.includes(i)?'checked':''}>${db[i].name}</label>`).join('')+B('apply','Save interests','pill dark'))}
function historyList(){return state.visits.map(v=>L(v.id,db[v.id].name+' · '+db[v.id].sub+' · '+nice(v.date),'result')).join('')||empty('Record a museum visit to begin your archive.',L('m','Find a museum','line'))}
/* Our Story. At rest E and H are thin and ART stands out. On hover, or a tap, E and H grow as heavy as the other letters.
   The outer edges of E and H never move, so neither the letters nor the width of the word change place. */
function thinE(k){const v=14-9.6*k,b=12.3-8.4*k,m=60.2,f=n=>n.toFixed(2);return [`M0 0V100H35.9V${f(100-b)}H${f(v)}V${f(m+b/2)}H30.7V${f(m-b/2)}H${f(v)}V${f(b)}H35.9V0Z`,`M419.2 0V100H${f(419.2+v)}V${f(60+b/2)}H${f(496.5-v)}V100H496.5V0H${f(496.5-v)}V${f(60-b/2)}H${f(419.2+v)}V0Z`]}
function story(){const [e,h]=thinE(1)
return `${B('back',returnIcon,'goback','Back')}<section class="ourstory"><button type="button" class="wordplay" aria-pressed="false" aria-label="EARTH logo. Give all letters the same weight"><svg viewBox="0 0 496.5 100" aria-hidden="true">${[e,...markPaths.slice(1,4),h].map(d=>`<path d="${d}"/>`).join('')}</svg></button><h1 class="sr">Our Story</h1><div class="tale"><p>There is ART in EARTH. Hidden in plain sight, right at the heart of the word. We believe the same is true of the world we live in. Art is everywhere, in the places we visit, the stories we inherit and the way we see one another.</p><p>EARTH was born from a desire to make art feel a little closer. A place where a single painting can lead you to an artist, a movement, a museum or an entirely unexpected corner of history.</p><p>Discover exhibitions, scan artworks, listen to their stories and build personal collections around the things that move you. Keep a little piece of every museum you visit in your digital passport.</p><p class="close">Because the beauty of art lies as much in what we discover about ourselves as in what we discover on the canvas.</p></div></section>`}
{let at=0,goal=0,raf=0,last=0
const draw=()=>{const p=$('.wordplay')?.querySelectorAll('path');if(!p)return;const x=at*at*(3-2*at),[e,h]=thinE(1-x);p[0].setAttribute('d',e);p[4].setAttribute('d',h)}
const step=t=>{const dt=Math.min(40,t-last);last=t;at=goal>at?Math.min(goal,at+dt/420):Math.max(goal,at-dt/420);draw();raf=at===goal?0:requestAnimationFrame(step)}
const go=v=>{goal=v;const b=$('.wordplay');if(b)b.setAttribute('aria-pressed',String(!!v));if(reduced.matches){at=v;return draw()}if(!raf){last=performance.now();raf=requestAnimationFrame(step)}}
main.addEventListener('pointerover',e=>{if(e.pointerType==='mouse'&&e.target.closest('.wordplay'))go(1)})
main.addEventListener('pointerout',e=>{const b=e.target.closest('.wordplay');if(e.pointerType==='mouse'&&b&&!b.contains(e.relatedTarget))go(0)})
main.addEventListener('click',e=>{if(e.target.closest('.wordplay')&&e.pointerType!=='mouse')go(goal?0:1)})
addEventListener('hashchange',()=>{at=goal=0})}
function gallery(){return title('My Collections',count(state.collections.length,'collection')+' · '+count(state.fav.length,'favorite'))+row(B('create',icon('add')+' Create Collection','pill dark'))+(state.collections.length?walk(state.collections.map((c,n)=>[[...new Set([c.cover||c.ids[0]||feed()[0],...c.ids])],'collection/'+n,c.name,`${tag(c.ids.length+(c.ids.length===1?' work':' works'))}<h2><a href="#collection/${n}">${esc(c.name)}</a></h2>${c.note?`<p>${esc(c.note)}</p>`:''}<div class="thumbs" aria-hidden="true">${c.ids.slice(0,5).map(i=>img(i)).join('')}</div>${row(`<a class="pill" href="#collection/${n}">View collection <i class=go></i></a>`)}`])):shelf(feed(),false))+head('Favorites')+(state.fav.length?grid(state.fav):empty('Bookmark a work to see it here.',L('w','Browse artworks','line')))}
function edit(n,i){let c=state.collections[n]||{ids:[]};modal(n!=null?'Edit Collection':'New Collection',`${i?'<p>'+db[i].name+' · '+db[db[i].a].name+'</p>':''}<form id="editor"  data-index="${n??''}" data-work="${i||''}"><label>Title<input required pattern=".*\\S.*" name="heading" maxlength="70" value="${esc(c.name)}"></label><label>Curator’s note<textarea name="note" placeholder="Why do these works belong together?">${esc(c.note)}</textarea></label>${c.ids.length?`<label>Cover<select name="cover">${c.ids.map(x=>`<option value="${x}" ${x===c.cover?'selected':''}>${db[x].name}</option>`).join('')}</select></label>`:''}<button class="pill dark">Save collection</button></form>${n!=null&&c.ids.length?`<h3 class="order">Artworks</h3>${c.ids.map((x,j)=>`<div class="result tools2">${img(x)}<div>${db[x].name}${B('note:'+n+':'+x,c.notes?.[x]?'Edit note':'Add note','line','Personal note for '+db[x].name)}</div>${j?B('up:'+n+':'+j,sign('M12 19V5M6 11l6-6 6 6'),'round','Move '+db[x].name+' earlier'):''}${j<c.ids.length-1?B('down:'+n+':'+j,sign('M12 5v14M6 13l6 6 6-6'),'round','Move '+db[x].name+' later'):''}${B('remove:'+n+':'+j,sign('M6 6l12 12M18 6L6 18'),'round','Remove '+db[x].name)}</div>`).join('')}`:''}`)}
/* reorder or remove inside the dialog without losing what was typed above the list */
function editAgain(n,redo){const f=$('#editor'),v=f&&[f.heading.value,f.note.value],y=d.scrollTop;redo();if(!f)return;edit(n);const g=$('#editor');[g.heading.value,g.note.value]=v;d.scrollTop=y}
function collect(i){modal('Add To Collection',`<p>${db[i].name}</p>`+state.collections.map((c,n)=>`<label class="result"><input type="checkbox" value="${n}" ${c.ids.includes(i)?'checked':''}>${esc(c.name)}</label>`).join('')+row(B('create:'+i,'New collection')+(state.collections.length?B('assign:'+i,'Save changes','pill dark'):'')))}
function collection(n){let c=state.collections[n];if(!c)return gallery();return title(esc(c.name),count(c.ids.length,'work')+(c.note?' · '+esc(c.note):''))+row(B('edit:'+n,'Edit collection')+B('pick:'+n,'Add artworks','pill dark'))+(c.ids.length?`<div class="hang">${c.ids.map(i=>L(i,img(i)+`<span>${db[i].name}<small>${db[db[i].a].name} · ${db[i].sub}</small></span>`)).join('')}</div>`:empty('This collection is empty. Add the first artwork.'))}
function assign(c,i,on){c.ids=c.ids.filter(x=>x!==i);if(on)c.ids.push(i);if(!c.ids.includes(c.cover))c.cover=c.ids[0]}

function plan(i,e){let show=db[e],min=show&&show.more[0]>today()?show.more[0]:today();modal('Plan A Visit',`<p>${db[i].name} · ${db[i].sub}</p>${show?`<p>${show.name}</p>`:''}<form id="book" data-id="${i}" data-show="${e||''}"><label>Visit date<input required type="date" name="date" min="${min}" value="${min}" ${show?'max="'+show.more[1]+'"':''}></label><label>Arrival time (local)<input type="time" name="time" value="11:00" required></label><label>Visitors<input type="number" name="count" min="1" max="10" value="1" required></label><p>This saves a personal reminder only.</p><button class="pill dark">Save visit</button></form>`)}
function planner(){return title('Visit Planner',count(state.plans.length,'planned visit'))+row(L('m','Find a museum','pill dark')+L('e','Exhibitions','pill'))+head('Planned visits')+(state.plans.length?state.plans.map(({id,date,time,count,show},n)=>`<div class="visitplan"><h3>${L(id)} ${show?'· '+db[show].name:''}</h3><p>${nice(date)} · ${time} local · ${count} visitor(s)</p>${row(B('calendar:'+n,'Add to calendar')+B('cancel:'+n,'Remove','line'))}</div>`).join(''):empty('Choose a museum and a date to save a visit.'))+head('Past visits',L('profile','Museum Passport','line'))+historyList()}
function calendar(n){let t=state.plans[n],str=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//EARTH//Visits//EN','BEGIN:VEVENT','UID:'+t.uid+'@earth.local','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z','DTSTART:'+t.date.replaceAll('-','')+'T'+t.time.replace(':','')+'00','DURATION:PT1H','SUMMARY:'+db[t.id].name+' (demo visit)','LOCATION:'+db[t.id].more[3],'END:VEVENT','END:VCALENDAR'].join('\r\n'),link=()=>{const a=document.createElement('a');a.href='data:text/calendar;charset=utf-8,'+encodeURIComponent(str);a.download='EARTH-visit.ics';a.click()};if(!window.claude?.use)return link();claude.use('downloads').then(x=>x?x.save({filename:'EARTH-visit.ics',data:new Blob([str],{type:'text/calendar'})}):notify('Saving files is not available here')).catch(()=>notify('The file was not saved'))}

const stampNames={pma:['Philadelphia', 'Museum of Art'],bkm:['Brooklyn Museum'],tmo:['Tate Modern'],bri:['British Museum'],orr:['Musée de', 'l’Orangerie'],acc:['Gallerie', 'dell’Accademia'],bor:['Galleria Borghese'],vgm:['Van Gogh Museum'],ste:['Stedelijk Museum'],krm:['Kröller-Müller', 'Museum'],prg:['Pergamon Museum'],apk:['Alte Pinakothek'],sta:['Städel Museum'],thy:['Museo Nacional', 'Thyssen-Bornemisza'],alb:['Albertina'],nhm:['Natural History', 'Museum'],kmb:['Kunstmuseum Basel'],pio:['Museo', 'Pio-Clementino'],mun:['MUNCH'],tretg:['State Tretyakov', 'Gallery'],"czar": ["Czartoryski", "Museum"], "uff": ["Gallerie", "degli Uffizi"], "vat": ["Vatican Museums"], "dre": ["Gemäldegalerie", "Alte Meister"], "pra": ["Museo del Prado"], "khm": ["Kunsthistorisches", "Museum"], "ngi": ["National Gallery", "of Ireland"], "rij": ["Rijksmuseum"], "wal": ["The Wallace", "Collection"], "rus": ["State Russian", "Museum"], "mar": ["Musée Marmottan", "Monet"], "ors": ["Musée d’Orsay"], "cou": ["The Courtauld"], "nas": ["Nasjonalmuseet"], "tat": ["Tate Britain"], "bel": ["Belvedere"], "tre": ["New Tretyakov", "Gallery"], "asc": ["Museo Comunale", "d’Arte Moderna"], "per": ["Pera Museum"], "arc": ["Istanbul", "Archaeological Museums"], "mod": ["Istanbul Modern"], "sab": ["Sakıp Sabancı", "Museum"], "res": ["Museum of Painting", "and Sculpture"], "tie": ["Museum of Turkish", "and Islamic Arts"],chi:['Art Institute','of Chicago'],maur:['Mauritshuis'],metny:['The Metropolitan','Museum of Art'],moma:['Museum of','Modern Art'],nga:['National Gallery of Art'],cen:['Museo del','Cenacolo Vinciano'],lou:['Musée du Louvre'],gug:['Solomon R.','Guggenheim Museum'],get:['Getty Center'],lon:['The National Gallery']}
const editions={
chi:['Chicago','USA','Water Lilies',token('accent-oxidized-teal-deep')],
maur:['The Hague','NLD','Girl with a Pearl Earring',token('accent-ultramarine')],
metny:['New York','USA','The Great Wave',token('accent-ultramarine')],
moma:['New York','USA','The Starry Night',token('accent-ultramarine')],
nga:['Washington','USA','The Japanese Footbridge',token('accent-oxidized-teal-deep')],
cen:['Milan','ITA','The Last Supper',token('cherry-500')],
lou:['Paris','FRA','Pyramide du Louvre',token('accent-terracotta-deep')],
gug:['New York','USA','Guggenheim Rotunda',token('cherry-500')],
get:['Los Angeles','USA','Irises',token('accent-muted-orchid-deep')],
lon:['London','GBR','Sunflowers',token('accent-antique-gold-deep')],
czar:["Kraków",'POL',"Lady with an Ermine",token('accent-oxidized-teal-deep')],
uff:["Florence",'ITA',"The Birth of Venus",token('cherry-500')],
vat:["Vatican City",'VAT',"The Creation of Adam",token('accent-ultramarine')],
dre:["Dresden",'DEU',"Sistine Madonna",token('accent-terracotta-deep')],
pra:["Madrid",'ESP',"The Garden of Earthly Delights",token('accent-muted-orchid-deep')],
khm:["Vienna",'AUT',"Hunters in the Snow",token('accent-antique-gold-deep')],
ngi:["Dublin",'IRL',"The Taking of Christ",token('accent-olive-sage-deep')],
rij:["Amsterdam",'NLD',"The Milkmaid",token('accent-french-blue-deep')],
wal:["London",'GBR',"The Swing",token('accent-oxidized-teal-deep')],
rus:["Saint Petersburg",'RUS',"The Ninth Wave",token('cherry-500')],
mar:["Paris",'FRA',"Impression, Sunrise",token('accent-ultramarine')],
ors:["Paris",'FRA',"Dance at Le Moulin de la Galette",token('accent-terracotta-deep')],
cou:["London",'GBR',"A Bar at the Folies-Bergère",token('accent-muted-orchid-deep')],
nas:["Oslo",'NOR',"The Scream",token('accent-antique-gold-deep')],
tat:["London",'GBR',"The Lady of Shalott",token('accent-olive-sage-deep')],
bel:["Vienna",'AUT',"The Kiss",token('accent-french-blue-deep')],
tre:["Moscow",'RUS',"Black Square",token('accent-oxidized-teal-deep')],
asc:["Ascona",'CHE',"Autumn (School)",token('cherry-500')],
per:["Istanbul",'TUR',"The Tortoise Trainer",token('accent-ultramarine')],
arc:["Istanbul",'TUR',"Temple front",token('accent-terracotta-deep')],
mod:["Istanbul",'TUR',"Hall on the Bosphorus",token('accent-muted-orchid-deep')],
sab:["Istanbul",'TUR',"Pine above the Bosphorus",token('accent-antique-gold-deep')],
res:["Istanbul",'TUR',"Boxes in a frame",token('accent-olive-sage-deep')],
tie:["Istanbul",'TUR',"Carpet",token('accent-french-blue-deep')],
pma:['Philadelphia','USA','Museum Steps',token('accent-terracotta-deep')],
bkm:['New York','USA','Beaux-Arts Facade',token('accent-ultramarine')],
tmo:['London','GBR','Turbine Hall',token('neutral-700')],
bri:['London','GBR','Standard of Ur',token('accent-antique-gold-deep')],
orr:['Paris','FRA','Les Nymphéas',token('accent-oxidized-teal-deep')],
acc:['Venice','ITA','The Tempest',token('accent-ultramarine-deep')],
bor:['Rome','ITA','Villa Borghese',token('cherry-500')],
vgm:['Amsterdam','NLD','Bedroom in Arles',token('accent-antique-gold-deep')],
ste:['Amsterdam','NLD','The Bathtub',token('cherry-600')],
krm:['Otterlo','NLD','Sculpture Garden',token('accent-olive-sage-deep')],
prg:['Berlin','DEU','Ishtar Gate',token('accent-ultramarine')],
apk:['Munich','DEU','Madame de Pompadour',token('accent-dusty-rose-deep')],
sta:['Frankfurt','DEU','Goethe in the Campagna',token('accent-olive-sage-deep')],
thy:['Madrid','ESP','Hotel Room',token('accent-terracotta-deep')],
alb:['Vienna','AUT','Young Hare',token('accent-muted-orchid-deep')],
nhm:['Vienna','AUT','Venus of Willendorf',token('accent-antique-gold-deep')],
kmb:['Basel','CHE','Senecio',token('cherry-500')],
pio:['Vatican City','VAT','Augustus of Prima Porta',token('accent-ultramarine-deep')],
mun:['Oslo','NOR','Madonna',token('accent-muted-orchid-deep')],
tretg:['Moscow','RUS','Virgin of Vladimir',token('cherry-600')],
}

const paperEdge='M0 0'+('h4 a3 3 0 0 0 6 0 h4').repeat(18)+('v4 a3 3 0 0 0 0 6 v4').repeat(25)+('h-4 a3 3 0 0 0 -6 0 h-4').repeat(18)+('v-4 a3 3 0 0 0 0 -6 v-4').repeat(25)+'Z'
/* the visit mark is the very flower that frames the artists and movements, pressed in solid ink */
const bloom='M'+token('petal').match(/[\d.]+/g).map(v=>((v-50)*1.08).toFixed(2)).join(' ')+'Z'
function stamp(i,v){
const [city,country,subject,ink]=editions[i]||['','','',token('cherry-500')]
const date=v?.date?new Date(v.date+'T12:00:00').toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}).toUpperCase():''
const file=STAMPS[i]
return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 252 350" class="edition" role="img" aria-label="${esc(db[i]?.name||'')} stamp">
<image href="stamp/${file}" x="0" y="0" width="252" height="350" preserveAspectRatio="xMidYMid meet"/>
${date?`<g class="imprint" transform="translate(204 250) rotate(-12) scale(.8)" fill="${token('cherry-100')}" stroke="none">
<path d="${bloom}" fill="${token('cherry-500')}" stroke="${token('neutral-50')}" stroke-width="2"/><g font-family="Helvetica,Arial,sans-serif" font-weight="bold" stroke="none" text-anchor="middle"><text y="-17" font-size="10" letter-spacing="1.2">VISITED</text><text y="7" font-size="19" letter-spacing="-.4">${date.slice(0,-5)}</text><text y="25" font-size="10" letter-spacing=".6">${date.slice(-4)} · ${country}</text></g></g>`:''}</svg>`}

/* the passport lives on the profile; older passport links open it there */
const passport=profile
function enlarge(i){let v=state.visits.find(x=>x.id===i);modal(editions[i][2],`<div${v?'':' class="blank"'}>${stamp(i,v)}</div>`+`<h3>${L(i)}</h3><p>${db[i].sub}</p>`+B('visit:'+i,v?'Record another visit':'Record visit','pill dark'),'printview')}

function visit(i){modal('Record A Visit',`<p>${db[i].name}</p><form id="visit" data-id="${i}"><label>Visit date<input required name="date" type="date" max="${today()}" value="${today()}"></label><button class="pill dark">Stamp my passport</button></form>`)}
/* where a pin may move when its own spot is taken: nearest first */
const around=[];for(let a=-6;a<=6;a++)for(let b=-6;b<=6;b++)around.push([a*19,b*19]);around.sort((p,q)=>Math.hypot(...p)-Math.hypot(...q))
let mapKind='m',scale=innerWidth>900?1:2,mapList=false,loc,center=innerWidth>900?[.528,.5]:[.535,.27]
/* drawn signs sit in the exact middle of a round button; typed ones follow the text line */
function sign(p){return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`}
function mapPage(){return title('Art Map',`${mapKind==='a'?'Birthplaces':mapKind==='w'?'Holding museums':'Museum locations'} · ${loc?'Nearest first':'Select a place to explore'}`)+filters(['m','e','w','a'].map(k=>[k,kinds[k]]),mapKind,'kind')+`<div id="atlas"${mapList?'':' class="split"'}></div>`}
let settle=0
function mapMoves(v){
 const keep=()=>center=[(v.scrollLeft+v.clientWidth/2)/v.scrollWidth,(v.scrollTop+v.clientHeight/2)/v.scrollHeight]
 v.onscroll=keep
 const zoomAt=(next,x,y)=>{next=Math.max(1,Math.min(32,next));if(next===scale)return false
  const r=v.getBoundingClientRect(),px=x-r.left,py=y-r.top,fx=(v.scrollLeft+px)/v.scrollWidth,fy=(v.scrollTop+py)/v.scrollHeight
  scale=next;v.querySelector('.world').style.setProperty('--zoom',scale);v.scrollLeft=fx*v.scrollWidth-px;v.scrollTop=fy*v.scrollHeight-py;keep()
  /* the pins find their places again once the wheel rests */
  clearTimeout(settle);settle=setTimeout(()=>{if(v.isConnected&&!hold)atlas()},200);return true}
 v.addEventListener('wheel',e=>{const step=e.deltaY*(e.deltaMode===1?16:1);if(Math.abs(e.deltaX)>Math.abs(e.deltaY)&&!e.ctrlKey)return
  /* fully zoomed out, the wheel goes back to scrolling the page */
  if(zoomAt(scale*Math.exp(-Math.max(-120,Math.min(120,step))*(e.ctrlKey?.01:.0022)),e.clientX,e.clientY))e.preventDefault()},{passive:false})
 v.addEventListener('dblclick',e=>{if(!e.target.closest('.dot'))zoomAt(scale*2,e.clientX,e.clientY)})
 let hold=null,moved=false
 v.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button)return;moved=false;hold=[e.clientX,e.clientY,v.scrollLeft,v.scrollTop]})
 v.addEventListener('pointermove',e=>{if(!hold)return;const dx=e.clientX-hold[0],dy=e.clientY-hold[1];if(!moved&&Math.hypot(dx,dy)<5)return
  if(!moved){moved=true;v.setPointerCapture(e.pointerId);v.classList.add('moving')}v.scrollLeft=hold[2]-dx;v.scrollTop=hold[3]-dy})
 for(const k of ['pointerup','pointercancel'])v.addEventListener(k,()=>{hold=null;v.classList.remove('moving')})
 v.addEventListener('click',e=>{if(moved){e.stopPropagation();e.preventDefault();moved=false}},true)
}
/* one line of the list beside the map */
function placeRow(i){const o=db[i],note=o.k==='w'?db[o.a].name+' · '+o.sub:o.k==='e'?showStatus(o)+' · '+o.sub:o.sub;return `<article>${L(i,img(i)+`<div>${o.name}<br><small>${note}</small></div>`,'result')}${o.k==='w'?favorite(i,true):''}</article>`}
/* cities closer than a pin's width share one pin; zooming in separates them */
function pins(places,groups,wide){const out=[];places.forEach((name,n)=>{const g=groups[name],near=out.find(o=>Math.hypot((groups[o[0]].x-g.x)*wide,(groups[o[0]].y-g.y)*wide/2)<38);if(near){near[2]+=g.list.length;near[3]++}else out.push([name,n,g.list.length,0])});return out}
function atlas(){let groups={};ids(mapKind).forEach(i=>{let o=db[i],site=db[o.m||i], [lat,lng]=site.more,x=(lng+180)/360,y=(90-lat)/180,key=site.sub.split(',')[0];if(site.k==='a')key=site.name;let dist=loc?12742*Math.asin(Math.sqrt(Math.sin((lat-loc.latitude)*Math.PI/360)**2+Math.cos(lat*Math.PI/180)*Math.cos(loc.latitude*Math.PI/180)*Math.sin((lng-loc.longitude)*Math.PI/360)**2)):0;(groups[key]??={x,y,dist,list:[]}).list.push(i)})
let places=Object.keys(groups).sort((a,b)=>groups[a].dist-groups[b].dist);const wide=$('#atlas').clientWidth*(innerWidth>900?.69:1)*1.333*scale,set=[],lift=name=>{const g=groups[name],x=g.x*wide,y=g.y*wide/2;const [a,b]=around.find(o=>!set.some(p=>Math.abs(p[0]-x-o[0])<35&&Math.abs(p[1]-y-o[1])<35))||[0,111];set.push([x+a,y+b]);return [a,b]};$('#atlas').innerHTML=(mapList?'':`<div class="mapbox"><div class="viewport" tabindex="0" role="group" aria-label="Map. Drag to move, use the wheel or the buttons to zoom"><div class="world" style="--zoom:${scale}"><img src="${pics.world}" alt="World map" draggable="false">${pins(places,groups,wide).map(([name,n,total,more])=>{let g={...groups[name],list:{length:total}},near=lift(name,n);return `<button class="dot" style="left:calc(${100*g.x}% + ${near[0]}px);top:calc(${100*g.y}% + ${near[1]}px)${near[0]||near[1]?`;--off:${Math.hypot(...near).toFixed(1)}px;--dx:${-near[0]}px;--dy:${-near[1]}px;--turn:${(Math.atan2(-near[0],near[1])*180/Math.PI).toFixed(1)}deg`:''}" data-act="place:${n}" title="${name}" aria-label="${g.list.length} in ${name}${more?` and ${more} more ${more>1?"places":"place"} nearby`:""}">${g.list.length}</button>`}).join('')}</div></div><div class="zooms">${B('plus',sign('M5 12h14M12 5v14'),'round','Zoom in')+B('minus',sign('M5 12h14'),'round','Zoom out')}</div></div><div class="places">`)+places.map((name,n)=>`<section tabindex="-1" id="place${n}"><div class="row spread heading"><h2>${name+(loc?' · '+Math.round(groups[name].dist)+' km':'')}</h2></div>${mapList?grid(groups[name].list):groups[name].list.map(placeRow).join('')}</section>`).join('')+(mapList?'':'</div>')
let v=$('.viewport');if(v){v.scrollLeft=v.scrollWidth*center[0]-v.clientWidth/2;v.scrollTop=v.scrollHeight*center[1]-v.clientHeight/2;mapMoves(v)}}

let guide,lang,rate=1,playing=false,utter,words,times,duration,pos=0,tick,script,rec=null,want=null
const tape=new Audio();tape.preload='none'
const tapeSrc=k=>window.tapeData?.[k]?'data:audio/mpeg;base64,'+tapeData[k]:'audio/'+k+'.mp3'
tape.addEventListener('timeupdate',()=>{if(rec&&want==null&&!tape.paused){pos=Math.min(duration,tape.currentTime);syncGuide()}})
tape.addEventListener('ended',()=>{if(rec){playing=false;pos=duration;syncGuide()}})
tape.addEventListener('error',()=>{if(rec&&tape.getAttribute('src')){playing=false;syncGuide();notify('The recording could not load. Open Transcript.')}})
function stop(){utter=null;clearInterval(tick);window.speechSynthesis?.cancel();tape.pause();playing=false}
function timerText(t){let n=Math.ceil(t);return Math.floor(n/60)+':'+pad(n%60)}
function syncGuide(){
if(!$('#progress'))return
if(document.activeElement!==$('#progress')||!$('#progress').dragging)$('#progress').value=pos
$('#progress').setAttribute('aria-valuetext',timerText(pos)+' of '+timerText(duration))
$('#left').textContent=(rec?'−':'≈ −')+timerText((duration-pos)/rate)
$('[data-act=play]').textContent=playing?'Pause':'Play'}
/* jump inside the recording; if the server cannot seek, fetch it once and jump in that copy */
async function jump(t,run){
const mine=rec;want=t
if(tape.readyState<1){tape.preload='metadata';tape.load();await new Promise(r=>{tape.addEventListener('loadedmetadata',r,{once:true});tape.addEventListener('error',r,{once:true})})}
if(rec!==mine)return
const s=tape.seekable
if(!tape.src.startsWith('blob:')&&!(s.length&&s.end(s.length-1)>want)){try{const b=await (await fetch(tape.src)).blob();if(rec!==mine)return;tape.src=URL.createObjectURL(new Blob([b],{type:'audio/mpeg'}));await new Promise(r=>tape.addEventListener('loadedmetadata',r,{once:true}));tape.playbackRate=rate}catch{want=null;return notify('Skipping did not work. Try again.')}}
if(rec!==mine)return
tape.currentTime=want;want=null;if(run)speak()}
function seekAudio(value,run=playing){
let go=run;stop();pos=Math.min(duration-.05,Math.max(0,value));syncGuide()
if(rec){if(go){playing=true;syncGuide()}return jump(pos,go)}
if(go&&pos<duration)speak()}
function audio(i,l=state.lang,run=true){
stop();guide=i;lang=l;let o=db[i],tr=l==='tr',key=i+'-'+l
rec=window.TAPES?.[key]||null;want=null
if(rec){script=rec.l.join(' ');duration=rec.d;tape.preload='none';tape.src=tapeSrc(key)}
else{script=[o.name,o.a?db[o.a].name+' · '+o.sub:'',tr?o.tr:o.body,readings[i]?.[+tr]].filter(Boolean).map(plain).join('. ').replaceAll('..','.').replaceAll('||',' ')
words=script.split(/\s+/);times=[0]
for(let w of words)times.push(times.at(-1)+.17+w.length*(tr?.057:.045)+(/[.!?]$/.test(w)?.27:0))
duration=times.at(-1)}
pos=0
player.innerHTML=`<div class="track"><strong>${o.name}</strong><input id="progress" aria-label="Guide position" type="range" min="0" max="${duration}" step=".1"><output id="left"></output></div><div class="transport">${B('backward','−15','bare','Back 15 seconds')}${B('play','Play','plain')}${B('forward','+15','bare','Forward 15 seconds')}${I('silence','close','Close player','bare')}</div><div class="options"><select aria-label="Language" id="lang"><option value="en">English</option><option value="tr">Türkçe</option></select><select aria-label="Speed" id="speed">${[.75,1,1.25,1.5,2].map(x=>`<option value="${x}">${x}×</option>`).join('')}</select>${B('transcript','Transcript','line')}</div>`
$('#lang').value=l;$('#speed').value=rate
$('#lang').onchange=e=>{audio(i,e.target.value,playing);$('#lang').focus()}
$('#speed').onchange=e=>{rate=+e.target.value;if(rec){tape.playbackRate=rate;syncGuide()}else seekAudio(pos)}
$('#progress').oninput=e=>{e.target.dragging=true;clearInterval(tick);$('#left').textContent='−'+timerText((duration-e.target.value)/rate)}
$('#progress').onchange=e=>{e.target.dragging=false;seekAudio(+e.target.value)}
syncGuide();if(run)speak()}
function speak(){
if(pos>=duration-.1){pos=0;if(rec&&tape.readyState)tape.currentTime=0}
if(rec){tape.defaultPlaybackRate=tape.playbackRate=rate;playing=true;syncGuide();tape.play().catch(e=>{if(e.name!=='AbortError'){playing=false;syncGuide();notify('The recording could not play. Open Transcript.')}});return}
let synth=window.speechSynthesis
if(!synth)return notify('Voice unavailable. Open Transcript.')
let start=times.findIndex(t=>t>pos)-1,end=start+1
while(end<words.length&&!/[.!?]$/.test(words[end-1]))end++
let u=utter=new SpeechSynthesisUtterance(words.slice(start,end).join(' '))
u.lang=lang==='tr'?'tr-TR':'en-US';u.rate=rate
let voices=synth.getVoices(),voice=voices.find(v=>v.lang.startsWith(lang))
if(voice)u.voice=voice
else if(voices.length)return notify('Install a voice for this language or open Transcript.')
let anchor=pos,at
u.onstart=()=>{if(utter!==u)return;at=performance.now();tick=setInterval(()=>{if(utter===u){pos=Math.min(times[end]-.001,anchor+(performance.now()-at)*rate/1000);syncGuide()}},180)}
u.onend=()=>{if(utter!==u)return;clearInterval(tick);pos=times[end];playing=false;syncGuide();if(end<words.length)speak()}
u.onerror=()=>{if(utter===u){stop();syncGuide();notify('Voice unavailable. Open Transcript.')}}
playing=true;syncGuide();synth.speak(u)}

function route(){return location.hash.slice(1)||'home'}
function render(reset=true){if(reset)pages=1;let r=route().replace(/^passport$/,'profile'),[id,n]=r.split('/'),o=db[id];if(d.open)d.close()
main.innerHTML=r==='home'?home():`<div class="page">${o?detail(id):kinds[r]?listing(r,filterChoice):({gallery:()=>state.account?gallery():signin(),profile:()=>state.account?profile():signin(),signin:()=>signin(n),sources:sourcesPage,planner,passport,map:mapPage,credits,story,collection:()=>collection(+n)}[id]||gallery)()}</div>`
main.dataset.kind=o?.k||'';main.dataset.room=id;main.classList.toggle('home2',r==='home');{const ink=o?.k==='e'?showInk[id]:rooms[id],top=ink||(r==='home'?[token('cherry-500'),token('cherry-100')]:null),hd=$('header'),dark=!!top&&!['map','bullshow','birds','renoirlove','story'].includes(id);hd.classList.toggle('tinted',!!top);hd.toggleAttribute('data-dark',dark);main.toggleAttribute('data-dark',dark&&!!ink);const base=id==='story'?[token('cherry-600'),token('cherry-100')]:ink?[ink[1],ink[0]]:o?.k==='w'?[`color-mix(in srgb,${toneNow(id)} 38%,var(--neutral-700))`,token('neutral-50')]:null;[[hd,top],[$('footer'),base]].forEach(([el,c])=>['ground','letter'].forEach((v,n)=>c?el.style.setProperty('--'+v,c[n]):el.style.removeProperty('--'+v)));main.classList.toggle('inked',!!ink);if(ink){main.style.setProperty('--ground',ink[0]);main.style.setProperty('--letter',ink[1])}}setType();hang();pageList()
document.title=r==='home'?'EARTH — Art & Museum Discovery':(o?.name||main.querySelector('h1')?.textContent||'Discover')+' · EARTH';if(reset){scrollTo(0,0);main.focus({preventScroll:true})}if(id==='map')atlas()
placeMap()
if(o?.k==='w'){if(reset&&!reduced.matches)reveal(o)}}

const returnIcon='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20 12H4m7-7-7 7 7 7"/></svg>'
let filterChoice='All',currentRoute=route(),entry=window.history?.state?.earthNav||{route:currentRoute,from:null}
const hist=window.history,framed=(()=>{try{return window.top!==window}catch{return true}})()
/* every page keeps its place in the trail, so Back can return to where you came from even inside a preview frame */
const trail=[];let coming=null
entry.n??=entry.from?1:0
function keep(url){try{hist?.replaceState({earthNav:entry},'',url)}catch{}}
if(hist){try{hist.scrollRestoration='manual'}catch{}keep()}
function remember(){
 if(route()!==currentRoute)return
 const focus=Array.from(main.querySelectorAll('a,button,input,select')).indexOf(document.activeElement)
 entry={...entry,query:d.open&&d.querySelector("#query")?$("#query").value:null,scroll:d.scrollTop,filterChoice,y:window.scrollY,focus,slide,mapKind,mapList,center,scale}
 trail[entry.n]=entry;keep()
}
function goBack(){
 remember()
 const last=trail[entry.n-1]||(entry.from?{route:entry.from,from:null,n:entry.n-1}:null)
 if(last&&!framed&&hist?.length>1){
  const here=entry;hist.back()
  /* nothing happened: walk back along our own trail */
  setTimeout(()=>{if(entry===here&&route()===here.route)goTo(last)},400);return}
 goTo(last||{route:db[route()]?.k||(route().startsWith('collection/')?'gallery':'home'),from:null,n:0})
}
function goTo(next){coming=next;if(route()===next.route)showRoute();else location.hash=next.route}
function showRoute(){
 let next=coming||hist?.state?.earthNav;coming=null
 if(!next||next.route!==route())next={route:route(),from:currentRoute,n:(entry.n||0)+1}
 trail.length=next.n;entry=next;keep();currentRoute=route();filterChoice=next.filterChoice||'All'
 if(next.slide!=null)slide=next.slide
 if(next.mapKind){mapKind=next.mapKind;center=next.center;scale=next.scale}
 render()
 if(next.query!=null){search();$('#query').value=next.query;$('#query').oninput();d.scrollTop=next.scroll;$('#query').focus({preventScroll:true})}
 if(next.y!=null){
  const restore=()=>{if(entry!==next)return
   if(next.focus>=0)main.querySelectorAll('a,button,input,select')[next.focus]?.focus({preventScroll:true})
   scrollTo(0,next.y)}
  restore();window.requestAnimationFrame?.(restore)
 }
}
window.onhashchange=showRoute
function leaveDialog(){
 if(d.querySelector('#editor')?.dataset?.origin==='seed')return curate()
 if(d.querySelector('#match,#lens video,#lens [data-act=scan]'))return scan()
 let i=d.querySelector('#editor')?.dataset?.work
 if(i)return collect(i)
 d.close()
}









document.addEventListener('submit',e=>{e.preventDefault();let f=e.target,v=Object.fromEntries(new FormData(f)),{id,index,work,show}=f.dataset
if(f.id==='auth'){const em=(v.email||'').trim();state.account={email:em,name:(v.name||em.split('@')[0]).trim()};if(!state.name)state.name=state.account.name;state.guest=false;persist();notify(f.dataset.up?'Account created. Welcome to EARTH':'Welcome back');location.hash='profile';return}
if(f.id==='settings'){Object.assign(state,{photo,bio:v.bio||'',city:v.city||''});state.name=v.username.trim();state.lang=v.lang;persist();d.close();render(false);$('[data-act=editprofile]').focus({preventScroll:true});return notify('Profile saved')}
if(f.id==='editor'){let c=state.collections[index]||{ids:[],notes:{}};Object.assign(c,{name:v.heading,note:v.note,cover:v.cover});if(work)assign(c,work,true);if(index==='')state.collections.push(c);notify('Collection saved')
if(f.dataset.origin==='seed'){persist();remember();d.close();location.hash='collection/'+(state.collections.length-1);return}}
if(f.id==='book'){state.plans.push({...v,id,show,uid:Date.now()});state.plans.sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));remember();location.hash='planner';persist();d.close();if(currentRoute==='planner')render(false);return}
if(f.id==='visit'){if(!state.visits.some(x=>x.id===id&&x.date===v.date))state.visits.unshift({id,date:v.date});persist();if(['profile','passport','planner'].includes(route()))main.innerHTML='<div class="page">'+({profile,passport,planner}[route()])()+'</div>';return modal('Passport Stamped',stamp(id,v)+`<h3>${db[id].name}</h3><p>${db[id].sub} · ${nice(v.date)}</p>`+L('profile','Museum Passport','pill dark'))}
if(f.id==='note')state.collections[index].notes[work]=v.note
persist();d.close();render(false)})
document.addEventListener('click',e=>{let link=e.target.closest('a');if(link?.hash==='#content'){e.preventDefault();return main.focus()}if(link&&link.getAttribute('href').startsWith('#')){remember();d.close();if(link.hash===location.hash){e.preventDefault();render()}return}
let b=e.target.closest('button[data-act]');if(!b)return
let [action,i,j]=b.dataset.act.split(':'),c=state.collections[i],checks=()=>Array.from(d.querySelectorAll('input:checked')).map(el=>el.value),update=()=>{persist();render(false)}
if(!state.account&&GATED.includes(action))return guestPrompt(action,i)
switch(action){
case 'auth':{state.guest=true;persist();return goHome()}
case 'signout':{state.account=null;persist();notify('Signed out');location.hash='signin';return}
case 'delike':state.likes=state.likes.filter(x=>x!==i);update();$('[data-act=interests]').focus({preventScroll:true});return notify('Interests updated')
case 'enlarge':return enlarge(i)
case 'back':return goBack()
case 'dialogback':return leaveDialog()
case 'editprofile':return editProfile()
case 'browse':return browse()
case 'close':return d.close()
case 'search':return search()
case 'interests':return interests()
case 'apply':state.likes=checks();update();$('[data-act=interests]').focus({preventScroll:true});return notify('Interests updated')
case 'next':case 'prev':return pick(slide+(action==='next'?1:-1))
case 'print':if(suppressTap&&e.detail)return;if(+i===slide){remember();location.hash=slides[slide]}else pick(+i);return
case 'more':{const n=[...main.querySelectorAll('.paged article')].filter(a=>!a.hidden).length;pages=(pages||1)+1;pageList();main.querySelectorAll('.paged article')[n]?.querySelector('a')?.focus({preventScroll:true})}return
case 'filter':filterChoice=i;pages=1;$('.page').innerHTML=listing(route(),i);pageList();return $(`[data-act="filter:${i}"]`).focus({preventScroll:true})
case 'fav':{let add=!state.fav.includes(i);if(add)state.fav.push(i);else state.fav=state.fav.filter(x=>x!==i);persist();if(route()==='gallery'&&!d.open)return render(false);document.querySelectorAll('[data-act="fav:'+i+'"]').forEach(btn=>{btn.classList.toggle('saved',add);btn.setAttribute('aria-label',btn.title=add?'Saved. Remove from My Collections':'Add to My Collections');if(!btn.classList.contains('round'))btn.innerHTML=icon('save')+(add?' Saved':' Add to My Collections')});let src=b.closest('article')?.querySelector('img')||d.open&&$('dialog img')||$('.original')||$('.editionArt[data-place="0"] img');b.classList.toggle('saved',add);b.setAttribute('aria-label',b.title=add?'Saved. Remove from My Collections':'Add to My Collections');if(!b.classList.contains('round'))b.innerHTML=icon('save')+(add?' Saved':' Add to My Collections');if(add)return fly(i,src);return notify('Removed from favorites')}
case 'curate':return curate()
case 'seed':edit(null,i);d.querySelector('#editor').dataset.origin='seed';return
case 'create':return edit(null,i)
case 'edit':return edit(+i)
case 'collect':return collect(i)
case 'assign':{let selected=checks();state.collections.forEach((x,n)=>{let on=selected.includes(String(n));if(x.ids.includes(i)!==on)assign(x,i,on)});update();return notify('Collections updated')}
case 'pick':return modal('Choose Artworks',W.map(x=>`<label class="result"><input type="checkbox" value="${x}" ${c.ids.includes(x)?'checked':''}>${img(x)}${db[x].name}</label>`).join('')+B('chosen:'+i,'Save artworks','pill dark'))
case 'chosen':{let list=checks();W.forEach(x=>{if(c.ids.includes(x)!==list.includes(x))assign(c,x,list.includes(x))});return update()}
case 'up':case 'down':c.ids.splice(+j+(action==='up'?-1:1),0,c.ids.splice(+j,1)[0]);return editAgain(+i,update)
case 'remove':assign(c,c.ids[j],false);return editAgain(+i,update)
case 'note':return modal('Personal Note',`<form id="note" data-index="${i}" data-work="${j}"><label>${db[j].name}<textarea name="note">${esc(c.notes[j])}</textarea></label><button class="pill dark">Save note</button></form>`)
case 'hold':{const b=e.target.closest('button'),on=b.parentElement.classList.toggle('held');b.setAttribute('aria-label',b.title=on?'Play the moving title':'Pause the moving title');return}
case 'plan':return plan(i,j)
case 'stamps':return otherStamps()
case 'visit':return visit(i)
case 'calendar':return calendar(i)
case 'cancel':state.plans.splice(i,1);return update()
case 'kind':mapKind=i;return render(false)
case 'plus':case 'minus':scale=Math.max(1,Math.min(32,scale*(action==='plus'?2:.5)));atlas();return $(`.zooms [data-act="${action}"]`)?.focus({preventScroll:true})
case 'place':$('#place'+i).scrollIntoView();return $('#place'+i).focus({preventScroll:true})
case 'near':return navigator.geolocation?navigator.geolocation.getCurrentPosition(p=>{loc=p.coords;center=[(loc.longitude+180)/360,(90-loc.latitude)/180];scale=3;if(route()==='map')render(false)},()=>notify('Location unavailable. Browse the list instead.'),{timeout:8000}):notify('Location unavailable')
case 'audio':d.close();if(i===guide){if(!playing)speak();else $('#progress').focus();return}return audio(i)
case 'silence':stop();guide=null;rec=null;tape.removeAttribute('src');player.innerHTML='';return
case 'play':if(playing){stop();syncGuide()}else speak();return
case 'backward':case 'forward':return seekAudio(pos+(action==='forward'?15:-15))
case 'transcript':return modal('Transcript',`<p lang="${lang}">${esc(script)}</p>`)
case 'replay':return reveal(db[route()])
case 'zoom':modal(db[i].name,`<label>Zoom<input type="range" min="100" max="400" value="100"></label><div class="zoom">${img(i,db[i].name)}</div>`,'wide');d.querySelector('input').oninput=e=>$('.zoom img').style.width=e.target.value+'%';return
case 'scan':scan();return expandScanner()
case 'camera':return camera()
case 'capture':return recognize($('video'))
case 'sample':return matched(i)
case 'upload':return $('#file').click()
case 'code':return readCode($('#code').value)
}})
