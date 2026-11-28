var G=(e,t,n)=>{if(!t.has(e))throw TypeError("Cannot "+n)};var h=(e,t,n)=>(G(e,t,"read from private field"),n?n.call(e):t.get(e)),v=(e,t,n)=>{if(t.has(e))throw TypeError("Cannot add the same private member more than once");t instanceof WeakSet?t.add(e):t.set(e,n)},L=(e,t,n,r)=>(G(e,t,"write to private field"),r?r.call(e,n):t.set(e,n),n);var y=(e,t,n)=>(G(e,t,"access private method"),n);var me=[31,28,31,30,31,30,31,31,30,31,30,31];function S(e){return e%4===0&&e%100!==0||e%400===0}function V(e,t){return t===1&&S(e)?29:me[t]}function O(e){let[t,n,r]=e.split("-").map(Number),a=0;if(t>=1970)for(let o=1970;o<t;o++)a+=S(o)?366:365;else for(let o=t;o<1970;o++)a-=S(o)?366:365;for(let o=0;o<n-1;o++)a+=V(t,o);return a+=r,a}function se(e){let t=1970,n=e;if(n>=0)for(;n>0;){let o=S(t)?366:365;if(n>=o)n-=o,t++;else break}else for(;n<0;){t--;let o=S(t)?366:365;n+=o}let r=0;for(;r<12&&n>V(t,r);)n-=V(t,r),r++;let a=n;return`${t}-${String(r+1).padStart(2,"0")}-${String(a).padStart(2,"0")}`}function x(e,t){return se(O(e)+t)}function Y(e,t){let[n,r,a]=e.split("-").map(Number),o=r+t,i=n;for(;o>12;)o-=12,i++;for(;o<1;)o+=12,i--;let s=V(i,o-1),l=Math.min(a,s);return`${i}-${String(o).padStart(2,"0")}-${String(l).padStart(2,"0")}`}function w(e,t){return O(t)-O(e)}function B(e,t){let n={};for(let r of e)t?.has(r.key)||(n[r.key]||(n[r.key]=[]),n[r.key].push(r));return n}var pe=[{name:"weekly",periodDays:7,tolerance:1},{name:"biweekly",periodDays:14,tolerance:1},{name:"fourweekly",periodDays:28,tolerance:2},{name:"monthly",periodDays:30,tolerance:3,monthStep:1},{name:"quarterly",periodDays:91,tolerance:4,monthStep:3},{name:"yearly",periodDays:365,tolerance:5,monthStep:12}];function fe(e,t){if(e.length<2)return 0;if(t.monthStep){let n=1;for(let r=1;r<e.length;r++){let a=Y(e[0],t.monthStep*r);Math.abs(w(a,e[r]))<=t.tolerance&&n++}return n/e.length}else{let n=[];for(let a=1;a<e.length;a++)n.push(w(e[a-1],e[a]));let r=0;for(let a of n)Math.abs(a-t.periodDays)<=t.tolerance&&r++;return r/n.length}}function ge(e,t){if(e.length===0)return"";let n=e[e.length-1];return t.monthStep?Y(e[0],t.monthStep*e.length):x(n,t.periodDays)}function be(e){if(e.length===0)return 0;if(e.every(a=>a===e[0]))return 1;let t=e.reduce((a,o)=>a+o,0)/e.length,n=e.reduce((a,o)=>a+(o-t)**2,0)/e.length,r=Math.sqrt(n);return r===0?1:t===0?0:Math.max(0,1-r/t)}function he(e){return[...e].sort()}function ie(e){if(e.length<2)return null;let t=he(e.map(c=>c.date)),n=e.sort((c,u)=>c.date.localeCompare(u.date)).map(c=>c.amount),r=null;for(let c of pe){let u=fe(t,c);u>=.75&&(!r||u>r.regularity)&&(r={cfg:c,regularity:u})}if(!r)return null;let a=r.cfg,o=Math.min(...n),i=Math.max(...n),s=(o+i)/2,l=a.name==="weekly"?52:a.name==="biweekly"?26:a.name==="fourweekly"?13:a.name==="monthly"?12:a.name==="quarterly"?4:1;return{key:e[0].key,label:e[0].label,cadence:a.name,dates:t,amounts:n,regularity:r.regularity,nextDate:ge(t,a),typicalAmount:s,firstAmount:n[0],lastAmount:n[n.length-1],periodsPerYear:l,annualToll:s*l,stability:be(n),explain:`rose ${t.length} times, every ${a.name} (\xB1${a.tolerance} days), ${Math.round(r.regularity*100)}% regular`}}function F(e,t){let n=[],r=[],a=[];for(let[o,i]of Object.entries(e)){if(i.length<2){a.push(o);continue}let s=ie(i);s?n.push(s):r.push(o)}return{series:n,skipped:r,singles:a}}function le(e){let t=e.split(/\r?\n/),n=[],r="";for(let a of t)a.match(/^[ \t]/)&&r?r+=a.slice(1):(r&&n.push(r),r=a);return r&&n.push(r),n}function P(e){let t=le(e),n=[],r=null,a=!1;for(let o of t){let[i,...s]=o.split(":"),l=s.join(":"),c=i.split(";")[0];if(c==="BEGIN"&&l==="VEVENT")a=!0,r={};else if(c==="END"&&l==="VEVENT")r&&n.push(r),r=null,a=!1;else if(a&&r){if(c==="SUMMARY")r.summary=l;else if(c==="DTSTART"){let u=/^\d{8}$/.test(l);r.dtstart=U(l),r.allDay=u}else if(c==="DTEND")r.dtend=U(l);else if(c==="DURATION"){let u=l.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);if(u){let d=parseInt(u[1]||"0")*60,m=parseInt(u[2]||"0"),p=parseInt(u[3]||"0")/60;r.duration=d+m+p}}else if(c==="RRULE")r.rrule=l;else if(c==="EXDATE"){r.exdate||(r.exdate=[]);let u=l.split(",").map(U);r.exdate.push(...u)}}}return n}function U(e){if(e.length===8)return`${e.slice(0,4)}-${e.slice(4,6)}-${e.slice(6,8)}`;if(e.includes("T")){let[t,n]=e.split("T"),r=n.replace("Z","").slice(0,6);return`${t.slice(0,4)}-${t.slice(4,6)}-${t.slice(6,8)} ${r.slice(0,2)}:${r.slice(2,4)}`}return e}function j(e,t,n){if(!e.rrule)return e.dtstart>=t&&e.dtstart<=n?[e.dtstart]:[];let r=[],a=ye(e.rrule);if(!a)return[e.dtstart].filter(g=>g>=t&&g<=n);let o=e.dtstart,i=a.freq||"DAILY",s=a.count,l=a.until,c=a.interval||1,u=a.byday||[],d=a.bymonthday||[],m=o,p=0;for(;p<(s||1e3)&&!(m>(l||n)||m>n);){let g=u.length===0||ve(m,u),k=d.length===0||d.includes(parseInt(m.slice(8,10)));g&&k&&m>=t&&(r.push(m),p++),g&&k&&p++,m=xe(m,i,c)}return r.filter(g=>!e.exdate?.includes(g)).sort()}function ye(e){let t={};for(let n of e.split(";")){let[r,a]=n.split("=");r&&a&&(t[r.toUpperCase()]=a)}return{freq:t.FREQ,interval:t.INTERVAL?parseInt(t.INTERVAL):void 0,count:t.COUNT?parseInt(t.COUNT):void 0,until:t.UNTIL?U(t.UNTIL):void 0,byday:t.BYDAY?t.BYDAY.split(","):[],bymonthday:t.BYMONTHDAY?t.BYMONTHDAY.split(",").map(Number):[]}}function ve(e,t){let n=["MO","TU","WE","TH","FR","SA","SU"],a=(new Date(e+"T00:00:00").getDay()+6)%7;return t.some(o=>o.replace(/^[+-]?\d+/,"").toUpperCase()===n[a])}function xe(e,t,n){let[r,a,o]=e.split("-").map(Number);if(t==="DAILY"){let i=new Date(r,a-1,o+n);return`${i.getFullYear()}-${String(i.getMonth()+1).padStart(2,"0")}-${String(i.getDate()).padStart(2,"0")}`}if(t==="WEEKLY"){let i=new Date(r,a-1,o+7*n);return`${i.getFullYear()}-${String(i.getMonth()+1).padStart(2,"0")}-${String(i.getDate()).padStart(2,"0")}`}if(t==="MONTHLY"){let i=a+n,s=r+Math.floor((i-1)/12),l=(i-1)%12+1,c=new Date(s,l,0).getDate(),u=Math.min(o,c);return`${s}-${String(l).padStart(2,"0")}-${String(u).padStart(2,"0")}`}return t==="YEARLY"?`${r+n}-${String(a).padStart(2,"0")}-${String(o).padStart(2,"0")}`:e}var ce=`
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
`;function Ee(e){if(typeof CSSStyleSheet<"u"&&"replaceSync"in CSSStyleSheet.prototype){let t=new CSSStyleSheet;return t.replaceSync(ce+e),t}return null}function ke(e){let t=document.createElement("style");return t.textContent=ce+e,t}function E(e,t){let n=Ee(t);n?e.adoptedStyleSheets=[n]:e.prepend(ke(t))}var b,D,q,Z=class extends HTMLElement{constructor(){super();v(this,D);v(this,b,void 0);this.attachShadow({mode:"open"})}connectedCallback(){let n=this.shadowRoot;E(n,`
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
    `,L(this,b,document.createElement("input")),h(this,b).type="file",h(this,b).accept=".csv,.ics,text/csv,text/calendar",h(this,b).setAttribute("aria-hidden","true"),h(this,b).tabIndex=-1,Object.assign(h(this,b).style,{position:"absolute",opacity:"0",pointerEvents:"none"}),this.append(h(this,b)),this.setAttribute("role","button"),this.setAttribute("tabindex","0"),this.addEventListener("dragover",r=>{r.preventDefault(),this.toggleAttribute("drag",!0)}),this.addEventListener("dragleave",()=>this.toggleAttribute("drag",!1)),this.addEventListener("drop",r=>{r.preventDefault(),this.toggleAttribute("drag",!1),y(this,D,q).call(this,r.dataTransfer?.files)}),this.addEventListener("click",()=>h(this,b).click()),this.addEventListener("keydown",r=>{(r.key==="Enter"||r.key===" ")&&(r.preventDefault(),h(this,b).click())}),h(this,b).addEventListener("change",()=>y(this,D,q).call(this,h(this,b).files??void 0))}};b=new WeakMap,D=new WeakSet,q=function(n){if(n)for(let r of n){let a=new FileReader;a.onload=()=>{this.dispatchEvent(new CustomEvent("rv-file",{bubbles:!0,composed:!0,detail:{name:r.name,text:a.result}}))},a.readAsText(r)}};var _=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"})}connectedCallback(){E(this.shadowRoot,`
      :host { display: block; }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 1.25rem;
      }
    `),this.shadowRoot.innerHTML+='<div class="grid" role="list"><slot></slot></div>'}},T,K,H=class extends HTMLElement{constructor(){super();v(this,T);this.attachShadow({mode:"open"})}set data(n){this.setAttribute("name",n.label),this.setAttribute("cadence",n.cadence),this.setAttribute("toll",String(n.amount))}connectedCallback(){y(this,T,K).call(this)}attributeChangedCallback(){this.isConnected&&y(this,T,K).call(this)}};T=new WeakSet,K=function(){let n=this.shadowRoot,r=this.getAttribute("name")??"Unknown",a=this.getAttribute("cadence")??"?",o=this.getAttribute("next")??"",i=parseFloat(this.getAttribute("toll")??"0"),s=this.getAttribute("toll-unit")??"$",l=parseFloat(this.getAttribute("stability")??"1"),c=this.getAttribute("explain")??"",u=this.id||r,d=l>=.8,m=d?"stable":"irregular",p=d?"var(--rv-accent)":"var(--rv-amber)",g=s==="$"?`$${i.toFixed(2)}/yr`:`${i} ${s}`,k=o?new Intl.DateTimeFormat(void 0,{year:"numeric",month:"short",day:"numeric"}).format(new Date(o+"T00:00:00")):"unknown";E(n,`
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
      <article role="listitem" aria-label="${f(r)} \u2014 ${a}">
        <div class="stone">
          <h3 class="name">${f(r)}</h3>
          <p class="cadence">${f(a)}</p>
        </div>
        <div class="body">
          <dl>
            <div class="row">
              <dt>Next rising</dt>
              <dd>${f(k)}</dd>
            </div>
            <div class="row">
              <dt>Annual toll</dt>
              <dd class="toll-value">${f(g)}</dd>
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
    `,n.querySelector(".btn-lay")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-lay-to-rest",{bubbles:!0,composed:!0,detail:{key:u}}))}),n.querySelector(".btn-keep")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:u}}))})},H.observedAttributes=["name","cadence","next","toll","toll-unit","stability","explain"];var $,Q,z=class extends HTMLElement{constructor(){super();v(this,$);this.attachShadow({mode:"open"})}connectedCallback(){y(this,$,Q).call(this)}attributeChangedCallback(){this.isConnected&&y(this,$,Q).call(this)}};$=new WeakSet,Q=function(){let n=this.shadowRoot,r=this.getAttribute("label")??"",a=this.getAttribute("date")??"",o="";if(a){let i=new Date(a+"T00:00:00").getTime()-Date.now(),s=Math.ceil(i/864e5);o=s>0?`in ${s} day${s===1?"":"s"}`:s===0?"today":"past due"}E(n,`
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
      <span class="label">${f(r)}<slot></slot></span>
      ${o?`<span class="count" aria-label="next occurrence">${f(o)}</span>`:""}
    `},z.observedAttributes=["date","label"];var A,C,J,X=class extends HTMLElement{constructor(){super();v(this,C);v(this,A,[]);this.attachShadow({mode:"open"})}set weekData(n){L(this,A,n),this.isConnected&&y(this,C,J).call(this)}connectedCallback(){y(this,C,J).call(this)}};A=new WeakMap,C=new WeakSet,J=function(){let n=this.shadowRoot,r=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],a=new Map;for(let c of h(this,A))a.set(`${c.day}-${c.hour}`,{label:c.label,count:c.count});E(n,`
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
    `);let o='<tr><th scope="col" class="hour-label"></th>';for(let c of r)o+=`<th scope="col">${c}</th>`;o+="</tr>";let i="";for(let c=0;c<24;c++){let u=`${String(c).padStart(2,"0")}:00`;i+=`<tr><th scope="row" class="hour-label">${u}</th>`;for(let d=0;d<7;d++){let m=a.get(`${d}-${c}`),p=m?Math.min(m.count,4):0,g=p>=2?'data-rattle="1"':"",k=m?`title="${f(m.label)}"`:"";i+=`<td class="cell" data-count="${p}" ${g} ${k} ${m?'tabindex="0"':'tabindex="-1"'} role="gridcell" aria-label="${f(m?.label??"")}"></td>`}i+="</tr>"}let s=[...a.entries()].sort(([c],[u])=>c.localeCompare(u)),l="";s.length>0&&(l=`
        <table class="text-table" aria-label="Meeting schedule text table">
          <caption>Schedule</caption>
          <thead><tr><th>Day</th><th>Hour</th><th>Meeting</th><th>Count</th></tr></thead>
          <tbody>${s.map(([u,d])=>{let[m,p]=u.split("-").map(Number);return`<tr><td>${r[m]}</td><td>${String(p).padStart(2,"0")}:00</td><td>${f(d.label)}</td><td>${d.count}</td></tr>`}).join("")}</tbody>
        </table>`),n.innerHTML=`
      <table role="grid" aria-label="Weekly meeting heatmap">
        <thead>${o}</thead>
        <tbody>${i}</tbody>
      </table>
      ${l}
    `};var R,N,te,ee=class extends HTMLElement{constructor(){super();v(this,N);v(this,R,[]);this.attachShadow({mode:"open"})}set chartData(n){L(this,R,n),this.isConnected&&y(this,N,te).call(this)}connectedCallback(){y(this,N,te).call(this)}};R=new WeakMap,N=new WeakSet,te=function(){let n=this.shadowRoot,r=h(this,R).slice(0,8),a=Math.max(...r.map(s=>s.value),1);E(n,`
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
    `);let o=r.map(s=>{let l=s.value/a*100;return`
        <div class="bar-wrap">
          <div class="bar" role="img" aria-label="${f(s.label)}: ${s.value}"
               style="height:${l}%"></div>
          <span class="week-label">${f(s.week)}</span>
        </div>`}).join(""),i=r.map(s=>`<tr><td>${f(s.week)}</td><td>${f(s.label)}</td><td>${s.value}</td></tr>`).join("");n.innerHTML=`
      <div class="chart" role="img" aria-label="8-week load chart">${o}</div>
      <table class="text-table" aria-label="Load chart data">
        <caption>Weekly load</caption>
        <thead><tr><th>Week</th><th>Label</th><th>Value</th></tr></thead>
        <tbody>${i}</tbody>
      </table>
    `};var I,ne,W=class extends HTMLElement{constructor(){super();v(this,I);this.attachShadow({mode:"open"})}connectedCallback(){y(this,I,ne).call(this)}attributeChangedCallback(){this.isConnected&&y(this,I,ne).call(this)}};I=new WeakSet,ne=function(){let n=this.shadowRoot,r=this.getAttribute("name")??"this subscription",a=this.getAttribute("next-date")??"",o=this.getAttribute("typical-amount")??"",i=this.getAttribute("series-key")??r,s=a?new Intl.DateTimeFormat(void 0,{year:"numeric",month:"long",day:"numeric"}).format(new Date(a+"T00:00:00")):"unknown";E(n,`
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
      <h3>Lay to rest: ${f(r)}</h3>
      <p class="sub">Next charge: ${f(s)}${o?` \xB7 $${f(o)}`:""}</p>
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
    `,n.getElementById("confirm-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-confirmed-lay",{bubbles:!0,composed:!0,detail:{key:i}}))}),n.getElementById("keep-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:i}}))}),n.getElementById("ics-btn")?.addEventListener("click",()=>{let l=we(r,a||new Date().toISOString().slice(0,10));this.dispatchEvent(new CustomEvent("rv-ics-download",{bubbles:!0,composed:!0,detail:{key:i,icsText:l}}));let c=new Blob([l],{type:"text/calendar"}),u=URL.createObjectURL(c),d=document.createElement("a");d.href=u,d.download=`${i.replace(/\s+/g,"-")}-reminder.ics`,d.click(),URL.revokeObjectURL(u)})},W.observedAttributes=["name","next-date","typical-amount","series-key"];function f(e){return String(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function we(e,t){let n=new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z",r=t.replace(/-/g,"");return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//EN","BEGIN:VEVENT",`UID:revenant-${n}@revenant`,`DTSTAMP:${n}`,`DTSTART;VALUE=DATE:${r}`,`SUMMARY:Check: ${e} cancelled?`,"BEGIN:VALARM","TRIGGER:-P1D","ACTION:DISPLAY",`DESCRIPTION:Verify ${e} cancellation`,"END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function re(){customElements.get("rv-dropzone")||customElements.define("rv-dropzone",Z),customElements.get("rv-crypt")||customElements.define("rv-crypt",_),customElements.get("rv-grave")||customElements.define("rv-grave",H),customElements.get("rv-rising")||customElements.define("rv-rising",z),customElements.get("rv-haunted-week")||customElements.define("rv-haunted-week",X),customElements.get("rv-load-chart")||customElements.define("rv-load-chart",ee),customElements.get("rv-lay-to-rest")||customElements.define("rv-lay-to-rest",W)}function M(e){if(!e)return"";let t=e.trim();return t=t.replace(/\s*\[[^\]]*\]\s*/g," "),t=t.replace(/^\s*(fwd|fw|re|updated|new|urgent|follow\s*up|action item|action|closed):\s*/i,""),t=t.replace(/\s*(#\d+|[A-Z]+-\d+|TICKET[-:]?\d+)\s*/g," "),t=t.toLowerCase(),t=t.replace(/\s+/g," "),t.trim()}function Se(e,t){if(e.dates.length<2)return null;let n=e.dates[0];if(w(n,t)>180){let a=e.annualToll.toFixed(1);return{type:"orphaned",message:`Haunting since ${n}, no end in sight. Takes ${a} hours a year`,severity:"warning"}}return null}function De(e){return e.annualToll>=26?{type:"heavy",message:`Takes ${e.annualToll.toFixed(1)} hours a year`,severity:"info"}:null}function Te(e,t,n){let r=[],a=new Date(new Date(n).getTime()+48384e5).toISOString().slice(0,10),o=e.dates.filter(i=>i>=n&&i<=a);if(o.length===0)return r;for(let i of t){if(i.key===e.key)continue;let s=i.dates.filter(p=>p>=n&&p<=a);if(s.length===0)continue;let l=new Set(o),c=new Set(s),u=0;for(let p of l)c.has(p)&&u++;let d=Math.min(o.length,s.length);(d>0?u/d:0)>=.5&&r.push({type:"overlap",message:`Collides with ${i.label}`,severity:"info"})}return r}function ae(e,t,n){let r=[],a=Se(e,n);a&&r.push(a);let o=De(e);o&&r.push(o);let i=Te(e,t,n);return r.push(...i),r}var de=`BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Revenant//EN
CALSCALE:GREGORIAN
BEGIN:VEVENT
SUMMARY:Weekly Sync
DTSTART:20240916T090000Z
DTEND:20240916T100000Z
RRULE:FREQ=WEEKLY;BYDAY=MO
END:VEVENT
BEGIN:VEVENT
SUMMARY:Sprint Planning
DTSTART:20250310T140000Z
DTEND:20250310T150000Z
RRULE:FREQ=WEEKLY;BYDAY=MO;INTERVAL=2
END:VEVENT
BEGIN:VEVENT
SUMMARY:Monthly All-Hands
DTSTART:20250902T110000Z
DTEND:20250902T120000Z
RRULE:FREQ=MONTHLY;BYDAY=1TU
END:VEVENT
BEGIN:VEVENT
SUMMARY:1:1 Check-in
DTSTART:20250901T100000Z
DTEND:20250901T103000Z
END:VEVENT
BEGIN:VEVENT
SUMMARY:1:1 Check-in
DTSTART:20250908T100000Z
DTEND:20250908T103000Z
END:VEVENT
BEGIN:VEVENT
SUMMARY:1:1 Check-in
DTSTART:20250915T100000Z
DTEND:20250915T103000Z
END:VEVENT
BEGIN:VEVENT
SUMMARY:Cancelled Event
DTSTART:20250915T160000Z
DTEND:20250915T170000Z
STATUS:CANCELLED
END:VEVENT
END:VCALENDAR`;re();function $e(){return new Date().toISOString().slice(0,10)}function oe(){let e=document.getElementById("app");e&&(e.innerHTML=`
    <rv-dropzone id="dz">Drop an .ics calendar export or click to upload</rv-dropzone>
    <button id="sample-btn">Try the sample</button>
  `,document.querySelector("#dz")?.addEventListener("rv-file",t=>ue(t.detail.name,t.detail.text)),document.getElementById("sample-btn")?.addEventListener("click",Ae))}function Ae(){ue("sample.ics",de)}function ue(e,t){let n=P(t),r=$e(),a=x(r,-365),o=x(r,56),i=[],s=[];for(let d of n){if(d.allDay||!d.summary)continue;let m=d.duration||60;if(d.dtstart&&d.dtend){let p=new Date(d.dtstart+"Z").getTime(),g=new Date(d.dtend+"Z").getTime();m=Math.max(1,Math.round((g-p)/6e4))}if(d.rrule){let p=j(d,a,o);for(let g of p)i.push({key:M(d.summary),label:d.summary,date:g,amount:m,unit:"minutes",source:"from RRULE"})}else d.dtstart&&d.dtstart>=a&&d.dtstart<=o&&s.push({key:M(d.summary),label:d.summary,date:d.dtstart,amount:m,unit:"minutes",source:"detected from repeats"})}let l=F(B(i),M).series,c=F(B(s),M).series,u=[...l.map(d=>({...d,source:"from RRULE",findings:ae(d,[...l,...c],r)})),...c.map(d=>({...d,source:"detected from repeats",findings:ae(d,[...l,...c],r)}))];u.sort((d,m)=>m.annualToll-d.annualToll),Ce(u,r)}function Ce(e,t){let n=document.getElementById("app");if(!n)return;if(!e.length){n.innerHTML=`<p>No recurring meetings found.</p>
      <button id="back">Back</button>`,document.getElementById("back")?.addEventListener("click",oe);return}let r=e.reduce((s,l)=>s+l.annualToll,0).toFixed(1),a=e.map(s=>`<rv-grave 
        data-key="${s.key}"
        name="${s.label.replace(/"/g,"&quot;")}" 
        cadence="${s.cadence}"
        next="${s.nextDate}" 
        toll="${s.annualToll.toFixed(0)}" 
        toll-unit="hrs/yr"
        stability="${s.stability.toFixed(2)}" 
        explain="${s.explain.replace(/"/g,"&quot;")}"
        source="${s.source==="from RRULE"?"RRULE":"detected"}">
      </rv-grave>`).join("");n.innerHTML=`
    <div class="freed-hours">
      Potential saved: <strong>${r}</strong> hrs/year if laid to rest
    </div>
    <div class="charts-row">
      <div class="chart-container">
        <div class="chart-title">Weekly Load (8 weeks)</div>
        <rv-load-chart id="load-chart"></rv-load-chart>
      </div>
      <div class="chart-container">
        <div class="chart-title">Haunted Week Schedule</div>
        <rv-haunted-week id="haunted-week"></rv-haunted-week>
      </div>
    </div>
    <div class="grave-row-label">Recurring meetings</div>
    <rv-crypt>${a}</rv-crypt>
    <button id="back">Back</button>
  `;let o=document.querySelector("#load-chart");o&&(o.chartData=Re(e,t));let i=document.querySelector("#haunted-week");i&&(i.weekData=Ne(e,t)),document.getElementById("back")?.addEventListener("click",oe),document.querySelectorAll("rv-grave").forEach(s=>{s.addEventListener("click",()=>{let l=e.find(c=>c.key===s.getAttribute("data-key"));l&&Ie(l)})})}function Re(e,t){let n=[];for(let r=0;r<8;r++){let a=x(t,r*7),o=x(a,6),i=0;for(let s of e)for(let l of s.dates)l>=a&&l<=o&&(i+=s.typicalAmount/60);n.push({week:a,value:Math.round(i*10)/10,label:`W${r+1}`})}return n}function Ne(e,t){let n=[],r=new Map;for(let a of e)for(let o of a.dates){if(o<t||o>=x(t,7))continue;let s=new Date(o+"T00:00:00Z").getUTCDay(),l=9;if(o.includes(" ")){let d=parseInt(o.split(" ")[1].slice(0,2));isNaN(d)||(l=d)}let c=`${s}-${l}`,u=r.get(c)||{label:a.label,count:0};r.set(c,{label:u.label,count:u.count+1})}for(let[a,o]of r){let[i,s]=a.split("-").map(Number);n.push({day:i,hour:s,label:o.label,count:o.count})}return n}function Ie(e){let t=document.getElementById("lay-to-rest-dialog"),n=document.getElementById("dialog-series-name"),r=document.getElementById("dialog-drafts"),a=document.getElementById("dialog-keep"),o=document.getElementById("dialog-close");n&&(n.textContent=e.label);let i=e.annualToll.toFixed(1),s=[{title:"End the series",text:`Hi, cancel ${e.label}. It takes ${i} hrs/yr.`},{title:"Biweekly",text:`Move ${e.label} to biweekly? Save ${i} hrs/yr.`},{title:"Make optional",text:`${e.label} optional? Currently ${i} hrs/yr.`}];r&&(r.innerHTML=s.map(l=>`
      <div class="draft">
        <div class="draft-title">${l.title}</div>
        <div class="draft-text">${l.text}</div>
        <button class="copy-btn" data-text="${l.text.replace(/"/g,"&quot;")}">Copy</button>
      </div>
    `).join(""),document.querySelectorAll(".copy-btn").forEach(l=>{l.addEventListener("click",()=>{let c=l.getAttribute("data-text");navigator.clipboard.writeText(c).catch(()=>{let u=document.createElement("textarea");u.value=c,document.body.appendChild(u),u.select(),document.execCommand("copy"),document.body.removeChild(u)}),l.textContent="Copied!",setTimeout(()=>{l.textContent="Copy"},2e3)})})),a&&(a.onclick=()=>t?.classList.remove("active")),o&&(o.onclick=()=>t?.classList.remove("active")),t?.classList.add("active")}oe();
