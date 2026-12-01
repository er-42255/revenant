var G=(t,r,e)=>{if(!r.has(t))throw TypeError("Cannot "+e)};var b=(t,r,e)=>(G(t,r,"read from private field"),e?e.call(t):r.get(t)),x=(t,r,e)=>{if(r.has(t))throw TypeError("Cannot add the same private member more than once");r instanceof WeakSet?r.add(t):r.set(t,e)},O=(t,r,e,n)=>(G(t,r,"write to private field"),n?n.call(t,e):r.set(t,e),e);var h=(t,r,e)=>(G(t,r,"access private method"),e);var he=[31,28,31,30,31,30,31,31,30,31,30,31];function D(t){return t%4===0&&t%100!==0||t%400===0}function Y(t,r){return r===1&&D(t)?29:he[r]}function F(t){let[r,e,n]=t.split("-").map(Number),a=0;if(r>=1970)for(let s=1970;s<r;s++)a+=D(s)?366:365;else for(let s=r;s<1970;s++)a-=D(s)?366:365;for(let s=0;s<e-1;s++)a+=Y(r,s);return a+=n,a}function de(t){let r=1970,e=t;if(e>=0)for(;e>0;){let s=D(r)?366:365;if(e>=s)e-=s,r++;else break}else for(;e<0;){r--;let s=D(r)?366:365;e+=s}let n=0;for(;n<12&&e>Y(r,n);)e-=Y(r,n),n++;let a=e;return`${r}-${String(n+1).padStart(2,"0")}-${String(a).padStart(2,"0")}`}function w(t,r){return de(F(t)+r)}function H(t,r){let[e,n,a]=t.split("-").map(Number),s=n+r,o=e;for(;s>12;)s-=12,o++;for(;s<1;)s+=12,o--;let i=Y(o,s-1),c=Math.min(a,i);return`${o}-${String(s).padStart(2,"0")}-${String(c).padStart(2,"0")}`}function z(t,r){return F(r)-F(t)}function W(t,r){let e={};for(let n of t)r?.has(n.key)||(e[n.key]||(e[n.key]=[]),e[n.key].push(n));return e}var ye=[{name:"weekly",periodDays:7,tolerance:1},{name:"biweekly",periodDays:14,tolerance:1},{name:"fourweekly",periodDays:28,tolerance:2},{name:"monthly",periodDays:30,tolerance:3,monthStep:1},{name:"quarterly",periodDays:91,tolerance:4,monthStep:3},{name:"yearly",periodDays:365,tolerance:5,monthStep:12}];function ve(t,r){if(t.length<2)return 0;if(r.monthStep){let e=1;for(let n=1;n<t.length;n++){let a=H(t[0],r.monthStep*n);Math.abs(z(a,t[n]))<=r.tolerance&&e++}return e/t.length}else{let e=[];for(let a=1;a<t.length;a++)e.push(z(t[a-1],t[a]));let n=0;for(let a of e)Math.abs(a-r.periodDays)<=r.tolerance&&n++;return n/e.length}}function xe(t,r){if(t.length===0)return"";let e=t[t.length-1];return r.monthStep?H(t[0],r.monthStep*t.length):w(e,r.periodDays)}function we(t){if(t.length===0)return 0;if(t.every(a=>a===t[0]))return 1;let r=t.reduce((a,s)=>a+s,0)/t.length,e=t.reduce((a,s)=>a+(s-r)**2,0)/t.length,n=Math.sqrt(e);return n===0?1:r===0?0:Math.max(0,1-n/r)}function Ee(t){return[...t].sort()}function ue(t){if(t.length<2)return null;let r=Ee(t.map(l=>l.date)),e=t.sort((l,d)=>l.date.localeCompare(d.date)).map(l=>l.amount),n=null;for(let l of ye){let d=ve(r,l);d>=.75&&(!n||d>n.regularity)&&(n={cfg:l,regularity:d})}if(!n)return null;let a=n.cfg,s=Math.min(...e),o=Math.max(...e),i=(s+o)/2,c=a.name==="weekly"?52:a.name==="biweekly"?26:a.name==="fourweekly"?13:a.name==="monthly"?12:a.name==="quarterly"?4:1;return{key:t[0].key,label:t[0].label,cadence:a.name,dates:r,amounts:e,regularity:n.regularity,nextDate:xe(r,a),typicalAmount:i,firstAmount:e[0],lastAmount:e[e.length-1],periodsPerYear:c,annualToll:i*c,stability:we(e),explain:`rose ${r.length} times, every ${a.name} (\xB1${a.tolerance} days), ${Math.round(n.regularity*100)}% regular`}}function X(t,r){let e=[],n=[],a=[];for(let[s,o]of Object.entries(t)){if(o.length<2){a.push(s);continue}let i=ue(o);i?e.push(i):n.push(s)}return{series:e,skipped:n,singles:a}}function _(t,r){let e=r?.delimiter||",",n=ke(t,e);if(n.length===0)return[];let a=r?.headers||n[0];return(r?.headers?n:n.slice(1)).map(o=>{let i={};for(let c=0;c<a.length;c++)i[a[c]]=o[c]||"";return i})}function ke(t,r){let e=[],n=[],a="",s=!1,o=0;for(;o<t.length;){let i=t[o];if(i==='"')if(s&&t[o+1]==='"'){a+='"',o+=2;continue}else{s=!s,o++;continue}if(i===r&&!s){n.push(a),a="",o++;continue}if((i===`
`||i==="\r")&&!s){(a||n.length>0)&&(n.push(a),n.some(c=>c)&&e.push(n),n=[],a=""),i==="\r"&&t[o+1]===`
`?o+=2:o++;continue}a+=i,o++}return(a||n.length>0)&&(n.push(a),n.some(i=>i)&&e.push(n)),e}function K(t,r){if(!t)return null;if(t=t.trim(),/^\d{4}-\d{2}-\d{2}$/.test(t)){let[a,s,o]=t.split("-").map(Number);return k(a,s,o)?t:null}let e=[];if(t.includes("-")?e=t.split("-"):t.includes("/")?e=t.split("/"):t.includes(".")&&(e=t.split(".")),e.length!==3)return null;let n=e.map(Number).filter(a=>!isNaN(a));if(n.length!==3)return null;if(e[0].length===4){let a=n[0],s=n[1],o=n[2];if(s>=1&&s<=12&&k(a,s,o))return $(a,s,o);if(o>=1&&o<=12&&k(a,o,s))return $(a,o,s)}else if(e[2].length===4){let a=n[2],s=n[0],o=n[1];if(r==="mdy"){if(s>=1&&s<=12&&k(a,s,o))return $(a,s,o)}else if(r==="dmy"){if(o>=1&&o<=12&&k(a,o,s))return $(a,o,s)}else{if(s>12&&o>=1&&o<=12&&k(a,o,s))return $(a,o,s);if(o>12&&s>=1&&s<=12&&k(a,s,o))return $(a,s,o);if(s>=1&&s<=12&&k(a,s,o))return $(a,s,o)}}return null}function k(t,r,e){if(r<1||r>12||e<1)return!1;let n=[31,28,31,30,31,30,31,31,30,31,30,31],a=t%4===0&&t%100!==0||t%400===0,s=r===2&&a?29:n[r-1];return e<=s}function $(t,r,e){return`${t}-${String(r).padStart(2,"0")}-${String(e).padStart(2,"0")}`}function Z(t){return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//Reminder//EN","BEGIN:VEVENT",`SUMMARY:${t.summary}`,`DTSTART:${me(t.date)}`,`DTEND:${me($e(t.date))}`,"BEGIN:VALARM","ACTION:DISPLAY",`TRIGGER:-PT${t.alarmOffset||0}M`,"DESCRIPTION:Reminder","END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function me(t){if(!t)return"";let[r,e,n]=t.split("-");return`${r}${e}${n}`}function $e(t){let[r,e,n]=t.split("-").map(Number),a=new Date(r,e-1,n+1);return`${a.getFullYear()}-${String(a.getMonth()+1).padStart(2,"0")}-${String(a.getDate()).padStart(2,"0")}`}var pe=`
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
`;function Se(t){if(typeof CSSStyleSheet<"u"&&"replaceSync"in CSSStyleSheet.prototype){let r=new CSSStyleSheet;return r.replaceSync(pe+t),r}return null}function De(t){let r=document.createElement("style");return r.textContent=pe+t,r}function S(t,r){let e=Se(r);e?t.adoptedStyleSheets=[e]:t.prepend(De(r))}var g,C,J,Q=class extends HTMLElement{constructor(){super();x(this,C);x(this,g,void 0);this.attachShadow({mode:"open"})}connectedCallback(){let e=this.shadowRoot;S(e,`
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
    `,O(this,g,document.createElement("input")),b(this,g).type="file",b(this,g).accept=".csv,.ics,text/csv,text/calendar",b(this,g).setAttribute("aria-hidden","true"),b(this,g).tabIndex=-1,Object.assign(b(this,g).style,{position:"absolute",opacity:"0",pointerEvents:"none"}),this.append(b(this,g)),this.setAttribute("role","button"),this.setAttribute("tabindex","0"),this.addEventListener("dragover",n=>{n.preventDefault(),this.toggleAttribute("drag",!0)}),this.addEventListener("dragleave",()=>this.toggleAttribute("drag",!1)),this.addEventListener("drop",n=>{n.preventDefault(),this.toggleAttribute("drag",!1),h(this,C,J).call(this,n.dataTransfer?.files)}),this.addEventListener("click",()=>b(this,g).click()),this.addEventListener("keydown",n=>{(n.key==="Enter"||n.key===" ")&&(n.preventDefault(),b(this,g).click())}),b(this,g).addEventListener("change",()=>h(this,C,J).call(this,b(this,g).files??void 0))}};g=new WeakMap,C=new WeakSet,J=function(e){if(e)for(let n of e){let a=new FileReader;a.onload=()=>{this.dispatchEvent(new CustomEvent("rv-file",{bubbles:!0,composed:!0,detail:{name:n.name,text:a.result}}))},a.readAsText(n)}};var ee=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"})}connectedCallback(){S(this.shadowRoot,`
      :host { display: block; }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 1.25rem;
      }
    `),this.shadowRoot.innerHTML+='<div class="grid" role="list"><slot></slot></div>'}},A,te,V=class extends HTMLElement{constructor(){super();x(this,A);this.attachShadow({mode:"open"})}set data(e){this.setAttribute("name",e.label),this.setAttribute("cadence",e.cadence),this.setAttribute("toll",String(e.amount))}connectedCallback(){h(this,A,te).call(this)}attributeChangedCallback(){this.isConnected&&h(this,A,te).call(this)}};A=new WeakSet,te=function(){let e=this.shadowRoot,n=this.getAttribute("name")??"Unknown",a=this.getAttribute("cadence")??"?",s=this.getAttribute("next")??"",o=parseFloat(this.getAttribute("toll")??"0"),i=this.getAttribute("toll-unit")??"$",c=parseFloat(this.getAttribute("stability")??"1"),l=this.getAttribute("explain")??"",d=this.id||n,p=c>=.8,f=p?"stable":"irregular",v=p?"var(--rv-accent)":"var(--rv-amber)",P=i==="$"?`$${o.toFixed(2)}/yr`:`${o} ${i}`,q=s?new Intl.DateTimeFormat("en-US",{year:"numeric",month:"short",day:"numeric"}).format(new Date(s.slice(0,10)+"T00:00:00")):"unknown";S(e,`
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
      <article role="listitem" aria-label="${u(n)} \u2014 ${a}">
        <div class="stone">
          <h3 class="name">${u(n)}</h3>
          <p class="cadence">${u(a)}</p>
        </div>
        <div class="body">
          <dl>
            <div class="row">
              <dt>Next rising</dt>
              <dd>${u(q)}</dd>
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
    `,e.querySelector(".btn-lay")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-lay-to-rest",{bubbles:!0,composed:!0,detail:{key:d}}))}),e.querySelector(".btn-keep")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:d}}))})},V.observedAttributes=["name","cadence","next","toll","toll-unit","stability","explain"];var M,ne,U=class extends HTMLElement{constructor(){super();x(this,M);this.attachShadow({mode:"open"})}connectedCallback(){h(this,M,ne).call(this)}attributeChangedCallback(){this.isConnected&&h(this,M,ne).call(this)}};M=new WeakSet,ne=function(){let e=this.shadowRoot,n=this.getAttribute("label")??"",a=this.getAttribute("date")??"",s="";if(a){let o=new Date(a.slice(0,10)+"T00:00:00").getTime()-Date.now(),i=Math.ceil(o/864e5);s=i>0?`in ${i} day${i===1?"":"s"}`:i===0?"today":"past due"}S(e,`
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
      <span class="label">${u(n)}<slot></slot></span>
      ${s?`<span class="count" aria-label="next occurrence">${u(s)}</span>`:""}
    `},U.observedAttributes=["date","label"];var T,L,ae,re=class extends HTMLElement{constructor(){super();x(this,L);x(this,T,[]);this.attachShadow({mode:"open"})}set weekData(e){O(this,T,e),this.isConnected&&h(this,L,ae).call(this)}connectedCallback(){h(this,L,ae).call(this)}};T=new WeakMap,L=new WeakSet,ae=function(){let e=this.shadowRoot,n=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],a=new Map;for(let l of b(this,T))a.set(`${l.day}-${l.hour}`,{label:l.label,count:l.count});S(e,`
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
    `);let s='<tr><th scope="col" class="hour-label"></th>';for(let l of n)s+=`<th scope="col">${l}</th>`;s+="</tr>";let o="";for(let l=0;l<24;l++){let d=`${String(l).padStart(2,"0")}:00`;o+=`<tr><th scope="row" class="hour-label">${d}</th>`;for(let p=0;p<7;p++){let f=a.get(`${p}-${l}`),v=f?Math.min(f.count,4):0,P=v>=2?'data-rattle="1"':"",q=f?`title="${u(f.label)}"`:"";o+=`<td class="cell" data-count="${v}" ${P} ${q} ${f?'tabindex="0"':'tabindex="-1"'} role="gridcell" aria-label="${u(f?.label??"")}"></td>`}o+="</tr>"}let i=[...a.entries()].sort(([l],[d])=>l.localeCompare(d)),c="";i.length>0&&(c=`
        <table class="text-table" aria-label="Meeting schedule text table">
          <caption>Schedule</caption>
          <thead><tr><th>Day</th><th>Hour</th><th>Meeting</th><th>Count</th></tr></thead>
          <tbody>${i.map(([d,p])=>{let[f,v]=d.split("-").map(Number);return`<tr><td>${n[f]}</td><td>${String(v).padStart(2,"0")}:00</td><td>${u(p.label)}</td><td>${p.count}</td></tr>`}).join("")}</tbody>
        </table>`),e.innerHTML=`
      <table role="grid" aria-label="Weekly meeting heatmap">
        <thead>${s}</thead>
        <tbody>${o}</tbody>
      </table>
      ${c}
    `};var R,I,oe,se=class extends HTMLElement{constructor(){super();x(this,I);x(this,R,[]);this.attachShadow({mode:"open"})}set chartData(e){O(this,R,e),this.isConnected&&h(this,I,oe).call(this)}connectedCallback(){h(this,I,oe).call(this)}};R=new WeakMap,I=new WeakSet,oe=function(){let e=this.shadowRoot,n=b(this,R).slice(0,8),a=Math.max(...n.map(i=>i.value),1);S(e,`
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
    `);let s=n.map(i=>{let c=i.value/a*100;return`
        <div class="bar-wrap">
          <div class="bar" role="img" aria-label="${u(i.label)}: ${i.value}"
               style="height:${c}%"></div>
          <span class="week-label">${u(i.week)}</span>
        </div>`}).join(""),o=n.map(i=>`<tr><td>${u(i.week)}</td><td>${u(i.label)}</td><td>${i.value}</td></tr>`).join("");e.innerHTML=`
      <div class="chart" role="img" aria-label="8-week load chart">${s}</div>
      <table class="text-table" aria-label="Load chart data">
        <caption>Weekly load</caption>
        <thead><tr><th>Week</th><th>Label</th><th>Value</th></tr></thead>
        <tbody>${o}</tbody>
      </table>
    `};var N,ie,B=class extends HTMLElement{constructor(){super();x(this,N);this.attachShadow({mode:"open"})}connectedCallback(){h(this,N,ie).call(this)}attributeChangedCallback(){this.isConnected&&h(this,N,ie).call(this)}};N=new WeakSet,ie=function(){let e=this.shadowRoot,n=this.getAttribute("name")??"this subscription",a=this.getAttribute("next-date")??"",s=this.getAttribute("typical-amount")??"",o=this.getAttribute("series-key")??n,i=a?new Intl.DateTimeFormat("en-US",{year:"numeric",month:"long",day:"numeric"}).format(new Date(a.slice(0,10)+"T00:00:00")):"unknown";S(e,`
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
      <h3>Lay to rest: ${u(n)}</h3>
      <p class="sub">Next charge: ${u(i)}${s?` \xB7 $${u(s)}`:""}</p>
      <fieldset>
        <legend>Cancellation checklist</legend>
        <ol>
          <li><label><input type="checkbox">Find your account in the app or website</label></li>
          <li><label><input type="checkbox">Navigate to subscriptions or billing</label></li>
          <li><label><input type="checkbox">Select <em>${u(n)}</em> and request cancellation</label></li>
          <li><label><input type="checkbox">Save the confirmation email or screenshot</label></li>
          <li><label><input type="checkbox">Check next statement to confirm no charge</label></li>
        </ol>
      </fieldset>
      <div class="actions">
        <button class="btn-ics" id="ics-btn">Download reminder .ics</button>
        <button class="btn-confirm" id="confirm-btn">Mark laid to rest</button>
        <button class="btn-keep" id="keep-btn">Still alive \u2014 keep it</button>
      </div>
    `,e.getElementById("confirm-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-confirmed-lay",{bubbles:!0,composed:!0,detail:{key:o}}))}),e.getElementById("keep-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:o}}))}),e.getElementById("ics-btn")?.addEventListener("click",()=>{let c=Ce(n,a||new Date().toISOString().slice(0,10));this.dispatchEvent(new CustomEvent("rv-ics-download",{bubbles:!0,composed:!0,detail:{key:o,icsText:c}}));let l=new Blob([c],{type:"text/calendar"}),d=URL.createObjectURL(l),p=document.createElement("a");p.href=d,p.download=`${o.replace(/\s+/g,"-")}-reminder.ics`,p.click(),URL.revokeObjectURL(d)})},B.observedAttributes=["name","next-date","typical-amount","series-key"];function u(t){return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Ce(t,r){let e=new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z",n=r.replace(/-/g,"");return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//EN","BEGIN:VEVENT",`UID:revenant-${e}@revenant`,`DTSTAMP:${e}`,`DTSTART;VALUE=DATE:${n}`,`SUMMARY:Check: ${t} cancelled?`,"BEGIN:VALARM","TRIGGER:-P1D","ACTION:DISPLAY",`DESCRIPTION:Verify ${t} cancellation`,"END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function le(){customElements.get("rv-dropzone")||customElements.define("rv-dropzone",Q),customElements.get("rv-crypt")||customElements.define("rv-crypt",ee),customElements.get("rv-grave")||customElements.define("rv-grave",V),customElements.get("rv-rising")||customElements.define("rv-rising",U),customElements.get("rv-haunted-week")||customElements.define("rv-haunted-week",re),customElements.get("rv-load-chart")||customElements.define("rv-load-chart",se),customElements.get("rv-lay-to-rest")||customElements.define("rv-lay-to-rest",B)}function ce(t){return!t||typeof t!="string"?"":t.trim().toUpperCase().replace(/\s+/g," ")}function ge(t){if(t.amounts.length<2)return[];let r=[];for(let e=0;e<t.amounts.length-1;e++){let n=new Date(w(t.dates[e],Math.round(t.amounts[e]))).getTime(),a=new Date(t.dates[e+1]).getTime(),s=Math.round((a-n)/(1e3*60*60*24));s>1?r.push({rule:"late-refill",message:`Late: ${s}d after run-out`}):s<-7?r.push({rule:"early-stockpile",message:`Early: ${Math.abs(s)}d before run-out`}):r.push({rule:"on-time",message:"On-time"})}return r}le();var E={series:[],occurrences:[]},m=()=>document.querySelector("main");function y(t){return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Ae(t,r,e){let n=document.createElement("a");n.href=URL.createObjectURL(new Blob([t],{type:e})),n.download=r,n.click()}function j(){m().innerHTML=`<h1>Wraith Refills</h1><p>Pharmacy CSV (date, med, days)</p>
    <p style="font-size:0.8em"><strong>Not medical advice.</strong> Fictional.</p>
    <rv-dropzone id="dz">Drop or click</rv-dropzone><button id="s">Sample</button>`,m().querySelector("#dz")?.addEventListener("rv-file",t=>fe(t.detail.text)),m().querySelector("#s")?.addEventListener("click",()=>fe(`Date,Medication,Days Supply
01/15/2026,Aspirin,30
02/14/2026,Aspirin,32
01/10/2026,Lisinopril,90
04/10/2026,Lisinopril,88
01/20/2026,Metformin,60
03/20/2026,Metformin,60
02/01/2026,Vitamin D,180
08/30/2026,Vitamin D,175
`))}function fe(t){try{let r=_(t);if(!r.length)throw new Error("No data");let e=Object.keys(r[0]),n=e.map(c=>`<option value="${y(c)}">${y(c)}</option>`).join(""),a=c=>e.find(l=>c.test(l.toLowerCase()))??e[0];m().innerHTML=`<h2>Map</h2><form id="f">
      <label>Date<select id="d">${n}</select></label>
      <label>Med<select id="m">${n}</select></label>
      <label>Days<select id="y">${n}</select></label>
      <button>Analyze</button></form>`;let s=m().querySelector("#d"),o=m().querySelector("#m"),i=m().querySelector("#y");s.value=a(/date/),o.value=a(/med|name/),i.value=a(/supply|days/),m().querySelector("#f")?.addEventListener("submit",c=>{c.preventDefault();let l=[];for(let d of r){let p=K(d[s.value]?.trim()||"");if(!p)continue;let f=parseFloat(d[i.value]?.trim()||"");if(!(f>0))continue;let v=ce(d[o.value]?.trim()||"");l.push({label:d[o.value],key:v,date:p,amount:f,unit:"days",source:d[o.value]})}if(!l.length){m().innerHTML='<p>No data</p><button id="b">\u2190</button>',m().getElementById("b")?.addEventListener("click",j);return}E.occurrences=l,E.series=X(W(l),ce).series,be()})}catch{m().innerHTML='<p>Error</p><button id="b">\u2190</button>',m().getElementById("b")?.addEventListener("click",j)}}function be(){let t=E.series.sort((e,n)=>n.annualToll-e.annualToll).map(e=>{let n=ge(e,E.series).map(s=>`<span class="chip">${y(s.message)}</span>`).join(""),a=w(e.dates[e.dates.length-1],Math.round(e.amounts[e.amounts.length-1]));return`<rv-grave id="${y(e.key)}" name="${y(e.label)}" cadence="${y(e.cadence)}"
        next="${y(a)}" toll="${e.annualToll.toFixed(1)}" toll-unit="d/yr"
        stability="${e.stability.toFixed(2)}" explain="${y(e.explain)}"></rv-grave>
        ${n?`<div class="findings">${n}</div>`:""}`}).join(""),r=E.series.reduce((e,n)=>e+n.annualToll,0);m().innerHTML=`<h1>Wraith Refills</h1>
    <div>${E.series.length} meds \xB7 ${r.toFixed(0)} d/yr</div>
    <button id="b">\u2190 New</button><rv-crypt>${t}</rv-crypt>`,m().getElementById("b")?.addEventListener("click",()=>{E.series=[],E.occurrences=[],j()}),m().addEventListener("rv-lay-to-rest",e=>{let n=E.series.find(a=>a.key===e.detail.key);if(n){let a=n.dates[n.dates.length-1],s=n.amounts[n.amounts.length-1],o=w(a,Math.round(s)),i=w(o,-5);m().innerHTML=`<button id="b">\u2190</button>
        <rv-lay-to-rest name="${y(n.label)}" next-date="${y(o)}"
          typical-amount="${n.typicalAmount.toFixed(0)}"
          series-key="${y(n.key)}"></rv-lay-to-rest>
        <p>Reminder: ${y(i)} (5 days)</p><button id="dl">Download</button>`,m().getElementById("b")?.addEventListener("click",be),m().getElementById("dl")?.addEventListener("click",()=>{Ae(Z({summary:`Refill ${n.label}`,date:i,alarmOffset:0}),`${n.key}-reminder.ics`,"text/calendar")})}})}j();
