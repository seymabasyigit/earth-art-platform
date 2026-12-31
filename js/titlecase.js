/* Labels, buttons and titles start every word with a capital. Full sentences and the official names of artworks, artists, museums and exhibitions keep their own spelling. */
{
const names=Object.values(db).map(o=>o.name).filter(n=>/\s[a-zà-ÿ]/.test(n)).sort((a,b)=>b.length-a.length)
const known=new Set(names),skip='svg,script,style,input,textarea,select,.sr,#player,.letter,[lang]:not(html)'
const word=t=>t.replace(/(?<![\p{L}\d’'&.@-])\p{Ll}[\p{L}\d]*/gu,w=>['px','cm','c','sec','min'].includes(w)&&w!=='min'?w:w[0].toLocaleUpperCase('en')+w.slice(1))
const part=t=>{const b=t.trim();if(known.has(b)||/[.…]$/.test(b)||b.length>75)return t
 const kept=[];for(const n of names)if(t.includes(n))t=t.split(n).join('\uE000'+(kept.push(n)-1)+'\uE001')
 return word(t).replace(/\uE000(\d+)\uE001/g,(_,i)=>kept[i])}
const prose=e=>{const p=e.closest('p,li,dd,blockquote,figcaption,td');if(!p)return false;const t=p.textContent.trim();return !t.includes(' · ')&&(/[.!…]$/.test(t)||t.length>75)}
const cap=n=>{const e=n.parentElement;if(!e||!n.data.trim()||e.closest(skip)||prose(e))return
 const t=n.data;if(t.length>75&&!t.includes(' · '))return
 const u=t.split(' · ').map(part).join(' · ');if(u!==t)n.data=u}
const walk=r=>{if(r.nodeType===3)return cap(r);if(r.nodeType!==1)return;const w=document.createTreeWalker(r,4);while(w.nextNode())cap(w.currentNode)}
new MutationObserver(l=>{for(const m of l){if(m.type==='characterData')cap(m.target);m.addedNodes.forEach(walk)}}).observe(document.body,{childList:true,subtree:true,characterData:true})
walk(document.body)
}
