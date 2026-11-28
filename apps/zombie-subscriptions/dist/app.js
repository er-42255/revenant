var q=(e,t,n)=>{if(!t.has(e))throw TypeError("Cannot "+n)};var h=(e,t,n)=>(q(e,t,"read from private field"),n?n.call(e):t.get(e)),v=(e,t,n)=>{if(t.has(e))throw TypeError("Cannot add the same private member more than once");t instanceof WeakSet?t.add(e):t.set(e,n)},B=(e,t,n,a)=>(q(e,t,"write to private field"),a?a.call(e,n):t.set(e,n),n);var y=(e,t,n)=>(q(e,t,"access private method"),n);var he=[31,28,31,30,31,30,31,31,30,31,30,31];function S(e){return e%4===0&&e%100!==0||e%400===0}function H(e,t){return t===1&&S(e)?29:he[t]}function Y(e){let[t,n,a]=e.split("-").map(Number),r=0;if(t>=1970)for(let i=1970;i<t;i++)r+=S(i)?366:365;else for(let i=t;i<1970;i++)r-=S(i)?366:365;for(let i=0;i<n-1;i++)r+=H(t,i);return r+=a,r}function ue(e){let t=1970,n=e;if(n>=0)for(;n>0;){let i=S(t)?366:365;if(n>=i)n-=i,t++;else break}else for(;n<0;){t--;let i=S(t)?366:365;n+=i}let a=0;for(;a<12&&n>H(t,a);)n-=H(t,a),a++;let r=n;return`${t}-${String(a+1).padStart(2,"0")}-${String(r).padStart(2,"0")}`}function D(e,t){return ue(Y(e)+t)}function z(e,t){let[n,a,r]=e.split("-").map(Number),i=a+t,o=n;for(;i>12;)i-=12,o++;for(;i<1;)i+=12,o--;let s=H(o,i-1),l=Math.min(r,s);return`${o}-${String(i).padStart(2,"0")}-${String(l).padStart(2,"0")}`}function U(e,t){return Y(t)-Y(e)}function X(e,t){let n={};for(let a of e)t?.has(a.key)||(n[a.key]||(n[a.key]=[]),n[a.key].push(a));return n}var ye=[{name:"weekly",periodDays:7,tolerance:1},{name:"biweekly",periodDays:14,tolerance:1},{name:"fourweekly",periodDays:28,tolerance:2},{name:"monthly",periodDays:30,tolerance:3,monthStep:1},{name:"quarterly",periodDays:91,tolerance:4,monthStep:3},{name:"yearly",periodDays:365,tolerance:5,monthStep:12}];function ve(e,t){if(e.length<2)return 0;if(t.monthStep){let n=1;for(let a=1;a<e.length;a++){let r=z(e[0],t.monthStep*a);Math.abs(U(r,e[a]))<=t.tolerance&&n++}return n/e.length}else{let n=[];for(let r=1;r<e.length;r++)n.push(U(e[r-1],e[r]));let a=0;for(let r of n)Math.abs(r-t.periodDays)<=t.tolerance&&a++;return a/n.length}}function xe(e,t){if(e.length===0)return"";let n=e[e.length-1];return t.monthStep?z(e[0],t.monthStep*e.length):D(n,t.periodDays)}function ke(e){if(e.length===0)return 0;if(e.every(r=>r===e[0]))return 1;let t=e.reduce((r,i)=>r+i,0)/e.length,n=e.reduce((r,i)=>r+(i-t)**2,0)/e.length,a=Math.sqrt(n);return a===0?1:t===0?0:Math.max(0,1-a/t)}function we(e){return[...e].sort()}function pe(e){if(e.length<2)return null;let t=we(e.map(c=>c.date)),n=e.sort((c,d)=>c.date.localeCompare(d.date)).map(c=>c.amount),a=null;for(let c of ye){let d=ve(t,c);d>=.75&&(!a||d>a.regularity)&&(a={cfg:c,regularity:d})}if(!a)return null;let r=a.cfg,i=Math.min(...n),o=Math.max(...n),s=(i+o)/2,l=r.name==="weekly"?52:r.name==="biweekly"?26:r.name==="fourweekly"?13:r.name==="monthly"?12:r.name==="quarterly"?4:1;return{key:e[0].key,label:e[0].label,cadence:r.name,dates:t,amounts:n,regularity:a.regularity,nextDate:xe(t,r),typicalAmount:s,firstAmount:n[0],lastAmount:n[n.length-1],periodsPerYear:l,annualToll:s*l,stability:ke(n),explain:`rose ${t.length} times, every ${r.name} (\xB1${r.tolerance} days), ${Math.round(a.regularity*100)}% regular`}}function K(e,t){let n=[],a=[],r=[];for(let[i,o]of Object.entries(e)){if(o.length<2){r.push(i);continue}let s=pe(o);s?n.push(s):a.push(i)}return{series:n,skipped:a,singles:r}}function Z(e,t){let n=e.length,a=t.length,r=Array(n+1).fill(null).map(()=>Array(a+1).fill(0));for(let i=0;i<=n;i++)r[i][0]=i;for(let i=0;i<=a;i++)r[0][i]=i;for(let i=1;i<=n;i++)for(let o=1;o<=a;o++)e[i-1]===t[o-1]?r[i][o]=r[i-1][o-1]:r[i][o]=1+Math.min(r[i-1][o],r[i][o-1],r[i-1][o-1]);return r[n][a]}function C(e){if(!e||typeof e!="string")return 0;let t=e.trim(),n=!1;t.startsWith("(")&&t.endsWith(")")?(n=!0,t=t.slice(1,-1)):t.startsWith("-")?(n=!0,t=t.slice(1)):t.startsWith("+")&&(t=t.slice(1)),t=t.replace(/[\s$€£¥₹₽₩₪₦₱₨₡₵₴₸₹₺₼₾฿₿₱฿¢¤]/g,"");let a=t.match(/[\d.,]/g);if(!a)return n?-0:0;let r=a.join(""),i=r.lastIndexOf(","),o=r.lastIndexOf("."),s=Math.max(i,o),l=r;if(s>-1){let d=r.length-s-1,u=s;if(d===2||d===3){let m=r[s],b=m===","?".":",";l=r.replace(new RegExp("\\"+b,"g"),""),l=l.replace(m,".")}else l=r.replace(/[,.]/g,"")}let c=parseFloat(l);return n?-c:c}function _(e,t){let n=t?.delimiter||",",a=Ee(e,n);if(a.length===0)return[];let r=t?.headers||a[0];return(t?.headers?a:a.slice(1)).map(o=>{let s={};for(let l=0;l<r.length;l++)s[r[l]]=o[l]||"";return s})}function Ee(e,t){let n=[],a=[],r="",i=!1,o=0;for(;o<e.length;){let s=e[o];if(s==='"')if(i&&e[o+1]==='"'){r+='"',o+=2;continue}else{i=!i,o++;continue}if(s===t&&!i){a.push(r),r="",o++;continue}if((s===`
`||s==="\r")&&!i){(r||a.length>0)&&(a.push(r),a.some(l=>l)&&n.push(a),a=[],r=""),s==="\r"&&e[o+1]===`
`?o+=2:o++;continue}r+=s,o++}return(r||a.length>0)&&(a.push(r),a.some(s=>s)&&n.push(a)),n}function A(e,t){if(!e)return null;if(e=e.trim(),/^\d{4}-\d{2}-\d{2}$/.test(e)){let[r,i,o]=e.split("-").map(Number);return w(r,i,o)?e:null}let n=[];if(e.includes("-")?n=e.split("-"):e.includes("/")?n=e.split("/"):e.includes(".")&&(n=e.split(".")),n.length!==3)return null;let a=n.map(Number).filter(r=>!isNaN(r));if(a.length!==3)return null;if(n[0].length===4){let r=a[0],i=a[1],o=a[2];if(i>=1&&i<=12&&w(r,i,o))return E(r,i,o);if(o>=1&&o<=12&&w(r,o,i))return E(r,o,i)}else if(n[2].length===4){let r=a[2],i=a[0],o=a[1];if(t==="mdy"){if(i>=1&&i<=12&&w(r,i,o))return E(r,i,o)}else if(t==="dmy"){if(o>=1&&o<=12&&w(r,o,i))return E(r,o,i)}else{if(i>12&&o>=1&&o<=12&&w(r,o,i))return E(r,o,i);if(o>12&&i>=1&&i<=12&&w(r,i,o))return E(r,i,o);if(i>=1&&i<=12&&w(r,i,o))return E(r,i,o)}}return null}function w(e,t,n){if(t<1||t>12||n<1)return!1;let a=[31,28,31,30,31,30,31,31,30,31,30,31],r=e%4===0&&e%100!==0||e%400===0,i=t===2&&r?29:a[t-1];return n<=i}function E(e,t,n){return`${e}-${String(t).padStart(2,"0")}-${String(n).padStart(2,"0")}`}function Q(e){return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//Reminder//EN","BEGIN:VEVENT",`SUMMARY:${e.summary}`,`DTSTART:${me(e.date)}`,`DTEND:${me($e(e.date))}`,"BEGIN:VALARM","ACTION:DISPLAY",`TRIGGER:-PT${e.alarmOffset||0}M`,"DESCRIPTION:Reminder","END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function me(e){if(!e)return"";let[t,n,a]=e.split("-");return`${t}${n}${a}`}function $e(e){let[t,n,a]=e.split("-").map(Number),r=new Date(t,n-1,a+1);return`${r.getFullYear()}-${String(r.getMonth()+1).padStart(2,"0")}-${String(r.getDate()).padStart(2,"0")}`}var fe=`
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
`;function Se(e){if(typeof CSSStyleSheet<"u"&&"replaceSync"in CSSStyleSheet.prototype){let t=new CSSStyleSheet;return t.replaceSync(fe+e),t}return null}function De(e){let t=document.createElement("style");return t.textContent=fe+e,t}function $(e,t){let n=Se(t);n?e.adoptedStyleSheets=[n]:e.prepend(De(t))}var g,T,ee,J=class extends HTMLElement{constructor(){super();v(this,T);v(this,g,void 0);this.attachShadow({mode:"open"})}connectedCallback(){let n=this.shadowRoot;$(n,`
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
    `,B(this,g,document.createElement("input")),h(this,g).type="file",h(this,g).accept=".csv,.ics,text/csv,text/calendar",h(this,g).setAttribute("aria-hidden","true"),h(this,g).tabIndex=-1,Object.assign(h(this,g).style,{position:"absolute",opacity:"0",pointerEvents:"none"}),this.append(h(this,g)),this.setAttribute("role","button"),this.setAttribute("tabindex","0"),this.addEventListener("dragover",a=>{a.preventDefault(),this.toggleAttribute("drag",!0)}),this.addEventListener("dragleave",()=>this.toggleAttribute("drag",!1)),this.addEventListener("drop",a=>{a.preventDefault(),this.toggleAttribute("drag",!1),y(this,T,ee).call(this,a.dataTransfer?.files)}),this.addEventListener("click",()=>h(this,g).click()),this.addEventListener("keydown",a=>{(a.key==="Enter"||a.key===" ")&&(a.preventDefault(),h(this,g).click())}),h(this,g).addEventListener("change",()=>y(this,T,ee).call(this,h(this,g).files??void 0))}};g=new WeakMap,T=new WeakSet,ee=function(n){if(n)for(let a of n){let r=new FileReader;r.onload=()=>{this.dispatchEvent(new CustomEvent("rv-file",{bubbles:!0,composed:!0,detail:{name:a.name,text:r.result}}))},r.readAsText(a)}};var te=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"})}connectedCallback(){$(this.shadowRoot,`
      :host { display: block; }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 1.25rem;
      }
    `),this.shadowRoot.innerHTML+='<div class="grid" role="list"><slot></slot></div>'}},R,ne,P=class extends HTMLElement{constructor(){super();v(this,R);this.attachShadow({mode:"open"})}set data(n){this.setAttribute("name",n.label),this.setAttribute("cadence",n.cadence),this.setAttribute("toll",String(n.amount))}connectedCallback(){y(this,R,ne).call(this)}attributeChangedCallback(){this.isConnected&&y(this,R,ne).call(this)}};R=new WeakSet,ne=function(){let n=this.shadowRoot,a=this.getAttribute("name")??"Unknown",r=this.getAttribute("cadence")??"?",i=this.getAttribute("next")??"",o=parseFloat(this.getAttribute("toll")??"0"),s=this.getAttribute("toll-unit")??"$",l=parseFloat(this.getAttribute("stability")??"1"),c=this.getAttribute("explain")??"",d=this.id||a,u=l>=.8,m=u?"stable":"irregular",b=u?"var(--rv-accent)":"var(--rv-amber)",x=s==="$"?`$${o.toFixed(2)}/yr`:`${o} ${s}`,k=i?new Intl.DateTimeFormat(void 0,{year:"numeric",month:"short",day:"numeric"}).format(new Date(i+"T00:00:00")):"unknown";$(n,`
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
    `),n.innerHTML=`
      <article role="listitem" aria-label="${f(a)} \u2014 ${r}">
        <div class="stone">
          <h3 class="name">${f(a)}</h3>
          <p class="cadence">${f(r)}</p>
        </div>
        <div class="body">
          <dl>
            <div class="row">
              <dt>Next rising</dt>
              <dd>${f(k)}</dd>
            </div>
            <div class="row">
              <dt>Annual toll</dt>
              <dd class="toll-value">${f(x)}</dd>
            </div>
            <div class="row">
              <dt>Stability</dt>
              <dd><span class="stability-badge">${f(m)}</span></dd>
            </div>
          </dl>
          ${c?`<p class="explain">${f(c)}</p>`:""}
        </div>
        <div class="actions">
          <button class="btn-lay" data-key="${f(d)}">Lay to rest</button>
          <button class="btn-keep" data-key="${f(d)}">Still alive \u2014 keep</button>
        </div>
      </article>
    `,n.querySelector(".btn-lay")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-lay-to-rest",{bubbles:!0,composed:!0,detail:{key:d}}))}),n.querySelector(".btn-keep")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:d}}))})},P.observedAttributes=["name","cadence","next","toll","toll-unit","stability","explain"];var I,re,V=class extends HTMLElement{constructor(){super();v(this,I);this.attachShadow({mode:"open"})}connectedCallback(){y(this,I,re).call(this)}attributeChangedCallback(){this.isConnected&&y(this,I,re).call(this)}};I=new WeakSet,re=function(){let n=this.shadowRoot,a=this.getAttribute("label")??"",r=this.getAttribute("date")??"",i="";if(r){let o=new Date(r+"T00:00:00").getTime()-Date.now(),s=Math.ceil(o/864e5);i=s>0?`in ${s} day${s===1?"":"s"}`:s===0?"today":"past due"}$(n,`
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
      <span class="label">${f(a)}<slot></slot></span>
      ${i?`<span class="count" aria-label="next occurrence">${f(i)}</span>`:""}
    `},V.observedAttributes=["date","label"];var L,M,ie,ae=class extends HTMLElement{constructor(){super();v(this,M);v(this,L,[]);this.attachShadow({mode:"open"})}set weekData(n){B(this,L,n),this.isConnected&&y(this,M,ie).call(this)}connectedCallback(){y(this,M,ie).call(this)}};L=new WeakMap,M=new WeakSet,ie=function(){let n=this.shadowRoot,a=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],r=new Map;for(let c of h(this,L))r.set(`${c.day}-${c.hour}`,{label:c.label,count:c.count});$(n,`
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
    `);let i='<tr><th scope="col" class="hour-label"></th>';for(let c of a)i+=`<th scope="col">${c}</th>`;i+="</tr>";let o="";for(let c=0;c<24;c++){let d=`${String(c).padStart(2,"0")}:00`;o+=`<tr><th scope="row" class="hour-label">${d}</th>`;for(let u=0;u<7;u++){let m=r.get(`${u}-${c}`),b=m?Math.min(m.count,4):0,x=b>=2?'data-rattle="1"':"",k=m?`title="${f(m.label)}"`:"";o+=`<td class="cell" data-count="${b}" ${x} ${k} ${m?'tabindex="0"':'tabindex="-1"'} role="gridcell" aria-label="${f(m?.label??"")}"></td>`}o+="</tr>"}let s=[...r.entries()].sort(([c],[d])=>c.localeCompare(d)),l="";s.length>0&&(l=`
        <table class="text-table" aria-label="Meeting schedule text table">
          <caption>Schedule</caption>
          <thead><tr><th>Day</th><th>Hour</th><th>Meeting</th><th>Count</th></tr></thead>
          <tbody>${s.map(([d,u])=>{let[m,b]=d.split("-").map(Number);return`<tr><td>${a[m]}</td><td>${String(b).padStart(2,"0")}:00</td><td>${f(u.label)}</td><td>${u.count}</td></tr>`}).join("")}</tbody>
        </table>`),n.innerHTML=`
      <table role="grid" aria-label="Weekly meeting heatmap">
        <thead>${i}</thead>
        <tbody>${o}</tbody>
      </table>
      ${l}
    `};var N,O,se,oe=class extends HTMLElement{constructor(){super();v(this,O);v(this,N,[]);this.attachShadow({mode:"open"})}set chartData(n){B(this,N,n),this.isConnected&&y(this,O,se).call(this)}connectedCallback(){y(this,O,se).call(this)}};N=new WeakMap,O=new WeakSet,se=function(){let n=this.shadowRoot,a=h(this,N).slice(0,8),r=Math.max(...a.map(s=>s.value),1);$(n,`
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
    `);let i=a.map(s=>{let l=s.value/r*100;return`
        <div class="bar-wrap">
          <div class="bar" role="img" aria-label="${f(s.label)}: ${s.value}"
               style="height:${l}%"></div>
          <span class="week-label">${f(s.week)}</span>
        </div>`}).join(""),o=a.map(s=>`<tr><td>${f(s.week)}</td><td>${f(s.label)}</td><td>${s.value}</td></tr>`).join("");n.innerHTML=`
      <div class="chart" role="img" aria-label="8-week load chart">${i}</div>
      <table class="text-table" aria-label="Load chart data">
        <caption>Weekly load</caption>
        <thead><tr><th>Week</th><th>Label</th><th>Value</th></tr></thead>
        <tbody>${o}</tbody>
      </table>
    `};var F,le,j=class extends HTMLElement{constructor(){super();v(this,F);this.attachShadow({mode:"open"})}connectedCallback(){y(this,F,le).call(this)}attributeChangedCallback(){this.isConnected&&y(this,F,le).call(this)}};F=new WeakSet,le=function(){let n=this.shadowRoot,a=this.getAttribute("name")??"this subscription",r=this.getAttribute("next-date")??"",i=this.getAttribute("typical-amount")??"",o=this.getAttribute("series-key")??a,s=r?new Intl.DateTimeFormat(void 0,{year:"numeric",month:"long",day:"numeric"}).format(new Date(r+"T00:00:00")):"unknown";$(n,`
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
      <h3>Lay to rest: ${f(a)}</h3>
      <p class="sub">Next charge: ${f(s)}${i?` \xB7 $${f(i)}`:""}</p>
      <fieldset>
        <legend>Cancellation checklist</legend>
        <ol>
          <li><label><input type="checkbox">Find your account in the app or website</label></li>
          <li><label><input type="checkbox">Navigate to subscriptions or billing</label></li>
          <li><label><input type="checkbox">Select <em>${f(a)}</em> and request cancellation</label></li>
          <li><label><input type="checkbox">Save the confirmation email or screenshot</label></li>
          <li><label><input type="checkbox">Check next statement to confirm no charge</label></li>
        </ol>
      </fieldset>
      <div class="actions">
        <button class="btn-ics" id="ics-btn">Download reminder .ics</button>
        <button class="btn-confirm" id="confirm-btn">Mark laid to rest</button>
        <button class="btn-keep" id="keep-btn">Still alive \u2014 keep it</button>
      </div>
    `,n.getElementById("confirm-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-confirmed-lay",{bubbles:!0,composed:!0,detail:{key:o}}))}),n.getElementById("keep-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:o}}))}),n.getElementById("ics-btn")?.addEventListener("click",()=>{let l=Ce(a,r||new Date().toISOString().slice(0,10));this.dispatchEvent(new CustomEvent("rv-ics-download",{bubbles:!0,composed:!0,detail:{key:o,icsText:l}}));let c=new Blob([l],{type:"text/calendar"}),d=URL.createObjectURL(c),u=document.createElement("a");u.href=d,u.download=`${o.replace(/\s+/g,"-")}-reminder.ics`,u.click(),URL.revokeObjectURL(d)})},j.observedAttributes=["name","next-date","typical-amount","series-key"];function f(e){return String(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Ce(e,t){let n=new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z",a=t.replace(/-/g,"");return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//EN","BEGIN:VEVENT",`UID:revenant-${n}@revenant`,`DTSTAMP:${n}`,`DTSTART;VALUE=DATE:${a}`,`SUMMARY:Check: ${e} cancelled?`,"BEGIN:VALARM","TRIGGER:-P1D","ACTION:DISPLAY",`DESCRIPTION:Verify ${e} cancellation`,"END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function ce(){customElements.get("rv-dropzone")||customElements.define("rv-dropzone",J),customElements.get("rv-crypt")||customElements.define("rv-crypt",te),customElements.get("rv-grave")||customElements.define("rv-grave",P),customElements.get("rv-rising")||customElements.define("rv-rising",V),customElements.get("rv-haunted-week")||customElements.define("rv-haunted-week",ae),customElements.get("rv-load-chart")||customElements.define("rv-load-chart",oe),customElements.get("rv-lay-to-rest")||customElements.define("rv-lay-to-rest",j)}function de(e){if(!e||typeof e!="string")return"";let t=e.trim();t=t.toUpperCase();let n=["APPLE.COM/BILL ","AMZN MKTP ","PAYPAL *","GOOGLE *","POS ","ACH ","DEBIT ","CARD ","SQ *"];for(let a of n)if(t.startsWith(a)){t=t.slice(a.length).trim();break}return t=t.replace(/\s*[A-F0-9]{4,}$/,""),t=t.replace(/\s*\d{4,}$/,""),t=t.replace(/\s+/g," "),t.trim()}function Ae(e){if(e.amounts.length<2)return null;let t=e.firstAmount,n=e.lastAmount;if(Math.abs(t-n)<.01)return null;let a=(n-t)/t*100;return a>=5?{rule:"price-creep",message:`This zombie got hungrier: +${a.toFixed(1)}%`}:null}function Te(e){if(e.amounts.length<2)return null;let t=e.firstAmount;if(t>1)return null;for(let n=1;n<e.amounts.length;n++)if(e.amounts[n]>=t*3)return{rule:"risen-from-trial",message:`Rose from a free trial on ${e.dates[n]}`};return null}function Re(e,t){for(let n of t){if(n.key===e.key||n.cadence!==e.cadence)continue;if(Z(e.key,n.key)<=2)return{rule:"duplicate-haunting",message:"Two graves, one zombie?"}}return null}function be(e,t){let n=[],a=Ae(e);a&&n.push(a);let r=Te(e);r&&n.push(r);let i=Re(e,t);return i&&n.push(i),n}var p={rows:[],occurrences:[],groups:{},series:[],kept:new Set,laid:new Set};ce();function Ie(){let e=`
    <div id="dropzone">
      <rv-dropzone>Drop bank statement CSV or click to upload</rv-dropzone>
      <button id="sample-btn">Try the sample</button>
    </div>
  `;document.body.innerHTML=e,document.querySelector("rv-dropzone")?.addEventListener("rv-file",t=>{ge(t.detail.name,t.detail.text)}),document.getElementById("sample-btn")?.addEventListener("click",()=>{Le()})}async function Le(){try{let t=await(await fetch("samples/sample-bank.csv")).text();ge("sample-bank.csv",t)}catch{alert("Could not load sample")}}function ge(e,t){try{let n=_(t);if(n.length===0){alert("No data found in file");return}Me(n)}catch(n){alert("Error parsing CSV: "+String(n))}}function Me(e){let t=Object.keys(e[0]),n=`
    <div id="mapping">
      <h2>Map your columns</h2>
      <p>Headers found: ${t.join(", ")}</p>
      <div>
        <label>Date column: 
          <select id="date-col">
            ${t.map(a=>`<option>${a}</option>`).join("")}
          </select>
        </label>
        <label>Description column:
          <select id="desc-col">
            ${t.map(a=>`<option>${a}</option>`).join("")}
          </select>
        </label>
        <label>Amount column:
          <select id="amt-col">
            ${t.map(a=>`<option>${a}</option>`).join("")}
          </select>
        </label>
        <label>Debit sign:
          <select id="sign">
            <option value="neg">Debits are negative</option>
            <option value="pos">Debits are positive</option>
          </select>
        </label>
      </div>
      <button id="confirm-map">Continue</button>
    </div>
  `;document.body.innerHTML=n,document.getElementById("confirm-map")?.addEventListener("click",()=>{let a=document.getElementById("date-col")?.value,r=document.getElementById("desc-col")?.value,i=document.getElementById("amt-col")?.value,o=document.getElementById("sign")?.value;Ne(e,a,r,i,o)})}function Ne(e,t,n,a,r){let i=0,o=0,s=0,l=[];for(let c of e){let d=c[t]?.trim(),u=c[n]?.trim(),m=c[a]?.trim();if(!d||!u||!m){s++;continue}let b=A(d);if(!b){s++;continue}let x=C(m);if(!(r==="neg"?x<0:x>0)){o++;continue}let W=de(u);if(!W){s++;continue}l.push({label:u,key:W,date:b,amount:Math.abs(x),unit:"money",source:u}),i++}p.occurrences=l,p.rows=e,G(i,o,s)}function G(e,t,n){p.groups=X(p.occurrences);let a=K(p.groups,de);p.series=a.series;let r=p.series.filter(l=>!p.laid.has(l.key)).sort((l,c)=>{let d=p.kept.has(l.key)?1:0,u=p.kept.has(c.key)?1:0;if(d!==u)return d-u;let m=l.stability>=.8?1:0,b=c.stability>=.8?1:0;return m!==b?b-m:c.annualToll-l.annualToll}),i={};for(let l of p.series)i[l.key]=be(l,p.series);let o=r.filter(l=>!p.kept.has(l.key)).reduce((l,c)=>l+c.annualToll,0),s=`
    <div id="header">
      <h2>Zombie Subscriptions</h2>
      <div id="stats">
        <strong>${r.length}</strong> graves rising | <strong>$${o.toFixed(2)}</strong>/year
        <br><small>Survey data: <a href="https://www.crresearch.com/blog/subscription-service-statistics-and-costs/" target="_blank">C+R Research: consumers underestimate by 155%</a></small>
      </div>
      <small>Rows: ${e} used | ${t} credits | ${n} unparseable</small>
    </div>
    <div id="crypt">
  `;for(let l of r){let c=p.kept.has(l.key),d=l.amounts.slice(-6).map(k=>`${k.toFixed(0)}`).join(" "),m=(i[l.key]||[]).map(k=>`<small>\u26A0 ${k.message}</small>`).join("<br>"),b=l.stability>=.8?"stable":"irregular",x=c?" style='opacity: 0.6;'":"";s+=`
      <div class="grave" data-key="${l.key}"${x}>
        <h3>${l.label}</h3>
        <div>Cadence: ${l.cadence} (${b})</div>
        <div>Amount: $${l.typicalAmount.toFixed(2)} (${d})</div>
        <div>Annual: <strong>$${l.annualToll.toFixed(2)}</strong></div>
        <div><small>${l.explain}</small></div>
        ${m?`<div>${m}</div>`:""}
        <div>
          <button class="lay-btn" data-key="${l.key}">Lay to rest</button>
          <button class="keep-btn" data-key="${l.key}">${c?"Un-keep":"Keep"}</button>
        </div>
      </div>
    `}if(s+="</div>",p.laid.size>0){let l=p.series.filter(d=>p.laid.has(d.key)),c=l.reduce((d,u)=>d+u.annualToll,0);s+=`
      <div class="laid-to-rest">
        <h3>\u26B0\uFE0F Laid to rest: $${c.toFixed(2)}/year freed</h3>
        <div>${l.map(d=>d.label).join(", ")}</div>
      </div>
    `}document.body.innerHTML=s,document.querySelectorAll(".lay-btn").forEach(l=>{l.addEventListener("click",c=>{let d=c.target.dataset.key;Oe(d)})}),document.querySelectorAll(".keep-btn").forEach(l=>{l.addEventListener("click",c=>{let d=c.target.dataset.key;p.kept.has(d)?p.kept.delete(d):p.kept.add(d),G(e,t,n)})})}function Oe(e){let t=p.series.find(r=>r.key===e);if(!t)return;let n=D(t.nextDate,-3),a=`
    <div id="lay-modal">
      <div class="modal-content">
        <h2>Lay to rest: ${t.label}</h2>
        <p>Next charge: ${t.nextDate} (~$${t.typicalAmount.toFixed(2)})</p>
        <h3>Cancellation Checklist</h3>
        <ul>
          <li><input type="checkbox"> Find your account in app store or online</li>
          <li><input type="checkbox"> Navigate to subscriptions</li>
          <li><input type="checkbox"> Select "${t.label}"</li>
          <li><input type="checkbox"> Request cancellation</li>
          <li><input type="checkbox"> Save confirmation email</li>
          <li><input type="checkbox"> Check next statement (${n})</li>
        </ul>
        <button id="download-ics">Download reminder (${n})</button>
        <button id="confirm-lay">Mark laid to rest</button>
        <button id="cancel-lay">Back</button>
      </div>
    </div>
  `;document.body.innerHTML=a,document.getElementById("download-ics")?.addEventListener("click",()=>{let r=Q({summary:`Verify ${t.label} cancelled`,date:n,alarmOffset:0}),i=new Blob([r],{type:"text/calendar"}),o=URL.createObjectURL(i),s=document.createElement("a");s.href=o,s.download=`${t.key.replace(/\s+/g,"-")}.ics`,s.click(),URL.revokeObjectURL(o)}),document.getElementById("confirm-lay")?.addEventListener("click",()=>{p.laid.add(e),p.kept.delete(e);let r=0,i=0,o=0;for(let s of p.rows)A(s.date)&&C(s.description)>0&&r++;G(r,i,o)}),document.getElementById("cancel-lay")?.addEventListener("click",()=>{let r=0,i=0,o=0;for(let s of p.rows)A(s.date)&&C(s.description)>0&&r++;G(r,i,o)})}Ie();
