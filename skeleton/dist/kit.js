var B=(e,n,t)=>{if(!n.has(e))throw TypeError("Cannot "+t)};var g=(e,n,t)=>(B(e,n,"read from private field"),t?t.call(e):n.get(e)),v=(e,n,t)=>{if(n.has(e))throw TypeError("Cannot add the same private member more than once");n instanceof WeakSet?n.add(e):n.set(e,t)},L=(e,n,t,r)=>(B(e,n,"write to private field"),r?r.call(e,t):n.set(e,t),t);var h=(e,n,t)=>(B(e,n,"access private method"),t);var le=[31,28,31,30,31,30,31,31,30,31,30,31];function D(e){return e%4===0&&e%100!==0||e%400===0}function O(e,n){return n===1&&D(e)?29:le[n]}function $(e){let[n,t,r]=e.split("-").map(Number),a=0;if(n>=1970)for(let s=1970;s<n;s++)a+=D(s)?366:365;else for(let s=n;s<1970;s++)a-=D(s)?366:365;for(let s=0;s<t-1;s++)a+=O(n,s);return a+=r,a}function te(e){let n=1970,t=e;if(t>=0)for(;t>0;){let s=D(n)?366:365;if(t>=s)t-=s,n++;else break}else for(;t<0;){n--;let s=D(n)?366:365;t+=s}let r=0;for(;r<12&&t>O(n,r);)t-=O(n,r),r++;let a=t;return`${n}-${String(r+1).padStart(2,"0")}-${String(a).padStart(2,"0")}`}function Y(e,n){return te($(e)+n)}function V(e,n){let[t,r,a]=e.split("-").map(Number),s=r+n,o=t;for(;s>12;)s-=12,o++;for(;s<1;)s+=12,o--;let i=O(o,s-1),l=Math.min(a,i);return`${o}-${String(s).padStart(2,"0")}-${String(l).padStart(2,"0")}`}function z(e,n){return $(n)-$(e)}function ce(e){let r=($(e)+3)%7;return r<0?r+7:r}function de(e,n){let t={};for(let r of e)n?.has(r.key)||(t[r.key]||(t[r.key]=[]),t[r.key].push(r));return t}var ue=[{name:"weekly",periodDays:7,tolerance:1},{name:"biweekly",periodDays:14,tolerance:1},{name:"fourweekly",periodDays:28,tolerance:2},{name:"monthly",periodDays:30,tolerance:3,monthStep:1},{name:"quarterly",periodDays:91,tolerance:4,monthStep:3},{name:"yearly",periodDays:365,tolerance:5,monthStep:12}];function me(e,n){if(e.length<2)return 0;if(n.monthStep){let t=1;for(let r=1;r<e.length;r++){let a=V(e[0],n.monthStep*r);Math.abs(z(a,e[r]))<=n.tolerance&&t++}return t/e.length}else{let t=[];for(let a=1;a<e.length;a++)t.push(z(e[a-1],e[a]));let r=0;for(let a of t)Math.abs(a-n.periodDays)<=n.tolerance&&r++;return r/t.length}}function pe(e,n){if(e.length===0)return"";let t=e[e.length-1];return n.monthStep?V(e[0],n.monthStep*e.length):Y(t,n.periodDays)}function be(e){if(e.length===0)return 0;if(e.every(a=>a===e[0]))return 1;let n=e.reduce((a,s)=>a+s,0)/e.length,t=e.reduce((a,s)=>a+(s-n)**2,0)/e.length,r=Math.sqrt(t);return r===0?1:n===0?0:Math.max(0,1-r/n)}function re(e){return[...e].sort()}function ne(e){if(e.length<2)return null;let n=re(e.map(c=>c.date)),t=e.sort((c,d)=>c.date.localeCompare(d.date)).map(c=>c.amount),r=null;for(let c of ue){let d=me(n,c);d>=.75&&(!r||d>r.regularity)&&(r={cfg:c,regularity:d})}if(!r)return null;let a=r.cfg,s=Math.min(...t),o=Math.max(...t),i=(s+o)/2,l=a.name==="weekly"?52:a.name==="biweekly"?26:a.name==="fourweekly"?13:a.name==="monthly"?12:a.name==="quarterly"?4:1;return{key:e[0].key,label:e[0].label,cadence:a.name,dates:n,amounts:t,regularity:r.regularity,nextDate:pe(n,a),typicalAmount:i,firstAmount:t[0],lastAmount:t[t.length-1],periodsPerYear:l,annualToll:i*l,stability:be(t),explain:`rose ${n.length} times, every ${a.name} (\xB1${a.tolerance} days), ${Math.round(r.regularity*100)}% regular`}}function fe(e,n){let t=[],r=[],a=[];for(let[s,o]of Object.entries(e)){if(o.length<2){a.push(s);continue}let i=ne(o);i?t.push(i):r.push(s)}return{series:t,skipped:r,singles:a}}function ge(e,n){if(n.length<2)return null;let t=re(n);return{key:e.summary,label:e.summary,cadence:"weekly",dates:t,amounts:Array(t.length).fill(1),regularity:1,nextDate:Y(t[t.length-1],7),typicalAmount:1,firstAmount:1,lastAmount:1,periodsPerYear:52,annualToll:52,stability:1,explain:"from RRULE"}}function he(e,n){let t=e.length,r=n.length,a=Array(t+1).fill(null).map(()=>Array(r+1).fill(0));for(let s=0;s<=t;s++)a[s][0]=s;for(let s=0;s<=r;s++)a[0][s]=s;for(let s=1;s<=t;s++)for(let o=1;o<=r;o++)e[s-1]===n[o-1]?a[s][o]=a[s-1][o-1]:a[s][o]=1+Math.min(a[s-1][o],a[s][o-1],a[s-1][o-1]);return a[t][r]}function ye(e,n,t){let r=[];for(let a=0;a<t;a++){let s=[];for(let o=0;o<7;o++){let i=[];for(let l=0;l<24;l++)i.push({count:0,keys:[]});s.push(i)}r.push(s)}return r}function ve(e){if(!e||typeof e!="string")return 0;let n=e.trim(),t=!1;n.startsWith("(")&&n.endsWith(")")?(t=!0,n=n.slice(1,-1)):n.startsWith("-")?(t=!0,n=n.slice(1)):n.startsWith("+")&&(n=n.slice(1)),n=n.replace(/[\s$€£¥₹₽₩₪₦₱₨₡₵₴₸₹₺₼₾฿₿₱฿¢¤]/g,"");let r=n.match(/[\d.,]/g);if(!r)return t?-0:0;let a=r.join(""),s=a.lastIndexOf(","),o=a.lastIndexOf("."),i=Math.max(s,o),l=a;if(i>-1){let d=a.length-i-1,p=i;if(d===2||d===3){let u=a[i],b=u===","?".":",";l=a.replace(new RegExp("\\"+b,"g"),""),l=l.replace(u,".")}else l=a.replace(/[,.]/g,"")}let c=parseFloat(l);return t?-c:c}function xe(e,n){let t=n?.delimiter||",",r=we(e,t);if(r.length===0)return[];let a=n?.headers||r[0];return(n?.headers?r:r.slice(1)).map(o=>{let i={};for(let l=0;l<a.length;l++)i[a[l]]=o[l]||"";return i})}function we(e,n){let t=[],r=[],a="",s=!1,o=0;for(;o<e.length;){let i=e[o];if(i==='"')if(s&&e[o+1]==='"'){a+='"',o+=2;continue}else{s=!s,o++;continue}if(i===n&&!s){r.push(a),a="",o++;continue}if((i===`
`||i==="\r")&&!s){(a||r.length>0)&&(r.push(a),r.some(l=>l)&&t.push(r),r=[],a=""),i==="\r"&&e[o+1]===`
`?o+=2:o++;continue}a+=i,o++}return(a||r.length>0)&&(r.push(a),r.some(i=>i)&&t.push(r)),t}function ke(e,n=","){if(e.length===0)return"";let t=Object.keys(e[0]),r=[];r.push(t.map(a=>ae(a,n)).join(n));for(let a of e){let s=t.map(o=>ae(a[o]||"",n));r.push(s.join(n))}return r.join(`
`)}function ae(e,n){return e.includes(n)||e.includes('"')||e.includes(`
`)||e.includes("\r")?`"${e.replace(/"/g,'""')}"`:e}function Ee(e){let n=[",",";","	","|"],t=e.split(/\r?\n/)[0]||"",r=",",a=0;for(let s of n){let o=t.split(s).length;o>a&&(a=o,r=s)}return r}function De(e,n){return e.map(n)}function $e(e,n){if(!e)return null;if(e=e.trim(),/^\d{4}-\d{2}-\d{2}$/.test(e)){let[a,s,o]=e.split("-").map(Number);return x(a,s,o)?e:null}let t=[];if(e.includes("-")?t=e.split("-"):e.includes("/")?t=e.split("/"):e.includes(".")&&(t=e.split(".")),t.length!==3)return null;let r=t.map(Number).filter(a=>!isNaN(a));if(r.length!==3)return null;if(t[0].length===4){let a=r[0],s=r[1],o=r[2];if(s>=1&&s<=12&&x(a,s,o))return w(a,s,o);if(o>=1&&o<=12&&x(a,o,s))return w(a,o,s)}else if(t[2].length===4){let a=r[2],s=r[0],o=r[1];if(n==="mdy"){if(s>=1&&s<=12&&x(a,s,o))return w(a,s,o)}else if(n==="dmy"){if(o>=1&&o<=12&&x(a,o,s))return w(a,o,s)}else{if(s>12&&o>=1&&o<=12&&x(a,o,s))return w(a,o,s);if(o>12&&s>=1&&s<=12&&x(a,s,o))return w(a,s,o);if(s>=1&&s<=12&&x(a,s,o))return w(a,s,o)}}return null}function x(e,n,t){if(n<1||n>12||t<1)return!1;let r=[31,28,31,30,31,30,31,31,30,31,30,31],a=e%4===0&&e%100!==0||e%400===0,s=n===2&&a?29:r[n-1];return t<=s}function w(e,n,t){return`${e}-${String(n).padStart(2,"0")}-${String(t).padStart(2,"0")}`}function Se(e){for(let n of e){let t=n.split(/[-/.]/).map(Number);if(t.length===3){let r=t[0],a=t[1];if(r>12)return"dmy";if(a>12)return"mdy"}}return"unknown"}function oe(e){let n=e.split(/\r?\n/),t=[],r="";for(let a of n)a.match(/^[ \t]/)&&r?r+=a.slice(1):(r&&t.push(r),r=a);return r&&t.push(r),t}function Ce(e){let n=oe(e),t=[],r=null,a=!1;for(let s of n){let[o,...i]=s.split(":"),l=i.join(":"),c=o.split(";")[0];if(c==="BEGIN"&&l==="VEVENT")a=!0,r={};else if(c==="END"&&l==="VEVENT")r&&t.push(r),r=null,a=!1;else if(a&&r){if(c==="SUMMARY")r.summary=l;else if(c==="DTSTART"){let d=/^\d{8}$/.test(l);r.dtstart=H(l),r.allDay=d}else if(c==="DTEND")r.dtend=H(l);else if(c==="DURATION"){let d=l.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);if(d){let p=parseInt(d[1]||"0")*60,u=parseInt(d[2]||"0"),b=parseInt(d[3]||"0")/60;r.duration=p+u+b}}else if(c==="RRULE")r.rrule=l;else if(c==="EXDATE"){r.exdate||(r.exdate=[]);let d=l.split(",").map(H);r.exdate.push(...d)}}}return t}function H(e){if(e.length===8)return`${e.slice(0,4)}-${e.slice(4,6)}-${e.slice(6,8)}`;if(e.includes("T")){let[n,t]=e.split("T"),r=t.replace("Z","").slice(0,6);return`${n.slice(0,4)}-${n.slice(4,6)}-${n.slice(6,8)} ${r.slice(0,2)}:${r.slice(2,4)}`}return e}function Ae(e,n,t){if(!e.rrule)return e.dtstart>=n&&e.dtstart<=t?[e.dtstart]:[];let r=[],a=Te(e.rrule);if(!a)return[e.dtstart].filter(y=>y>=n&&y<=t);let s=e.dtstart,o=a.freq||"DAILY",i=a.count,l=a.until,c=a.interval||1,d=a.byday||[],p=a.bymonthday||[],u=s,b=0;for(;b<(i||1e3)&&!(u>(l||t)||u>t);){let y=d.length===0||Re(u,d),E=p.length===0||p.includes(parseInt(u.slice(8,10)));y&&E&&u>=n&&(r.push(u),b++),y&&E&&b++,u=Ie(u,o,c)}return r.filter(y=>!e.exdate?.includes(y)).sort()}function Te(e){let n={};for(let t of e.split(";")){let[r,a]=t.split("=");r&&a&&(n[r.toUpperCase()]=a)}return{freq:n.FREQ,interval:n.INTERVAL?parseInt(n.INTERVAL):void 0,count:n.COUNT?parseInt(n.COUNT):void 0,until:n.UNTIL?H(n.UNTIL):void 0,byday:n.BYDAY?n.BYDAY.split(","):[],bymonthday:n.BYMONTHDAY?n.BYMONTHDAY.split(",").map(Number):[]}}function Re(e,n){let t=["MO","TU","WE","TH","FR","SA","SU"],a=(new Date(e+"T00:00:00").getDay()+6)%7;return n.some(s=>s.replace(/^[+-]?\d+/,"").toUpperCase()===t[a])}function Ie(e,n,t){let[r,a,s]=e.split("-").map(Number);if(n==="DAILY"){let o=new Date(r,a-1,s+t);return`${o.getFullYear()}-${String(o.getMonth()+1).padStart(2,"0")}-${String(o.getDate()).padStart(2,"0")}`}if(n==="WEEKLY"){let o=new Date(r,a-1,s+7*t);return`${o.getFullYear()}-${String(o.getMonth()+1).padStart(2,"0")}-${String(o.getDate()).padStart(2,"0")}`}if(n==="MONTHLY"){let o=a+t,i=r+Math.floor((o-1)/12),l=(o-1)%12+1,c=new Date(i,l,0).getDate(),d=Math.min(s,c);return`${i}-${String(l).padStart(2,"0")}-${String(d).padStart(2,"0")}`}return n==="YEARLY"?`${r+t}-${String(a).padStart(2,"0")}-${String(s).padStart(2,"0")}`:e}function Me(e){return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//Reminder//EN","BEGIN:VEVENT",`SUMMARY:${e.summary}`,`DTSTART:${se(e.date)}`,`DTEND:${se(Ne(e.date))}`,"BEGIN:VALARM","ACTION:DISPLAY",`TRIGGER:-PT${e.alarmOffset||0}M`,"DESCRIPTION:Reminder","END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function se(e){if(!e)return"";let[n,t,r]=e.split("-");return`${n}${t}${r}`}function Ne(e){let[n,t,r]=e.split("-").map(Number),a=new Date(n,t-1,r+1);return`${a.getFullYear()}-${String(a.getMonth()+1).padStart(2,"0")}-${String(a.getDate()).padStart(2,"0")}`}var ie=`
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
`;function Le(e){if(typeof CSSStyleSheet<"u"&&"replaceSync"in CSSStyleSheet.prototype){let n=new CSSStyleSheet;return n.replaceSync(ie+e),n}return null}function Oe(e){let n=document.createElement("style");return n.textContent=ie+e,n}function k(e,n){let t=Le(n);t?e.adoptedStyleSheets=[t]:e.prepend(Oe(n))}var f,S,W,P=class extends HTMLElement{constructor(){super();v(this,S);v(this,f,void 0);this.attachShadow({mode:"open"})}connectedCallback(){let t=this.shadowRoot;k(t,`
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
    `),t.innerHTML+=`
      <span class="icon" aria-hidden="true">\u26B0\uFE0F</span>
      <p><slot>Drop a file here, or press Enter to browse</slot></p>
      <p class="hint">CSV or ICS \u2014 nothing leaves your device</p>
    `,L(this,f,document.createElement("input")),g(this,f).type="file",g(this,f).accept=".csv,.ics,text/csv,text/calendar",g(this,f).setAttribute("aria-hidden","true"),g(this,f).tabIndex=-1,Object.assign(g(this,f).style,{position:"absolute",opacity:"0",pointerEvents:"none"}),this.append(g(this,f)),this.setAttribute("role","button"),this.setAttribute("tabindex","0"),this.addEventListener("dragover",r=>{r.preventDefault(),this.toggleAttribute("drag",!0)}),this.addEventListener("dragleave",()=>this.toggleAttribute("drag",!1)),this.addEventListener("drop",r=>{r.preventDefault(),this.toggleAttribute("drag",!1),h(this,S,W).call(this,r.dataTransfer?.files)}),this.addEventListener("click",()=>g(this,f).click()),this.addEventListener("keydown",r=>{(r.key==="Enter"||r.key===" ")&&(r.preventDefault(),g(this,f).click())}),g(this,f).addEventListener("change",()=>h(this,S,W).call(this,g(this,f).files??void 0))}};f=new WeakMap,S=new WeakSet,W=function(t){if(t)for(let r of t){let a=new FileReader;a.onload=()=>{this.dispatchEvent(new CustomEvent("rv-file",{bubbles:!0,composed:!0,detail:{name:r.name,text:a.result}}))},a.readAsText(r)}};var G=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"})}connectedCallback(){k(this.shadowRoot,`
      :host { display: block; }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 1.25rem;
      }
    `),this.shadowRoot.innerHTML+='<div class="grid" role="list"><slot></slot></div>'}},C,q,F=class extends HTMLElement{constructor(){super();v(this,C);this.attachShadow({mode:"open"})}set data(t){this.setAttribute("name",t.label),this.setAttribute("cadence",t.cadence),this.setAttribute("toll",String(t.amount))}connectedCallback(){h(this,C,q).call(this)}attributeChangedCallback(){this.isConnected&&h(this,C,q).call(this)}};C=new WeakSet,q=function(){let t=this.shadowRoot,r=this.getAttribute("name")??"Unknown",a=this.getAttribute("cadence")??"?",s=this.getAttribute("next")??"",o=parseFloat(this.getAttribute("toll")??"0"),i=this.getAttribute("toll-unit")??"$",l=parseFloat(this.getAttribute("stability")??"1"),c=this.getAttribute("explain")??"",d=this.id||r,p=l>=.8,u=p?"stable":"irregular",b=p?"var(--rv-accent)":"var(--rv-amber)",y=i==="$"?`$${o.toFixed(2)}/yr`:`${o} ${i}`,E=s?new Intl.DateTimeFormat(void 0,{year:"numeric",month:"short",day:"numeric"}).format(new Date(s+"T00:00:00")):"unknown";k(t,`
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
        background: color-mix(in srgb, ${b} 20%, transparent);
        color: ${b};
        border: 1px solid ${b};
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
    `),t.innerHTML=`
      <article role="listitem" aria-label="${m(r)} \u2014 ${a}">
        <div class="stone">
          <h3 class="name">${m(r)}</h3>
          <p class="cadence">${m(a)}</p>
        </div>
        <div class="body">
          <dl>
            <div class="row">
              <dt>Next rising</dt>
              <dd>${m(E)}</dd>
            </div>
            <div class="row">
              <dt>Annual toll</dt>
              <dd class="toll-value">${m(y)}</dd>
            </div>
            <div class="row">
              <dt>Stability</dt>
              <dd><span class="stability-badge">${m(u)}</span></dd>
            </div>
          </dl>
          ${c?`<p class="explain">${m(c)}</p>`:""}
        </div>
        <div class="actions">
          <button class="btn-lay" data-key="${m(d)}">Lay to rest</button>
          <button class="btn-keep" data-key="${m(d)}">Still alive \u2014 keep</button>
        </div>
      </article>
    `,t.querySelector(".btn-lay")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-lay-to-rest",{bubbles:!0,composed:!0,detail:{key:d}}))}),t.querySelector(".btn-keep")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:d}}))})},F.observedAttributes=["name","cadence","next","toll","toll-unit","stability","explain"];var A,_,U=class extends HTMLElement{constructor(){super();v(this,A);this.attachShadow({mode:"open"})}connectedCallback(){h(this,A,_).call(this)}attributeChangedCallback(){this.isConnected&&h(this,A,_).call(this)}};A=new WeakSet,_=function(){let t=this.shadowRoot,r=this.getAttribute("label")??"",a=this.getAttribute("date")??"",s="";if(a){let o=new Date(a+"T00:00:00").getTime()-Date.now(),i=Math.ceil(o/864e5);s=i>0?`in ${i} day${i===1?"":"s"}`:i===0?"today":"past due"}k(t,`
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
    `),t.innerHTML=`
      <span class="label">${m(r)}<slot></slot></span>
      ${s?`<span class="count" aria-label="next occurrence">${m(s)}</span>`:""}
    `},U.observedAttributes=["date","label"];var T,R,K,X=class extends HTMLElement{constructor(){super();v(this,R);v(this,T,[]);this.attachShadow({mode:"open"})}set weekData(t){L(this,T,t),this.isConnected&&h(this,R,K).call(this)}connectedCallback(){h(this,R,K).call(this)}};T=new WeakMap,R=new WeakSet,K=function(){let t=this.shadowRoot,r=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],a=new Map;for(let c of g(this,T))a.set(`${c.day}-${c.hour}`,{label:c.label,count:c.count});k(t,`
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
    `);let s='<tr><th scope="col" class="hour-label"></th>';for(let c of r)s+=`<th scope="col">${c}</th>`;s+="</tr>";let o="";for(let c=0;c<24;c++){let d=`${String(c).padStart(2,"0")}:00`;o+=`<tr><th scope="row" class="hour-label">${d}</th>`;for(let p=0;p<7;p++){let u=a.get(`${p}-${c}`),b=u?Math.min(u.count,4):0,y=b>=2?'data-rattle="1"':"",E=u?`title="${m(u.label)}"`:"";o+=`<td class="cell" data-count="${b}" ${y} ${E} ${u?'tabindex="0"':'tabindex="-1"'} role="gridcell" aria-label="${m(u?.label??"")}"></td>`}o+="</tr>"}let i=[...a.entries()].sort(([c],[d])=>c.localeCompare(d)),l="";i.length>0&&(l=`
        <table class="text-table" aria-label="Meeting schedule text table">
          <caption>Schedule</caption>
          <thead><tr><th>Day</th><th>Hour</th><th>Meeting</th><th>Count</th></tr></thead>
          <tbody>${i.map(([d,p])=>{let[u,b]=d.split("-").map(Number);return`<tr><td>${r[u]}</td><td>${String(b).padStart(2,"0")}:00</td><td>${m(p.label)}</td><td>${p.count}</td></tr>`}).join("")}</tbody>
        </table>`),t.innerHTML=`
      <table role="grid" aria-label="Weekly meeting heatmap">
        <thead>${s}</thead>
        <tbody>${o}</tbody>
      </table>
      ${l}
    `};var I,M,Z,Q=class extends HTMLElement{constructor(){super();v(this,M);v(this,I,[]);this.attachShadow({mode:"open"})}set chartData(t){L(this,I,t),this.isConnected&&h(this,M,Z).call(this)}connectedCallback(){h(this,M,Z).call(this)}};I=new WeakMap,M=new WeakSet,Z=function(){let t=this.shadowRoot,r=g(this,I).slice(0,8),a=Math.max(...r.map(i=>i.value),1);k(t,`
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
               style="height:${l}%"></div>
          <span class="week-label">${m(i.week)}</span>
        </div>`}).join(""),o=r.map(i=>`<tr><td>${m(i.week)}</td><td>${m(i.label)}</td><td>${i.value}</td></tr>`).join("");t.innerHTML=`
      <div class="chart" role="img" aria-label="8-week load chart">${s}</div>
      <table class="text-table" aria-label="Load chart data">
        <caption>Weekly load</caption>
        <thead><tr><th>Week</th><th>Label</th><th>Value</th></tr></thead>
        <tbody>${o}</tbody>
      </table>
    `};var N,J,j=class extends HTMLElement{constructor(){super();v(this,N);this.attachShadow({mode:"open"})}connectedCallback(){h(this,N,J).call(this)}attributeChangedCallback(){this.isConnected&&h(this,N,J).call(this)}};N=new WeakSet,J=function(){let t=this.shadowRoot,r=this.getAttribute("name")??"this subscription",a=this.getAttribute("next-date")??"",s=this.getAttribute("typical-amount")??"",o=this.getAttribute("series-key")??r,i=a?new Intl.DateTimeFormat(void 0,{year:"numeric",month:"long",day:"numeric"}).format(new Date(a+"T00:00:00")):"unknown";k(t,`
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
    `),t.innerHTML=`
      <h3>Lay to rest: ${m(r)}</h3>
      <p class="sub">Next charge: ${m(i)}${s?` \xB7 $${m(s)}`:""}</p>
      <fieldset>
        <legend>Cancellation checklist</legend>
        <ol>
          <li><label><input type="checkbox">Find your account in the app or website</label></li>
          <li><label><input type="checkbox">Navigate to subscriptions or billing</label></li>
          <li><label><input type="checkbox">Select <em>${m(r)}</em> and request cancellation</label></li>
          <li><label><input type="checkbox">Save the confirmation email or screenshot</label></li>
          <li><label><input type="checkbox">Check next statement to confirm no charge</label></li>
        </ol>
      </fieldset>
      <div class="actions">
        <button class="btn-ics" id="ics-btn">Download reminder .ics</button>
        <button class="btn-confirm" id="confirm-btn">Mark laid to rest</button>
        <button class="btn-keep" id="keep-btn">Still alive \u2014 keep it</button>
      </div>
    `,t.getElementById("confirm-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-confirmed-lay",{bubbles:!0,composed:!0,detail:{key:o}}))}),t.getElementById("keep-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:o}}))}),t.getElementById("ics-btn")?.addEventListener("click",()=>{let l=Ye(r,a||new Date().toISOString().slice(0,10));this.dispatchEvent(new CustomEvent("rv-ics-download",{bubbles:!0,composed:!0,detail:{key:o,icsText:l}}));let c=new Blob([l],{type:"text/calendar"}),d=URL.createObjectURL(c),p=document.createElement("a");p.href=d,p.download=`${o.replace(/\s+/g,"-")}-reminder.ics`,p.click(),URL.revokeObjectURL(d)})},j.observedAttributes=["name","next-date","typical-amount","series-key"];function m(e){return String(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Ye(e,n){let t=new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z",r=n.replace(/-/g,"");return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//EN","BEGIN:VEVENT",`UID:revenant-${t}@revenant`,`DTSTAMP:${t}`,`DTSTART;VALUE=DATE:${r}`,`SUMMARY:Check: ${e} cancelled?`,"BEGIN:VALARM","TRIGGER:-P1D","ACTION:DISPLAY",`DESCRIPTION:Verify ${e} cancellation`,"END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function ee(){customElements.get("rv-dropzone")||customElements.define("rv-dropzone",P),customElements.get("rv-crypt")||customElements.define("rv-crypt",G),customElements.get("rv-grave")||customElements.define("rv-grave",F),customElements.get("rv-rising")||customElements.define("rv-rising",U),customElements.get("rv-haunted-week")||customElements.define("rv-haunted-week",X),customElements.get("rv-load-chart")||customElements.define("rv-load-chart",Q),customElements.get("rv-lay-to-rest")||customElements.define("rv-lay-to-rest",j)}ee();export{Y as addDays,V as addMonthsClamped,Se as dateOrderHint,ee as defineRevenantElements,fe as detectAll,ne as detectSeries,z as diffDays,Ae as expandEvent,te as fromDays,de as groupBy,he as levenshtein,De as mapRows,ve as parseAmount,xe as parseCsv,$e as parseDate,Ce as parseIcs,ke as serializeCsv,ge as seriesFromRrule,Ee as sniffDelimiter,$ as toDays,oe as unfold,ye as weekGrid,ce as weekday,Me as writeReminderIcs};
