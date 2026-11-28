var H=(t,n,e)=>{if(!n.has(t))throw TypeError("Cannot "+e)};var g=(t,n,e)=>(H(t,n,"read from private field"),e?e.call(t):n.get(t)),v=(t,n,e)=>{if(n.has(t))throw TypeError("Cannot add the same private member more than once");n instanceof WeakSet?n.add(t):n.set(t,e)},N=(t,n,e,r)=>(H(t,n,"write to private field"),r?r.call(t,e):n.set(t,e),e);var h=(t,n,e)=>(H(t,n,"access private method"),e);var de=[31,28,31,30,31,30,31,31,30,31,30,31];function k(t){return t%4===0&&t%100!==0||t%400===0}function I(t,n){return n===1&&k(t)?29:de[n]}function M(t){let[n,e,r]=t.split("-").map(Number),a=0;if(n>=1970)for(let o=1970;o<n;o++)a+=k(o)?366:365;else for(let o=n;o<1970;o++)a-=k(o)?366:365;for(let o=0;o<e-1;o++)a+=I(n,o);return a+=r,a}function ae(t){let n=1970,e=t;if(e>=0)for(;e>0;){let o=k(n)?366:365;if(e>=o)e-=o,n++;else break}else for(;e<0;){n--;let o=k(n)?366:365;e+=o}let r=0;for(;r<12&&e>I(n,r);)e-=I(n,r),r++;let a=e;return`${n}-${String(r+1).padStart(2,"0")}-${String(a).padStart(2,"0")}`}function U(t,n){return ae(M(t)+n)}function L(t,n){let[e,r,a]=t.split("-").map(Number),o=r+n,s=e;for(;o>12;)o-=12,s++;for(;o<1;)o+=12,s--;let l=I(s,o-1),c=Math.min(a,l);return`${s}-${String(o).padStart(2,"0")}-${String(c).padStart(2,"0")}`}function O(t,n){return M(n)-M(t)}function F(t,n){let e={};for(let r of t)n?.has(r.key)||(e[r.key]||(e[r.key]=[]),e[r.key].push(r));return e}var ue=[{name:"weekly",periodDays:7,tolerance:1},{name:"biweekly",periodDays:14,tolerance:1},{name:"fourweekly",periodDays:28,tolerance:2},{name:"monthly",periodDays:30,tolerance:3,monthStep:1},{name:"quarterly",periodDays:91,tolerance:4,monthStep:3},{name:"yearly",periodDays:365,tolerance:5,monthStep:12}];function me(t,n){if(t.length<2)return 0;if(n.monthStep){let e=1;for(let r=1;r<t.length;r++){let a=L(t[0],n.monthStep*r);Math.abs(O(a,t[r]))<=n.tolerance&&e++}return e/t.length}else{let e=[];for(let a=1;a<t.length;a++)e.push(O(t[a-1],t[a]));let r=0;for(let a of e)Math.abs(a-n.periodDays)<=n.tolerance&&r++;return r/e.length}}function pe(t,n){if(t.length===0)return"";let e=t[t.length-1];return n.monthStep?L(t[0],n.monthStep*t.length):U(e,n.periodDays)}function be(t){if(t.length===0)return 0;if(t.every(a=>a===t[0]))return 1;let n=t.reduce((a,o)=>a+o,0)/t.length,e=t.reduce((a,o)=>a+(o-n)**2,0)/t.length,r=Math.sqrt(e);return r===0?1:n===0?0:Math.max(0,1-r/n)}function fe(t){return[...t].sort()}function oe(t){if(t.length<2)return null;let n=fe(t.map(i=>i.date)),e=t.sort((i,d)=>i.date.localeCompare(d.date)).map(i=>i.amount),r=null;for(let i of ue){let d=me(n,i);d>=.75&&(!r||d>r.regularity)&&(r={cfg:i,regularity:d})}if(!r)return null;let a=r.cfg,o=Math.min(...e),s=Math.max(...e),l=(o+s)/2,c=a.name==="weekly"?52:a.name==="biweekly"?26:a.name==="fourweekly"?13:a.name==="monthly"?12:a.name==="quarterly"?4:1;return{key:t[0].key,label:t[0].label,cadence:a.name,dates:n,amounts:e,regularity:r.regularity,nextDate:pe(n,a),typicalAmount:l,firstAmount:e[0],lastAmount:e[e.length-1],periodsPerYear:c,annualToll:l*c,stability:be(e),explain:`rose ${n.length} times, every ${a.name} (\xB1${a.tolerance} days), ${Math.round(r.regularity*100)}% regular`}}function P(t,n){let e=[],r=[],a=[];for(let[o,s]of Object.entries(t)){if(s.length<2){a.push(o);continue}let l=oe(s);l?e.push(l):r.push(o)}return{series:e,skipped:r,singles:a}}function se(t){let n=t.split(/\r?\n/),e=[],r="";for(let a of n)a.match(/^[ \t]/)&&r?r+=a.slice(1):(r&&e.push(r),r=a);return r&&e.push(r),e}function j(t){let n=se(t),e=[],r=null,a=!1;for(let o of n){let[s,...l]=o.split(":"),c=l.join(":"),i=s.split(";")[0];if(i==="BEGIN"&&c==="VEVENT")a=!0,r={};else if(i==="END"&&c==="VEVENT")r&&e.push(r),r=null,a=!1;else if(a&&r){if(i==="SUMMARY")r.summary=c;else if(i==="DTSTART"){let d=/^\d{8}$/.test(c);r.dtstart=V(c),r.allDay=d}else if(i==="DTEND")r.dtend=V(c);else if(i==="DURATION"){let d=c.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);if(d){let p=parseInt(d[1]||"0")*60,m=parseInt(d[2]||"0"),b=parseInt(d[3]||"0")/60;r.duration=p+m+b}}else if(i==="RRULE")r.rrule=c;else if(i==="EXDATE"){r.exdate||(r.exdate=[]);let d=c.split(",").map(V);r.exdate.push(...d)}}}return e}function V(t){if(t.length===8)return`${t.slice(0,4)}-${t.slice(4,6)}-${t.slice(6,8)}`;if(t.includes("T")){let[n,e]=t.split("T"),r=e.replace("Z","").slice(0,6);return`${n.slice(0,4)}-${n.slice(4,6)}-${n.slice(6,8)} ${r.slice(0,2)}:${r.slice(2,4)}`}return t}function W(t,n,e){if(!t.rrule)return t.dtstart>=n&&t.dtstart<=e?[t.dtstart]:[];let r=[],a=ge(t.rrule);if(!a)return[t.dtstart].filter(y=>y>=n&&y<=e);let o=t.dtstart,s=a.freq||"DAILY",l=a.count,c=a.until,i=a.interval||1,d=a.byday||[],p=a.bymonthday||[],m=o,b=0;for(;b<(l||1e3)&&!(m>(c||e)||m>e);){let y=d.length===0||he(m,d),E=p.length===0||p.includes(parseInt(m.slice(8,10)));y&&E&&m>=n&&(r.push(m),b++),y&&E&&b++,m=ye(m,s,i)}return r.filter(y=>!t.exdate?.includes(y)).sort()}function ge(t){let n={};for(let e of t.split(";")){let[r,a]=e.split("=");r&&a&&(n[r.toUpperCase()]=a)}return{freq:n.FREQ,interval:n.INTERVAL?parseInt(n.INTERVAL):void 0,count:n.COUNT?parseInt(n.COUNT):void 0,until:n.UNTIL?V(n.UNTIL):void 0,byday:n.BYDAY?n.BYDAY.split(","):[],bymonthday:n.BYMONTHDAY?n.BYMONTHDAY.split(",").map(Number):[]}}function he(t,n){let e=["MO","TU","WE","TH","FR","SA","SU"],a=(new Date(t+"T00:00:00").getDay()+6)%7;return n.some(o=>o.replace(/^[+-]?\d+/,"").toUpperCase()===e[a])}function ye(t,n,e){let[r,a,o]=t.split("-").map(Number);if(n==="DAILY"){let s=new Date(r,a-1,o+e);return`${s.getFullYear()}-${String(s.getMonth()+1).padStart(2,"0")}-${String(s.getDate()).padStart(2,"0")}`}if(n==="WEEKLY"){let s=new Date(r,a-1,o+7*e);return`${s.getFullYear()}-${String(s.getMonth()+1).padStart(2,"0")}-${String(s.getDate()).padStart(2,"0")}`}if(n==="MONTHLY"){let s=a+e,l=r+Math.floor((s-1)/12),c=(s-1)%12+1,i=new Date(l,c,0).getDate(),d=Math.min(o,i);return`${l}-${String(c).padStart(2,"0")}-${String(d).padStart(2,"0")}`}return n==="YEARLY"?`${r+e}-${String(a).padStart(2,"0")}-${String(o).padStart(2,"0")}`:t}var ie=`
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
`;function ve(t){if(typeof CSSStyleSheet<"u"&&"replaceSync"in CSSStyleSheet.prototype){let n=new CSSStyleSheet;return n.replaceSync(ie+t),n}return null}function xe(t){let n=document.createElement("style");return n.textContent=ie+t,n}function x(t,n){let e=ve(n);e?t.adoptedStyleSheets=[e]:t.prepend(xe(n))}var f,w,q,G=class extends HTMLElement{constructor(){super();v(this,w);v(this,f,void 0);this.attachShadow({mode:"open"})}connectedCallback(){let e=this.shadowRoot;x(e,`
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
    `,N(this,f,document.createElement("input")),g(this,f).type="file",g(this,f).accept=".csv,.ics,text/csv,text/calendar",g(this,f).setAttribute("aria-hidden","true"),g(this,f).tabIndex=-1,Object.assign(g(this,f).style,{position:"absolute",opacity:"0",pointerEvents:"none"}),this.append(g(this,f)),this.setAttribute("role","button"),this.setAttribute("tabindex","0"),this.addEventListener("dragover",r=>{r.preventDefault(),this.toggleAttribute("drag",!0)}),this.addEventListener("dragleave",()=>this.toggleAttribute("drag",!1)),this.addEventListener("drop",r=>{r.preventDefault(),this.toggleAttribute("drag",!1),h(this,w,q).call(this,r.dataTransfer?.files)}),this.addEventListener("click",()=>g(this,f).click()),this.addEventListener("keydown",r=>{(r.key==="Enter"||r.key===" ")&&(r.preventDefault(),g(this,f).click())}),g(this,f).addEventListener("change",()=>h(this,w,q).call(this,g(this,f).files??void 0))}};f=new WeakMap,w=new WeakSet,q=function(e){if(e)for(let r of e){let a=new FileReader;a.onload=()=>{this.dispatchEvent(new CustomEvent("rv-file",{bubbles:!0,composed:!0,detail:{name:r.name,text:a.result}}))},a.readAsText(r)}};var _=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"})}connectedCallback(){x(this.shadowRoot,`
      :host { display: block; }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 1.25rem;
      }
    `),this.shadowRoot.innerHTML+='<div class="grid" role="list"><slot></slot></div>'}},D,Q,Y=class extends HTMLElement{constructor(){super();v(this,D);this.attachShadow({mode:"open"})}set data(e){this.setAttribute("name",e.label),this.setAttribute("cadence",e.cadence),this.setAttribute("toll",String(e.amount))}connectedCallback(){h(this,D,Q).call(this)}attributeChangedCallback(){this.isConnected&&h(this,D,Q).call(this)}};D=new WeakSet,Q=function(){let e=this.shadowRoot,r=this.getAttribute("name")??"Unknown",a=this.getAttribute("cadence")??"?",o=this.getAttribute("next")??"",s=parseFloat(this.getAttribute("toll")??"0"),l=this.getAttribute("toll-unit")??"$",c=parseFloat(this.getAttribute("stability")??"1"),i=this.getAttribute("explain")??"",d=this.id||r,p=c>=.8,m=p?"stable":"irregular",b=p?"var(--rv-accent)":"var(--rv-amber)",y=l==="$"?`$${s.toFixed(2)}/yr`:`${s} ${l}`,E=o?new Intl.DateTimeFormat(void 0,{year:"numeric",month:"short",day:"numeric"}).format(new Date(o+"T00:00:00")):"unknown";x(e,`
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
    `),e.innerHTML=`
      <article role="listitem" aria-label="${u(r)} \u2014 ${a}">
        <div class="stone">
          <h3 class="name">${u(r)}</h3>
          <p class="cadence">${u(a)}</p>
        </div>
        <div class="body">
          <dl>
            <div class="row">
              <dt>Next rising</dt>
              <dd>${u(E)}</dd>
            </div>
            <div class="row">
              <dt>Annual toll</dt>
              <dd class="toll-value">${u(y)}</dd>
            </div>
            <div class="row">
              <dt>Stability</dt>
              <dd><span class="stability-badge">${u(m)}</span></dd>
            </div>
          </dl>
          ${i?`<p class="explain">${u(i)}</p>`:""}
        </div>
        <div class="actions">
          <button class="btn-lay" data-key="${u(d)}">Lay to rest</button>
          <button class="btn-keep" data-key="${u(d)}">Still alive \u2014 keep</button>
        </div>
      </article>
    `,e.querySelector(".btn-lay")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-lay-to-rest",{bubbles:!0,composed:!0,detail:{key:d}}))}),e.querySelector(".btn-keep")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:d}}))})},Y.observedAttributes=["name","cadence","next","toll","toll-unit","stability","explain"];var S,Z,z=class extends HTMLElement{constructor(){super();v(this,S);this.attachShadow({mode:"open"})}connectedCallback(){h(this,S,Z).call(this)}attributeChangedCallback(){this.isConnected&&h(this,S,Z).call(this)}};S=new WeakSet,Z=function(){let e=this.shadowRoot,r=this.getAttribute("label")??"",a=this.getAttribute("date")??"",o="";if(a){let s=new Date(a+"T00:00:00").getTime()-Date.now(),l=Math.ceil(s/864e5);o=l>0?`in ${l} day${l===1?"":"s"}`:l===0?"today":"past due"}x(e,`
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
      <span class="label">${u(r)}<slot></slot></span>
      ${o?`<span class="count" aria-label="next occurrence">${u(o)}</span>`:""}
    `},z.observedAttributes=["date","label"];var $,A,X,K=class extends HTMLElement{constructor(){super();v(this,A);v(this,$,[]);this.attachShadow({mode:"open"})}set weekData(e){N(this,$,e),this.isConnected&&h(this,A,X).call(this)}connectedCallback(){h(this,A,X).call(this)}};$=new WeakMap,A=new WeakSet,X=function(){let e=this.shadowRoot,r=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],a=new Map;for(let i of g(this,$))a.set(`${i.day}-${i.hour}`,{label:i.label,count:i.count});x(e,`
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
    `);let o='<tr><th scope="col" class="hour-label"></th>';for(let i of r)o+=`<th scope="col">${i}</th>`;o+="</tr>";let s="";for(let i=0;i<24;i++){let d=`${String(i).padStart(2,"0")}:00`;s+=`<tr><th scope="row" class="hour-label">${d}</th>`;for(let p=0;p<7;p++){let m=a.get(`${p}-${i}`),b=m?Math.min(m.count,4):0,y=b>=2?'data-rattle="1"':"",E=m?`title="${u(m.label)}"`:"";s+=`<td class="cell" data-count="${b}" ${y} ${E} ${m?'tabindex="0"':'tabindex="-1"'} role="gridcell" aria-label="${u(m?.label??"")}"></td>`}s+="</tr>"}let l=[...a.entries()].sort(([i],[d])=>i.localeCompare(d)),c="";l.length>0&&(c=`
        <table class="text-table" aria-label="Meeting schedule text table">
          <caption>Schedule</caption>
          <thead><tr><th>Day</th><th>Hour</th><th>Meeting</th><th>Count</th></tr></thead>
          <tbody>${l.map(([d,p])=>{let[m,b]=d.split("-").map(Number);return`<tr><td>${r[m]}</td><td>${String(b).padStart(2,"0")}:00</td><td>${u(p.label)}</td><td>${p.count}</td></tr>`}).join("")}</tbody>
        </table>`),e.innerHTML=`
      <table role="grid" aria-label="Weekly meeting heatmap">
        <thead>${o}</thead>
        <tbody>${s}</tbody>
      </table>
      ${c}
    `};var T,C,ee,J=class extends HTMLElement{constructor(){super();v(this,C);v(this,T,[]);this.attachShadow({mode:"open"})}set chartData(e){N(this,T,e),this.isConnected&&h(this,C,ee).call(this)}connectedCallback(){h(this,C,ee).call(this)}};T=new WeakMap,C=new WeakSet,ee=function(){let e=this.shadowRoot,r=g(this,T).slice(0,8),a=Math.max(...r.map(l=>l.value),1);x(e,`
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
    `);let o=r.map(l=>{let c=l.value/a*100;return`
        <div class="bar-wrap">
          <div class="bar" role="img" aria-label="${u(l.label)}: ${l.value}"
               style="height:${c}%"></div>
          <span class="week-label">${u(l.week)}</span>
        </div>`}).join(""),s=r.map(l=>`<tr><td>${u(l.week)}</td><td>${u(l.label)}</td><td>${l.value}</td></tr>`).join("");e.innerHTML=`
      <div class="chart" role="img" aria-label="8-week load chart">${o}</div>
      <table class="text-table" aria-label="Load chart data">
        <caption>Weekly load</caption>
        <thead><tr><th>Week</th><th>Label</th><th>Value</th></tr></thead>
        <tbody>${s}</tbody>
      </table>
    `};var R,te,B=class extends HTMLElement{constructor(){super();v(this,R);this.attachShadow({mode:"open"})}connectedCallback(){h(this,R,te).call(this)}attributeChangedCallback(){this.isConnected&&h(this,R,te).call(this)}};R=new WeakSet,te=function(){let e=this.shadowRoot,r=this.getAttribute("name")??"this subscription",a=this.getAttribute("next-date")??"",o=this.getAttribute("typical-amount")??"",s=this.getAttribute("series-key")??r,l=a?new Intl.DateTimeFormat(void 0,{year:"numeric",month:"long",day:"numeric"}).format(new Date(a+"T00:00:00")):"unknown";x(e,`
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
      <h3>Lay to rest: ${u(r)}</h3>
      <p class="sub">Next charge: ${u(l)}${o?` \xB7 $${u(o)}`:""}</p>
      <fieldset>
        <legend>Cancellation checklist</legend>
        <ol>
          <li><label><input type="checkbox">Find your account in the app or website</label></li>
          <li><label><input type="checkbox">Navigate to subscriptions or billing</label></li>
          <li><label><input type="checkbox">Select <em>${u(r)}</em> and request cancellation</label></li>
          <li><label><input type="checkbox">Save the confirmation email or screenshot</label></li>
          <li><label><input type="checkbox">Check next statement to confirm no charge</label></li>
        </ol>
      </fieldset>
      <div class="actions">
        <button class="btn-ics" id="ics-btn">Download reminder .ics</button>
        <button class="btn-confirm" id="confirm-btn">Mark laid to rest</button>
        <button class="btn-keep" id="keep-btn">Still alive \u2014 keep it</button>
      </div>
    `,e.getElementById("confirm-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-confirmed-lay",{bubbles:!0,composed:!0,detail:{key:s}}))}),e.getElementById("keep-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:s}}))}),e.getElementById("ics-btn")?.addEventListener("click",()=>{let c=Ee(r,a||new Date().toISOString().slice(0,10));this.dispatchEvent(new CustomEvent("rv-ics-download",{bubbles:!0,composed:!0,detail:{key:s,icsText:c}}));let i=new Blob([c],{type:"text/calendar"}),d=URL.createObjectURL(i),p=document.createElement("a");p.href=d,p.download=`${s.replace(/\s+/g,"-")}-reminder.ics`,p.click(),URL.revokeObjectURL(d)})},B.observedAttributes=["name","next-date","typical-amount","series-key"];function u(t){return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Ee(t,n){let e=new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z",r=n.replace(/-/g,"");return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//EN","BEGIN:VEVENT",`UID:revenant-${e}@revenant`,`DTSTAMP:${e}`,`DTSTART;VALUE=DATE:${r}`,`SUMMARY:Check: ${t} cancelled?`,"BEGIN:VALARM","TRIGGER:-P1D","ACTION:DISPLAY",`DESCRIPTION:Verify ${t} cancellation`,"END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function re(){customElements.get("rv-dropzone")||customElements.define("rv-dropzone",G),customElements.get("rv-crypt")||customElements.define("rv-crypt",_),customElements.get("rv-grave")||customElements.define("rv-grave",Y),customElements.get("rv-rising")||customElements.define("rv-rising",z),customElements.get("rv-haunted-week")||customElements.define("rv-haunted-week",K),customElements.get("rv-load-chart")||customElements.define("rv-load-chart",J),customElements.get("rv-lay-to-rest")||customElements.define("rv-lay-to-rest",B)}re();function ne(){return document.getElementById("app")??document.body}function le(){ne().innerHTML=`
    <rv-dropzone id="dz">Drop an .ics calendar export or click to upload</rv-dropzone>
    <button id="sample-btn">Try the sample</button>
  `,document.querySelector("#dz")?.addEventListener("rv-file",t=>{ce(t.detail.name,t.detail.text)}),document.getElementById("sample-btn")?.addEventListener("click",ke)}function ke(){ce("sample.ics",De)}function ce(t,n){let e=j(n),r=new Date().toISOString().slice(0,10),a=new Date(Date.now()+365*24*60*60*1e3).toISOString().slice(0,10),o=[];for(let c of e){if(!c.rrule){c.dtstart&&o.push({key:c.summary,label:c.summary,date:c.dtstart.slice(0,10),amount:1,unit:"time",source:c.summary});continue}let i=W(c,r,a);for(let d of i)o.push({key:c.summary,label:c.summary,date:d,amount:1,unit:"time",source:c.summary})}let s=F(o),{series:l}=P(s);we(l)}function we(t){if(t.length===0){ne().innerHTML=`<p>No recurring meetings found.</p>
      <button id="back">Back</button>`,document.getElementById("back")?.addEventListener("click",le);return}let n=t.map(e=>{let r=e.label.replace(/"/g,"&quot;"),a=e.explain.replace(/"/g,"&quot;");return`<rv-grave name="${r}" cadence="${e.cadence}"
      next="${e.nextDate}" toll="${e.annualToll.toFixed(0)}" toll-unit="hrs/yr"
      stability="${e.stability.toFixed(2)}" explain="${a}"></rv-grave>`}).join(`
    `);ne().innerHTML=`<rv-crypt>${n}</rv-crypt>`}var De=`BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Revenant//EN
BEGIN:VEVENT
SUMMARY:Specter Sync
DTSTART:20260901T090000Z
RRULE:FREQ=WEEKLY;BYDAY=MO
END:VEVENT
BEGIN:VEVENT
SUMMARY:Wraith Weekly
DTSTART:20260902T100000Z
RRULE:FREQ=WEEKLY;BYDAY=TU
END:VEVENT
BEGIN:VEVENT
SUMMARY:Phantom Planning
DTSTART:20260901T140000Z
RRULE:FREQ=MONTHLY;BYDAY=1MO
END:VEVENT
END:VCALENDAR`;le();
