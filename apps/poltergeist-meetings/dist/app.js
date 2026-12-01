var K=(t,e,n)=>{if(!e.has(t))throw TypeError("Cannot "+n)};var E=(t,e,n)=>(K(t,e,"read from private field"),n?n.call(t):e.get(t)),D=(t,e,n)=>{if(e.has(t))throw TypeError("Cannot add the same private member more than once");e instanceof WeakSet?e.add(t):e.set(t,n)},O=(t,e,n,r)=>(K(t,e,"write to private field"),r?r.call(t,n):e.set(t,n),n);var x=(t,e,n)=>(K(t,e,"access private method"),n);var ye=[31,28,31,30,31,30,31,31,30,31,30,31];function $(t){return t%4===0&&t%100!==0||t%400===0}function Y(t,e){return e===1&&$(t)?29:ye[e]}function V(t){let[e,n,r]=t.split("-").map(Number),a=0;if(e>=1970)for(let o=1970;o<e;o++)a+=$(o)?366:365;else for(let o=e;o<1970;o++)a-=$(o)?366:365;for(let o=0;o<n-1;o++)a+=Y(e,o);return a+=r,a}function ue(t){let e=1970,n=t;if(n>=0)for(;n>0;){let o=$(e)?366:365;if(n>=o)n-=o,e++;else break}else for(;n<0;){e--;let o=$(e)?366:365;n+=o}let r=0;for(;r<12&&n>Y(e,r);)n-=Y(e,r),r++;let a=n;return`${e}-${String(r+1).padStart(2,"0")}-${String(a).padStart(2,"0")}`}function S(t,e){return ue(V(t)+e)}function B(t,e){let[n,r,a]=t.split("-").map(Number),o=r+e,d=n;for(;o>12;)o-=12,d++;for(;o<1;)o+=12,d--;let c=Y(d,o-1),m=Math.min(a,c);return`${d}-${String(o).padStart(2,"0")}-${String(m).padStart(2,"0")}`}function F(t,e){return V(e)-V(t)}function H(t,e){let n={};for(let r of t)e?.has(r.key)||(n[r.key]||(n[r.key]=[]),n[r.key].push(r));return n}var ve=[{name:"weekly",periodDays:7,tolerance:1},{name:"biweekly",periodDays:14,tolerance:1},{name:"fourweekly",periodDays:28,tolerance:2},{name:"monthly",periodDays:30,tolerance:3,monthStep:1},{name:"quarterly",periodDays:91,tolerance:4,monthStep:3},{name:"yearly",periodDays:365,tolerance:5,monthStep:12}];function Ee(t,e){if(t.length<2)return 0;if(e.monthStep){let n=1;for(let r=1;r<t.length;r++){let a=B(t[0],e.monthStep*r);Math.abs(F(a,t[r]))<=e.tolerance&&n++}return n/t.length}else{let n=[];for(let a=1;a<t.length;a++)n.push(F(t[a-1],t[a]));let r=0;for(let a of n)Math.abs(a-e.periodDays)<=e.tolerance&&r++;return r/n.length}}function xe(t,e){if(t.length===0)return"";let n=t[t.length-1];return e.monthStep?B(t[0],e.monthStep*t.length):S(n,e.periodDays)}function we(t){if(t.length===0)return 0;if(t.every(a=>a===t[0]))return 1;let e=t.reduce((a,o)=>a+o,0)/t.length,n=t.reduce((a,o)=>a+(o-e)**2,0)/t.length,r=Math.sqrt(n);return r===0?1:e===0?0:Math.max(0,1-r/e)}function De(t){return[...t].sort()}function me(t){if(t.length<2)return null;let e=De(t.map(l=>l.date)),n=t.sort((l,u)=>l.date.localeCompare(u.date)).map(l=>l.amount),r=null;for(let l of ve){let u=Ee(e,l);u>=.75&&(!r||u>r.regularity)&&(r={cfg:l,regularity:u})}if(!r)return null;let a=r.cfg,o=Math.min(...n),d=Math.max(...n),c=(o+d)/2,m=a.name==="weekly"?52:a.name==="biweekly"?26:a.name==="fourweekly"?13:a.name==="monthly"?12:a.name==="quarterly"?4:1;return{key:t[0].key,label:t[0].label,cadence:a.name,dates:e,amounts:n,regularity:r.regularity,nextDate:xe(e,a),typicalAmount:c,firstAmount:n[0],lastAmount:n[n.length-1],periodsPerYear:m,annualToll:c*m,stability:we(n),explain:`rose ${e.length} times, every ${a.name} (\xB1${a.tolerance} days), ${Math.round(r.regularity*100)}% regular`}}function z(t,e){let n=[],r=[],a=[];for(let[o,d]of Object.entries(t)){if(d.length<2){a.push(o);continue}let c=me(d);c?n.push(c):r.push(o)}return{series:n,skipped:r,singles:a}}function pe(t){let e=t.split(/\r?\n/),n=[],r="";for(let a of e)a.match(/^[ \t]/)&&r?r+=a.slice(1):(r&&n.push(r),r=a);return r&&n.push(r),n}function Q(t){let e=pe(t),n=[],r=null,a=!1;for(let o of e){let[d,...c]=o.split(":"),m=c.join(":"),l=d.split(";")[0];if(l==="BEGIN"&&m==="VEVENT")a=!0,r={};else if(l==="END"&&m==="VEVENT")r&&r.status!=="CANCELLED"&&n.push(r),r=null,a=!1;else if(a&&r)if(l==="SUMMARY")r.summary=m;else if(l==="DTSTART"){let u=/^\d{8}$/.test(m);r.dtstart=W(m),r.allDay=u}else if(l==="DTEND")r.dtend=W(m);else if(l==="DURATION"){let u=m.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);if(u){let g=parseInt(u[1]||"0")*60,f=parseInt(u[2]||"0"),s=parseInt(u[3]||"0")/60;r.duration=g+f+s}}else if(l==="RRULE")r.rrule=m;else if(l==="EXDATE"){r.exdate||(r.exdate=[]);let u=m.split(",").map(W);r.exdate.push(...u)}else l==="STATUS"&&(r.status=m.toUpperCase())}return n}function W(t){if(t.length===8)return`${t.slice(0,4)}-${t.slice(4,6)}-${t.slice(6,8)}`;if(t.includes("T")){let[e,n]=t.split("T"),r=n.replace("Z","").slice(0,6);return`${e.slice(0,4)}-${e.slice(4,6)}-${e.slice(6,8)} ${r.slice(0,2)}:${r.slice(2,4)}`}return t}function Z(t,e,n){if(!t.rrule)return t.dtstart>=e&&t.dtstart<=n?[t.dtstart]:[];let r=[],a=ke(t.rrule);if(!a)return[t.dtstart].filter(i=>i>=e&&i<=n);let o=t.dtstart,d=a.freq||"DAILY",c=a.count,m=a.until,l=a.interval||1,u=a.byday||[],g=a.bymonthday||[],f=o,s=0;for(;s<(c||1e3)&&!(f>(m||n)||f>n);){let i=u.length===0||Se(f,u),p=g.length===0||g.includes(parseInt(f.slice(8,10)));i&&p&&f>=e&&(r.push(f),s++),i&&p&&s++,f=Te(f,d,l)}return r.filter(i=>!t.exdate?.includes(i)).sort()}function ke(t){let e={};for(let n of t.split(";")){let[r,a]=n.split("=");r&&a&&(e[r.toUpperCase()]=a)}return{freq:e.FREQ,interval:e.INTERVAL?parseInt(e.INTERVAL):void 0,count:e.COUNT?parseInt(e.COUNT):void 0,until:e.UNTIL?W(e.UNTIL):void 0,byday:e.BYDAY?e.BYDAY.split(","):[],bymonthday:e.BYMONTHDAY?e.BYMONTHDAY.split(",").map(Number):[]}}function Se(t,e){let n=["MO","TU","WE","TH","FR","SA","SU"],a=(new Date(t+"T00:00:00").getDay()+6)%7;return e.some(o=>o.replace(/^[+-]?\d+/,"").toUpperCase()===n[a])}function Te(t,e,n){let[r,a,o]=t.split("-").map(Number);if(e==="DAILY"){let d=new Date(r,a-1,o+n);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`}if(e==="WEEKLY"){let d=new Date(r,a-1,o+7*n);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`}if(e==="MONTHLY"){let d=a+n,c=r+Math.floor((d-1)/12),m=(d-1)%12+1,l=new Date(c,m,0).getDate(),u=Math.min(o,l);return`${c}-${String(m).padStart(2,"0")}-${String(u).padStart(2,"0")}`}return e==="YEARLY"?`${r+n}-${String(a).padStart(2,"0")}-${String(o).padStart(2,"0")}`:t}var ge=`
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
`;function $e(t){if(typeof CSSStyleSheet<"u"&&"replaceSync"in CSSStyleSheet.prototype){let e=new CSSStyleSheet;return e.replaceSync(ge+t),e}return null}function Ce(t){let e=document.createElement("style");return e.textContent=ge+t,e}function T(t,e){let n=$e(e);n?t.adoptedStyleSheets=[n]:t.prepend(Ce(e))}var v,C,_,X=class extends HTMLElement{constructor(){super();D(this,C);D(this,v,void 0);this.attachShadow({mode:"open"})}connectedCallback(){let n=this.shadowRoot;T(n,`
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
    `,O(this,v,document.createElement("input")),E(this,v).type="file",E(this,v).accept=".csv,.ics,text/csv,text/calendar",E(this,v).setAttribute("aria-hidden","true"),E(this,v).tabIndex=-1,Object.assign(E(this,v).style,{position:"absolute",opacity:"0",pointerEvents:"none"}),this.append(E(this,v)),this.setAttribute("role","button"),this.setAttribute("tabindex","0"),this.addEventListener("dragover",r=>{r.preventDefault(),this.toggleAttribute("drag",!0)}),this.addEventListener("dragleave",()=>this.toggleAttribute("drag",!1)),this.addEventListener("drop",r=>{r.preventDefault(),this.toggleAttribute("drag",!1),x(this,C,_).call(this,r.dataTransfer?.files)}),this.addEventListener("click",()=>E(this,v).click()),this.addEventListener("keydown",r=>{(r.key==="Enter"||r.key===" ")&&(r.preventDefault(),E(this,v).click())}),E(this,v).addEventListener("change",()=>x(this,C,_).call(this,E(this,v).files??void 0))}};v=new WeakMap,C=new WeakSet,_=function(n){if(n)for(let r of n){let a=new FileReader;a.onload=()=>{this.dispatchEvent(new CustomEvent("rv-file",{bubbles:!0,composed:!0,detail:{name:r.name,text:a.result}}))},a.readAsText(r)}};var J=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"})}connectedCallback(){T(this.shadowRoot,`
      :host { display: block; }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 1.25rem;
      }
    `),this.shadowRoot.innerHTML+='<div class="grid" role="list"><slot></slot></div>'}},A,ee,P=class extends HTMLElement{constructor(){super();D(this,A);this.attachShadow({mode:"open"})}set data(n){this.setAttribute("name",n.label),this.setAttribute("cadence",n.cadence),this.setAttribute("toll",String(n.amount))}connectedCallback(){x(this,A,ee).call(this)}attributeChangedCallback(){this.isConnected&&x(this,A,ee).call(this)}};A=new WeakSet,ee=function(){let n=this.shadowRoot,r=this.getAttribute("name")??"Unknown",a=this.getAttribute("cadence")??"?",o=this.getAttribute("next")??"",d=parseFloat(this.getAttribute("toll")??"0"),c=this.getAttribute("toll-unit")??"$",m=parseFloat(this.getAttribute("stability")??"1"),l=this.getAttribute("explain")??"",u=this.id||r,g=m>=.8,f=g?"stable":"irregular",s=g?"var(--rv-accent)":"var(--rv-amber)",i=c==="$"?`$${d.toFixed(2)}/yr`:`${d} ${c}`,p=o?new Intl.DateTimeFormat("en-US",{year:"numeric",month:"short",day:"numeric"}).format(new Date(o.slice(0,10)+"T00:00:00")):"unknown";T(n,`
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
        background: color-mix(in srgb, ${s} 20%, transparent);
        color: ${s};
        border: 1px solid ${s};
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
      <article role="listitem" aria-label="${b(r)} \u2014 ${a}">
        <div class="stone">
          <h3 class="name">${b(r)}</h3>
          <p class="cadence">${b(a)}</p>
        </div>
        <div class="body">
          <dl>
            <div class="row">
              <dt>Next rising</dt>
              <dd>${b(p)}</dd>
            </div>
            <div class="row">
              <dt>Annual toll</dt>
              <dd class="toll-value">${b(i)}</dd>
            </div>
            <div class="row">
              <dt>Stability</dt>
              <dd><span class="stability-badge">${b(f)}</span></dd>
            </div>
          </dl>
          ${l?`<p class="explain">${b(l)}</p>`:""}
        </div>
        <div class="actions">
          <button class="btn-lay" data-key="${b(u)}">Lay to rest</button>
          <button class="btn-keep" data-key="${b(u)}">Still alive \u2014 keep</button>
        </div>
      </article>
    `,n.querySelector(".btn-lay")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-lay-to-rest",{bubbles:!0,composed:!0,detail:{key:u}}))}),n.querySelector(".btn-keep")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:u}}))})},P.observedAttributes=["name","cadence","next","toll","toll-unit","stability","explain"];var R,te,G=class extends HTMLElement{constructor(){super();D(this,R);this.attachShadow({mode:"open"})}connectedCallback(){x(this,R,te).call(this)}attributeChangedCallback(){this.isConnected&&x(this,R,te).call(this)}};R=new WeakSet,te=function(){let n=this.shadowRoot,r=this.getAttribute("label")??"",a=this.getAttribute("date")??"",o="";if(a){let d=new Date(a.slice(0,10)+"T00:00:00").getTime()-Date.now(),c=Math.ceil(d/864e5);o=c>0?`in ${c} day${c===1?"":"s"}`:c===0?"today":"past due"}T(n,`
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
      <span class="label">${b(r)}<slot></slot></span>
      ${o?`<span class="count" aria-label="next occurrence">${b(o)}</span>`:""}
    `},G.observedAttributes=["date","label"];var N,M,re,ne=class extends HTMLElement{constructor(){super();D(this,M);D(this,N,[]);this.attachShadow({mode:"open"})}set weekData(n){O(this,N,n),this.isConnected&&x(this,M,re).call(this)}connectedCallback(){x(this,M,re).call(this)}};N=new WeakMap,M=new WeakSet,re=function(){let n=this.shadowRoot,r=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],a=new Map;for(let l of E(this,N))a.set(`${l.day}-${l.hour}`,{label:l.label,count:l.count});T(n,`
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
    `);let o='<tr><th scope="col" class="hour-label"></th>';for(let l of r)o+=`<th scope="col">${l}</th>`;o+="</tr>";let d="";for(let l=0;l<24;l++){let u=`${String(l).padStart(2,"0")}:00`;d+=`<tr><th scope="row" class="hour-label">${u}</th>`;for(let g=0;g<7;g++){let f=a.get(`${g}-${l}`),s=f?Math.min(f.count,4):0,i=s>=2?'data-rattle="1"':"",p=f?`title="${b(f.label)}"`:"";d+=`<td class="cell" data-count="${s}" ${i} ${p} ${f?'tabindex="0"':'tabindex="-1"'} role="gridcell" aria-label="${b(f?.label??"")}"></td>`}d+="</tr>"}let c=[...a.entries()].sort(([l],[u])=>l.localeCompare(u)),m="";c.length>0&&(m=`
        <table class="text-table" aria-label="Meeting schedule text table">
          <caption>Schedule</caption>
          <thead><tr><th>Day</th><th>Hour</th><th>Meeting</th><th>Count</th></tr></thead>
          <tbody>${c.map(([u,g])=>{let[f,s]=u.split("-").map(Number);return`<tr><td>${r[f]}</td><td>${String(s).padStart(2,"0")}:00</td><td>${b(g.label)}</td><td>${g.count}</td></tr>`}).join("")}</tbody>
        </table>`),n.innerHTML=`
      <table role="grid" aria-label="Weekly meeting heatmap">
        <thead>${o}</thead>
        <tbody>${d}</tbody>
      </table>
      ${m}
    `};var I,L,oe,ae=class extends HTMLElement{constructor(){super();D(this,L);D(this,I,[]);this.attachShadow({mode:"open"})}set chartData(n){O(this,I,n),this.isConnected&&x(this,L,oe).call(this)}connectedCallback(){x(this,L,oe).call(this)}};I=new WeakMap,L=new WeakSet,oe=function(){let n=this.shadowRoot,r=E(this,I).slice(0,8),a=Math.max(...r.map(c=>c.value),1);T(n,`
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
    `);let o=r.map(c=>{let m=c.value/a*100;return`
        <div class="bar-wrap">
          <div class="bar" role="img" aria-label="${b(c.label)}: ${c.value}"
               style="height:${m}%"></div>
          <span class="week-label">${b(c.week)}</span>
        </div>`}).join(""),d=r.map(c=>`<tr><td>${b(c.week)}</td><td>${b(c.label)}</td><td>${c.value}</td></tr>`).join("");n.innerHTML=`
      <div class="chart" role="img" aria-label="8-week load chart">${o}</div>
      <table class="text-table" aria-label="Load chart data">
        <caption>Weekly load</caption>
        <thead><tr><th>Week</th><th>Label</th><th>Value</th></tr></thead>
        <tbody>${d}</tbody>
      </table>
    `};var U,se,j=class extends HTMLElement{constructor(){super();D(this,U);this.attachShadow({mode:"open"})}connectedCallback(){x(this,U,se).call(this)}attributeChangedCallback(){this.isConnected&&x(this,U,se).call(this)}};U=new WeakSet,se=function(){let n=this.shadowRoot,r=this.getAttribute("name")??"this subscription",a=this.getAttribute("next-date")??"",o=this.getAttribute("typical-amount")??"",d=this.getAttribute("series-key")??r,c=a?new Intl.DateTimeFormat("en-US",{year:"numeric",month:"long",day:"numeric"}).format(new Date(a.slice(0,10)+"T00:00:00")):"unknown";T(n,`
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
      <h3>Lay to rest: ${b(r)}</h3>
      <p class="sub">Next charge: ${b(c)}${o?` \xB7 $${b(o)}`:""}</p>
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
    `,n.getElementById("confirm-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-confirmed-lay",{bubbles:!0,composed:!0,detail:{key:d}}))}),n.getElementById("keep-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:d}}))}),n.getElementById("ics-btn")?.addEventListener("click",()=>{let m=Ae(r,a||new Date().toISOString().slice(0,10));this.dispatchEvent(new CustomEvent("rv-ics-download",{bubbles:!0,composed:!0,detail:{key:d,icsText:m}}));let l=new Blob([m],{type:"text/calendar"}),u=URL.createObjectURL(l),g=document.createElement("a");g.href=u,g.download=`${d.replace(/\s+/g,"-")}-reminder.ics`,g.click(),URL.revokeObjectURL(u)})},j.observedAttributes=["name","next-date","typical-amount","series-key"];function b(t){return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Ae(t,e){let n=new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z",r=e.replace(/-/g,"");return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//EN","BEGIN:VEVENT",`UID:revenant-${n}@revenant`,`DTSTAMP:${n}`,`DTSTART;VALUE=DATE:${r}`,`SUMMARY:Check: ${t} cancelled?`,"BEGIN:VALARM","TRIGGER:-P1D","ACTION:DISPLAY",`DESCRIPTION:Verify ${t} cancellation`,"END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function ie(){customElements.get("rv-dropzone")||customElements.define("rv-dropzone",X),customElements.get("rv-crypt")||customElements.define("rv-crypt",J),customElements.get("rv-grave")||customElements.define("rv-grave",P),customElements.get("rv-rising")||customElements.define("rv-rising",G),customElements.get("rv-haunted-week")||customElements.define("rv-haunted-week",ne),customElements.get("rv-load-chart")||customElements.define("rv-load-chart",ae),customElements.get("rv-lay-to-rest")||customElements.define("rv-lay-to-rest",j)}function q(t){if(!t)return"";let e=t.trim();e=e.replace(/\s*\[[^\]]*\]\s*/g," ");let n="fwd|fw|re|updated|new|urgent|follow\\s*up|action|closed";return e=e.replace(new RegExp(`^\\s*(${n}):\\s*`,"i"),""),e=e.replace(/\s*(#\d+|[A-Z]+-\d+|TICKET[-:]?\d+)\s*/g," "),e=e.toLowerCase(),e=e.replace(/\s+/g," "),e.trim()}function Re(){let t=s=>String(s).padStart(2,"0"),e=s=>{let i=s.getUTCFullYear(),p=t(s.getUTCMonth()+1),h=t(s.getUTCDate()),y=t(s.getUTCHours()),k=t(s.getUTCMinutes()),w=t(s.getUTCSeconds());return`${i}${p}${h}T${y}${k}${w}Z`},n=(s,i)=>(s.setUTCDate(s.getUTCDate()+i),s),r=(s,i)=>(s.setUTCMonth(s.getUTCMonth()+i),s),a=(s,i)=>{let p=s.getUTCDay(),h=(i-p+7)%7||7;return n(new Date(s),h)},o=new Date;o.setUTCHours(0,0,0,0);let d=[["Weekly Sync",e(a(r(new Date(o),-11),1)),"FREQ=WEEKLY;BYDAY=MO"],["Sprint Planning",e(a(r(new Date(o),-7),1)),"FREQ=WEEKLY;BYDAY=MO;INTERVAL=2"],["Monthly All-Hands",e(a(r(new Date(o),-4),2)),"FREQ=MONTHLY;BYDAY=1TU"],["Quarterly Review",e(r(new Date(o),-6)),"FREQ=MONTHLY;INTERVAL=3"],["Daily Stand-up",e(new Date(a(r(new Date(o),-3),1).getTime()+15*36e5)),"FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR"],["Project Kickoff",e(r(new Date(o),-2)),"FREQ=MONTHLY"]],c=`BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Revenant//EN
CALSCALE:GREGORIAN
`;for(let[s,i,p]of d){let h=e(n(new Date(i.slice(0,8)),1));c+=`BEGIN:VEVENT
SUMMARY:${s}
DTSTART:${i}
DTEND:${h}
RRULE:${p}
END:VEVENT
`}let m=a(r(new Date(o),-8),1);for(let s=0;s<4;s++){let i=n(new Date(m),s*7);if(i>=o){let p=e(n(new Date(i),.02));c+=`BEGIN:VEVENT
SUMMARY:1:1 Check-in with Manager
DTSTART:${e(i)}
DTEND:${p}
END:VEVENT
`}}let l=new Date(r(new Date(o),-5)),u=l.getUTCDay();l.setUTCDate(l.getUTCDate()+((5-u+7)%7||7));let g=e(n(new Date(l),1.5));c+=`BEGIN:VEVENT
SUMMARY:Team Retro
DTSTART:${e(l)}
DTEND:${g}
RRULE:FREQ=WEEKLY;BYDAY=FR;INTERVAL=2
END:VEVENT
`;let f=e(n(new Date(o),-59));return c+=`BEGIN:VEVENT
SUMMARY:Old Event
DTSTART:${e(n(new Date(o),-60))}
DTEND:${f}
STATUS:CANCELLED
END:VEVENT
`,c+"END:VCALENDAR"}var fe=Re();ie();var le=new Set,Ne=t=>{let e=t.split(/[ T]/)[1],n=e?parseInt(e.slice(0,2),10):NaN;return isNaN(n)?9:n},Me=(t,e)=>{let n=new Date(t.replace(" ","T")+"Z").getTime(),r=new Date(e.replace(" ","T")+"Z").getTime();return isNaN(n)||isNaN(r)?60:Math.max(1,Math.round((r-n)/6e4))};function be(t,e){let n=Q(e),r=new Date().toISOString().slice(0,10),a=S(r,-365),o=S(r,56),d=new Map,c=[],m=[];for(let s of n){if(s.allDay||!s.summary)continue;let i=s.duration||60;s.dtstart&&s.dtend&&(i=Me(s.dtstart,s.dtend));let p=q(s.summary);if(d.has(p)||d.set(p,Ne(s.dtstart??"")),s.rrule){let h=s.dtstart?s.dtstart.slice(0,10):s.dtstart,y={...s,dtstart:h},k=Z(y,a,o);for(let w of k)c.push({key:p,label:s.summary,date:w,amount:i,unit:"minutes",source:"from RRULE"})}else s.dtstart&&s.dtstart.slice(0,10)>=a&&s.dtstart.slice(0,10)<=o&&m.push({key:p,label:s.summary,date:s.dtstart.slice(0,10),amount:i,unit:"minutes",source:"detected from repeats"})}let l=z(H(c),q).series,u=z(H(m),q).series,g=s=>i=>({...i,source:s,startHour:d.get(i.key)??9,annualToll:i.annualToll/60}),f=[...l.map(g("from RRULE")),...u.map(g("detected from repeats"))].sort((s,i)=>i.annualToll-s.annualToll);he(f,r)}function he(t,e){let n=document.getElementById("app");if(!n)return;if(!t.length){n.innerHTML='<p>No recurring meetings found.</p><button id="back">Back</button>',document.getElementById("back")?.addEventListener("click",ce);return}let r=t.filter(i=>!le.has(i.key)).reduce((i,p)=>i+p.annualToll,0).toFixed(1),a=i=>new Intl.DateTimeFormat("en-US",{year:"numeric",month:"short",day:"numeric"}).format(new Date(i+"T00:00:00Z")),o=t.map(i=>{let p=le.has(i.key),h=w=>w.replace(/"/g,"&quot;"),y=i.source==="from RRULE"?"RRULE":"detected",k=p?"kept":"";return`<rv-grave data-key="${i.key}" name="${h(i.label)}"
        cadence="${i.cadence}" next="${a(i.nextDate)}"
        toll="${i.annualToll.toFixed(1)}" toll-unit="hrs/yr"
        stability="${i.stability.toFixed(2)}" explain="${h(i.explain)}"
        source="${y}" class="${k}"></rv-grave>`}).join(""),d=[];for(let i=0;i<8;i++){let p=S(e,i*7),h=S(p,6),y=0;for(let k of t)for(let w of k.dates)w>=p&&w<=h&&(y+=k.typicalAmount/60);d.push({week:p,value:Math.round(y*10)/10,label:`W${i+1}`})}let c=new Date(e+"T00:00:00Z"),m=c.getUTCDay(),l=m===0?-6:1-m,u=new Date(c);u.setUTCDate(c.getUTCDate()+l);let g=new Date(u);g.setUTCDate(u.getUTCDate()+7);let f=[],s=new Map;for(let i of t){let p=i.startHour;for(let h of i.dates){let y=new Date(h+"T00:00:00Z");if(y<u||y>=g)continue;let w=`${y.getUTCDay()}-${p}`,de=s.get(w)??{label:i.label,count:0};s.set(w,{label:de.label,count:de.count+1})}}for(let[i,p]of s){let[h,y]=i.split("-").map(Number);f.push({day:h,hour:y,label:p.label,count:p.count})}n.innerHTML=`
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
    <rv-crypt>${o}</rv-crypt>
    <button id="back">Back</button>
  `,document.querySelector("#load-chart").chartData=d,document.querySelector("#haunted-week").weekData=f,document.getElementById("back")?.addEventListener("click",ce),document.querySelectorAll("rv-grave").forEach(i=>{i.addEventListener("click",()=>{let p=t.find(h=>h.key===i.getAttribute("data-key"));p&&Ie(p,t,e)})})}function Ie(t,e,n){let r=document.getElementById("lay-to-rest-dialog"),a=document.getElementById("dialog-series-name"),o=document.getElementById("dialog-drafts"),d=document.getElementById("dialog-keep");a&&(a.textContent=t.label);let c=t.annualToll.toFixed(1),m=[{title:"End the series",text:`Hi, cancel ${t.label}. It takes ${c} hrs/yr.`},{title:"Biweekly",text:`Move ${t.label} to biweekly? Save ${c} hrs/yr.`},{title:"Make optional",text:`${t.label} optional? Currently ${c} hrs/yr.`}];o&&(o.innerHTML=m.map(l=>`
      <div class="draft">
        <div class="draft-title">${l.title}</div>
        <div class="draft-text">${l.text}</div>
        <button class="copy-btn" data-text="${l.text.replace(/"/g,"&quot;")}">Copy</button>
      </div>
    `).join(""),document.querySelectorAll(".copy-btn").forEach(l=>{l.addEventListener("click",()=>{let u=l.getAttribute("data-text");navigator.clipboard.writeText(u).catch(()=>{let g=document.createElement("textarea");g.value=u,document.body.appendChild(g),g.select(),document.execCommand("copy"),document.body.removeChild(g)}),l.textContent="Copied!",setTimeout(()=>{l.textContent="Copy"},2e3)})})),d&&(d.onclick=()=>{le.add(t.key),r?.classList.remove("active"),he(e,n)}),document.getElementById("dialog-close").onclick=()=>r?.classList.remove("active"),r?.classList.add("active")}function ce(){let t=document.getElementById("app");t&&(t.innerHTML=`
    <rv-dropzone id="dz">Drop an .ics calendar export or click to upload</rv-dropzone>
    <button id="sample-btn">Try the sample</button>
  `,document.querySelector("#dz")?.addEventListener("rv-file",e=>be(e.detail.name,e.detail.text)),document.getElementById("sample-btn")?.addEventListener("click",()=>be("sample.ics",fe)))}ce();
