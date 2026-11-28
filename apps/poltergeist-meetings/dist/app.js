var G=(e,t,n)=>{if(!t.has(e))throw TypeError("Cannot "+n)};var h=(e,t,n)=>(G(e,t,"read from private field"),n?n.call(e):t.get(e)),x=(e,t,n)=>{if(t.has(e))throw TypeError("Cannot add the same private member more than once");t instanceof WeakSet?t.add(e):t.set(e,n)},V=(e,t,n,r)=>(G(e,t,"write to private field"),r?r.call(e,n):t.set(e,n),n);var y=(e,t,n)=>(G(e,t,"access private method"),n);var fe=[31,28,31,30,31,30,31,31,30,31,30,31];function S(e){return e%4===0&&e%100!==0||e%400===0}function O(e,t){return t===1&&S(e)?29:fe[t]}function Y(e){let[t,n,r]=e.split("-").map(Number),a=0;if(t>=1970)for(let s=1970;s<t;s++)a+=S(s)?366:365;else for(let s=t;s<1970;s++)a-=S(s)?366:365;for(let s=0;s<n-1;s++)a+=O(t,s);return a+=r,a}function le(e){let t=1970,n=e;if(n>=0)for(;n>0;){let s=S(t)?366:365;if(n>=s)n-=s,t++;else break}else for(;n<0;){t--;let s=S(t)?366:365;n+=s}let r=0;for(;r<12&&n>O(t,r);)n-=O(t,r),r++;let a=n;return`${t}-${String(r+1).padStart(2,"0")}-${String(a).padStart(2,"0")}`}function k(e,t){return le(Y(e)+t)}function B(e,t){let[n,r,a]=e.split("-").map(Number),s=r+t,o=n;for(;s>12;)s-=12,o++;for(;s<1;)s+=12,o--;let i=O(o,s-1),u=Math.min(a,i);return`${o}-${String(s).padStart(2,"0")}-${String(u).padStart(2,"0")}`}function w(e,t){return Y(t)-Y(e)}function F(e,t){let n={};for(let r of e)t?.has(r.key)||(n[r.key]||(n[r.key]=[]),n[r.key].push(r));return n}var ge=[{name:"weekly",periodDays:7,tolerance:1},{name:"biweekly",periodDays:14,tolerance:1},{name:"fourweekly",periodDays:28,tolerance:2},{name:"monthly",periodDays:30,tolerance:3,monthStep:1},{name:"quarterly",periodDays:91,tolerance:4,monthStep:3},{name:"yearly",periodDays:365,tolerance:5,monthStep:12}];function be(e,t){if(e.length<2)return 0;if(t.monthStep){let n=1;for(let r=1;r<e.length;r++){let a=B(e[0],t.monthStep*r);Math.abs(w(a,e[r]))<=t.tolerance&&n++}return n/e.length}else{let n=[];for(let a=1;a<e.length;a++)n.push(w(e[a-1],e[a]));let r=0;for(let a of n)Math.abs(a-t.periodDays)<=t.tolerance&&r++;return r/n.length}}function he(e,t){if(e.length===0)return"";let n=e[e.length-1];return t.monthStep?B(e[0],t.monthStep*e.length):k(n,t.periodDays)}function ye(e){if(e.length===0)return 0;if(e.every(a=>a===e[0]))return 1;let t=e.reduce((a,s)=>a+s,0)/e.length,n=e.reduce((a,s)=>a+(s-t)**2,0)/e.length,r=Math.sqrt(n);return r===0?1:t===0?0:Math.max(0,1-r/t)}function ve(e){return[...e].sort()}function ce(e){if(e.length<2)return null;let t=ve(e.map(l=>l.date)),n=e.sort((l,c)=>l.date.localeCompare(c.date)).map(l=>l.amount),r=null;for(let l of ge){let c=be(t,l);c>=.75&&(!r||c>r.regularity)&&(r={cfg:l,regularity:c})}if(!r)return null;let a=r.cfg,s=Math.min(...n),o=Math.max(...n),i=(s+o)/2,u=a.name==="weekly"?52:a.name==="biweekly"?26:a.name==="fourweekly"?13:a.name==="monthly"?12:a.name==="quarterly"?4:1;return{key:e[0].key,label:e[0].label,cadence:a.name,dates:t,amounts:n,regularity:r.regularity,nextDate:he(t,a),typicalAmount:i,firstAmount:n[0],lastAmount:n[n.length-1],periodsPerYear:u,annualToll:i*u,stability:ye(n),explain:`rose ${t.length} times, every ${a.name} (\xB1${a.tolerance} days), ${Math.round(r.regularity*100)}% regular`}}function H(e,t){let n=[],r=[],a=[];for(let[s,o]of Object.entries(e)){if(o.length<2){a.push(s);continue}let i=ce(o);i?n.push(i):r.push(s)}return{series:n,skipped:r,singles:a}}function de(e){let t=e.split(/\r?\n/),n=[],r="";for(let a of t)a.match(/^[ \t]/)&&r?r+=a.slice(1):(r&&n.push(r),r=a);return r&&n.push(r),n}function P(e){let t=de(e),n=[],r=null,a=!1;for(let s of t){let[o,...i]=s.split(":"),u=i.join(":"),l=o.split(";")[0];if(l==="BEGIN"&&u==="VEVENT")a=!0,r={};else if(l==="END"&&u==="VEVENT")r&&n.push(r),r=null,a=!1;else if(a&&r){if(l==="SUMMARY")r.summary=u;else if(l==="DTSTART"){let c=/^\d{8}$/.test(u);r.dtstart=U(u),r.allDay=c}else if(l==="DTEND")r.dtend=U(u);else if(l==="DURATION"){let c=u.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);if(c){let m=parseInt(c[1]||"0")*60,p=parseInt(c[2]||"0"),d=parseInt(c[3]||"0")/60;r.duration=m+p+d}}else if(l==="RRULE")r.rrule=u;else if(l==="EXDATE"){r.exdate||(r.exdate=[]);let c=u.split(",").map(U);r.exdate.push(...c)}}}return n}function U(e){if(e.length===8)return`${e.slice(0,4)}-${e.slice(4,6)}-${e.slice(6,8)}`;if(e.includes("T")){let[t,n]=e.split("T"),r=n.replace("Z","").slice(0,6);return`${t.slice(0,4)}-${t.slice(4,6)}-${t.slice(6,8)} ${r.slice(0,2)}:${r.slice(2,4)}`}return e}function Z(e,t,n){if(!e.rrule)return e.dtstart>=t&&e.dtstart<=n?[e.dtstart]:[];let r=[],a=xe(e.rrule);if(!a)return[e.dtstart].filter(g=>g>=t&&g<=n);let s=e.dtstart,o=a.freq||"DAILY",i=a.count,u=a.until,l=a.interval||1,c=a.byday||[],m=a.bymonthday||[],p=s,d=0;for(;d<(i||1e3)&&!(p>(u||n)||p>n);){let g=c.length===0||Ee(p,c),v=m.length===0||m.includes(parseInt(p.slice(8,10)));g&&v&&p>=t&&(r.push(p),d++),g&&v&&d++,p=ke(p,o,l)}return r.filter(g=>!e.exdate?.includes(g)).sort()}function xe(e){let t={};for(let n of e.split(";")){let[r,a]=n.split("=");r&&a&&(t[r.toUpperCase()]=a)}return{freq:t.FREQ,interval:t.INTERVAL?parseInt(t.INTERVAL):void 0,count:t.COUNT?parseInt(t.COUNT):void 0,until:t.UNTIL?U(t.UNTIL):void 0,byday:t.BYDAY?t.BYDAY.split(","):[],bymonthday:t.BYMONTHDAY?t.BYMONTHDAY.split(",").map(Number):[]}}function Ee(e,t){let n=["MO","TU","WE","TH","FR","SA","SU"],a=(new Date(e+"T00:00:00").getDay()+6)%7;return t.some(s=>s.replace(/^[+-]?\d+/,"").toUpperCase()===n[a])}function ke(e,t,n){let[r,a,s]=e.split("-").map(Number);if(t==="DAILY"){let o=new Date(r,a-1,s+n);return`${o.getFullYear()}-${String(o.getMonth()+1).padStart(2,"0")}-${String(o.getDate()).padStart(2,"0")}`}if(t==="WEEKLY"){let o=new Date(r,a-1,s+7*n);return`${o.getFullYear()}-${String(o.getMonth()+1).padStart(2,"0")}-${String(o.getDate()).padStart(2,"0")}`}if(t==="MONTHLY"){let o=a+n,i=r+Math.floor((o-1)/12),u=(o-1)%12+1,l=new Date(i,u,0).getDate(),c=Math.min(s,l);return`${i}-${String(u).padStart(2,"0")}-${String(c).padStart(2,"0")}`}return t==="YEARLY"?`${r+n}-${String(a).padStart(2,"0")}-${String(s).padStart(2,"0")}`:e}var ue=`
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
`;function we(e){if(typeof CSSStyleSheet<"u"&&"replaceSync"in CSSStyleSheet.prototype){let t=new CSSStyleSheet;return t.replaceSync(ue+e),t}return null}function Se(e){let t=document.createElement("style");return t.textContent=ue+e,t}function E(e,t){let n=we(t);n?e.adoptedStyleSheets=[n]:e.prepend(Se(t))}var b,D,_,q=class extends HTMLElement{constructor(){super();x(this,D);x(this,b,void 0);this.attachShadow({mode:"open"})}connectedCallback(){let n=this.shadowRoot;E(n,`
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
    `,V(this,b,document.createElement("input")),h(this,b).type="file",h(this,b).accept=".csv,.ics,text/csv,text/calendar",h(this,b).setAttribute("aria-hidden","true"),h(this,b).tabIndex=-1,Object.assign(h(this,b).style,{position:"absolute",opacity:"0",pointerEvents:"none"}),this.append(h(this,b)),this.setAttribute("role","button"),this.setAttribute("tabindex","0"),this.addEventListener("dragover",r=>{r.preventDefault(),this.toggleAttribute("drag",!0)}),this.addEventListener("dragleave",()=>this.toggleAttribute("drag",!1)),this.addEventListener("drop",r=>{r.preventDefault(),this.toggleAttribute("drag",!1),y(this,D,_).call(this,r.dataTransfer?.files)}),this.addEventListener("click",()=>h(this,b).click()),this.addEventListener("keydown",r=>{(r.key==="Enter"||r.key===" ")&&(r.preventDefault(),h(this,b).click())}),h(this,b).addEventListener("change",()=>y(this,D,_).call(this,h(this,b).files??void 0))}};b=new WeakMap,D=new WeakSet,_=function(n){if(n)for(let r of n){let a=new FileReader;a.onload=()=>{this.dispatchEvent(new CustomEvent("rv-file",{bubbles:!0,composed:!0,detail:{name:r.name,text:a.result}}))},a.readAsText(r)}};var K=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"})}connectedCallback(){E(this.shadowRoot,`
      :host { display: block; }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 1.25rem;
      }
    `),this.shadowRoot.innerHTML+='<div class="grid" role="list"><slot></slot></div>'}},T,Q,z=class extends HTMLElement{constructor(){super();x(this,T);this.attachShadow({mode:"open"})}set data(n){this.setAttribute("name",n.label),this.setAttribute("cadence",n.cadence),this.setAttribute("toll",String(n.amount))}connectedCallback(){y(this,T,Q).call(this)}attributeChangedCallback(){this.isConnected&&y(this,T,Q).call(this)}};T=new WeakSet,Q=function(){let n=this.shadowRoot,r=this.getAttribute("name")??"Unknown",a=this.getAttribute("cadence")??"?",s=this.getAttribute("next")??"",o=parseFloat(this.getAttribute("toll")??"0"),i=this.getAttribute("toll-unit")??"$",u=parseFloat(this.getAttribute("stability")??"1"),l=this.getAttribute("explain")??"",c=this.id||r,m=u>=.8,p=m?"stable":"irregular",d=m?"var(--rv-accent)":"var(--rv-amber)",g=i==="$"?`$${o.toFixed(2)}/yr`:`${o} ${i}`,v=s?new Intl.DateTimeFormat(void 0,{year:"numeric",month:"short",day:"numeric"}).format(new Date(s+"T00:00:00")):"unknown";E(n,`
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
        background: color-mix(in srgb, ${d} 20%, transparent);
        color: ${d};
        border: 1px solid ${d};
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
              <dd>${f(v)}</dd>
            </div>
            <div class="row">
              <dt>Annual toll</dt>
              <dd class="toll-value">${f(g)}</dd>
            </div>
            <div class="row">
              <dt>Stability</dt>
              <dd><span class="stability-badge">${f(p)}</span></dd>
            </div>
          </dl>
          ${l?`<p class="explain">${f(l)}</p>`:""}
        </div>
        <div class="actions">
          <button class="btn-lay" data-key="${f(c)}">Lay to rest</button>
          <button class="btn-keep" data-key="${f(c)}">Still alive \u2014 keep</button>
        </div>
      </article>
    `,n.querySelector(".btn-lay")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-lay-to-rest",{bubbles:!0,composed:!0,detail:{key:c}}))}),n.querySelector(".btn-keep")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:c}}))})},z.observedAttributes=["name","cadence","next","toll","toll-unit","stability","explain"];var $,X,W=class extends HTMLElement{constructor(){super();x(this,$);this.attachShadow({mode:"open"})}connectedCallback(){y(this,$,X).call(this)}attributeChangedCallback(){this.isConnected&&y(this,$,X).call(this)}};$=new WeakSet,X=function(){let n=this.shadowRoot,r=this.getAttribute("label")??"",a=this.getAttribute("date")??"",s="";if(a){let o=new Date(a+"T00:00:00").getTime()-Date.now(),i=Math.ceil(o/864e5);s=i>0?`in ${i} day${i===1?"":"s"}`:i===0?"today":"past due"}E(n,`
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
      ${s?`<span class="count" aria-label="next occurrence">${f(s)}</span>`:""}
    `},W.observedAttributes=["date","label"];var A,R,ee,J=class extends HTMLElement{constructor(){super();x(this,R);x(this,A,[]);this.attachShadow({mode:"open"})}set weekData(n){V(this,A,n),this.isConnected&&y(this,R,ee).call(this)}connectedCallback(){y(this,R,ee).call(this)}};A=new WeakMap,R=new WeakSet,ee=function(){let n=this.shadowRoot,r=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],a=new Map;for(let l of h(this,A))a.set(`${l.day}-${l.hour}`,{label:l.label,count:l.count});E(n,`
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
    `);let s='<tr><th scope="col" class="hour-label"></th>';for(let l of r)s+=`<th scope="col">${l}</th>`;s+="</tr>";let o="";for(let l=0;l<24;l++){let c=`${String(l).padStart(2,"0")}:00`;o+=`<tr><th scope="row" class="hour-label">${c}</th>`;for(let m=0;m<7;m++){let p=a.get(`${m}-${l}`),d=p?Math.min(p.count,4):0,g=d>=2?'data-rattle="1"':"",v=p?`title="${f(p.label)}"`:"";o+=`<td class="cell" data-count="${d}" ${g} ${v} ${p?'tabindex="0"':'tabindex="-1"'} role="gridcell" aria-label="${f(p?.label??"")}"></td>`}o+="</tr>"}let i=[...a.entries()].sort(([l],[c])=>l.localeCompare(c)),u="";i.length>0&&(u=`
        <table class="text-table" aria-label="Meeting schedule text table">
          <caption>Schedule</caption>
          <thead><tr><th>Day</th><th>Hour</th><th>Meeting</th><th>Count</th></tr></thead>
          <tbody>${i.map(([c,m])=>{let[p,d]=c.split("-").map(Number);return`<tr><td>${r[p]}</td><td>${String(d).padStart(2,"0")}:00</td><td>${f(m.label)}</td><td>${m.count}</td></tr>`}).join("")}</tbody>
        </table>`),n.innerHTML=`
      <table role="grid" aria-label="Weekly meeting heatmap">
        <thead>${s}</thead>
        <tbody>${o}</tbody>
      </table>
      ${u}
    `};var C,N,ne,te=class extends HTMLElement{constructor(){super();x(this,N);x(this,C,[]);this.attachShadow({mode:"open"})}set chartData(n){V(this,C,n),this.isConnected&&y(this,N,ne).call(this)}connectedCallback(){y(this,N,ne).call(this)}};C=new WeakMap,N=new WeakSet,ne=function(){let n=this.shadowRoot,r=h(this,C).slice(0,8),a=Math.max(...r.map(i=>i.value),1);E(n,`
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
    `);let s=r.map(i=>{let u=i.value/a*100;return`
        <div class="bar-wrap">
          <div class="bar" role="img" aria-label="${f(i.label)}: ${i.value}"
               style="height:${u}%"></div>
          <span class="week-label">${f(i.week)}</span>
        </div>`}).join(""),o=r.map(i=>`<tr><td>${f(i.week)}</td><td>${f(i.label)}</td><td>${i.value}</td></tr>`).join("");n.innerHTML=`
      <div class="chart" role="img" aria-label="8-week load chart">${s}</div>
      <table class="text-table" aria-label="Load chart data">
        <caption>Weekly load</caption>
        <thead><tr><th>Week</th><th>Label</th><th>Value</th></tr></thead>
        <tbody>${o}</tbody>
      </table>
    `};var I,re,j=class extends HTMLElement{constructor(){super();x(this,I);this.attachShadow({mode:"open"})}connectedCallback(){y(this,I,re).call(this)}attributeChangedCallback(){this.isConnected&&y(this,I,re).call(this)}};I=new WeakSet,re=function(){let n=this.shadowRoot,r=this.getAttribute("name")??"this subscription",a=this.getAttribute("next-date")??"",s=this.getAttribute("typical-amount")??"",o=this.getAttribute("series-key")??r,i=a?new Intl.DateTimeFormat(void 0,{year:"numeric",month:"long",day:"numeric"}).format(new Date(a+"T00:00:00")):"unknown";E(n,`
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
      <p class="sub">Next charge: ${f(i)}${s?` \xB7 $${f(s)}`:""}</p>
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
    `,n.getElementById("confirm-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-confirmed-lay",{bubbles:!0,composed:!0,detail:{key:o}}))}),n.getElementById("keep-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:o}}))}),n.getElementById("ics-btn")?.addEventListener("click",()=>{let u=De(r,a||new Date().toISOString().slice(0,10));this.dispatchEvent(new CustomEvent("rv-ics-download",{bubbles:!0,composed:!0,detail:{key:o,icsText:u}}));let l=new Blob([u],{type:"text/calendar"}),c=URL.createObjectURL(l),m=document.createElement("a");m.href=c,m.download=`${o.replace(/\s+/g,"-")}-reminder.ics`,m.click(),URL.revokeObjectURL(c)})},j.observedAttributes=["name","next-date","typical-amount","series-key"];function f(e){return String(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function De(e,t){let n=new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z",r=t.replace(/-/g,"");return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//EN","BEGIN:VEVENT",`UID:revenant-${n}@revenant`,`DTSTAMP:${n}`,`DTSTART;VALUE=DATE:${r}`,`SUMMARY:Check: ${e} cancelled?`,"BEGIN:VALARM","TRIGGER:-P1D","ACTION:DISPLAY",`DESCRIPTION:Verify ${e} cancellation`,"END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function ae(){customElements.get("rv-dropzone")||customElements.define("rv-dropzone",q),customElements.get("rv-crypt")||customElements.define("rv-crypt",K),customElements.get("rv-grave")||customElements.define("rv-grave",z),customElements.get("rv-rising")||customElements.define("rv-rising",W),customElements.get("rv-haunted-week")||customElements.define("rv-haunted-week",J),customElements.get("rv-load-chart")||customElements.define("rv-load-chart",te),customElements.get("rv-lay-to-rest")||customElements.define("rv-lay-to-rest",j)}function M(e){if(!e)return"";let t=e.trim();return t=t.replace(/\s*\[[^\]]*\]\s*/g," "),t=t.replace(/^\s*(fwd|fw|re|updated|new|urgent|follow\s*up|action item|action|closed):\s*/i,""),t=t.replace(/\s*(#\d+|[A-Z]+-\d+|TICKET[-:]?\d+)\s*/g," "),t=t.toLowerCase(),t=t.replace(/\s+/g," "),t.trim()}function Te(e,t){if(e.dates.length<2)return null;let n=e.dates[0];if(w(n,t)>180){let a=e.annualToll.toFixed(1);return{type:"orphaned",message:`Haunting since ${n}, no end in sight. Takes ${a} hours a year`,severity:"warning"}}return null}function $e(e){return e.annualToll>=26?{type:"heavy",message:`Takes ${e.annualToll.toFixed(1)} hours a year`,severity:"info"}:null}function Ae(e,t,n){let r=[],a=new Date(new Date(n).getTime()+48384e5).toISOString().slice(0,10),s=e.dates.filter(o=>o>=n&&o<=a);if(s.length===0)return r;for(let o of t){if(o.key===e.key)continue;let i=o.dates.filter(d=>d>=n&&d<=a);if(i.length===0)continue;let u=new Set(s),l=new Set(i),c=0;for(let d of u)l.has(d)&&c++;let m=Math.min(s.length,i.length);(m>0?c/m:0)>=.5&&r.push({type:"overlap",message:`Collides with ${o.label}`,severity:"info"})}return r}function se(e,t,n){let r=[],a=Te(e,n);a&&r.push(a);let s=$e(e);s&&r.push(s);let o=Ae(e,t,n);return r.push(...o),r}ae();function oe(){return document.getElementById("app")??document.body}function me(){return new Date().toISOString().slice(0,10)}function Re(){let e=me(),t=k(e,-365),n=k(e,56);return{from:t,to:n}}function ie(){oe().innerHTML=`
    <rv-dropzone id="dz">Drop an .ics calendar export or click to upload</rv-dropzone>
    <button id="sample-btn">Try the sample</button>
  `,document.querySelector("#dz")?.addEventListener("rv-file",e=>{pe(e.detail.name,e.detail.text)}),document.getElementById("sample-btn")?.addEventListener("click",Ce)}function Ce(){pe("sample.ics",Me)}function pe(e,t){let n=P(t),r=me(),{from:a,to:s}=Re(),o=[],i=[];for(let d of n){if(d.allDay||!d.summary)continue;let g=0;if(d.duration)g=d.duration;else if(d.dtstart&&d.dtend){let v=new Date(d.dtstart+"Z").getTime(),L=new Date(d.dtend+"Z").getTime();g=Math.max(1,Math.round((L-v)/6e4))}else g=60;if(d.rrule){let v=Z(d,a,s);for(let L of v)o.push({key:M(d.summary||""),label:d.summary||"",date:L,amount:g,unit:"minutes",source:"from RRULE"})}else d.dtstart&&d.dtstart>=a&&d.dtstart<=s&&i.push({key:M(d.summary||""),label:d.summary||"",date:d.dtstart,amount:g,unit:"minutes",source:"detected from repeats"})}let u=F(o),l=F(i),{series:c}=H(u,M),{series:m}=H(l,M),p=[...c.map(d=>({...d,source:"from RRULE",findings:se(d,[...c,...m],r)})),...m.map(d=>({...d,source:"detected from repeats",findings:se(d,[...c,...m],r)}))];p.sort((d,g)=>g.annualToll-d.annualToll),Ne(p,r)}function Ne(e,t){if(e.length===0){oe().innerHTML=`<p>No recurring meetings found.</p>
      <button id="back">Back</button>`,document.getElementById("back")?.addEventListener("click",ie);return}let n=0,r=new Set,a=e.map(s=>{let o=s.label.replace(/"/g,"&quot;"),i=s.explain.replace(/"/g,"&quot;"),u=s.source==="from RRULE"?"RRULE":"detected",l=s.annualToll.toFixed(0);return`<rv-grave 
        data-key="${s.key}"
        name="${o}" 
        cadence="${s.cadence}"
        next="${s.nextDate}" 
        toll="${l}" 
        toll-unit="hrs/yr"
        stability="${s.stability.toFixed(2)}" 
        explain="${i}"
        source="${u}">
      </rv-grave>`}).join(`
    `);oe().innerHTML=`
    <div class="freed-hours" id="freed-hours" style="display:none;">
      <strong>Freed hours:</strong> <span id="freed-hours-value">0</span> hrs/year if kept items end
    </div>
    <div class="charts-row">
      <div class="chart-container">
        <div class="chart-title">Weekly Meeting Load (next 8 weeks)</div>
        <rv-load-chart></rv-load-chart>
      </div>
      <div class="chart-container">
        <div class="chart-title">Meeting Schedule (haunted week)</div>
        <rv-haunted-week></rv-haunted-week>
      </div>
    </div>
    <div class="grave-row-label">Series</div>
    <div id="grave-container">
      <rv-crypt>${a}</rv-crypt>
    </div>
    <div id="buried-container" style="display:none;">
      <div class="grave-row-label">Laid to rest</div>
      <div id="buried-graves"></div>
    </div>
    <button id="back" style="margin-top:2rem;">Back</button>
  `,document.getElementById("back")?.addEventListener("click",ie),document.querySelectorAll("rv-grave").forEach(s=>{s.addEventListener("click",o=>{let i=s.getAttribute("data-key"),u=e.find(l=>l.key===i);u&&Ie(u,e,t)})})}function Ie(e,t,n){let r=document.getElementById("lay-to-rest-dialog"),a=document.getElementById("dialog-series-name"),s=document.getElementById("dialog-drafts"),o=document.getElementById("dialog-keep"),i=document.getElementById("dialog-close");a&&(a.textContent=e.label);let u=e.annualToll.toFixed(1),l=[{title:"End the series",text:`Hi, I'd like to cancel ${e.label}. It takes ${u} hours a year.`},{title:"Move to biweekly",text:`Hi, could we move ${e.label} to biweekly? This would save ${u} hours a year.`},{title:"Make it optional",text:`Hi, could ${e.label} become optional? It currently takes ${u} hours a year.`}];s&&(s.innerHTML=l.map(c=>`
      <div class="draft">
        <div class="draft-title">${c.title}</div>
        <div class="draft-text">${c.text}</div>
        <button class="copy-btn" data-text="${c.text.replace(/"/g,"&quot;")}">Copy</button>
      </div>
    `).join(""),document.querySelectorAll(".copy-btn").forEach(c=>{c.addEventListener("click",()=>{let m=c.getAttribute("data-text");navigator.clipboard.writeText(m),c.textContent="Copied!",setTimeout(()=>{c.textContent="Copy"},2e3)})})),o&&(o.onclick=()=>{r.classList.remove("active")}),i&&(i.onclick=()=>{r.classList.remove("active")}),r.classList.add("active")}var Me=`BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Revenant//EN
BEGIN:VEVENT
SUMMARY:Weekly Sync
DTSTART:20250915T090000Z
DTEND:20250915T100000Z
RRULE:FREQ=WEEKLY;BYDAY=MO
END:VEVENT
BEGIN:VEVENT
SUMMARY:Sprint Planning
DTSTART:20250901T140000Z
DTEND:20250901T150000Z
RRULE:FREQ=WEEKLY;BYDAY=MO;INTERVAL=2
END:VEVENT
BEGIN:VEVENT
SUMMARY:Monthly All-Hands
DTSTART:20250901T110000Z
DTEND:20250901T120000Z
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
END:VCALENDAR`;ie();
