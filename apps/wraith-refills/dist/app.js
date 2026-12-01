var Q=(e,n,t)=>{if(!n.has(e))throw TypeError("Cannot "+t)};var g=(e,n,t)=>(Q(e,n,"read from private field"),t?t.call(e):n.get(e)),$=(e,n,t)=>{if(n.has(e))throw TypeError("Cannot add the same private member more than once");n instanceof WeakSet?n.add(e):n.set(e,t)},V=(e,n,t,a)=>(Q(e,n,"write to private field"),a?a.call(e,t):n.set(e,t),t);var h=(e,n,t)=>(Q(e,n,"access private method"),t);var Ee=[31,28,31,30,31,30,31,31,30,31,30,31];function I(e){return e%4===0&&e%100!==0||e%400===0}function B(e,n){return n===1&&I(e)?29:Ee[n]}function j(e){let[n,t,a]=e.split("-").map(Number),r=0;if(n>=1970)for(let s=1970;s<n;s++)r+=I(s)?366:365;else for(let s=n;s<1970;s++)r-=I(s)?366:365;for(let s=0;s<t-1;s++)r+=B(n,s);return r+=a,r}function he(e){let n=1970,t=e;if(t>=0)for(;t>0;){let s=I(n)?366:365;if(t>=s)t-=s,n++;else break}else for(;t<0;){n--;let s=I(n)?366:365;t+=s}let a=0;for(;a<12&&t>B(n,a);)t-=B(n,a),a++;let r=t;return`${n}-${String(a+1).padStart(2,"0")}-${String(r).padStart(2,"0")}`}function E(e,n){return he(j(e)+n)}function P(e,n){let[t,a,r]=e.split("-").map(Number),s=a+n,o=t;for(;s>12;)s-=12,o++;for(;s<1;)s+=12,o--;let i=B(o,s-1),c=Math.min(r,i);return`${o}-${String(s).padStart(2,"0")}-${String(c).padStart(2,"0")}`}function q(e,n){return j(n)-j(e)}function J(e,n){let t={};for(let a of e)n?.has(a.key)||(t[a.key]||(t[a.key]=[]),t[a.key].push(a));return t}var De={weekly:"every week",biweekly:"every two weeks",fourweekly:"every four weeks",monthly:"every month",quarterly:"every quarter",yearly:"every year"},Ae=[{name:"weekly",periodDays:7,tolerance:1},{name:"biweekly",periodDays:14,tolerance:1},{name:"fourweekly",periodDays:28,tolerance:2},{name:"monthly",periodDays:30,tolerance:3,monthStep:1},{name:"quarterly",periodDays:91,tolerance:4,monthStep:3},{name:"yearly",periodDays:365,tolerance:5,monthStep:12}];function Ce(e,n){if(e.length<2)return 0;if(n.monthStep){let t=1;for(let a=1;a<e.length;a++){let r=P(e[0],n.monthStep*a);Math.abs(q(r,e[a]))<=n.tolerance&&t++}return t/e.length}else{let t=[];for(let r=1;r<e.length;r++)t.push(q(e[r-1],e[r]));let a=0;for(let r of t)Math.abs(r-n.periodDays)<=n.tolerance&&a++;return a/t.length}}function Te(e,n){if(e.length===0)return"";let t=e[e.length-1];return n.monthStep?P(e[0],n.monthStep*e.length):E(t,n.periodDays)}function Me(e){if(e.length===0)return 0;if(e.every(r=>r===e[0]))return 1;let n=e.reduce((r,s)=>r+s,0)/e.length,t=e.reduce((r,s)=>r+(s-n)**2,0)/e.length,a=Math.sqrt(t);return a===0?1:n===0?0:Math.max(0,1-a/n)}function Le(e){return[...e].sort()}function ye(e){if(e.length<2)return null;let n=Le(e.map(d=>d.date)),t=e.sort((d,u)=>d.date.localeCompare(u.date)).map(d=>d.amount),a=null;for(let d of Ae){let u=Ce(n,d);u>=.75&&(!a||u>a.regularity)&&(a={cfg:d,regularity:u})}if(!a)return null;let r=a.cfg,s=Math.min(...t),o=Math.max(...t),i=(s+o)/2,c=r.name==="weekly"?52:r.name==="biweekly"?26:r.name==="fourweekly"?13:r.name==="monthly"?12:r.name==="quarterly"?4:1;return{key:e[0].key,label:e[0].label,cadence:r.name,dates:n,amounts:t,regularity:a.regularity,nextDate:Te(n,r),typicalAmount:i,firstAmount:t[0],lastAmount:t[t.length-1],periodsPerYear:c,annualToll:i*c,stability:Me(t),explain:`rose ${n.length} times, ${De[r.name]} (\xB1${r.tolerance} days), ${Math.round(a.regularity*100)}% regular`}}function ee(e,n){let t=[],a=[],r=[];for(let[s,o]of Object.entries(e)){if(o.length<2){r.push(s);continue}let i=ye(o);i?t.push(i):a.push(s)}return{series:t,skipped:a,singles:r}}function te(e,n){let t=n?.delimiter||",",a=Re(e,t);if(a.length===0)return[];let r=n?.headers||a[0];return(n?.headers?a:a.slice(1)).map(o=>{let i={};for(let c=0;c<r.length;c++)i[r[c]]=o[c]||"";return i})}function Re(e,n){let t=[],a=[],r="",s=!1,o=0;for(;o<e.length;){let i=e[o];if(i==='"')if(s&&e[o+1]==='"'){r+='"',o+=2;continue}else{s=!s,o++;continue}if(i===n&&!s){a.push(r),r="",o++;continue}if((i===`
`||i==="\r")&&!s){(r||a.length>0)&&(a.push(r),a.some(c=>c)&&t.push(a),a=[],r=""),i==="\r"&&e[o+1]===`
`?o+=2:o++;continue}r+=i,o++}return(r||a.length>0)&&(a.push(r),a.some(i=>i)&&t.push(a)),t}function ne(e,n){if(!e)return null;if(e=e.trim(),/^\d{4}-\d{2}-\d{2}$/.test(e)){let[r,s,o]=e.split("-").map(Number);return D(r,s,o)?e:null}let t=[];if(e.includes("-")?t=e.split("-"):e.includes("/")?t=e.split("/"):e.includes(".")&&(t=e.split(".")),t.length!==3)return null;let a=t.map(Number).filter(r=>!isNaN(r));if(a.length!==3)return null;if(t[0].length===4){let r=a[0],s=a[1],o=a[2];if(s>=1&&s<=12&&D(r,s,o))return T(r,s,o);if(o>=1&&o<=12&&D(r,o,s))return T(r,o,s)}else if(t[2].length===4){let r=a[2],s=a[0],o=a[1];if(n==="mdy"){if(s>=1&&s<=12&&D(r,s,o))return T(r,s,o)}else if(n==="dmy"){if(o>=1&&o<=12&&D(r,o,s))return T(r,o,s)}else{if(s>12&&o>=1&&o<=12&&D(r,o,s))return T(r,o,s);if(o>12&&s>=1&&s<=12&&D(r,s,o))return T(r,s,o);if(s>=1&&s<=12&&D(r,s,o))return T(r,s,o)}}return null}function D(e,n,t){if(n<1||n>12||t<1)return!1;let a=[31,28,31,30,31,30,31,31,30,31,30,31],r=e%4===0&&e%100!==0||e%400===0,s=n===2&&r?29:a[n-1];return t<=s}function T(e,n,t){return`${e}-${String(n).padStart(2,"0")}-${String(t).padStart(2,"0")}`}var Ie=`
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
  }`;function Ne(){if(typeof document>"u"||!("adoptedStyleSheets"in document)||typeof CSSStyleSheet>"u"||!("replaceSync"in CSSStyleSheet.prototype))return;let e=new CSSStyleSheet;e.replaceSync(Ie),document.adoptedStyleSheets=[e,...document.adoptedStyleSheets]}var ve=`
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
`;function Oe(e){if(typeof CSSStyleSheet<"u"&&"replaceSync"in CSSStyleSheet.prototype){let n=new CSSStyleSheet;return n.replaceSync(ve+e),n}return null}function Ye(e){let n=document.createElement("style");return n.textContent=ve+e,n}function M(e,n){let t=Oe(n);t?e.adoptedStyleSheets=[t]:e.prepend(Ye(n))}function xe(e,n){let t=new Date(e.slice(0,10)+"T00:00:00");return isNaN(t.getTime())?"unknown":new Intl.DateTimeFormat("en-US",{year:"numeric",month:n,day:"numeric"}).format(t)}var He={weekly:"weekly",biweekly:"every two weeks",fourweekly:"every four weeks",monthly:"monthly",quarterly:"quarterly",yearly:"yearly"},f,N,ae,re=class extends HTMLElement{constructor(){super();$(this,N);$(this,f,void 0);this.attachShadow({mode:"open"})}connectedCallback(){let t=this.shadowRoot;M(t,`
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
    `);let a=(this.getAttribute("accept")??"").toLowerCase(),r=a==="csv"?"CSV file":a==="ics"?"ICS calendar file":"CSV or ICS";t.innerHTML+=`
      <span class="icon" aria-hidden="true">\u26B0\uFE0F</span>
      <p><slot>Drop a file here, or press Enter to browse</slot></p>
      <p class="hint">${r} \u2014 nothing leaves your device</p>
    `,V(this,f,document.createElement("input")),g(this,f).type="file",g(this,f).accept=a==="csv"?".csv,text/csv":a==="ics"?".ics,text/calendar":".csv,.ics,text/csv,text/calendar",g(this,f).setAttribute("aria-hidden","true"),g(this,f).tabIndex=-1,Object.assign(g(this,f).style,{position:"absolute",opacity:"0",pointerEvents:"none"}),this.append(g(this,f)),this.setAttribute("role","button"),this.setAttribute("tabindex","0"),this.addEventListener("dragover",s=>{s.preventDefault(),this.toggleAttribute("drag",!0)}),this.addEventListener("dragleave",()=>this.toggleAttribute("drag",!1)),this.addEventListener("drop",s=>{s.preventDefault(),this.toggleAttribute("drag",!1),h(this,N,ae).call(this,s.dataTransfer?.files)}),this.addEventListener("click",()=>g(this,f).click()),this.addEventListener("keydown",s=>{(s.key==="Enter"||s.key===" ")&&(s.preventDefault(),g(this,f).click())}),g(this,f).addEventListener("change",()=>h(this,N,ae).call(this,g(this,f).files??void 0))}};f=new WeakMap,N=new WeakSet,ae=function(t){if(t)for(let a of t){let r=new FileReader;r.onload=()=>{this.dispatchEvent(new CustomEvent("rv-file",{bubbles:!0,composed:!0,detail:{name:a.name,text:r.result}}))},r.readAsText(a)}};var se=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"})}connectedCallback(){M(this.shadowRoot,`
      :host { display: block; }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 1.25rem;
      }
    `),this.shadowRoot.innerHTML+='<div class="grid" role="list"><slot></slot></div>'}},O,oe,W=class extends HTMLElement{constructor(){super();$(this,O);this.attachShadow({mode:"open"})}set data(t){this.setAttribute("name",t.label),this.setAttribute("cadence",t.cadence),this.setAttribute("toll",String(t.amount))}connectedCallback(){h(this,O,oe).call(this)}attributeChangedCallback(){this.isConnected&&h(this,O,oe).call(this)}};O=new WeakSet,oe=function(){let t=this.shadowRoot,a=this.getAttribute("name")??"Unknown",r=this.getAttribute("cadence")??"?",s=this.getAttribute("next")??"",o=parseFloat(this.getAttribute("toll")??"0"),i=this.getAttribute("toll-unit")??"$",c=this.getAttribute("toll-label")??"Annual toll",d=this.getAttribute("next-label")??"Next rising",u=this.getAttribute("lay-label")??"Lay to rest",x=this.getAttribute("keep-label")??"Still alive \u2014 keep",m=He[r]??r,v=parseFloat(this.getAttribute("stability")??"1"),w=this.getAttribute("explain")??"",p=this.id||a,k=v>=.8,R=k?"stable":"irregular",C=k?"var(--rv-accent)":"var(--rv-amber)",S=i==="$"?`$${o.toFixed(2)}/yr`:`${o} ${i}`,K=s?xe(s,"short"):"unknown";M(t,`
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
        background: color-mix(in srgb, ${C} 20%, transparent);
        color: ${C};
        border: 1px solid ${C};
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
    `),t.innerHTML=`
      <article role="listitem" aria-label="${l(a)} \u2014 ${l(m)}">
        <div class="stone">
          <h3 class="name">${l(a)}</h3>
          <p class="cadence">${l(m)}</p>
        </div>
        <div class="body">
          <dl>
            <div class="row">
              <dt>${l(d)}</dt>
              <dd>${l(K)}</dd>
            </div>
            <div class="row">
              <dt>${l(c)}</dt>
              <dd class="toll-value">${l(S)}</dd>
            </div>
            <div class="row">
              <dt>Stability</dt>
              <dd><span class="stability-badge">${l(R)}</span></dd>
            </div>
          </dl>
          ${w?`<p class="explain">${l(w)}</p>`:""}
          <div class="findings"><slot name="finding"></slot></div>
        </div>
        <div class="actions">
          ${u?`<button class="btn-lay" data-key="${l(p)}">${l(u)}</button>`:""}
          ${x?`<button class="btn-keep" data-key="${l(p)}">${l(x)}</button>`:""}
        </div>
      </article>
    `,t.querySelector(".btn-lay")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-lay-to-rest",{bubbles:!0,composed:!0,detail:{key:p}}))}),t.querySelector(".btn-keep")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:p}}))})},W.observedAttributes=["name","cadence","next","toll","toll-unit","toll-label","next-label","lay-label","keep-label","stability","explain"];var Y,ie,G=class extends HTMLElement{constructor(){super();$(this,Y);this.attachShadow({mode:"open"})}connectedCallback(){h(this,Y,ie).call(this)}attributeChangedCallback(){this.isConnected&&h(this,Y,ie).call(this)}};Y=new WeakSet,ie=function(){let t=this.shadowRoot,a=this.getAttribute("label")??"",r=this.getAttribute("date")??"",s="";if(r){let o=new Date(r.slice(0,10)+"T00:00:00").getTime()-Date.now(),i=Math.ceil(o/864e5);s=i>0?`in ${i} day${i===1?"":"s"}`:i===0?"today":"past due"}M(t,`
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
    `),t.innerHTML=`
      <span class="label">${l(a)}<slot></slot></span>
      ${s?`<span class="count" aria-label="next occurrence">${l(s)}</span>`:""}
    `},G.observedAttributes=["date","label"];var L,H,ce,le=class extends HTMLElement{constructor(){super();$(this,H);$(this,L,[]);this.attachShadow({mode:"open"})}set weekData(t){V(this,L,t),this.isConnected&&h(this,H,ce).call(this)}connectedCallback(){h(this,H,ce).call(this)}};L=new WeakMap,H=new WeakSet,ce=function(){let t=this.shadowRoot,a=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],r=new Map;for(let m of g(this,L))r.set(`${m.day}-${m.hour}`,{label:m.label,count:m.count});M(t,`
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
    `);let s=g(this,L).map(m=>m.hour),o=Math.max(0,Math.min(8,...s)),i=Math.min(23,Math.max(18,...s)),c='<tr><th scope="col" class="hour-label corner"></th>';for(let m of a)c+=`<th scope="col">${m}</th>`;c+="</tr>";let d="";for(let m=o;m<=i;m++){let v=`${String(m).padStart(2,"0")}:00`;d+=`<tr><th scope="row" class="hour-label">${v}</th>`;for(let w=0;w<7;w++){let p=r.get(`${w}-${m}`),k=p?Math.min(p.count,4):0,R=k>=2?'data-rattle="1"':"",C=p?`title="${l(p.label)}"`:"";d+=`<td class="cell" data-count="${k}" ${R} ${C} ${p?'tabindex="0"':'tabindex="-1"'} role="gridcell" aria-label="${l(p?.label??"")}"></td>`}d+="</tr>"}let u=[...r.entries()].sort(([m],[v])=>m.localeCompare(v)),x="";u.length>0&&(x=`
        <table class="text-table" aria-label="Meeting schedule text table">
          <caption>Schedule</caption>
          <thead><tr><th>Day</th><th>Hour</th><th>Meeting</th><th>Count</th></tr></thead>
          <tbody>${u.map(([v,w])=>{let[p,k]=v.split("-").map(Number);return`<tr><td>${a[p]}</td><td>${String(k).padStart(2,"0")}:00</td><td>${l(w.label)}</td><td>${w.count}</td></tr>`}).join("")}</tbody>
        </table>`),t.innerHTML=`
      <table role="grid" aria-label="Weekly meeting heatmap">
        <thead>${c}</thead>
        <tbody>${d}</tbody>
      </table>
      ${x}
    `};var F,z,ue,de=class extends HTMLElement{constructor(){super();$(this,z);$(this,F,[]);this.attachShadow({mode:"open"})}set chartData(t){V(this,F,t),this.isConnected&&h(this,z,ue).call(this)}connectedCallback(){h(this,z,ue).call(this)}};F=new WeakMap,z=new WeakSet,ue=function(){let t=this.shadowRoot,a=g(this,F).slice(0,8),r=Math.max(...a.map(i=>i.value),1);M(t,`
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
    `);let s=a.map(i=>{let c=i.value/r*100;return`
        <div class="bar-wrap">
          <div class="bar" role="img" aria-label="${l(i.label)}: ${i.value}"
               data-pct="${c.toFixed(2)}"></div>
          <span class="week-label">${l(i.week)}</span>
        </div>`}).join(""),o=a.map(i=>`<tr><td>${l(i.week)}</td><td>${l(i.label)}</td><td>${i.value}</td></tr>`).join("");t.innerHTML=`
      <div class="chart" role="img" aria-label="8-week load chart">${s}</div>
      <table class="text-table" aria-label="Load chart data">
        <caption>Weekly load</caption>
        <thead><tr><th>Week</th><th>Label</th><th>Value</th></tr></thead>
        <tbody>${o}</tbody>
      </table>
    `,t.querySelectorAll(".bar").forEach(i=>{i.style.height=`${i.dataset.pct??0}%`})};var U,me,X=class extends HTMLElement{constructor(){super();$(this,U);this.attachShadow({mode:"open"})}connectedCallback(){h(this,U,me).call(this)}attributeChangedCallback(){this.isConnected&&h(this,U,me).call(this)}};U=new WeakSet,me=function(){let t=this.shadowRoot,a=this.getAttribute("name")??"this subscription",r=this.getAttribute("next-date")??"",s=this.getAttribute("typical-amount")??"",o=this.getAttribute("series-key")??a,i=this.getAttribute("heading")??"Lay to rest",c=this.getAttribute("next-label")??"Next charge",d=this.getAttribute("amount-unit")??"$",u=this.getAttribute("legend")??"Cancellation checklist",x=this.getAttribute("steps"),m=this.getAttribute("confirm-label")??"Mark laid to rest",v=this.getAttribute("keep-label")??"Still alive \u2014 keep it",w=x?x.split("|").map(S=>l(S.trim())):["Find your account in the app or website","Navigate to subscriptions or billing",`Select <em>${l(a)}</em> and request cancellation`,"Save the confirmation email or screenshot","Check next statement to confirm no charge"],p=this.getAttribute("remind-date")||r,k=this.getAttribute("remind-summary")??`Check: ${a} cancelled?`,R=s?d==="$"?` \xB7 $${l(s)}`:` \xB7 ${l(s)} ${l(d)}`:"",C=r?xe(r,"long"):"unknown";M(t,`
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
    `),t.innerHTML=`
      <h3>${l(i)}: ${l(a)}</h3>
      <p class="sub">${l(c)}: ${l(C)}${R}</p>
      <fieldset>
        <legend>${l(u)}</legend>
        <ol>
          ${w.map(S=>`<li><label><input type="checkbox"><span>${S}</span></label></li>`).join("")}
        </ol>
      </fieldset>
      <div class="actions">
        <button class="btn-ics" id="ics-btn">Download reminder .ics</button>
        ${m?`<button class="btn-confirm" id="confirm-btn">${l(m)}</button>`:""}
        ${v?`<button class="btn-keep" id="keep-btn">${l(v)}</button>`:""}
      </div>
    `,t.getElementById("confirm-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-confirmed-lay",{bubbles:!0,composed:!0,detail:{key:o}}))}),t.getElementById("keep-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:o}}))}),t.getElementById("ics-btn")?.addEventListener("click",()=>{let S=Fe(k,p||new Date().toISOString().slice(0,10));this.dispatchEvent(new CustomEvent("rv-ics-download",{bubbles:!0,composed:!0,detail:{key:o,icsText:S}}));let K=new Blob([S],{type:"text/calendar"}),be=URL.createObjectURL(K),Z=document.createElement("a");Z.href=be,Z.download=`${o.replace(/\s+/g,"-")}-reminder.ics`,Z.click(),URL.revokeObjectURL(be)})},X.observedAttributes=["name","next-date","typical-amount","series-key","heading","next-label","amount-unit","legend","steps","confirm-label","keep-label","remind-date","remind-summary"];function l(e){return String(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Fe(e,n){let t=new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z",a=n.replace(/-/g,""),r=e.replace(/([\\,;])/g,"\\$1");return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//EN","BEGIN:VEVENT",`UID:revenant-${t}@revenant`,`DTSTAMP:${t}`,`DTSTART;VALUE=DATE:${a}`,`SUMMARY:${r}`,"BEGIN:VALARM","TRIGGER:-P1D","ACTION:DISPLAY",`DESCRIPTION:${r}`,"END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function pe(){customElements.get("rv-grave")||Ne(),customElements.get("rv-dropzone")||customElements.define("rv-dropzone",re),customElements.get("rv-crypt")||customElements.define("rv-crypt",se),customElements.get("rv-grave")||customElements.define("rv-grave",W),customElements.get("rv-rising")||customElements.define("rv-rising",G),customElements.get("rv-haunted-week")||customElements.define("rv-haunted-week",le),customElements.get("rv-load-chart")||customElements.define("rv-load-chart",de),customElements.get("rv-lay-to-rest")||customElements.define("rv-lay-to-rest",X)}function ge(e){return!e||typeof e!="string"?"":e.trim().toUpperCase().replace(/\s+/g," ")}function we(e){if(e.amounts.length<2)return[];let n=[];for(let t=0;t<e.amounts.length-1;t++){let a=new Date(E(e.dates[t],Math.round(e.amounts[t]))).getTime(),r=new Date(e.dates[t+1]).getTime(),s=Math.round((r-a)/(1e3*60*60*24));s>1?n.push({rule:"late-refill",message:`Late: ${s}d after run-out`}):s<-7?n.push({rule:"early-stockpile",message:`Early: ${Math.abs(s)}d before run-out`}):n.push({rule:"on-time",message:"On-time"})}return n}pe();var A={series:[],occurrences:[]},y=()=>document.querySelector("main");function b(e){return String(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}var ze=e=>Math.round((new Date(e+"T00:00:00Z").getTime()-Date.now())/864e5),$e=e=>E(e.dates[e.dates.length-1],Math.round(e.lastAmount)),fe=(e,n)=>`<span slot="finding" class="chip ${e}">${b(n)}</span>`,Ue="Count what is left|Ask the pharmacy or prescriber for the refill|Pick it up in time",Ve=e=>new Intl.DateTimeFormat("en-US",{year:"numeric",month:"short",day:"numeric"}).format(new Date(e+"T00:00:00"));function Be(){let e=a=>String(a).padStart(2,"0"),n=a=>{let r=new Date;return r.setDate(r.getDate()+a),`${e(r.getMonth()+1)}/${e(r.getDate())}/${r.getFullYear()}`};return`Date,Medication,Days Supply
`+[["Duskaline 20 mg",30,[-178,-148,-118,-86,-56,-26]],["Cryptazine 10 mg",30,[-170,-140,-110,-95,-65,-35,-5]],["Lanternol 5 mg",90,[-440,-350,-260,-170,-80]]].flatMap(([a,r,s])=>s.map(o=>`${n(o)},${a},${r}`)).join(`
`)}function _(){y().innerHTML=`
    <h1>Wraith Refills</h1>
    <p class="lead">Track recurring medications and see when each refill is due.</p>
    <p class="disclaimer"><strong>Not medical advice.</strong> Sample data is fictional.</p>
    <rv-dropzone id="dz" accept="csv">Drop pharmacy CSV or click to browse</rv-dropzone>
    <button id="s" class="btn">Try the sample</button>`,y().querySelector("#dz")?.addEventListener("rv-file",e=>ke(e.detail.text)),y().querySelector("#s")?.addEventListener("click",()=>ke(Be()))}function ke(e){try{let n=te(e);if(!n.length)throw new Error("No data");let t=Object.keys(n[0]),a=t.map(c=>`<option value="${b(c)}">${b(c)}</option>`).join(""),r=c=>t.find(d=>c.test(d.toLowerCase()))??t[0];y().innerHTML=`<h2>Map columns</h2><form id="f" class="map-form">
      <label>Date<select id="d">${a}</select></label>
      <label>Medication<select id="m">${a}</select></label>
      <label>Days Supply<select id="y">${a}</select></label>
      <button class="btn">Analyze</button></form>`;let s=y().querySelector("#d"),o=y().querySelector("#m"),i=y().querySelector("#y");s.value=r(/date/),o.value=r(/med|name/),i.value=r(/supply|days/),y().querySelector("#f")?.addEventListener("submit",c=>{c.preventDefault();let d=[];for(let u of n){let x=ne(u[s.value]?.trim()||"");if(!x)continue;let m=parseFloat(u[i.value]?.trim()||"");if(!(m>0))continue;let v=ge(u[o.value]?.trim()||"");d.push({label:u[o.value],key:v,date:x,amount:m,unit:"days",source:u[o.value]})}if(!d.length){y().innerHTML='<p>No data</p><button id="b" class="btn">\u2190</button>',document.getElementById("b")?.addEventListener("click",_);return}A.occurrences=d,A.series=ee(J(d),ge).series,Se()})}catch{y().innerHTML='<p>Could not parse file.</p><button id="b" class="btn">\u2190</button>',document.getElementById("b")?.addEventListener("click",_)}}function Se(){let e=A.series.sort((n,t)=>t.annualToll-n.annualToll).map(n=>{let t=we(n),a=t.filter(u=>u.rule==="on-time").length,r=t.filter(u=>u.rule!=="on-time").map(u=>fe("",u.message)).join(""),s=t.length?fe("",`${a} of ${t.length} refills on time`):"",o=$e(n),i=ze(o),c=i<0?"chip-late":i<=7?"chip-warn":"chip-ok",d=i<0?`${Math.abs(i)}d overdue`:i===0?"today":`in ${i}d`;return`<rv-grave id="${b(n.key)}" name="${b(n.label)}" cadence="${b(n.cadence)}"
        next="${b(o)}" next-label="Runs out" toll="${Math.max(i,0)}" toll-unit="days"
        toll-label="Supply left" lay-label="Refill reminder" keep-label=""
        stability="${n.stability.toFixed(2)}" explain="${b(n.explain)}">
        ${fe(c,d)}${r}${s}</rv-grave>`}).join("");y().innerHTML=`<h1>Wraith Refills</h1>
    <p class="stats">${A.series.length} medication${A.series.length!==1?"s":""} tracked</p>
    <button id="b" class="btn btn-ghost">\u2190 New</button>
    <rv-crypt>${e}</rv-crypt>`,document.getElementById("b")?.addEventListener("click",()=>{A.series=[],A.occurrences=[],_()}),y().addEventListener("rv-lay-to-rest",n=>{let t=A.series.find(a=>a.key===n.detail.key);if(t){let a=$e(t),r=E(a,-5);y().innerHTML=`<button id="b" class="btn btn-ghost">\u2190</button>
        <rv-lay-to-rest name="${b(t.label)}" next-date="${b(a)}" series-key="${b(t.key)}"
          typical-amount="${t.lastAmount.toFixed(0)}" amount-unit="days per fill" steps="${Ue}"
          heading="Refill reminder" next-label="Runs out" legend="Before it runs out"
          confirm-label="" keep-label="" remind-date="${b(r)}"
          remind-summary="Refill ${b(t.label)}"></rv-lay-to-rest>
        <p class="reminder-note">Reminder: ${b(Ve(r))} (5 days before run-out)</p>`,document.getElementById("b")?.addEventListener("click",Se)}})}_();
