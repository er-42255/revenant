var Z=(e,n,t)=>{if(!n.has(e))throw TypeError("Cannot "+t)};var x=(e,n,t)=>(Z(e,n,"read from private field"),t?t.call(e):n.get(e)),E=(e,n,t)=>{if(n.has(e))throw TypeError("Cannot add the same private member more than once");n instanceof WeakSet?n.add(e):n.set(e,t)},U=(e,n,t,r)=>(Z(e,n,"write to private field"),r?r.call(e,t):n.set(e,t),t);var k=(e,n,t)=>(Z(e,n,"access private method"),t);var we=[31,28,31,30,31,30,31,31,30,31,30,31];function A(e){return e%4===0&&e%100!==0||e%400===0}function B(e,n){return n===1&&A(e)?29:we[n]}function V(e){let[n,t,r]=e.split("-").map(Number),s=0;if(n>=1970)for(let a=1970;a<n;a++)s+=A(a)?366:365;else for(let a=n;a<1970;a++)s-=A(a)?366:365;for(let a=0;a<t-1;a++)s+=B(n,a);return s+=r,s}function he(e){let n=1970,t=e;if(t>=0)for(;t>0;){let a=A(n)?366:365;if(t>=a)t-=a,n++;else break}else for(;t<0;){n--;let a=A(n)?366:365;t+=a}let r=0;for(;r<12&&t>B(n,r);)t-=B(n,r),r++;let s=t;return`${n}-${String(r+1).padStart(2,"0")}-${String(s).padStart(2,"0")}`}function T(e,n){return he(V(e)+n)}function z(e,n){let[t,r,s]=e.split("-").map(Number),a=r+n,o=t;for(;a>12;)a-=12,o++;for(;a<1;)a+=12,o--;let i=B(o,a-1),d=Math.min(s,i);return`${o}-${String(a).padStart(2,"0")}-${String(d).padStart(2,"0")}`}function G(e,n){return V(n)-V(e)}function _(e,n){let t={};for(let r of e)n?.has(r.key)||(t[r.key]||(t[r.key]=[]),t[r.key].push(r));return t}var $e=[{name:"weekly",periodDays:7,tolerance:1},{name:"biweekly",periodDays:14,tolerance:1},{name:"fourweekly",periodDays:28,tolerance:2},{name:"monthly",periodDays:30,tolerance:3,monthStep:1},{name:"quarterly",periodDays:91,tolerance:4,monthStep:3},{name:"yearly",periodDays:365,tolerance:5,monthStep:12}];function De(e,n){if(e.length<2)return 0;if(n.monthStep){let t=1;for(let r=1;r<e.length;r++){let s=z(e[0],n.monthStep*r);Math.abs(G(s,e[r]))<=n.tolerance&&t++}return t/e.length}else{let t=[];for(let s=1;s<e.length;s++)t.push(G(e[s-1],e[s]));let r=0;for(let s of t)Math.abs(s-n.periodDays)<=n.tolerance&&r++;return r/t.length}}function Ce(e,n){if(e.length===0)return"";let t=e[e.length-1];return n.monthStep?z(e[0],n.monthStep*e.length):T(t,n.periodDays)}function Ae(e){if(e.length===0)return 0;if(e.every(s=>s===e[0]))return 1;let n=e.reduce((s,a)=>s+a,0)/e.length,t=e.reduce((s,a)=>s+(a-n)**2,0)/e.length,r=Math.sqrt(t);return r===0?1:n===0?0:Math.max(0,1-r/n)}function Te(e){return[...e].sort()}function ye(e){if(e.length<2)return null;let n=Te(e.map(c=>c.date)),t=e.sort((c,u)=>c.date.localeCompare(u.date)).map(c=>c.amount),r=null;for(let c of $e){let u=De(n,c);u>=.75&&(!r||u>r.regularity)&&(r={cfg:c,regularity:u})}if(!r)return null;let s=r.cfg,a=Math.min(...t),o=Math.max(...t),i=(a+o)/2,d=s.name==="weekly"?52:s.name==="biweekly"?26:s.name==="fourweekly"?13:s.name==="monthly"?12:s.name==="quarterly"?4:1;return{key:e[0].key,label:e[0].label,cadence:s.name,dates:n,amounts:t,regularity:r.regularity,nextDate:Ce(n,s),typicalAmount:i,firstAmount:t[0],lastAmount:t[t.length-1],periodsPerYear:d,annualToll:i*d,stability:Ae(t),explain:`rose ${n.length} times, every ${s.name} (\xB1${s.tolerance} days), ${Math.round(r.regularity*100)}% regular`}}function K(e,n){let t=[],r=[],s=[];for(let[a,o]of Object.entries(e)){if(o.length<2){s.push(a);continue}let i=ye(o);i?t.push(i):r.push(a)}return{series:t,skipped:r,singles:s}}function Q(e,n){let t=e.length,r=n.length,s=Array(t+1).fill(null).map(()=>Array(r+1).fill(0));for(let a=0;a<=t;a++)s[a][0]=a;for(let a=0;a<=r;a++)s[0][a]=a;for(let a=1;a<=t;a++)for(let o=1;o<=r;o++)e[a-1]===n[o-1]?s[a][o]=s[a-1][o-1]:s[a][o]=1+Math.min(s[a-1][o],s[a][o-1],s[a-1][o-1]);return s[t][r]}function J(e){if(!e||typeof e!="string")return 0;let n=e.trim(),t=!1;n.startsWith("(")&&n.endsWith(")")?(t=!0,n=n.slice(1,-1)):n.startsWith("-")?(t=!0,n=n.slice(1)):n.startsWith("+")&&(n=n.slice(1)),n=n.replace(/[\s$€£¥₹₽₩₪₦₱₨₡₵₴₸₹₺₼₾฿₿₱฿¢¤]/g,"");let r=n.match(/[\d.,]/g);if(!r)return t?-0:0;let s=r.join(""),a=s.lastIndexOf(","),o=s.lastIndexOf("."),i=Math.max(a,o),d=s;if(i>-1){let u=s.length-i-1,l=i;if(u===2||u===3){let m=s[i],g=m===","?".":",";d=s.replace(new RegExp("\\"+g,"g"),""),d=d.replace(m,".")}else d=s.replace(/[,.]/g,"")}let c=parseFloat(d);return t?-c:c}function ee(e,n){let t=n?.delimiter||",",r=Me(e,t);if(r.length===0)return[];let s=n?.headers||r[0];return(n?.headers?r:r.slice(1)).map(o=>{let i={};for(let d=0;d<s.length;d++)i[s[d]]=o[d]||"";return i})}function Me(e,n){let t=[],r=[],s="",a=!1,o=0;for(;o<e.length;){let i=e[o];if(i==='"')if(a&&e[o+1]==='"'){s+='"',o+=2;continue}else{a=!a,o++;continue}if(i===n&&!a){r.push(s),s="",o++;continue}if((i===`
`||i==="\r")&&!a){(s||r.length>0)&&(r.push(s),r.some(d=>d)&&t.push(r),r=[],s=""),i==="\r"&&e[o+1]===`
`?o+=2:o++;continue}s+=i,o++}return(s||r.length>0)&&(r.push(s),r.some(i=>i)&&t.push(r)),t}function te(e,n){if(!e)return null;if(e=e.trim(),/^\d{4}-\d{2}-\d{2}$/.test(e)){let[s,a,o]=e.split("-").map(Number);return $(s,a,o)?e:null}let t=[];if(e.includes("-")?t=e.split("-"):e.includes("/")?t=e.split("/"):e.includes(".")&&(t=e.split(".")),t.length!==3)return null;let r=t.map(Number).filter(s=>!isNaN(s));if(r.length!==3)return null;if(t[0].length===4){let s=r[0],a=r[1],o=r[2];if(a>=1&&a<=12&&$(s,a,o))return D(s,a,o);if(o>=1&&o<=12&&$(s,o,a))return D(s,o,a)}else if(t[2].length===4){let s=r[2],a=r[0],o=r[1];if(n==="mdy"){if(a>=1&&a<=12&&$(s,a,o))return D(s,a,o)}else if(n==="dmy"){if(o>=1&&o<=12&&$(s,o,a))return D(s,o,a)}else{if(a>12&&o>=1&&o<=12&&$(s,o,a))return D(s,o,a);if(o>12&&a>=1&&a<=12&&$(s,a,o))return D(s,a,o);if(a>=1&&a<=12&&$(s,a,o))return D(s,a,o)}}return null}function $(e,n,t){if(n<1||n>12||t<1)return!1;let r=[31,28,31,30,31,30,31,31,30,31,30,31],s=e%4===0&&e%100!==0||e%400===0,a=n===2&&s?29:r[n-1];return t<=a}function D(e,n,t){return`${e}-${String(n).padStart(2,"0")}-${String(t).padStart(2,"0")}`}function ne(e){for(let n of e){let t=n.split(/[-/.]/).map(Number);if(t.length===3){let r=t[0],s=t[1];if(r>12)return"dmy";if(s>12)return"mdy"}}return"unknown"}function re(e){return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//Reminder//EN","BEGIN:VEVENT",`SUMMARY:${e.summary}`,`DTSTART:${ve(e.date)}`,`DTEND:${ve(Le(e.date))}`,"BEGIN:VALARM","ACTION:DISPLAY",`TRIGGER:-PT${e.alarmOffset||0}M`,"DESCRIPTION:Reminder","END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function ve(e){if(!e)return"";let[n,t,r]=e.split("-");return`${n}${t}${r}`}function Le(e){let[n,t,r]=e.split("-").map(Number),s=new Date(n,t-1,r+1);return`${s.getFullYear()}-${String(s.getMonth()+1).padStart(2,"0")}-${String(s.getDate()).padStart(2,"0")}`}var xe=`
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
`;function Re(e){if(typeof CSSStyleSheet<"u"&&"replaceSync"in CSSStyleSheet.prototype){let n=new CSSStyleSheet;return n.replaceSync(xe+e),n}return null}function Ie(e){let n=document.createElement("style");return n.textContent=xe+e,n}function C(e,n){let t=Re(n);t?e.adoptedStyleSheets=[t]:e.prepend(Ie(n))}var v,M,ae,se=class extends HTMLElement{constructor(){super();E(this,M);E(this,v,void 0);this.attachShadow({mode:"open"})}connectedCallback(){let t=this.shadowRoot;C(t,`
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
    `,U(this,v,document.createElement("input")),x(this,v).type="file",x(this,v).accept=".csv,.ics,text/csv,text/calendar",x(this,v).setAttribute("aria-hidden","true"),x(this,v).tabIndex=-1,Object.assign(x(this,v).style,{position:"absolute",opacity:"0",pointerEvents:"none"}),this.append(x(this,v)),this.setAttribute("role","button"),this.setAttribute("tabindex","0"),this.addEventListener("dragover",r=>{r.preventDefault(),this.toggleAttribute("drag",!0)}),this.addEventListener("dragleave",()=>this.toggleAttribute("drag",!1)),this.addEventListener("drop",r=>{r.preventDefault(),this.toggleAttribute("drag",!1),k(this,M,ae).call(this,r.dataTransfer?.files)}),this.addEventListener("click",()=>x(this,v).click()),this.addEventListener("keydown",r=>{(r.key==="Enter"||r.key===" ")&&(r.preventDefault(),x(this,v).click())}),x(this,v).addEventListener("change",()=>k(this,M,ae).call(this,x(this,v).files??void 0))}};v=new WeakMap,M=new WeakSet,ae=function(t){if(t)for(let r of t){let s=new FileReader;s.onload=()=>{this.dispatchEvent(new CustomEvent("rv-file",{bubbles:!0,composed:!0,detail:{name:r.name,text:s.result}}))},s.readAsText(r)}};var oe=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"})}connectedCallback(){C(this.shadowRoot,`
      :host { display: block; }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 1.25rem;
      }
    `),this.shadowRoot.innerHTML+='<div class="grid" role="list"><slot></slot></div>'}},L,ie,j=class extends HTMLElement{constructor(){super();E(this,L);this.attachShadow({mode:"open"})}set data(t){this.setAttribute("name",t.label),this.setAttribute("cadence",t.cadence),this.setAttribute("toll",String(t.amount))}connectedCallback(){k(this,L,ie).call(this)}attributeChangedCallback(){this.isConnected&&k(this,L,ie).call(this)}};L=new WeakSet,ie=function(){let t=this.shadowRoot,r=this.getAttribute("name")??"Unknown",s=this.getAttribute("cadence")??"?",a=this.getAttribute("next")??"",o=parseFloat(this.getAttribute("toll")??"0"),i=this.getAttribute("toll-unit")??"$",d=parseFloat(this.getAttribute("stability")??"1"),c=this.getAttribute("explain")??"",u=this.id||r,l=d>=.8,m=l?"stable":"irregular",g=l?"var(--rv-accent)":"var(--rv-amber)",y=i==="$"?`$${o.toFixed(2)}/yr`:`${o} ${i}`,S=a?new Intl.DateTimeFormat(void 0,{year:"numeric",month:"short",day:"numeric"}).format(new Date(a+"T00:00:00")):"unknown";C(t,`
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
    `),t.innerHTML=`
      <article role="listitem" aria-label="${f(r)} \u2014 ${s}">
        <div class="stone">
          <h3 class="name">${f(r)}</h3>
          <p class="cadence">${f(s)}</p>
        </div>
        <div class="body">
          <dl>
            <div class="row">
              <dt>Next rising</dt>
              <dd>${f(S)}</dd>
            </div>
            <div class="row">
              <dt>Annual toll</dt>
              <dd class="toll-value">${f(y)}</dd>
            </div>
            <div class="row">
              <dt>Stability</dt>
              <dd><span class="stability-badge">${f(m)}</span></dd>
            </div>
          </dl>
          ${c?`<p class="explain">${f(c)}</p>`:""}
        </div>
        <div class="actions">
          <button class="btn-lay" data-key="${f(u)}">Lay to rest</button>
          <button class="btn-keep" data-key="${f(u)}">Still alive \u2014 keep</button>
        </div>
      </article>
    `,t.querySelector(".btn-lay")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-lay-to-rest",{bubbles:!0,composed:!0,detail:{key:u}}))}),t.querySelector(".btn-keep")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:u}}))})},j.observedAttributes=["name","cadence","next","toll","toll-unit","stability","explain"];var R,le,q=class extends HTMLElement{constructor(){super();E(this,R);this.attachShadow({mode:"open"})}connectedCallback(){k(this,R,le).call(this)}attributeChangedCallback(){this.isConnected&&k(this,R,le).call(this)}};R=new WeakSet,le=function(){let t=this.shadowRoot,r=this.getAttribute("label")??"",s=this.getAttribute("date")??"",a="";if(s){let o=new Date(s+"T00:00:00").getTime()-Date.now(),i=Math.ceil(o/864e5);a=i>0?`in ${i} day${i===1?"":"s"}`:i===0?"today":"past due"}C(t,`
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
      <span class="label">${f(r)}<slot></slot></span>
      ${a?`<span class="count" aria-label="next occurrence">${f(a)}</span>`:""}
    `},q.observedAttributes=["date","label"];var I,N,de,ce=class extends HTMLElement{constructor(){super();E(this,N);E(this,I,[]);this.attachShadow({mode:"open"})}set weekData(t){U(this,I,t),this.isConnected&&k(this,N,de).call(this)}connectedCallback(){k(this,N,de).call(this)}};I=new WeakMap,N=new WeakSet,de=function(){let t=this.shadowRoot,r=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],s=new Map;for(let c of x(this,I))s.set(`${c.day}-${c.hour}`,{label:c.label,count:c.count});C(t,`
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
    `);let a='<tr><th scope="col" class="hour-label"></th>';for(let c of r)a+=`<th scope="col">${c}</th>`;a+="</tr>";let o="";for(let c=0;c<24;c++){let u=`${String(c).padStart(2,"0")}:00`;o+=`<tr><th scope="row" class="hour-label">${u}</th>`;for(let l=0;l<7;l++){let m=s.get(`${l}-${c}`),g=m?Math.min(m.count,4):0,y=g>=2?'data-rattle="1"':"",S=m?`title="${f(m.label)}"`:"";o+=`<td class="cell" data-count="${g}" ${y} ${S} ${m?'tabindex="0"':'tabindex="-1"'} role="gridcell" aria-label="${f(m?.label??"")}"></td>`}o+="</tr>"}let i=[...s.entries()].sort(([c],[u])=>c.localeCompare(u)),d="";i.length>0&&(d=`
        <table class="text-table" aria-label="Meeting schedule text table">
          <caption>Schedule</caption>
          <thead><tr><th>Day</th><th>Hour</th><th>Meeting</th><th>Count</th></tr></thead>
          <tbody>${i.map(([u,l])=>{let[m,g]=u.split("-").map(Number);return`<tr><td>${r[m]}</td><td>${String(g).padStart(2,"0")}:00</td><td>${f(l.label)}</td><td>${l.count}</td></tr>`}).join("")}</tbody>
        </table>`),t.innerHTML=`
      <table role="grid" aria-label="Weekly meeting heatmap">
        <thead>${a}</thead>
        <tbody>${o}</tbody>
      </table>
      ${d}
    `};var O,F,pe,ue=class extends HTMLElement{constructor(){super();E(this,F);E(this,O,[]);this.attachShadow({mode:"open"})}set chartData(t){U(this,O,t),this.isConnected&&k(this,F,pe).call(this)}connectedCallback(){k(this,F,pe).call(this)}};O=new WeakMap,F=new WeakSet,pe=function(){let t=this.shadowRoot,r=x(this,O).slice(0,8),s=Math.max(...r.map(i=>i.value),1);C(t,`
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
    `);let a=r.map(i=>{let d=i.value/s*100;return`
        <div class="bar-wrap">
          <div class="bar" role="img" aria-label="${f(i.label)}: ${i.value}"
               style="height:${d}%"></div>
          <span class="week-label">${f(i.week)}</span>
        </div>`}).join(""),o=r.map(i=>`<tr><td>${f(i.week)}</td><td>${f(i.label)}</td><td>${i.value}</td></tr>`).join("");t.innerHTML=`
      <div class="chart" role="img" aria-label="8-week load chart">${a}</div>
      <table class="text-table" aria-label="Load chart data">
        <caption>Weekly load</caption>
        <thead><tr><th>Week</th><th>Label</th><th>Value</th></tr></thead>
        <tbody>${o}</tbody>
      </table>
    `};var H,me,W=class extends HTMLElement{constructor(){super();E(this,H);this.attachShadow({mode:"open"})}connectedCallback(){k(this,H,me).call(this)}attributeChangedCallback(){this.isConnected&&k(this,H,me).call(this)}};H=new WeakSet,me=function(){let t=this.shadowRoot,r=this.getAttribute("name")??"this subscription",s=this.getAttribute("next-date")??"",a=this.getAttribute("typical-amount")??"",o=this.getAttribute("series-key")??r,i=s?new Intl.DateTimeFormat(void 0,{year:"numeric",month:"long",day:"numeric"}).format(new Date(s+"T00:00:00")):"unknown";C(t,`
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
      <h3>Lay to rest: ${f(r)}</h3>
      <p class="sub">Next charge: ${f(i)}${a?` \xB7 $${f(a)}`:""}</p>
      <fieldset>
        <legend>Cancellation checklist</legend>
        <ol>
          <li><label><input type="checkbox">Find your account in the app or website</label></li>
          <li><label><input type="checkbox">Navigate to subscriptions or billing</label></li>
          <li><label><input type="checkbox">Select <em>${f(r)}</em> and request cancellation</label></li>
          <li><label><input type="checkbox">Save the confirmation email or screenshot</label></li>
          <li><label><input type="checkbox">Check next statement to confirm no charge</label></li>
        </ol>
      </fieldset>
      <div class="actions">
        <button class="btn-ics" id="ics-btn">Download reminder .ics</button>
        <button class="btn-confirm" id="confirm-btn">Mark laid to rest</button>
        <button class="btn-keep" id="keep-btn">Still alive \u2014 keep it</button>
      </div>
    `,t.getElementById("confirm-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-confirmed-lay",{bubbles:!0,composed:!0,detail:{key:o}}))}),t.getElementById("keep-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:o}}))}),t.getElementById("ics-btn")?.addEventListener("click",()=>{let d=Ne(r,s||new Date().toISOString().slice(0,10));this.dispatchEvent(new CustomEvent("rv-ics-download",{bubbles:!0,composed:!0,detail:{key:o,icsText:d}}));let c=new Blob([d],{type:"text/calendar"}),u=URL.createObjectURL(c),l=document.createElement("a");l.href=u,l.download=`${o.replace(/\s+/g,"-")}-reminder.ics`,l.click(),URL.revokeObjectURL(u)})},W.observedAttributes=["name","next-date","typical-amount","series-key"];function f(e){return String(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Ne(e,n){let t=new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z",r=n.replace(/-/g,"");return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//EN","BEGIN:VEVENT",`UID:revenant-${t}@revenant`,`DTSTAMP:${t}`,`DTSTART;VALUE=DATE:${r}`,`SUMMARY:Check: ${e} cancelled?`,"BEGIN:VALARM","TRIGGER:-P1D","ACTION:DISPLAY",`DESCRIPTION:Verify ${e} cancellation`,"END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function ge(){customElements.get("rv-dropzone")||customElements.define("rv-dropzone",se),customElements.get("rv-crypt")||customElements.define("rv-crypt",oe),customElements.get("rv-grave")||customElements.define("rv-grave",j),customElements.get("rv-rising")||customElements.define("rv-rising",q),customElements.get("rv-haunted-week")||customElements.define("rv-haunted-week",ce),customElements.get("rv-load-chart")||customElements.define("rv-load-chart",ue),customElements.get("rv-lay-to-rest")||customElements.define("rv-lay-to-rest",W)}function fe(e){if(!e||typeof e!="string")return"";let n=e.trim();n=n.toUpperCase();let t=["APPLE.COM/BILL ","AMZN MKTP ","PAYPAL *","GOOGLE *","POS ","ACH ","DEBIT ","CARD ","SQ *"];for(let r of t)if(n.startsWith(r)){n=n.slice(r.length).trim();break}return n=n.replace(/\s*[A-F0-9]{4,}$/,""),n=n.replace(/\s*\d{4,}$/,""),n=n.replace(/\s+/g," "),n.trim()}function Oe(e){if(e.amounts.length<2)return null;let n=e.firstAmount,t=e.lastAmount;if(Math.abs(n-t)<.01)return null;let r=(t-n)/n*100;return r>=5?{rule:"price-creep",message:`This zombie got hungrier: +${r.toFixed(1)}%`}:null}function Fe(e){if(e.amounts.length<2)return null;let n=e.firstAmount;if(n>1)return null;for(let t=1;t<e.amounts.length;t++)if(e.amounts[t]>=n*3)return{rule:"risen-from-trial",message:`Rose from a free trial on ${e.dates[t]}`};return null}function He(e,n){for(let t of n){if(t.key===e.key||t.cadence!==e.cadence)continue;if(Q(e.key,t.key)<=2)return{rule:"duplicate-haunting",message:"Two graves, one zombie?"}}return null}function ke(e,n){let t=[],r=Oe(e);r&&t.push(r);let s=Fe(e);s&&t.push(s);let a=He(e,n);return a&&t.push(a),t}function Ye(){let e=["# SYNTHETIC SAMPLE \u2014 FICTIONAL MERCHANTS","Date,Description,Amount"],n=new Date(2026,0,1),t=[{n:"MOONLIT STREAMING",c:"m",d:15,a:[12.99,13.49,13.99,14.49,14.99,15.49,15.99,16.49,16.99,17.49,17.99,17.99,17.99,17.99]},{n:"CRYPTCLOUD STORAGE",c:"m",d:5,a:8.99},{n:"BATWING FITNESS",c:"m",d:1,a:[1,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99]},{n:"GHOUL GAZETTE",c:"y",d:20,a:49.99},{n:"HEXBOX MUSIC",c:"m",d:10,a:9.99},{n:"HEXBOX MUSIX",c:"m",d:10,a:9.99}];for(let r=0;r<14;r++){let s=new Date(n);s.setMonth(s.getMonth()+r);for(let d of t)if(d.c==="m"){let c=new Date(s.getFullYear(),s.getMonth(),d.d),u=Array.isArray(d.a)?d.a[r]:d.a;e.push(`${X(c)},"${d.n}",${u.toFixed(2)}`)}else if(d.c==="y"&&s.getMonth()===0){let c=new Date(s.getFullYear(),0,d.d);e.push(`${X(c)},"${d.n}",${d.a.toFixed(2)}`)}let a=new Date(s.getFullYear(),s.getMonth(),1);e.push(`${X(a)},RENT PAYMENT,-1500.00`);let o=[5,12,19,26],i=[120,150,90,110,140,130];for(let d=0;d<4;d++){let c=new Date(s.getFullYear(),s.getMonth(),o[d]),u=i[(r*4+d)%6];e.push(`${X(c)},"GROCERY MARKET CHAIN",-${u}.00`)}}return e.join(`
`)}function X(e){let n=String(e.getMonth()+1).padStart(2,"0"),t=String(e.getDate()).padStart(2,"0");return`${n}/${t}/${e.getFullYear()}`}var p={rows:[],occurrences:[],series:[],kept:new Set,laid:new Set,usedCount:0,creditCount:0,skipCount:0};ge();var b=document.querySelector("main");function P(e){b.innerHTML=e}function be(){P(`
    <section class="drop-section">
      <header class="app-header">
        <h1 class="app-title">Zombie Subscriptions</h1>
        <p class="app-lead">Drop a bank statement CSV and see every subscription
          as a grave \u2014 what it costs, when it rises next, and how to lay it to rest.</p>
      </header>
      <rv-dropzone id="dropzone">Drop CSV here, or press Enter to browse</rv-dropzone>
      <p class="sample-hint">
        No statement handy?
        <button id="sample-btn" class="btn-ghost">Try the sample</button>
      </p>
      <p class="privacy-note">
        Files never leave your device. CSP <code>connect-src 'none'</code> blocks all network.
      </p>
    </section>
  `),b.querySelector("rv-dropzone")?.addEventListener("rv-file",e=>{let{name:n,text:t}=e.detail;Ee(n,t)}),b.querySelector("#sample-btn")?.addEventListener("click",()=>{Ee("sample-bank.csv",Ye())})}function Pe(e){let n=Object.keys(e[0]),t=n.map(c=>`<option value="${h(c)}">${h(c)}</option>`).join(""),r=n.flatMap(c=>e.slice(0,20).map(u=>u[c])),s=ne(r.filter(Boolean)),a=c=>n.find(u=>c.test(u.toLowerCase()))??n[0],o=a(/date/),i=a(/desc|merchant|payee|name/),d=a(/amount|amt|sum|debit|credit/);P(`
    <section class="map-section">
      <h2 class="section-title">Map columns</h2>
      <p class="section-lead">Tell us which columns hold the date, merchant, and amount.</p>
      <form id="map-form" class="map-form" novalidate>
        <label class="field-label">Date column
          <select id="date-col" class="field-select">${t}</select>
        </label>
        <label class="field-label">Description column
          <select id="desc-col" class="field-select">${t}</select>
        </label>
        <label class="field-label">Amount column
          <select id="amt-col" class="field-select">${t}</select>
        </label>
        <label class="field-label">Debit sign convention
          <select id="sign" class="field-select">
            <option value="neg">Debits are negative (\u2212150.00)</option>
            <option value="pos">Debits are positive (150.00)</option>
          </select>
        </label>
        ${s!=="unknown"?ze(s):""}
        <button type="submit" class="btn-primary">Find zombies</button>
      </form>
    </section>
  `),b.querySelector("#date-col").value=o,b.querySelector("#desc-col").value=i,b.querySelector("#amt-col").value=d,b.querySelector("#map-form")?.addEventListener("submit",c=>{c.preventDefault();let u=b.querySelector("#date-col").value,l=b.querySelector("#desc-col").value,m=b.querySelector("#amt-col").value,g=b.querySelector("#sign").value;Ue(e,u,l,m,g)})}function Ue(e,n,t,r,s){let a=0,o=0,i=0,d=[];for(let c of e){let u=c[n]?.trim(),l=c[t]?.trim(),m=c[r]?.trim();if(!u||!l||!m){i++;continue}let g=te(u);if(!g){i++;continue}let y=J(m);if(!(s==="neg"?y<0:y>0)){o++;continue}let w=fe(l);if(!w){i++;continue}d.push({label:l,key:w,date:g,amount:Math.abs(y),unit:"money",source:l}),a++}p.occurrences=d,p.usedCount=a,p.creditCount=o,p.skipCount=i,Be()}function Be(){let e=_(p.occurrences);p.series=K(e,fe).series,Y()}function Y(){let e={};for(let l of p.series)e[l.key]=ke(l,p.series);let n=p.series.filter(l=>!p.laid.has(l.key)).sort((l,m)=>{let g=p.kept.has(l.key)?1:0,y=p.kept.has(m.key)?1:0;if(g!==y)return g-y;let S=l.stability>=.8?1:0,w=m.stability>=.8?1:0;return S!==w?w-S:m.annualToll-l.annualToll}),t=n.filter(l=>!p.kept.has(l.key)).reduce((l,m)=>l+m.annualToll,0),r=p.series.filter(l=>p.laid.has(l.key)),s=r.reduce((l,m)=>l+m.annualToll,0),a="",o="";for(let l of p.occurrences)(!a||l.date<a)&&(a=l.date),(!o||l.date>o)&&(o=l.date);let i=a&&o?qe(a,o):0,d=n.map(l=>{let m=p.kept.has(l.key),g=e[l.key]??[],y=g.map(w=>`<span class="finding-chip">${h(w.message)}</span>`).join(""),S=m?" grave-kept":"";return`
      <rv-grave
        id="${h(l.key)}"
        name="${h(l.label)}"
        cadence="${h(l.cadence)}"
        next="${h(l.nextDate)}"
        toll="${l.annualToll.toFixed(2)}"
        toll-unit="$"
        stability="${l.stability.toFixed(3)}"
        explain="${h(l.explain)}"
        class="grave-card${S}"
      ></rv-grave>
      ${g.length>0?je(l.key,y):""}
    `}).join(""),c=r.length>0?`
    <section class="laid-section">
      <h3 class="laid-title">\u26B0 Laid to rest \u2014 $${s.toFixed(2)}/yr freed</h3>
      <ul class="laid-list">
        ${r.map(l=>`<li>${h(l.label)}</li>`).join("")}
      </ul>
    </section>
  `:"",u=Ge(n);P(`
    <header class="crypt-header">
      <div class="crypt-title-row">
        <h1 class="app-title">Zombie Subscriptions</h1>
        <button id="back-btn" class="btn-ghost">\u2190 Load another file</button>
      </div>
      <div class="crypt-stats">
        <span class="stat-pill stat-graves">
          ${n.length} grave${n.length!==1?"s":""} rising
        </span>
        <span class="stat-pill stat-toll">$${t.toFixed(2)}/yr</span>
        <span class="stat-pill stat-span">
          ${i} month${i!==1?"s":""} of data
        </span>
      </div>
      ${u}
      <p class="row-counts">
        Rows: ${p.usedCount} used \xB7 ${p.creditCount} credits \xB7
        ${p.skipCount} unparseable
      </p>
      <p class="cr-cite">
        C&amp;R Research 2022: consumers underestimate subscription spending
        by 155% ($86 estimated vs $219 actual).
        <a href="https://www.crresearch.com/blog/subscription-service-statistics-and-costs/"
          target="_blank" rel="noopener">Source</a>
      </p>
    </header>
    <rv-crypt id="crypt">
      ${d}
    </rv-crypt>
    ${c}
  `),b.addEventListener("rv-lay-to-rest",l=>{let m=l.detail.key,g=p.series.find(y=>y.key===m);g&&Ve(g)},{once:!1}),b.addEventListener("rv-keep",l=>{let m=l.detail.key;p.kept.has(m)?p.kept.delete(m):p.kept.add(m),Y()}),b.querySelector("#back-btn")?.addEventListener("click",()=>{p.rows=[],p.occurrences=[],p.series=[],p.kept.clear(),p.laid.clear(),p.usedCount=0,p.creditCount=0,p.skipCount=0,be()})}function Ve(e){let n=T(e.nextDate,-3);P(`
    <section class="ltr-section">
      <button id="ltr-back" class="btn-ghost">\u2190 Back to graveyard</button>
      <rv-lay-to-rest
        name="${h(e.label)}"
        next-date="${h(e.nextDate)}"
        typical-amount="${e.typicalAmount.toFixed(2)}"
        series-key="${h(e.key)}"
      ></rv-lay-to-rest>
      <p class="reminder-note">
        A reminder will be set for <strong>${h(n)}</strong>
        \u2014 3 days before the next charge.
      </p>
    </section>
  `),b.querySelector("#ltr-back")?.addEventListener("click",()=>Y()),b.addEventListener("rv-confirmed-lay",t=>{let r=t.detail.key;p.laid.add(r),p.kept.delete(r),Y()},{once:!0}),b.addEventListener("rv-ics-download",t=>{let{key:r,icsText:s}=t.detail,a=re({summary:`Verify ${e.label} cancelled`,date:n,alarmOffset:0});We(a,`${r.replace(/\s+/g,"-")}-reminder.ics`,"text/calendar")},{once:!0}),b.addEventListener("rv-keep",t=>{let r=t.detail.key;p.kept.add(r),Y()},{once:!0})}function ze(e){return`<p class="hint-note">Date format hint: <strong>${e}</strong></p>`}function Ee(e,n){let t=n.split(`
`).filter(r=>!r.trimStart().startsWith("#")).join(`
`);try{let r=ee(t);if(r.length===0){Se("No data found in file \u2014 is it a valid CSV?");return}Pe(r)}catch(r){Se("Could not parse CSV: "+String(r))}}function Se(e){P(`
    <section class="error-section">
      <p class="error-msg">${h(e)}</p>
      <button id="err-back" class="btn-ghost">\u2190 Try again</button>
    </section>
  `),b.querySelector("#err-back")?.addEventListener("click",()=>be())}function Ge(e){let n=new Date().toISOString().slice(0,10),t=e.filter(s=>!p.kept.has(s.key)&&s.nextDate>n).slice(0,4);return t.length===0?"":`<div class="rising-chips">${t.map(s=>`<rv-rising date="${h(s.nextDate)}" label="${h(s.label)}"></rv-rising>`).join("")}</div>`}function je(e,n){return`<div class="findings-row" data-key="${h(e)}">${n}</div>`}function qe(e,n){let[t,r]=e.split("-").map(Number),[s,a]=n.split("-").map(Number);return Math.max(1,(s-t)*12+(a-r)+1)}function We(e,n,t){let r=new Blob([e],{type:t}),s=URL.createObjectURL(r),a=document.createElement("a");a.href=s,a.download=n,a.click(),URL.revokeObjectURL(s)}function h(e){return String(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}be();
