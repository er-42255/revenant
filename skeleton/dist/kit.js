var X=(t,n,e)=>{if(!n.has(t))throw TypeError("Cannot "+e)};var y=(t,n,e)=>(X(t,n,"read from private field"),e?e.call(t):n.get(t)),x=(t,n,e)=>{if(n.has(t))throw TypeError("Cannot add the same private member more than once");n instanceof WeakSet?n.add(t):n.set(t,e)},H=(t,n,e,r)=>(X(t,n,"write to private field"),r?r.call(t,e):n.set(t,e),e);var v=(t,n,e)=>(X(t,n,"access private method"),e);var bt=[31,28,31,30,31,30,31,31,30,31,30,31];function C(t){return t%4===0&&t%100!==0||t%400===0}function U(t,n){return n===1&&C(t)?29:bt[n]}function T(t){let[n,e,r]=t.split("-").map(Number),a=0;if(n>=1970)for(let s=1970;s<n;s++)a+=C(s)?366:365;else for(let s=n;s<1970;s++)a-=C(s)?366:365;for(let s=0;s<e-1;s++)a+=U(n,s);return a+=r,a}function ot(t){let n=1970,e=t;if(e>=0)for(;e>0;){let s=C(n)?366:365;if(e>=s)e-=s,n++;else break}else for(;e<0;){n--;let s=C(n)?366:365;e+=s}let r=0;for(;r<12&&e>U(n,r);)e-=U(n,r),r++;let a=e;return`${n}-${String(r+1).padStart(2,"0")}-${String(a).padStart(2,"0")}`}function V(t,n){return ot(T(t)+n)}function z(t,n){let[e,r,a]=t.split("-").map(Number),s=r+n,o=e;for(;s>12;)s-=12,o++;for(;s<1;)s+=12,o--;let i=U(o,s-1),c=Math.min(a,i);return`${o}-${String(s).padStart(2,"0")}-${String(c).padStart(2,"0")}`}function B(t,n){return T(n)-T(t)}function ht(t){let r=(T(t)+3)%7;return r<0?r+7:r}function yt(t,n){let e={};for(let r of t)n?.has(r.key)||(e[r.key]||(e[r.key]=[]),e[r.key].push(r));return e}var vt=[{name:"weekly",periodDays:7,tolerance:1},{name:"biweekly",periodDays:14,tolerance:1},{name:"fourweekly",periodDays:28,tolerance:2},{name:"monthly",periodDays:30,tolerance:3,monthStep:1},{name:"quarterly",periodDays:91,tolerance:4,monthStep:3},{name:"yearly",periodDays:365,tolerance:5,monthStep:12}];function xt(t,n){if(t.length<2)return 0;if(n.monthStep){let e=1;for(let r=1;r<t.length;r++){let a=z(t[0],n.monthStep*r);Math.abs(B(a,t[r]))<=n.tolerance&&e++}return e/t.length}else{let e=[];for(let a=1;a<t.length;a++)e.push(B(t[a-1],t[a]));let r=0;for(let a of e)Math.abs(a-n.periodDays)<=n.tolerance&&r++;return r/e.length}}function wt(t,n){if(t.length===0)return"";let e=t[t.length-1];return n.monthStep?z(t[0],n.monthStep*t.length):V(e,n.periodDays)}function kt(t){if(t.length===0)return 0;if(t.every(a=>a===t[0]))return 1;let n=t.reduce((a,s)=>a+s,0)/t.length,e=t.reduce((a,s)=>a+(s-n)**2,0)/t.length,r=Math.sqrt(e);return r===0?1:n===0?0:Math.max(0,1-r/n)}function it(t){return[...t].sort()}function lt(t){if(t.length<2)return null;let n=it(t.map(l=>l.date)),e=t.sort((l,d)=>l.date.localeCompare(d.date)).map(l=>l.amount),r=null;for(let l of vt){let d=xt(n,l);d>=.75&&(!r||d>r.regularity)&&(r={cfg:l,regularity:d})}if(!r)return null;let a=r.cfg,s=Math.min(...e),o=Math.max(...e),i=(s+o)/2,c=a.name==="weekly"?52:a.name==="biweekly"?26:a.name==="fourweekly"?13:a.name==="monthly"?12:a.name==="quarterly"?4:1;return{key:t[0].key,label:t[0].label,cadence:a.name,dates:n,amounts:e,regularity:r.regularity,nextDate:wt(n,a),typicalAmount:i,firstAmount:e[0],lastAmount:e[e.length-1],periodsPerYear:c,annualToll:i*c,stability:kt(e),explain:`rose ${n.length} times, every ${a.name} (\xB1${a.tolerance} days), ${Math.round(r.regularity*100)}% regular`}}function Et(t,n){let e=[],r=[],a=[];for(let[s,o]of Object.entries(t)){if(o.length<2){a.push(s);continue}let i=lt(o);i?e.push(i):r.push(s)}return{series:e,skipped:r,singles:a}}function Dt(t,n){if(n.length<2)return null;let e=it(n);return{key:t.summary,label:t.summary,cadence:"weekly",dates:e,amounts:Array(e.length).fill(1),regularity:1,nextDate:V(e[e.length-1],7),typicalAmount:1,firstAmount:1,lastAmount:1,periodsPerYear:52,annualToll:52,stability:1,explain:"from RRULE"}}function St(t,n){let e=t.length,r=n.length,a=Array(e+1).fill(null).map(()=>Array(r+1).fill(0));for(let s=0;s<=e;s++)a[s][0]=s;for(let s=0;s<=r;s++)a[0][s]=s;for(let s=1;s<=e;s++)for(let o=1;o<=r;o++)t[s-1]===n[o-1]?a[s][o]=a[s-1][o-1]:a[s][o]=1+Math.min(a[s-1][o],a[s][o-1],a[s-1][o-1]);return a[e][r]}function $t(t,n,e){let r=[];for(let a=0;a<e;a++){let s=[];for(let o=0;o<7;o++){let i=[];for(let c=0;c<24;c++)i.push({count:0,keys:[]});s.push(i)}r.push(s)}return r}function At(t){if(!t||typeof t!="string")return 0;let n=t.trim(),e=!1;n.startsWith("(")&&n.endsWith(")")?(e=!0,n=n.slice(1,-1)):n.startsWith("-")?(e=!0,n=n.slice(1)):n.startsWith("+")&&(n=n.slice(1)),n=n.replace(/[\s$€£¥₹₽₩₪₦₱₨₡₵₴₸₹₺₼₾฿₿₱฿¢¤]/g,"");let r=n.match(/[\d.,]/g);if(!r)return e?-0:0;let a=r.join(""),s=a.lastIndexOf(","),o=a.lastIndexOf("."),i=Math.max(s,o),c=a;if(i>-1){let d=a.length-i-1,m=i;if(d===2||d===3){let u=a[i],p=u===","?".":",";c=a.replace(new RegExp("\\"+p,"g"),""),c=c.replace(u,".")}else c=a.replace(/[,.]/g,"")}let l=parseFloat(c);return e?-l:l}function Ct(t=14,n=new Date){if(t<1||t>60)throw new Error("months must be between 1 and 60");let e=["Date,Description,Amount"],r=new Date(n.getFullYear(),n.getMonth()-(t-1),1),a=l=>l.getTime()<=n.getTime(),s=[{name:"MOONLIT STREAMING",cadence:"monthly",day:15,amounts:[12.99,13.49,13.99,14.49,14.99,15.49,15.99,16.49,16.99,17.49,17.99,17.99,17.99,17.99]},{name:"CRYPTCLOUD STORAGE",cadence:"monthly",day:5,amount:8.99},{name:"BATWING FITNESS",cadence:"monthly",day:1,amounts:[1,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99]},{name:"GHOUL GAZETTE",cadence:"yearly",month:0,day:20,amount:49.99},{name:"HEXBOX MUSIC",cadence:"monthly",day:10,amount:9.99},{name:"HEXBOX MUSIX",cadence:"monthly",day:10,amount:9.99}],o=[5,12,19,26],i=[120,150,90,110,140,130];function c(l){let d=String(l.getMonth()+1).padStart(2,"0"),m=String(l.getDate()).padStart(2,"0");return`${d}/${m}/${l.getFullYear()}`}for(let l=0;l<t;l++){let d=new Date(r);d.setMonth(d.getMonth()+l);for(let u of s)if(u.cadence==="monthly"){let p=new Date(d.getFullYear(),d.getMonth(),u.day),h="amounts"in u?u.amounts:[u.amount],D=h[Math.min(l,h.length-1)];a(p)&&e.push(`${c(p)},"${u.name}",${D.toFixed(2)}`)}else if(u.cadence==="yearly"&&l%12===u.month){let p=new Date(d.getFullYear(),d.getMonth(),u.day);a(p)&&e.push(`${c(p)},"${u.name}",${u.amount.toFixed(2)}`)}let m=new Date(d.getFullYear(),d.getMonth(),1);a(m)&&e.push(`${c(m)},RENT PAYMENT,-1500.00`);for(let u=0;u<o.length;u++){let p=new Date(d.getFullYear(),d.getMonth(),o[u]),h=i[(l*o.length+u)%i.length];a(p)&&e.push(`${c(p)},"GROCERY MARKET CHAIN",-${h}.00`)}}return e.join(`
`)}function Tt(t,n){let e=n?.delimiter||",",r=Mt(t,e);if(r.length===0)return[];let a=n?.headers||r[0];return(n?.headers?r:r.slice(1)).map(o=>{let i={};for(let c=0;c<a.length;c++)i[a[c]]=o[c]||"";return i})}function Mt(t,n){let e=[],r=[],a="",s=!1,o=0;for(;o<t.length;){let i=t[o];if(i==='"')if(s&&t[o+1]==='"'){a+='"',o+=2;continue}else{s=!s,o++;continue}if(i===n&&!s){r.push(a),a="",o++;continue}if((i===`
`||i==="\r")&&!s){(a||r.length>0)&&(r.push(a),r.some(c=>c)&&e.push(r),r=[],a=""),i==="\r"&&t[o+1]===`
`?o+=2:o++;continue}a+=i,o++}return(a||r.length>0)&&(r.push(a),r.some(i=>i)&&e.push(r)),e}function It(t,n=","){if(t.length===0)return"";let e=Object.keys(t[0]),r=[];r.push(e.map(a=>ct(a,n)).join(n));for(let a of t){let s=e.map(o=>ct(a[o]||"",n));r.push(s.join(n))}return r.join(`
`)}function ct(t,n){return t.includes(n)||t.includes('"')||t.includes(`
`)||t.includes("\r")?`"${t.replace(/"/g,'""')}"`:t}function Nt(t){let n=[",",";","	","|"],e=t.split(/\r?\n/)[0]||"",r=",",a=0;for(let s of n){let o=e.split(s).length;o>a&&(a=o,r=s)}return r}function Rt(t,n){return t.map(n)}function Lt(t,n){if(!t)return null;if(t=t.trim(),/^\d{4}-\d{2}-\d{2}$/.test(t)){let[a,s,o]=t.split("-").map(Number);return E(a,s,o)?t:null}let e=[];if(t.includes("-")?e=t.split("-"):t.includes("/")?e=t.split("/"):t.includes(".")&&(e=t.split(".")),e.length!==3)return null;let r=e.map(Number).filter(a=>!isNaN(a));if(r.length!==3)return null;if(e[0].length===4){let a=r[0],s=r[1],o=r[2];if(s>=1&&s<=12&&E(a,s,o))return S(a,s,o);if(o>=1&&o<=12&&E(a,o,s))return S(a,o,s)}else if(e[2].length===4){let a=r[2],s=r[0],o=r[1];if(n==="mdy"){if(s>=1&&s<=12&&E(a,s,o))return S(a,s,o)}else if(n==="dmy"){if(o>=1&&o<=12&&E(a,o,s))return S(a,o,s)}else{if(s>12&&o>=1&&o<=12&&E(a,o,s))return S(a,o,s);if(o>12&&s>=1&&s<=12&&E(a,s,o))return S(a,s,o);if(s>=1&&s<=12&&E(a,s,o))return S(a,s,o)}}return null}function E(t,n,e){if(n<1||n>12||e<1)return!1;let r=[31,28,31,30,31,30,31,31,30,31,30,31],a=t%4===0&&t%100!==0||t%400===0,s=n===2&&a?29:r[n-1];return e<=s}function S(t,n,e){return`${t}-${String(n).padStart(2,"0")}-${String(e).padStart(2,"0")}`}function Ot(t){for(let n of t){let e=n.split(/[-/.]/).map(Number);if(e.length===3){let r=e[0],a=e[1];if(r>12)return"dmy";if(a>12)return"mdy"}}return"unknown"}function pt(t){let n=t.split(/\r?\n/),e=[],r="";for(let a of n)a.match(/^[ \t]/)&&r?r+=a.slice(1):(r&&e.push(r),r=a);return r&&e.push(r),e}function Yt(t){let n=pt(t),e=[],r=null,a=!1;for(let s of n){let[o,...i]=s.split(":"),c=i.join(":"),l=o.split(";")[0];if(l==="BEGIN"&&c==="VEVENT")a=!0,r={};else if(l==="END"&&c==="VEVENT")r&&r.status!=="CANCELLED"&&e.push(r),r=null,a=!1;else if(a&&r)if(l==="SUMMARY")r.summary=c;else if(l==="DTSTART"){let d=/^\d{8}$/.test(c);r.dtstart=j(c),r.allDay=d}else if(l==="DTEND")r.dtend=j(c);else if(l==="DURATION"){let d=c.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);if(d){let m=parseInt(d[1]||"0")*60,u=parseInt(d[2]||"0"),p=parseInt(d[3]||"0")/60;r.duration=m+u+p}}else if(l==="RRULE")r.rrule=c;else if(l==="EXDATE"){r.exdate||(r.exdate=[]);let d=c.split(",").map(j);r.exdate.push(...d)}else l==="STATUS"&&(r.status=c.toUpperCase())}return e}function j(t){if(t.length===8)return`${t.slice(0,4)}-${t.slice(4,6)}-${t.slice(6,8)}`;if(t.includes("T")){let[n,e]=t.split("T"),r=e.replace("Z","").slice(0,6);return`${n.slice(0,4)}-${n.slice(4,6)}-${n.slice(6,8)} ${r.slice(0,2)}:${r.slice(2,4)}`}return t}function Ft(t,n,e){if(!t.rrule)return t.dtstart>=n&&t.dtstart<=e?[t.dtstart]:[];let r=Ht(t.rrule);if(!r)return[t.dtstart].filter(f=>f>=n&&f<=e);let a=[],s=r.freq||"DAILY",o=r.count,i=r.until,c=r.interval||1,l=r.byday||[],d=r.bymonthday||[],m=s==="WEEKLY"&&l.length>1;if(s==="MONTHLY"&&l.length>0&&l.some(f=>/^[+-]?\d+/.test(f))){let[f,w]=t.dtstart.split("-").map(Number);for(let A=0;A<(o??2e3);A++){for(let q of l){let k=Ut(f,w,q);if(k){if(k>(i??e)||k>e)break;k>=t.dtstart&&k>=n&&a.push(k)}}if(w+=c,w>12&&(f+=Math.floor((w-1)/12),w=(w-1)%12+1),`${f}-${String(w).padStart(2,"0")}-01`>e)break}return a.filter(A=>!t.exdate?.includes(A)).sort()}let p=t.dtstart,h=0,D=o??2e3;for(;h<D&&!(p>(i??e)||p>e);){let f=l.length===0||Vt(p,l),w=d.length===0||d.includes(parseInt(p.slice(8,10),10)),A=(()=>{if(s!=="WEEKLY"||c===1)return!0;let q=dt(t.dtstart),k=dt(p);return Math.floor((k-q)/7)%c===0})();f&&w&&A&&(h++,p>=n&&a.push(p)),p=m?ut(p,"DAILY",1):ut(p,s,c)}return a.filter(f=>!t.exdate?.includes(f)).sort()}function dt(t){let[n,e,r]=t.split("-").map(Number);return Math.floor(new Date(n,e-1,r).getTime()/864e5)}function Ht(t){let n={};for(let e of t.split(";")){let[r,a]=e.split("=");r&&a&&(n[r.toUpperCase()]=a)}return{freq:n.FREQ,interval:n.INTERVAL?parseInt(n.INTERVAL):void 0,count:n.COUNT?parseInt(n.COUNT):void 0,until:n.UNTIL?j(n.UNTIL):void 0,byday:n.BYDAY?n.BYDAY.split(","):[],bymonthday:n.BYMONTHDAY?n.BYMONTHDAY.split(",").map(Number):[]}}function Ut(t,n,e){let r=["MO","TU","WE","TH","FR","SA","SU"],a=e.match(/^([+-]?\d+)([A-Z]{2})$/i);if(!a)return null;let s=parseInt(a[1],10),o=a[2].toUpperCase(),i=r.indexOf(o);if(i===-1)return null;if(s>0){let c=new Date(t,n-1,1),m=1+((i===6?0:i+1)-c.getDay()+7)%7+(s-1)*7,u=new Date(t,n,0).getDate();return m>u?null:`${t}-${String(n).padStart(2,"0")}-${String(m).padStart(2,"0")}`}else{let c=new Date(t,n,0).getDate(),l=new Date(t,n-1,c),d=i===6?0:i+1,m=(l.getDay()-d+7)%7,u=c-m+(s+1)*7;return u<1?null:`${t}-${String(n).padStart(2,"0")}-${String(u).padStart(2,"0")}`}}function Vt(t,n){let e=["MO","TU","WE","TH","FR","SA","SU"],a=(new Date(t+"T00:00:00").getDay()+6)%7;return n.some(s=>s.replace(/^[+-]?\d+/,"").toUpperCase()===e[a])}function ut(t,n,e){let[r,a,s]=t.split("-").map(Number);if(n==="DAILY"){let o=new Date(r,a-1,s+e);return`${o.getFullYear()}-${String(o.getMonth()+1).padStart(2,"0")}-${String(o.getDate()).padStart(2,"0")}`}if(n==="WEEKLY"){let o=new Date(r,a-1,s+7*e);return`${o.getFullYear()}-${String(o.getMonth()+1).padStart(2,"0")}-${String(o.getDate()).padStart(2,"0")}`}if(n==="MONTHLY"){let o=a+e,i=r+Math.floor((o-1)/12),c=(o-1)%12+1,l=new Date(i,c,0).getDate(),d=Math.min(s,l);return`${i}-${String(c).padStart(2,"0")}-${String(d).padStart(2,"0")}`}return n==="YEARLY"?`${r+e}-${String(a).padStart(2,"0")}-${String(s).padStart(2,"0")}`:t}function zt(t){return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//Reminder//EN","BEGIN:VEVENT",`SUMMARY:${t.summary}`,`DTSTART:${mt(t.date)}`,`DTEND:${mt(Bt(t.date))}`,"BEGIN:VALARM","ACTION:DISPLAY",`TRIGGER:-PT${t.alarmOffset||0}M`,"DESCRIPTION:Reminder","END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function mt(t){if(!t)return"";let[n,e,r]=t.split("-");return`${n}${e}${r}`}function Bt(t){let[n,e,r]=t.split("-").map(Number),a=new Date(n,e-1,r+1);return`${a.getFullYear()}-${String(a.getMonth()+1).padStart(2,"0")}-${String(a.getDate()).padStart(2,"0")}`}var gt=`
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
`;function jt(t){if(typeof CSSStyleSheet<"u"&&"replaceSync"in CSSStyleSheet.prototype){let n=new CSSStyleSheet;return n.replaceSync(gt+t),n}return null}function Pt(t){let n=document.createElement("style");return n.textContent=gt+t,n}function $(t,n){let e=jt(n);e?t.adoptedStyleSheets=[e]:t.prepend(Pt(n))}function ft(t,n){let e=new Date(t.slice(0,10)+"T00:00:00");return isNaN(e.getTime())?"unknown":new Intl.DateTimeFormat("en-US",{year:"numeric",month:n,day:"numeric"}).format(e)}var b,M,K,_=class extends HTMLElement{constructor(){super();x(this,M);x(this,b,void 0);this.attachShadow({mode:"open"})}connectedCallback(){let e=this.shadowRoot;$(e,`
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
    `),e.innerHTML+=`
      <span class="icon" aria-hidden="true">\u26B0\uFE0F</span>
      <p><slot>Drop a file here, or press Enter to browse</slot></p>
      <p class="hint">CSV or ICS \u2014 nothing leaves your device</p>
    `,H(this,b,document.createElement("input")),y(this,b).type="file",y(this,b).accept=".csv,.ics,text/csv,text/calendar",y(this,b).setAttribute("aria-hidden","true"),y(this,b).tabIndex=-1,Object.assign(y(this,b).style,{position:"absolute",opacity:"0",pointerEvents:"none"}),this.append(y(this,b)),this.setAttribute("role","button"),this.setAttribute("tabindex","0"),this.addEventListener("dragover",r=>{r.preventDefault(),this.toggleAttribute("drag",!0)}),this.addEventListener("dragleave",()=>this.toggleAttribute("drag",!1)),this.addEventListener("drop",r=>{r.preventDefault(),this.toggleAttribute("drag",!1),v(this,M,K).call(this,r.dataTransfer?.files)}),this.addEventListener("click",()=>y(this,b).click()),this.addEventListener("keydown",r=>{(r.key==="Enter"||r.key===" ")&&(r.preventDefault(),y(this,b).click())}),y(this,b).addEventListener("change",()=>v(this,M,K).call(this,y(this,b).files??void 0))}};b=new WeakMap,M=new WeakSet,K=function(e){if(e)for(let r of e){let a=new FileReader;a.onload=()=>{this.dispatchEvent(new CustomEvent("rv-file",{bubbles:!0,composed:!0,detail:{name:r.name,text:a.result}}))},a.readAsText(r)}};var Z=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"})}connectedCallback(){$(this.shadowRoot,`
      :host { display: block; }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 1.25rem;
      }
    `),this.shadowRoot.innerHTML+='<div class="grid" role="list"><slot></slot></div>'}},I,Q,P=class extends HTMLElement{constructor(){super();x(this,I);this.attachShadow({mode:"open"})}set data(e){this.setAttribute("name",e.label),this.setAttribute("cadence",e.cadence),this.setAttribute("toll",String(e.amount))}connectedCallback(){v(this,I,Q).call(this)}attributeChangedCallback(){this.isConnected&&v(this,I,Q).call(this)}};I=new WeakSet,Q=function(){let e=this.shadowRoot,r=this.getAttribute("name")??"Unknown",a=this.getAttribute("cadence")??"?",s=this.getAttribute("next")??"",o=parseFloat(this.getAttribute("toll")??"0"),i=this.getAttribute("toll-unit")??"$",c=this.getAttribute("toll-label")??"Annual toll",l=parseFloat(this.getAttribute("stability")??"1"),d=this.getAttribute("explain")??"",m=this.id||r,u=l>=.8,p=u?"stable":"irregular",h=u?"var(--rv-accent)":"var(--rv-amber)",D=i==="$"?`$${o.toFixed(2)}/yr`:`${o} ${i}`,f=s?ft(s,"short"):"unknown";$(e,`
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
        background: color-mix(in srgb, ${h} 20%, transparent);
        color: ${h};
        border: 1px solid ${h};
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
    `),e.innerHTML=`
      <article role="listitem" aria-label="${g(r)} \u2014 ${a}">
        <div class="stone">
          <h3 class="name">${g(r)}</h3>
          <p class="cadence">${g(a)}</p>
        </div>
        <div class="body">
          <dl>
            <div class="row">
              <dt>Next rising</dt>
              <dd>${g(f)}</dd>
            </div>
            <div class="row">
              <dt>${g(c)}</dt>
              <dd class="toll-value">${g(D)}</dd>
            </div>
            <div class="row">
              <dt>Stability</dt>
              <dd><span class="stability-badge">${g(p)}</span></dd>
            </div>
          </dl>
          ${d?`<p class="explain">${g(d)}</p>`:""}
        </div>
        <div class="actions">
          <button class="btn-lay" data-key="${g(m)}">Lay to rest</button>
          <button class="btn-keep" data-key="${g(m)}">Still alive \u2014 keep</button>
        </div>
      </article>
    `,e.querySelector(".btn-lay")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-lay-to-rest",{bubbles:!0,composed:!0,detail:{key:m}}))}),e.querySelector(".btn-keep")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:m}}))})},P.observedAttributes=["name","cadence","next","toll","toll-unit","toll-label","stability","explain"];var N,J,W=class extends HTMLElement{constructor(){super();x(this,N);this.attachShadow({mode:"open"})}connectedCallback(){v(this,N,J).call(this)}attributeChangedCallback(){this.isConnected&&v(this,N,J).call(this)}};N=new WeakSet,J=function(){let e=this.shadowRoot,r=this.getAttribute("label")??"",a=this.getAttribute("date")??"",s="";if(a){let o=new Date(a.slice(0,10)+"T00:00:00").getTime()-Date.now(),i=Math.ceil(o/864e5);s=i>0?`in ${i} day${i===1?"":"s"}`:i===0?"today":"past due"}$(e,`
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
    `),e.innerHTML=`
      <span class="label">${g(r)}<slot></slot></span>
      ${s?`<span class="count" aria-label="next occurrence">${g(s)}</span>`:""}
    `},W.observedAttributes=["date","label"];var R,L,et,tt=class extends HTMLElement{constructor(){super();x(this,L);x(this,R,[]);this.attachShadow({mode:"open"})}set weekData(e){H(this,R,e),this.isConnected&&v(this,L,et).call(this)}connectedCallback(){v(this,L,et).call(this)}};R=new WeakMap,L=new WeakSet,et=function(){let e=this.shadowRoot,r=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],a=new Map;for(let l of y(this,R))a.set(`${l.day}-${l.hour}`,{label:l.label,count:l.count});$(e,`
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
    `);let s='<tr><th scope="col" class="hour-label"></th>';for(let l of r)s+=`<th scope="col">${l}</th>`;s+="</tr>";let o="";for(let l=0;l<24;l++){let d=`${String(l).padStart(2,"0")}:00`;o+=`<tr><th scope="row" class="hour-label">${d}</th>`;for(let m=0;m<7;m++){let u=a.get(`${m}-${l}`),p=u?Math.min(u.count,4):0,h=p>=2?'data-rattle="1"':"",D=u?`title="${g(u.label)}"`:"";o+=`<td class="cell" data-count="${p}" ${h} ${D} ${u?'tabindex="0"':'tabindex="-1"'} role="gridcell" aria-label="${g(u?.label??"")}"></td>`}o+="</tr>"}let i=[...a.entries()].sort(([l],[d])=>l.localeCompare(d)),c="";i.length>0&&(c=`
        <table class="text-table" aria-label="Meeting schedule text table">
          <caption>Schedule</caption>
          <thead><tr><th>Day</th><th>Hour</th><th>Meeting</th><th>Count</th></tr></thead>
          <tbody>${i.map(([d,m])=>{let[u,p]=d.split("-").map(Number);return`<tr><td>${r[u]}</td><td>${String(p).padStart(2,"0")}:00</td><td>${g(m.label)}</td><td>${m.count}</td></tr>`}).join("")}</tbody>
        </table>`),e.innerHTML=`
      <table role="grid" aria-label="Weekly meeting heatmap">
        <thead>${s}</thead>
        <tbody>${o}</tbody>
      </table>
      ${c}
    `};var O,Y,rt,nt=class extends HTMLElement{constructor(){super();x(this,Y);x(this,O,[]);this.attachShadow({mode:"open"})}set chartData(e){H(this,O,e),this.isConnected&&v(this,Y,rt).call(this)}connectedCallback(){v(this,Y,rt).call(this)}};O=new WeakMap,Y=new WeakSet,rt=function(){let e=this.shadowRoot,r=y(this,O).slice(0,8),a=Math.max(...r.map(i=>i.value),1);$(e,`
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
    `);let s=r.map(i=>{let c=i.value/a*100;return`
        <div class="bar-wrap">
          <div class="bar" role="img" aria-label="${g(i.label)}: ${i.value}"
               data-pct="${c.toFixed(2)}"></div>
          <span class="week-label">${g(i.week)}</span>
        </div>`}).join(""),o=r.map(i=>`<tr><td>${g(i.week)}</td><td>${g(i.label)}</td><td>${i.value}</td></tr>`).join("");e.innerHTML=`
      <div class="chart" role="img" aria-label="8-week load chart">${s}</div>
      <table class="text-table" aria-label="Load chart data">
        <caption>Weekly load</caption>
        <thead><tr><th>Week</th><th>Label</th><th>Value</th></tr></thead>
        <tbody>${o}</tbody>
      </table>
    `,e.querySelectorAll(".bar").forEach(i=>{i.style.height=`${i.dataset.pct??0}%`})};var F,at,G=class extends HTMLElement{constructor(){super();x(this,F);this.attachShadow({mode:"open"})}connectedCallback(){v(this,F,at).call(this)}attributeChangedCallback(){this.isConnected&&v(this,F,at).call(this)}};F=new WeakSet,at=function(){let e=this.shadowRoot,r=this.getAttribute("name")??"this subscription",a=this.getAttribute("next-date")??"",s=this.getAttribute("typical-amount")??"",o=this.getAttribute("series-key")??r,i=a?ft(a,"long"):"unknown";$(e,`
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
    `),e.innerHTML=`
      <h3>Lay to rest: ${g(r)}</h3>
      <p class="sub">Next charge: ${g(i)}${s?` \xB7 $${g(s)}`:""}</p>
      <fieldset>
        <legend>Cancellation checklist</legend>
        <ol>
          <li><label><input type="checkbox">Find your account in the app or website</label></li>
          <li><label><input type="checkbox">Navigate to subscriptions or billing</label></li>
          <li><label><input type="checkbox">Select <em>${g(r)}</em> and request cancellation</label></li>
          <li><label><input type="checkbox">Save the confirmation email or screenshot</label></li>
          <li><label><input type="checkbox">Check next statement to confirm no charge</label></li>
        </ol>
      </fieldset>
      <div class="actions">
        <button class="btn-ics" id="ics-btn">Download reminder .ics</button>
        <button class="btn-confirm" id="confirm-btn">Mark laid to rest</button>
        <button class="btn-keep" id="keep-btn">Still alive \u2014 keep it</button>
      </div>
    `,e.getElementById("confirm-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-confirmed-lay",{bubbles:!0,composed:!0,detail:{key:o}}))}),e.getElementById("keep-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:o}}))}),e.getElementById("ics-btn")?.addEventListener("click",()=>{let c=Wt(r,a||new Date().toISOString().slice(0,10));this.dispatchEvent(new CustomEvent("rv-ics-download",{bubbles:!0,composed:!0,detail:{key:o,icsText:c}}));let l=new Blob([c],{type:"text/calendar"}),d=URL.createObjectURL(l),m=document.createElement("a");m.href=d,m.download=`${o.replace(/\s+/g,"-")}-reminder.ics`,m.click(),URL.revokeObjectURL(d)})},G.observedAttributes=["name","next-date","typical-amount","series-key"];function g(t){return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Wt(t,n){let e=new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z",r=n.replace(/-/g,"");return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//EN","BEGIN:VEVENT",`UID:revenant-${e}@revenant`,`DTSTAMP:${e}`,`DTSTART;VALUE=DATE:${r}`,`SUMMARY:Check: ${t} cancelled?`,"BEGIN:VALARM","TRIGGER:-P1D","ACTION:DISPLAY",`DESCRIPTION:Verify ${t} cancellation`,"END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function st(){customElements.get("rv-dropzone")||customElements.define("rv-dropzone",_),customElements.get("rv-crypt")||customElements.define("rv-crypt",Z),customElements.get("rv-grave")||customElements.define("rv-grave",P),customElements.get("rv-rising")||customElements.define("rv-rising",W),customElements.get("rv-haunted-week")||customElements.define("rv-haunted-week",tt),customElements.get("rv-load-chart")||customElements.define("rv-load-chart",nt),customElements.get("rv-lay-to-rest")||customElements.define("rv-lay-to-rest",G)}st();export{V as addDays,z as addMonthsClamped,Ot as dateOrderHint,st as defineRevenantElements,Et as detectAll,lt as detectSeries,B as diffDays,Ft as expandEvent,ot as fromDays,Ct as genSampleCsv,yt as groupBy,St as levenshtein,Rt as mapRows,At as parseAmount,Tt as parseCsv,Lt as parseDate,Yt as parseIcs,It as serializeCsv,Dt as seriesFromRrule,Nt as sniffDelimiter,T as toDays,pt as unfold,$t as weekGrid,ht as weekday,zt as writeReminderIcs};
