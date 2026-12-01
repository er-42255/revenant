var Q=(e,n,t)=>{if(!n.has(e))throw TypeError("Cannot "+t)};var f=(e,n,t)=>(Q(e,n,"read from private field"),t?t.call(e):n.get(e)),$=(e,n,t)=>{if(n.has(e))throw TypeError("Cannot add the same private member more than once");n instanceof WeakSet?n.add(e):n.set(e,t)},B=(e,n,t,r)=>(Q(e,n,"write to private field"),r?r.call(e,t):n.set(e,t),t);var h=(e,n,t)=>(Q(e,n,"access private method"),t);var Ee=[31,28,31,30,31,30,31,31,30,31,30,31];function N(e){return e%4===0&&e%100!==0||e%400===0}function j(e,n){return n===1&&N(e)?29:Ee[n]}function P(e){let[n,t,r]=e.split("-").map(Number),a=0;if(n>=1970)for(let s=1970;s<n;s++)a+=N(s)?366:365;else for(let s=n;s<1970;s++)a-=N(s)?366:365;for(let s=0;s<t-1;s++)a+=j(n,s);return a+=r,a}function he(e){let n=1970,t=e;if(t>=0)for(;t>0;){let s=N(n)?366:365;if(t>=s)t-=s,n++;else break}else for(;t<0;){n--;let s=N(n)?366:365;t+=s}let r=0;for(;r<12&&t>j(n,r);)t-=j(n,r),r++;let a=t;return`${n}-${String(r+1).padStart(2,"0")}-${String(a).padStart(2,"0")}`}function E(e,n){return he(P(e)+n)}function q(e,n){let[t,r,a]=e.split("-").map(Number),s=r+n,o=t;for(;s>12;)s-=12,o++;for(;s<1;)s+=12,o--;let i=j(o,s-1),c=Math.min(a,i);return`${o}-${String(s).padStart(2,"0")}-${String(c).padStart(2,"0")}`}function L(e,n){return P(n)-P(e)}function J(e,n){let t={};for(let r of e)n?.has(r.key)||(t[r.key]||(t[r.key]=[]),t[r.key].push(r));return t}var De={weekly:"every week",biweekly:"every two weeks",fourweekly:"every four weeks",monthly:"every month",quarterly:"every quarter",yearly:"every year"},Ae=[{name:"weekly",periodDays:7,tolerance:1},{name:"biweekly",periodDays:14,tolerance:1},{name:"fourweekly",periodDays:28,tolerance:2},{name:"monthly",periodDays:30,tolerance:3,monthStep:1},{name:"quarterly",periodDays:91,tolerance:4,monthStep:3},{name:"yearly",periodDays:365,tolerance:5,monthStep:12}];function Ce(e,n){if(e.length<2)return 0;if(n.monthStep){let t=1;for(let r=1;r<e.length;r++){let a=q(e[0],n.monthStep*r);Math.abs(L(a,e[r]))<=n.tolerance&&t++}return t/e.length}else{let t=[];for(let a=1;a<e.length;a++)t.push(L(e[a-1],e[a]));let r=0;for(let a of t)Math.abs(a-n.periodDays)<=n.tolerance&&r++;return r/t.length}}function Te(e,n){if(e.length===0)return"";let t=e[e.length-1];return n.monthStep?q(e[0],n.monthStep*e.length):E(t,n.periodDays)}function Me(e){if(e.length===0)return 0;if(e.every(a=>a===e[0]))return 1;let n=e.reduce((a,s)=>a+s,0)/e.length,t=e.reduce((a,s)=>a+(s-n)**2,0)/e.length,r=Math.sqrt(t);return r===0?1:n===0?0:Math.max(0,1-r/n)}function Le(e){return[...e].sort()}function ye(e){if(e.length<2)return null;let n=Le(e.map(d=>d.date)),t=e.sort((d,u)=>d.date.localeCompare(u.date)).map(d=>d.amount),r=null;for(let d of Ae){let u=Ce(n,d);u>=.75&&(!r||u>r.regularity)&&(r={cfg:d,regularity:u})}if(!r)return null;let a=r.cfg,s=Math.min(...t),o=Math.max(...t),i=(s+o)/2,c=a.name==="weekly"?52:a.name==="biweekly"?26:a.name==="fourweekly"?13:a.name==="monthly"?12:a.name==="quarterly"?4:1;return{key:e[0].key,label:e[0].label,cadence:a.name,dates:n,amounts:t,regularity:r.regularity,nextDate:Te(n,a),typicalAmount:i,firstAmount:t[0],lastAmount:t[t.length-1],periodsPerYear:c,annualToll:i*c,stability:Me(t),explain:`rose ${n.length} times, ${De[a.name]} (\xB1${a.tolerance} days), ${Math.round(r.regularity*100)}% regular`}}function ee(e,n){let t=[],r=[],a=[];for(let[s,o]of Object.entries(e)){if(o.length<2){a.push(s);continue}let i=ye(o);i?t.push(i):r.push(s)}return{series:t,skipped:r,singles:a}}function te(e,n){let t=n?.delimiter||",",r=Re(e,t);if(r.length===0)return[];let a=n?.headers||r[0];return(n?.headers?r:r.slice(1)).map(o=>{let i={};for(let c=0;c<a.length;c++)i[a[c]]=o[c]||"";return i})}function Re(e,n){let t=[],r=[],a="",s=!1,o=0;for(;o<e.length;){let i=e[o];if(i==='"')if(s&&e[o+1]==='"'){a+='"',o+=2;continue}else{s=!s,o++;continue}if(i===n&&!s){r.push(a),a="",o++;continue}if((i===`
`||i==="\r")&&!s){(a||r.length>0)&&(r.push(a),r.some(c=>c)&&t.push(r),r=[],a=""),i==="\r"&&e[o+1]===`
`?o+=2:o++;continue}a+=i,o++}return(a||r.length>0)&&(r.push(a),r.some(i=>i)&&t.push(r)),t}function ne(e,n){if(!e)return null;if(e=e.trim(),/^\d{4}-\d{2}-\d{2}$/.test(e)){let[a,s,o]=e.split("-").map(Number);return D(a,s,o)?e:null}let t=[];if(e.includes("-")?t=e.split("-"):e.includes("/")?t=e.split("/"):e.includes(".")&&(t=e.split(".")),t.length!==3)return null;let r=t.map(Number).filter(a=>!isNaN(a));if(r.length!==3)return null;if(t[0].length===4){let a=r[0],s=r[1],o=r[2];if(s>=1&&s<=12&&D(a,s,o))return T(a,s,o);if(o>=1&&o<=12&&D(a,o,s))return T(a,o,s)}else if(t[2].length===4){let a=r[2],s=r[0],o=r[1];if(n==="mdy"){if(s>=1&&s<=12&&D(a,s,o))return T(a,s,o)}else if(n==="dmy"){if(o>=1&&o<=12&&D(a,o,s))return T(a,o,s)}else{if(s>12&&o>=1&&o<=12&&D(a,o,s))return T(a,o,s);if(o>12&&s>=1&&s<=12&&D(a,s,o))return T(a,s,o);if(s>=1&&s<=12&&D(a,s,o))return T(a,s,o)}}return null}function D(e,n,t){if(n<1||n>12||t<1)return!1;let r=[31,28,31,30,31,30,31,31,30,31,30,31],a=e%4===0&&e%100!==0||e%400===0,s=n===2&&a?29:r[n-1];return t<=s}function T(e,n,t){return`${e}-${String(n).padStart(2,"0")}-${String(t).padStart(2,"0")}`}var Ie=`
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
`;function Oe(e){if(typeof CSSStyleSheet<"u"&&"replaceSync"in CSSStyleSheet.prototype){let n=new CSSStyleSheet;return n.replaceSync(ve+e),n}return null}function Ye(e){let n=document.createElement("style");return n.textContent=ve+e,n}function M(e,n){let t=Oe(n);t?e.adoptedStyleSheets=[t]:e.prepend(Ye(n))}function xe(e,n){let t=new Date(e.slice(0,10)+"T00:00:00");return isNaN(t.getTime())?"unknown":new Intl.DateTimeFormat("en-US",{year:"numeric",month:n,day:"numeric"}).format(t)}var He={weekly:"weekly",biweekly:"every two weeks",fourweekly:"every four weeks",monthly:"monthly",quarterly:"quarterly",yearly:"yearly"},g,O,ae,re=class extends HTMLElement{constructor(){super();$(this,O);$(this,g,void 0);this.attachShadow({mode:"open"})}connectedCallback(){let t=this.shadowRoot;M(t,`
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
    `);let r=(this.getAttribute("accept")??"").toLowerCase(),a=r==="csv"?"CSV file":r==="ics"?"ICS calendar file":"CSV or ICS";t.innerHTML+=`
      <span class="icon" aria-hidden="true">\u26B0\uFE0F</span>
      <p><slot>Drop a file here, or press Enter to browse</slot></p>
      <p class="hint">${a} \u2014 nothing leaves your device</p>
    `,B(this,g,document.createElement("input")),f(this,g).type="file",f(this,g).accept=r==="csv"?".csv,text/csv":r==="ics"?".ics,text/calendar":".csv,.ics,text/csv,text/calendar",f(this,g).setAttribute("aria-hidden","true"),f(this,g).tabIndex=-1,Object.assign(f(this,g).style,{position:"absolute",opacity:"0",pointerEvents:"none"}),this.append(f(this,g)),this.setAttribute("role","button"),this.setAttribute("tabindex","0"),this.addEventListener("dragover",s=>{s.preventDefault(),this.toggleAttribute("drag",!0)}),this.addEventListener("dragleave",()=>this.toggleAttribute("drag",!1)),this.addEventListener("drop",s=>{s.preventDefault(),this.toggleAttribute("drag",!1),h(this,O,ae).call(this,s.dataTransfer?.files)}),this.addEventListener("click",()=>f(this,g).click()),this.addEventListener("keydown",s=>{(s.key==="Enter"||s.key===" ")&&(s.preventDefault(),f(this,g).click())}),f(this,g).addEventListener("change",()=>h(this,O,ae).call(this,f(this,g).files??void 0))}};g=new WeakMap,O=new WeakSet,ae=function(t){if(t)for(let r of t){let a=new FileReader;a.onload=()=>{this.dispatchEvent(new CustomEvent("rv-file",{bubbles:!0,composed:!0,detail:{name:r.name,text:a.result}}))},a.readAsText(r)}};var se=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"})}connectedCallback(){M(this.shadowRoot,`
      :host { display: block; }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 1.25rem;
      }
    `),this.shadowRoot.innerHTML+='<div class="grid" role="list"><slot></slot></div>'}},Y,oe,W=class extends HTMLElement{constructor(){super();$(this,Y);this.attachShadow({mode:"open"})}set data(t){this.setAttribute("name",t.label),this.setAttribute("cadence",t.cadence),this.setAttribute("toll",String(t.amount))}connectedCallback(){h(this,Y,oe).call(this)}attributeChangedCallback(){this.isConnected&&h(this,Y,oe).call(this)}};Y=new WeakSet,oe=function(){let t=this.shadowRoot,r=this.getAttribute("name")??"Unknown",a=this.getAttribute("cadence")??"?",s=this.getAttribute("next")??"",o=parseFloat(this.getAttribute("toll")??"0"),i=this.getAttribute("toll-unit")??"$",c=this.getAttribute("toll-label")??"Annual toll",d=this.getAttribute("next-label")??"Next rising",u=this.getAttribute("lay-label")??"Lay to rest",x=this.getAttribute("keep-label")??"Still alive \u2014 keep",m=He[a]??a,v=parseFloat(this.getAttribute("stability")??"1"),w=this.getAttribute("explain")??"",p=this.id||r,k=v>=.8,I=k?"stable":"irregular",C=k?"var(--rv-accent)":"var(--rv-amber)",S=i==="$"?`$${o.toFixed(2)}/yr`:`${o} ${i}`,K=s?xe(s,"short"):"unknown";M(t,`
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
      <article role="listitem" aria-label="${l(r)} \u2014 ${l(m)}">
        <div class="stone">
          <h3 class="name">${l(r)}</h3>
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
              <dd><span class="stability-badge">${l(I)}</span></dd>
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
    `,t.querySelector(".btn-lay")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-lay-to-rest",{bubbles:!0,composed:!0,detail:{key:p}}))}),t.querySelector(".btn-keep")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:p}}))})},W.observedAttributes=["name","cadence","next","toll","toll-unit","toll-label","next-label","lay-label","keep-label","stability","explain"];var H,ie,G=class extends HTMLElement{constructor(){super();$(this,H);this.attachShadow({mode:"open"})}connectedCallback(){h(this,H,ie).call(this)}attributeChangedCallback(){this.isConnected&&h(this,H,ie).call(this)}};H=new WeakSet,ie=function(){let t=this.shadowRoot,r=this.getAttribute("label")??"",a=this.getAttribute("date")??"",s="";if(a){let o=new Date(a.slice(0,10)+"T00:00:00").getTime()-Date.now(),i=Math.ceil(o/864e5);s=i>0?`in ${i} day${i===1?"":"s"}`:i===0?"today":"past due"}M(t,`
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
      <span class="label">${l(r)}<slot></slot></span>
      ${s?`<span class="count" aria-label="next occurrence">${l(s)}</span>`:""}
    `},G.observedAttributes=["date","label"];var R,F,ce,le=class extends HTMLElement{constructor(){super();$(this,F);$(this,R,[]);this.attachShadow({mode:"open"})}set weekData(t){B(this,R,t),this.isConnected&&h(this,F,ce).call(this)}connectedCallback(){h(this,F,ce).call(this)}};R=new WeakMap,F=new WeakSet,ce=function(){let t=this.shadowRoot,r=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],a=new Map;for(let m of f(this,R))a.set(`${m.day}-${m.hour}`,{label:m.label,count:m.count});M(t,`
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
    `);let s=f(this,R).map(m=>m.hour),o=Math.max(0,Math.min(8,...s)),i=Math.min(23,Math.max(18,...s)),c='<tr><th scope="col" class="hour-label corner"></th>';for(let m of r)c+=`<th scope="col">${m}</th>`;c+="</tr>";let d="";for(let m=o;m<=i;m++){let v=`${String(m).padStart(2,"0")}:00`;d+=`<tr><th scope="row" class="hour-label">${v}</th>`;for(let w=0;w<7;w++){let p=a.get(`${w}-${m}`),k=p?Math.min(p.count,4):0,I=k>=2?'data-rattle="1"':"",C=p?`title="${l(p.label)}"`:"";d+=`<td class="cell" data-count="${k}" ${I} ${C} ${p?'tabindex="0"':'tabindex="-1"'} role="gridcell" aria-label="${l(p?.label??"")}"></td>`}d+="</tr>"}let u=[...a.entries()].sort(([m],[v])=>m.localeCompare(v)),x="";u.length>0&&(x=`
        <table class="text-table" aria-label="Meeting schedule text table">
          <caption>Schedule</caption>
          <thead><tr><th>Day</th><th>Hour</th><th>Meeting</th><th>Count</th></tr></thead>
          <tbody>${u.map(([v,w])=>{let[p,k]=v.split("-").map(Number);return`<tr><td>${r[p]}</td><td>${String(k).padStart(2,"0")}:00</td><td>${l(w.label)}</td><td>${w.count}</td></tr>`}).join("")}</tbody>
        </table>`),t.innerHTML=`
      <table role="grid" aria-label="Weekly meeting heatmap">
        <thead>${c}</thead>
        <tbody>${d}</tbody>
      </table>
      ${x}
    `};var z,U,ue,de=class extends HTMLElement{constructor(){super();$(this,U);$(this,z,[]);this.attachShadow({mode:"open"})}set chartData(t){B(this,z,t),this.isConnected&&h(this,U,ue).call(this)}connectedCallback(){h(this,U,ue).call(this)}};z=new WeakMap,U=new WeakSet,ue=function(){let t=this.shadowRoot,r=f(this,z).slice(0,8),a=Math.max(...r.map(i=>i.value),1);M(t,`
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
    `);let s=r.map(i=>{let c=i.value/a*100;return`
        <div class="bar-wrap">
          <div class="bar" role="img" aria-label="${l(i.label)}: ${i.value}"
               data-pct="${c.toFixed(2)}"></div>
          <span class="week-label">${l(i.week)}</span>
        </div>`}).join(""),o=r.map(i=>`<tr><td>${l(i.week)}</td><td>${l(i.label)}</td><td>${i.value}</td></tr>`).join("");t.innerHTML=`
      <div class="chart" role="img" aria-label="8-week load chart">${s}</div>
      <table class="text-table" aria-label="Load chart data">
        <caption>Weekly load</caption>
        <thead><tr><th>Week</th><th>Label</th><th>Value</th></tr></thead>
        <tbody>${o}</tbody>
      </table>
    `,t.querySelectorAll(".bar").forEach(i=>{i.style.height=`${i.dataset.pct??0}%`})};var V,me,X=class extends HTMLElement{constructor(){super();$(this,V);this.attachShadow({mode:"open"})}connectedCallback(){h(this,V,me).call(this)}attributeChangedCallback(){this.isConnected&&h(this,V,me).call(this)}};V=new WeakSet,me=function(){let t=this.shadowRoot,r=this.getAttribute("name")??"this subscription",a=this.getAttribute("next-date")??"",s=this.getAttribute("typical-amount")??"",o=this.getAttribute("series-key")??r,i=this.getAttribute("heading")??"Lay to rest",c=this.getAttribute("next-label")??"Next charge",d=this.getAttribute("amount-unit")??"$",u=this.getAttribute("legend")??"Cancellation checklist",x=this.getAttribute("steps"),m=this.getAttribute("confirm-label")??"Mark laid to rest",v=this.getAttribute("keep-label")??"Still alive \u2014 keep it",w=x?x.split("|").map(S=>l(S.trim())):["Find your account in the app or website","Navigate to subscriptions or billing",`Select <em>${l(r)}</em> and request cancellation`,"Save the confirmation email or screenshot","Check next statement to confirm no charge"],p=this.getAttribute("remind-date")||a,k=this.getAttribute("remind-summary")??`Check: ${r} cancelled?`,I=s?d==="$"?` \xB7 $${l(s)}`:` \xB7 ${l(s)} ${l(d)}`:"",C=a?xe(a,"long"):"unknown";M(t,`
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
      <h3>${l(i)}: ${l(r)}</h3>
      <p class="sub">${l(c)}: ${l(C)}${I}</p>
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
    `,t.getElementById("confirm-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-confirmed-lay",{bubbles:!0,composed:!0,detail:{key:o}}))}),t.getElementById("keep-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:o}}))}),t.getElementById("ics-btn")?.addEventListener("click",()=>{let S=Fe(k,p||new Date().toISOString().slice(0,10));this.dispatchEvent(new CustomEvent("rv-ics-download",{bubbles:!0,composed:!0,detail:{key:o,icsText:S}}));let K=new Blob([S],{type:"text/calendar"}),be=URL.createObjectURL(K),Z=document.createElement("a");Z.href=be,Z.download=`${o.replace(/\s+/g,"-")}-reminder.ics`,Z.click(),URL.revokeObjectURL(be)})},X.observedAttributes=["name","next-date","typical-amount","series-key","heading","next-label","amount-unit","legend","steps","confirm-label","keep-label","remind-date","remind-summary"];function l(e){return String(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Fe(e,n){let t=new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z",r=n.replace(/-/g,""),a=e.replace(/([\\,;])/g,"\\$1");return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//EN","BEGIN:VEVENT",`UID:revenant-${t}@revenant`,`DTSTAMP:${t}`,`DTSTART;VALUE=DATE:${r}`,`SUMMARY:${a}`,"BEGIN:VALARM","TRIGGER:-P1D","ACTION:DISPLAY",`DESCRIPTION:${a}`,"END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function pe(){customElements.get("rv-grave")||Ne(),customElements.get("rv-dropzone")||customElements.define("rv-dropzone",re),customElements.get("rv-crypt")||customElements.define("rv-crypt",se),customElements.get("rv-grave")||customElements.define("rv-grave",W),customElements.get("rv-rising")||customElements.define("rv-rising",G),customElements.get("rv-haunted-week")||customElements.define("rv-haunted-week",le),customElements.get("rv-load-chart")||customElements.define("rv-load-chart",de),customElements.get("rv-lay-to-rest")||customElements.define("rv-lay-to-rest",X)}function fe(e){return!e||typeof e!="string"?"":e.trim().toUpperCase().replace(/\s+/g," ")}function we(e){if(e.amounts.length<2)return[];let n=[];for(let t=0;t<e.amounts.length-1;t++){let r=L(E(e.dates[t],Math.round(e.amounts[t])),e.dates[t+1]);r>1?n.push({rule:"late-refill",message:`Late: ${r}d after run-out`}):r<-7?n.push({rule:"early-stockpile",message:`Early: ${Math.abs(r)}d before run-out`}):n.push({rule:"on-time",message:"On-time"})}return n}pe();var A={series:[],occurrences:[]},y=()=>document.querySelector("main");function b(e){return String(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}var ze=e=>Math.round((new Date(e+"T00:00:00Z").getTime()-Date.now())/864e5),$e=e=>E(e.dates[e.dates.length-1],Math.round(e.lastAmount)),ge=(e,n)=>`<span slot="finding" class="chip ${e}">${b(n)}</span>`,Ue="Count what is left|Ask the pharmacy or prescriber for the refill|Pick it up in time",Ve=e=>new Intl.DateTimeFormat("en-US",{year:"numeric",month:"short",day:"numeric"}).format(new Date(e+"T00:00:00"));function Be(){let e=r=>String(r).padStart(2,"0"),n=r=>{let a=new Date;return a.setDate(a.getDate()+r),`${e(a.getMonth()+1)}/${e(a.getDate())}/${a.getFullYear()}`};return`Date,Medication,Days Supply
`+[["Duskaline 20 mg",30,[-178,-148,-118,-86,-56,-26]],["Cryptazine 10 mg",30,[-170,-140,-110,-95,-65,-35,-5]],["Lanternol 5 mg",90,[-440,-350,-260,-170,-80]]].flatMap(([r,a,s])=>s.map(o=>`${n(o)},${r},${a}`)).join(`
`)}function _(){y().innerHTML=`
    <h1>Wraith Refills</h1>
    <p class="lead">Track recurring medications and see when each refill is due.</p>
    <p class="disclaimer"><strong>Not medical advice.</strong> Sample data is fictional.</p>
    <rv-dropzone id="dz" accept="csv">Drop pharmacy CSV or click to browse</rv-dropzone>
    <button id="s" class="btn">Try the sample</button>`,y().querySelector("#dz")?.addEventListener("rv-file",e=>ke(e.detail.text)),y().querySelector("#s")?.addEventListener("click",()=>ke(Be()))}function ke(e){try{let n=te(e);if(!n.length)throw new Error("No data");let t=Object.keys(n[0]),r=t.map(c=>`<option value="${b(c)}">${b(c)}</option>`).join(""),a=c=>t.find(d=>c.test(d.toLowerCase()))??t[0];y().innerHTML=`<h2>Map columns</h2><form id="f" class="map-form">
      <label>Date<select id="d">${r}</select></label>
      <label>Medication<select id="m">${r}</select></label>
      <label>Days Supply<select id="y">${r}</select></label>
      <button class="btn">Analyze</button></form>`;let s=y().querySelector("#d"),o=y().querySelector("#m"),i=y().querySelector("#y");s.value=a(/date/),o.value=a(/med|name/),i.value=a(/supply|days/),y().querySelector("#f")?.addEventListener("submit",c=>{c.preventDefault();let d=[];for(let u of n){let x=ne(u[s.value]?.trim()||"");if(!x)continue;let m=parseFloat(u[i.value]?.trim()||"");if(!(m>0))continue;let v=fe(u[o.value]?.trim()||"");d.push({label:u[o.value],key:v,date:x,amount:m,unit:"days",source:u[o.value]})}if(!d.length){y().innerHTML='<p>No data</p><button id="b" class="btn">\u2190</button>',document.getElementById("b")?.addEventListener("click",_);return}A.occurrences=d,A.series=ee(J(d),fe).series,Se()})}catch{y().innerHTML='<p>Could not parse file.</p><button id="b" class="btn">\u2190</button>',document.getElementById("b")?.addEventListener("click",_)}}function Se(){let e=A.series.sort((n,t)=>t.annualToll-n.annualToll).map(n=>{let t=we(n),r=t.filter(u=>u.rule==="on-time").length,a=t.filter(u=>u.rule!=="on-time").map(u=>ge("",u.message)).join(""),s=t.length?ge("",`${r} of ${t.length} refills on time`):"",o=$e(n),i=ze(o),c=i<0?"chip-late":i<=7?"chip-warn":"chip-ok",d=i<0?`${Math.abs(i)}d overdue`:i===0?"today":`in ${i}d`;return`<rv-grave id="${b(n.key)}" name="${b(n.label)}" cadence="${b(n.cadence)}"
        next="${b(o)}" next-label="Runs out" toll="${Math.max(i,0)}" toll-unit="days"
        toll-label="Supply left" lay-label="Refill reminder" keep-label=""
        stability="${n.stability.toFixed(2)}" explain="${b(n.explain)}">
        ${ge(c,d)}${a}${s}</rv-grave>`}).join("");y().innerHTML=`<h1>Wraith Refills</h1>
    <p class="stats">${A.series.length} medication${A.series.length!==1?"s":""} tracked</p>
    <button id="b" class="btn btn-ghost">\u2190 New</button>
    <rv-crypt>${e}</rv-crypt>`,document.getElementById("b")?.addEventListener("click",()=>{A.series=[],A.occurrences=[],_()}),y().addEventListener("rv-lay-to-rest",n=>{let t=A.series.find(r=>r.key===n.detail.key);if(t){let r=$e(t),a=E(r,-5);y().innerHTML=`<button id="b" class="btn btn-ghost">\u2190</button>
        <rv-lay-to-rest name="${b(t.label)}" next-date="${b(r)}" series-key="${b(t.key)}"
          typical-amount="${t.lastAmount.toFixed(0)}" amount-unit="days per fill" steps="${Ue}"
          heading="Refill reminder" next-label="Runs out" legend="Before it runs out"
          confirm-label="" keep-label="" remind-date="${b(a)}"
          remind-summary="Refill ${b(t.label)}"></rv-lay-to-rest>
        <p class="reminder-note">Reminder: ${b(Ve(a))} (5 days before run-out)</p>`,document.getElementById("b")?.addEventListener("click",Se)}})}_();
