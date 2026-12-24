import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { list, slug } from './src/data/eventList.js';

// The opening has to paint before any script or stylesheet arrives, so everything it needs is written into index.html:
// a rolling counter, and a progress line made of thirteen dashes, one per event, that later grow into the posters.
const FEATURED = '2605-dragon-tiger';
const at = list.findIndex(([id]) => id === FEATURED);
const ground = list[at][4];
const light = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, k) => sum + v * [0.2126, 0.7152, 0.0722][k], 0);
const away = (hex) => Math.abs(Math.log((light(hex) + 0.05) / (light(ground) + 0.05)));
const dashes = list.slice(Math.max(0, at - 6), at + 7).map(([, , en, zh, one, two], i) => `<i style="--n:${i};--lit:${away(one) > away(two) ? one : two}" data-en="${en.replace(/&/g, '&amp;')}" data-zh="${zh}"></i>`).join('');
const reel = `<b><s>${[...'01234567890'].join('<br>')}</s></b>`;
const skins = JSON.stringify(Object.fromEntries(list.map(([, , en, , one, two]) => [slug(en), [one, two]])));
const style = (font) => `
${font ? `@font-face{font-family:Opening;font-weight:62 900;font-stretch:62% 125%;font-display:block;src:url(${font}) format('woff2')}` : ''}
html{background:${ground}}
#opening{position:fixed;inset:0;z-index:5;overflow:hidden;pointer-events:none;color:${list[at][5]};font:500 16px/1.5 Opening,'Archivo Variable','PingFang TC','Microsoft JhengHei',sans-serif}
#opening::before{content:'';position:absolute;inset:-30%;background:radial-gradient(38% 30% at 34% 42%,#ffb45e2e,transparent),radial-gradient(34% 34% at 68% 60%,#e4488c2b,transparent),radial-gradient(30% 26% at 54% 26%,#6a7cff29,transparent);animation:drift 9s ease-in-out infinite alternate;transition:opacity .6s}
@keyframes drift{from{transform:translate(-5%,3%) rotate(-7deg)}to{transform:translate(6%,-4%) rotate(9deg) scale(1.12)}}
#opening p{position:absolute;margin:0}
#count{left:0;right:0;top:50%;display:flex;justify-content:center;height:1em;margin-top:-.86em!important;font-size:clamp(64px,8vw,116px);line-height:1;font-weight:800;font-variant-numeric:tabular-nums;letter-spacing:-.02em}
#count b{height:1em;overflow:hidden;font-weight:inherit;transition:opacity .3s}
#count s{display:block;text-decoration:none;will-change:transform}
#count b.idle{opacity:.28}
#count small{align-self:flex-start;font-size:.24em;font-weight:600;line-height:1.5;margin-left:.3em;width:0}
#opening i{position:fixed;left:calc(50% + (var(--n) - 6) * min(6.4vw,25px) - min(2.4vw,9px));top:calc(50% + clamp(34px,4.3vw,62px));width:min(4.8vw,18px);height:4px;border-radius:5px;background:var(--lit);opacity:.24;transition:opacity .35s,transform .5s cubic-bezier(.16,1,.3,1)}
#opening i.in{opacity:1;transform:scaleY(1.5)}
#status{left:clamp(20px,3.4vw,56px);bottom:26px;display:flex;gap:1.4em;height:1.5em;overflow:hidden}
#status span:first-child{opacity:.72}
#status em{display:block;font-style:normal;font-weight:700;white-space:nowrap}
#status em.next{animation:tell .4s cubic-bezier(.16,1,.3,1)}
@keyframes tell{from{transform:translateY(100%)}}
.inner #opening{display:none}
.landing #opening::before{opacity:0}
.landing #count b{animation:leave .45s cubic-bezier(.7,0,.84,0) both}.landing #count b:nth-child(2){animation-delay:.04s}.landing #count b:nth-child(3){animation-delay:.08s}
.landing #count small,.landing #status{opacity:0;transition:opacity .3s}
@keyframes leave{to{transform:translateY(-55%);opacity:0}}
@media (prefers-reduced-motion:reduce){#opening::before,#status em.next{animation:none}#opening i{transition:none}}
`.replace(/\n/g, '');
// Runs before the page's own script: paints the right colours, then rolls the counter towards whatever share is really loaded.
const boot = `(function(d,skins){
var p=location.pathname.replace(/\\/$/,''),k=skins[p.split('/work/')[1]],zh;try{zh=localStorage.getItem('lang')==='zh-TW'}catch(e){}
d.classList.add('opening');if(p)d.classList.add('inner');
if(k){d.style.background=k[0];d.style.setProperty('--ground',k[0]);d.style.setProperty('--ink',k[1])}
var v=0,to=6,last=0,full,o=window.opening={full:new Promise(function(r){full=r}),
to:function(n){to=Math.max(to,Math.round(n))},
tell:function(a,b){var s=document.querySelectorAll('#status span');if(!s[0])return;s[0].textContent=a||(zh?'載入中':'Loading');var e=s[1].firstChild;e.textContent=typeof b==='string'?b:b.dataset[zh?'zh':'en'];e.className='';void e.offsetWidth;e.className='next'},zh:zh};
function roll(t){var dt=Math.min(50,t-(last||t)),r=document.querySelectorAll('#count s');last=t;
if(r.length){v=Math.min(to,v+Math.max(dt*.03,Math.min(dt*.17,(to-v)*dt/170)));
var one=v%10,ten=Math.floor(v/10)%10+Math.max(0,one-9),h=Math.floor(v/100)+Math.max(0,v%100-99);
[h,ten,one].forEach(function(n,i){r[i].style.transform='translateY('+(-n)+'em)'});
r[0].parentNode.className=h?'':'idle';r[1].parentNode.className=v>9?'':'idle'}
if(v>=100)full();else if(!o.stop)requestAnimationFrame(roll)}
if(!p)requestAnimationFrame(roll)
})(document.documentElement,${skins})`.replace(/\n/g, '');
const opening = {
  name: 'opening',
  transformIndexHtml: {
    order: 'post',
    handler(html, { bundle }) {
      const font = Object.keys(bundle || {}).find((name) => /archivo-latin-standard-normal.*\.woff2$/.test(name));
      const url = font && (process.env.SITE_BASE_PATH || '/') + font;
      const sheets = html.match(/\s*<link rel="stylesheet"[^>]*>/g) || [];
      return sheets.reduce((page, sheet) => page.replace(sheet, ''), html) // A stylesheet in <head> would hold back the first paint.
        .replace('<!--opening-head-->', `${url ? `<link rel="preload" as="font" type="font/woff2" crossorigin href="${url}" />` : ''}<style>${style(url)}</style><script>${boot}</script>`)
        .replace('<!--opening-bars-->', `<div id="opening" aria-hidden="true"><p id="count">${reel.repeat(3)}<small>%</small></p>${dashes}<p id="status"><span></span><span><em></em></span></p></div><script>opening.tell('',document.querySelectorAll('#opening i')[6])</script>`)
        .replace('</body>', `${sheets.join('')}\n  </body>`);
    },
  },
};

export default defineConfig({
  plugins: [react(), opening],
  base: process.env.SITE_BASE_PATH || '/',
  build: { outDir: 'build' },
});
