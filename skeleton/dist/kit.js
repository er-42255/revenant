var X=(t,e,n)=>{if(!e.has(t))throw TypeError("Cannot "+n)};var h=(t,e,n)=>(X(t,e,"read from private field"),n?n.call(t):e.get(t)),v=(t,e,n)=>{if(e.has(t))throw TypeError("Cannot add the same private member more than once");e instanceof WeakSet?e.add(t):e.set(t,n)},U=(t,e,n,r)=>(X(t,e,"write to private field"),r?r.call(t,n):e.set(t,n),n);var y=(t,e,n)=>(X(t,e,"access private method"),n);var bt=[31,28,31,30,31,30,31,31,30,31,30,31];function C(t){return t%4===0&&t%100!==0||t%400===0}function V(t,e){return e===1&&C(t)?29:bt[e]}function T(t){let[e,n,r]=t.split("-").map(Number),a=0;if(e>=1970)for(let s=1970;s<e;s++)a+=C(s)?366:365;else for(let s=e;s<1970;s++)a-=C(s)?366:365;for(let s=0;s<n-1;s++)a+=V(e,s);return a+=r,a}function ot(t){let e=1970,n=t;if(n>=0)for(;n>0;){let s=C(e)?366:365;if(n>=s)n-=s,e++;else break}else for(;n<0;){e--;let s=C(e)?366:365;n+=s}let r=0;for(;r<12&&n>V(e,r);)n-=V(e,r),r++;let a=n;return`${e}-${String(r+1).padStart(2,"0")}-${String(a).padStart(2,"0")}`}function F(t,e){return ot(T(t)+e)}function z(t,e){let[n,r,a]=t.split("-").map(Number),s=r+e,o=n;for(;s>12;)s-=12,o++;for(;s<1;)s+=12,o--;let i=V(o,s-1),l=Math.min(a,i);return`${o}-${String(s).padStart(2,"0")}-${String(l).padStart(2,"0")}`}function B(t,e){return T(e)-T(t)}function ht(t){let r=(T(t)+3)%7;return r<0?r+7:r}function yt(t,e){let n={};for(let r of t)e?.has(r.key)||(n[r.key]||(n[r.key]=[]),n[r.key].push(r));return n}var vt=[{name:"weekly",periodDays:7,tolerance:1},{name:"biweekly",periodDays:14,tolerance:1},{name:"fourweekly",periodDays:28,tolerance:2},{name:"monthly",periodDays:30,tolerance:3,monthStep:1},{name:"quarterly",periodDays:91,tolerance:4,monthStep:3},{name:"yearly",periodDays:365,tolerance:5,monthStep:12}];function xt(t,e){if(t.length<2)return 0;if(e.monthStep){let n=1;for(let r=1;r<t.length;r++){let a=z(t[0],e.monthStep*r);Math.abs(B(a,t[r]))<=e.tolerance&&n++}return n/t.length}else{let n=[];for(let a=1;a<t.length;a++)n.push(B(t[a-1],t[a]));let r=0;for(let a of n)Math.abs(a-e.periodDays)<=e.tolerance&&r++;return r/n.length}}function wt(t,e){if(t.length===0)return"";let n=t[t.length-1];return e.monthStep?z(t[0],e.monthStep*t.length):F(n,e.periodDays)}function kt(t){if(t.length===0)return 0;if(t.every(a=>a===t[0]))return 1;let e=t.reduce((a,s)=>a+s,0)/t.length,n=t.reduce((a,s)=>a+(s-e)**2,0)/t.length,r=Math.sqrt(n);return r===0?1:e===0?0:Math.max(0,1-r/e)}function it(t){return[...t].sort()}function lt(t){if(t.length<2)return null;let e=it(t.map(c=>c.date)),n=t.sort((c,d)=>c.date.localeCompare(d.date)).map(c=>c.amount),r=null;for(let c of vt){let d=xt(e,c);d>=.75&&(!r||d>r.regularity)&&(r={cfg:c,regularity:d})}if(!r)return null;let a=r.cfg,s=Math.min(...n),o=Math.max(...n),i=(s+o)/2,l=a.name==="weekly"?52:a.name==="biweekly"?26:a.name==="fourweekly"?13:a.name==="monthly"?12:a.name==="quarterly"?4:1;return{key:t[0].key,label:t[0].label,cadence:a.name,dates:e,amounts:n,regularity:r.regularity,nextDate:wt(e,a),typicalAmount:i,firstAmount:n[0],lastAmount:n[n.length-1],periodsPerYear:l,annualToll:i*l,stability:kt(n),explain:`rose ${e.length} times, every ${a.name} (\xB1${a.tolerance} days), ${Math.round(r.regularity*100)}% regular`}}function Et(t,e){let n=[],r=[],a=[];for(let[s,o]of Object.entries(t)){if(o.length<2){a.push(s);continue}let i=lt(o);i?n.push(i):r.push(s)}return{series:n,skipped:r,singles:a}}function Dt(t,e){if(e.length<2)return null;let n=it(e);return{key:t.summary,label:t.summary,cadence:"weekly",dates:n,amounts:Array(n.length).fill(1),regularity:1,nextDate:F(n[n.length-1],7),typicalAmount:1,firstAmount:1,lastAmount:1,periodsPerYear:52,annualToll:52,stability:1,explain:"from RRULE"}}function St(t,e){let n=t.length,r=e.length,a=Array(n+1).fill(null).map(()=>Array(r+1).fill(0));for(let s=0;s<=n;s++)a[s][0]=s;for(let s=0;s<=r;s++)a[0][s]=s;for(let s=1;s<=n;s++)for(let o=1;o<=r;o++)t[s-1]===e[o-1]?a[s][o]=a[s-1][o-1]:a[s][o]=1+Math.min(a[s-1][o],a[s][o-1],a[s-1][o-1]);return a[n][r]}function $t(t,e,n){let r=[];for(let a=0;a<n;a++){let s=[];for(let o=0;o<7;o++){let i=[];for(let l=0;l<24;l++)i.push({count:0,keys:[]});s.push(i)}r.push(s)}return r}function At(t){if(!t||typeof t!="string")return 0;let e=t.trim(),n=!1;e.startsWith("(")&&e.endsWith(")")?(n=!0,e=e.slice(1,-1)):e.startsWith("-")?(n=!0,e=e.slice(1)):e.startsWith("+")&&(e=e.slice(1)),e=e.replace(/[\s$€£¥₹₽₩₪₦₱₨₡₵₴₸₹₺₼₾฿₿₱฿¢¤]/g,"");let r=e.match(/[\d.,]/g);if(!r)return n?-0:0;let a=r.join(""),s=a.lastIndexOf(","),o=a.lastIndexOf("."),i=Math.max(s,o),l=a;if(i>-1){let d=a.length-i-1,u=i;if(d===2||d===3){let m=a[i],p=m===","?".":",";l=a.replace(new RegExp("\\"+p,"g"),""),l=l.replace(m,".")}else l=a.replace(/[,.]/g,"")}let c=parseFloat(l);return n?-c:c}function Ct(t=14){if(t<1||t>60)throw new Error("months must be between 1 and 60");let e=["Date,Description,Amount"],n=new Date(2026,0,1),r=[{name:"MOONLIT STREAMING",cadence:"monthly",day:15,amounts:[12.99,13.49,13.99,14.49,14.99,15.49,15.99,16.49,16.99,17.49,17.99,17.99,17.99,17.99]},{name:"CRYPTCLOUD STORAGE",cadence:"monthly",day:5,amount:8.99},{name:"BATWING FITNESS",cadence:"monthly",day:1,amounts:[1,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99]},{name:"GHOUL GAZETTE",cadence:"yearly",month:0,day:20,amount:49.99},{name:"HEXBOX MUSIC",cadence:"monthly",day:10,amount:9.99},{name:"HEXBOX MUSIX",cadence:"monthly",day:10,amount:9.99}],a=[5,12,19,26],s=[120,150,90,110,140,130];function o(i){let l=String(i.getMonth()+1).padStart(2,"0"),c=String(i.getDate()).padStart(2,"0");return`${l}/${c}/${i.getFullYear()}`}for(let i=0;i<t;i++){let l=new Date(n);l.setMonth(l.getMonth()+i);for(let d of r)if(d.cadence==="monthly"){let u=new Date(l.getFullYear(),l.getMonth(),d.day),m="amounts"in d?d.amounts:[d.amount],p=m[Math.min(i,m.length-1)];e.push(`${o(u)},"${d.name}",${p.toFixed(2)}`)}else if(d.cadence==="yearly"&&l.getMonth()===d.month){let u=new Date(l.getFullYear(),l.getMonth(),d.day);e.push(`${o(u)},"${d.name}",${d.amount.toFixed(2)}`)}let c=new Date(l.getFullYear(),l.getMonth(),1);e.push(`${o(c)},RENT PAYMENT,-1500.00`);for(let d=0;d<a.length;d++){let u=new Date(l.getFullYear(),l.getMonth(),a[d]),m=s[(i*a.length+d)%s.length];e.push(`${o(u)},"GROCERY MARKET CHAIN",-${m}.00`)}}return e.join(`
`)}function Tt(t,e){let n=e?.delimiter||",",r=Mt(t,n);if(r.length===0)return[];let a=e?.headers||r[0];return(e?.headers?r:r.slice(1)).map(o=>{let i={};for(let l=0;l<a.length;l++)i[a[l]]=o[l]||"";return i})}function Mt(t,e){let n=[],r=[],a="",s=!1,o=0;for(;o<t.length;){let i=t[o];if(i==='"')if(s&&t[o+1]==='"'){a+='"',o+=2;continue}else{s=!s,o++;continue}if(i===e&&!s){r.push(a),a="",o++;continue}if((i===`
`||i==="\r")&&!s){(a||r.length>0)&&(r.push(a),r.some(l=>l)&&n.push(r),r=[],a=""),i==="\r"&&t[o+1]===`
`?o+=2:o++;continue}a+=i,o++}return(a||r.length>0)&&(r.push(a),r.some(i=>i)&&n.push(r)),n}function It(t,e=","){if(t.length===0)return"";let n=Object.keys(t[0]),r=[];r.push(n.map(a=>ct(a,e)).join(e));for(let a of t){let s=n.map(o=>ct(a[o]||"",e));r.push(s.join(e))}return r.join(`
`)}function ct(t,e){return t.includes(e)||t.includes('"')||t.includes(`
`)||t.includes("\r")?`"${t.replace(/"/g,'""')}"`:t}function Nt(t){let e=[",",";","	","|"],n=t.split(/\r?\n/)[0]||"",r=",",a=0;for(let s of e){let o=n.split(s).length;o>a&&(a=o,r=s)}return r}function Rt(t,e){return t.map(e)}function Lt(t,e){if(!t)return null;if(t=t.trim(),/^\d{4}-\d{2}-\d{2}$/.test(t)){let[a,s,o]=t.split("-").map(Number);return k(a,s,o)?t:null}let n=[];if(t.includes("-")?n=t.split("-"):t.includes("/")?n=t.split("/"):t.includes(".")&&(n=t.split(".")),n.length!==3)return null;let r=n.map(Number).filter(a=>!isNaN(a));if(r.length!==3)return null;if(n[0].length===4){let a=r[0],s=r[1],o=r[2];if(s>=1&&s<=12&&k(a,s,o))return E(a,s,o);if(o>=1&&o<=12&&k(a,o,s))return E(a,o,s)}else if(n[2].length===4){let a=r[2],s=r[0],o=r[1];if(e==="mdy"){if(s>=1&&s<=12&&k(a,s,o))return E(a,s,o)}else if(e==="dmy"){if(o>=1&&o<=12&&k(a,o,s))return E(a,o,s)}else{if(s>12&&o>=1&&o<=12&&k(a,o,s))return E(a,o,s);if(o>12&&s>=1&&s<=12&&k(a,s,o))return E(a,s,o);if(s>=1&&s<=12&&k(a,s,o))return E(a,s,o)}}return null}function k(t,e,n){if(e<1||e>12||n<1)return!1;let r=[31,28,31,30,31,30,31,31,30,31,30,31],a=t%4===0&&t%100!==0||t%400===0,s=e===2&&a?29:r[e-1];return n<=s}function E(t,e,n){return`${t}-${String(e).padStart(2,"0")}-${String(n).padStart(2,"0")}`}function Ot(t){for(let e of t){let n=e.split(/[-/.]/).map(Number);if(n.length===3){let r=n[0],a=n[1];if(r>12)return"dmy";if(a>12)return"mdy"}}return"unknown"}function pt(t){let e=t.split(/\r?\n/),n=[],r="";for(let a of e)a.match(/^[ \t]/)&&r?r+=a.slice(1):(r&&n.push(r),r=a);return r&&n.push(r),n}function Yt(t){let e=pt(t),n=[],r=null,a=!1;for(let s of e){let[o,...i]=s.split(":"),l=i.join(":"),c=o.split(";")[0];if(c==="BEGIN"&&l==="VEVENT")a=!0,r={};else if(c==="END"&&l==="VEVENT")r&&r.status!=="CANCELLED"&&n.push(r),r=null,a=!1;else if(a&&r)if(c==="SUMMARY")r.summary=l;else if(c==="DTSTART"){let d=/^\d{8}$/.test(l);r.dtstart=j(l),r.allDay=d}else if(c==="DTEND")r.dtend=j(l);else if(c==="DURATION"){let d=l.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);if(d){let u=parseInt(d[1]||"0")*60,m=parseInt(d[2]||"0"),p=parseInt(d[3]||"0")/60;r.duration=u+m+p}}else if(c==="RRULE")r.rrule=l;else if(c==="EXDATE"){r.exdate||(r.exdate=[]);let d=l.split(",").map(j);r.exdate.push(...d)}else c==="STATUS"&&(r.status=l.toUpperCase())}return n}function j(t){if(t.length===8)return`${t.slice(0,4)}-${t.slice(4,6)}-${t.slice(6,8)}`;if(t.includes("T")){let[e,n]=t.split("T"),r=n.replace("Z","").slice(0,6);return`${e.slice(0,4)}-${e.slice(4,6)}-${e.slice(6,8)} ${r.slice(0,2)}:${r.slice(2,4)}`}return t}function Ht(t,e,n){if(!t.rrule)return t.dtstart>=e&&t.dtstart<=n?[t.dtstart]:[];let r=Ut(t.rrule);if(!r)return[t.dtstart].filter(b=>b>=e&&b<=n);let a=[],s=r.freq||"DAILY",o=r.count,i=r.until,l=r.interval||1,c=r.byday||[],d=r.bymonthday||[],u=s==="WEEKLY"&&c.length>1;if(s==="MONTHLY"&&c.length>0&&c.some(b=>/^[+-]?\d+/.test(b))){let[b,x]=t.dtstart.split("-").map(Number);for(let $=0;$<(o??2e3);$++){for(let q of c){let w=Vt(b,x,q);if(w){if(w>(i??n)||w>n)break;w>=t.dtstart&&w>=e&&a.push(w)}}if(x+=l,x>12&&(b+=Math.floor((x-1)/12),x=(x-1)%12+1),`${b}-${String(x).padStart(2,"0")}-01`>n)break}return a.filter($=>!t.exdate?.includes($)).sort()}let p=t.dtstart,S=0,A=o??2e3;for(;S<A&&!(p>(i??n)||p>n);){let b=c.length===0||Ft(p,c),x=d.length===0||d.includes(parseInt(p.slice(8,10),10)),$=(()=>{if(s!=="WEEKLY"||l===1)return!0;let q=dt(t.dtstart),w=dt(p);return Math.floor((w-q)/7)%l===0})();b&&x&&$&&(S++,p>=e&&a.push(p)),p=u?ut(p,"DAILY",1):ut(p,s,l)}return a.filter(b=>!t.exdate?.includes(b)).sort()}function dt(t){let[e,n,r]=t.split("-").map(Number);return Math.floor(new Date(e,n-1,r).getTime()/864e5)}function Ut(t){let e={};for(let n of t.split(";")){let[r,a]=n.split("=");r&&a&&(e[r.toUpperCase()]=a)}return{freq:e.FREQ,interval:e.INTERVAL?parseInt(e.INTERVAL):void 0,count:e.COUNT?parseInt(e.COUNT):void 0,until:e.UNTIL?j(e.UNTIL):void 0,byday:e.BYDAY?e.BYDAY.split(","):[],bymonthday:e.BYMONTHDAY?e.BYMONTHDAY.split(",").map(Number):[]}}function Vt(t,e,n){let r=["MO","TU","WE","TH","FR","SA","SU"],a=n.match(/^([+-]?\d+)([A-Z]{2})$/i);if(!a)return null;let s=parseInt(a[1],10),o=a[2].toUpperCase(),i=r.indexOf(o);if(i===-1)return null;if(s>0){let l=new Date(t,e-1,1),u=1+((i===6?0:i+1)-l.getDay()+7)%7+(s-1)*7,m=new Date(t,e,0).getDate();return u>m?null:`${t}-${String(e).padStart(2,"0")}-${String(u).padStart(2,"0")}`}else{let l=new Date(t,e,0).getDate(),c=new Date(t,e-1,l),d=i===6?0:i+1,u=(c.getDay()-d+7)%7,m=l-u+(s+1)*7;return m<1?null:`${t}-${String(e).padStart(2,"0")}-${String(m).padStart(2,"0")}`}}function Ft(t,e){let n=["MO","TU","WE","TH","FR","SA","SU"],a=(new Date(t+"T00:00:00").getDay()+6)%7;return e.some(s=>s.replace(/^[+-]?\d+/,"").toUpperCase()===n[a])}function ut(t,e,n){let[r,a,s]=t.split("-").map(Number);if(e==="DAILY"){let o=new Date(r,a-1,s+n);return`${o.getFullYear()}-${String(o.getMonth()+1).padStart(2,"0")}-${String(o.getDate()).padStart(2,"0")}`}if(e==="WEEKLY"){let o=new Date(r,a-1,s+7*n);return`${o.getFullYear()}-${String(o.getMonth()+1).padStart(2,"0")}-${String(o.getDate()).padStart(2,"0")}`}if(e==="MONTHLY"){let o=a+n,i=r+Math.floor((o-1)/12),l=(o-1)%12+1,c=new Date(i,l,0).getDate(),d=Math.min(s,c);return`${i}-${String(l).padStart(2,"0")}-${String(d).padStart(2,"0")}`}return e==="YEARLY"?`${r+n}-${String(a).padStart(2,"0")}-${String(s).padStart(2,"0")}`:t}function zt(t){return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//Reminder//EN","BEGIN:VEVENT",`SUMMARY:${t.summary}`,`DTSTART:${mt(t.date)}`,`DTEND:${mt(Bt(t.date))}`,"BEGIN:VALARM","ACTION:DISPLAY",`TRIGGER:-PT${t.alarmOffset||0}M`,"DESCRIPTION:Reminder","END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function mt(t){if(!t)return"";let[e,n,r]=t.split("-");return`${e}${n}${r}`}function Bt(t){let[e,n,r]=t.split("-").map(Number),a=new Date(e,n-1,r+1);return`${a.getFullYear()}-${String(a.getMonth()+1).padStart(2,"0")}-${String(a.getDate()).padStart(2,"0")}`}var gt=`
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
`;function jt(t){if(typeof CSSStyleSheet<"u"&&"replaceSync"in CSSStyleSheet.prototype){let e=new CSSStyleSheet;return e.replaceSync(gt+t),e}return null}function Pt(t){let e=document.createElement("style");return e.textContent=gt+t,e}function D(t,e){let n=jt(e);n?t.adoptedStyleSheets=[n]:t.prepend(Pt(e))}function ft(t,e){let n=new Date(t.slice(0,10)+"T00:00:00");return isNaN(n.getTime())?"unknown":new Intl.DateTimeFormat("en-US",{year:"numeric",month:e,day:"numeric"}).format(n)}var f,M,K,_=class extends HTMLElement{constructor(){super();v(this,M);v(this,f,void 0);this.attachShadow({mode:"open"})}connectedCallback(){let n=this.shadowRoot;D(n,`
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
    `),n.innerHTML+=`
      <span class="icon" aria-hidden="true">\u26B0\uFE0F</span>
      <p><slot>Drop a file here, or press Enter to browse</slot></p>
      <p class="hint">CSV or ICS \u2014 nothing leaves your device</p>
    `,U(this,f,document.createElement("input")),h(this,f).type="file",h(this,f).accept=".csv,.ics,text/csv,text/calendar",h(this,f).setAttribute("aria-hidden","true"),h(this,f).tabIndex=-1,Object.assign(h(this,f).style,{position:"absolute",opacity:"0",pointerEvents:"none"}),this.append(h(this,f)),this.setAttribute("role","button"),this.setAttribute("tabindex","0"),this.addEventListener("dragover",r=>{r.preventDefault(),this.toggleAttribute("drag",!0)}),this.addEventListener("dragleave",()=>this.toggleAttribute("drag",!1)),this.addEventListener("drop",r=>{r.preventDefault(),this.toggleAttribute("drag",!1),y(this,M,K).call(this,r.dataTransfer?.files)}),this.addEventListener("click",()=>h(this,f).click()),this.addEventListener("keydown",r=>{(r.key==="Enter"||r.key===" ")&&(r.preventDefault(),h(this,f).click())}),h(this,f).addEventListener("change",()=>y(this,M,K).call(this,h(this,f).files??void 0))}};f=new WeakMap,M=new WeakSet,K=function(n){if(n)for(let r of n){let a=new FileReader;a.onload=()=>{this.dispatchEvent(new CustomEvent("rv-file",{bubbles:!0,composed:!0,detail:{name:r.name,text:a.result}}))},a.readAsText(r)}};var Z=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"})}connectedCallback(){D(this.shadowRoot,`
      :host { display: block; }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 1.25rem;
      }
    `),this.shadowRoot.innerHTML+='<div class="grid" role="list"><slot></slot></div>'}},I,Q,P=class extends HTMLElement{constructor(){super();v(this,I);this.attachShadow({mode:"open"})}set data(n){this.setAttribute("name",n.label),this.setAttribute("cadence",n.cadence),this.setAttribute("toll",String(n.amount))}connectedCallback(){y(this,I,Q).call(this)}attributeChangedCallback(){this.isConnected&&y(this,I,Q).call(this)}};I=new WeakSet,Q=function(){let n=this.shadowRoot,r=this.getAttribute("name")??"Unknown",a=this.getAttribute("cadence")??"?",s=this.getAttribute("next")??"",o=parseFloat(this.getAttribute("toll")??"0"),i=this.getAttribute("toll-unit")??"$",l=parseFloat(this.getAttribute("stability")??"1"),c=this.getAttribute("explain")??"",d=this.id||r,u=l>=.8,m=u?"stable":"irregular",p=u?"var(--rv-accent)":"var(--rv-amber)",S=i==="$"?`$${o.toFixed(2)}/yr`:`${o} ${i}`,A=s?ft(s,"short"):"unknown";D(n,`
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
    `),n.innerHTML=`
      <article role="listitem" aria-label="${g(r)} \u2014 ${a}">
        <div class="stone">
          <h3 class="name">${g(r)}</h3>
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
    `,n.querySelector(".btn-lay")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-lay-to-rest",{bubbles:!0,composed:!0,detail:{key:d}}))}),n.querySelector(".btn-keep")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:d}}))})},P.observedAttributes=["name","cadence","next","toll","toll-unit","stability","explain"];var N,J,W=class extends HTMLElement{constructor(){super();v(this,N);this.attachShadow({mode:"open"})}connectedCallback(){y(this,N,J).call(this)}attributeChangedCallback(){this.isConnected&&y(this,N,J).call(this)}};N=new WeakSet,J=function(){let n=this.shadowRoot,r=this.getAttribute("label")??"",a=this.getAttribute("date")??"",s="";if(a){let o=new Date(a.slice(0,10)+"T00:00:00").getTime()-Date.now(),i=Math.ceil(o/864e5);s=i>0?`in ${i} day${i===1?"":"s"}`:i===0?"today":"past due"}D(n,`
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
    `),n.innerHTML=`
      <span class="label">${g(r)}<slot></slot></span>
      ${s?`<span class="count" aria-label="next occurrence">${g(s)}</span>`:""}
    `},W.observedAttributes=["date","label"];var R,L,et,tt=class extends HTMLElement{constructor(){super();v(this,L);v(this,R,[]);this.attachShadow({mode:"open"})}set weekData(n){U(this,R,n),this.isConnected&&y(this,L,et).call(this)}connectedCallback(){y(this,L,et).call(this)}};R=new WeakMap,L=new WeakSet,et=function(){let n=this.shadowRoot,r=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],a=new Map;for(let c of h(this,R))a.set(`${c.day}-${c.hour}`,{label:c.label,count:c.count});D(n,`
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
    `);let s='<tr><th scope="col" class="hour-label"></th>';for(let c of r)s+=`<th scope="col">${c}</th>`;s+="</tr>";let o="";for(let c=0;c<24;c++){let d=`${String(c).padStart(2,"0")}:00`;o+=`<tr><th scope="row" class="hour-label">${d}</th>`;for(let u=0;u<7;u++){let m=a.get(`${u}-${c}`),p=m?Math.min(m.count,4):0,S=p>=2?'data-rattle="1"':"",A=m?`title="${g(m.label)}"`:"";o+=`<td class="cell" data-count="${p}" ${S} ${A} ${m?'tabindex="0"':'tabindex="-1"'} role="gridcell" aria-label="${g(m?.label??"")}"></td>`}o+="</tr>"}let i=[...a.entries()].sort(([c],[d])=>c.localeCompare(d)),l="";i.length>0&&(l=`
        <table class="text-table" aria-label="Meeting schedule text table">
          <caption>Schedule</caption>
          <thead><tr><th>Day</th><th>Hour</th><th>Meeting</th><th>Count</th></tr></thead>
          <tbody>${i.map(([d,u])=>{let[m,p]=d.split("-").map(Number);return`<tr><td>${r[m]}</td><td>${String(p).padStart(2,"0")}:00</td><td>${g(u.label)}</td><td>${u.count}</td></tr>`}).join("")}</tbody>
        </table>`),n.innerHTML=`
      <table role="grid" aria-label="Weekly meeting heatmap">
        <thead>${s}</thead>
        <tbody>${o}</tbody>
      </table>
      ${l}
    `};var O,Y,rt,nt=class extends HTMLElement{constructor(){super();v(this,Y);v(this,O,[]);this.attachShadow({mode:"open"})}set chartData(n){U(this,O,n),this.isConnected&&y(this,Y,rt).call(this)}connectedCallback(){y(this,Y,rt).call(this)}};O=new WeakMap,Y=new WeakSet,rt=function(){let n=this.shadowRoot,r=h(this,O).slice(0,8),a=Math.max(...r.map(i=>i.value),1);D(n,`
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
    `);let s=r.map(i=>{let l=i.value/a*100;return`
        <div class="bar-wrap">
          <div class="bar" role="img" aria-label="${g(i.label)}: ${i.value}"
               data-pct="${l.toFixed(2)}"></div>
          <span class="week-label">${g(i.week)}</span>
        </div>`}).join(""),o=r.map(i=>`<tr><td>${g(i.week)}</td><td>${g(i.label)}</td><td>${i.value}</td></tr>`).join("");n.innerHTML=`
      <div class="chart" role="img" aria-label="8-week load chart">${s}</div>
      <table class="text-table" aria-label="Load chart data">
        <caption>Weekly load</caption>
        <thead><tr><th>Week</th><th>Label</th><th>Value</th></tr></thead>
        <tbody>${o}</tbody>
      </table>
    `,n.querySelectorAll(".bar").forEach(i=>{i.style.height=`${i.dataset.pct??0}%`})};var H,at,G=class extends HTMLElement{constructor(){super();v(this,H);this.attachShadow({mode:"open"})}connectedCallback(){y(this,H,at).call(this)}attributeChangedCallback(){this.isConnected&&y(this,H,at).call(this)}};H=new WeakSet,at=function(){let n=this.shadowRoot,r=this.getAttribute("name")??"this subscription",a=this.getAttribute("next-date")??"",s=this.getAttribute("typical-amount")??"",o=this.getAttribute("series-key")??r,i=a?ft(a,"long"):"unknown";D(n,`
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
    `),n.innerHTML=`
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
    `,n.getElementById("confirm-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-confirmed-lay",{bubbles:!0,composed:!0,detail:{key:o}}))}),n.getElementById("keep-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:o}}))}),n.getElementById("ics-btn")?.addEventListener("click",()=>{let l=Wt(r,a||new Date().toISOString().slice(0,10));this.dispatchEvent(new CustomEvent("rv-ics-download",{bubbles:!0,composed:!0,detail:{key:o,icsText:l}}));let c=new Blob([l],{type:"text/calendar"}),d=URL.createObjectURL(c),u=document.createElement("a");u.href=d,u.download=`${o.replace(/\s+/g,"-")}-reminder.ics`,u.click(),URL.revokeObjectURL(d)})},G.observedAttributes=["name","next-date","typical-amount","series-key"];function g(t){return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Wt(t,e){let n=new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z",r=e.replace(/-/g,"");return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//EN","BEGIN:VEVENT",`UID:revenant-${n}@revenant`,`DTSTAMP:${n}`,`DTSTART;VALUE=DATE:${r}`,`SUMMARY:Check: ${t} cancelled?`,"BEGIN:VALARM","TRIGGER:-P1D","ACTION:DISPLAY",`DESCRIPTION:Verify ${t} cancellation`,"END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function st(){customElements.get("rv-dropzone")||customElements.define("rv-dropzone",_),customElements.get("rv-crypt")||customElements.define("rv-crypt",Z),customElements.get("rv-grave")||customElements.define("rv-grave",P),customElements.get("rv-rising")||customElements.define("rv-rising",W),customElements.get("rv-haunted-week")||customElements.define("rv-haunted-week",tt),customElements.get("rv-load-chart")||customElements.define("rv-load-chart",nt),customElements.get("rv-lay-to-rest")||customElements.define("rv-lay-to-rest",G)}st();export{F as addDays,z as addMonthsClamped,Ot as dateOrderHint,st as defineRevenantElements,Et as detectAll,lt as detectSeries,B as diffDays,Ht as expandEvent,ot as fromDays,Ct as genSampleCsv,yt as groupBy,St as levenshtein,Rt as mapRows,At as parseAmount,Tt as parseCsv,Lt as parseDate,Yt as parseIcs,It as serializeCsv,Dt as seriesFromRrule,Nt as sniffDelimiter,T as toDays,pt as unfold,$t as weekGrid,ht as weekday,zt as writeReminderIcs};
