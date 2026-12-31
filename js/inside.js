// Composition-specific camera tracks. Coordinates are normalized image percentages.
// [opening focus, passing focus, view scale, near-plane silhouette, middle plane]
const shots={
"ermine": [55, 27, 52, 42, 2.4, [55, 64, 20, 18], [45, 72, 16, 18]], "venus": [55, 14, 52, 37, 2.4, [25, 25, 20, 18], [51, 82, 16, 18]], "adam": [40, 44, 46, 48, 2.4, [76, 30, 20, 18], [15, 42, 16, 18]], "sistine": [46, 17, 49, 38, 2.4, [47, 93, 20, 18], [20, 60, 16, 18]], "arnolfini": [49, 32, 50, 44, 2.4, [45, 90, 20, 18], [49, 26, 16, 18]], "garden": [52, 42, 51, 47, 2.4, [51, 26, 20, 18], [20, 73, 16, 18]], "hunters": [30, 70, 43, 57, 2.4, [72, 60, 20, 18], [70, 25, 16, 18]], "babel": [52, 12, 51, 37, 2.4, [14, 86, 20, 18], [83, 72, 16, 18]], "taking": [30, 38, 43, 46, 2.4, [62, 50, 20, 18], [90, 20, 16, 18]], "meninas": [48, 69, 49, 57, 2.4, [42, 55, 20, 18], [24, 54, 16, 18]], "nightwatch": [50, 60, 50, 54, 2.4, [31, 66, 20, 18], [49, 42, 16, 18]], "milkmaid": [35, 56, 45, 52, 2.4, [28, 67, 20, 18], [72, 12, 16, 18]], "swing": [50, 58, 50, 53, 2.4, [24, 54, 20, 18], [8, 48, 16, 18]], "horatii": [46, 42, 49, 47, 2.4, [20, 45, 20, 18], [82, 65, 16, 18]], "socrates": [70, 32, 57, 44, 2.4, [52, 44, 20, 18], [25, 52, 16, 18]], "raft": [71, 13, 57, 37, 2.4, [25, 72, 20, 18], [90, 38, 16, 18]], "liberty": [60, 14, 54, 37, 2.4, [74, 34, 20, 18], [94, 41, 16, 18]], "thirdmay": [32, 45, 44, 48, 2.4, [68, 52, 20, 18], [62, 74, 16, 18]], "ninth": [60, 40, 54, 46, 2.4, [40, 87, 20, 18], [25, 55, 16, 18]], "impression": [61, 31, 54, 43, 2.4, [50, 64, 20, 18], [25, 35, 16, 18]], "moulin": [47, 55, 49, 52, 2.4, [24, 45, 20, 18], [80, 68, 16, 18]], "folies": [50, 17, 50, 38, 2.4, [82, 22, 20, 18], [2, 6, 16, 18]], "dance": [78, 44, 60, 48, 2.4, [17, 30, 20, 18], [46, 90, 16, 18]], "gypsy": [66, 47, 56, 49, 2.4, [77, 63, 20, 18], [84, 10, 16, 18]], "scream": [50, 56, 50, 52, 2.4, [45, 12, 20, 18], [6, 40, 16, 18]], "shalott": [42, 29, 47, 43, 2.4, [74, 46, 20, 18], [40, 67, 16, 18]], "kiss": [56, 12, 52, 37, 2.4, [38, 45, 20, 18], [77, 71, 16, 18]], "blacksquare": [45, 35, 48, 45, 2.4, [86, 50, 20, 18], [50, 93, 16, 18]], "school": [50, 65, 50, 55, 2.4, [68, 15, 20, 18], [45, 40, 16, 18]],
im:[69,33,56,43,2.65,[22,82,32,16],[71,33,28,14]],
bridge:[52,24,42,39,2.2,[46,80,50,20],[51,25,47,12]],
wave:[34,26,48,49,2.45,[27,38,21,28],[67,71,21,7]],
star:[70,31,53,37,2.3,[19,67,12,45],[56,83,36,13]],
sun:[53,42,42,46,2.38,[49,74,21,17],[63,39,20,23]],
iris:[22,30,41,42,2.48,[63,78,34,27],[28,39,21,18]],
fuji:[64,24,56,41,2.5,[44,86,44,13],[69,50,25,23]],
pearl:[39,39,51,54,2.65,[51,60,6,7],[46,44,22,29]],
lisa:[49,30,50,42,2.15,[49,72,24,12],[50,36,23,29]],
bird:[54,37,49,45,2.05,[48,66,23,10],[53,40,16,17]],
bull:[42,42,53,47,2.2,[52,56,27,22],[22,32,13,30]],
supp:[36,54,50,49,3.1,[50,72,49,9],[50,55,11,19]],
sunday:[79,38,59,48,2.6,[86,52,10,42],[47,63,17,22]],
red:[22,22,40,42,2.08,[22,22,13,19],[59,56,19,18]]
}
function cameraFrames(o,layer){
let [x,y,u,v,z]=shots[o.id],frames=[]
for(let n=0;n<=60;n++){
let t=n/60,pan=ease(t/.59),pull=ease((t-.18)/.82)
let depth=layer*(o.id==='red'?.29:.18)*Math.sin(Math.PI*t)**2
let scale=1+(z-1)*(1-pull)*(1+.035*Math.sin(Math.PI*pan))
let dx=(50-x-(u-x)*pan)*scale*(1-pull),dy=(50-y-(v-y)*pan)*scale*(1-pull)
let limit=(scale-1)*50
dx=Math.min(limit,Math.max(-limit,dx+depth*(x>u?1:-1)))
dy=Math.min(limit,Math.max(-limit,dy+depth*.45))
frames.push({offset:t,transform:'translate('+dx+'%,'+dy+'%) scale('+scale+')'})
}
return frames}
function reveal(o){
let original=$('.original'),box=$('.stage'),copy=$('.copy')
if(!box||!original?.isConnected)return
if(reduced.matches)return notify('Reduced motion is on. Use Zoom for a closer look.')
let token=box.dataset.take=String(performance.now())
for(let node of [box,copy])node.getAnimations({subtree:true}).forEach(a=>a.cancel())
box.querySelectorAll('.layer').forEach(x=>x.remove())
original.decode().then(()=>{
if(!box.isConnected||box.dataset.take!==token||reduced.matches)return
let duration=2550
box.animate([{transform:'perspective(1600px) rotateY(-1.2deg) rotateX(.7deg)'},{transform:'perspective(1600px) rotateY(.45deg)',offset:.55},{transform:'none'}],{duration,easing:'ease-in-out'})
copy.animate([{opacity:.01,transform:'translateY(12px)'},{opacity:.05,offset:.51},{opacity:1,offset:.94,transform:'none'},{opacity:1,transform:'none'}],{duration})
let w=original.width,h=original.height
for(let layer=0;layer<3;layer++){
let el=layer?original.cloneNode():original
if(layer){
let [x,y,rx,ry]=shots[o.id][7-layer]
el.alt='';el.className='layer';el.style.cssText='position:absolute;inset:0;margin:auto;pointer-events:none;width:'+w+'px;height:'+h+'px;mask-image:radial-gradient(ellipse '+rx+'% '+ry+'% at '+x+'% '+y+'%,black 52%,transparent 100%)'
box.append(el)}
let motion=el.animate(cameraFrames(o,layer),{duration,easing:'linear'})
if(layer)motion.onfinish=()=>el.remove()
}
}).catch(()=>notify('Image unavailable'))}

function data(image,w,h){let canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;let ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0,w,h);return ctx.getImageData(0,0,w,h).data}
async function loadArt(i){let a=new Image();a.src=pics[i];await a.decode();return a}
function color(p,j){return 'rgb('+p[j]+','+p[j+1]+','+p[j+2]+')'}
async function fly(i,src){let from=src?.getBoundingClientRect(),target=$('.gallery'),to=target.getBoundingClientRect()
if(d.open)d.close()
function done(){if(!reduced.matches)target.animate([{transform:'scale(1)'},{transform:'scale(1.28)',background:token('vibrant-electric-periwinkle'),color:token('neutral-700'),borderRadius:'24px'},{transform:'scale(1)'}],520);notify('Added to My Collections')}
if(!from||reduced.matches)return done()
let pixels=data(await loadArt(i),12,12)
for(let j=0;j<64;j++){let index=Math.floor(Math.random()*144),x=from.x+(index%12+.5)*from.width/12,y=from.y+(Math.floor(index/12)+.5)*from.height/12,el=document.createElement('i');el.style.cssText='position:fixed;pointer-events:none;z-index:15;top:0;left:0;width:6px;height:6px;background:'+color(pixels,index*4);document.body.append(el)
let anim=el.animate([{transform:'translate('+x+'px,'+y+'px)'},{offset:.38,transform:'translate('+(x*.68+to.x*.32+Math.random()*50)+'px,'+(y*.48-40)+'px) rotate(60deg)'},{transform:'translate('+(to.x+15)+'px,'+(to.y+18)+'px) scale(.36)'}],{duration:680,delay:Math.random()*210,easing:'cubic-bezier(.38,0,.4,1)',fill:'backwards'});anim.onfinish=()=>el.remove()}setTimeout(done,850)}
function scan(msg=''){stopCam();scanId++;modal('Scan To Discover',`<div id="lens">${msg?`<p role="alert">${msg}</p>`:''}<p>Fill the frame with an artwork or EARTH QR code. Images stay on this device.</p>${row(B('camera',icon('scan')+' Use camera','pill dark')+B('upload','Upload image'))}</div><input hidden type="file" accept="image/png,image/jpeg,image/webp" id="file">
<p>Prototype matching · ${PW.length} works. Try a sample</p>${row(['wave','pearl','im','red'].map(i=>B('sample:'+i,img(i,db[i].name),'sample')).join(''))}<details><summary>Enter QR text instead</summary><label>EARTH code<input id="code" placeholder="EARTH:supp"></label>${B('code','Find artwork')}</details>`,'scanner')
$('#file').onchange=async e=>{let f=e.target.files[0];if(!f)return;let url=URL.createObjectURL(f),a=new Image();try{a.src=url;await a.decode();await recognize(a)}catch{scan('This image could not be read. Try a JPG or PNG.')}finally{URL.revokeObjectURL(url)}}}
async function camera(){let id=++scanId;$('#lens').innerHTML='<p>Waiting for camera permission…</p>'+B('scan','Go back')
try{try{const p=await window.claude?.use?.('permissions');await p?.request?.(['camera'])}catch{}let s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}}});if(!d.open||id!==scanId){s.getTracks().forEach(t=>t.stop());return}stream=s;$('#lens').innerHTML='<div class="scanbox"><video autoplay muted playsinline></video><div class="brackets" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div>'+row(B('capture','Capture','pill dark')+B('scan','Cancel'));$('video').srcObject=s;trackArt($('video'),id)}catch{if(id===scanId&&d.open)scan('Camera unavailable. Allow camera access in browser settings or upload an image.')}}
function readCode(s){let i=s.trim().split(/[:#]/).pop();if(W.includes(i))matched(i);else scan('Unknown code. Try EARTH:supp for The Last Supper.')}
async function recognize(a){let id=++scanId,frame=document.createElement('canvas');frame.width=a.videoWidth||a.width;frame.height=a.videoHeight||a.height;if(!frame.width)return scan('No frame yet. Try again.');frame.getContext('2d').drawImage(a,0,0);stopCam();$('#lens').innerHTML='<p role="status">Comparing shapes and colours…</p>'
if(window.BarcodeDetector)try{let codes=await new BarcodeDetector({formats:['qr_code']}).detect(frame);if(codes.length&&scanId===id)return readCode(codes[0].rawValue)}catch{}
let sample=data(frame,12,12),[left,top,right,bottom]=bounds(data(frame,64,64)),region=document.createElement('canvas')
region.width=region.height=12
region.getContext('2d').drawImage(frame,left*frame.width,top*frame.height,(1-left-right)*frame.width,(1-top-bottom)*frame.height,0,0,12,12)
let cropped=data(region,12,12),scores=await Promise.all(PW.map(async i=>{let ref=data(await loadArt(i),12,12),err=0,cropErr=0;for(let n=0;n<ref.length;n++)if(n%4!==3){err+=Math.abs(ref[n]-sample[n]);cropErr+=Math.abs(ref[n]-cropped[n])}return [Math.min(err,cropErr)/432,i]}));if(!d.open||id!==scanId)return;scores.sort((a,b)=>a[0]-b[0]);if(scores[0][0]<39&&scores[0][0]<.88*scores[1][0])matched(scores[0][1]);else scan('No confident match. Crop to the edges of the work or try a sample. QR camera support depends on your browser.')}

// EARTH adaptation of the supplied uberdesigner raster. Each painting owns its grid and focus.
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>{x=clamp(x);return x*x*x*(10-15*x+6*x*x)},noise=n=>{let s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)}
function raster(canvas,a,o){
const aspect=a.naturalWidth/a.naturalHeight,w=Math.round(Math.sqrt(10304*aspect)),h=Math.round(w/aspect),p=data(a,w,h),focus=[o.x/100,o.y/100],points=[]
canvas.width=w*8;canvas.height=h*8
for(let n=0;n<w*h;n++){let x=(n%w+.5)/w,y=(Math.floor(n/w)+.5)/h,r=noise(n),s=noise(n+73621)
points.push(x,y,r,s,p[n*4]/255,p[n*4+1]/255,p[n*4+2]/255,.32*r+.52*Math.hypot(x-focus[0],y-focus[1]))}
const g=canvas.getContext('webgl',{antialias:false,alpha:false})
if(g){
let program=g.createProgram()
for(let [type,src] of [[g.VERTEX_SHADER,`precision highp float;
attribute vec4 pos;attribute vec4 paint;uniform float t;uniform vec2 focus;
varying vec3 colour;
float ez(float v){v=clamp(v,0.,1.);return v*v*v*(10.-15.*v+6.*v*v);}
void main(){
float k=ez((t*1.75-paint.a)/1.06);
vec2 drift=vec2(sin(t*1.7+pos.z*6.283),cos(t*1.3+pos.w*18.85))*.023;
vec2 xy=mix(pos.zw+drift,pos.xy,k);
float light=dot(paint.rgb,vec3(.30,.56,.14));
float size=8.*(.14+.84*smoothstep(.03,.62,light));
float dy=(xy.y-mix(-.09,1.1,ez((t-.8)/1.15)))*26.;
float pass=exp(-dy*dy);
float radius=(length(xy-focus)-(t-1.79)*1.6)*20.;
float ring=exp(-radius*radius)*smoothstep(1.78,1.92,t);
float maxc=max(.12,max(max(paint.r,paint.g),paint.b));
vec3 ink=mix(paint.rgb,paint.rgb/maxc,.55);
colour=mix(mix(vec3(.62,.72,.88),ink,smoothstep(.3,.9,k)),vec3(1.),.45*pass+.4*ring);
gl_PointSize=min(8.4,mix(2.+2.6*pos.w,size,ez(k*1.4-.4))*(1.+.7*pass+.6*ring));
gl_Position=vec4(xy.x*2.-1.,1.-xy.y*2.,0.,1.);}`],[g.FRAGMENT_SHADER,`precision highp float;varying vec3 colour;void main(){gl_FragColor=vec4(colour,1.);}`]]){
let shader=g.createShader(type);g.shaderSource(shader,src);g.compileShader(shader);g.attachShader(program,shader);g.deleteShader(shader)}
g.linkProgram(program)
if(g.getProgramParameter(program,g.LINK_STATUS)){
g.useProgram(program);g.viewport(0,0,canvas.width,canvas.height)
let buf=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,buf);g.bufferData(g.ARRAY_BUFFER,new Float32Array(points),g.STATIC_DRAW)
for(let [name,off] of [['pos',0],['paint',16]]){let loc=g.getAttribLocation(program,name);g.enableVertexAttribArray(loc);g.vertexAttribPointer(loc,4,g.FLOAT,false,32,off)}
g.uniform2fv(g.getUniformLocation(program,'focus'),focus);let time=g.getUniformLocation(program,'t');g.clearColor(.052,.055,.062,1)
return {draw(t){g.clear(g.COLOR_BUFFER_BIT);g.uniform1f(time,t);g.drawArrays(g.POINTS,0,w*h)},dispose(){g.deleteBuffer(buf);g.deleteProgram(program);g.getExtension('WEBGL_lose_context')?.loseContext()}}
}
let replacement=canvas.cloneNode();canvas.replaceWith(replacement);canvas=replacement}
let ctx=canvas.getContext('2d'),colors=Array.from({length:w*h},(_,i)=>color(p,i*4))
return {draw(t){ctx.fillStyle=token('neutral-700');ctx.fillRect(0,0,w*8,h*8);for(let n=0;n<points.length;n+=8){let f=ease((t*1.75-points[n+7])/1.06),x=points[n]*f+points[n+2]*(1-f),y=points[n+1]*f+points[n+3]*(1-f),light=.3*points[n+4]+.56*points[n+5]+.14*points[n+6],size=Math.min(8.4,(2*(1-f)+f*(1.12+6.72*ease((light-.03)/.59)))*(1+.7*Math.exp(-(((y+ .09-1.19*ease((t-.8)/1.15))*26)**2))));ctx.fillStyle=colors[n/8];ctx.fillRect(x*w*8-size/2,y*h*8-size/2,size,size)}},dispose(){}}
}
function expandScanner(){if(reduced.matches)return;let a=$('.scan').getBoundingClientRect(),z=d.getBoundingClientRect();d.animate([{transform:`translate(${a.x+a.width/2-z.x-z.width/2}px,${a.y+a.height/2-z.y-z.height/2}px) scale(${a.width/z.width},${a.height/z.height})`,borderRadius:'200px',background:token('neutral-700'),color:token('neutral-700')},{transform:'none',borderRadius:0,background:token('neutral-50')}],{duration:620,easing:'cubic-bezier(.65,0,.16,1)'})}
async function matched(i){
let id=++scanId;stopCam();let o=db[i];modal('Analyzing Artwork',`<div class="raster">${img(i,o.name,'found')}<canvas class="pixels" aria-hidden="true"></canvas><div class="brackets" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div><div id="match" aria-live="polite"></div>`)
let a=$('.found'),cv=$('.pixels'),box=$('.brackets')
a.style.opacity=0
try{await a.decode()}catch{return scan('Image unavailable. Try another artwork.')}
if(!a.isConnected||id!==scanId||!d.open)return
let engine=reduced.matches?null:raster(cv,a,o),start=performance.now(),fx=o.id==='pearl'?.45:o.x/100,fy=o.id==='pearl'?.43:o.y/100
function frame(time){if(!d.open||scanId!==id||!a.isConnected){engine?.dispose();return}
let t=reduced.matches?3:(time-start)/1000
if(t<2.62){
engine.draw(t)
let b=[.5,.5,.89,.86]
for(let [s,goal] of [[.19,[.7,.3,.35,.38]],[.67,[.35,.67,.44,.4]],[1.12,[fx,fy,.35,.38]],[1.84,[.5,.5,.94,.94]]])b=b.map((v,j)=>v+(goal[j]-v)*ease((t-s)/.48))
box.style.cssText=`left:${b[0]*100}%;top:${b[1]*100}%;width:${b[2]*100}%;height:${b[3]*100}%;opacity:${ease(t/.22)*(1-ease((t-2.22)/.32))};transform:translate(-50%,-50%) scale(${1+.045*Math.sin(Math.PI*clamp((t-1.56)/.26))})`
a.style.opacity=ease((t-2.04)/.58);requestAnimationFrame(frame);return}
a.style.opacity=1;$('.pixels').remove();engine?.dispose();box.remove();$('#dialogtitle').textContent='Artwork Matched';$('#match').innerHTML=`<h3>${o.name}</h3>${L(o.a)} · ${o.sub} · ${L(o.p)}${row(L(i,'Explore Artwork','pill dark')+audioBtn(i)+favorite(i)+B('scan','Scan again','line'))}`;d.querySelector('#match a.pill').focus({preventScroll:true})}
requestAnimationFrame(frame)}
render()


function bounds(p,n=64){
let xs=new Float32Array(n),ys=new Float32Array(n)
for(let y=1;y<n;y++)for(let x=1;x<n;x++){let j=(y*n+x)*4;for(let c=0;c<3;c++){xs[x]+=Math.abs(p[j+c]-p[j+c-4]);ys[y]+=Math.abs(p[j+c]-p[j+c-4*n])}}
function edge(arr,reverse){let peak=0,at=0,avg=arr.reduce((s,x)=>s+x)/n
for(let i=2;i<=n*.3;i++){let j=reverse?n-i:i;if(arr[j]>peak){peak=arr[j];at=i}}
return peak>Math.max(1400,avg*2.6)?at/n:0}
return [edge(xs,false),edge(ys,false),edge(xs,true),edge(ys,true)]
}
function trackArt(v,id){
let mark=$('.scanbox .brackets')
function update(){if(id!==scanId||!v.isConnected||!d.open)return
if(v.readyState>=2&&v.videoWidth){let [l,t,r,b]=bounds(data(v,64,64));mark.style.inset=[t,r,b,l].map(x=>Math.max(2,x*100)+'%').join(' ')}
setTimeout(update,260)}
update()}


intro()
