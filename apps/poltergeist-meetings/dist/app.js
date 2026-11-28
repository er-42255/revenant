var K=(t,e,n)=>{if(!e.has(t))throw TypeError("Cannot "+n)};var v=(t,e,n)=>(K(t,e,"read from private field"),n?n.call(t):e.get(t)),x=(t,e,n)=>{if(e.has(t))throw TypeError("Cannot add the same private member more than once");e instanceof WeakSet?e.add(t):e.set(t,n)},U=(t,e,n,r)=>(K(t,e,"write to private field"),r?r.call(t,n):e.set(t,n),n);var E=(t,e,n)=>(K(t,e,"access private method"),n);var ve=[31,28,31,30,31,30,31,31,30,31,30,31];function T(t){return t%4===0&&t%100!==0||t%400===0}function V(t,e){return e===1&&T(t)?29:ve[e]}function B(t){let[e,n,r]=t.split("-").map(Number),a=0;if(e>=1970)for(let o=1970;o<e;o++)a+=T(o)?366:365;else for(let o=e;o<1970;o++)a-=T(o)?366:365;for(let o=0;o<n-1;o++)a+=V(e,o);return a+=r,a}function me(t){let e=1970,n=t;if(n>=0)for(;n>0;){let o=T(e)?366:365;if(n>=o)n-=o,e++;else break}else for(;n<0;){e--;let o=T(e)?366:365;n+=o}let r=0;for(;r<12&&n>V(e,r);)n-=V(e,r),r++;let a=n;return`${e}-${String(r+1).padStart(2,"0")}-${String(a).padStart(2,"0")}`}function k(t,e){return me(B(t)+e)}function F(t,e){let[n,r,a]=t.split("-").map(Number),o=r+e,d=n;for(;o>12;)o-=12,d++;for(;o<1;)o+=12,d--;let l=V(d,o-1),p=Math.min(a,l);return`${d}-${String(o).padStart(2,"0")}-${String(p).padStart(2,"0")}`}function H(t,e){return B(e)-B(t)}function z(t,e){let n={};for(let r of t)e?.has(r.key)||(n[r.key]||(n[r.key]=[]),n[r.key].push(r));return n}var Ee=[{name:"weekly",periodDays:7,tolerance:1},{name:"biweekly",periodDays:14,tolerance:1},{name:"fourweekly",periodDays:28,tolerance:2},{name:"monthly",periodDays:30,tolerance:3,monthStep:1},{name:"quarterly",periodDays:91,tolerance:4,monthStep:3},{name:"yearly",periodDays:365,tolerance:5,monthStep:12}];function xe(t,e){if(t.length<2)return 0;if(e.monthStep){let n=1;for(let r=1;r<t.length;r++){let a=F(t[0],e.monthStep*r);Math.abs(H(a,t[r]))<=e.tolerance&&n++}return n/t.length}else{let n=[];for(let a=1;a<t.length;a++)n.push(H(t[a-1],t[a]));let r=0;for(let a of n)Math.abs(a-e.periodDays)<=e.tolerance&&r++;return r/n.length}}function we(t,e){if(t.length===0)return"";let n=t[t.length-1];return e.monthStep?F(t[0],e.monthStep*t.length):k(n,e.periodDays)}function De(t){if(t.length===0)return 0;if(t.every(a=>a===t[0]))return 1;let e=t.reduce((a,o)=>a+o,0)/t.length,n=t.reduce((a,o)=>a+(o-e)**2,0)/t.length,r=Math.sqrt(n);return r===0?1:e===0?0:Math.max(0,1-r/e)}function ke(t){return[...t].sort()}function pe(t){if(t.length<2)return null;let e=ke(t.map(i=>i.date)),n=t.sort((i,m)=>i.date.localeCompare(m.date)).map(i=>i.amount),r=null;for(let i of Ee){let m=xe(e,i);m>=.75&&(!r||m>r.regularity)&&(r={cfg:i,regularity:m})}if(!r)return null;let a=r.cfg,o=Math.min(...n),d=Math.max(...n),l=(o+d)/2,p=a.name==="weekly"?52:a.name==="biweekly"?26:a.name==="fourweekly"?13:a.name==="monthly"?12:a.name==="quarterly"?4:1;return{key:t[0].key,label:t[0].label,cadence:a.name,dates:e,amounts:n,regularity:r.regularity,nextDate:we(e,a),typicalAmount:l,firstAmount:n[0],lastAmount:n[n.length-1],periodsPerYear:p,annualToll:l*p,stability:De(n),explain:`rose ${e.length} times, every ${a.name} (\xB1${a.tolerance} days), ${Math.round(r.regularity*100)}% regular`}}function W(t,e){let n=[],r=[],a=[];for(let[o,d]of Object.entries(t)){if(d.length<2){a.push(o);continue}let l=pe(d);l?n.push(l):r.push(o)}return{series:n,skipped:r,singles:a}}function fe(t){let e=t.split(/\r?\n/),n=[],r="";for(let a of e)a.match(/^[ \t]/)&&r?r+=a.slice(1):(r&&n.push(r),r=a);return r&&n.push(r),n}function Q(t){let e=fe(t),n=[],r=null,a=!1;for(let o of e){let[d,...l]=o.split(":"),p=l.join(":"),i=d.split(";")[0];if(i==="BEGIN"&&p==="VEVENT")a=!0,r={};else if(i==="END"&&p==="VEVENT")r&&r.status!=="CANCELLED"&&n.push(r),r=null,a=!1;else if(a&&r)if(i==="SUMMARY")r.summary=p;else if(i==="DTSTART"){let m=/^\d{8}$/.test(p);r.dtstart=P(p),r.allDay=m}else if(i==="DTEND")r.dtend=P(p);else if(i==="DURATION"){let m=p.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);if(m){let c=parseInt(m[1]||"0")*60,f=parseInt(m[2]||"0"),s=parseInt(m[3]||"0")/60;r.duration=c+f+s}}else if(i==="RRULE")r.rrule=p;else if(i==="EXDATE"){r.exdate||(r.exdate=[]);let m=p.split(",").map(P);r.exdate.push(...m)}else i==="STATUS"&&(r.status=p.toUpperCase())}return n}function P(t){if(t.length===8)return`${t.slice(0,4)}-${t.slice(4,6)}-${t.slice(6,8)}`;if(t.includes("T")){let[e,n]=t.split("T"),r=n.replace("Z","").slice(0,6);return`${e.slice(0,4)}-${e.slice(4,6)}-${e.slice(6,8)} ${r.slice(0,2)}:${r.slice(2,4)}`}return t}function Z(t,e,n){if(!t.rrule)return t.dtstart>=e&&t.dtstart<=n?[t.dtstart]:[];let r=[],a=Se(t.rrule);if(!a)return[t.dtstart].filter(u=>u>=e&&u<=n);let o=t.dtstart,d=a.freq||"DAILY",l=a.count,p=a.until,i=a.interval||1,m=a.byday||[],c=a.bymonthday||[],f=o,s=0;for(;s<(l||1e3)&&!(f>(p||n)||f>n);){let u=m.length===0||Te(f,m),g=c.length===0||c.includes(parseInt(f.slice(8,10)));u&&g&&f>=e&&(r.push(f),s++),u&&g&&s++,f=$e(f,d,i)}return r.filter(u=>!t.exdate?.includes(u)).sort()}function Se(t){let e={};for(let n of t.split(";")){let[r,a]=n.split("=");r&&a&&(e[r.toUpperCase()]=a)}return{freq:e.FREQ,interval:e.INTERVAL?parseInt(e.INTERVAL):void 0,count:e.COUNT?parseInt(e.COUNT):void 0,until:e.UNTIL?P(e.UNTIL):void 0,byday:e.BYDAY?e.BYDAY.split(","):[],bymonthday:e.BYMONTHDAY?e.BYMONTHDAY.split(",").map(Number):[]}}function Te(t,e){let n=["MO","TU","WE","TH","FR","SA","SU"],a=(new Date(t+"T00:00:00").getDay()+6)%7;return e.some(o=>o.replace(/^[+-]?\d+/,"").toUpperCase()===n[a])}function $e(t,e,n){let[r,a,o]=t.split("-").map(Number);if(e==="DAILY"){let d=new Date(r,a-1,o+n);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`}if(e==="WEEKLY"){let d=new Date(r,a-1,o+7*n);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`}if(e==="MONTHLY"){let d=a+n,l=r+Math.floor((d-1)/12),p=(d-1)%12+1,i=new Date(l,p,0).getDate(),m=Math.min(o,i);return`${l}-${String(p).padStart(2,"0")}-${String(m).padStart(2,"0")}`}return e==="YEARLY"?`${r+n}-${String(a).padStart(2,"0")}-${String(o).padStart(2,"0")}`:t}var ge=`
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
`;function Ce(t){if(typeof CSSStyleSheet<"u"&&"replaceSync"in CSSStyleSheet.prototype){let e=new CSSStyleSheet;return e.replaceSync(ge+t),e}return null}function Ae(t){let e=document.createElement("style");return e.textContent=ge+t,e}function S(t,e){let n=Ce(e);n?t.adoptedStyleSheets=[n]:t.prepend(Ae(e))}var y,$,_,X=class extends HTMLElement{constructor(){super();x(this,$);x(this,y,void 0);this.attachShadow({mode:"open"})}connectedCallback(){let n=this.shadowRoot;S(n,`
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
    `,U(this,y,document.createElement("input")),v(this,y).type="file",v(this,y).accept=".csv,.ics,text/csv,text/calendar",v(this,y).setAttribute("aria-hidden","true"),v(this,y).tabIndex=-1,Object.assign(v(this,y).style,{position:"absolute",opacity:"0",pointerEvents:"none"}),this.append(v(this,y)),this.setAttribute("role","button"),this.setAttribute("tabindex","0"),this.addEventListener("dragover",r=>{r.preventDefault(),this.toggleAttribute("drag",!0)}),this.addEventListener("dragleave",()=>this.toggleAttribute("drag",!1)),this.addEventListener("drop",r=>{r.preventDefault(),this.toggleAttribute("drag",!1),E(this,$,_).call(this,r.dataTransfer?.files)}),this.addEventListener("click",()=>v(this,y).click()),this.addEventListener("keydown",r=>{(r.key==="Enter"||r.key===" ")&&(r.preventDefault(),v(this,y).click())}),v(this,y).addEventListener("change",()=>E(this,$,_).call(this,v(this,y).files??void 0))}};y=new WeakMap,$=new WeakSet,_=function(n){if(n)for(let r of n){let a=new FileReader;a.onload=()=>{this.dispatchEvent(new CustomEvent("rv-file",{bubbles:!0,composed:!0,detail:{name:r.name,text:a.result}}))},a.readAsText(r)}};var J=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"})}connectedCallback(){S(this.shadowRoot,`
      :host { display: block; }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 1.25rem;
      }
    `),this.shadowRoot.innerHTML+='<div class="grid" role="list"><slot></slot></div>'}},C,ee,G=class extends HTMLElement{constructor(){super();x(this,C);this.attachShadow({mode:"open"})}set data(n){this.setAttribute("name",n.label),this.setAttribute("cadence",n.cadence),this.setAttribute("toll",String(n.amount))}connectedCallback(){E(this,C,ee).call(this)}attributeChangedCallback(){this.isConnected&&E(this,C,ee).call(this)}};C=new WeakSet,ee=function(){let n=this.shadowRoot,r=this.getAttribute("name")??"Unknown",a=this.getAttribute("cadence")??"?",o=this.getAttribute("next")??"",d=parseFloat(this.getAttribute("toll")??"0"),l=this.getAttribute("toll-unit")??"$",p=parseFloat(this.getAttribute("stability")??"1"),i=this.getAttribute("explain")??"",m=this.id||r,c=p>=.8,f=c?"stable":"irregular",s=c?"var(--rv-accent)":"var(--rv-amber)",u=l==="$"?`$${d.toFixed(2)}/yr`:`${d} ${l}`,g=o?new Intl.DateTimeFormat(void 0,{year:"numeric",month:"short",day:"numeric"}).format(new Date(o+"T00:00:00")):"unknown";S(n,`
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
              <dd>${b(g)}</dd>
            </div>
            <div class="row">
              <dt>Annual toll</dt>
              <dd class="toll-value">${b(u)}</dd>
            </div>
            <div class="row">
              <dt>Stability</dt>
              <dd><span class="stability-badge">${b(f)}</span></dd>
            </div>
          </dl>
          ${i?`<p class="explain">${b(i)}</p>`:""}
        </div>
        <div class="actions">
          <button class="btn-lay" data-key="${b(m)}">Lay to rest</button>
          <button class="btn-keep" data-key="${b(m)}">Still alive \u2014 keep</button>
        </div>
      </article>
    `,n.querySelector(".btn-lay")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-lay-to-rest",{bubbles:!0,composed:!0,detail:{key:m}}))}),n.querySelector(".btn-keep")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:m}}))})},G.observedAttributes=["name","cadence","next","toll","toll-unit","stability","explain"];var A,te,j=class extends HTMLElement{constructor(){super();x(this,A);this.attachShadow({mode:"open"})}connectedCallback(){E(this,A,te).call(this)}attributeChangedCallback(){this.isConnected&&E(this,A,te).call(this)}};A=new WeakSet,te=function(){let n=this.shadowRoot,r=this.getAttribute("label")??"",a=this.getAttribute("date")??"",o="";if(a){let d=new Date(a+"T00:00:00").getTime()-Date.now(),l=Math.ceil(d/864e5);o=l>0?`in ${l} day${l===1?"":"s"}`:l===0?"today":"past due"}S(n,`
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
    `},j.observedAttributes=["date","label"];var R,M,re,ne=class extends HTMLElement{constructor(){super();x(this,M);x(this,R,[]);this.attachShadow({mode:"open"})}set weekData(n){U(this,R,n),this.isConnected&&E(this,M,re).call(this)}connectedCallback(){E(this,M,re).call(this)}};R=new WeakMap,M=new WeakSet,re=function(){let n=this.shadowRoot,r=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],a=new Map;for(let i of v(this,R))a.set(`${i.day}-${i.hour}`,{label:i.label,count:i.count});S(n,`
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
    `);let o='<tr><th scope="col" class="hour-label"></th>';for(let i of r)o+=`<th scope="col">${i}</th>`;o+="</tr>";let d="";for(let i=0;i<24;i++){let m=`${String(i).padStart(2,"0")}:00`;d+=`<tr><th scope="row" class="hour-label">${m}</th>`;for(let c=0;c<7;c++){let f=a.get(`${c}-${i}`),s=f?Math.min(f.count,4):0,u=s>=2?'data-rattle="1"':"",g=f?`title="${b(f.label)}"`:"";d+=`<td class="cell" data-count="${s}" ${u} ${g} ${f?'tabindex="0"':'tabindex="-1"'} role="gridcell" aria-label="${b(f?.label??"")}"></td>`}d+="</tr>"}let l=[...a.entries()].sort(([i],[m])=>i.localeCompare(m)),p="";l.length>0&&(p=`
        <table class="text-table" aria-label="Meeting schedule text table">
          <caption>Schedule</caption>
          <thead><tr><th>Day</th><th>Hour</th><th>Meeting</th><th>Count</th></tr></thead>
          <tbody>${l.map(([m,c])=>{let[f,s]=m.split("-").map(Number);return`<tr><td>${r[f]}</td><td>${String(s).padStart(2,"0")}:00</td><td>${b(c.label)}</td><td>${c.count}</td></tr>`}).join("")}</tbody>
        </table>`),n.innerHTML=`
      <table role="grid" aria-label="Weekly meeting heatmap">
        <thead>${o}</thead>
        <tbody>${d}</tbody>
      </table>
      ${p}
    `};var N,I,oe,ae=class extends HTMLElement{constructor(){super();x(this,I);x(this,N,[]);this.attachShadow({mode:"open"})}set chartData(n){U(this,N,n),this.isConnected&&E(this,I,oe).call(this)}connectedCallback(){E(this,I,oe).call(this)}};N=new WeakMap,I=new WeakSet,oe=function(){let n=this.shadowRoot,r=v(this,N).slice(0,8),a=Math.max(...r.map(l=>l.value),1);S(n,`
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
    `);let o=r.map(l=>{let p=l.value/a*100;return`
        <div class="bar-wrap">
          <div class="bar" role="img" aria-label="${b(l.label)}: ${l.value}"
               style="height:${p}%"></div>
          <span class="week-label">${b(l.week)}</span>
        </div>`}).join(""),d=r.map(l=>`<tr><td>${b(l.week)}</td><td>${b(l.label)}</td><td>${l.value}</td></tr>`).join("");n.innerHTML=`
      <div class="chart" role="img" aria-label="8-week load chart">${o}</div>
      <table class="text-table" aria-label="Load chart data">
        <caption>Weekly load</caption>
        <thead><tr><th>Week</th><th>Label</th><th>Value</th></tr></thead>
        <tbody>${d}</tbody>
      </table>
    `};var L,se,q=class extends HTMLElement{constructor(){super();x(this,L);this.attachShadow({mode:"open"})}connectedCallback(){E(this,L,se).call(this)}attributeChangedCallback(){this.isConnected&&E(this,L,se).call(this)}};L=new WeakSet,se=function(){let n=this.shadowRoot,r=this.getAttribute("name")??"this subscription",a=this.getAttribute("next-date")??"",o=this.getAttribute("typical-amount")??"",d=this.getAttribute("series-key")??r,l=a?new Intl.DateTimeFormat(void 0,{year:"numeric",month:"long",day:"numeric"}).format(new Date(a+"T00:00:00")):"unknown";S(n,`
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
      <p class="sub">Next charge: ${b(l)}${o?` \xB7 $${b(o)}`:""}</p>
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
    `,n.getElementById("confirm-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-confirmed-lay",{bubbles:!0,composed:!0,detail:{key:d}}))}),n.getElementById("keep-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:d}}))}),n.getElementById("ics-btn")?.addEventListener("click",()=>{let p=Re(r,a||new Date().toISOString().slice(0,10));this.dispatchEvent(new CustomEvent("rv-ics-download",{bubbles:!0,composed:!0,detail:{key:d,icsText:p}}));let i=new Blob([p],{type:"text/calendar"}),m=URL.createObjectURL(i),c=document.createElement("a");c.href=m,c.download=`${d.replace(/\s+/g,"-")}-reminder.ics`,c.click(),URL.revokeObjectURL(m)})},q.observedAttributes=["name","next-date","typical-amount","series-key"];function b(t){return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Re(t,e){let n=new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z",r=e.replace(/-/g,"");return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//EN","BEGIN:VEVENT",`UID:revenant-${n}@revenant`,`DTSTAMP:${n}`,`DTSTART;VALUE=DATE:${r}`,`SUMMARY:Check: ${t} cancelled?`,"BEGIN:VALARM","TRIGGER:-P1D","ACTION:DISPLAY",`DESCRIPTION:Verify ${t} cancellation`,"END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function ie(){customElements.get("rv-dropzone")||customElements.define("rv-dropzone",X),customElements.get("rv-crypt")||customElements.define("rv-crypt",J),customElements.get("rv-grave")||customElements.define("rv-grave",G),customElements.get("rv-rising")||customElements.define("rv-rising",j),customElements.get("rv-haunted-week")||customElements.define("rv-haunted-week",ne),customElements.get("rv-load-chart")||customElements.define("rv-load-chart",ae),customElements.get("rv-lay-to-rest")||customElements.define("rv-lay-to-rest",q)}function Y(t){if(!t)return"";let e=t.trim();e=e.replace(/\s*\[[^\]]*\]\s*/g," ");let n="fwd|fw|re|updated|new|urgent|follow\\s*up|action|closed";return e=e.replace(new RegExp(`^\\s*(${n}):\\s*`,"i"),""),e=e.replace(/\s*(#\d+|[A-Z]+-\d+|TICKET[-:]?\d+)\s*/g," "),e=e.toLowerCase(),e=e.replace(/\s+/g," "),e.trim()}function Me(){let t=s=>String(s).padStart(2,"0"),e=s=>{let u=s.getUTCFullYear(),g=t(s.getUTCMonth()+1),h=t(s.getUTCDate()),D=t(s.getUTCHours()),w=t(s.getUTCMinutes()),O=t(s.getUTCSeconds());return`${u}${g}${h}T${D}${w}${O}Z`},n=(s,u)=>(s.setUTCDate(s.getUTCDate()+u),s),r=(s,u)=>(s.setUTCMonth(s.getUTCMonth()+u),s),a=(s,u)=>{let g=s.getUTCDay(),h=(u-g+7)%7||7;return n(new Date(s),h)},o=new Date;o.setUTCHours(0,0,0,0);let d=[["Weekly Sync",e(a(r(new Date(o),-11),1)),"FREQ=WEEKLY;BYDAY=MO"],["Sprint Planning",e(a(r(new Date(o),-7),1)),"FREQ=WEEKLY;BYDAY=MO;INTERVAL=2"],["Monthly All-Hands",e(a(r(new Date(o),-4),2)),"FREQ=MONTHLY;BYDAY=1TU"],["Quarterly Review",e(r(new Date(o),-6)),"FREQ=MONTHLY;INTERVAL=3"],["Daily Stand-up",e(new Date(a(r(new Date(o),-3),1).getTime()+15*36e5)),"FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR"],["Project Kickoff",e(r(new Date(o),-2)),"FREQ=MONTHLY"]],l=`BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Revenant//EN
CALSCALE:GREGORIAN
`;for(let[s,u,g]of d){let h=e(n(new Date(u.slice(0,8)),1));l+=`BEGIN:VEVENT
SUMMARY:${s}
DTSTART:${u}
DTEND:${h}
RRULE:${g}
END:VEVENT
`}let p=a(r(new Date(o),-8),1);for(let s=0;s<4;s++){let u=n(new Date(p),s*7);if(u>=o){let g=e(n(new Date(u),.02));l+=`BEGIN:VEVENT
SUMMARY:1:1 Check-in with Manager
DTSTART:${e(u)}
DTEND:${g}
END:VEVENT
`}}let i=new Date(r(new Date(o),-5)),m=i.getUTCDay();i.setUTCDate(i.getUTCDate()+((5-m+7)%7||7));let c=e(n(new Date(i),1.5));l+=`BEGIN:VEVENT
SUMMARY:Team Retro
DTSTART:${e(i)}
DTEND:${c}
RRULE:FREQ=WEEKLY;BYDAY=FR;INTERVAL=2
END:VEVENT
`;let f=e(n(new Date(o),-59));return l+=`BEGIN:VEVENT
SUMMARY:Old Event
DTSTART:${e(n(new Date(o),-60))}
DTEND:${f}
STATUS:CANCELLED
END:VEVENT
`,l+"END:VCALENDAR"}var be=Me();ie();var le=new Set;function he(t,e){let n=Q(e),r=new Date().toISOString().slice(0,10),a=k(r,-365),o=k(r,56),d=[],l=[];for(let c of n){if(c.allDay||!c.summary)continue;let f=c.duration||60;if(c.dtstart&&c.dtend){let s=new Date(c.dtstart+"Z").getTime(),u=new Date(c.dtend+"Z").getTime();f=Math.max(1,Math.round((u-s)/6e4))}if(c.rrule){let s=c.dtstart?c.dtstart.slice(0,10):c.dtstart,u={...c,dtstart:s},g=Z(u,a,o);for(let h of g)d.push({key:Y(c.summary),label:c.summary,date:h,amount:f,unit:"minutes",source:"from RRULE"})}else c.dtstart&&c.dtstart>=a&&c.dtstart<=o&&l.push({key:Y(c.summary),label:c.summary,date:c.dtstart,amount:f,unit:"minutes",source:"detected from repeats"})}let p=W(z(d),Y).series,i=W(z(l),Y).series,m=[...p.map(c=>({...c,source:"from RRULE"})),...i.map(c=>({...c,source:"detected from repeats"}))];m.sort((c,f)=>f.annualToll-c.annualToll),ye(m,r)}function ye(t,e){let n=document.getElementById("app");if(!n)return;if(!t.length){n.innerHTML='<p>No recurring meetings found.</p><button id="back">Back</button>',document.getElementById("back")?.addEventListener("click",ce);return}let r=t.filter(s=>!le.has(s.key)).reduce((s,u)=>s+u.annualToll,0).toFixed(1),a=s=>new Intl.DateTimeFormat("en-US",{year:"numeric",month:"short",day:"numeric"}).format(new Date(s+"T00:00:00Z")),o=t.map(s=>{let u=le.has(s.key),g=w=>w.replace(/"/g,"&quot;"),h=s.source==="from RRULE"?"RRULE":"detected",D=u?"kept":"";return`<rv-grave data-key="${s.key}" name="${g(s.label)}"
        cadence="${s.cadence}" next="${a(s.nextDate)}"
        toll="${s.annualToll.toFixed(0)}" toll-unit="hrs/yr"
        stability="${s.stability.toFixed(2)}" explain="${g(s.explain)}"
        source="${h}" class="${D}"></rv-grave>`}).join(""),d=[];for(let s=0;s<8;s++){let u=k(e,s*7),g=k(u,6),h=0;for(let D of t)for(let w of D.dates)w>=u&&w<=g&&(h+=D.typicalAmount/60);d.push({week:u,value:Math.round(h*10)/10,label:`W${s+1}`})}let l=new Date(e+"T00:00:00Z"),p=l.getUTCDay(),i=p===0?-6:1-p,m=new Date(l);m.setUTCDate(l.getUTCDate()+i);let c=[],f=new Map;for(let s of t)for(let u of s.dates){let g=new Date(u+"T00:00:00Z");if(g<m)continue;let h=new Date(m);if(h.setUTCDate(m.getUTCDate()+7),g>=h)continue;let D=g.getUTCDay(),w=9;if(u.includes(" ")){let ue=parseInt(u.split(" ")[1].slice(0,2));isNaN(ue)||(w=ue)}let O=`${D}-${w}`,de=f.get(O)||{label:s.label,count:0};f.set(O,{label:de.label,count:de.count+1})}for(let[s,u]of f){let[g,h]=s.split("-").map(Number);c.push({day:g,hour:h,label:u.label,count:u.count})}n.innerHTML=`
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
  `,document.querySelector("#load-chart").chartData=d,document.querySelector("#haunted-week").weekData=c,document.getElementById("back")?.addEventListener("click",ce),document.querySelectorAll("rv-grave").forEach(s=>{s.addEventListener("click",()=>{let u=t.find(g=>g.key===s.getAttribute("data-key"));u&&Ne(u,t,e)})})}function Ne(t,e,n){let r=document.getElementById("lay-to-rest-dialog"),a=document.getElementById("dialog-series-name"),o=document.getElementById("dialog-drafts"),d=document.getElementById("dialog-keep");a&&(a.textContent=t.label);let l=t.annualToll.toFixed(1),p=[{title:"End the series",text:`Hi, cancel ${t.label}. It takes ${l} hrs/yr.`},{title:"Biweekly",text:`Move ${t.label} to biweekly? Save ${l} hrs/yr.`},{title:"Make optional",text:`${t.label} optional? Currently ${l} hrs/yr.`}];o&&(o.innerHTML=p.map(i=>`
      <div class="draft">
        <div class="draft-title">${i.title}</div>
        <div class="draft-text">${i.text}</div>
        <button class="copy-btn" data-text="${i.text.replace(/"/g,"&quot;")}">Copy</button>
      </div>
    `).join(""),document.querySelectorAll(".copy-btn").forEach(i=>{i.addEventListener("click",()=>{let m=i.getAttribute("data-text");navigator.clipboard.writeText(m).catch(()=>{let c=document.createElement("textarea");c.value=m,document.body.appendChild(c),c.select(),document.execCommand("copy"),document.body.removeChild(c)}),i.textContent="Copied!",setTimeout(()=>{i.textContent="Copy"},2e3)})})),d&&(d.onclick=()=>{le.add(t.key),r?.classList.remove("active"),ye(e,n)}),document.getElementById("dialog-close").onclick=()=>r?.classList.remove("active"),r?.classList.add("active")}function ce(){let t=document.getElementById("app");t&&(t.innerHTML=`
    <rv-dropzone id="dz">Drop an .ics calendar export or click to upload</rv-dropzone>
    <button id="sample-btn">Try the sample</button>
  `,document.querySelector("#dz")?.addEventListener("rv-file",e=>he(e.detail.name,e.detail.text)),document.getElementById("sample-btn")?.addEventListener("click",()=>he("sample.ics",be)))}ce();
