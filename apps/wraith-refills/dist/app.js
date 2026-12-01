var q=(e,n,t)=>{if(!n.has(e))throw TypeError("Cannot "+t)};var b=(e,n,t)=>(q(e,n,"read from private field"),t?t.call(e):n.get(e)),x=(e,n,t)=>{if(n.has(e))throw TypeError("Cannot add the same private member more than once");n instanceof WeakSet?n.add(e):n.set(e,t)},O=(e,n,t,r)=>(q(e,n,"write to private field"),r?r.call(e,t):n.set(e,t),t);var h=(e,n,t)=>(q(e,n,"access private method"),t);var ye=[31,28,31,30,31,30,31,31,30,31,30,31];function S(e){return e%4===0&&e%100!==0||e%400===0}function Y(e,n){return n===1&&S(e)?29:ye[n]}function F(e){let[n,t,r]=e.split("-").map(Number),a=0;if(n>=1970)for(let s=1970;s<n;s++)a+=S(s)?366:365;else for(let s=n;s<1970;s++)a-=S(s)?366:365;for(let s=0;s<t-1;s++)a+=Y(n,s);return a+=r,a}function ue(e){let n=1970,t=e;if(t>=0)for(;t>0;){let s=S(n)?366:365;if(t>=s)t-=s,n++;else break}else for(;t<0;){n--;let s=S(n)?366:365;t+=s}let r=0;for(;r<12&&t>Y(n,r);)t-=Y(n,r),r++;let a=t;return`${n}-${String(r+1).padStart(2,"0")}-${String(a).padStart(2,"0")}`}function w(e,n){return ue(F(e)+n)}function H(e,n){let[t,r,a]=e.split("-").map(Number),s=r+n,o=t;for(;s>12;)s-=12,o++;for(;s<1;)s+=12,o--;let i=Y(o,s-1),c=Math.min(a,i);return`${o}-${String(s).padStart(2,"0")}-${String(c).padStart(2,"0")}`}function U(e,n){return F(n)-F(e)}function G(e,n){let t={};for(let r of e)n?.has(r.key)||(t[r.key]||(t[r.key]=[]),t[r.key].push(r));return t}var ve=[{name:"weekly",periodDays:7,tolerance:1},{name:"biweekly",periodDays:14,tolerance:1},{name:"fourweekly",periodDays:28,tolerance:2},{name:"monthly",periodDays:30,tolerance:3,monthStep:1},{name:"quarterly",periodDays:91,tolerance:4,monthStep:3},{name:"yearly",periodDays:365,tolerance:5,monthStep:12}];function xe(e,n){if(e.length<2)return 0;if(n.monthStep){let t=1;for(let r=1;r<e.length;r++){let a=H(e[0],n.monthStep*r);Math.abs(U(a,e[r]))<=n.tolerance&&t++}return t/e.length}else{let t=[];for(let a=1;a<e.length;a++)t.push(U(e[a-1],e[a]));let r=0;for(let a of t)Math.abs(a-n.periodDays)<=n.tolerance&&r++;return r/t.length}}function we(e,n){if(e.length===0)return"";let t=e[e.length-1];return n.monthStep?H(e[0],n.monthStep*e.length):w(t,n.periodDays)}function ke(e){if(e.length===0)return 0;if(e.every(a=>a===e[0]))return 1;let n=e.reduce((a,s)=>a+s,0)/e.length,t=e.reduce((a,s)=>a+(s-n)**2,0)/e.length,r=Math.sqrt(t);return r===0?1:n===0?0:Math.max(0,1-r/n)}function Ee(e){return[...e].sort()}function me(e){if(e.length<2)return null;let n=Ee(e.map(l=>l.date)),t=e.sort((l,d)=>l.date.localeCompare(d.date)).map(l=>l.amount),r=null;for(let l of ve){let d=xe(n,l);d>=.75&&(!r||d>r.regularity)&&(r={cfg:l,regularity:d})}if(!r)return null;let a=r.cfg,s=Math.min(...t),o=Math.max(...t),i=(s+o)/2,c=a.name==="weekly"?52:a.name==="biweekly"?26:a.name==="fourweekly"?13:a.name==="monthly"?12:a.name==="quarterly"?4:1;return{key:e[0].key,label:e[0].label,cadence:a.name,dates:n,amounts:t,regularity:r.regularity,nextDate:we(n,a),typicalAmount:i,firstAmount:t[0],lastAmount:t[t.length-1],periodsPerYear:c,annualToll:i*c,stability:ke(t),explain:`rose ${n.length} times, every ${a.name} (\xB1${a.tolerance} days), ${Math.round(r.regularity*100)}% regular`}}function X(e,n){let t=[],r=[],a=[];for(let[s,o]of Object.entries(e)){if(o.length<2){a.push(s);continue}let i=me(o);i?t.push(i):r.push(s)}return{series:t,skipped:r,singles:a}}function _(e,n){let t=n?.delimiter||",",r=$e(e,t);if(r.length===0)return[];let a=n?.headers||r[0];return(n?.headers?r:r.slice(1)).map(o=>{let i={};for(let c=0;c<a.length;c++)i[a[c]]=o[c]||"";return i})}function $e(e,n){let t=[],r=[],a="",s=!1,o=0;for(;o<e.length;){let i=e[o];if(i==='"')if(s&&e[o+1]==='"'){a+='"',o+=2;continue}else{s=!s,o++;continue}if(i===n&&!s){r.push(a),a="",o++;continue}if((i===`
`||i==="\r")&&!s){(a||r.length>0)&&(r.push(a),r.some(c=>c)&&t.push(r),r=[],a=""),i==="\r"&&e[o+1]===`
`?o+=2:o++;continue}a+=i,o++}return(a||r.length>0)&&(r.push(a),r.some(i=>i)&&t.push(r)),t}function K(e,n){if(!e)return null;if(e=e.trim(),/^\d{4}-\d{2}-\d{2}$/.test(e)){let[a,s,o]=e.split("-").map(Number);return E(a,s,o)?e:null}let t=[];if(e.includes("-")?t=e.split("-"):e.includes("/")?t=e.split("/"):e.includes(".")&&(t=e.split(".")),t.length!==3)return null;let r=t.map(Number).filter(a=>!isNaN(a));if(r.length!==3)return null;if(t[0].length===4){let a=r[0],s=r[1],o=r[2];if(s>=1&&s<=12&&E(a,s,o))return $(a,s,o);if(o>=1&&o<=12&&E(a,o,s))return $(a,o,s)}else if(t[2].length===4){let a=r[2],s=r[0],o=r[1];if(n==="mdy"){if(s>=1&&s<=12&&E(a,s,o))return $(a,s,o)}else if(n==="dmy"){if(o>=1&&o<=12&&E(a,o,s))return $(a,o,s)}else{if(s>12&&o>=1&&o<=12&&E(a,o,s))return $(a,o,s);if(o>12&&s>=1&&s<=12&&E(a,s,o))return $(a,s,o);if(s>=1&&s<=12&&E(a,s,o))return $(a,s,o)}}return null}function E(e,n,t){if(n<1||n>12||t<1)return!1;let r=[31,28,31,30,31,30,31,31,30,31,30,31],a=e%4===0&&e%100!==0||e%400===0,s=n===2&&a?29:r[n-1];return t<=s}function $(e,n,t){return`${e}-${String(n).padStart(2,"0")}-${String(t).padStart(2,"0")}`}function Z(e){return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//Reminder//EN","BEGIN:VEVENT",`SUMMARY:${e.summary}`,`DTSTART:${pe(e.date)}`,`DTEND:${pe(De(e.date))}`,"BEGIN:VALARM","ACTION:DISPLAY",`TRIGGER:-PT${e.alarmOffset||0}M`,"DESCRIPTION:Reminder","END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function pe(e){if(!e)return"";let[n,t,r]=e.split("-");return`${n}${t}${r}`}function De(e){let[n,t,r]=e.split("-").map(Number),a=new Date(n,t-1,r+1);return`${a.getFullYear()}-${String(a.getMonth()+1).padStart(2,"0")}-${String(a.getDate()).padStart(2,"0")}`}var ge=`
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
`;function Se(e){if(typeof CSSStyleSheet<"u"&&"replaceSync"in CSSStyleSheet.prototype){let n=new CSSStyleSheet;return n.replaceSync(ge+e),n}return null}function Te(e){let n=document.createElement("style");return n.textContent=ge+e,n}function D(e,n){let t=Se(n);t?e.adoptedStyleSheets=[t]:e.prepend(Te(n))}var g,T,J,Q=class extends HTMLElement{constructor(){super();x(this,T);x(this,g,void 0);this.attachShadow({mode:"open"})}connectedCallback(){let t=this.shadowRoot;D(t,`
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
    `,O(this,g,document.createElement("input")),b(this,g).type="file",b(this,g).accept=".csv,.ics,text/csv,text/calendar",b(this,g).setAttribute("aria-hidden","true"),b(this,g).tabIndex=-1,Object.assign(b(this,g).style,{position:"absolute",opacity:"0",pointerEvents:"none"}),this.append(b(this,g)),this.setAttribute("role","button"),this.setAttribute("tabindex","0"),this.addEventListener("dragover",r=>{r.preventDefault(),this.toggleAttribute("drag",!0)}),this.addEventListener("dragleave",()=>this.toggleAttribute("drag",!1)),this.addEventListener("drop",r=>{r.preventDefault(),this.toggleAttribute("drag",!1),h(this,T,J).call(this,r.dataTransfer?.files)}),this.addEventListener("click",()=>b(this,g).click()),this.addEventListener("keydown",r=>{(r.key==="Enter"||r.key===" ")&&(r.preventDefault(),b(this,g).click())}),b(this,g).addEventListener("change",()=>h(this,T,J).call(this,b(this,g).files??void 0))}};g=new WeakMap,T=new WeakSet,J=function(t){if(t)for(let r of t){let a=new FileReader;a.onload=()=>{this.dispatchEvent(new CustomEvent("rv-file",{bubbles:!0,composed:!0,detail:{name:r.name,text:a.result}}))},a.readAsText(r)}};var ee=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"})}connectedCallback(){D(this.shadowRoot,`
      :host { display: block; }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 1.25rem;
      }
    `),this.shadowRoot.innerHTML+='<div class="grid" role="list"><slot></slot></div>'}},M,te,z=class extends HTMLElement{constructor(){super();x(this,M);this.attachShadow({mode:"open"})}set data(t){this.setAttribute("name",t.label),this.setAttribute("cadence",t.cadence),this.setAttribute("toll",String(t.amount))}connectedCallback(){h(this,M,te).call(this)}attributeChangedCallback(){this.isConnected&&h(this,M,te).call(this)}};M=new WeakSet,te=function(){let t=this.shadowRoot,r=this.getAttribute("name")??"Unknown",a=this.getAttribute("cadence")??"?",s=this.getAttribute("next")??"",o=parseFloat(this.getAttribute("toll")??"0"),i=this.getAttribute("toll-unit")??"$",c=parseFloat(this.getAttribute("stability")??"1"),l=this.getAttribute("explain")??"",d=this.id||r,p=c>=.8,f=p?"stable":"irregular",v=p?"var(--rv-accent)":"var(--rv-amber)",P=i==="$"?`$${o.toFixed(2)}/yr`:`${o} ${i}`,W=s?new Intl.DateTimeFormat("en-US",{year:"numeric",month:"short",day:"numeric"}).format(new Date(s.slice(0,10)+"T00:00:00")):"unknown";D(t,`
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
        background: color-mix(in srgb, ${v} 20%, transparent);
        color: ${v};
        border: 1px solid ${v};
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
      <article role="listitem" aria-label="${u(r)} \u2014 ${a}">
        <div class="stone">
          <h3 class="name">${u(r)}</h3>
          <p class="cadence">${u(a)}</p>
        </div>
        <div class="body">
          <dl>
            <div class="row">
              <dt>Next rising</dt>
              <dd>${u(W)}</dd>
            </div>
            <div class="row">
              <dt>Annual toll</dt>
              <dd class="toll-value">${u(P)}</dd>
            </div>
            <div class="row">
              <dt>Stability</dt>
              <dd><span class="stability-badge">${u(f)}</span></dd>
            </div>
          </dl>
          ${l?`<p class="explain">${u(l)}</p>`:""}
        </div>
        <div class="actions">
          <button class="btn-lay" data-key="${u(d)}">Lay to rest</button>
          <button class="btn-keep" data-key="${u(d)}">Still alive \u2014 keep</button>
        </div>
      </article>
    `,t.querySelector(".btn-lay")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-lay-to-rest",{bubbles:!0,composed:!0,detail:{key:d}}))}),t.querySelector(".btn-keep")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:d}}))})},z.observedAttributes=["name","cadence","next","toll","toll-unit","stability","explain"];var C,ne,V=class extends HTMLElement{constructor(){super();x(this,C);this.attachShadow({mode:"open"})}connectedCallback(){h(this,C,ne).call(this)}attributeChangedCallback(){this.isConnected&&h(this,C,ne).call(this)}};C=new WeakSet,ne=function(){let t=this.shadowRoot,r=this.getAttribute("label")??"",a=this.getAttribute("date")??"",s="";if(a){let o=new Date(a.slice(0,10)+"T00:00:00").getTime()-Date.now(),i=Math.ceil(o/864e5);s=i>0?`in ${i} day${i===1?"":"s"}`:i===0?"today":"past due"}D(t,`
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
      <span class="label">${u(r)}<slot></slot></span>
      ${s?`<span class="count" aria-label="next occurrence">${u(s)}</span>`:""}
    `},V.observedAttributes=["date","label"];var A,I,ae,re=class extends HTMLElement{constructor(){super();x(this,I);x(this,A,[]);this.attachShadow({mode:"open"})}set weekData(t){O(this,A,t),this.isConnected&&h(this,I,ae).call(this)}connectedCallback(){h(this,I,ae).call(this)}};A=new WeakMap,I=new WeakSet,ae=function(){let t=this.shadowRoot,r=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],a=new Map;for(let l of b(this,A))a.set(`${l.day}-${l.hour}`,{label:l.label,count:l.count});D(t,`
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
    `);let s='<tr><th scope="col" class="hour-label"></th>';for(let l of r)s+=`<th scope="col">${l}</th>`;s+="</tr>";let o="";for(let l=0;l<24;l++){let d=`${String(l).padStart(2,"0")}:00`;o+=`<tr><th scope="row" class="hour-label">${d}</th>`;for(let p=0;p<7;p++){let f=a.get(`${p}-${l}`),v=f?Math.min(f.count,4):0,P=v>=2?'data-rattle="1"':"",W=f?`title="${u(f.label)}"`:"";o+=`<td class="cell" data-count="${v}" ${P} ${W} ${f?'tabindex="0"':'tabindex="-1"'} role="gridcell" aria-label="${u(f?.label??"")}"></td>`}o+="</tr>"}let i=[...a.entries()].sort(([l],[d])=>l.localeCompare(d)),c="";i.length>0&&(c=`
        <table class="text-table" aria-label="Meeting schedule text table">
          <caption>Schedule</caption>
          <thead><tr><th>Day</th><th>Hour</th><th>Meeting</th><th>Count</th></tr></thead>
          <tbody>${i.map(([d,p])=>{let[f,v]=d.split("-").map(Number);return`<tr><td>${r[f]}</td><td>${String(v).padStart(2,"0")}:00</td><td>${u(p.label)}</td><td>${p.count}</td></tr>`}).join("")}</tbody>
        </table>`),t.innerHTML=`
      <table role="grid" aria-label="Weekly meeting heatmap">
        <thead>${s}</thead>
        <tbody>${o}</tbody>
      </table>
      ${c}
    `};var L,R,oe,se=class extends HTMLElement{constructor(){super();x(this,R);x(this,L,[]);this.attachShadow({mode:"open"})}set chartData(t){O(this,L,t),this.isConnected&&h(this,R,oe).call(this)}connectedCallback(){h(this,R,oe).call(this)}};L=new WeakMap,R=new WeakSet,oe=function(){let t=this.shadowRoot,r=b(this,L).slice(0,8),a=Math.max(...r.map(i=>i.value),1);D(t,`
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
          <div class="bar" role="img" aria-label="${u(i.label)}: ${i.value}"
               style="height:${c}%"></div>
          <span class="week-label">${u(i.week)}</span>
        </div>`}).join(""),o=r.map(i=>`<tr><td>${u(i.week)}</td><td>${u(i.label)}</td><td>${i.value}</td></tr>`).join("");t.innerHTML=`
      <div class="chart" role="img" aria-label="8-week load chart">${s}</div>
      <table class="text-table" aria-label="Load chart data">
        <caption>Weekly load</caption>
        <thead><tr><th>Week</th><th>Label</th><th>Value</th></tr></thead>
        <tbody>${o}</tbody>
      </table>
    `};var N,ie,B=class extends HTMLElement{constructor(){super();x(this,N);this.attachShadow({mode:"open"})}connectedCallback(){h(this,N,ie).call(this)}attributeChangedCallback(){this.isConnected&&h(this,N,ie).call(this)}};N=new WeakSet,ie=function(){let t=this.shadowRoot,r=this.getAttribute("name")??"this subscription",a=this.getAttribute("next-date")??"",s=this.getAttribute("typical-amount")??"",o=this.getAttribute("series-key")??r,i=a?new Intl.DateTimeFormat("en-US",{year:"numeric",month:"long",day:"numeric"}).format(new Date(a.slice(0,10)+"T00:00:00")):"unknown";D(t,`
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
      <h3>Lay to rest: ${u(r)}</h3>
      <p class="sub">Next charge: ${u(i)}${s?` \xB7 $${u(s)}`:""}</p>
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
    `,t.getElementById("confirm-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-confirmed-lay",{bubbles:!0,composed:!0,detail:{key:o}}))}),t.getElementById("keep-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:o}}))}),t.getElementById("ics-btn")?.addEventListener("click",()=>{let c=Me(r,a||new Date().toISOString().slice(0,10));this.dispatchEvent(new CustomEvent("rv-ics-download",{bubbles:!0,composed:!0,detail:{key:o,icsText:c}}));let l=new Blob([c],{type:"text/calendar"}),d=URL.createObjectURL(l),p=document.createElement("a");p.href=d,p.download=`${o.replace(/\s+/g,"-")}-reminder.ics`,p.click(),URL.revokeObjectURL(d)})},B.observedAttributes=["name","next-date","typical-amount","series-key"];function u(e){return String(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Me(e,n){let t=new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z",r=n.replace(/-/g,"");return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//EN","BEGIN:VEVENT",`UID:revenant-${t}@revenant`,`DTSTAMP:${t}`,`DTSTART;VALUE=DATE:${r}`,`SUMMARY:Check: ${e} cancelled?`,"BEGIN:VALARM","TRIGGER:-P1D","ACTION:DISPLAY",`DESCRIPTION:Verify ${e} cancellation`,"END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function le(){customElements.get("rv-dropzone")||customElements.define("rv-dropzone",Q),customElements.get("rv-crypt")||customElements.define("rv-crypt",ee),customElements.get("rv-grave")||customElements.define("rv-grave",z),customElements.get("rv-rising")||customElements.define("rv-rising",V),customElements.get("rv-haunted-week")||customElements.define("rv-haunted-week",re),customElements.get("rv-load-chart")||customElements.define("rv-load-chart",se),customElements.get("rv-lay-to-rest")||customElements.define("rv-lay-to-rest",B)}function ce(e){return!e||typeof e!="string"?"":e.trim().toUpperCase().replace(/\s+/g," ")}function fe(e){if(e.amounts.length<2)return[];let n=[];for(let t=0;t<e.amounts.length-1;t++){let r=new Date(w(e.dates[t],Math.round(e.amounts[t]))).getTime(),a=new Date(e.dates[t+1]).getTime(),s=Math.round((a-r)/(1e3*60*60*24));s>1?n.push({rule:"late-refill",message:`Late: ${s}d after run-out`}):s<-7?n.push({rule:"early-stockpile",message:`Early: ${Math.abs(s)}d before run-out`}):n.push({rule:"on-time",message:"On-time"})}return n}le();var k={series:[],occurrences:[]},m=()=>document.querySelector("main");function y(e){return String(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}var de=e=>Math.round((new Date(e+"T00:00:00Z").getTime()-Date.now())/864e5),Ce=e=>new Intl.DateTimeFormat("en-US",{year:"numeric",month:"short",day:"numeric"}).format(new Date(e+"T00:00:00"));function Ae(){let e=t=>String(t).padStart(2,"0"),n=t=>{let r=new Date;return r.setDate(r.getDate()+t),`${e(r.getMonth()+1)}/${e(r.getDate())}/${r.getFullYear()}`};return`Date,Medication,Days Supply
${n(-55)},Metformin,30
${n(-25)},Metformin,30
${n(-80)},Lisinopril,90
${n(-85)},Vitamin D,180
${n(5)},Vitamin D,180`}function j(){m().innerHTML=`
    <h1>Wraith Refills</h1>
    <p class="lead">Track recurring medications and see when each refill is due.</p>
    <p class="disclaimer"><strong>Not medical advice.</strong> Sample data is fictional.</p>
    <rv-dropzone id="dz">Drop pharmacy CSV or click to browse</rv-dropzone>
    <button id="s" class="btn">Try the sample</button>`,m().querySelector("#dz")?.addEventListener("rv-file",e=>be(e.detail.text)),m().querySelector("#s")?.addEventListener("click",()=>be(Ae()))}function be(e){try{let n=_(e);if(!n.length)throw new Error("No data");let t=Object.keys(n[0]),r=t.map(c=>`<option value="${y(c)}">${y(c)}</option>`).join(""),a=c=>t.find(l=>c.test(l.toLowerCase()))??t[0];m().innerHTML=`<h2>Map columns</h2><form id="f" class="map-form">
      <label>Date<select id="d">${r}</select></label>
      <label>Medication<select id="m">${r}</select></label>
      <label>Days Supply<select id="y">${r}</select></label>
      <button class="btn">Analyze</button></form>`;let s=m().querySelector("#d"),o=m().querySelector("#m"),i=m().querySelector("#y");s.value=a(/date/),o.value=a(/med|name/),i.value=a(/supply|days/),m().querySelector("#f")?.addEventListener("submit",c=>{c.preventDefault();let l=[];for(let d of n){let p=K(d[s.value]?.trim()||"");if(!p)continue;let f=parseFloat(d[i.value]?.trim()||"");if(!(f>0))continue;let v=ce(d[o.value]?.trim()||"");l.push({label:d[o.value],key:v,date:p,amount:f,unit:"days",source:d[o.value]})}if(!l.length){m().innerHTML='<p>No data</p><button id="b" class="btn">\u2190</button>',m().getElementById("b")?.addEventListener("click",j);return}k.occurrences=l,k.series=X(G(l),ce).series,he()})}catch{m().innerHTML='<p>Could not parse file.</p><button id="b" class="btn">\u2190</button>',m().getElementById("b")?.addEventListener("click",j)}}function he(){let e=k.series.sort((n,t)=>t.annualToll-n.annualToll).map(n=>{let t=fe(n,k.series).map(i=>`<span class="chip">${y(i.message)}</span>`).join(""),r=w(n.dates[n.dates.length-1],Math.round(n.amounts[n.amounts.length-1])),a=de(r),s=a<0?"chip chip-late":a<=7?"chip chip-warn":"chip chip-ok",o=a<0?`${Math.abs(a)}d overdue`:a===0?"today":`in ${a}d`;return`<div class="grave-item"><rv-grave id="${y(n.key)}" name="${y(n.label)}"
        cadence="${y(n.cadence)}" next="${y(r)}" toll="${de>=0?de:0}"
        toll-unit="days left" stability="${n.stability.toFixed(2)}" explain="${y(n.explain)}">
        </rv-grave>
        <div class="card-chips">
          <span class="${s}">${y(o)}</span>${t}
        </div></div>`}).join("");m().innerHTML=`<h1>Wraith Refills</h1>
    <p class="stats">${k.series.length} medication${k.series.length!==1?"s":""} tracked</p>
    <button id="b" class="btn btn-ghost">\u2190 New</button>
    <rv-crypt>${e}</rv-crypt>`,m().getElementById("b")?.addEventListener("click",()=>{k.series=[],k.occurrences=[],j()}),m().addEventListener("rv-lay-to-rest",n=>{let t=k.series.find(r=>r.key===n.detail.key);if(t){let r=w(t.dates[t.dates.length-1],Math.round(t.amounts[t.amounts.length-1])),a=w(r,-5);m().innerHTML=`<button id="b" class="btn btn-ghost">\u2190</button>
        <rv-lay-to-rest name="${y(t.label)}" next-date="${y(r)}"
          typical-amount="${t.typicalAmount.toFixed(0)}"
          series-key="${y(t.key)}"></rv-lay-to-rest>
        <p class="reminder-note">Reminder: ${y(Ce(a))} (5 days before run-out)</p>
        <button id="dl" class="btn">Download reminder .ics</button>`,m().getElementById("b")?.addEventListener("click",he),m().getElementById("dl")?.addEventListener("click",()=>{let s=Z({summary:`Refill ${t.label}`,date:a,alarmOffset:0}),o=document.createElement("a");o.href=URL.createObjectURL(new Blob([s],{type:"text/calendar"})),o.download=`${t.key}-reminder.ics`,o.click()})}})}j();
