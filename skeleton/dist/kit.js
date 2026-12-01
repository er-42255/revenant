var X=(t,e,r)=>{if(!e.has(t))throw TypeError("Cannot "+r)};var h=(t,e,r)=>(X(t,e,"read from private field"),r?r.call(t):e.get(t)),v=(t,e,r)=>{if(e.has(t))throw TypeError("Cannot add the same private member more than once");e instanceof WeakSet?e.add(t):e.set(t,r)},V=(t,e,r,n)=>(X(t,e,"write to private field"),n?n.call(t,r):e.set(t,r),r);var y=(t,e,r)=>(X(t,e,"access private method"),r);var ft=[31,28,31,30,31,30,31,31,30,31,30,31];function C(t){return t%4===0&&t%100!==0||t%400===0}function F(t,e){return e===1&&C(t)?29:ft[e]}function T(t){let[e,r,n]=t.split("-").map(Number),a=0;if(e>=1970)for(let s=1970;s<e;s++)a+=C(s)?366:365;else for(let s=e;s<1970;s++)a-=C(s)?366:365;for(let s=0;s<r-1;s++)a+=F(e,s);return a+=n,a}function ot(t){let e=1970,r=t;if(r>=0)for(;r>0;){let s=C(e)?366:365;if(r>=s)r-=s,e++;else break}else for(;r<0;){e--;let s=C(e)?366:365;r+=s}let n=0;for(;n<12&&r>F(e,n);)r-=F(e,n),n++;let a=r;return`${e}-${String(n+1).padStart(2,"0")}-${String(a).padStart(2,"0")}`}function H(t,e){return ot(T(t)+e)}function z(t,e){let[r,n,a]=t.split("-").map(Number),s=n+e,o=r;for(;s>12;)s-=12,o++;for(;s<1;)s+=12,o--;let i=F(o,s-1),l=Math.min(a,i);return`${o}-${String(s).padStart(2,"0")}-${String(l).padStart(2,"0")}`}function B(t,e){return T(e)-T(t)}function bt(t){let n=(T(t)+3)%7;return n<0?n+7:n}function ht(t,e){let r={};for(let n of t)e?.has(n.key)||(r[n.key]||(r[n.key]=[]),r[n.key].push(n));return r}var yt=[{name:"weekly",periodDays:7,tolerance:1},{name:"biweekly",periodDays:14,tolerance:1},{name:"fourweekly",periodDays:28,tolerance:2},{name:"monthly",periodDays:30,tolerance:3,monthStep:1},{name:"quarterly",periodDays:91,tolerance:4,monthStep:3},{name:"yearly",periodDays:365,tolerance:5,monthStep:12}];function vt(t,e){if(t.length<2)return 0;if(e.monthStep){let r=1;for(let n=1;n<t.length;n++){let a=z(t[0],e.monthStep*n);Math.abs(B(a,t[n]))<=e.tolerance&&r++}return r/t.length}else{let r=[];for(let a=1;a<t.length;a++)r.push(B(t[a-1],t[a]));let n=0;for(let a of r)Math.abs(a-e.periodDays)<=e.tolerance&&n++;return n/r.length}}function xt(t,e){if(t.length===0)return"";let r=t[t.length-1];return e.monthStep?z(t[0],e.monthStep*t.length):H(r,e.periodDays)}function wt(t){if(t.length===0)return 0;if(t.every(a=>a===t[0]))return 1;let e=t.reduce((a,s)=>a+s,0)/t.length,r=t.reduce((a,s)=>a+(s-e)**2,0)/t.length,n=Math.sqrt(r);return n===0?1:e===0?0:Math.max(0,1-n/e)}function it(t){return[...t].sort()}function lt(t){if(t.length<2)return null;let e=it(t.map(c=>c.date)),r=t.sort((c,d)=>c.date.localeCompare(d.date)).map(c=>c.amount),n=null;for(let c of yt){let d=vt(e,c);d>=.75&&(!n||d>n.regularity)&&(n={cfg:c,regularity:d})}if(!n)return null;let a=n.cfg,s=Math.min(...r),o=Math.max(...r),i=(s+o)/2,l=a.name==="weekly"?52:a.name==="biweekly"?26:a.name==="fourweekly"?13:a.name==="monthly"?12:a.name==="quarterly"?4:1;return{key:t[0].key,label:t[0].label,cadence:a.name,dates:e,amounts:r,regularity:n.regularity,nextDate:xt(e,a),typicalAmount:i,firstAmount:r[0],lastAmount:r[r.length-1],periodsPerYear:l,annualToll:i*l,stability:wt(r),explain:`rose ${e.length} times, every ${a.name} (\xB1${a.tolerance} days), ${Math.round(n.regularity*100)}% regular`}}function kt(t,e){let r=[],n=[],a=[];for(let[s,o]of Object.entries(t)){if(o.length<2){a.push(s);continue}let i=lt(o);i?r.push(i):n.push(s)}return{series:r,skipped:n,singles:a}}function Et(t,e){if(e.length<2)return null;let r=it(e);return{key:t.summary,label:t.summary,cadence:"weekly",dates:r,amounts:Array(r.length).fill(1),regularity:1,nextDate:H(r[r.length-1],7),typicalAmount:1,firstAmount:1,lastAmount:1,periodsPerYear:52,annualToll:52,stability:1,explain:"from RRULE"}}function Dt(t,e){let r=t.length,n=e.length,a=Array(r+1).fill(null).map(()=>Array(n+1).fill(0));for(let s=0;s<=r;s++)a[s][0]=s;for(let s=0;s<=n;s++)a[0][s]=s;for(let s=1;s<=r;s++)for(let o=1;o<=n;o++)t[s-1]===e[o-1]?a[s][o]=a[s-1][o-1]:a[s][o]=1+Math.min(a[s-1][o],a[s][o-1],a[s-1][o-1]);return a[r][n]}function St(t,e,r){let n=[];for(let a=0;a<r;a++){let s=[];for(let o=0;o<7;o++){let i=[];for(let l=0;l<24;l++)i.push({count:0,keys:[]});s.push(i)}n.push(s)}return n}function $t(t){if(!t||typeof t!="string")return 0;let e=t.trim(),r=!1;e.startsWith("(")&&e.endsWith(")")?(r=!0,e=e.slice(1,-1)):e.startsWith("-")?(r=!0,e=e.slice(1)):e.startsWith("+")&&(e=e.slice(1)),e=e.replace(/[\s$€£¥₹₽₩₪₦₱₨₡₵₴₸₹₺₼₾฿₿₱฿¢¤]/g,"");let n=e.match(/[\d.,]/g);if(!n)return r?-0:0;let a=n.join(""),s=a.lastIndexOf(","),o=a.lastIndexOf("."),i=Math.max(s,o),l=a;if(i>-1){let d=a.length-i-1,u=i;if(d===2||d===3){let m=a[i],p=m===","?".":",";l=a.replace(new RegExp("\\"+p,"g"),""),l=l.replace(m,".")}else l=a.replace(/[,.]/g,"")}let c=parseFloat(l);return r?-c:c}function At(t=14){if(t<1||t>60)throw new Error("months must be between 1 and 60");let e=["Date,Description,Amount"],r=new Date(2026,0,1),n=[{name:"MOONLIT STREAMING",cadence:"monthly",day:15,amounts:[12.99,13.49,13.99,14.49,14.99,15.49,15.99,16.49,16.99,17.49,17.99,17.99,17.99,17.99]},{name:"CRYPTCLOUD STORAGE",cadence:"monthly",day:5,amount:8.99},{name:"BATWING FITNESS",cadence:"monthly",day:1,amounts:[1,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99]},{name:"GHOUL GAZETTE",cadence:"yearly",month:0,day:20,amount:49.99},{name:"HEXBOX MUSIC",cadence:"monthly",day:10,amount:9.99},{name:"HEXBOX MUSIX",cadence:"monthly",day:10,amount:9.99}],a=[5,12,19,26],s=[120,150,90,110,140,130];function o(i){let l=String(i.getMonth()+1).padStart(2,"0"),c=String(i.getDate()).padStart(2,"0");return`${l}/${c}/${i.getFullYear()}`}for(let i=0;i<t;i++){let l=new Date(r);l.setMonth(l.getMonth()+i);for(let d of n)if(d.cadence==="monthly"){let u=new Date(l.getFullYear(),l.getMonth(),d.day),m="amounts"in d?d.amounts:[d.amount],p=m[Math.min(i,m.length-1)];e.push(`${o(u)},"${d.name}",${p.toFixed(2)}`)}else if(d.cadence==="yearly"&&l.getMonth()===d.month){let u=new Date(l.getFullYear(),l.getMonth(),d.day);e.push(`${o(u)},"${d.name}",${d.amount.toFixed(2)}`)}let c=new Date(l.getFullYear(),l.getMonth(),1);e.push(`${o(c)},RENT PAYMENT,-1500.00`);for(let d=0;d<a.length;d++){let u=new Date(l.getFullYear(),l.getMonth(),a[d]),m=s[(i*a.length+d)%s.length];e.push(`${o(u)},"GROCERY MARKET CHAIN",-${m}.00`)}}return e.join(`
`)}function Ct(t,e){let r=e?.delimiter||",",n=Tt(t,r);if(n.length===0)return[];let a=e?.headers||n[0];return(e?.headers?n:n.slice(1)).map(o=>{let i={};for(let l=0;l<a.length;l++)i[a[l]]=o[l]||"";return i})}function Tt(t,e){let r=[],n=[],a="",s=!1,o=0;for(;o<t.length;){let i=t[o];if(i==='"')if(s&&t[o+1]==='"'){a+='"',o+=2;continue}else{s=!s,o++;continue}if(i===e&&!s){n.push(a),a="",o++;continue}if((i===`
`||i==="\r")&&!s){(a||n.length>0)&&(n.push(a),n.some(l=>l)&&r.push(n),n=[],a=""),i==="\r"&&t[o+1]===`
`?o+=2:o++;continue}a+=i,o++}return(a||n.length>0)&&(n.push(a),n.some(i=>i)&&r.push(n)),r}function Mt(t,e=","){if(t.length===0)return"";let r=Object.keys(t[0]),n=[];n.push(r.map(a=>ct(a,e)).join(e));for(let a of t){let s=r.map(o=>ct(a[o]||"",e));n.push(s.join(e))}return n.join(`
`)}function ct(t,e){return t.includes(e)||t.includes('"')||t.includes(`
`)||t.includes("\r")?`"${t.replace(/"/g,'""')}"`:t}function It(t){let e=[",",";","	","|"],r=t.split(/\r?\n/)[0]||"",n=",",a=0;for(let s of e){let o=r.split(s).length;o>a&&(a=o,n=s)}return n}function Rt(t,e){return t.map(e)}function Nt(t,e){if(!t)return null;if(t=t.trim(),/^\d{4}-\d{2}-\d{2}$/.test(t)){let[a,s,o]=t.split("-").map(Number);return k(a,s,o)?t:null}let r=[];if(t.includes("-")?r=t.split("-"):t.includes("/")?r=t.split("/"):t.includes(".")&&(r=t.split(".")),r.length!==3)return null;let n=r.map(Number).filter(a=>!isNaN(a));if(n.length!==3)return null;if(r[0].length===4){let a=n[0],s=n[1],o=n[2];if(s>=1&&s<=12&&k(a,s,o))return E(a,s,o);if(o>=1&&o<=12&&k(a,o,s))return E(a,o,s)}else if(r[2].length===4){let a=n[2],s=n[0],o=n[1];if(e==="mdy"){if(s>=1&&s<=12&&k(a,s,o))return E(a,s,o)}else if(e==="dmy"){if(o>=1&&o<=12&&k(a,o,s))return E(a,o,s)}else{if(s>12&&o>=1&&o<=12&&k(a,o,s))return E(a,o,s);if(o>12&&s>=1&&s<=12&&k(a,s,o))return E(a,s,o);if(s>=1&&s<=12&&k(a,s,o))return E(a,s,o)}}return null}function k(t,e,r){if(e<1||e>12||r<1)return!1;let n=[31,28,31,30,31,30,31,31,30,31,30,31],a=t%4===0&&t%100!==0||t%400===0,s=e===2&&a?29:n[e-1];return r<=s}function E(t,e,r){return`${t}-${String(e).padStart(2,"0")}-${String(r).padStart(2,"0")}`}function Lt(t){for(let e of t){let r=e.split(/[-/.]/).map(Number);if(r.length===3){let n=r[0],a=r[1];if(n>12)return"dmy";if(a>12)return"mdy"}}return"unknown"}function pt(t){let e=t.split(/\r?\n/),r=[],n="";for(let a of e)a.match(/^[ \t]/)&&n?n+=a.slice(1):(n&&r.push(n),n=a);return n&&r.push(n),r}function Ot(t){let e=pt(t),r=[],n=null,a=!1;for(let s of e){let[o,...i]=s.split(":"),l=i.join(":"),c=o.split(";")[0];if(c==="BEGIN"&&l==="VEVENT")a=!0,n={};else if(c==="END"&&l==="VEVENT")n&&n.status!=="CANCELLED"&&r.push(n),n=null,a=!1;else if(a&&n)if(c==="SUMMARY")n.summary=l;else if(c==="DTSTART"){let d=/^\d{8}$/.test(l);n.dtstart=j(l),n.allDay=d}else if(c==="DTEND")n.dtend=j(l);else if(c==="DURATION"){let d=l.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);if(d){let u=parseInt(d[1]||"0")*60,m=parseInt(d[2]||"0"),p=parseInt(d[3]||"0")/60;n.duration=u+m+p}}else if(c==="RRULE")n.rrule=l;else if(c==="EXDATE"){n.exdate||(n.exdate=[]);let d=l.split(",").map(j);n.exdate.push(...d)}else c==="STATUS"&&(n.status=l.toUpperCase())}return r}function j(t){if(t.length===8)return`${t.slice(0,4)}-${t.slice(4,6)}-${t.slice(6,8)}`;if(t.includes("T")){let[e,r]=t.split("T"),n=r.replace("Z","").slice(0,6);return`${e.slice(0,4)}-${e.slice(4,6)}-${e.slice(6,8)} ${n.slice(0,2)}:${n.slice(2,4)}`}return t}function Yt(t,e,r){if(!t.rrule)return t.dtstart>=e&&t.dtstart<=r?[t.dtstart]:[];let n=Ut(t.rrule);if(!n)return[t.dtstart].filter(b=>b>=e&&b<=r);let a=[],s=n.freq||"DAILY",o=n.count,i=n.until,l=n.interval||1,c=n.byday||[],d=n.bymonthday||[],u=s==="WEEKLY"&&c.length>1;if(s==="MONTHLY"&&c.length>0&&c.some(b=>/^[+-]?\d+/.test(b))){let[b,x]=t.dtstart.split("-").map(Number);for(let $=0;$<(o??2e3);$++){for(let q of c){let w=Vt(b,x,q);if(w){if(w>(i??r)||w>r)break;w>=t.dtstart&&w>=e&&a.push(w)}}if(x+=l,x>12&&(b+=Math.floor((x-1)/12),x=(x-1)%12+1),`${b}-${String(x).padStart(2,"0")}-01`>r)break}return a.filter($=>!t.exdate?.includes($)).sort()}let p=t.dtstart,S=0,A=o??2e3;for(;S<A&&!(p>(i??r)||p>r);){let b=c.length===0||Ft(p,c),x=d.length===0||d.includes(parseInt(p.slice(8,10),10)),$=(()=>{if(s!=="WEEKLY"||l===1)return!0;let q=dt(t.dtstart),w=dt(p);return Math.floor((w-q)/7)%l===0})();b&&x&&$&&(S++,p>=e&&a.push(p)),p=u?ut(p,"DAILY",1):ut(p,s,l)}return a.filter(b=>!t.exdate?.includes(b)).sort()}function dt(t){let[e,r,n]=t.split("-").map(Number);return Math.floor(new Date(e,r-1,n).getTime()/864e5)}function Ut(t){let e={};for(let r of t.split(";")){let[n,a]=r.split("=");n&&a&&(e[n.toUpperCase()]=a)}return{freq:e.FREQ,interval:e.INTERVAL?parseInt(e.INTERVAL):void 0,count:e.COUNT?parseInt(e.COUNT):void 0,until:e.UNTIL?j(e.UNTIL):void 0,byday:e.BYDAY?e.BYDAY.split(","):[],bymonthday:e.BYMONTHDAY?e.BYMONTHDAY.split(",").map(Number):[]}}function Vt(t,e,r){let n=["MO","TU","WE","TH","FR","SA","SU"],a=r.match(/^([+-]?\d+)([A-Z]{2})$/i);if(!a)return null;let s=parseInt(a[1],10),o=a[2].toUpperCase(),i=n.indexOf(o);if(i===-1)return null;if(s>0){let l=new Date(t,e-1,1),u=1+((i===6?0:i+1)-l.getDay()+7)%7+(s-1)*7,m=new Date(t,e,0).getDate();return u>m?null:`${t}-${String(e).padStart(2,"0")}-${String(u).padStart(2,"0")}`}else{let l=new Date(t,e,0).getDate(),c=new Date(t,e-1,l),d=i===6?0:i+1,u=(c.getDay()-d+7)%7,m=l-u+(s+1)*7;return m<1?null:`${t}-${String(e).padStart(2,"0")}-${String(m).padStart(2,"0")}`}}function Ft(t,e){let r=["MO","TU","WE","TH","FR","SA","SU"],a=(new Date(t+"T00:00:00").getDay()+6)%7;return e.some(s=>s.replace(/^[+-]?\d+/,"").toUpperCase()===r[a])}function ut(t,e,r){let[n,a,s]=t.split("-").map(Number);if(e==="DAILY"){let o=new Date(n,a-1,s+r);return`${o.getFullYear()}-${String(o.getMonth()+1).padStart(2,"0")}-${String(o.getDate()).padStart(2,"0")}`}if(e==="WEEKLY"){let o=new Date(n,a-1,s+7*r);return`${o.getFullYear()}-${String(o.getMonth()+1).padStart(2,"0")}-${String(o.getDate()).padStart(2,"0")}`}if(e==="MONTHLY"){let o=a+r,i=n+Math.floor((o-1)/12),l=(o-1)%12+1,c=new Date(i,l,0).getDate(),d=Math.min(s,c);return`${i}-${String(l).padStart(2,"0")}-${String(d).padStart(2,"0")}`}return e==="YEARLY"?`${n+r}-${String(a).padStart(2,"0")}-${String(s).padStart(2,"0")}`:t}function Ht(t){return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//Reminder//EN","BEGIN:VEVENT",`SUMMARY:${t.summary}`,`DTSTART:${mt(t.date)}`,`DTEND:${mt(zt(t.date))}`,"BEGIN:VALARM","ACTION:DISPLAY",`TRIGGER:-PT${t.alarmOffset||0}M`,"DESCRIPTION:Reminder","END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function mt(t){if(!t)return"";let[e,r,n]=t.split("-");return`${e}${r}${n}`}function zt(t){let[e,r,n]=t.split("-").map(Number),a=new Date(e,r-1,n+1);return`${a.getFullYear()}-${String(a.getMonth()+1).padStart(2,"0")}-${String(a.getDate()).padStart(2,"0")}`}var gt=`
  :host {
    --rv-bg:      #0d1117;
    --rv-bg2:     #161b22;
    --rv-fg:      #e8dfd0;
    --rv-accent:  #4a7c59;
    --rv-amber:   #c8923a;
    --rv-muted:   #6e7681;
    --rv-danger:  #c0392b;
    --rv-border:  #30363d;
    --rv-radius:  6px;
    --rv-shadow:  0 4px 24px rgba(0,0,0,0.6);
    font-family: system-ui, sans-serif;
    color: var(--rv-fg);
  }
  *, *::before, *::after { box-sizing: border-box; }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }
`;function Bt(t){if(typeof CSSStyleSheet<"u"&&"replaceSync"in CSSStyleSheet.prototype){let e=new CSSStyleSheet;return e.replaceSync(gt+t),e}return null}function jt(t){let e=document.createElement("style");return e.textContent=gt+t,e}function D(t,e){let r=Bt(e);r?t.adoptedStyleSheets=[r]:t.prepend(jt(e))}var f,M,K,_=class extends HTMLElement{constructor(){super();v(this,M);v(this,f,void 0);this.attachShadow({mode:"open"})}connectedCallback(){let r=this.shadowRoot;D(r,`
      :host {
        display: block;
        border: 2px dashed var(--rv-accent);
        border-radius: var(--rv-radius);
        background: var(--rv-bg2);
        padding: 2.5rem 2rem;
        text-align: center;
        cursor: pointer;
        transition: background 0.2s, border-color 0.2s;
      }
      :host([drag]) {
        background: rgba(74,124,89,0.15);
        border-color: var(--rv-amber);
      }
      :host(:focus-visible) { outline: 3px solid var(--rv-amber); outline-offset: 2px; }
      .icon { font-size: 2.5rem; display: block; margin-bottom: 0.5rem; }
      p { margin: 0; color: var(--rv-fg); font-size: 0.95rem; }
      .hint { color: var(--rv-muted); font-size: 0.8rem; margin-top: 0.25rem; }
    `),r.innerHTML+=`
      <span class="icon" aria-hidden="true">\u26B0\uFE0F</span>
      <p><slot>Drop a file here, or press Enter to browse</slot></p>
      <p class="hint">CSV or ICS \u2014 nothing leaves your device</p>
    `,V(this,f,document.createElement("input")),h(this,f).type="file",h(this,f).accept=".csv,.ics,text/csv,text/calendar",h(this,f).setAttribute("aria-hidden","true"),h(this,f).tabIndex=-1,Object.assign(h(this,f).style,{position:"absolute",opacity:"0",pointerEvents:"none"}),this.append(h(this,f)),this.setAttribute("role","button"),this.setAttribute("tabindex","0"),this.addEventListener("dragover",n=>{n.preventDefault(),this.toggleAttribute("drag",!0)}),this.addEventListener("dragleave",()=>this.toggleAttribute("drag",!1)),this.addEventListener("drop",n=>{n.preventDefault(),this.toggleAttribute("drag",!1),y(this,M,K).call(this,n.dataTransfer?.files)}),this.addEventListener("click",()=>h(this,f).click()),this.addEventListener("keydown",n=>{(n.key==="Enter"||n.key===" ")&&(n.preventDefault(),h(this,f).click())}),h(this,f).addEventListener("change",()=>y(this,M,K).call(this,h(this,f).files??void 0))}};f=new WeakMap,M=new WeakSet,K=function(r){if(r)for(let n of r){let a=new FileReader;a.onload=()=>{this.dispatchEvent(new CustomEvent("rv-file",{bubbles:!0,composed:!0,detail:{name:n.name,text:a.result}}))},a.readAsText(n)}};var Z=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"})}connectedCallback(){D(this.shadowRoot,`
      :host { display: block; }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 1.25rem;
      }
    `),this.shadowRoot.innerHTML+='<div class="grid" role="list"><slot></slot></div>'}},I,Q,P=class extends HTMLElement{constructor(){super();v(this,I);this.attachShadow({mode:"open"})}set data(r){this.setAttribute("name",r.label),this.setAttribute("cadence",r.cadence),this.setAttribute("toll",String(r.amount))}connectedCallback(){y(this,I,Q).call(this)}attributeChangedCallback(){this.isConnected&&y(this,I,Q).call(this)}};I=new WeakSet,Q=function(){let r=this.shadowRoot,n=this.getAttribute("name")??"Unknown",a=this.getAttribute("cadence")??"?",s=this.getAttribute("next")??"",o=parseFloat(this.getAttribute("toll")??"0"),i=this.getAttribute("toll-unit")??"$",l=parseFloat(this.getAttribute("stability")??"1"),c=this.getAttribute("explain")??"",d=this.id||n,u=l>=.8,m=u?"stable":"irregular",p=u?"var(--rv-accent)":"var(--rv-amber)",S=i==="$"?`$${o.toFixed(2)}/yr`:`${o} ${i}`,A=s?new Intl.DateTimeFormat("en-US",{year:"numeric",month:"short",day:"numeric"}).format(new Date(s.slice(0,10)+"T00:00:00")):"unknown";D(r,`
      :host {
        display: block;
        background: var(--rv-bg2);
        border: 1px solid var(--rv-border);
        border-radius: var(--rv-radius);
        box-shadow: var(--rv-shadow);
        overflow: hidden;
        transition: transform 0.15s;
      }
      :host(:hover) { transform: translateY(-2px); }
      @media (prefers-reduced-motion: no-preference) {
        :host { animation: grave-rise 0.4s ease both; }
      }
      @keyframes grave-rise {
        from { opacity: 0; transform: translateY(8px); }
        to   { opacity: 1; transform: translateY(0); }
      }
      .stone {
        background: linear-gradient(160deg, #2a2f38 0%, #1c2128 100%);
        border-bottom: 1px solid var(--rv-border);
        padding: 1.25rem 1rem 0.75rem;
        position: relative;
      }
      .stone::before {
        content: "";
        display: block;
        width: 60px; height: 8px;
        background: var(--rv-accent);
        border-radius: 4px 4px 0 0;
        margin: 0 auto 0.75rem;
        opacity: 0.7;
      }
      .name {
        font-size: 1.1rem;
        font-weight: 700;
        color: var(--rv-fg);
        text-align: center;
        margin: 0 0 0.25rem;
      }
      .cadence {
        text-align: center;
        font-size: 0.8rem;
        color: var(--rv-muted);
        letter-spacing: 0.05em;
        text-transform: uppercase;
      }
      .body { padding: 1rem; }
      .row {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        margin-bottom: 0.4rem;
        font-size: 0.9rem;
      }
      .row dt { color: var(--rv-muted); }
      .row dd { margin: 0; font-weight: 600; color: var(--rv-fg); }
      .toll-value { color: var(--rv-amber); font-size: 1.1rem; }
      .stability-badge {
        display: inline-block;
        padding: 0.1rem 0.5rem;
        border-radius: 999px;
        font-size: 0.75rem;
        font-weight: 600;
        background: color-mix(in srgb, ${p} 20%, transparent);
        color: ${p};
        border: 1px solid ${p};
      }
      .explain {
        font-size: 0.75rem;
        color: var(--rv-muted);
        margin: 0.5rem 0 0;
        font-style: italic;
      }
      .actions {
        display: flex;
        gap: 0.5rem;
        padding: 0.75rem 1rem;
        border-top: 1px solid var(--rv-border);
        background: rgba(0,0,0,0.2);
      }
      button {
        flex: 1;
        padding: 0.5rem 0.75rem;
        border: 1px solid var(--rv-border);
        border-radius: var(--rv-radius);
        background: transparent;
        color: var(--rv-fg);
        font-size: 0.85rem;
        cursor: pointer;
        transition: background 0.15s;
      }
      button:hover { background: rgba(255,255,255,0.08); }
      button:focus-visible { outline: 3px solid var(--rv-amber); outline-offset: 2px; }
      .btn-lay {
        border-color: var(--rv-danger);
        color: var(--rv-danger);
      }
      .btn-lay:hover { background: rgba(192,57,43,0.15); }
      .btn-keep {
        border-color: var(--rv-accent);
        color: var(--rv-accent);
      }
      .btn-keep:hover { background: rgba(74,124,89,0.15); }
    `),r.innerHTML=`
      <article role="listitem" aria-label="${g(n)} \u2014 ${a}">
        <div class="stone">
          <h3 class="name">${g(n)}</h3>
          <p class="cadence">${g(a)}</p>
        </div>
        <div class="body">
          <dl>
            <div class="row">
              <dt>Next rising</dt>
              <dd>${g(A)}</dd>
            </div>
            <div class="row">
              <dt>Annual toll</dt>
              <dd class="toll-value">${g(S)}</dd>
            </div>
            <div class="row">
              <dt>Stability</dt>
              <dd><span class="stability-badge">${g(m)}</span></dd>
            </div>
          </dl>
          ${c?`<p class="explain">${g(c)}</p>`:""}
        </div>
        <div class="actions">
          <button class="btn-lay" data-key="${g(d)}">Lay to rest</button>
          <button class="btn-keep" data-key="${g(d)}">Still alive \u2014 keep</button>
        </div>
      </article>
    `,r.querySelector(".btn-lay")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-lay-to-rest",{bubbles:!0,composed:!0,detail:{key:d}}))}),r.querySelector(".btn-keep")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:d}}))})},P.observedAttributes=["name","cadence","next","toll","toll-unit","stability","explain"];var R,J,W=class extends HTMLElement{constructor(){super();v(this,R);this.attachShadow({mode:"open"})}connectedCallback(){y(this,R,J).call(this)}attributeChangedCallback(){this.isConnected&&y(this,R,J).call(this)}};R=new WeakSet,J=function(){let r=this.shadowRoot,n=this.getAttribute("label")??"",a=this.getAttribute("date")??"",s="";if(a){let o=new Date(a.slice(0,10)+"T00:00:00").getTime()-Date.now(),i=Math.ceil(o/864e5);s=i>0?`in ${i} day${i===1?"":"s"}`:i===0?"today":"past due"}D(r,`
      :host {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.35rem 0.75rem;
        background: rgba(200,146,58,0.15);
        border: 1px solid var(--rv-amber);
        border-radius: 999px;
        font-size: 0.85rem;
      }
      .label { color: var(--rv-fg); }
      .count { color: var(--rv-amber); font-weight: 700; }
      .slot-wrap { display: contents; }
    `),r.innerHTML=`
      <span class="label">${g(n)}<slot></slot></span>
      ${s?`<span class="count" aria-label="next occurrence">${g(s)}</span>`:""}
    `},W.observedAttributes=["date","label"];var N,L,et,tt=class extends HTMLElement{constructor(){super();v(this,L);v(this,N,[]);this.attachShadow({mode:"open"})}set weekData(r){V(this,N,r),this.isConnected&&y(this,L,et).call(this)}connectedCallback(){y(this,L,et).call(this)}};N=new WeakMap,L=new WeakSet,et=function(){let r=this.shadowRoot,n=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],a=new Map;for(let c of h(this,N))a.set(`${c.day}-${c.hour}`,{label:c.label,count:c.count});D(r,`
      :host { display: block; overflow-x: auto; }
      table {
        border-collapse: collapse;
        font-size: 0.75rem;
        min-width: 540px;
        width: 100%;
      }
      th {
        padding: 0.25rem 0.5rem;
        color: var(--rv-muted);
        font-weight: 600;
        text-align: center;
        background: var(--rv-bg);
        position: sticky;
        top: 0;
      }
      .hour-label {
        padding: 0 0.4rem;
        color: var(--rv-muted);
        text-align: right;
        white-space: nowrap;
        font-size: 0.7rem;
      }
      td.cell {
        width: 1.8rem;
        height: 1.2rem;
        border: 1px solid rgba(255,255,255,0.03);
        background: var(--rv-bg2);
        cursor: default;
        position: relative;
      }
      td.cell[data-count="1"] { background: rgba(74,124,89,0.3); }
      td.cell[data-count="2"] { background: rgba(74,124,89,0.55); }
      td.cell[data-count="3"] { background: rgba(200,146,58,0.6); }
      td.cell[data-count="4"] { background: rgba(192,57,43,0.6); }
      @media (prefers-reduced-motion: no-preference) {
        td.cell[data-rattle="1"] { animation: rattle 0.5s ease infinite; }
      }
      @keyframes rattle {
        0%,100% { transform: translateX(0); }
        25%      { transform: translateX(-1px); }
        75%      { transform: translateX(1px); }
      }
      td.cell:focus-visible { outline: 2px solid var(--rv-amber); }
      .text-table { margin-top: 1rem; }
      .text-table caption {
        text-align: left;
        font-weight: 600;
        color: var(--rv-muted);
        margin-bottom: 0.5rem;
        caption-side: top;
      }
      .text-table th, .text-table td {
        padding: 0.3rem 0.6rem;
        border: 1px solid var(--rv-border);
        font-size: 0.8rem;
      }
    `);let s='<tr><th scope="col" class="hour-label"></th>';for(let c of n)s+=`<th scope="col">${c}</th>`;s+="</tr>";let o="";for(let c=0;c<24;c++){let d=`${String(c).padStart(2,"0")}:00`;o+=`<tr><th scope="row" class="hour-label">${d}</th>`;for(let u=0;u<7;u++){let m=a.get(`${u}-${c}`),p=m?Math.min(m.count,4):0,S=p>=2?'data-rattle="1"':"",A=m?`title="${g(m.label)}"`:"";o+=`<td class="cell" data-count="${p}" ${S} ${A} ${m?'tabindex="0"':'tabindex="-1"'} role="gridcell" aria-label="${g(m?.label??"")}"></td>`}o+="</tr>"}let i=[...a.entries()].sort(([c],[d])=>c.localeCompare(d)),l="";i.length>0&&(l=`
        <table class="text-table" aria-label="Meeting schedule text table">
          <caption>Schedule</caption>
          <thead><tr><th>Day</th><th>Hour</th><th>Meeting</th><th>Count</th></tr></thead>
          <tbody>${i.map(([d,u])=>{let[m,p]=d.split("-").map(Number);return`<tr><td>${n[m]}</td><td>${String(p).padStart(2,"0")}:00</td><td>${g(u.label)}</td><td>${u.count}</td></tr>`}).join("")}</tbody>
        </table>`),r.innerHTML=`
      <table role="grid" aria-label="Weekly meeting heatmap">
        <thead>${s}</thead>
        <tbody>${o}</tbody>
      </table>
      ${l}
    `};var O,Y,rt,nt=class extends HTMLElement{constructor(){super();v(this,Y);v(this,O,[]);this.attachShadow({mode:"open"})}set chartData(r){V(this,O,r),this.isConnected&&y(this,Y,rt).call(this)}connectedCallback(){y(this,Y,rt).call(this)}};O=new WeakMap,Y=new WeakSet,rt=function(){let r=this.shadowRoot,n=h(this,O).slice(0,8),a=Math.max(...n.map(i=>i.value),1);D(r,`
      :host { display: block; }
      .chart {
        display: flex;
        align-items: flex-end;
        gap: 0.4rem;
        height: 120px;
        padding: 0 0.5rem;
        border-bottom: 1px solid var(--rv-border);
      }
      .bar-wrap {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        height: 100%;
        justify-content: flex-end;
      }
      .bar {
        width: 100%;
        background: var(--rv-accent);
        border-radius: 3px 3px 0 0;
        min-height: 2px;
        transition: height 0.3s;
      }
      .week-label {
        font-size: 0.65rem;
        color: var(--rv-muted);
        margin-top: 0.25rem;
        text-align: center;
      }
      .text-table { margin-top: 1rem; }
      .text-table caption {
        text-align: left;
        font-weight: 600;
        color: var(--rv-muted);
        margin-bottom: 0.5rem;
        caption-side: top;
      }
      .text-table th, .text-table td {
        padding: 0.3rem 0.6rem;
        border: 1px solid var(--rv-border);
        font-size: 0.8rem;
      }
    `);let s=n.map(i=>{let l=i.value/a*100;return`
        <div class="bar-wrap">
          <div class="bar" role="img" aria-label="${g(i.label)}: ${i.value}"
               style="height:${l}%"></div>
          <span class="week-label">${g(i.week)}</span>
        </div>`}).join(""),o=n.map(i=>`<tr><td>${g(i.week)}</td><td>${g(i.label)}</td><td>${i.value}</td></tr>`).join("");r.innerHTML=`
      <div class="chart" role="img" aria-label="8-week load chart">${s}</div>
      <table class="text-table" aria-label="Load chart data">
        <caption>Weekly load</caption>
        <thead><tr><th>Week</th><th>Label</th><th>Value</th></tr></thead>
        <tbody>${o}</tbody>
      </table>
    `};var U,at,G=class extends HTMLElement{constructor(){super();v(this,U);this.attachShadow({mode:"open"})}connectedCallback(){y(this,U,at).call(this)}attributeChangedCallback(){this.isConnected&&y(this,U,at).call(this)}};U=new WeakSet,at=function(){let r=this.shadowRoot,n=this.getAttribute("name")??"this subscription",a=this.getAttribute("next-date")??"",s=this.getAttribute("typical-amount")??"",o=this.getAttribute("series-key")??n,i=a?new Intl.DateTimeFormat("en-US",{year:"numeric",month:"long",day:"numeric"}).format(new Date(a.slice(0,10)+"T00:00:00")):"unknown";D(r,`
      :host {
        display: block;
        background: var(--rv-bg2);
        border: 1px solid var(--rv-border);
        border-radius: var(--rv-radius);
        box-shadow: var(--rv-shadow);
        padding: 1.5rem;
        max-width: 480px;
      }
      h3 { margin: 0 0 0.25rem; font-size: 1.1rem; color: var(--rv-fg); }
      .sub { color: var(--rv-muted); font-size: 0.85rem; margin-bottom: 1.25rem; }
      fieldset {
        border: 1px solid var(--rv-border);
        border-radius: var(--rv-radius);
        padding: 1rem;
        margin-bottom: 1.25rem;
      }
      legend { color: var(--rv-muted); font-size: 0.85rem; padding: 0 0.4rem; }
      ol { margin: 0; padding-left: 1.4rem; }
      li { margin-bottom: 0.5rem; font-size: 0.9rem; color: var(--rv-fg); }
      label { display: flex; align-items: flex-start; gap: 0.5rem; cursor: pointer; }
      label input[type=checkbox] { margin-top: 0.15rem; accent-color: var(--rv-accent); }
      .actions { display: flex; flex-direction: column; gap: 0.75rem; }
      button {
        display: block;
        width: 100%;
        padding: 0.65rem 1rem;
        border-radius: var(--rv-radius);
        border: none;
        font-size: 0.95rem;
        cursor: pointer;
        font-weight: 600;
        transition: opacity 0.15s;
      }
      button:hover { opacity: 0.85; }
      button:focus-visible { outline: 3px solid var(--rv-amber); outline-offset: 2px; }
      .btn-confirm  { background: var(--rv-danger);  color: #fff; }
      .btn-ics      { background: var(--rv-accent);  color: #fff; }
      .btn-keep     { background: transparent; border: 1px solid var(--rv-accent); color: var(--rv-accent); }
    `),r.innerHTML=`
      <h3>Lay to rest: ${g(n)}</h3>
      <p class="sub">Next charge: ${g(i)}${s?` \xB7 $${g(s)}`:""}</p>
      <fieldset>
        <legend>Cancellation checklist</legend>
        <ol>
          <li><label><input type="checkbox">Find your account in the app or website</label></li>
          <li><label><input type="checkbox">Navigate to subscriptions or billing</label></li>
          <li><label><input type="checkbox">Select <em>${g(n)}</em> and request cancellation</label></li>
          <li><label><input type="checkbox">Save the confirmation email or screenshot</label></li>
          <li><label><input type="checkbox">Check next statement to confirm no charge</label></li>
        </ol>
      </fieldset>
      <div class="actions">
        <button class="btn-ics" id="ics-btn">Download reminder .ics</button>
        <button class="btn-confirm" id="confirm-btn">Mark laid to rest</button>
        <button class="btn-keep" id="keep-btn">Still alive \u2014 keep it</button>
      </div>
    `,r.getElementById("confirm-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-confirmed-lay",{bubbles:!0,composed:!0,detail:{key:o}}))}),r.getElementById("keep-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:o}}))}),r.getElementById("ics-btn")?.addEventListener("click",()=>{let l=Pt(n,a||new Date().toISOString().slice(0,10));this.dispatchEvent(new CustomEvent("rv-ics-download",{bubbles:!0,composed:!0,detail:{key:o,icsText:l}}));let c=new Blob([l],{type:"text/calendar"}),d=URL.createObjectURL(c),u=document.createElement("a");u.href=d,u.download=`${o.replace(/\s+/g,"-")}-reminder.ics`,u.click(),URL.revokeObjectURL(d)})},G.observedAttributes=["name","next-date","typical-amount","series-key"];function g(t){return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Pt(t,e){let r=new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z",n=e.replace(/-/g,"");return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//EN","BEGIN:VEVENT",`UID:revenant-${r}@revenant`,`DTSTAMP:${r}`,`DTSTART;VALUE=DATE:${n}`,`SUMMARY:Check: ${t} cancelled?`,"BEGIN:VALARM","TRIGGER:-P1D","ACTION:DISPLAY",`DESCRIPTION:Verify ${t} cancellation`,"END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function st(){customElements.get("rv-dropzone")||customElements.define("rv-dropzone",_),customElements.get("rv-crypt")||customElements.define("rv-crypt",Z),customElements.get("rv-grave")||customElements.define("rv-grave",P),customElements.get("rv-rising")||customElements.define("rv-rising",W),customElements.get("rv-haunted-week")||customElements.define("rv-haunted-week",tt),customElements.get("rv-load-chart")||customElements.define("rv-load-chart",nt),customElements.get("rv-lay-to-rest")||customElements.define("rv-lay-to-rest",G)}st();export{H as addDays,z as addMonthsClamped,Lt as dateOrderHint,st as defineRevenantElements,kt as detectAll,lt as detectSeries,B as diffDays,Yt as expandEvent,ot as fromDays,At as genSampleCsv,ht as groupBy,Dt as levenshtein,Rt as mapRows,$t as parseAmount,Ct as parseCsv,Nt as parseDate,Ot as parseIcs,Mt as serializeCsv,Et as seriesFromRrule,It as sniffDelimiter,T as toDays,pt as unfold,St as weekGrid,bt as weekday,Ht as writeReminderIcs};
