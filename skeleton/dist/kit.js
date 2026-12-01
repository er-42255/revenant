var K=(t,n,e)=>{if(!n.has(t))throw TypeError("Cannot "+e)};var x=(t,n,e)=>(K(t,n,"read from private field"),e?e.call(t):n.get(t)),$=(t,n,e)=>{if(n.has(t))throw TypeError("Cannot add the same private member more than once");n instanceof WeakSet?n.add(t):n.set(t,e)},U=(t,n,e,r)=>(K(t,n,"write to private field"),r?r.call(t,e):n.set(t,e),e);var S=(t,n,e)=>(K(t,n,"access private method"),e);var yt=[31,28,31,30,31,30,31,31,30,31,30,31];function M(t){return t%4===0&&t%100!==0||t%400===0}function V(t,n){return n===1&&M(t)?29:yt[n]}function I(t){let[n,e,r]=t.split("-").map(Number),a=0;if(n>=1970)for(let s=1970;s<n;s++)a+=M(s)?366:365;else for(let s=n;s<1970;s++)a-=M(s)?366:365;for(let s=0;s<e-1;s++)a+=V(n,s);return a+=r,a}function lt(t){let n=1970,e=t;if(e>=0)for(;e>0;){let s=M(n)?366:365;if(e>=s)e-=s,n++;else break}else for(;e<0;){n--;let s=M(n)?366:365;e+=s}let r=0;for(;r<12&&e>V(n,r);)e-=V(n,r),r++;let a=e;return`${n}-${String(r+1).padStart(2,"0")}-${String(a).padStart(2,"0")}`}function z(t,n){return lt(I(t)+n)}function B(t,n){let[e,r,a]=t.split("-").map(Number),s=r+n,o=e;for(;s>12;)s-=12,o++;for(;s<1;)s+=12,o--;let i=V(o,s-1),l=Math.min(a,i);return`${o}-${String(s).padStart(2,"0")}-${String(l).padStart(2,"0")}`}function j(t,n){return I(n)-I(t)}function vt(t){let r=(I(t)+3)%7;return r<0?r+7:r}function xt(t,n){let e={};for(let r of t)n?.has(r.key)||(e[r.key]||(e[r.key]=[]),e[r.key].push(r));return e}var wt={weekly:"every week",biweekly:"every two weeks",fourweekly:"every four weeks",monthly:"every month",quarterly:"every quarter",yearly:"every year"},kt=[{name:"weekly",periodDays:7,tolerance:1},{name:"biweekly",periodDays:14,tolerance:1},{name:"fourweekly",periodDays:28,tolerance:2},{name:"monthly",periodDays:30,tolerance:3,monthStep:1},{name:"quarterly",periodDays:91,tolerance:4,monthStep:3},{name:"yearly",periodDays:365,tolerance:5,monthStep:12}];function St(t,n){if(t.length<2)return 0;if(n.monthStep){let e=1;for(let r=1;r<t.length;r++){let a=B(t[0],n.monthStep*r);Math.abs(j(a,t[r]))<=n.tolerance&&e++}return e/t.length}else{let e=[];for(let a=1;a<t.length;a++)e.push(j(t[a-1],t[a]));let r=0;for(let a of e)Math.abs(a-n.periodDays)<=n.tolerance&&r++;return r/e.length}}function Et(t,n){if(t.length===0)return"";let e=t[t.length-1];return n.monthStep?B(t[0],n.monthStep*t.length):z(e,n.periodDays)}function $t(t){if(t.length===0)return 0;if(t.every(a=>a===t[0]))return 1;let n=t.reduce((a,s)=>a+s,0)/t.length,e=t.reduce((a,s)=>a+(s-n)**2,0)/t.length,r=Math.sqrt(e);return r===0?1:n===0?0:Math.max(0,1-r/n)}function ct(t){return[...t].sort()}function dt(t){if(t.length<2)return null;let n=ct(t.map(c=>c.date)),e=t.sort((c,u)=>c.date.localeCompare(u.date)).map(c=>c.amount),r=null;for(let c of kt){let u=St(n,c);u>=.75&&(!r||u>r.regularity)&&(r={cfg:c,regularity:u})}if(!r)return null;let a=r.cfg,s=Math.min(...e),o=Math.max(...e),i=(s+o)/2,l=a.name==="weekly"?52:a.name==="biweekly"?26:a.name==="fourweekly"?13:a.name==="monthly"?12:a.name==="quarterly"?4:1;return{key:t[0].key,label:t[0].label,cadence:a.name,dates:n,amounts:e,regularity:r.regularity,nextDate:Et(n,a),typicalAmount:i,firstAmount:e[0],lastAmount:e[e.length-1],periodsPerYear:l,annualToll:i*l,stability:$t(e),explain:`rose ${n.length} times, ${wt[a.name]} (\xB1${a.tolerance} days), ${Math.round(r.regularity*100)}% regular`}}function Dt(t,n){let e=[],r=[],a=[];for(let[s,o]of Object.entries(t)){if(o.length<2){a.push(s);continue}let i=dt(o);i?e.push(i):r.push(s)}return{series:e,skipped:r,singles:a}}function At(t,n){if(n.length<2)return null;let e=ct(n);return{key:t.summary,label:t.summary,cadence:"weekly",dates:e,amounts:Array(e.length).fill(1),regularity:1,nextDate:z(e[e.length-1],7),typicalAmount:1,firstAmount:1,lastAmount:1,periodsPerYear:52,annualToll:52,stability:1,explain:"from RRULE"}}function Ct(t,n){let e=t.length,r=n.length,a=Array(e+1).fill(null).map(()=>Array(r+1).fill(0));for(let s=0;s<=e;s++)a[s][0]=s;for(let s=0;s<=r;s++)a[0][s]=s;for(let s=1;s<=e;s++)for(let o=1;o<=r;o++)t[s-1]===n[o-1]?a[s][o]=a[s-1][o-1]:a[s][o]=1+Math.min(a[s-1][o],a[s][o-1],a[s-1][o-1]);return a[e][r]}function Tt(t,n,e){let r=[];for(let a=0;a<e;a++){let s=[];for(let o=0;o<7;o++){let i=[];for(let l=0;l<24;l++)i.push({count:0,keys:[]});s.push(i)}r.push(s)}return r}function Mt(t){if(!t||typeof t!="string")return 0;let n=t.trim(),e=!1;n.startsWith("(")&&n.endsWith(")")?(e=!0,n=n.slice(1,-1)):n.startsWith("-")?(e=!0,n=n.slice(1)):n.startsWith("+")&&(n=n.slice(1)),n=n.replace(/[\s$€£¥₹₽₩₪₦₱₨₡₵₴₸₹₺₼₾฿₿₱฿¢¤]/g,"");let r=n.match(/[\d.,]/g);if(!r)return e?-0:0;let a=r.join(""),s=a.lastIndexOf(","),o=a.lastIndexOf("."),i=Math.max(s,o),l=a;if(i>-1){let u=a.length-i-1,g=i;if(u===2||u===3){let d=a[i],p=d===","?".":",";l=a.replace(new RegExp("\\"+p,"g"),""),l=l.replace(d,".")}else l=a.replace(/[,.]/g,"")}let c=parseFloat(l);return e?-c:c}function It(t=14,n=new Date){if(t<1||t>60)throw new Error("months must be between 1 and 60");let e=["Date,Description,Amount"],r=new Date(n.getFullYear(),n.getMonth()-(t-1),1),a=c=>c.getTime()<=n.getTime(),s=[{name:"MOONLIT STREAMING",cadence:"monthly",day:15,amounts:[12.99,13.49,13.99,14.49,14.99,15.49,15.99,16.49,16.99,17.49,17.99,17.99,17.99,17.99]},{name:"CRYPTCLOUD STORAGE",cadence:"monthly",day:5,amount:8.99},{name:"BATWING FITNESS",cadence:"monthly",day:1,amounts:[1,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99]},{name:"GHOUL GAZETTE",cadence:"yearly",month:0,day:20,amount:49.99},{name:"HEXBOX MUSIC",cadence:"monthly",day:10,amount:9.99},{name:"HEXBOX MUSIX",cadence:"monthly",day:10,amount:9.99}],o=[5,12,19,26],i=[120,150,90,110,140,130];function l(c){let u=String(c.getMonth()+1).padStart(2,"0"),g=String(c.getDate()).padStart(2,"0");return`${u}/${g}/${c.getFullYear()}`}for(let c=0;c<t;c++){let u=new Date(r);u.setMonth(u.getMonth()+c);for(let d of s)if(d.cadence==="monthly"){let p=new Date(u.getFullYear(),u.getMonth(),d.day),b="amounts"in d?d.amounts:[d.amount],h=b[Math.min(c,b.length-1)];a(p)&&e.push(`${l(p)},"${d.name}",${h.toFixed(2)}`)}else if(d.cadence==="yearly"&&c%12===d.month){let p=new Date(u.getFullYear(),u.getMonth(),d.day);a(p)&&e.push(`${l(p)},"${d.name}",${d.amount.toFixed(2)}`)}let g=new Date(u.getFullYear(),u.getMonth(),1);a(g)&&e.push(`${l(g)},RENT PAYMENT,-1500.00`);for(let d=0;d<o.length;d++){let p=new Date(u.getFullYear(),u.getMonth(),o[d]),b=i[(c*o.length+d)%i.length];a(p)&&e.push(`${l(p)},"GROCERY MARKET CHAIN",-${b}.00`)}}return e.join(`
`)}function Rt(t,n){let e=n?.delimiter||",",r=Nt(t,e);if(r.length===0)return[];let a=n?.headers||r[0];return(n?.headers?r:r.slice(1)).map(o=>{let i={};for(let l=0;l<a.length;l++)i[a[l]]=o[l]||"";return i})}function Nt(t,n){let e=[],r=[],a="",s=!1,o=0;for(;o<t.length;){let i=t[o];if(i==='"')if(s&&t[o+1]==='"'){a+='"',o+=2;continue}else{s=!s,o++;continue}if(i===n&&!s){r.push(a),a="",o++;continue}if((i===`
`||i==="\r")&&!s){(a||r.length>0)&&(r.push(a),r.some(l=>l)&&e.push(r),r=[],a=""),i==="\r"&&t[o+1]===`
`?o+=2:o++;continue}a+=i,o++}return(a||r.length>0)&&(r.push(a),r.some(i=>i)&&e.push(r)),e}function Lt(t,n=","){if(t.length===0)return"";let e=Object.keys(t[0]),r=[];r.push(e.map(a=>ut(a,n)).join(n));for(let a of t){let s=e.map(o=>ut(a[o]||"",n));r.push(s.join(n))}return r.join(`
`)}function ut(t,n){return t.includes(n)||t.includes('"')||t.includes(`
`)||t.includes("\r")?`"${t.replace(/"/g,'""')}"`:t}function Ot(t){let n=[",",";","	","|"],e=t.split(/\r?\n/)[0]||"",r=",",a=0;for(let s of n){let o=e.split(s).length;o>a&&(a=o,r=s)}return r}function Yt(t,n){return t.map(n)}function Ht(t,n){if(!t)return null;if(t=t.trim(),/^\d{4}-\d{2}-\d{2}$/.test(t)){let[a,s,o]=t.split("-").map(Number);return D(a,s,o)?t:null}let e=[];if(t.includes("-")?e=t.split("-"):t.includes("/")?e=t.split("/"):t.includes(".")&&(e=t.split(".")),e.length!==3)return null;let r=e.map(Number).filter(a=>!isNaN(a));if(r.length!==3)return null;if(e[0].length===4){let a=r[0],s=r[1],o=r[2];if(s>=1&&s<=12&&D(a,s,o))return A(a,s,o);if(o>=1&&o<=12&&D(a,o,s))return A(a,o,s)}else if(e[2].length===4){let a=r[2],s=r[0],o=r[1];if(n==="mdy"){if(s>=1&&s<=12&&D(a,s,o))return A(a,s,o)}else if(n==="dmy"){if(o>=1&&o<=12&&D(a,o,s))return A(a,o,s)}else{if(s>12&&o>=1&&o<=12&&D(a,o,s))return A(a,o,s);if(o>12&&s>=1&&s<=12&&D(a,s,o))return A(a,s,o);if(s>=1&&s<=12&&D(a,s,o))return A(a,s,o)}}return null}function D(t,n,e){if(n<1||n>12||e<1)return!1;let r=[31,28,31,30,31,30,31,31,30,31,30,31],a=t%4===0&&t%100!==0||t%400===0,s=n===2&&a?29:r[n-1];return e<=s}function A(t,n,e){return`${t}-${String(n).padStart(2,"0")}-${String(e).padStart(2,"0")}`}function Ft(t){for(let n of t){let e=n.split(/[-/.]/).map(Number);if(e.length===3){let r=e[0],a=e[1];if(r>12)return"dmy";if(a>12)return"mdy"}}return"unknown"}function ft(t){let n=t.split(/\r?\n/),e=[],r="";for(let a of n)a.match(/^[ \t]/)&&r?r+=a.slice(1):(r&&e.push(r),r=a);return r&&e.push(r),e}function Ut(t){let n=ft(t),e=[],r=null,a=!1;for(let s of n){let[o,...i]=s.split(":"),l=i.join(":"),c=o.split(";")[0];if(c==="BEGIN"&&l==="VEVENT")a=!0,r={};else if(c==="END"&&l==="VEVENT")r&&r.status!=="CANCELLED"&&e.push(r),r=null,a=!1;else if(a&&r)if(c==="SUMMARY")r.summary=l;else if(c==="DTSTART"){let u=/^\d{8}$/.test(l);r.dtstart=P(l),r.allDay=u}else if(c==="DTEND")r.dtend=P(l);else if(c==="DURATION"){let u=l.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);if(u){let g=parseInt(u[1]||"0")*60,d=parseInt(u[2]||"0"),p=parseInt(u[3]||"0")/60;r.duration=g+d+p}}else if(c==="RRULE")r.rrule=l;else if(c==="EXDATE"){r.exdate||(r.exdate=[]);let u=l.split(",").map(P);r.exdate.push(...u)}else c==="STATUS"&&(r.status=l.toUpperCase())}return e}function P(t){if(t.length===8)return`${t.slice(0,4)}-${t.slice(4,6)}-${t.slice(6,8)}`;if(t.includes("T")){let[n,e]=t.split("T"),r=e.replace("Z","").slice(0,6);return`${n.slice(0,4)}-${n.slice(4,6)}-${n.slice(6,8)} ${r.slice(0,2)}:${r.slice(2,4)}`}return t}function Vt(t,n,e){if(!t.rrule)return t.dtstart>=n&&t.dtstart<=e?[t.dtstart]:[];let r=zt(t.rrule);if(!r)return[t.dtstart].filter(f=>f>=n&&f<=e);let a=[],s=r.freq||"DAILY",o=r.count,i=r.until,l=r.interval||1,c=r.byday||[],u=r.bymonthday||[],g=s==="WEEKLY"&&c.length>1;if(s==="MONTHLY"&&c.length>0&&c.some(f=>/^[+-]?\d+/.test(f))){let[f,y]=t.dtstart.split("-").map(Number);for(let v=0;v<(o??2e3);v++){for(let k of c){let E=Bt(f,y,k);if(E){if(E>(i??e)||E>e)break;E>=t.dtstart&&E>=n&&a.push(E)}}if(y+=l,y>12&&(f+=Math.floor((y-1)/12),y=(y-1)%12+1),`${f}-${String(y).padStart(2,"0")}-01`>e)break}return a.filter(v=>!t.exdate?.includes(v)).sort()}let p=t.dtstart,b=0,h=o??2e3;for(;b<h&&!(p>(i??e)||p>e);){let f=c.length===0||jt(p,c),y=u.length===0||u.includes(parseInt(p.slice(8,10),10)),v=(()=>{if(s!=="WEEKLY"||l===1)return!0;let k=mt(t.dtstart),E=mt(p);return Math.floor((E-k)/7)%l===0})();f&&y&&v&&(b++,p>=n&&a.push(p)),p=g?pt(p,"DAILY",1):pt(p,s,l)}return a.filter(f=>!t.exdate?.includes(f)).sort()}function mt(t){let[n,e,r]=t.split("-").map(Number);return Math.floor(new Date(n,e-1,r).getTime()/864e5)}function zt(t){let n={};for(let e of t.split(";")){let[r,a]=e.split("=");r&&a&&(n[r.toUpperCase()]=a)}return{freq:n.FREQ,interval:n.INTERVAL?parseInt(n.INTERVAL):void 0,count:n.COUNT?parseInt(n.COUNT):void 0,until:n.UNTIL?P(n.UNTIL):void 0,byday:n.BYDAY?n.BYDAY.split(","):[],bymonthday:n.BYMONTHDAY?n.BYMONTHDAY.split(",").map(Number):[]}}function Bt(t,n,e){let r=["MO","TU","WE","TH","FR","SA","SU"],a=e.match(/^([+-]?\d+)([A-Z]{2})$/i);if(!a)return null;let s=parseInt(a[1],10),o=a[2].toUpperCase(),i=r.indexOf(o);if(i===-1)return null;if(s>0){let l=new Date(t,n-1,1),g=1+((i===6?0:i+1)-l.getDay()+7)%7+(s-1)*7,d=new Date(t,n,0).getDate();return g>d?null:`${t}-${String(n).padStart(2,"0")}-${String(g).padStart(2,"0")}`}else{let l=new Date(t,n,0).getDate(),c=new Date(t,n-1,l),u=i===6?0:i+1,g=(c.getDay()-u+7)%7,d=l-g+(s+1)*7;return d<1?null:`${t}-${String(n).padStart(2,"0")}-${String(d).padStart(2,"0")}`}}function jt(t,n){let e=["MO","TU","WE","TH","FR","SA","SU"],a=(new Date(t+"T00:00:00").getDay()+6)%7;return n.some(s=>s.replace(/^[+-]?\d+/,"").toUpperCase()===e[a])}function pt(t,n,e){let[r,a,s]=t.split("-").map(Number);if(n==="DAILY"){let o=new Date(r,a-1,s+e);return`${o.getFullYear()}-${String(o.getMonth()+1).padStart(2,"0")}-${String(o.getDate()).padStart(2,"0")}`}if(n==="WEEKLY"){let o=new Date(r,a-1,s+7*e);return`${o.getFullYear()}-${String(o.getMonth()+1).padStart(2,"0")}-${String(o.getDate()).padStart(2,"0")}`}if(n==="MONTHLY"){let o=a+e,i=r+Math.floor((o-1)/12),l=(o-1)%12+1,c=new Date(i,l,0).getDate(),u=Math.min(s,c);return`${i}-${String(l).padStart(2,"0")}-${String(u).padStart(2,"0")}`}return n==="YEARLY"?`${r+e}-${String(a).padStart(2,"0")}-${String(s).padStart(2,"0")}`:t}function Pt(t){return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//Reminder//EN","BEGIN:VEVENT",`SUMMARY:${t.summary}`,`DTSTART:${gt(t.date)}`,`DTEND:${gt(Wt(t.date))}`,"BEGIN:VALARM","ACTION:DISPLAY",`TRIGGER:-PT${t.alarmOffset||0}M`,"DESCRIPTION:Reminder","END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function gt(t){if(!t)return"";let[n,e,r]=t.split("-");return`${n}${e}${r}`}function Wt(t){let[n,e,r]=t.split("-").map(Number),a=new Date(n,e-1,r+1);return`${a.getFullYear()}-${String(a.getMonth()+1).padStart(2,"0")}-${String(a.getDate()).padStart(2,"0")}`}var Gt=`
  :where(:root) {
    --rv-bg:      #0d1117;
    --rv-bg2:     #161b22;
    --rv-fg:      #e8dfd0;
    --rv-accent:  #4a7c59;
    --rv-on-accent: #ffffff;
    --rv-amber:   #c8923a;
    --rv-muted:   #6e7681;
    --rv-danger:  #c0392b;
    --rv-border:  #30363d;
    --rv-radius:  6px;
    --rv-shadow:  0 4px 24px rgba(0,0,0,0.6);
  }`;function qt(){if(typeof document>"u"||!("adoptedStyleSheets"in document)||typeof CSSStyleSheet>"u"||!("replaceSync"in CSSStyleSheet.prototype))return;let t=new CSSStyleSheet;t.replaceSync(Gt),document.adoptedStyleSheets=[t,...document.adoptedStyleSheets]}var bt=`
  :host {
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
`;function Xt(t){if(typeof CSSStyleSheet<"u"&&"replaceSync"in CSSStyleSheet.prototype){let n=new CSSStyleSheet;return n.replaceSync(bt+t),n}return null}function _t(t){let n=document.createElement("style");return n.textContent=bt+t,n}function C(t,n){let e=Xt(n);e?t.adoptedStyleSheets=[e]:t.prepend(_t(n))}function ht(t,n){let e=new Date(t.slice(0,10)+"T00:00:00");return isNaN(e.getTime())?"unknown":new Intl.DateTimeFormat("en-US",{year:"numeric",month:n,day:"numeric"}).format(e)}var Kt={weekly:"weekly",biweekly:"every two weeks",fourweekly:"every four weeks",monthly:"monthly",quarterly:"quarterly",yearly:"yearly"},w,R,Q,Z=class extends HTMLElement{constructor(){super();$(this,R);$(this,w,void 0);this.attachShadow({mode:"open"})}connectedCallback(){let e=this.shadowRoot;C(e,`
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
        background: color-mix(in srgb, var(--rv-accent) 15%, transparent);
        border-color: var(--rv-amber);
      }
      :host(:focus-visible) { outline: 3px solid var(--rv-amber); outline-offset: 2px; }
      .icon { font-size: 2.5rem; display: block; margin-bottom: 0.5rem; }
      p { margin: 0; color: var(--rv-fg); font-size: 0.95rem; }
      .hint { color: var(--rv-muted); font-size: 0.8rem; margin-top: 0.25rem; }
    `);let r=(this.getAttribute("accept")??"").toLowerCase(),a=r==="csv"?"CSV file":r==="ics"?"ICS calendar file":"CSV or ICS";e.innerHTML+=`
      <span class="icon" aria-hidden="true">\u26B0\uFE0F</span>
      <p><slot>Drop a file here, or press Enter to browse</slot></p>
      <p class="hint">${a} \u2014 nothing leaves your device</p>
    `,U(this,w,document.createElement("input")),x(this,w).type="file",x(this,w).accept=r==="csv"?".csv,text/csv":r==="ics"?".ics,text/calendar":".csv,.ics,text/csv,text/calendar",x(this,w).setAttribute("aria-hidden","true"),x(this,w).tabIndex=-1,Object.assign(x(this,w).style,{position:"absolute",opacity:"0",pointerEvents:"none"}),this.append(x(this,w)),this.setAttribute("role","button"),this.setAttribute("tabindex","0"),this.addEventListener("dragover",s=>{s.preventDefault(),this.toggleAttribute("drag",!0)}),this.addEventListener("dragleave",()=>this.toggleAttribute("drag",!1)),this.addEventListener("drop",s=>{s.preventDefault(),this.toggleAttribute("drag",!1),S(this,R,Q).call(this,s.dataTransfer?.files)}),this.addEventListener("click",()=>x(this,w).click()),this.addEventListener("keydown",s=>{(s.key==="Enter"||s.key===" ")&&(s.preventDefault(),x(this,w).click())}),x(this,w).addEventListener("change",()=>S(this,R,Q).call(this,x(this,w).files??void 0))}};w=new WeakMap,R=new WeakSet,Q=function(e){if(e)for(let r of e){let a=new FileReader;a.onload=()=>{this.dispatchEvent(new CustomEvent("rv-file",{bubbles:!0,composed:!0,detail:{name:r.name,text:a.result}}))},a.readAsText(r)}};var J=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"})}connectedCallback(){C(this.shadowRoot,`
      :host { display: block; }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 1.25rem;
      }
    `),this.shadowRoot.innerHTML+='<div class="grid" role="list"><slot></slot></div>'}},N,tt,W=class extends HTMLElement{constructor(){super();$(this,N);this.attachShadow({mode:"open"})}set data(e){this.setAttribute("name",e.label),this.setAttribute("cadence",e.cadence),this.setAttribute("toll",String(e.amount))}connectedCallback(){S(this,N,tt).call(this)}attributeChangedCallback(){this.isConnected&&S(this,N,tt).call(this)}};N=new WeakSet,tt=function(){let e=this.shadowRoot,r=this.getAttribute("name")??"Unknown",a=this.getAttribute("cadence")??"?",s=this.getAttribute("next")??"",o=parseFloat(this.getAttribute("toll")??"0"),i=this.getAttribute("toll-unit")??"$",l=this.getAttribute("toll-label")??"Annual toll",c=this.getAttribute("next-label")??"Next rising",u=this.getAttribute("lay-label")??"Lay to rest",g=this.getAttribute("keep-label")??"Still alive \u2014 keep",d=Kt[a]??a,p=parseFloat(this.getAttribute("stability")??"1"),b=this.getAttribute("explain")??"",h=this.id||r,f=p>=.8,y=f?"stable":"irregular",v=f?"var(--rv-accent)":"var(--rv-amber)",k=i==="$"?`$${o.toFixed(2)}/yr`:`${o} ${i}`,E=s?ht(s,"short"):"unknown";C(e,`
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
      article { display: flex; flex-direction: column; height: 100%; }
      .findings { display: flex; flex-wrap: wrap; gap: 0 0.35rem; }
      ::slotted([slot="finding"]) { margin-top: 0.5rem; }
      @media (prefers-reduced-motion: no-preference) {
        :host { animation: grave-rise 0.4s ease both; }
      }
      @keyframes grave-rise {
        from { opacity: 0; transform: translateY(8px); }
        to   { opacity: 1; transform: translateY(0); }
      }
      .stone {
        background: linear-gradient(160deg,
          color-mix(in srgb, var(--rv-bg2) 88%, var(--rv-fg)) 0%, var(--rv-bg2) 100%);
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
      .body { padding: 1rem; flex: 1; }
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
        background: color-mix(in srgb, ${v} 20%, transparent);
        color: ${v};
        border: 1px solid ${v};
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
        background: color-mix(in srgb, var(--rv-bg) 55%, transparent);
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
      button:hover { background: color-mix(in srgb, var(--rv-fg) 8%, transparent); }
      button:focus-visible { outline: 3px solid var(--rv-amber); outline-offset: 2px; }
      .btn-lay {
        border-color: var(--rv-danger);
        color: var(--rv-danger);
      }
      .btn-lay:hover { background: color-mix(in srgb, var(--rv-danger) 15%, transparent); }
      .btn-keep {
        border-color: var(--rv-accent);
        color: var(--rv-accent);
      }
      .btn-keep:hover { background: color-mix(in srgb, var(--rv-accent) 15%, transparent); }
    `),e.innerHTML=`
      <article role="listitem" aria-label="${m(r)} \u2014 ${m(d)}">
        <div class="stone">
          <h3 class="name">${m(r)}</h3>
          <p class="cadence">${m(d)}</p>
        </div>
        <div class="body">
          <dl>
            <div class="row">
              <dt>${m(c)}</dt>
              <dd>${m(E)}</dd>
            </div>
            <div class="row">
              <dt>${m(l)}</dt>
              <dd class="toll-value">${m(k)}</dd>
            </div>
            <div class="row">
              <dt>Stability</dt>
              <dd><span class="stability-badge">${m(y)}</span></dd>
            </div>
          </dl>
          ${b?`<p class="explain">${m(b)}</p>`:""}
          <div class="findings"><slot name="finding"></slot></div>
        </div>
        <div class="actions">
          ${u?`<button class="btn-lay" data-key="${m(h)}">${m(u)}</button>`:""}
          ${g?`<button class="btn-keep" data-key="${m(h)}">${m(g)}</button>`:""}
        </div>
      </article>
    `,e.querySelector(".btn-lay")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-lay-to-rest",{bubbles:!0,composed:!0,detail:{key:h}}))}),e.querySelector(".btn-keep")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:h}}))})},W.observedAttributes=["name","cadence","next","toll","toll-unit","toll-label","next-label","lay-label","keep-label","stability","explain"];var L,et,G=class extends HTMLElement{constructor(){super();$(this,L);this.attachShadow({mode:"open"})}connectedCallback(){S(this,L,et).call(this)}attributeChangedCallback(){this.isConnected&&S(this,L,et).call(this)}};L=new WeakSet,et=function(){let e=this.shadowRoot,r=this.getAttribute("label")??"",a=this.getAttribute("date")??"",s="";if(a){let o=new Date(a.slice(0,10)+"T00:00:00").getTime()-Date.now(),i=Math.ceil(o/864e5);s=i>0?`in ${i} day${i===1?"":"s"}`:i===0?"today":"past due"}C(e,`
      :host {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.35rem 0.75rem;
        background: color-mix(in srgb, var(--rv-amber) 15%, transparent);
        border: 1px solid var(--rv-amber);
        border-radius: 999px;
        font-size: 0.85rem;
      }
      .label { color: var(--rv-fg); }
      .count { color: var(--rv-amber); font-weight: 700; }
      .slot-wrap { display: contents; }
    `),e.innerHTML=`
      <span class="label">${m(r)}<slot></slot></span>
      ${s?`<span class="count" aria-label="next occurrence">${m(s)}</span>`:""}
    `},G.observedAttributes=["date","label"];var T,O,rt,nt=class extends HTMLElement{constructor(){super();$(this,O);$(this,T,[]);this.attachShadow({mode:"open"})}set weekData(e){U(this,T,e),this.isConnected&&S(this,O,rt).call(this)}connectedCallback(){S(this,O,rt).call(this)}};T=new WeakMap,O=new WeakSet,rt=function(){let e=this.shadowRoot,r=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],a=new Map;for(let d of x(this,T))a.set(`${d.day}-${d.hour}`,{label:d.label,count:d.count});C(e,`
      :host { display: block; overflow-x: auto; }
      table {
        border-collapse: collapse;
        font-size: 0.75rem;
        min-width: 360px;
        width: 100%;
        table-layout: fixed;
      }
      th.corner { width: 3.4rem; }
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
        height: 1.5rem;
        border: 1px solid color-mix(in srgb, var(--rv-fg) 7%, transparent);
        background: var(--rv-bg2);
        cursor: default;
        position: relative;
      }
      td.cell[data-count="1"] { background: color-mix(in srgb, var(--rv-accent) 45%, transparent); }
      td.cell[data-count="2"] { background: color-mix(in srgb, var(--rv-amber) 75%, transparent); }
      td.cell[data-count="3"],
      td.cell[data-count="4"] { background: color-mix(in srgb, var(--rv-danger) 75%, transparent); }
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
    `);let s=x(this,T).map(d=>d.hour),o=Math.max(0,Math.min(8,...s)),i=Math.min(23,Math.max(18,...s)),l='<tr><th scope="col" class="hour-label corner"></th>';for(let d of r)l+=`<th scope="col">${d}</th>`;l+="</tr>";let c="";for(let d=o;d<=i;d++){let p=`${String(d).padStart(2,"0")}:00`;c+=`<tr><th scope="row" class="hour-label">${p}</th>`;for(let b=0;b<7;b++){let h=a.get(`${b}-${d}`),f=h?Math.min(h.count,4):0,y=f>=2?'data-rattle="1"':"",v=h?`title="${m(h.label)}"`:"";c+=`<td class="cell" data-count="${f}" ${y} ${v} ${h?'tabindex="0"':'tabindex="-1"'} role="gridcell" aria-label="${m(h?.label??"")}"></td>`}c+="</tr>"}let u=[...a.entries()].sort(([d],[p])=>d.localeCompare(p)),g="";u.length>0&&(g=`
        <table class="text-table" aria-label="Meeting schedule text table">
          <caption>Schedule</caption>
          <thead><tr><th>Day</th><th>Hour</th><th>Meeting</th><th>Count</th></tr></thead>
          <tbody>${u.map(([p,b])=>{let[h,f]=p.split("-").map(Number);return`<tr><td>${r[h]}</td><td>${String(f).padStart(2,"0")}:00</td><td>${m(b.label)}</td><td>${b.count}</td></tr>`}).join("")}</tbody>
        </table>`),e.innerHTML=`
      <table role="grid" aria-label="Weekly meeting heatmap">
        <thead>${l}</thead>
        <tbody>${c}</tbody>
      </table>
      ${g}
    `};var Y,H,st,at=class extends HTMLElement{constructor(){super();$(this,H);$(this,Y,[]);this.attachShadow({mode:"open"})}set chartData(e){U(this,Y,e),this.isConnected&&S(this,H,st).call(this)}connectedCallback(){S(this,H,st).call(this)}};Y=new WeakMap,H=new WeakSet,st=function(){let e=this.shadowRoot,r=x(this,Y).slice(0,8),a=Math.max(...r.map(i=>i.value),1);C(e,`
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
          <div class="bar" role="img" aria-label="${m(i.label)}: ${i.value}"
               data-pct="${l.toFixed(2)}"></div>
          <span class="week-label">${m(i.week)}</span>
        </div>`}).join(""),o=r.map(i=>`<tr><td>${m(i.week)}</td><td>${m(i.label)}</td><td>${i.value}</td></tr>`).join("");e.innerHTML=`
      <div class="chart" role="img" aria-label="8-week load chart">${s}</div>
      <table class="text-table" aria-label="Load chart data">
        <caption>Weekly load</caption>
        <thead><tr><th>Week</th><th>Label</th><th>Value</th></tr></thead>
        <tbody>${o}</tbody>
      </table>
    `,e.querySelectorAll(".bar").forEach(i=>{i.style.height=`${i.dataset.pct??0}%`})};var F,ot,q=class extends HTMLElement{constructor(){super();$(this,F);this.attachShadow({mode:"open"})}connectedCallback(){S(this,F,ot).call(this)}attributeChangedCallback(){this.isConnected&&S(this,F,ot).call(this)}};F=new WeakSet,ot=function(){let e=this.shadowRoot,r=this.getAttribute("name")??"this subscription",a=this.getAttribute("next-date")??"",s=this.getAttribute("typical-amount")??"",o=this.getAttribute("series-key")??r,i=this.getAttribute("heading")??"Lay to rest",l=this.getAttribute("next-label")??"Next charge",c=this.getAttribute("amount-unit")??"$",u=this.getAttribute("legend")??"Cancellation checklist",g=this.getAttribute("steps"),d=this.getAttribute("confirm-label")??"Mark laid to rest",p=this.getAttribute("keep-label")??"Still alive \u2014 keep it",b=g?g.split("|").map(k=>m(k.trim())):["Find your account in the app or website","Navigate to subscriptions or billing",`Select <em>${m(r)}</em> and request cancellation`,"Save the confirmation email or screenshot","Check next statement to confirm no charge"],h=this.getAttribute("remind-date")||a,f=this.getAttribute("remind-summary")??`Check: ${r} cancelled?`,y=s?c==="$"?` \xB7 $${m(s)}`:` \xB7 ${m(s)} ${m(c)}`:"",v=a?ht(a,"long"):"unknown";C(e,`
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
      .btn-ics      { background: var(--rv-accent);  color: var(--rv-on-accent); }
      .btn-keep     { background: transparent; border: 1px solid var(--rv-accent); color: var(--rv-accent); }
    `),e.innerHTML=`
      <h3>${m(i)}: ${m(r)}</h3>
      <p class="sub">${m(l)}: ${m(v)}${y}</p>
      <fieldset>
        <legend>${m(u)}</legend>
        <ol>
          ${b.map(k=>`<li><label><input type="checkbox"><span>${k}</span></label></li>`).join("")}
        </ol>
      </fieldset>
      <div class="actions">
        <button class="btn-ics" id="ics-btn">Download reminder .ics</button>
        ${d?`<button class="btn-confirm" id="confirm-btn">${m(d)}</button>`:""}
        ${p?`<button class="btn-keep" id="keep-btn">${m(p)}</button>`:""}
      </div>
    `,e.getElementById("confirm-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-confirmed-lay",{bubbles:!0,composed:!0,detail:{key:o}}))}),e.getElementById("keep-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:o}}))}),e.getElementById("ics-btn")?.addEventListener("click",()=>{let k=Zt(f,h||new Date().toISOString().slice(0,10));this.dispatchEvent(new CustomEvent("rv-ics-download",{bubbles:!0,composed:!0,detail:{key:o,icsText:k}}));let E=new Blob([k],{type:"text/calendar"}),X=URL.createObjectURL(E),_=document.createElement("a");_.href=X,_.download=`${o.replace(/\s+/g,"-")}-reminder.ics`,_.click(),URL.revokeObjectURL(X)})},q.observedAttributes=["name","next-date","typical-amount","series-key","heading","next-label","amount-unit","legend","steps","confirm-label","keep-label","remind-date","remind-summary"];function m(t){return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Zt(t,n){let e=new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z",r=n.replace(/-/g,""),a=t.replace(/([\\,;])/g,"\\$1");return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//EN","BEGIN:VEVENT",`UID:revenant-${e}@revenant`,`DTSTAMP:${e}`,`DTSTART;VALUE=DATE:${r}`,`SUMMARY:${a}`,"BEGIN:VALARM","TRIGGER:-P1D","ACTION:DISPLAY",`DESCRIPTION:${a}`,"END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function it(){customElements.get("rv-grave")||qt(),customElements.get("rv-dropzone")||customElements.define("rv-dropzone",Z),customElements.get("rv-crypt")||customElements.define("rv-crypt",J),customElements.get("rv-grave")||customElements.define("rv-grave",W),customElements.get("rv-rising")||customElements.define("rv-rising",G),customElements.get("rv-haunted-week")||customElements.define("rv-haunted-week",nt),customElements.get("rv-load-chart")||customElements.define("rv-load-chart",at),customElements.get("rv-lay-to-rest")||customElements.define("rv-lay-to-rest",q)}it();export{z as addDays,B as addMonthsClamped,Ft as dateOrderHint,it as defineRevenantElements,Dt as detectAll,dt as detectSeries,j as diffDays,Vt as expandEvent,lt as fromDays,It as genSampleCsv,xt as groupBy,Ct as levenshtein,Yt as mapRows,Mt as parseAmount,Rt as parseCsv,Ht as parseDate,Ut as parseIcs,Lt as serializeCsv,At as seriesFromRrule,Ot as sniffDelimiter,I as toDays,ft as unfold,Tt as weekGrid,vt as weekday,Pt as writeReminderIcs};
