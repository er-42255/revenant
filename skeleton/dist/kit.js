var B=(t,e,n)=>{if(!e.has(t))throw TypeError("Cannot "+n)};var f=(t,e,n)=>(B(t,e,"read from private field"),n?n.call(t):e.get(t)),v=(t,e,n)=>{if(e.has(t))throw TypeError("Cannot add the same private member more than once");e instanceof WeakSet?e.add(t):e.set(t,n)},L=(t,e,n,r)=>(B(t,e,"write to private field"),r?r.call(t,n):e.set(t,n),n);var h=(t,e,n)=>(B(t,e,"access private method"),n);var lt=[31,28,31,30,31,30,31,31,30,31,30,31];function D(t){return t%4===0&&t%100!==0||t%400===0}function O(t,e){return e===1&&D(t)?29:lt[e]}function S(t){let[e,n,r]=t.split("-").map(Number),a=0;if(e>=1970)for(let s=1970;s<e;s++)a+=D(s)?366:365;else for(let s=e;s<1970;s++)a-=D(s)?366:365;for(let s=0;s<n-1;s++)a+=O(e,s);return a+=r,a}function et(t){let e=1970,n=t;if(n>=0)for(;n>0;){let s=D(e)?366:365;if(n>=s)n-=s,e++;else break}else for(;n<0;){e--;let s=D(e)?366:365;n+=s}let r=0;for(;r<12&&n>O(e,r);)n-=O(e,r),r++;let a=n;return`${e}-${String(r+1).padStart(2,"0")}-${String(a).padStart(2,"0")}`}function Y(t,e){return et(S(t)+e)}function V(t,e){let[n,r,a]=t.split("-").map(Number),s=r+e,o=n;for(;s>12;)s-=12,o++;for(;s<1;)s+=12,o--;let i=O(o,s-1),l=Math.min(a,i);return`${o}-${String(s).padStart(2,"0")}-${String(l).padStart(2,"0")}`}function F(t,e){return S(e)-S(t)}function ct(t){let r=(S(t)+3)%7;return r<0?r+7:r}function dt(t,e){let n={};for(let r of t)e?.has(r.key)||(n[r.key]||(n[r.key]=[]),n[r.key].push(r));return n}var ut=[{name:"weekly",periodDays:7,tolerance:1},{name:"biweekly",periodDays:14,tolerance:1},{name:"fourweekly",periodDays:28,tolerance:2},{name:"monthly",periodDays:30,tolerance:3,monthStep:1},{name:"quarterly",periodDays:91,tolerance:4,monthStep:3},{name:"yearly",periodDays:365,tolerance:5,monthStep:12}];function mt(t,e){if(t.length<2)return 0;if(e.monthStep){let n=1;for(let r=1;r<t.length;r++){let a=V(t[0],e.monthStep*r);Math.abs(F(a,t[r]))<=e.tolerance&&n++}return n/t.length}else{let n=[];for(let a=1;a<t.length;a++)n.push(F(t[a-1],t[a]));let r=0;for(let a of n)Math.abs(a-e.periodDays)<=e.tolerance&&r++;return r/n.length}}function pt(t,e){if(t.length===0)return"";let n=t[t.length-1];return e.monthStep?V(t[0],e.monthStep*t.length):Y(n,e.periodDays)}function gt(t){if(t.length===0)return 0;if(t.every(a=>a===t[0]))return 1;let e=t.reduce((a,s)=>a+s,0)/t.length,n=t.reduce((a,s)=>a+(s-e)**2,0)/t.length,r=Math.sqrt(n);return r===0?1:e===0?0:Math.max(0,1-r/e)}function nt(t){return[...t].sort()}function rt(t){if(t.length<2)return null;let e=nt(t.map(d=>d.date)),n=t.sort((d,c)=>d.date.localeCompare(c.date)).map(d=>d.amount),r=null;for(let d of ut){let c=mt(e,d);c>=.75&&(!r||c>r.regularity)&&(r={cfg:d,regularity:c})}if(!r)return null;let a=r.cfg,s=Math.min(...n),o=Math.max(...n),i=(s+o)/2,l=a.name==="weekly"?52:a.name==="biweekly"?26:a.name==="fourweekly"?13:a.name==="monthly"?12:a.name==="quarterly"?4:1;return{key:t[0].key,label:t[0].label,cadence:a.name,dates:e,amounts:n,regularity:r.regularity,nextDate:pt(e,a),typicalAmount:i,firstAmount:n[0],lastAmount:n[n.length-1],periodsPerYear:l,annualToll:i*l,stability:gt(n),explain:`rose ${e.length} times, every ${a.name} (\xB1${a.tolerance} days), ${Math.round(r.regularity*100)}% regular`}}function bt(t,e){let n=[],r=[],a=[];for(let[s,o]of Object.entries(t)){if(o.length<2){a.push(s);continue}let i=rt(o);i?n.push(i):r.push(s)}return{series:n,skipped:r,singles:a}}function ft(t,e){if(e.length<2)return null;let n=nt(e);return{key:t.summary,label:t.summary,cadence:"weekly",dates:n,amounts:Array(n.length).fill(1),regularity:1,nextDate:Y(n[n.length-1],7),typicalAmount:1,firstAmount:1,lastAmount:1,periodsPerYear:52,annualToll:52,stability:1,explain:"from RRULE"}}function ht(t,e){let n=t.length,r=e.length,a=Array(n+1).fill(null).map(()=>Array(r+1).fill(0));for(let s=0;s<=n;s++)a[s][0]=s;for(let s=0;s<=r;s++)a[0][s]=s;for(let s=1;s<=n;s++)for(let o=1;o<=r;o++)t[s-1]===e[o-1]?a[s][o]=a[s-1][o-1]:a[s][o]=1+Math.min(a[s-1][o],a[s][o-1],a[s-1][o-1]);return a[n][r]}function yt(t,e,n){let r=[];for(let a=0;a<n;a++){let s=[];for(let o=0;o<7;o++){let i=[];for(let l=0;l<24;l++)i.push({count:0,keys:[]});s.push(i)}r.push(s)}return r}function vt(t){if(!t||typeof t!="string")return 0;let e=t.trim(),n=!1;e.startsWith("(")&&e.endsWith(")")?(n=!0,e=e.slice(1,-1)):e.startsWith("-")?(n=!0,e=e.slice(1)):e.startsWith("+")&&(e=e.slice(1)),e=e.replace(/[\s$€£¥₹₽₩₪₦₱₨₡₵₴₸₹₺₼₾฿₿₱฿¢¤]/g,"");let r=e.match(/[\d.,]/g);if(!r)return n?-0:0;let a=r.join(""),s=a.lastIndexOf(","),o=a.lastIndexOf("."),i=Math.max(s,o),l=a;if(i>-1){let c=a.length-i-1,m=i;if(c===2||c===3){let u=a[i],g=u===","?".":",";l=a.replace(new RegExp("\\"+g,"g"),""),l=l.replace(u,".")}else l=a.replace(/[,.]/g,"")}let d=parseFloat(l);return n?-d:d}function xt(t=14){if(t<1||t>60)throw new Error("months must be between 1 and 60");let e=["Date,Description,Amount"],n=new Date(2026,0,1),r=[{name:"MOONLIT STREAMING",cadence:"monthly",day:15,amounts:[12.99,13.49,13.99,14.49,14.99,15.49,15.99,16.49,16.99,17.49,17.99,17.99,17.99,17.99]},{name:"CRYPTCLOUD STORAGE",cadence:"monthly",day:5,amount:8.99},{name:"BATWING FITNESS",cadence:"monthly",day:1,amounts:[1,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99]},{name:"GHOUL GAZETTE",cadence:"yearly",month:0,day:20,amount:49.99},{name:"HEXBOX MUSIC",cadence:"monthly",day:10,amount:9.99},{name:"HEXBOX MUSIX",cadence:"monthly",day:10,amount:9.99}],a=[5,12,19,26],s=[120,150,90,110,140,130];function o(i){let l=String(i.getMonth()+1).padStart(2,"0"),d=String(i.getDate()).padStart(2,"0");return`${l}/${d}/${i.getFullYear()}`}for(let i=0;i<t;i++){let l=new Date(n);l.setMonth(l.getMonth()+i);for(let c of r)if(c.cadence==="monthly"){let m=new Date(l.getFullYear(),l.getMonth(),c.day),u="amounts"in c?c.amounts:[c.amount],g=u[Math.min(i,u.length-1)];e.push(`${o(m)},"${c.name}",${g.toFixed(2)}`)}else if(c.cadence==="yearly"&&l.getMonth()===c.month){let m=new Date(l.getFullYear(),l.getMonth(),c.day);e.push(`${o(m)},"${c.name}",${c.amount.toFixed(2)}`)}let d=new Date(l.getFullYear(),l.getMonth(),1);e.push(`${o(d)},RENT PAYMENT,-1500.00`);for(let c=0;c<a.length;c++){let m=new Date(l.getFullYear(),l.getMonth(),a[c]),u=s[(i*a.length+c)%s.length];e.push(`${o(m)},"GROCERY MARKET CHAIN",-${u}.00`)}}return e.join(`
`)}function wt(t,e){let n=e?.delimiter||",",r=kt(t,n);if(r.length===0)return[];let a=e?.headers||r[0];return(e?.headers?r:r.slice(1)).map(o=>{let i={};for(let l=0;l<a.length;l++)i[a[l]]=o[l]||"";return i})}function kt(t,e){let n=[],r=[],a="",s=!1,o=0;for(;o<t.length;){let i=t[o];if(i==='"')if(s&&t[o+1]==='"'){a+='"',o+=2;continue}else{s=!s,o++;continue}if(i===e&&!s){r.push(a),a="",o++;continue}if((i===`
`||i==="\r")&&!s){(a||r.length>0)&&(r.push(a),r.some(l=>l)&&n.push(r),r=[],a=""),i==="\r"&&t[o+1]===`
`?o+=2:o++;continue}a+=i,o++}return(a||r.length>0)&&(r.push(a),r.some(i=>i)&&n.push(r)),n}function Et(t,e=","){if(t.length===0)return"";let n=Object.keys(t[0]),r=[];r.push(n.map(a=>at(a,e)).join(e));for(let a of t){let s=n.map(o=>at(a[o]||"",e));r.push(s.join(e))}return r.join(`
`)}function at(t,e){return t.includes(e)||t.includes('"')||t.includes(`
`)||t.includes("\r")?`"${t.replace(/"/g,'""')}"`:t}function Dt(t){let e=[",",";","	","|"],n=t.split(/\r?\n/)[0]||"",r=",",a=0;for(let s of e){let o=n.split(s).length;o>a&&(a=o,r=s)}return r}function St(t,e){return t.map(e)}function $t(t,e){if(!t)return null;if(t=t.trim(),/^\d{4}-\d{2}-\d{2}$/.test(t)){let[a,s,o]=t.split("-").map(Number);return x(a,s,o)?t:null}let n=[];if(t.includes("-")?n=t.split("-"):t.includes("/")?n=t.split("/"):t.includes(".")&&(n=t.split(".")),n.length!==3)return null;let r=n.map(Number).filter(a=>!isNaN(a));if(r.length!==3)return null;if(n[0].length===4){let a=r[0],s=r[1],o=r[2];if(s>=1&&s<=12&&x(a,s,o))return w(a,s,o);if(o>=1&&o<=12&&x(a,o,s))return w(a,o,s)}else if(n[2].length===4){let a=r[2],s=r[0],o=r[1];if(e==="mdy"){if(s>=1&&s<=12&&x(a,s,o))return w(a,s,o)}else if(e==="dmy"){if(o>=1&&o<=12&&x(a,o,s))return w(a,o,s)}else{if(s>12&&o>=1&&o<=12&&x(a,o,s))return w(a,o,s);if(o>12&&s>=1&&s<=12&&x(a,s,o))return w(a,s,o);if(s>=1&&s<=12&&x(a,s,o))return w(a,s,o)}}return null}function x(t,e,n){if(e<1||e>12||n<1)return!1;let r=[31,28,31,30,31,30,31,31,30,31,30,31],a=t%4===0&&t%100!==0||t%400===0,s=e===2&&a?29:r[e-1];return n<=s}function w(t,e,n){return`${t}-${String(e).padStart(2,"0")}-${String(n).padStart(2,"0")}`}function Ct(t){for(let e of t){let n=e.split(/[-/.]/).map(Number);if(n.length===3){let r=n[0],a=n[1];if(r>12)return"dmy";if(a>12)return"mdy"}}return"unknown"}function ot(t){let e=t.split(/\r?\n/),n=[],r="";for(let a of e)a.match(/^[ \t]/)&&r?r+=a.slice(1):(r&&n.push(r),r=a);return r&&n.push(r),n}function At(t){let e=ot(t),n=[],r=null,a=!1;for(let s of e){let[o,...i]=s.split(":"),l=i.join(":"),d=o.split(";")[0];if(d==="BEGIN"&&l==="VEVENT")a=!0,r={};else if(d==="END"&&l==="VEVENT")r&&r.status!=="CANCELLED"&&n.push(r),r=null,a=!1;else if(a&&r)if(d==="SUMMARY")r.summary=l;else if(d==="DTSTART"){let c=/^\d{8}$/.test(l);r.dtstart=U(l),r.allDay=c}else if(d==="DTEND")r.dtend=U(l);else if(d==="DURATION"){let c=l.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);if(c){let m=parseInt(c[1]||"0")*60,u=parseInt(c[2]||"0"),g=parseInt(c[3]||"0")/60;r.duration=m+u+g}}else if(d==="RRULE")r.rrule=l;else if(d==="EXDATE"){r.exdate||(r.exdate=[]);let c=l.split(",").map(U);r.exdate.push(...c)}else d==="STATUS"&&(r.status=l.toUpperCase())}return n}function U(t){if(t.length===8)return`${t.slice(0,4)}-${t.slice(4,6)}-${t.slice(6,8)}`;if(t.includes("T")){let[e,n]=t.split("T"),r=n.replace("Z","").slice(0,6);return`${e.slice(0,4)}-${e.slice(4,6)}-${e.slice(6,8)} ${r.slice(0,2)}:${r.slice(2,4)}`}return t}function Tt(t,e,n){if(!t.rrule)return t.dtstart>=e&&t.dtstart<=n?[t.dtstart]:[];let r=[],a=Mt(t.rrule);if(!a)return[t.dtstart].filter(y=>y>=e&&y<=n);let s=t.dtstart,o=a.freq||"DAILY",i=a.count,l=a.until,d=a.interval||1,c=a.byday||[],m=a.bymonthday||[],u=s,g=0;for(;g<(i||1e3)&&!(u>(l||n)||u>n);){let y=c.length===0||It(u,c),E=m.length===0||m.includes(parseInt(u.slice(8,10)));y&&E&&u>=e&&(r.push(u),g++),y&&E&&g++,u=Rt(u,o,d)}return r.filter(y=>!t.exdate?.includes(y)).sort()}function Mt(t){let e={};for(let n of t.split(";")){let[r,a]=n.split("=");r&&a&&(e[r.toUpperCase()]=a)}return{freq:e.FREQ,interval:e.INTERVAL?parseInt(e.INTERVAL):void 0,count:e.COUNT?parseInt(e.COUNT):void 0,until:e.UNTIL?U(e.UNTIL):void 0,byday:e.BYDAY?e.BYDAY.split(","):[],bymonthday:e.BYMONTHDAY?e.BYMONTHDAY.split(",").map(Number):[]}}function It(t,e){let n=["MO","TU","WE","TH","FR","SA","SU"],a=(new Date(t+"T00:00:00").getDay()+6)%7;return e.some(s=>s.replace(/^[+-]?\d+/,"").toUpperCase()===n[a])}function Rt(t,e,n){let[r,a,s]=t.split("-").map(Number);if(e==="DAILY"){let o=new Date(r,a-1,s+n);return`${o.getFullYear()}-${String(o.getMonth()+1).padStart(2,"0")}-${String(o.getDate()).padStart(2,"0")}`}if(e==="WEEKLY"){let o=new Date(r,a-1,s+7*n);return`${o.getFullYear()}-${String(o.getMonth()+1).padStart(2,"0")}-${String(o.getDate()).padStart(2,"0")}`}if(e==="MONTHLY"){let o=a+n,i=r+Math.floor((o-1)/12),l=(o-1)%12+1,d=new Date(i,l,0).getDate(),c=Math.min(s,d);return`${i}-${String(l).padStart(2,"0")}-${String(c).padStart(2,"0")}`}return e==="YEARLY"?`${r+n}-${String(a).padStart(2,"0")}-${String(s).padStart(2,"0")}`:t}function Nt(t){return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//Reminder//EN","BEGIN:VEVENT",`SUMMARY:${t.summary}`,`DTSTART:${st(t.date)}`,`DTEND:${st(Lt(t.date))}`,"BEGIN:VALARM","ACTION:DISPLAY",`TRIGGER:-PT${t.alarmOffset||0}M`,"DESCRIPTION:Reminder","END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function st(t){if(!t)return"";let[e,n,r]=t.split("-");return`${e}${n}${r}`}function Lt(t){let[e,n,r]=t.split("-").map(Number),a=new Date(e,n-1,r+1);return`${a.getFullYear()}-${String(a.getMonth()+1).padStart(2,"0")}-${String(a.getDate()).padStart(2,"0")}`}var it=`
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
`;function Ot(t){if(typeof CSSStyleSheet<"u"&&"replaceSync"in CSSStyleSheet.prototype){let e=new CSSStyleSheet;return e.replaceSync(it+t),e}return null}function Yt(t){let e=document.createElement("style");return e.textContent=it+t,e}function k(t,e){let n=Ot(e);n?t.adoptedStyleSheets=[n]:t.prepend(Yt(e))}var b,$,G,P=class extends HTMLElement{constructor(){super();v(this,$);v(this,b,void 0);this.attachShadow({mode:"open"})}connectedCallback(){let n=this.shadowRoot;k(n,`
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
    `,L(this,b,document.createElement("input")),f(this,b).type="file",f(this,b).accept=".csv,.ics,text/csv,text/calendar",f(this,b).setAttribute("aria-hidden","true"),f(this,b).tabIndex=-1,Object.assign(f(this,b).style,{position:"absolute",opacity:"0",pointerEvents:"none"}),this.append(f(this,b)),this.setAttribute("role","button"),this.setAttribute("tabindex","0"),this.addEventListener("dragover",r=>{r.preventDefault(),this.toggleAttribute("drag",!0)}),this.addEventListener("dragleave",()=>this.toggleAttribute("drag",!1)),this.addEventListener("drop",r=>{r.preventDefault(),this.toggleAttribute("drag",!1),h(this,$,G).call(this,r.dataTransfer?.files)}),this.addEventListener("click",()=>f(this,b).click()),this.addEventListener("keydown",r=>{(r.key==="Enter"||r.key===" ")&&(r.preventDefault(),f(this,b).click())}),f(this,b).addEventListener("change",()=>h(this,$,G).call(this,f(this,b).files??void 0))}};b=new WeakMap,$=new WeakSet,G=function(n){if(n)for(let r of n){let a=new FileReader;a.onload=()=>{this.dispatchEvent(new CustomEvent("rv-file",{bubbles:!0,composed:!0,detail:{name:r.name,text:a.result}}))},a.readAsText(r)}};var W=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"})}connectedCallback(){k(this.shadowRoot,`
      :host { display: block; }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 1.25rem;
      }
    `),this.shadowRoot.innerHTML+='<div class="grid" role="list"><slot></slot></div>'}},C,q,H=class extends HTMLElement{constructor(){super();v(this,C);this.attachShadow({mode:"open"})}set data(n){this.setAttribute("name",n.label),this.setAttribute("cadence",n.cadence),this.setAttribute("toll",String(n.amount))}connectedCallback(){h(this,C,q).call(this)}attributeChangedCallback(){this.isConnected&&h(this,C,q).call(this)}};C=new WeakSet,q=function(){let n=this.shadowRoot,r=this.getAttribute("name")??"Unknown",a=this.getAttribute("cadence")??"?",s=this.getAttribute("next")??"",o=parseFloat(this.getAttribute("toll")??"0"),i=this.getAttribute("toll-unit")??"$",l=parseFloat(this.getAttribute("stability")??"1"),d=this.getAttribute("explain")??"",c=this.id||r,m=l>=.8,u=m?"stable":"irregular",g=m?"var(--rv-accent)":"var(--rv-amber)",y=i==="$"?`$${o.toFixed(2)}/yr`:`${o} ${i}`,E=s?new Intl.DateTimeFormat("en-US",{year:"numeric",month:"short",day:"numeric"}).format(new Date(s.slice(0,10)+"T00:00:00")):"unknown";k(n,`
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
        background: color-mix(in srgb, ${g} 20%, transparent);
        color: ${g};
        border: 1px solid ${g};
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
      <article role="listitem" aria-label="${p(r)} \u2014 ${a}">
        <div class="stone">
          <h3 class="name">${p(r)}</h3>
          <p class="cadence">${p(a)}</p>
        </div>
        <div class="body">
          <dl>
            <div class="row">
              <dt>Next rising</dt>
              <dd>${p(E)}</dd>
            </div>
            <div class="row">
              <dt>Annual toll</dt>
              <dd class="toll-value">${p(y)}</dd>
            </div>
            <div class="row">
              <dt>Stability</dt>
              <dd><span class="stability-badge">${p(u)}</span></dd>
            </div>
          </dl>
          ${d?`<p class="explain">${p(d)}</p>`:""}
        </div>
        <div class="actions">
          <button class="btn-lay" data-key="${p(c)}">Lay to rest</button>
          <button class="btn-keep" data-key="${p(c)}">Still alive \u2014 keep</button>
        </div>
      </article>
    `,n.querySelector(".btn-lay")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-lay-to-rest",{bubbles:!0,composed:!0,detail:{key:c}}))}),n.querySelector(".btn-keep")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:c}}))})},H.observedAttributes=["name","cadence","next","toll","toll-unit","stability","explain"];var A,X,z=class extends HTMLElement{constructor(){super();v(this,A);this.attachShadow({mode:"open"})}connectedCallback(){h(this,A,X).call(this)}attributeChangedCallback(){this.isConnected&&h(this,A,X).call(this)}};A=new WeakSet,X=function(){let n=this.shadowRoot,r=this.getAttribute("label")??"",a=this.getAttribute("date")??"",s="";if(a){let o=new Date(a.slice(0,10)+"T00:00:00").getTime()-Date.now(),i=Math.ceil(o/864e5);s=i>0?`in ${i} day${i===1?"":"s"}`:i===0?"today":"past due"}k(n,`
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
      <span class="label">${p(r)}<slot></slot></span>
      ${s?`<span class="count" aria-label="next occurrence">${p(s)}</span>`:""}
    `},z.observedAttributes=["date","label"];var T,M,K,_=class extends HTMLElement{constructor(){super();v(this,M);v(this,T,[]);this.attachShadow({mode:"open"})}set weekData(n){L(this,T,n),this.isConnected&&h(this,M,K).call(this)}connectedCallback(){h(this,M,K).call(this)}};T=new WeakMap,M=new WeakSet,K=function(){let n=this.shadowRoot,r=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],a=new Map;for(let d of f(this,T))a.set(`${d.day}-${d.hour}`,{label:d.label,count:d.count});k(n,`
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
    `);let s='<tr><th scope="col" class="hour-label"></th>';for(let d of r)s+=`<th scope="col">${d}</th>`;s+="</tr>";let o="";for(let d=0;d<24;d++){let c=`${String(d).padStart(2,"0")}:00`;o+=`<tr><th scope="row" class="hour-label">${c}</th>`;for(let m=0;m<7;m++){let u=a.get(`${m}-${d}`),g=u?Math.min(u.count,4):0,y=g>=2?'data-rattle="1"':"",E=u?`title="${p(u.label)}"`:"";o+=`<td class="cell" data-count="${g}" ${y} ${E} ${u?'tabindex="0"':'tabindex="-1"'} role="gridcell" aria-label="${p(u?.label??"")}"></td>`}o+="</tr>"}let i=[...a.entries()].sort(([d],[c])=>d.localeCompare(c)),l="";i.length>0&&(l=`
        <table class="text-table" aria-label="Meeting schedule text table">
          <caption>Schedule</caption>
          <thead><tr><th>Day</th><th>Hour</th><th>Meeting</th><th>Count</th></tr></thead>
          <tbody>${i.map(([c,m])=>{let[u,g]=c.split("-").map(Number);return`<tr><td>${r[u]}</td><td>${String(g).padStart(2,"0")}:00</td><td>${p(m.label)}</td><td>${m.count}</td></tr>`}).join("")}</tbody>
        </table>`),n.innerHTML=`
      <table role="grid" aria-label="Weekly meeting heatmap">
        <thead>${s}</thead>
        <tbody>${o}</tbody>
      </table>
      ${l}
    `};var I,R,Q,Z=class extends HTMLElement{constructor(){super();v(this,R);v(this,I,[]);this.attachShadow({mode:"open"})}set chartData(n){L(this,I,n),this.isConnected&&h(this,R,Q).call(this)}connectedCallback(){h(this,R,Q).call(this)}};I=new WeakMap,R=new WeakSet,Q=function(){let n=this.shadowRoot,r=f(this,I).slice(0,8),a=Math.max(...r.map(i=>i.value),1);k(n,`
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
          <div class="bar" role="img" aria-label="${p(i.label)}: ${i.value}"
               style="height:${l}%"></div>
          <span class="week-label">${p(i.week)}</span>
        </div>`}).join(""),o=r.map(i=>`<tr><td>${p(i.week)}</td><td>${p(i.label)}</td><td>${i.value}</td></tr>`).join("");n.innerHTML=`
      <div class="chart" role="img" aria-label="8-week load chart">${s}</div>
      <table class="text-table" aria-label="Load chart data">
        <caption>Weekly load</caption>
        <thead><tr><th>Week</th><th>Label</th><th>Value</th></tr></thead>
        <tbody>${o}</tbody>
      </table>
    `};var N,J,j=class extends HTMLElement{constructor(){super();v(this,N);this.attachShadow({mode:"open"})}connectedCallback(){h(this,N,J).call(this)}attributeChangedCallback(){this.isConnected&&h(this,N,J).call(this)}};N=new WeakSet,J=function(){let n=this.shadowRoot,r=this.getAttribute("name")??"this subscription",a=this.getAttribute("next-date")??"",s=this.getAttribute("typical-amount")??"",o=this.getAttribute("series-key")??r,i=a?new Intl.DateTimeFormat("en-US",{year:"numeric",month:"long",day:"numeric"}).format(new Date(a.slice(0,10)+"T00:00:00")):"unknown";k(n,`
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
      <h3>Lay to rest: ${p(r)}</h3>
      <p class="sub">Next charge: ${p(i)}${s?` \xB7 $${p(s)}`:""}</p>
      <fieldset>
        <legend>Cancellation checklist</legend>
        <ol>
          <li><label><input type="checkbox">Find your account in the app or website</label></li>
          <li><label><input type="checkbox">Navigate to subscriptions or billing</label></li>
          <li><label><input type="checkbox">Select <em>${p(r)}</em> and request cancellation</label></li>
          <li><label><input type="checkbox">Save the confirmation email or screenshot</label></li>
          <li><label><input type="checkbox">Check next statement to confirm no charge</label></li>
        </ol>
      </fieldset>
      <div class="actions">
        <button class="btn-ics" id="ics-btn">Download reminder .ics</button>
        <button class="btn-confirm" id="confirm-btn">Mark laid to rest</button>
        <button class="btn-keep" id="keep-btn">Still alive \u2014 keep it</button>
      </div>
    `,n.getElementById("confirm-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-confirmed-lay",{bubbles:!0,composed:!0,detail:{key:o}}))}),n.getElementById("keep-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:o}}))}),n.getElementById("ics-btn")?.addEventListener("click",()=>{let l=Vt(r,a||new Date().toISOString().slice(0,10));this.dispatchEvent(new CustomEvent("rv-ics-download",{bubbles:!0,composed:!0,detail:{key:o,icsText:l}}));let d=new Blob([l],{type:"text/calendar"}),c=URL.createObjectURL(d),m=document.createElement("a");m.href=c,m.download=`${o.replace(/\s+/g,"-")}-reminder.ics`,m.click(),URL.revokeObjectURL(c)})},j.observedAttributes=["name","next-date","typical-amount","series-key"];function p(t){return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Vt(t,e){let n=new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z",r=e.replace(/-/g,"");return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//EN","BEGIN:VEVENT",`UID:revenant-${n}@revenant`,`DTSTAMP:${n}`,`DTSTART;VALUE=DATE:${r}`,`SUMMARY:Check: ${t} cancelled?`,"BEGIN:VALARM","TRIGGER:-P1D","ACTION:DISPLAY",`DESCRIPTION:Verify ${t} cancellation`,"END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function tt(){customElements.get("rv-dropzone")||customElements.define("rv-dropzone",P),customElements.get("rv-crypt")||customElements.define("rv-crypt",W),customElements.get("rv-grave")||customElements.define("rv-grave",H),customElements.get("rv-rising")||customElements.define("rv-rising",z),customElements.get("rv-haunted-week")||customElements.define("rv-haunted-week",_),customElements.get("rv-load-chart")||customElements.define("rv-load-chart",Z),customElements.get("rv-lay-to-rest")||customElements.define("rv-lay-to-rest",j)}tt();export{Y as addDays,V as addMonthsClamped,Ct as dateOrderHint,tt as defineRevenantElements,bt as detectAll,rt as detectSeries,F as diffDays,Tt as expandEvent,et as fromDays,xt as genSampleCsv,dt as groupBy,ht as levenshtein,St as mapRows,vt as parseAmount,wt as parseCsv,$t as parseDate,At as parseIcs,Et as serializeCsv,ft as seriesFromRrule,Dt as sniffDelimiter,S as toDays,ot as unfold,yt as weekGrid,ct as weekday,Nt as writeReminderIcs};
