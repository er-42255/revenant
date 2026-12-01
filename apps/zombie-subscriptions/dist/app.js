var K=(e,n,t)=>{if(!n.has(e))throw TypeError("Cannot "+t)};var k=(e,n,t)=>(K(e,n,"read from private field"),t?t.call(e):n.get(e)),w=(e,n,t)=>{if(n.has(e))throw TypeError("Cannot add the same private member more than once");n instanceof WeakSet?n.add(e):n.set(e,t)},z=(e,n,t,r)=>(K(e,n,"write to private field"),r?r.call(e,t):n.set(e,t),t);var S=(e,n,t)=>(K(e,n,"access private method"),t);var Ae=[31,28,31,30,31,30,31,31,30,31,30,31];function M(e){return e%4===0&&e%100!==0||e%400===0}function j(e,n){return n===1&&M(e)?29:Ae[n]}function G(e){let[n,t,r]=e.split("-").map(Number),s=0;if(n>=1970)for(let a=1970;a<n;a++)s+=M(a)?366:365;else for(let a=n;a<1970;a++)s-=M(a)?366:365;for(let a=0;a<t-1;a++)s+=j(n,a);return s+=r,s}function xe(e){let n=1970,t=e;if(t>=0)for(;t>0;){let a=M(n)?366:365;if(t>=a)t-=a,n++;else break}else for(;t<0;){n--;let a=M(n)?366:365;t+=a}let r=0;for(;r<12&&t>j(n,r);)t-=j(n,r),r++;let s=t;return`${n}-${String(r+1).padStart(2,"0")}-${String(s).padStart(2,"0")}`}function L(e,n){return xe(G(e)+n)}function q(e,n){let[t,r,s]=e.split("-").map(Number),a=r+n,o=t;for(;a>12;)a-=12,o++;for(;a<1;)a+=12,o--;let i=j(o,a-1),c=Math.min(s,i);return`${o}-${String(a).padStart(2,"0")}-${String(c).padStart(2,"0")}`}function W(e,n){return G(n)-G(e)}function Q(e,n){let t={};for(let r of e)n?.has(r.key)||(t[r.key]||(t[r.key]=[]),t[r.key].push(r));return t}var Me=[{name:"weekly",periodDays:7,tolerance:1},{name:"biweekly",periodDays:14,tolerance:1},{name:"fourweekly",periodDays:28,tolerance:2},{name:"monthly",periodDays:30,tolerance:3,monthStep:1},{name:"quarterly",periodDays:91,tolerance:4,monthStep:3},{name:"yearly",periodDays:365,tolerance:5,monthStep:12}];function Le(e,n){if(e.length<2)return 0;if(n.monthStep){let t=1;for(let r=1;r<e.length;r++){let s=q(e[0],n.monthStep*r);Math.abs(W(s,e[r]))<=n.tolerance&&t++}return t/e.length}else{let t=[];for(let s=1;s<e.length;s++)t.push(W(e[s-1],e[s]));let r=0;for(let s of t)Math.abs(s-n.periodDays)<=n.tolerance&&r++;return r/t.length}}function Ie(e,n){if(e.length===0)return"";let t=e[e.length-1];return n.monthStep?q(e[0],n.monthStep*e.length):L(t,n.periodDays)}function Re(e){if(e.length===0)return 0;if(e.every(s=>s===e[0]))return 1;let n=e.reduce((s,a)=>s+a,0)/e.length,t=e.reduce((s,a)=>s+(a-n)**2,0)/e.length,r=Math.sqrt(t);return r===0?1:n===0?0:Math.max(0,1-r/n)}function Ne(e){return[...e].sort()}function ke(e){if(e.length<2)return null;let n=Ne(e.map(u=>u.date)),t=e.sort((u,d)=>u.date.localeCompare(d.date)).map(u=>u.amount),r=null;for(let u of Me){let d=Le(n,u);d>=.75&&(!r||d>r.regularity)&&(r={cfg:u,regularity:d})}if(!r)return null;let s=r.cfg,a=Math.min(...t),o=Math.max(...t),i=(a+o)/2,c=s.name==="weekly"?52:s.name==="biweekly"?26:s.name==="fourweekly"?13:s.name==="monthly"?12:s.name==="quarterly"?4:1;return{key:e[0].key,label:e[0].label,cadence:s.name,dates:n,amounts:t,regularity:r.regularity,nextDate:Ie(n,s),typicalAmount:i,firstAmount:t[0],lastAmount:t[t.length-1],periodsPerYear:c,annualToll:i*c,stability:Re(t),explain:`rose ${n.length} times, every ${s.name} (\xB1${s.tolerance} days), ${Math.round(r.regularity*100)}% regular`}}function J(e,n){let t=[],r=[],s=[];for(let[a,o]of Object.entries(e)){if(o.length<2){s.push(a);continue}let i=ke(o);i?t.push(i):r.push(a)}return{series:t,skipped:r,singles:s}}function ee(e,n){let t=e.length,r=n.length,s=Array(t+1).fill(null).map(()=>Array(r+1).fill(0));for(let a=0;a<=t;a++)s[a][0]=a;for(let a=0;a<=r;a++)s[0][a]=a;for(let a=1;a<=t;a++)for(let o=1;o<=r;o++)e[a-1]===n[o-1]?s[a][o]=s[a-1][o-1]:s[a][o]=1+Math.min(s[a-1][o],s[a][o-1],s[a-1][o-1]);return s[t][r]}function te(e){if(!e||typeof e!="string")return 0;let n=e.trim(),t=!1;n.startsWith("(")&&n.endsWith(")")?(t=!0,n=n.slice(1,-1)):n.startsWith("-")?(t=!0,n=n.slice(1)):n.startsWith("+")&&(n=n.slice(1)),n=n.replace(/[\s$€£¥₹₽₩₪₦₱₨₡₵₴₸₹₺₼₾฿₿₱฿¢¤]/g,"");let r=n.match(/[\d.,]/g);if(!r)return t?-0:0;let s=r.join(""),a=s.lastIndexOf(","),o=s.lastIndexOf("."),i=Math.max(a,o),c=s;if(i>-1){let d=s.length-i-1,m=i;if(d===2||d===3){let f=s[i],h=f===","?".":",";c=s.replace(new RegExp("\\"+h,"g"),""),c=c.replace(f,".")}else c=s.replace(/[,.]/g,"")}let u=parseFloat(c);return t?-u:u}function ne(e=14){if(e<1||e>60)throw new Error("months must be between 1 and 60");let n=["Date,Description,Amount"],t=new Date(2026,0,1),r=[{name:"MOONLIT STREAMING",cadence:"monthly",day:15,amounts:[12.99,13.49,13.99,14.49,14.99,15.49,15.99,16.49,16.99,17.49,17.99,17.99,17.99,17.99]},{name:"CRYPTCLOUD STORAGE",cadence:"monthly",day:5,amount:8.99},{name:"BATWING FITNESS",cadence:"monthly",day:1,amounts:[1,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99]},{name:"GHOUL GAZETTE",cadence:"yearly",month:0,day:20,amount:49.99},{name:"HEXBOX MUSIC",cadence:"monthly",day:10,amount:9.99},{name:"HEXBOX MUSIX",cadence:"monthly",day:10,amount:9.99}],s=[5,12,19,26],a=[120,150,90,110,140,130];function o(i){let c=String(i.getMonth()+1).padStart(2,"0"),u=String(i.getDate()).padStart(2,"0");return`${c}/${u}/${i.getFullYear()}`}for(let i=0;i<e;i++){let c=new Date(t);c.setMonth(c.getMonth()+i);for(let d of r)if(d.cadence==="monthly"){let m=new Date(c.getFullYear(),c.getMonth(),d.day),f="amounts"in d?d.amounts:[d.amount],h=f[Math.min(i,f.length-1)];n.push(`${o(m)},"${d.name}",${h.toFixed(2)}`)}else if(d.cadence==="yearly"&&c.getMonth()===d.month){let m=new Date(c.getFullYear(),c.getMonth(),d.day);n.push(`${o(m)},"${d.name}",${d.amount.toFixed(2)}`)}let u=new Date(c.getFullYear(),c.getMonth(),1);n.push(`${o(u)},RENT PAYMENT,-1500.00`);for(let d=0;d<s.length;d++){let m=new Date(c.getFullYear(),c.getMonth(),s[d]),f=a[(i*s.length+d)%a.length];n.push(`${o(m)},"GROCERY MARKET CHAIN",-${f}.00`)}}return n.join(`
`)}function re(e,n){let t=n?.delimiter||",",r=Oe(e,t);if(r.length===0)return[];let s=n?.headers||r[0];return(n?.headers?r:r.slice(1)).map(o=>{let i={};for(let c=0;c<s.length;c++)i[s[c]]=o[c]||"";return i})}function Oe(e,n){let t=[],r=[],s="",a=!1,o=0;for(;o<e.length;){let i=e[o];if(i==='"')if(a&&e[o+1]==='"'){s+='"',o+=2;continue}else{a=!a,o++;continue}if(i===n&&!a){r.push(s),s="",o++;continue}if((i===`
`||i==="\r")&&!a){(s||r.length>0)&&(r.push(s),r.some(c=>c)&&t.push(r),r=[],s=""),i==="\r"&&e[o+1]===`
`?o+=2:o++;continue}s+=i,o++}return(s||r.length>0)&&(r.push(s),r.some(i=>i)&&t.push(r)),t}function se(e,n){if(!e)return null;if(e=e.trim(),/^\d{4}-\d{2}-\d{2}$/.test(e)){let[s,a,o]=e.split("-").map(Number);return D(s,a,o)?e:null}let t=[];if(e.includes("-")?t=e.split("-"):e.includes("/")?t=e.split("/"):e.includes(".")&&(t=e.split(".")),t.length!==3)return null;let r=t.map(Number).filter(s=>!isNaN(s));if(r.length!==3)return null;if(t[0].length===4){let s=r[0],a=r[1],o=r[2];if(a>=1&&a<=12&&D(s,a,o))return C(s,a,o);if(o>=1&&o<=12&&D(s,o,a))return C(s,o,a)}else if(t[2].length===4){let s=r[2],a=r[0],o=r[1];if(n==="mdy"){if(a>=1&&a<=12&&D(s,a,o))return C(s,a,o)}else if(n==="dmy"){if(o>=1&&o<=12&&D(s,o,a))return C(s,o,a)}else{if(a>12&&o>=1&&o<=12&&D(s,o,a))return C(s,o,a);if(o>12&&a>=1&&a<=12&&D(s,a,o))return C(s,a,o);if(a>=1&&a<=12&&D(s,a,o))return C(s,a,o)}}return null}function D(e,n,t){if(n<1||n>12||t<1)return!1;let r=[31,28,31,30,31,30,31,31,30,31,30,31],s=e%4===0&&e%100!==0||e%400===0,a=n===2&&s?29:r[n-1];return t<=a}function C(e,n,t){return`${e}-${String(n).padStart(2,"0")}-${String(t).padStart(2,"0")}`}function ae(e){for(let n of e){let t=n.split(/[-/.]/).map(Number);if(t.length===3){let r=t[0],s=t[1];if(r>12)return"dmy";if(s>12)return"mdy"}}return"unknown"}function oe(e){return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//Reminder//EN","BEGIN:VEVENT",`SUMMARY:${e.summary}`,`DTSTART:${Se(e.date)}`,`DTEND:${Se(Fe(e.date))}`,"BEGIN:VALARM","ACTION:DISPLAY",`TRIGGER:-PT${e.alarmOffset||0}M`,"DESCRIPTION:Reminder","END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function Se(e){if(!e)return"";let[n,t,r]=e.split("-");return`${n}${t}${r}`}function Fe(e){let[n,t,r]=e.split("-").map(Number),s=new Date(n,t-1,r+1);return`${s.getFullYear()}-${String(s.getMonth()+1).padStart(2,"0")}-${String(s.getDate()).padStart(2,"0")}`}var Ee=`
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
`;function He(e){if(typeof CSSStyleSheet<"u"&&"replaceSync"in CSSStyleSheet.prototype){let n=new CSSStyleSheet;return n.replaceSync(Ee+e),n}return null}function Ye(e){let n=document.createElement("style");return n.textContent=Ee+e,n}function T(e,n){let t=He(n);t?e.adoptedStyleSheets=[t]:e.prepend(Ye(n))}function we(e,n){let t=new Date(e.slice(0,10)+"T00:00:00");return isNaN(t.getTime())?"unknown":new Intl.DateTimeFormat("en-US",{year:"numeric",month:n,day:"numeric"}).format(t)}var x,I,le,ie=class extends HTMLElement{constructor(){super();w(this,I);w(this,x,void 0);this.attachShadow({mode:"open"})}connectedCallback(){let t=this.shadowRoot;T(t,`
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
    `,z(this,x,document.createElement("input")),k(this,x).type="file",k(this,x).accept=".csv,.ics,text/csv,text/calendar",k(this,x).setAttribute("aria-hidden","true"),k(this,x).tabIndex=-1,Object.assign(k(this,x).style,{position:"absolute",opacity:"0",pointerEvents:"none"}),this.append(k(this,x)),this.setAttribute("role","button"),this.setAttribute("tabindex","0"),this.addEventListener("dragover",r=>{r.preventDefault(),this.toggleAttribute("drag",!0)}),this.addEventListener("dragleave",()=>this.toggleAttribute("drag",!1)),this.addEventListener("drop",r=>{r.preventDefault(),this.toggleAttribute("drag",!1),S(this,I,le).call(this,r.dataTransfer?.files)}),this.addEventListener("click",()=>k(this,x).click()),this.addEventListener("keydown",r=>{(r.key==="Enter"||r.key===" ")&&(r.preventDefault(),k(this,x).click())}),k(this,x).addEventListener("change",()=>S(this,I,le).call(this,k(this,x).files??void 0))}};x=new WeakMap,I=new WeakSet,le=function(t){if(t)for(let r of t){let s=new FileReader;s.onload=()=>{this.dispatchEvent(new CustomEvent("rv-file",{bubbles:!0,composed:!0,detail:{name:r.name,text:s.result}}))},s.readAsText(r)}};var ce=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"})}connectedCallback(){T(this.shadowRoot,`
      :host { display: block; }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 1.25rem;
      }
    `),this.shadowRoot.innerHTML+='<div class="grid" role="list"><slot></slot></div>'}},R,de,X=class extends HTMLElement{constructor(){super();w(this,R);this.attachShadow({mode:"open"})}set data(t){this.setAttribute("name",t.label),this.setAttribute("cadence",t.cadence),this.setAttribute("toll",String(t.amount))}connectedCallback(){S(this,R,de).call(this)}attributeChangedCallback(){this.isConnected&&S(this,R,de).call(this)}};R=new WeakSet,de=function(){let t=this.shadowRoot,r=this.getAttribute("name")??"Unknown",s=this.getAttribute("cadence")??"?",a=this.getAttribute("next")??"",o=parseFloat(this.getAttribute("toll")??"0"),i=this.getAttribute("toll-unit")??"$",c=parseFloat(this.getAttribute("stability")??"1"),u=this.getAttribute("explain")??"",d=this.id||r,m=c>=.8,f=m?"stable":"irregular",h=m?"var(--rv-accent)":"var(--rv-amber)",E=i==="$"?`$${o.toFixed(2)}/yr`:`${o} ${i}`,l=a?we(a,"short"):"unknown";T(t,`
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
    `),t.innerHTML=`
      <article role="listitem" aria-label="${b(r)} \u2014 ${s}">
        <div class="stone">
          <h3 class="name">${b(r)}</h3>
          <p class="cadence">${b(s)}</p>
        </div>
        <div class="body">
          <dl>
            <div class="row">
              <dt>Next rising</dt>
              <dd>${b(l)}</dd>
            </div>
            <div class="row">
              <dt>Annual toll</dt>
              <dd class="toll-value">${b(E)}</dd>
            </div>
            <div class="row">
              <dt>Stability</dt>
              <dd><span class="stability-badge">${b(f)}</span></dd>
            </div>
          </dl>
          ${u?`<p class="explain">${b(u)}</p>`:""}
        </div>
        <div class="actions">
          <button class="btn-lay" data-key="${b(d)}">Lay to rest</button>
          <button class="btn-keep" data-key="${b(d)}">Still alive \u2014 keep</button>
        </div>
      </article>
    `,t.querySelector(".btn-lay")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-lay-to-rest",{bubbles:!0,composed:!0,detail:{key:d}}))}),t.querySelector(".btn-keep")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:d}}))})},X.observedAttributes=["name","cadence","next","toll","toll-unit","stability","explain"];var N,ue,Z=class extends HTMLElement{constructor(){super();w(this,N);this.attachShadow({mode:"open"})}connectedCallback(){S(this,N,ue).call(this)}attributeChangedCallback(){this.isConnected&&S(this,N,ue).call(this)}};N=new WeakSet,ue=function(){let t=this.shadowRoot,r=this.getAttribute("label")??"",s=this.getAttribute("date")??"",a="";if(s){let o=new Date(s.slice(0,10)+"T00:00:00").getTime()-Date.now(),i=Math.ceil(o/864e5);a=i>0?`in ${i} day${i===1?"":"s"}`:i===0?"today":"past due"}T(t,`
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
      <span class="label">${b(r)}<slot></slot></span>
      ${a?`<span class="count" aria-label="next occurrence">${b(a)}</span>`:""}
    `},Z.observedAttributes=["date","label"];var O,F,me,pe=class extends HTMLElement{constructor(){super();w(this,F);w(this,O,[]);this.attachShadow({mode:"open"})}set weekData(t){z(this,O,t),this.isConnected&&S(this,F,me).call(this)}connectedCallback(){S(this,F,me).call(this)}};O=new WeakMap,F=new WeakSet,me=function(){let t=this.shadowRoot,r=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],s=new Map;for(let u of k(this,O))s.set(`${u.day}-${u.hour}`,{label:u.label,count:u.count});T(t,`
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
    `);let a='<tr><th scope="col" class="hour-label"></th>';for(let u of r)a+=`<th scope="col">${u}</th>`;a+="</tr>";let o="";for(let u=0;u<24;u++){let d=`${String(u).padStart(2,"0")}:00`;o+=`<tr><th scope="row" class="hour-label">${d}</th>`;for(let m=0;m<7;m++){let f=s.get(`${m}-${u}`),h=f?Math.min(f.count,4):0,E=h>=2?'data-rattle="1"':"",l=f?`title="${b(f.label)}"`:"";o+=`<td class="cell" data-count="${h}" ${E} ${l} ${f?'tabindex="0"':'tabindex="-1"'} role="gridcell" aria-label="${b(f?.label??"")}"></td>`}o+="</tr>"}let i=[...s.entries()].sort(([u],[d])=>u.localeCompare(d)),c="";i.length>0&&(c=`
        <table class="text-table" aria-label="Meeting schedule text table">
          <caption>Schedule</caption>
          <thead><tr><th>Day</th><th>Hour</th><th>Meeting</th><th>Count</th></tr></thead>
          <tbody>${i.map(([d,m])=>{let[f,h]=d.split("-").map(Number);return`<tr><td>${r[f]}</td><td>${String(h).padStart(2,"0")}:00</td><td>${b(m.label)}</td><td>${m.count}</td></tr>`}).join("")}</tbody>
        </table>`),t.innerHTML=`
      <table role="grid" aria-label="Weekly meeting heatmap">
        <thead>${a}</thead>
        <tbody>${o}</tbody>
      </table>
      ${c}
    `};var H,Y,ge,fe=class extends HTMLElement{constructor(){super();w(this,Y);w(this,H,[]);this.attachShadow({mode:"open"})}set chartData(t){z(this,H,t),this.isConnected&&S(this,Y,ge).call(this)}connectedCallback(){S(this,Y,ge).call(this)}};H=new WeakMap,Y=new WeakSet,ge=function(){let t=this.shadowRoot,r=k(this,H).slice(0,8),s=Math.max(...r.map(i=>i.value),1);T(t,`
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
    `);let a=r.map(i=>{let c=i.value/s*100;return`
        <div class="bar-wrap">
          <div class="bar" role="img" aria-label="${b(i.label)}: ${i.value}"
               data-pct="${c.toFixed(2)}"></div>
          <span class="week-label">${b(i.week)}</span>
        </div>`}).join(""),o=r.map(i=>`<tr><td>${b(i.week)}</td><td>${b(i.label)}</td><td>${i.value}</td></tr>`).join("");t.innerHTML=`
      <div class="chart" role="img" aria-label="8-week load chart">${a}</div>
      <table class="text-table" aria-label="Load chart data">
        <caption>Weekly load</caption>
        <thead><tr><th>Week</th><th>Label</th><th>Value</th></tr></thead>
        <tbody>${o}</tbody>
      </table>
    `,t.querySelectorAll(".bar").forEach(i=>{i.style.height=`${i.dataset.pct??0}%`})};var U,be,_=class extends HTMLElement{constructor(){super();w(this,U);this.attachShadow({mode:"open"})}connectedCallback(){S(this,U,be).call(this)}attributeChangedCallback(){this.isConnected&&S(this,U,be).call(this)}};U=new WeakSet,be=function(){let t=this.shadowRoot,r=this.getAttribute("name")??"this subscription",s=this.getAttribute("next-date")??"",a=this.getAttribute("typical-amount")??"",o=this.getAttribute("series-key")??r,i=s?we(s,"long"):"unknown";T(t,`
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
      <h3>Lay to rest: ${b(r)}</h3>
      <p class="sub">Next charge: ${b(i)}${a?` \xB7 $${b(a)}`:""}</p>
      <fieldset>
        <legend>Cancellation checklist</legend>
        <ol>
          <li><label><input type="checkbox">Find your account in the app or website</label></li>
          <li><label><input type="checkbox">Navigate to subscriptions or billing</label></li>
          <li><label><input type="checkbox">Select <em>${b(r)}</em> and request cancellation</label></li>
          <li><label><input type="checkbox">Save the confirmation email or screenshot</label></li>
          <li><label><input type="checkbox">Check next statement to confirm no charge</label></li>
        </ol>
      </fieldset>
      <div class="actions">
        <button class="btn-ics" id="ics-btn">Download reminder .ics</button>
        <button class="btn-confirm" id="confirm-btn">Mark laid to rest</button>
        <button class="btn-keep" id="keep-btn">Still alive \u2014 keep it</button>
      </div>
    `,t.getElementById("confirm-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-confirmed-lay",{bubbles:!0,composed:!0,detail:{key:o}}))}),t.getElementById("keep-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:o}}))}),t.getElementById("ics-btn")?.addEventListener("click",()=>{let c=Ue(r,s||new Date().toISOString().slice(0,10));this.dispatchEvent(new CustomEvent("rv-ics-download",{bubbles:!0,composed:!0,detail:{key:o,icsText:c}}));let u=new Blob([c],{type:"text/calendar"}),d=URL.createObjectURL(u),m=document.createElement("a");m.href=d,m.download=`${o.replace(/\s+/g,"-")}-reminder.ics`,m.click(),URL.revokeObjectURL(d)})},_.observedAttributes=["name","next-date","typical-amount","series-key"];function b(e){return String(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Ue(e,n){let t=new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z",r=n.replace(/-/g,"");return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//EN","BEGIN:VEVENT",`UID:revenant-${t}@revenant`,`DTSTAMP:${t}`,`DTSTART;VALUE=DATE:${r}`,`SUMMARY:Check: ${e} cancelled?`,"BEGIN:VALARM","TRIGGER:-P1D","ACTION:DISPLAY",`DESCRIPTION:Verify ${e} cancellation`,"END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function he(){customElements.get("rv-dropzone")||customElements.define("rv-dropzone",ie),customElements.get("rv-crypt")||customElements.define("rv-crypt",ce),customElements.get("rv-grave")||customElements.define("rv-grave",X),customElements.get("rv-rising")||customElements.define("rv-rising",Z),customElements.get("rv-haunted-week")||customElements.define("rv-haunted-week",pe),customElements.get("rv-load-chart")||customElements.define("rv-load-chart",fe),customElements.get("rv-lay-to-rest")||customElements.define("rv-lay-to-rest",_)}function ye(e){if(!e||typeof e!="string")return"";let n=e.trim();n=n.toUpperCase();let t=["APPLE.COM/BILL ","AMZN MKTP ","PAYPAL *","GOOGLE *","POS ","ACH ","DEBIT ","CARD ","SQ *"];for(let r of t)if(n.startsWith(r)){n=n.slice(r.length).trim();break}return n=n.replace(/\s*[A-F0-9]{4,}$/,""),n=n.replace(/\s*\d{4,}$/,""),n=n.replace(/\s+/g," "),n.trim()}function Pe(e){if(e.amounts.length<2)return null;let n=e.firstAmount,t=e.lastAmount;if(Math.abs(n-t)<.01)return null;let r=(t-n)/n*100;return r>=5?{rule:"price-creep",message:`This zombie got hungrier: +${r.toFixed(1)}%`}:null}function Be(e){if(e.amounts.length<2)return null;let n=e.firstAmount;if(n>1)return null;for(let t=1;t<e.amounts.length;t++)if(e.amounts[t]>=n*3)return{rule:"risen-from-trial",message:`Rose from a free trial on ${e.dates[t]}`};return null}function Ve(e,n){for(let t of n){if(t.key===e.key||t.cadence!==e.cadence)continue;if(ee(e.key,t.key)<=2)return{rule:"duplicate-haunting",message:"Two graves, one zombie?"}}return null}function $e(e,n){let t=[],r=Be(e);if(r&&t.push(r),!r){let a=Pe(e);a&&t.push(a)}let s=Ve(e,n);return s&&t.push(s),t}he();var g=document.querySelector("main"),y=e=>String(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"),ze=e=>new Intl.DateTimeFormat("en-US",{year:"numeric",month:"short",day:"numeric"}).format(new Date(e+"T00:00:00")),p={occurrences:[],series:[],kept:new Set,laid:new Set,usedCount:0,creditCount:0,skipCount:0,isSample:!1};function ve(){g.innerHTML=`
    <section class="drop-section">
      <header class="app-header">
        <h1 class="app-title">Zombie Subscriptions</h1>
        <p class="app-lead">Drop a bank statement CSV and see every subscription as a grave.</p>
      </header>
      <rv-dropzone id="dz">Drop CSV here, or press Enter to browse</rv-dropzone>
      <p class="sample-hint">No statement handy?
        <button id="sample-btn" class="btn-ghost">Try the sample</button></p>
      <p class="privacy-note">Files never leave your device.
        CSP <code>connect-src 'none'</code> blocks all network.</p>
    </section>`,g.querySelector("rv-dropzone")?.addEventListener("rv-file",e=>{let{name:n,text:t}=e.detail;De(n,t,!1)}),g.querySelector("#sample-btn")?.addEventListener("click",()=>De("sample-bank.csv",ne(),!0))}function je(e){let n=Object.keys(e[0]),t=n.map(o=>`<option value="${y(o)}">${y(o)}</option>`).join(""),r=o=>n.find(i=>o.test(i.toLowerCase()))??n[0],s=n.flatMap(o=>e.slice(0,20).map(i=>i[o])).filter(Boolean),a=ae(s);g.innerHTML=`
    <section class="map-section">
      <h2 class="section-title">Map columns</h2>
      <form id="map-form" class="map-form" novalidate>
        <label class="field-label">Date<select id="dc" class="field-select">${t}</select></label>
        <label class="field-label">Description
          <select id="xc" class="field-select">${t}</select></label>
        <label class="field-label">Amount
          <select id="ac" class="field-select">${t}</select></label>
        <label class="field-label">Debit sign
          <select id="sg" class="field-select">
            <option value="neg">Debits are negative (\u2212150.00)</option>
            <option value="pos">Debits are positive (150.00)</option>
          </select></label>
        ${a!=="unknown"?`<p class="hint-note">Date format hint: <strong>${a}</strong></p>`:""}
        <button type="submit" class="btn-primary">Find zombies</button>
      </form></section>`,g.querySelector("#dc").value=r(/date/),g.querySelector("#xc").value=r(/desc|merchant|payee|name/),g.querySelector("#ac").value=r(/amount|amt|sum|debit|credit/),g.querySelector("#map-form")?.addEventListener("submit",o=>{o.preventDefault(),Te(e,g.querySelector("#dc").value,g.querySelector("#xc").value,g.querySelector("#ac").value,g.querySelector("#sg").value)})}function Te(e,n,t,r,s){let a=0,o=0,i=0,c=[];for(let u of e){let d=u[n]?.trim(),m=u[t]?.trim(),f=u[r]?.trim();if(!d||!m||!f){i++;continue}let h=se(d);if(!h){i++;continue}let E=te(f);if(s==="neg"?E>=0:E<=0){o++;continue}let l=ye(m);if(!l){i++;continue}c.push({label:m,key:l,date:h,amount:Math.abs(E),unit:"money",source:m}),a++}p.occurrences=c,p.usedCount=a,p.creditCount=o,p.skipCount=i,p.series=J(Q(c),ye).series,p.isSample&&p.kept.add("RENT PAYMENT"),P()}function P(){let e={};for(let l of p.series)e[l.key]=$e(l,p.series);let n=p.series.filter(l=>!p.laid.has(l.key)).sort((l,v)=>{let $=p.kept.has(l.key)?1:0,A=p.kept.has(v.key)?1:0;if($!==A)return $-A;let B=l.stability>=.8?1:0,V=v.stability>=.8?1:0;return B!==V?V-B:v.annualToll-l.annualToll}),t=n.filter(l=>!p.kept.has(l.key)).reduce((l,v)=>l+v.annualToll,0),r=p.series.filter(l=>p.laid.has(l.key)),s=r.reduce((l,v)=>l+v.annualToll,0),a="",o="";for(let l of p.occurrences)(!a||l.date<a)&&(a=l.date),(!o||l.date>o)&&(o=l.date);let[i,c]=a.split("-").map(Number),[u,d]=o.split("-").map(Number),m=a&&o?Math.max(1,(u-i)*12+(d-c)+1):0,f=n.map(l=>{let $=(e[l.key]??[]).map(V=>`<span class="finding-chip">${y(V.message)}</span>`).join(""),A=p.kept.has(l.key)?" grave-kept":"",B=$?`<div class="findings-row">${$}</div>`:"";return`<div class="grave-item"><rv-grave id="${y(l.key)}" name="${y(l.label)}"
      cadence="${y(l.cadence)}" next="${y(l.nextDate)}" toll="${l.annualToll.toFixed(2)}"
      toll-unit="$" stability="${l.stability.toFixed(3)}" explain="${y(l.explain)}"
      class="grave-card${A}"></rv-grave>${B}</div>`}).join(""),h=new Date().toISOString().slice(0,10),E=n.filter(l=>!p.kept.has(l.key)&&l.nextDate>h).slice(0,4).map(l=>`<rv-rising date="${y(l.nextDate)}" label="${y(l.label)}"></rv-rising>`).join("");g.innerHTML=`
    <header class="crypt-header">
      <div class="crypt-title-row">
        <h1 class="app-title">Zombie Subscriptions</h1>
        <button id="back-btn" class="btn-ghost">\u2190 Load another file</button>
      </div>
      <div class="crypt-stats">
        <span class="stat-pill stat-graves">
          ${n.length} grave${n.length!==1?"s":""} rising</span>
        <span class="stat-pill stat-toll">$${t.toFixed(2)}/yr</span>
        <span class="stat-pill stat-span">${m} month${m!==1?"s":""} of data</span>
      </div>
      ${E?`<div class="rising-chips">${E}</div>`:""}
      <p class="row-counts">Rows: ${p.usedCount} used \xB7 ${p.creditCount} credits \xB7
        ${p.skipCount} unparseable</p>
      <p class="cr-cite">C&amp;R Research 2022: consumers underestimate subscription spending
        by 155% ($86 estimated vs $219 actual).
        <a href="https://www.crresearch.com/blog/subscription-service-statistics-and-costs/"
          target="_blank" rel="noopener">Source</a></p>
    </header>
    <rv-crypt id="crypt">${f}</rv-crypt>
    ${r.length>0?`<section class="laid-section">
      <h3 class="laid-title">\u26B0 Laid to rest \u2014 $${s.toFixed(2)}/yr freed</h3>
      <ul class="laid-list">${r.map(l=>`<li>${y(l.label)}</li>`).join("")}</ul>
    </section>`:""}`,g.addEventListener("rv-lay-to-rest",l=>{let v=l.detail.key,$=p.series.find(A=>A.key===v);$&&Ge($)},{once:!1}),g.addEventListener("rv-keep",l=>{let v=l.detail.key;p.kept.has(v)?p.kept.delete(v):p.kept.add(v),P()}),g.querySelector("#back-btn")?.addEventListener("click",()=>{Object.assign(p,{occurrences:[],series:[],usedCount:0,creditCount:0,skipCount:0,isSample:!1}),p.kept.clear(),p.laid.clear(),ve()})}function Ge(e){let n=L(e.nextDate,-3);g.innerHTML=`
    <section class="ltr-section">
      <button id="ltr-back" class="btn-ghost">\u2190 Back to graveyard</button>
      <rv-lay-to-rest name="${y(e.label)}" next-date="${y(e.nextDate)}"
        typical-amount="${e.typicalAmount.toFixed(2)}" series-key="${y(e.key)}">
      </rv-lay-to-rest>
      <p class="reminder-note">Reminder set for <strong>${y(ze(n))}</strong>
        \u2014 3 days before the next charge.</p>
    </section>`,g.querySelector("#ltr-back")?.addEventListener("click",()=>P()),g.addEventListener("rv-confirmed-lay",t=>{let r=t.detail.key;p.laid.add(r),p.kept.delete(r),P()},{once:!0}),g.addEventListener("rv-ics-download",t=>{let{key:r,icsText:s}=t.detail,a=oe({summary:`Verify ${e.label} cancelled`,date:n,alarmOffset:0}),o=document.createElement("a");o.href=URL.createObjectURL(new Blob([a],{type:"text/calendar"})),o.download=`${r.replace(/\s+/g,"-")}-reminder.ics`,o.click()},{once:!0}),g.addEventListener("rv-keep",t=>{p.kept.add(t.detail.key),P()},{once:!0})}function De(e,n,t){let r=n.split(`
`).filter(s=>!s.trimStart().startsWith("#")).join(`
`);try{let s=re(r);if(!s.length){Ce("No data found in file \u2014 is it a valid CSV?");return}p.isSample=t,t?Te(s,"Date","Description","Amount","pos"):je(s)}catch(s){Ce("Could not parse CSV: "+String(s))}}function Ce(e){g.innerHTML=`<section class="error-section">
    <p class="error-msg">${y(e)}</p>
    <button id="eb" class="btn-ghost">\u2190 Try again</button></section>`,g.querySelector("#eb")?.addEventListener("click",()=>ve())}ve();
