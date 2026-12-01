var q=(t,n,e)=>{if(!n.has(t))throw TypeError("Cannot "+e)};var b=(t,n,e)=>(q(t,n,"read from private field"),e?e.call(t):n.get(t)),x=(t,n,e)=>{if(n.has(t))throw TypeError("Cannot add the same private member more than once");n instanceof WeakSet?n.add(t):n.set(t,e)},O=(t,n,e,r)=>(q(t,n,"write to private field"),r?r.call(t,e):n.set(t,e),e);var h=(t,n,e)=>(q(t,n,"access private method"),e);var ve=[31,28,31,30,31,30,31,31,30,31,30,31];function S(t){return t%4===0&&t%100!==0||t%400===0}function Y(t,n){return n===1&&S(t)?29:ve[n]}function H(t){let[n,e,r]=t.split("-").map(Number),a=0;if(n>=1970)for(let s=1970;s<n;s++)a+=S(s)?366:365;else for(let s=n;s<1970;s++)a-=S(s)?366:365;for(let s=0;s<e-1;s++)a+=Y(n,s);return a+=r,a}function ue(t){let n=1970,e=t;if(e>=0)for(;e>0;){let s=S(n)?366:365;if(e>=s)e-=s,n++;else break}else for(;e<0;){n--;let s=S(n)?366:365;e+=s}let r=0;for(;r<12&&e>Y(n,r);)e-=Y(n,r),r++;let a=e;return`${n}-${String(r+1).padStart(2,"0")}-${String(a).padStart(2,"0")}`}function w(t,n){return ue(H(t)+n)}function F(t,n){let[e,r,a]=t.split("-").map(Number),s=r+n,o=e;for(;s>12;)s-=12,o++;for(;s<1;)s+=12,o--;let i=Y(o,s-1),c=Math.min(a,i);return`${o}-${String(s).padStart(2,"0")}-${String(c).padStart(2,"0")}`}function U(t,n){return H(n)-H(t)}function G(t,n){let e={};for(let r of t)n?.has(r.key)||(e[r.key]||(e[r.key]=[]),e[r.key].push(r));return e}var xe=[{name:"weekly",periodDays:7,tolerance:1},{name:"biweekly",periodDays:14,tolerance:1},{name:"fourweekly",periodDays:28,tolerance:2},{name:"monthly",periodDays:30,tolerance:3,monthStep:1},{name:"quarterly",periodDays:91,tolerance:4,monthStep:3},{name:"yearly",periodDays:365,tolerance:5,monthStep:12}];function we(t,n){if(t.length<2)return 0;if(n.monthStep){let e=1;for(let r=1;r<t.length;r++){let a=F(t[0],n.monthStep*r);Math.abs(U(a,t[r]))<=n.tolerance&&e++}return e/t.length}else{let e=[];for(let a=1;a<t.length;a++)e.push(U(t[a-1],t[a]));let r=0;for(let a of e)Math.abs(a-n.periodDays)<=n.tolerance&&r++;return r/e.length}}function ke(t,n){if(t.length===0)return"";let e=t[t.length-1];return n.monthStep?F(t[0],n.monthStep*t.length):w(e,n.periodDays)}function Ee(t){if(t.length===0)return 0;if(t.every(a=>a===t[0]))return 1;let n=t.reduce((a,s)=>a+s,0)/t.length,e=t.reduce((a,s)=>a+(s-n)**2,0)/t.length,r=Math.sqrt(e);return r===0?1:n===0?0:Math.max(0,1-r/n)}function $e(t){return[...t].sort()}function me(t){if(t.length<2)return null;let n=$e(t.map(l=>l.date)),e=t.sort((l,d)=>l.date.localeCompare(d.date)).map(l=>l.amount),r=null;for(let l of xe){let d=we(n,l);d>=.75&&(!r||d>r.regularity)&&(r={cfg:l,regularity:d})}if(!r)return null;let a=r.cfg,s=Math.min(...e),o=Math.max(...e),i=(s+o)/2,c=a.name==="weekly"?52:a.name==="biweekly"?26:a.name==="fourweekly"?13:a.name==="monthly"?12:a.name==="quarterly"?4:1;return{key:t[0].key,label:t[0].label,cadence:a.name,dates:n,amounts:e,regularity:r.regularity,nextDate:ke(n,a),typicalAmount:i,firstAmount:e[0],lastAmount:e[e.length-1],periodsPerYear:c,annualToll:i*c,stability:Ee(e),explain:`rose ${n.length} times, every ${a.name} (\xB1${a.tolerance} days), ${Math.round(r.regularity*100)}% regular`}}function X(t,n){let e=[],r=[],a=[];for(let[s,o]of Object.entries(t)){if(o.length<2){a.push(s);continue}let i=me(o);i?e.push(i):r.push(s)}return{series:e,skipped:r,singles:a}}function _(t,n){let e=n?.delimiter||",",r=De(t,e);if(r.length===0)return[];let a=n?.headers||r[0];return(n?.headers?r:r.slice(1)).map(o=>{let i={};for(let c=0;c<a.length;c++)i[a[c]]=o[c]||"";return i})}function De(t,n){let e=[],r=[],a="",s=!1,o=0;for(;o<t.length;){let i=t[o];if(i==='"')if(s&&t[o+1]==='"'){a+='"',o+=2;continue}else{s=!s,o++;continue}if(i===n&&!s){r.push(a),a="",o++;continue}if((i===`
`||i==="\r")&&!s){(a||r.length>0)&&(r.push(a),r.some(c=>c)&&e.push(r),r=[],a=""),i==="\r"&&t[o+1]===`
`?o+=2:o++;continue}a+=i,o++}return(a||r.length>0)&&(r.push(a),r.some(i=>i)&&e.push(r)),e}function K(t,n){if(!t)return null;if(t=t.trim(),/^\d{4}-\d{2}-\d{2}$/.test(t)){let[a,s,o]=t.split("-").map(Number);return E(a,s,o)?t:null}let e=[];if(t.includes("-")?e=t.split("-"):t.includes("/")?e=t.split("/"):t.includes(".")&&(e=t.split(".")),e.length!==3)return null;let r=e.map(Number).filter(a=>!isNaN(a));if(r.length!==3)return null;if(e[0].length===4){let a=r[0],s=r[1],o=r[2];if(s>=1&&s<=12&&E(a,s,o))return $(a,s,o);if(o>=1&&o<=12&&E(a,o,s))return $(a,o,s)}else if(e[2].length===4){let a=r[2],s=r[0],o=r[1];if(n==="mdy"){if(s>=1&&s<=12&&E(a,s,o))return $(a,s,o)}else if(n==="dmy"){if(o>=1&&o<=12&&E(a,o,s))return $(a,o,s)}else{if(s>12&&o>=1&&o<=12&&E(a,o,s))return $(a,o,s);if(o>12&&s>=1&&s<=12&&E(a,s,o))return $(a,s,o);if(s>=1&&s<=12&&E(a,s,o))return $(a,s,o)}}return null}function E(t,n,e){if(n<1||n>12||e<1)return!1;let r=[31,28,31,30,31,30,31,31,30,31,30,31],a=t%4===0&&t%100!==0||t%400===0,s=n===2&&a?29:r[n-1];return e<=s}function $(t,n,e){return`${t}-${String(n).padStart(2,"0")}-${String(e).padStart(2,"0")}`}function Z(t){return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//Reminder//EN","BEGIN:VEVENT",`SUMMARY:${t.summary}`,`DTSTART:${pe(t.date)}`,`DTEND:${pe(Se(t.date))}`,"BEGIN:VALARM","ACTION:DISPLAY",`TRIGGER:-PT${t.alarmOffset||0}M`,"DESCRIPTION:Reminder","END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function pe(t){if(!t)return"";let[n,e,r]=t.split("-");return`${n}${e}${r}`}function Se(t){let[n,e,r]=t.split("-").map(Number),a=new Date(n,e-1,r+1);return`${a.getFullYear()}-${String(a.getMonth()+1).padStart(2,"0")}-${String(a.getDate()).padStart(2,"0")}`}var ge=`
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
`;function Me(t){if(typeof CSSStyleSheet<"u"&&"replaceSync"in CSSStyleSheet.prototype){let n=new CSSStyleSheet;return n.replaceSync(ge+t),n}return null}function Te(t){let n=document.createElement("style");return n.textContent=ge+t,n}function D(t,n){let e=Me(n);e?t.adoptedStyleSheets=[e]:t.prepend(Te(n))}function fe(t,n){let e=new Date(t.slice(0,10)+"T00:00:00");return isNaN(e.getTime())?"unknown":new Intl.DateTimeFormat("en-US",{year:"numeric",month:n,day:"numeric"}).format(e)}var g,M,J,Q=class extends HTMLElement{constructor(){super();x(this,M);x(this,g,void 0);this.attachShadow({mode:"open"})}connectedCallback(){let e=this.shadowRoot;D(e,`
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
    `,O(this,g,document.createElement("input")),b(this,g).type="file",b(this,g).accept=".csv,.ics,text/csv,text/calendar",b(this,g).setAttribute("aria-hidden","true"),b(this,g).tabIndex=-1,Object.assign(b(this,g).style,{position:"absolute",opacity:"0",pointerEvents:"none"}),this.append(b(this,g)),this.setAttribute("role","button"),this.setAttribute("tabindex","0"),this.addEventListener("dragover",r=>{r.preventDefault(),this.toggleAttribute("drag",!0)}),this.addEventListener("dragleave",()=>this.toggleAttribute("drag",!1)),this.addEventListener("drop",r=>{r.preventDefault(),this.toggleAttribute("drag",!1),h(this,M,J).call(this,r.dataTransfer?.files)}),this.addEventListener("click",()=>b(this,g).click()),this.addEventListener("keydown",r=>{(r.key==="Enter"||r.key===" ")&&(r.preventDefault(),b(this,g).click())}),b(this,g).addEventListener("change",()=>h(this,M,J).call(this,b(this,g).files??void 0))}};g=new WeakMap,M=new WeakSet,J=function(e){if(e)for(let r of e){let a=new FileReader;a.onload=()=>{this.dispatchEvent(new CustomEvent("rv-file",{bubbles:!0,composed:!0,detail:{name:r.name,text:a.result}}))},a.readAsText(r)}};var ee=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"})}connectedCallback(){D(this.shadowRoot,`
      :host { display: block; }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 1.25rem;
      }
    `),this.shadowRoot.innerHTML+='<div class="grid" role="list"><slot></slot></div>'}},T,te,z=class extends HTMLElement{constructor(){super();x(this,T);this.attachShadow({mode:"open"})}set data(e){this.setAttribute("name",e.label),this.setAttribute("cadence",e.cadence),this.setAttribute("toll",String(e.amount))}connectedCallback(){h(this,T,te).call(this)}attributeChangedCallback(){this.isConnected&&h(this,T,te).call(this)}};T=new WeakSet,te=function(){let e=this.shadowRoot,r=this.getAttribute("name")??"Unknown",a=this.getAttribute("cadence")??"?",s=this.getAttribute("next")??"",o=parseFloat(this.getAttribute("toll")??"0"),i=this.getAttribute("toll-unit")??"$",c=parseFloat(this.getAttribute("stability")??"1"),l=this.getAttribute("explain")??"",d=this.id||r,p=c>=.8,f=p?"stable":"irregular",v=p?"var(--rv-accent)":"var(--rv-amber)",P=i==="$"?`$${o.toFixed(2)}/yr`:`${o} ${i}`,W=s?fe(s,"short"):"unknown";D(e,`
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
    `,e.querySelector(".btn-lay")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-lay-to-rest",{bubbles:!0,composed:!0,detail:{key:d}}))}),e.querySelector(".btn-keep")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:d}}))})},z.observedAttributes=["name","cadence","next","toll","toll-unit","stability","explain"];var C,ne,V=class extends HTMLElement{constructor(){super();x(this,C);this.attachShadow({mode:"open"})}connectedCallback(){h(this,C,ne).call(this)}attributeChangedCallback(){this.isConnected&&h(this,C,ne).call(this)}};C=new WeakSet,ne=function(){let e=this.shadowRoot,r=this.getAttribute("label")??"",a=this.getAttribute("date")??"",s="";if(a){let o=new Date(a.slice(0,10)+"T00:00:00").getTime()-Date.now(),i=Math.ceil(o/864e5);s=i>0?`in ${i} day${i===1?"":"s"}`:i===0?"today":"past due"}D(e,`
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
      ${s?`<span class="count" aria-label="next occurrence">${u(s)}</span>`:""}
    `},V.observedAttributes=["date","label"];var A,I,ae,re=class extends HTMLElement{constructor(){super();x(this,I);x(this,A,[]);this.attachShadow({mode:"open"})}set weekData(e){O(this,A,e),this.isConnected&&h(this,I,ae).call(this)}connectedCallback(){h(this,I,ae).call(this)}};A=new WeakMap,I=new WeakSet,ae=function(){let e=this.shadowRoot,r=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],a=new Map;for(let l of b(this,A))a.set(`${l.day}-${l.hour}`,{label:l.label,count:l.count});D(e,`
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
        </table>`),e.innerHTML=`
      <table role="grid" aria-label="Weekly meeting heatmap">
        <thead>${s}</thead>
        <tbody>${o}</tbody>
      </table>
      ${c}
    `};var L,R,oe,se=class extends HTMLElement{constructor(){super();x(this,R);x(this,L,[]);this.attachShadow({mode:"open"})}set chartData(e){O(this,L,e),this.isConnected&&h(this,R,oe).call(this)}connectedCallback(){h(this,R,oe).call(this)}};L=new WeakMap,R=new WeakSet,oe=function(){let e=this.shadowRoot,r=b(this,L).slice(0,8),a=Math.max(...r.map(i=>i.value),1);D(e,`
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
               data-pct="${c.toFixed(2)}"></div>
          <span class="week-label">${u(i.week)}</span>
        </div>`}).join(""),o=r.map(i=>`<tr><td>${u(i.week)}</td><td>${u(i.label)}</td><td>${i.value}</td></tr>`).join("");e.innerHTML=`
      <div class="chart" role="img" aria-label="8-week load chart">${s}</div>
      <table class="text-table" aria-label="Load chart data">
        <caption>Weekly load</caption>
        <thead><tr><th>Week</th><th>Label</th><th>Value</th></tr></thead>
        <tbody>${o}</tbody>
      </table>
    `,e.querySelectorAll(".bar").forEach(i=>{i.style.height=`${i.dataset.pct??0}%`})};var N,ie,B=class extends HTMLElement{constructor(){super();x(this,N);this.attachShadow({mode:"open"})}connectedCallback(){h(this,N,ie).call(this)}attributeChangedCallback(){this.isConnected&&h(this,N,ie).call(this)}};N=new WeakSet,ie=function(){let e=this.shadowRoot,r=this.getAttribute("name")??"this subscription",a=this.getAttribute("next-date")??"",s=this.getAttribute("typical-amount")??"",o=this.getAttribute("series-key")??r,i=a?fe(a,"long"):"unknown";D(e,`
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
    `,e.getElementById("confirm-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-confirmed-lay",{bubbles:!0,composed:!0,detail:{key:o}}))}),e.getElementById("keep-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:o}}))}),e.getElementById("ics-btn")?.addEventListener("click",()=>{let c=Ce(r,a||new Date().toISOString().slice(0,10));this.dispatchEvent(new CustomEvent("rv-ics-download",{bubbles:!0,composed:!0,detail:{key:o,icsText:c}}));let l=new Blob([c],{type:"text/calendar"}),d=URL.createObjectURL(l),p=document.createElement("a");p.href=d,p.download=`${o.replace(/\s+/g,"-")}-reminder.ics`,p.click(),URL.revokeObjectURL(d)})},B.observedAttributes=["name","next-date","typical-amount","series-key"];function u(t){return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Ce(t,n){let e=new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z",r=n.replace(/-/g,"");return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//EN","BEGIN:VEVENT",`UID:revenant-${e}@revenant`,`DTSTAMP:${e}`,`DTSTART;VALUE=DATE:${r}`,`SUMMARY:Check: ${t} cancelled?`,"BEGIN:VALARM","TRIGGER:-P1D","ACTION:DISPLAY",`DESCRIPTION:Verify ${t} cancellation`,"END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function le(){customElements.get("rv-dropzone")||customElements.define("rv-dropzone",Q),customElements.get("rv-crypt")||customElements.define("rv-crypt",ee),customElements.get("rv-grave")||customElements.define("rv-grave",z),customElements.get("rv-rising")||customElements.define("rv-rising",V),customElements.get("rv-haunted-week")||customElements.define("rv-haunted-week",re),customElements.get("rv-load-chart")||customElements.define("rv-load-chart",se),customElements.get("rv-lay-to-rest")||customElements.define("rv-lay-to-rest",B)}function ce(t){return!t||typeof t!="string"?"":t.trim().toUpperCase().replace(/\s+/g," ")}function be(t){if(t.amounts.length<2)return[];let n=[];for(let e=0;e<t.amounts.length-1;e++){let r=new Date(w(t.dates[e],Math.round(t.amounts[e]))).getTime(),a=new Date(t.dates[e+1]).getTime(),s=Math.round((a-r)/(1e3*60*60*24));s>1?n.push({rule:"late-refill",message:`Late: ${s}d after run-out`}):s<-7?n.push({rule:"early-stockpile",message:`Early: ${Math.abs(s)}d before run-out`}):n.push({rule:"on-time",message:"On-time"})}return n}le();var k={series:[],occurrences:[]},m=()=>document.querySelector("main");function y(t){return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}var de=t=>Math.round((new Date(t+"T00:00:00Z").getTime()-Date.now())/864e5),Ae=t=>new Intl.DateTimeFormat("en-US",{year:"numeric",month:"short",day:"numeric"}).format(new Date(t+"T00:00:00"));function Ie(){let t=e=>String(e).padStart(2,"0"),n=e=>{let r=new Date;return r.setDate(r.getDate()+e),`${t(r.getMonth()+1)}/${t(r.getDate())}/${r.getFullYear()}`};return`Date,Medication,Days Supply
${n(-55)},Metformin,30
${n(-25)},Metformin,30
${n(-80)},Lisinopril,90
${n(-85)},Vitamin D,180
${n(5)},Vitamin D,180`}function j(){m().innerHTML=`
    <h1>Wraith Refills</h1>
    <p class="lead">Track recurring medications and see when each refill is due.</p>
    <p class="disclaimer"><strong>Not medical advice.</strong> Sample data is fictional.</p>
    <rv-dropzone id="dz">Drop pharmacy CSV or click to browse</rv-dropzone>
    <button id="s" class="btn">Try the sample</button>`,m().querySelector("#dz")?.addEventListener("rv-file",t=>he(t.detail.text)),m().querySelector("#s")?.addEventListener("click",()=>he(Ie()))}function he(t){try{let n=_(t);if(!n.length)throw new Error("No data");let e=Object.keys(n[0]),r=e.map(c=>`<option value="${y(c)}">${y(c)}</option>`).join(""),a=c=>e.find(l=>c.test(l.toLowerCase()))??e[0];m().innerHTML=`<h2>Map columns</h2><form id="f" class="map-form">
      <label>Date<select id="d">${r}</select></label>
      <label>Medication<select id="m">${r}</select></label>
      <label>Days Supply<select id="y">${r}</select></label>
      <button class="btn">Analyze</button></form>`;let s=m().querySelector("#d"),o=m().querySelector("#m"),i=m().querySelector("#y");s.value=a(/date/),o.value=a(/med|name/),i.value=a(/supply|days/),m().querySelector("#f")?.addEventListener("submit",c=>{c.preventDefault();let l=[];for(let d of n){let p=K(d[s.value]?.trim()||"");if(!p)continue;let f=parseFloat(d[i.value]?.trim()||"");if(!(f>0))continue;let v=ce(d[o.value]?.trim()||"");l.push({label:d[o.value],key:v,date:p,amount:f,unit:"days",source:d[o.value]})}if(!l.length){m().innerHTML='<p>No data</p><button id="b" class="btn">\u2190</button>',m().getElementById("b")?.addEventListener("click",j);return}k.occurrences=l,k.series=X(G(l),ce).series,ye()})}catch{m().innerHTML='<p>Could not parse file.</p><button id="b" class="btn">\u2190</button>',m().getElementById("b")?.addEventListener("click",j)}}function ye(){let t=k.series.sort((n,e)=>e.annualToll-n.annualToll).map(n=>{let e=be(n,k.series).map(i=>`<span class="chip">${y(i.message)}</span>`).join(""),r=w(n.dates[n.dates.length-1],Math.round(n.amounts[n.amounts.length-1])),a=de(r),s=a<0?"chip chip-late":a<=7?"chip chip-warn":"chip chip-ok",o=a<0?`${Math.abs(a)}d overdue`:a===0?"today":`in ${a}d`;return`<div class="grave-item"><rv-grave id="${y(n.key)}" name="${y(n.label)}"
        cadence="${y(n.cadence)}" next="${y(r)}" toll="${de>=0?de:0}"
        toll-unit="days left" stability="${n.stability.toFixed(2)}" explain="${y(n.explain)}">
        </rv-grave>
        <div class="card-chips">
          <span class="${s}">${y(o)}</span>${e}
        </div></div>`}).join("");m().innerHTML=`<h1>Wraith Refills</h1>
    <p class="stats">${k.series.length} medication${k.series.length!==1?"s":""} tracked</p>
    <button id="b" class="btn btn-ghost">\u2190 New</button>
    <rv-crypt>${t}</rv-crypt>`,m().getElementById("b")?.addEventListener("click",()=>{k.series=[],k.occurrences=[],j()}),m().addEventListener("rv-lay-to-rest",n=>{let e=k.series.find(r=>r.key===n.detail.key);if(e){let r=w(e.dates[e.dates.length-1],Math.round(e.amounts[e.amounts.length-1])),a=w(r,-5);m().innerHTML=`<button id="b" class="btn btn-ghost">\u2190</button>
        <rv-lay-to-rest name="${y(e.label)}" next-date="${y(r)}"
          typical-amount="${e.typicalAmount.toFixed(0)}"
          series-key="${y(e.key)}"></rv-lay-to-rest>
        <p class="reminder-note">Reminder: ${y(Ae(a))} (5 days before run-out)</p>
        <button id="dl" class="btn">Download reminder .ics</button>`,m().getElementById("b")?.addEventListener("click",ye),m().getElementById("dl")?.addEventListener("click",()=>{let s=Z({summary:`Refill ${e.label}`,date:a,alarmOffset:0}),o=document.createElement("a");o.href=URL.createObjectURL(new Blob([s],{type:"text/calendar"})),o.download=`${e.key}-reminder.ics`,o.click()})}})}j();
