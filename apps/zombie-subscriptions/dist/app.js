var j=(e,n,t)=>{if(!n.has(e))throw TypeError("Cannot "+t)};var v=(e,n,t)=>(j(e,n,"read from private field"),t?t.call(e):n.get(e)),C=(e,n,t)=>{if(n.has(e))throw TypeError("Cannot add the same private member more than once");n instanceof WeakSet?n.add(e):n.set(e,t)},U=(e,n,t,r)=>(j(e,n,"write to private field"),r?r.call(e,t):n.set(e,t),t);var R=(e,n,t)=>(j(e,n,"access private method"),t);var Te=[31,28,31,30,31,30,31,31,30,31,30,31];function I(e){return e%4===0&&e%100!==0||e%400===0}function B(e,n){return n===1&&I(e)?29:Te[n]}function P(e){let[n,t,r]=e.split("-").map(Number),s=0;if(n>=1970)for(let a=1970;a<n;a++)s+=I(a)?366:365;else for(let a=n;a<1970;a++)s-=I(a)?366:365;for(let a=0;a<t-1;a++)s+=B(n,a);return s+=r,s}function be(e){let n=1970,t=e;if(t>=0)for(;t>0;){let a=I(n)?366:365;if(t>=a)t-=a,n++;else break}else for(;t<0;){n--;let a=I(n)?366:365;t+=a}let r=0;for(;r<12&&t>B(n,r);)t-=B(n,r),r++;let s=t;return`${n}-${String(r+1).padStart(2,"0")}-${String(s).padStart(2,"0")}`}function M(e,n){return be(P(e)+n)}function K(e,n){let[t,r,s]=e.split("-").map(Number),a=r+n,i=t;for(;a>12;)a-=12,i++;for(;a<1;)a+=12,i--;let l=B(i,a-1),u=Math.min(s,l);return`${i}-${String(a).padStart(2,"0")}-${String(u).padStart(2,"0")}`}function F(e,n){return P(n)-P(e)}function q(e,n){let t={};for(let r of e)n?.has(r.key)||(t[r.key]||(t[r.key]=[]),t[r.key].push(r));return t}var Se=[{name:"weekly",periodDays:7,tolerance:1},{name:"biweekly",periodDays:14,tolerance:1},{name:"fourweekly",periodDays:28,tolerance:2},{name:"monthly",periodDays:30,tolerance:3,monthStep:1},{name:"quarterly",periodDays:91,tolerance:4,monthStep:3},{name:"yearly",periodDays:365,tolerance:5,monthStep:12}];function xe(e,n){if(e.length<2)return 0;if(n.monthStep){let t=1;for(let r=1;r<e.length;r++){let s=K(e[0],n.monthStep*r);Math.abs(F(s,e[r]))<=n.tolerance&&t++}return t/e.length}else{let t=[];for(let s=1;s<e.length;s++)t.push(F(e[s-1],e[s]));let r=0;for(let s of t)Math.abs(s-n.periodDays)<=n.tolerance&&r++;return r/t.length}}function ke(e,n){if(e.length===0)return"";let t=e[e.length-1];return n.monthStep?K(e[0],n.monthStep*e.length):M(t,n.periodDays)}function Ie(e){if(e.length===0)return 0;if(e.every(s=>s===e[0]))return 1;let n=e.reduce((s,a)=>s+a,0)/e.length,t=e.reduce((s,a)=>s+(a-n)**2,0)/e.length,r=Math.sqrt(t);return r===0?1:n===0?0:Math.max(0,1-r/n)}function Me(e){return[...e].sort()}function he(e){if(e.length<2)return null;let n=Me(e.map(c=>c.date)),t=e.sort((c,m)=>c.date.localeCompare(m.date)).map(c=>c.amount),r=null;for(let c of Se){let m=xe(n,c);m>=.75&&(!r||m>r.regularity)&&(r={cfg:c,regularity:m})}if(!r)return null;let s=r.cfg,a=Math.min(...t),i=Math.max(...t),l=(a+i)/2,u=s.name==="weekly"?52:s.name==="biweekly"?26:s.name==="fourweekly"?13:s.name==="monthly"?12:s.name==="quarterly"?4:1;return{key:e[0].key,label:e[0].label,cadence:s.name,dates:n,amounts:t,regularity:r.regularity,nextDate:ke(n,s),typicalAmount:l,firstAmount:t[0],lastAmount:t[t.length-1],periodsPerYear:u,annualToll:l*u,stability:Ie(t),explain:`rose ${n.length} times, every ${s.name} (\xB1${s.tolerance} days), ${Math.round(r.regularity*100)}% regular`}}function Z(e,n){let t=[],r=[],s=[];for(let[a,i]of Object.entries(e)){if(i.length<2){s.push(a);continue}let l=he(i);l?t.push(l):r.push(a)}return{series:t,skipped:r,singles:s}}function _(e,n){let t=e.length,r=n.length,s=Array(t+1).fill(null).map(()=>Array(r+1).fill(0));for(let a=0;a<=t;a++)s[a][0]=a;for(let a=0;a<=r;a++)s[0][a]=a;for(let a=1;a<=t;a++)for(let i=1;i<=r;i++)e[a-1]===n[i-1]?s[a][i]=s[a-1][i-1]:s[a][i]=1+Math.min(s[a-1][i],s[a][i-1],s[a-1][i-1]);return s[t][r]}function Q(e){if(!e||typeof e!="string")return 0;let n=e.trim(),t=!1;n.startsWith("(")&&n.endsWith(")")?(t=!0,n=n.slice(1,-1)):n.startsWith("-")?(t=!0,n=n.slice(1)):n.startsWith("+")&&(n=n.slice(1)),n=n.replace(/[\s$€£¥₹₽₩₪₦₱₨₡₵₴₸₹₺₼₾฿₿₱฿¢¤]/g,"");let r=n.match(/[\d.,]/g);if(!r)return t?-0:0;let s=r.join(""),a=s.lastIndexOf(","),i=s.lastIndexOf("."),l=Math.max(a,i),u=s;if(l>-1){let m=s.length-l-1,o=l;if(m===2||m===3){let p=s[l],f=p===","?".":",";u=s.replace(new RegExp("\\"+f,"g"),""),u=u.replace(p,".")}else u=s.replace(/[,.]/g,"")}let c=parseFloat(u);return t?-c:c}function J(e,n){let t=n?.delimiter||",",r=Ne(e,t);if(r.length===0)return[];let s=n?.headers||r[0];return(n?.headers?r:r.slice(1)).map(i=>{let l={};for(let u=0;u<s.length;u++)l[s[u]]=i[u]||"";return l})}function Ne(e,n){let t=[],r=[],s="",a=!1,i=0;for(;i<e.length;){let l=e[i];if(l==='"')if(a&&e[i+1]==='"'){s+='"',i+=2;continue}else{a=!a,i++;continue}if(l===n&&!a){r.push(s),s="",i++;continue}if((l===`
`||l==="\r")&&!a){(s||r.length>0)&&(r.push(s),r.some(u=>u)&&t.push(r),r=[],s=""),l==="\r"&&e[i+1]===`
`?i+=2:i++;continue}s+=l,i++}return(s||r.length>0)&&(r.push(s),r.some(l=>l)&&t.push(r)),t}function ee(e,n){if(!e)return null;if(e=e.trim(),/^\d{4}-\d{2}-\d{2}$/.test(e)){let[s,a,i]=e.split("-").map(Number);return S(s,a,i)?e:null}let t=[];if(e.includes("-")?t=e.split("-"):e.includes("/")?t=e.split("/"):e.includes(".")&&(t=e.split(".")),t.length!==3)return null;let r=t.map(Number).filter(s=>!isNaN(s));if(r.length!==3)return null;if(t[0].length===4){let s=r[0],a=r[1],i=r[2];if(a>=1&&a<=12&&S(s,a,i))return x(s,a,i);if(i>=1&&i<=12&&S(s,i,a))return x(s,i,a)}else if(t[2].length===4){let s=r[2],a=r[0],i=r[1];if(n==="mdy"){if(a>=1&&a<=12&&S(s,a,i))return x(s,a,i)}else if(n==="dmy"){if(i>=1&&i<=12&&S(s,i,a))return x(s,i,a)}else{if(a>12&&i>=1&&i<=12&&S(s,i,a))return x(s,i,a);if(i>12&&a>=1&&a<=12&&S(s,a,i))return x(s,a,i);if(a>=1&&a<=12&&S(s,a,i))return x(s,a,i)}}return null}function S(e,n,t){if(n<1||n>12||t<1)return!1;let r=[31,28,31,30,31,30,31,31,30,31,30,31],s=e%4===0&&e%100!==0||e%400===0,a=n===2&&s?29:r[n-1];return t<=a}function x(e,n,t){return`${e}-${String(n).padStart(2,"0")}-${String(t).padStart(2,"0")}`}function te(e){for(let n of e){let t=n.split(/[-/.]/).map(Number);if(t.length===3){let r=t[0],s=t[1];if(r>12)return"dmy";if(s>12)return"mdy"}}return"unknown"}function ne(e){return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//Reminder//EN","BEGIN:VEVENT",`SUMMARY:${e.summary}`,`DTSTART:${Ee(e.date)}`,`DTEND:${Ee(Oe(e.date))}`,"BEGIN:VALARM","ACTION:DISPLAY",`TRIGGER:-PT${e.alarmOffset||0}M`,"DESCRIPTION:Reminder","END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function Ee(e){if(!e)return"";let[n,t,r]=e.split("-");return`${n}${t}${r}`}function Oe(e){let[n,t,r]=e.split("-").map(Number),s=new Date(n,t-1,r+1);return`${s.getFullYear()}-${String(s.getMonth()+1).padStart(2,"0")}-${String(s.getDate()).padStart(2,"0")}`}var ye=`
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
`;function we(e){if(typeof CSSStyleSheet<"u"&&"replaceSync"in CSSStyleSheet.prototype){let n=new CSSStyleSheet;return n.replaceSync(ye+e),n}return null}function De(e){let n=document.createElement("style");return n.textContent=ye+e,n}function k(e,n){let t=we(n);t?e.adoptedStyleSheets=[t]:e.prepend(De(n))}var y,N,se,re=class extends HTMLElement{constructor(){super();C(this,N);C(this,y,void 0);this.attachShadow({mode:"open"})}connectedCallback(){let t=this.shadowRoot;k(t,`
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
    `,U(this,y,document.createElement("input")),v(this,y).type="file",v(this,y).accept=".csv,.ics,text/csv,text/calendar",v(this,y).setAttribute("aria-hidden","true"),v(this,y).tabIndex=-1,Object.assign(v(this,y).style,{position:"absolute",opacity:"0",pointerEvents:"none"}),this.append(v(this,y)),this.setAttribute("role","button"),this.setAttribute("tabindex","0"),this.addEventListener("dragover",r=>{r.preventDefault(),this.toggleAttribute("drag",!0)}),this.addEventListener("dragleave",()=>this.toggleAttribute("drag",!1)),this.addEventListener("drop",r=>{r.preventDefault(),this.toggleAttribute("drag",!1),R(this,N,se).call(this,r.dataTransfer?.files)}),this.addEventListener("click",()=>v(this,y).click()),this.addEventListener("keydown",r=>{(r.key==="Enter"||r.key===" ")&&(r.preventDefault(),v(this,y).click())}),v(this,y).addEventListener("change",()=>R(this,N,se).call(this,v(this,y).files??void 0))}};y=new WeakMap,N=new WeakSet,se=function(t){if(t)for(let r of t){let s=new FileReader;s.onload=()=>{this.dispatchEvent(new CustomEvent("rv-file",{bubbles:!0,composed:!0,detail:{name:r.name,text:s.result}}))},s.readAsText(r)}};var ae=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"})}connectedCallback(){k(this.shadowRoot,`
      :host { display: block; }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 1.25rem;
      }
    `),this.shadowRoot.innerHTML+='<div class="grid" role="list"><slot></slot></div>'}},O,ie,V=class extends HTMLElement{constructor(){super();C(this,O);this.attachShadow({mode:"open"})}set data(t){this.setAttribute("name",t.label),this.setAttribute("cadence",t.cadence),this.setAttribute("toll",String(t.amount))}connectedCallback(){R(this,O,ie).call(this)}attributeChangedCallback(){this.isConnected&&R(this,O,ie).call(this)}};O=new WeakSet,ie=function(){let t=this.shadowRoot,r=this.getAttribute("name")??"Unknown",s=this.getAttribute("cadence")??"?",a=this.getAttribute("next")??"",i=parseFloat(this.getAttribute("toll")??"0"),l=this.getAttribute("toll-unit")??"$",u=parseFloat(this.getAttribute("stability")??"1"),c=this.getAttribute("explain")??"",m=this.id||r,o=u>=.8,p=o?"stable":"irregular",f=o?"var(--rv-accent)":"var(--rv-amber)",E=l==="$"?`$${i.toFixed(2)}/yr`:`${i} ${l}`,A=a?new Intl.DateTimeFormat(void 0,{year:"numeric",month:"short",day:"numeric"}).format(new Date(a+"T00:00:00")):"unknown";k(t,`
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
        background: color-mix(in srgb, ${f} 20%, transparent);
        color: ${f};
        border: 1px solid ${f};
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
      <article role="listitem" aria-label="${g(r)} \u2014 ${s}">
        <div class="stone">
          <h3 class="name">${g(r)}</h3>
          <p class="cadence">${g(s)}</p>
        </div>
        <div class="body">
          <dl>
            <div class="row">
              <dt>Next rising</dt>
              <dd>${g(A)}</dd>
            </div>
            <div class="row">
              <dt>Annual toll</dt>
              <dd class="toll-value">${g(E)}</dd>
            </div>
            <div class="row">
              <dt>Stability</dt>
              <dd><span class="stability-badge">${g(p)}</span></dd>
            </div>
          </dl>
          ${c?`<p class="explain">${g(c)}</p>`:""}
        </div>
        <div class="actions">
          <button class="btn-lay" data-key="${g(m)}">Lay to rest</button>
          <button class="btn-keep" data-key="${g(m)}">Still alive \u2014 keep</button>
        </div>
      </article>
    `,t.querySelector(".btn-lay")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-lay-to-rest",{bubbles:!0,composed:!0,detail:{key:m}}))}),t.querySelector(".btn-keep")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:m}}))})},V.observedAttributes=["name","cadence","next","toll","toll-unit","stability","explain"];var w,oe,z=class extends HTMLElement{constructor(){super();C(this,w);this.attachShadow({mode:"open"})}connectedCallback(){R(this,w,oe).call(this)}attributeChangedCallback(){this.isConnected&&R(this,w,oe).call(this)}};w=new WeakSet,oe=function(){let t=this.shadowRoot,r=this.getAttribute("label")??"",s=this.getAttribute("date")??"",a="";if(s){let i=new Date(s+"T00:00:00").getTime()-Date.now(),l=Math.ceil(i/864e5);a=l>0?`in ${l} day${l===1?"":"s"}`:l===0?"today":"past due"}k(t,`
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
      <span class="label">${g(r)}<slot></slot></span>
      ${a?`<span class="count" aria-label="next occurrence">${g(a)}</span>`:""}
    `},z.observedAttributes=["date","label"];var D,$,ce,le=class extends HTMLElement{constructor(){super();C(this,$);C(this,D,[]);this.attachShadow({mode:"open"})}set weekData(t){U(this,D,t),this.isConnected&&R(this,$,ce).call(this)}connectedCallback(){R(this,$,ce).call(this)}};D=new WeakMap,$=new WeakSet,ce=function(){let t=this.shadowRoot,r=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],s=new Map;for(let c of v(this,D))s.set(`${c.day}-${c.hour}`,{label:c.label,count:c.count});k(t,`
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
    `);let a='<tr><th scope="col" class="hour-label"></th>';for(let c of r)a+=`<th scope="col">${c}</th>`;a+="</tr>";let i="";for(let c=0;c<24;c++){let m=`${String(c).padStart(2,"0")}:00`;i+=`<tr><th scope="row" class="hour-label">${m}</th>`;for(let o=0;o<7;o++){let p=s.get(`${o}-${c}`),f=p?Math.min(p.count,4):0,E=f>=2?'data-rattle="1"':"",A=p?`title="${g(p.label)}"`:"";i+=`<td class="cell" data-count="${f}" ${E} ${A} ${p?'tabindex="0"':'tabindex="-1"'} role="gridcell" aria-label="${g(p?.label??"")}"></td>`}i+="</tr>"}let l=[...s.entries()].sort(([c],[m])=>c.localeCompare(m)),u="";l.length>0&&(u=`
        <table class="text-table" aria-label="Meeting schedule text table">
          <caption>Schedule</caption>
          <thead><tr><th>Day</th><th>Hour</th><th>Meeting</th><th>Count</th></tr></thead>
          <tbody>${l.map(([m,o])=>{let[p,f]=m.split("-").map(Number);return`<tr><td>${r[p]}</td><td>${String(f).padStart(2,"0")}:00</td><td>${g(o.label)}</td><td>${o.count}</td></tr>`}).join("")}</tbody>
        </table>`),t.innerHTML=`
      <table role="grid" aria-label="Weekly meeting heatmap">
        <thead>${a}</thead>
        <tbody>${i}</tbody>
      </table>
      ${u}
    `};var L,H,ue,de=class extends HTMLElement{constructor(){super();C(this,H);C(this,L,[]);this.attachShadow({mode:"open"})}set chartData(t){U(this,L,t),this.isConnected&&R(this,H,ue).call(this)}connectedCallback(){R(this,H,ue).call(this)}};L=new WeakMap,H=new WeakSet,ue=function(){let t=this.shadowRoot,r=v(this,L).slice(0,8),s=Math.max(...r.map(l=>l.value),1);k(t,`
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
    `);let a=r.map(l=>{let u=l.value/s*100;return`
        <div class="bar-wrap">
          <div class="bar" role="img" aria-label="${g(l.label)}: ${l.value}"
               style="height:${u}%"></div>
          <span class="week-label">${g(l.week)}</span>
        </div>`}).join(""),i=r.map(l=>`<tr><td>${g(l.week)}</td><td>${g(l.label)}</td><td>${l.value}</td></tr>`).join("");t.innerHTML=`
      <div class="chart" role="img" aria-label="8-week load chart">${a}</div>
      <table class="text-table" aria-label="Load chart data">
        <caption>Weekly load</caption>
        <thead><tr><th>Week</th><th>Label</th><th>Value</th></tr></thead>
        <tbody>${i}</tbody>
      </table>
    `};var G,pe,W=class extends HTMLElement{constructor(){super();C(this,G);this.attachShadow({mode:"open"})}connectedCallback(){R(this,G,pe).call(this)}attributeChangedCallback(){this.isConnected&&R(this,G,pe).call(this)}};G=new WeakSet,pe=function(){let t=this.shadowRoot,r=this.getAttribute("name")??"this subscription",s=this.getAttribute("next-date")??"",a=this.getAttribute("typical-amount")??"",i=this.getAttribute("series-key")??r,l=s?new Intl.DateTimeFormat(void 0,{year:"numeric",month:"long",day:"numeric"}).format(new Date(s+"T00:00:00")):"unknown";k(t,`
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
      <h3>Lay to rest: ${g(r)}</h3>
      <p class="sub">Next charge: ${g(l)}${a?` \xB7 $${g(a)}`:""}</p>
      <fieldset>
        <legend>Cancellation checklist</legend>
        <ol>
          <li><label><input type="checkbox">Find your account in the app or website</label></li>
          <li><label><input type="checkbox">Navigate to subscriptions or billing</label></li>
          <li><label><input type="checkbox">Select <em>${g(r)}</em> and request cancellation</label></li>
          <li><label><input type="checkbox">Save the confirmation email or screenshot</label></li>
          <li><label><input type="checkbox">Check next statement to confirm no charge</label></li>
        </ol>
      </fieldset>
      <div class="actions">
        <button class="btn-ics" id="ics-btn">Download reminder .ics</button>
        <button class="btn-confirm" id="confirm-btn">Mark laid to rest</button>
        <button class="btn-keep" id="keep-btn">Still alive \u2014 keep it</button>
      </div>
    `,t.getElementById("confirm-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-confirmed-lay",{bubbles:!0,composed:!0,detail:{key:i}}))}),t.getElementById("keep-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:i}}))}),t.getElementById("ics-btn")?.addEventListener("click",()=>{let u=$e(r,s||new Date().toISOString().slice(0,10));this.dispatchEvent(new CustomEvent("rv-ics-download",{bubbles:!0,composed:!0,detail:{key:i,icsText:u}}));let c=new Blob([u],{type:"text/calendar"}),m=URL.createObjectURL(c),o=document.createElement("a");o.href=m,o.download=`${i.replace(/\s+/g,"-")}-reminder.ics`,o.click(),URL.revokeObjectURL(m)})},W.observedAttributes=["name","next-date","typical-amount","series-key"];function g(e){return String(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function $e(e,n){let t=new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z",r=n.replace(/-/g,"");return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//EN","BEGIN:VEVENT",`UID:revenant-${t}@revenant`,`DTSTAMP:${t}`,`DTSTART;VALUE=DATE:${r}`,`SUMMARY:Check: ${e} cancelled?`,"BEGIN:VALARM","TRIGGER:-P1D","ACTION:DISPLAY",`DESCRIPTION:Verify ${e} cancellation`,"END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function me(){customElements.get("rv-dropzone")||customElements.define("rv-dropzone",re),customElements.get("rv-crypt")||customElements.define("rv-crypt",ae),customElements.get("rv-grave")||customElements.define("rv-grave",V),customElements.get("rv-rising")||customElements.define("rv-rising",z),customElements.get("rv-haunted-week")||customElements.define("rv-haunted-week",le),customElements.get("rv-load-chart")||customElements.define("rv-load-chart",de),customElements.get("rv-lay-to-rest")||customElements.define("rv-lay-to-rest",W)}function fe(e){if(!e||typeof e!="string")return"";let n=e.trim();n=n.toUpperCase();let t=["APPLE.COM/BILL ","AMZN MKTP ","PAYPAL *","GOOGLE *","POS ","ACH ","DEBIT ","CARD ","SQ *"];for(let r of t)if(n.startsWith(r)){n=n.slice(r.length).trim();break}return n=n.replace(/\s*[A-F0-9]{4,}$/,""),n=n.replace(/\s*\d{4,}$/,""),n=n.replace(/\s+/g," "),n.trim()}function Le(e){if(e.amounts.length<2)return null;let n=e.firstAmount,t=e.lastAmount;if(Math.abs(n-t)<.01)return null;let r=(t-n)/n*100;return r>=5?{rule:"price-creep",message:`This zombie got hungrier: +${r.toFixed(1)}%`}:null}function He(e){if(e.amounts.length<2)return null;let n=e.firstAmount;if(n>1)return null;for(let t=1;t<e.amounts.length;t++)if(e.amounts[t]>=n*3)return{rule:"risen-from-trial",message:`Rose from a free trial on ${e.dates[t]}`};return null}function Ge(e,n){for(let t of n){if(t.key===e.key||t.cadence!==e.cadence)continue;if(_(e.key,t.key)<=2)return{rule:"duplicate-haunting",message:"Two graves, one zombie?"}}return null}function ve(e,n){let t=[],r=Le(e);r&&t.push(r);let s=He(e);s&&t.push(s);let a=Ge(e,n);return a&&t.push(a),t}var Re=`# SYNTHETIC SAMPLE \u2014 FICTIONAL MERCHANTS
Date,Description,Amount
01/15/2026,"MOONLIT STREAMING",12.99
01/05/2026,"CRYPTCLOUD STORAGE",8.99
01/01/2026,"BATWING FITNESS",1.00
01/10/2026,"HEXBOX MUSIC",9.99
01/10/2026,"HEXBOX MUSIX",9.99
01/01/2026,RENT PAYMENT,-1500.00
01/05/2026,"GROCERY MARKET CHAIN",-120.00
01/12/2026,"GROCERY MARKET CHAIN",-150.00
01/19/2026,"GROCERY MARKET CHAIN",-90.00
01/26/2026,"GROCERY MARKET CHAIN",-110.00
02/15/2026,"MOONLIT STREAMING",13.49
02/05/2026,"CRYPTCLOUD STORAGE",8.99
02/01/2026,"BATWING FITNESS",29.99
02/20/2026,"GHOUL GAZETTE",49.99
02/10/2026,"HEXBOX MUSIC",9.99
02/10/2026,"HEXBOX MUSIX",9.99
02/01/2026,RENT PAYMENT,-1500.00
02/05/2026,"GROCERY MARKET CHAIN",-140.00
02/12/2026,"GROCERY MARKET CHAIN",-130.00
02/19/2026,"GROCERY MARKET CHAIN",-120.00
02/26/2026,"GROCERY MARKET CHAIN",-150.00
03/15/2026,"MOONLIT STREAMING",13.99
03/05/2026,"CRYPTCLOUD STORAGE",8.99
03/01/2026,"BATWING FITNESS",29.99
03/10/2026,"HEXBOX MUSIC",9.99
03/10/2026,"HEXBOX MUSIX",9.99
03/01/2026,RENT PAYMENT,-1500.00
03/05/2026,"GROCERY MARKET CHAIN",-90.00
03/12/2026,"GROCERY MARKET CHAIN",-110.00
03/19/2026,"GROCERY MARKET CHAIN",-140.00
03/26/2026,"GROCERY MARKET CHAIN",-130.00
04/15/2026,"MOONLIT STREAMING",14.49
04/05/2026,"CRYPTCLOUD STORAGE",8.99
04/01/2026,"BATWING FITNESS",29.99
04/10/2026,"HEXBOX MUSIC",9.99
04/10/2026,"HEXBOX MUSIX",9.99
04/01/2026,RENT PAYMENT,-1500.00
04/05/2026,"GROCERY MARKET CHAIN",-120.00
04/12/2026,"GROCERY MARKET CHAIN",-150.00
04/19/2026,"GROCERY MARKET CHAIN",-90.00
04/26/2026,"GROCERY MARKET CHAIN",-110.00
05/15/2026,"MOONLIT STREAMING",14.99
05/05/2026,"CRYPTCLOUD STORAGE",8.99
05/01/2026,"BATWING FITNESS",29.99
05/10/2026,"HEXBOX MUSIC",9.99
05/10/2026,"HEXBOX MUSIX",9.99
05/01/2026,RENT PAYMENT,-1500.00
05/05/2026,"GROCERY MARKET CHAIN",-140.00
05/12/2026,"GROCERY MARKET CHAIN",-130.00
05/19/2026,"GROCERY MARKET CHAIN",-120.00
05/26/2026,"GROCERY MARKET CHAIN",-150.00
06/15/2026,"MOONLIT STREAMING",15.49
06/05/2026,"CRYPTCLOUD STORAGE",8.99
06/01/2026,"BATWING FITNESS",29.99
06/10/2026,"HEXBOX MUSIC",9.99
06/10/2026,"HEXBOX MUSIX",9.99
06/01/2026,RENT PAYMENT,-1500.00
06/05/2026,"GROCERY MARKET CHAIN",-90.00
06/12/2026,"GROCERY MARKET CHAIN",-110.00
06/19/2026,"GROCERY MARKET CHAIN",-140.00
06/26/2026,"GROCERY MARKET CHAIN",-130.00
07/15/2026,"MOONLIT STREAMING",15.99
07/05/2026,"CRYPTCLOUD STORAGE",8.99
07/01/2026,"BATWING FITNESS",29.99
07/10/2026,"HEXBOX MUSIC",9.99
07/10/2026,"HEXBOX MUSIX",9.99
07/01/2026,RENT PAYMENT,-1500.00
07/05/2026,"GROCERY MARKET CHAIN",-120.00
07/12/2026,"GROCERY MARKET CHAIN",-150.00
07/19/2026,"GROCERY MARKET CHAIN",-90.00
07/26/2026,"GROCERY MARKET CHAIN",-110.00
08/15/2026,"MOONLIT STREAMING",16.49
08/05/2026,"CRYPTCLOUD STORAGE",8.99
08/01/2026,"BATWING FITNESS",29.99
08/10/2026,"HEXBOX MUSIC",9.99
08/10/2026,"HEXBOX MUSIX",9.99
08/01/2026,RENT PAYMENT,-1500.00
08/05/2026,"GROCERY MARKET CHAIN",-140.00
08/12/2026,"GROCERY MARKET CHAIN",-130.00
08/19/2026,"GROCERY MARKET CHAIN",-120.00
08/26/2026,"GROCERY MARKET CHAIN",-150.00
09/15/2026,"MOONLIT STREAMING",16.99
09/05/2026,"CRYPTCLOUD STORAGE",8.99
09/01/2026,"BATWING FITNESS",29.99
09/10/2026,"HEXBOX MUSIC",9.99
09/10/2026,"HEXBOX MUSIX",9.99
09/01/2026,RENT PAYMENT,-1500.00
09/05/2026,"GROCERY MARKET CHAIN",-90.00
09/12/2026,"GROCERY MARKET CHAIN",-110.00
09/19/2026,"GROCERY MARKET CHAIN",-140.00
09/26/2026,"GROCERY MARKET CHAIN",-130.00
10/15/2026,"MOONLIT STREAMING",17.49
10/05/2026,"CRYPTCLOUD STORAGE",8.99
10/01/2026,"BATWING FITNESS",29.99
10/10/2026,"HEXBOX MUSIC",9.99
10/10/2026,"HEXBOX MUSIX",9.99
10/01/2026,RENT PAYMENT,-1500.00
10/05/2026,"GROCERY MARKET CHAIN",-120.00
10/12/2026,"GROCERY MARKET CHAIN",-150.00
10/19/2026,"GROCERY MARKET CHAIN",-90.00
10/26/2026,"GROCERY MARKET CHAIN",-110.00
11/15/2026,"MOONLIT STREAMING",17.99
11/05/2026,"CRYPTCLOUD STORAGE",8.99
11/01/2026,"BATWING FITNESS",29.99
11/10/2026,"HEXBOX MUSIC",9.99
11/10/2026,"HEXBOX MUSIX",9.99
11/01/2026,RENT PAYMENT,-1500.00
11/05/2026,"GROCERY MARKET CHAIN",-140.00
11/12/2026,"GROCERY MARKET CHAIN",-130.00
11/19/2026,"GROCERY MARKET CHAIN",-120.00
11/26/2026,"GROCERY MARKET CHAIN",-150.00
12/15/2026,"MOONLIT STREAMING",17.99
12/05/2026,"CRYPTCLOUD STORAGE",8.99
12/01/2026,"BATWING FITNESS",29.99
12/10/2026,"HEXBOX MUSIC",9.99
12/10/2026,"HEXBOX MUSIX",9.99
12/01/2026,RENT PAYMENT,-1500.00
12/05/2026,"GROCERY MARKET CHAIN",-90.00
12/12/2026,"GROCERY MARKET CHAIN",-110.00
12/19/2026,"GROCERY MARKET CHAIN",-140.00
12/26/2026,"GROCERY MARKET CHAIN",-130.00
01/15/2027,"MOONLIT STREAMING",17.99
01/05/2027,"CRYPTCLOUD STORAGE",8.99
01/01/2027,"BATWING FITNESS",29.99
01/10/2027,"HEXBOX MUSIC",9.99
01/10/2027,"HEXBOX MUSIX",9.99
01/01/2027,RENT PAYMENT,-1500.00
01/05/2027,"GROCERY MARKET CHAIN",-120.00
01/12/2027,"GROCERY MARKET CHAIN",-150.00
01/19/2027,"GROCERY MARKET CHAIN",-90.00
01/26/2027,"GROCERY MARKET CHAIN",-110.00
02/15/2027,"MOONLIT STREAMING",17.99
02/05/2027,"CRYPTCLOUD STORAGE",8.99
02/01/2027,"BATWING FITNESS",29.99
02/20/2027,"GHOUL GAZETTE",49.99
02/10/2027,"HEXBOX MUSIC",9.99
02/10/2027,"HEXBOX MUSIX",9.99
02/01/2027,RENT PAYMENT,-1500.00
02/05/2027,"GROCERY MARKET CHAIN",-140.00
02/12/2027,"GROCERY MARKET CHAIN",-130.00
02/19/2027,"GROCERY MARKET CHAIN",-120.00
02/26/2027,"GROCERY MARKET CHAIN",-150.00`;var d={rows:[],occurrences:[],series:[],kept:new Set,laid:new Set,usedCount:0,creditCount:0,skipCount:0};me();var b=document.querySelector("main");function X(e){b.innerHTML=e}function ge(){X(`
    <section class="drop-section">
      <header class="app-header">
        <h1 class="app-title">Zombie Subscriptions</h1>
        <p class="app-lead">Drop a bank statement CSV and see every subscription
          as a grave \u2014 what it costs, when it rises next, and how to lay it to rest.</p>
      </header>
      <rv-dropzone id="dropzone">Drop CSV here, or press Enter to browse</rv-dropzone>
      <p class="sample-hint">
        No statement handy?
        <button id="sample-btn" class="btn-ghost">Try the sample</button>
      </p>
      <p class="privacy-note">
        Files never leave your device. CSP <code>connect-src 'none'</code> blocks all network.
      </p>
    </section>
  `),b.querySelector("rv-dropzone")?.addEventListener("rv-file",e=>{let{name:n,text:t}=e.detail;Ce(n,t)}),b.querySelector("#sample-btn")?.addEventListener("click",()=>{Ce("sample-bank.csv",Re)})}function Ye(e){let n=Object.keys(e[0]),t=n.map(c=>`<option value="${h(c)}">${h(c)}</option>`).join(""),r=n.flatMap(c=>e.slice(0,20).map(m=>m[c])),s=te(r.filter(Boolean)),a=c=>n.find(m=>c.test(m.toLowerCase()))??n[0],i=a(/date/),l=a(/desc|merchant|payee|name/),u=a(/amount|amt|sum|debit|credit/);X(`
    <section class="map-section">
      <h2 class="section-title">Map columns</h2>
      <p class="section-lead">Tell us which columns hold the date, merchant, and amount.</p>
      <form id="map-form" class="map-form" novalidate>
        <label class="field-label">Date column
          <select id="date-col" class="field-select">${t}</select>
        </label>
        <label class="field-label">Description column
          <select id="desc-col" class="field-select">${t}</select>
        </label>
        <label class="field-label">Amount column
          <select id="amt-col" class="field-select">${t}</select>
        </label>
        <label class="field-label">Debit sign convention
          <select id="sign" class="field-select">
            <option value="neg">Debits are negative (\u2212150.00)</option>
            <option value="pos">Debits are positive (150.00)</option>
          </select>
        </label>
        ${s!=="unknown"?`<p class="hint-note">Date format hint: <strong>${s}</strong></p>`:""}
        <button type="submit" class="btn-primary">Find zombies</button>
      </form>
    </section>
  `),b.querySelector("#date-col").value=i,b.querySelector("#desc-col").value=l,b.querySelector("#amt-col").value=u,b.querySelector("#map-form")?.addEventListener("submit",c=>{c.preventDefault();let m=b.querySelector("#date-col").value,o=b.querySelector("#desc-col").value,p=b.querySelector("#amt-col").value,f=b.querySelector("#sign").value;Xe(e,m,o,p,f)})}function Xe(e,n,t,r,s){let a=0,i=0,l=0,u=[];for(let c of e){let m=c[n]?.trim(),o=c[t]?.trim(),p=c[r]?.trim();if(!m||!o||!p){l++;continue}let f=ee(m);if(!f){l++;continue}let E=Q(p);if(!(s==="neg"?E<0:E>0)){i++;continue}let T=fe(o);if(!T){l++;continue}u.push({label:o,key:T,date:f,amount:Math.abs(E),unit:"money",source:o}),a++}d.occurrences=u,d.usedCount=a,d.creditCount=i,d.skipCount=l,Ue()}function Ue(){let e=q(d.occurrences);d.series=Z(e,fe).series,Y()}function Y(){let e={};for(let o of d.series)e[o.key]=ve(o,d.series);let n=d.series.filter(o=>!d.laid.has(o.key)).sort((o,p)=>{let f=d.kept.has(o.key)?1:0,E=d.kept.has(p.key)?1:0;if(f!==E)return f-E;let A=o.stability>=.8?1:0,T=p.stability>=.8?1:0;return A!==T?T-A:p.annualToll-o.annualToll}),t=n.filter(o=>!d.kept.has(o.key)).reduce((o,p)=>o+p.annualToll,0),r=d.series.filter(o=>d.laid.has(o.key)),s=r.reduce((o,p)=>o+p.annualToll,0),a="",i="";for(let o of d.occurrences)(!a||o.date<a)&&(a=o.date),(!i||o.date>i)&&(i=o.date);let l=a&&i?Ke(a,i):0,u=n.map(o=>{let p=d.kept.has(o.key),f=e[o.key]??[],E=f.map(T=>`<span class="finding-chip">${h(T.message)}</span>`).join(""),A=p?" grave-kept":"";return`
      <rv-grave
        id="${h(o.key)}"
        name="${h(o.label)}"
        cadence="${h(o.cadence)}"
        next="${h(o.nextDate)}"
        toll="${o.annualToll.toFixed(2)}"
        toll-unit="$"
        stability="${o.stability.toFixed(3)}"
        explain="${h(o.explain)}"
        class="grave-card${A}"
      ></rv-grave>
      ${f.length>0?`<div class="findings-row" data-key="${h(o.key)}">${E}</div>`:""}
    `}).join(""),c=r.length>0?`
    <section class="laid-section">
      <h3 class="laid-title">\u26B0 Laid to rest \u2014 $${s.toFixed(2)}/yr freed</h3>
      <ul class="laid-list">
        ${r.map(o=>`<li>${h(o.label)}</li>`).join("")}
      </ul>
    </section>
  `:"",m=Pe(n);X(`
    <header class="crypt-header">
      <div class="crypt-title-row">
        <h1 class="app-title">Zombie Subscriptions</h1>
        <button id="back-btn" class="btn-ghost">\u2190 Load another file</button>
      </div>
      <div class="crypt-stats">
        <span class="stat-pill stat-graves">${n.length} grave${n.length!==1?"s":""} rising</span>
        <span class="stat-pill stat-toll">$${t.toFixed(2)}/yr</span>
        <span class="stat-pill stat-span">${l} month${l!==1?"s":""} of data</span>
      </div>
      ${m}
      <p class="row-counts">
        Rows: ${d.usedCount} used \xB7 ${d.creditCount} credits \xB7 ${d.skipCount} unparseable
      </p>
      <p class="cr-cite">
        C&amp;R Research 2022: consumers underestimate subscription spending by 155% ($86 estimated vs $219 actual).
        <a href="https://www.crresearch.com/blog/subscription-service-statistics-and-costs/" target="_blank" rel="noopener">Source</a>
      </p>
    </header>
    <rv-crypt id="crypt">
      ${u}
    </rv-crypt>
    ${c}
  `),b.addEventListener("rv-lay-to-rest",o=>{let p=o.detail.key,f=d.series.find(E=>E.key===p);f&&Be(f)},{once:!1}),b.addEventListener("rv-keep",o=>{let p=o.detail.key;d.kept.has(p)?d.kept.delete(p):d.kept.add(p),Y()}),b.querySelector("#back-btn")?.addEventListener("click",()=>{d.rows=[],d.occurrences=[],d.series=[],d.kept.clear(),d.laid.clear(),d.usedCount=0,d.creditCount=0,d.skipCount=0,ge()})}function Be(e){let n=M(e.nextDate,-3);X(`
    <section class="ltr-section">
      <button id="ltr-back" class="btn-ghost">\u2190 Back to graveyard</button>
      <rv-lay-to-rest
        name="${h(e.label)}"
        next-date="${h(e.nextDate)}"
        typical-amount="${e.typicalAmount.toFixed(2)}"
        series-key="${h(e.key)}"
      ></rv-lay-to-rest>
      <p class="reminder-note">
        A reminder will be set for <strong>${h(n)}</strong>
        \u2014 3 days before the next charge.
      </p>
    </section>
  `),b.querySelector("#ltr-back")?.addEventListener("click",()=>Y()),b.addEventListener("rv-confirmed-lay",t=>{let r=t.detail.key;d.laid.add(r),d.kept.delete(r),Y()},{once:!0}),b.addEventListener("rv-ics-download",t=>{let{key:r,icsText:s}=t.detail,a=ne({summary:`Verify ${e.label} cancelled`,date:n,alarmOffset:0});Fe(a,`${r.replace(/\s+/g,"-")}-reminder.ics`,"text/calendar")},{once:!0}),b.addEventListener("rv-keep",t=>{let r=t.detail.key;d.kept.add(r),Y()},{once:!0})}function Ce(e,n){let t=n.split(`
`).filter(r=>!r.trimStart().startsWith("#")).join(`
`);try{let r=J(t);if(r.length===0){Ae("No data found in file \u2014 is it a valid CSV?");return}Ye(r)}catch(r){Ae("Could not parse CSV: "+String(r))}}function Ae(e){X(`
    <section class="error-section">
      <p class="error-msg">${h(e)}</p>
      <button id="err-back" class="btn-ghost">\u2190 Try again</button>
    </section>
  `),b.querySelector("#err-back")?.addEventListener("click",()=>ge())}function Pe(e){let n=new Date().toISOString().slice(0,10),t=e.filter(s=>!d.kept.has(s.key)&&s.nextDate>n).slice(0,4);return t.length===0?"":`<div class="rising-chips">${t.map(s=>`<rv-rising date="${h(s.nextDate)}" label="${h(s.label)}"></rv-rising>`).join("")}</div>`}function Ke(e,n){let[t,r]=e.split("-").map(Number),[s,a]=n.split("-").map(Number);return Math.max(1,(s-t)*12+(a-r)+1)}function Fe(e,n,t){let r=new Blob([e],{type:t}),s=URL.createObjectURL(r),a=document.createElement("a");a.href=s,a.download=n,a.click(),URL.revokeObjectURL(s)}function h(e){return String(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}ge();
