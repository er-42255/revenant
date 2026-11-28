var Q=(t,e,n)=>{if(!e.has(t))throw TypeError("Cannot "+n)};var v=(t,e,n)=>(Q(t,e,"read from private field"),n?n.call(t):e.get(t)),w=(t,e,n)=>{if(e.has(t))throw TypeError("Cannot add the same private member more than once");e instanceof WeakSet?e.add(t):e.set(t,n)},F=(t,e,n,r)=>(Q(t,e,"write to private field"),r?r.call(t,n):e.set(t,n),n);var x=(t,e,n)=>(Q(t,e,"access private method"),n);var xt=[31,28,31,30,31,30,31,31,30,31,30,31];function C(t){return t%4===0&&t%100!==0||t%400===0}function H(t,e){return e===1&&C(t)?29:xt[e]}function B(t){let[e,n,r]=t.split("-").map(Number),a=0;if(e>=1970)for(let s=1970;s<e;s++)a+=C(s)?366:365;else for(let s=e;s<1970;s++)a-=C(s)?366:365;for(let s=0;s<n-1;s++)a+=H(e,s);return a+=r,a}function pt(t){let e=1970,n=t;if(n>=0)for(;n>0;){let s=C(e)?366:365;if(n>=s)n-=s,e++;else break}else for(;n<0;){e--;let s=C(e)?366:365;n+=s}let r=0;for(;r<12&&n>H(e,r);)n-=H(e,r),r++;let a=n;return`${e}-${String(r+1).padStart(2,"0")}-${String(a).padStart(2,"0")}`}function k(t,e){return pt(B(t)+e)}function V(t,e){let[n,r,a]=t.split("-").map(Number),s=r+e,i=n;for(;s>12;)s-=12,i++;for(;s<1;)s+=12,i--;let o=H(i,s-1),u=Math.min(a,o);return`${i}-${String(s).padStart(2,"0")}-${String(u).padStart(2,"0")}`}function $(t,e){return B(e)-B(t)}function W(t,e){let n={};for(let r of t)e?.has(r.key)||(n[r.key]||(n[r.key]=[]),n[r.key].push(r));return n}var wt=[{name:"weekly",periodDays:7,tolerance:1},{name:"biweekly",periodDays:14,tolerance:1},{name:"fourweekly",periodDays:28,tolerance:2},{name:"monthly",periodDays:30,tolerance:3,monthStep:1},{name:"quarterly",periodDays:91,tolerance:4,monthStep:3},{name:"yearly",periodDays:365,tolerance:5,monthStep:12}];function Et(t,e){if(t.length<2)return 0;if(e.monthStep){let n=1;for(let r=1;r<t.length;r++){let a=V(t[0],e.monthStep*r);Math.abs($(a,t[r]))<=e.tolerance&&n++}return n/t.length}else{let n=[];for(let a=1;a<t.length;a++)n.push($(t[a-1],t[a]));let r=0;for(let a of n)Math.abs(a-e.periodDays)<=e.tolerance&&r++;return r/n.length}}function kt(t,e){if(t.length===0)return"";let n=t[t.length-1];return e.monthStep?V(t[0],e.monthStep*t.length):k(n,e.periodDays)}function Dt(t){if(t.length===0)return 0;if(t.every(a=>a===t[0]))return 1;let e=t.reduce((a,s)=>a+s,0)/t.length,n=t.reduce((a,s)=>a+(s-e)**2,0)/t.length,r=Math.sqrt(n);return r===0?1:e===0?0:Math.max(0,1-r/e)}function St(t){return[...t].sort()}function ft(t){if(t.length<2)return null;let e=St(t.map(l=>l.date)),n=t.sort((l,c)=>l.date.localeCompare(c.date)).map(l=>l.amount),r=null;for(let l of wt){let c=Et(e,l);c>=.75&&(!r||c>r.regularity)&&(r={cfg:l,regularity:c})}if(!r)return null;let a=r.cfg,s=Math.min(...n),i=Math.max(...n),o=(s+i)/2,u=a.name==="weekly"?52:a.name==="biweekly"?26:a.name==="fourweekly"?13:a.name==="monthly"?12:a.name==="quarterly"?4:1;return{key:t[0].key,label:t[0].label,cadence:a.name,dates:e,amounts:n,regularity:r.regularity,nextDate:kt(e,a),typicalAmount:o,firstAmount:n[0],lastAmount:n[n.length-1],periodsPerYear:u,annualToll:o*u,stability:Dt(n),explain:`rose ${e.length} times, every ${a.name} (\xB1${a.tolerance} days), ${Math.round(r.regularity*100)}% regular`}}function z(t,e){let n=[],r=[],a=[];for(let[s,i]of Object.entries(t)){if(i.length<2){a.push(s);continue}let o=ft(i);o?n.push(o):r.push(s)}return{series:n,skipped:r,singles:a}}function gt(t){let e=t.split(/\r?\n/),n=[],r="";for(let a of e)a.match(/^[ \t]/)&&r?r+=a.slice(1):(r&&n.push(r),r=a);return r&&n.push(r),n}function Z(t){let e=gt(t),n=[],r=null,a=!1;for(let s of e){let[i,...o]=s.split(":"),u=o.join(":"),l=i.split(";")[0];if(l==="BEGIN"&&u==="VEVENT")a=!0,r={};else if(l==="END"&&u==="VEVENT")r&&r.status!=="CANCELLED"&&n.push(r),r=null,a=!1;else if(a&&r)if(l==="SUMMARY")r.summary=u;else if(l==="DTSTART"){let c=/^\d{8}$/.test(u);r.dtstart=P(u),r.allDay=c}else if(l==="DTEND")r.dtend=P(u);else if(l==="DURATION"){let c=u.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);if(c){let d=parseInt(c[1]||"0")*60,m=parseInt(c[2]||"0"),p=parseInt(c[3]||"0")/60;r.duration=d+m+p}}else if(l==="RRULE")r.rrule=u;else if(l==="EXDATE"){r.exdate||(r.exdate=[]);let c=u.split(",").map(P);r.exdate.push(...c)}else l==="STATUS"&&(r.status=u.toUpperCase())}return n}function P(t){if(t.length===8)return`${t.slice(0,4)}-${t.slice(4,6)}-${t.slice(6,8)}`;if(t.includes("T")){let[e,n]=t.split("T"),r=n.replace("Z","").slice(0,6);return`${e.slice(0,4)}-${e.slice(4,6)}-${e.slice(6,8)} ${r.slice(0,2)}:${r.slice(2,4)}`}return t}function X(t,e,n){if(!t.rrule)return t.dtstart>=e&&t.dtstart<=n?[t.dtstart]:[];let r=[],a=Tt(t.rrule);if(!a)return[t.dtstart].filter(f=>f>=e&&f<=n);let s=t.dtstart,i=a.freq||"DAILY",o=a.count,u=a.until,l=a.interval||1,c=a.byday||[],d=a.bymonthday||[],m=s,p=0;for(;p<(o||1e3)&&!(m>(u||n)||m>n);){let f=c.length===0||$t(m,c),b=d.length===0||d.includes(parseInt(m.slice(8,10)));f&&b&&m>=e&&(r.push(m),p++),f&&b&&p++,m=Ct(m,i,l)}return r.filter(f=>!t.exdate?.includes(f)).sort()}function Tt(t){let e={};for(let n of t.split(";")){let[r,a]=n.split("=");r&&a&&(e[r.toUpperCase()]=a)}return{freq:e.FREQ,interval:e.INTERVAL?parseInt(e.INTERVAL):void 0,count:e.COUNT?parseInt(e.COUNT):void 0,until:e.UNTIL?P(e.UNTIL):void 0,byday:e.BYDAY?e.BYDAY.split(","):[],bymonthday:e.BYMONTHDAY?e.BYMONTHDAY.split(",").map(Number):[]}}function $t(t,e){let n=["MO","TU","WE","TH","FR","SA","SU"],a=(new Date(t+"T00:00:00").getDay()+6)%7;return e.some(s=>s.replace(/^[+-]?\d+/,"").toUpperCase()===n[a])}function Ct(t,e,n){let[r,a,s]=t.split("-").map(Number);if(e==="DAILY"){let i=new Date(r,a-1,s+n);return`${i.getFullYear()}-${String(i.getMonth()+1).padStart(2,"0")}-${String(i.getDate()).padStart(2,"0")}`}if(e==="WEEKLY"){let i=new Date(r,a-1,s+7*n);return`${i.getFullYear()}-${String(i.getMonth()+1).padStart(2,"0")}-${String(i.getDate()).padStart(2,"0")}`}if(e==="MONTHLY"){let i=a+n,o=r+Math.floor((i-1)/12),u=(i-1)%12+1,l=new Date(o,u,0).getDate(),c=Math.min(s,l);return`${o}-${String(u).padStart(2,"0")}-${String(c).padStart(2,"0")}`}return e==="YEARLY"?`${r+n}-${String(a).padStart(2,"0")}-${String(s).padStart(2,"0")}`:t}var ht=`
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
`;function At(t){if(typeof CSSStyleSheet<"u"&&"replaceSync"in CSSStyleSheet.prototype){let e=new CSSStyleSheet;return e.replaceSync(ht+t),e}return null}function Rt(t){let e=document.createElement("style");return e.textContent=ht+t,e}function S(t,e){let n=At(e);n?t.adoptedStyleSheets=[n]:t.prepend(Rt(e))}var y,A,J,_=class extends HTMLElement{constructor(){super();w(this,A);w(this,y,void 0);this.attachShadow({mode:"open"})}connectedCallback(){let n=this.shadowRoot;S(n,`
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
    `,F(this,y,document.createElement("input")),v(this,y).type="file",v(this,y).accept=".csv,.ics,text/csv,text/calendar",v(this,y).setAttribute("aria-hidden","true"),v(this,y).tabIndex=-1,Object.assign(v(this,y).style,{position:"absolute",opacity:"0",pointerEvents:"none"}),this.append(v(this,y)),this.setAttribute("role","button"),this.setAttribute("tabindex","0"),this.addEventListener("dragover",r=>{r.preventDefault(),this.toggleAttribute("drag",!0)}),this.addEventListener("dragleave",()=>this.toggleAttribute("drag",!1)),this.addEventListener("drop",r=>{r.preventDefault(),this.toggleAttribute("drag",!1),x(this,A,J).call(this,r.dataTransfer?.files)}),this.addEventListener("click",()=>v(this,y).click()),this.addEventListener("keydown",r=>{(r.key==="Enter"||r.key===" ")&&(r.preventDefault(),v(this,y).click())}),v(this,y).addEventListener("change",()=>x(this,A,J).call(this,v(this,y).files??void 0))}};y=new WeakMap,A=new WeakSet,J=function(n){if(n)for(let r of n){let a=new FileReader;a.onload=()=>{this.dispatchEvent(new CustomEvent("rv-file",{bubbles:!0,composed:!0,detail:{name:r.name,text:a.result}}))},a.readAsText(r)}};var tt=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"})}connectedCallback(){S(this.shadowRoot,`
      :host { display: block; }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 1.25rem;
      }
    `),this.shadowRoot.innerHTML+='<div class="grid" role="list"><slot></slot></div>'}},R,et,j=class extends HTMLElement{constructor(){super();w(this,R);this.attachShadow({mode:"open"})}set data(n){this.setAttribute("name",n.label),this.setAttribute("cadence",n.cadence),this.setAttribute("toll",String(n.amount))}connectedCallback(){x(this,R,et).call(this)}attributeChangedCallback(){this.isConnected&&x(this,R,et).call(this)}};R=new WeakSet,et=function(){let n=this.shadowRoot,r=this.getAttribute("name")??"Unknown",a=this.getAttribute("cadence")??"?",s=this.getAttribute("next")??"",i=parseFloat(this.getAttribute("toll")??"0"),o=this.getAttribute("toll-unit")??"$",u=parseFloat(this.getAttribute("stability")??"1"),l=this.getAttribute("explain")??"",c=this.id||r,d=u>=.8,m=d?"stable":"irregular",p=d?"var(--rv-accent)":"var(--rv-amber)",f=o==="$"?`$${i.toFixed(2)}/yr`:`${i} ${o}`,b=s?new Intl.DateTimeFormat(void 0,{year:"numeric",month:"short",day:"numeric"}).format(new Date(s+"T00:00:00")):"unknown";S(n,`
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
        background: color-mix(in srgb, ${p} 20%, transparent);
        color: ${p};
        border: 1px solid ${p};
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
      <article role="listitem" aria-label="${g(r)} \u2014 ${a}">
        <div class="stone">
          <h3 class="name">${g(r)}</h3>
          <p class="cadence">${g(a)}</p>
        </div>
        <div class="body">
          <dl>
            <div class="row">
              <dt>Next rising</dt>
              <dd>${g(b)}</dd>
            </div>
            <div class="row">
              <dt>Annual toll</dt>
              <dd class="toll-value">${g(f)}</dd>
            </div>
            <div class="row">
              <dt>Stability</dt>
              <dd><span class="stability-badge">${g(m)}</span></dd>
            </div>
          </dl>
          ${l?`<p class="explain">${g(l)}</p>`:""}
        </div>
        <div class="actions">
          <button class="btn-lay" data-key="${g(c)}">Lay to rest</button>
          <button class="btn-keep" data-key="${g(c)}">Still alive \u2014 keep</button>
        </div>
      </article>
    `,n.querySelector(".btn-lay")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-lay-to-rest",{bubbles:!0,composed:!0,detail:{key:c}}))}),n.querySelector(".btn-keep")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:c}}))})},j.observedAttributes=["name","cadence","next","toll","toll-unit","stability","explain"];var M,nt,G=class extends HTMLElement{constructor(){super();w(this,M);this.attachShadow({mode:"open"})}connectedCallback(){x(this,M,nt).call(this)}attributeChangedCallback(){this.isConnected&&x(this,M,nt).call(this)}};M=new WeakSet,nt=function(){let n=this.shadowRoot,r=this.getAttribute("label")??"",a=this.getAttribute("date")??"",s="";if(a){let i=new Date(a+"T00:00:00").getTime()-Date.now(),o=Math.ceil(i/864e5);s=o>0?`in ${o} day${o===1?"":"s"}`:o===0?"today":"past due"}S(n,`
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
      <span class="label">${g(r)}<slot></slot></span>
      ${s?`<span class="count" aria-label="next occurrence">${g(s)}</span>`:""}
    `},G.observedAttributes=["date","label"];var I,L,at,rt=class extends HTMLElement{constructor(){super();w(this,L);w(this,I,[]);this.attachShadow({mode:"open"})}set weekData(n){F(this,I,n),this.isConnected&&x(this,L,at).call(this)}connectedCallback(){x(this,L,at).call(this)}};I=new WeakMap,L=new WeakSet,at=function(){let n=this.shadowRoot,r=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],a=new Map;for(let l of v(this,I))a.set(`${l.day}-${l.hour}`,{label:l.label,count:l.count});S(n,`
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
    `);let s='<tr><th scope="col" class="hour-label"></th>';for(let l of r)s+=`<th scope="col">${l}</th>`;s+="</tr>";let i="";for(let l=0;l<24;l++){let c=`${String(l).padStart(2,"0")}:00`;i+=`<tr><th scope="row" class="hour-label">${c}</th>`;for(let d=0;d<7;d++){let m=a.get(`${d}-${l}`),p=m?Math.min(m.count,4):0,f=p>=2?'data-rattle="1"':"",b=m?`title="${g(m.label)}"`:"";i+=`<td class="cell" data-count="${p}" ${f} ${b} ${m?'tabindex="0"':'tabindex="-1"'} role="gridcell" aria-label="${g(m?.label??"")}"></td>`}i+="</tr>"}let o=[...a.entries()].sort(([l],[c])=>l.localeCompare(c)),u="";o.length>0&&(u=`
        <table class="text-table" aria-label="Meeting schedule text table">
          <caption>Schedule</caption>
          <thead><tr><th>Day</th><th>Hour</th><th>Meeting</th><th>Count</th></tr></thead>
          <tbody>${o.map(([c,d])=>{let[m,p]=c.split("-").map(Number);return`<tr><td>${r[m]}</td><td>${String(p).padStart(2,"0")}:00</td><td>${g(d.label)}</td><td>${d.count}</td></tr>`}).join("")}</tbody>
        </table>`),n.innerHTML=`
      <table role="grid" aria-label="Weekly meeting heatmap">
        <thead>${s}</thead>
        <tbody>${i}</tbody>
      </table>
      ${u}
    `};var N,O,ot,st=class extends HTMLElement{constructor(){super();w(this,O);w(this,N,[]);this.attachShadow({mode:"open"})}set chartData(n){F(this,N,n),this.isConnected&&x(this,O,ot).call(this)}connectedCallback(){x(this,O,ot).call(this)}};N=new WeakMap,O=new WeakSet,ot=function(){let n=this.shadowRoot,r=v(this,N).slice(0,8),a=Math.max(...r.map(o=>o.value),1);S(n,`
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
    `);let s=r.map(o=>{let u=o.value/a*100;return`
        <div class="bar-wrap">
          <div class="bar" role="img" aria-label="${g(o.label)}: ${o.value}"
               style="height:${u}%"></div>
          <span class="week-label">${g(o.week)}</span>
        </div>`}).join(""),i=r.map(o=>`<tr><td>${g(o.week)}</td><td>${g(o.label)}</td><td>${o.value}</td></tr>`).join("");n.innerHTML=`
      <div class="chart" role="img" aria-label="8-week load chart">${s}</div>
      <table class="text-table" aria-label="Load chart data">
        <caption>Weekly load</caption>
        <thead><tr><th>Week</th><th>Label</th><th>Value</th></tr></thead>
        <tbody>${i}</tbody>
      </table>
    `};var U,it,q=class extends HTMLElement{constructor(){super();w(this,U);this.attachShadow({mode:"open"})}connectedCallback(){x(this,U,it).call(this)}attributeChangedCallback(){this.isConnected&&x(this,U,it).call(this)}};U=new WeakSet,it=function(){let n=this.shadowRoot,r=this.getAttribute("name")??"this subscription",a=this.getAttribute("next-date")??"",s=this.getAttribute("typical-amount")??"",i=this.getAttribute("series-key")??r,o=a?new Intl.DateTimeFormat(void 0,{year:"numeric",month:"long",day:"numeric"}).format(new Date(a+"T00:00:00")):"unknown";S(n,`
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
      <h3>Lay to rest: ${g(r)}</h3>
      <p class="sub">Next charge: ${g(o)}${s?` \xB7 $${g(s)}`:""}</p>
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
    `,n.getElementById("confirm-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-confirmed-lay",{bubbles:!0,composed:!0,detail:{key:i}}))}),n.getElementById("keep-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:i}}))}),n.getElementById("ics-btn")?.addEventListener("click",()=>{let u=Mt(r,a||new Date().toISOString().slice(0,10));this.dispatchEvent(new CustomEvent("rv-ics-download",{bubbles:!0,composed:!0,detail:{key:i,icsText:u}}));let l=new Blob([u],{type:"text/calendar"}),c=URL.createObjectURL(l),d=document.createElement("a");d.href=c,d.download=`${i.replace(/\s+/g,"-")}-reminder.ics`,d.click(),URL.revokeObjectURL(c)})},q.observedAttributes=["name","next-date","typical-amount","series-key"];function g(t){return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Mt(t,e){let n=new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z",r=e.replace(/-/g,"");return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//EN","BEGIN:VEVENT",`UID:revenant-${n}@revenant`,`DTSTAMP:${n}`,`DTSTART;VALUE=DATE:${r}`,`SUMMARY:Check: ${t} cancelled?`,"BEGIN:VALARM","TRIGGER:-P1D","ACTION:DISPLAY",`DESCRIPTION:Verify ${t} cancellation`,"END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function lt(){customElements.get("rv-dropzone")||customElements.define("rv-dropzone",_),customElements.get("rv-crypt")||customElements.define("rv-crypt",tt),customElements.get("rv-grave")||customElements.define("rv-grave",j),customElements.get("rv-rising")||customElements.define("rv-rising",G),customElements.get("rv-haunted-week")||customElements.define("rv-haunted-week",rt),customElements.get("rv-load-chart")||customElements.define("rv-load-chart",st),customElements.get("rv-lay-to-rest")||customElements.define("rv-lay-to-rest",q)}function Y(t){if(!t)return"";let e=t.trim();return e=e.replace(/\s*\[[^\]]*\]\s*/g," "),e=e.replace(/^\s*(fwd|fw|re|updated|new|urgent|follow\s*up|action item|action|closed):\s*/i,""),e=e.replace(/\s*(#\d+|[A-Z]+-\d+|TICKET[-:]?\d+)\s*/g," "),e=e.toLowerCase(),e=e.replace(/\s+/g," "),e.trim()}function It(t,e){if(t.dates.length<2)return null;let n=t.dates[0];if($(n,e)>180){let a=t.annualToll.toFixed(1);return{type:"orphaned",message:`Haunting since ${n}, no end in sight. Takes ${a} hours a year`,severity:"warning"}}return null}function Lt(t){return t.annualToll>=26?{type:"heavy",message:`Takes ${t.annualToll.toFixed(1)} hours a year`,severity:"info"}:null}function Nt(t,e,n){let r=[],a=new Date(new Date(n).getTime()+48384e5).toISOString().slice(0,10),s=t.dates.filter(i=>i>=n&&i<=a);if(s.length===0)return r;for(let i of e){if(i.key===t.key)continue;let o=i.dates.filter(p=>p>=n&&p<=a);if(o.length===0)continue;let u=new Set(s),l=new Set(o),c=0;for(let p of u)l.has(p)&&c++;let d=Math.min(s.length,o.length);(d>0?c/d:0)>=.5&&r.push({type:"overlap",message:`Collides with ${i.label}`,severity:"info"})}return r}function ct(t,e,n){let r=[],a=It(t,n);a&&r.push(a);let s=Lt(t);s&&r.push(s);let i=Nt(t,e,n);return r.push(...i),r}function h(t){let e=t.getUTCFullYear(),n=String(t.getUTCMonth()+1).padStart(2,"0"),r=String(t.getUTCDate()).padStart(2,"0"),a=String(t.getUTCHours()).padStart(2,"0"),s=String(t.getUTCMinutes()).padStart(2,"0"),i=String(t.getUTCSeconds()).padStart(2,"0");return`${e}${n}${r}T${a}${s}${i}Z`}function E(t,e){let n=new Date(t);return n.setUTCDate(n.getUTCDate()+e),n}function D(t,e){let n=new Date(t);return n.setUTCMonth(n.getUTCMonth()+e),n}function K(t){let e=new Date(t),n=e.getUTCDay(),r=n===0?1:(1-n+7)%7||7;return e.setUTCDate(e.getUTCDate()+r),e}function Ot(t){let e=new Date(t),n=e.getUTCDay(),r=n===2?0:(2-n+7)%7||7;return r===0||e.setUTCDate(e.getUTCDate()+r),e}function Ut(){let t=[],e=new Date;e.setUTCHours(0,0,0,0);let n=K(D(e,-11));t.push({summary:"Weekly Sync",start:h(n),end:h(E(n,1)),rrule:"FREQ=WEEKLY;BYDAY=MO"});let r=K(D(e,-7));t.push({summary:"Sprint Planning",start:h(r),end:h(E(r,1)),rrule:"FREQ=WEEKLY;BYDAY=MO;INTERVAL=2"});let a=D(e,-4),s=Ot(new Date(a.getUTCFullYear(),a.getUTCMonth(),1));t.push({summary:"Monthly All-Hands",start:h(s),end:h(E(s,1)),rrule:"FREQ=MONTHLY;BYDAY=1TU"});let i=D(e,-6);t.push({summary:"Quarterly Review",start:h(i),end:h(E(i,2)),rrule:"FREQ=MONTHLY;INTERVAL=3"});let o=K(D(e,-3));t.push({summary:"Daily Stand-up",start:h(new Date(o.getTime()+15*60*60*1e3)),end:h(new Date(o.getTime()+15.5*60*60*1e3)),rrule:"FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR"});let u=K(D(e,-8));for(let f=0;f<12;f++){let b=E(u,f*7);if(b<e)continue;let T=new Date(b.getTime()+30*60*1e3);if(t.push({summary:"1:1 Check-in with Manager",start:h(b),end:h(T)}),f>=3)break}let l=D(e,-2);t.push({summary:"Project Kickoff",start:h(l),end:h(E(l,1.5)),rrule:"FREQ=MONTHLY"});let c=new Date(D(e,-5)),m=(5-c.getUTCDay()+7)%7||7;c.setUTCDate(c.getUTCDate()+m),t.push({summary:"Team Retro",start:h(c),end:h(E(c,1.5)),rrule:"FREQ=WEEKLY;BYDAY=FR;INTERVAL=2"}),t.push({summary:"Old Event",start:h(E(e,-60)),end:h(E(e,-59)),status:"CANCELLED"});let p=`BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Revenant//EN
CALSCALE:GREGORIAN
`;for(let f of t)p+=`BEGIN:VEVENT
`,p+=`SUMMARY:${f.summary}
`,p+=`DTSTART:${f.start}
`,p+=`DTEND:${f.end}
`,f.rrule&&(p+=`RRULE:${f.rrule}
`),f.status&&(p+=`STATUS:${f.status}
`),p+=`END:VEVENT
`;return p+="END:VCALENDAR",p}var bt=Ut();lt();var dt=new Set;function Yt(){return new Date().toISOString().slice(0,10)}function Ft(t){if(!t)return"";let e=new Date(t+"T00:00:00Z");return new Intl.DateTimeFormat("en-US",{year:"numeric",month:"short",day:"numeric"}).format(e)}function ut(){let t=document.getElementById("app");t&&(t.innerHTML=`
    <rv-dropzone id="dz">Drop an .ics calendar export or click to upload</rv-dropzone>
    <button id="sample-btn">Try the sample</button>
  `,document.querySelector("#dz")?.addEventListener("rv-file",e=>yt(e.detail.name,e.detail.text)),document.getElementById("sample-btn")?.addEventListener("click",Ht))}function Ht(){yt("sample.ics",bt)}function yt(t,e){let n=Z(e),r=Yt(),a=k(r,-365),s=k(r,56),i=[],o=[];for(let d of n){if(d.allDay||!d.summary)continue;let m=d.duration||60;if(d.dtstart&&d.dtend){let p=new Date(d.dtstart+"Z").getTime(),f=new Date(d.dtend+"Z").getTime();m=Math.max(1,Math.round((f-p)/6e4))}if(d.rrule){let p=d.dtstart?d.dtstart.slice(0,10):d.dtstart,f={...d,dtstart:p},b=X(f,a,s);for(let T of b)i.push({key:Y(d.summary),label:d.summary,date:T,amount:m,unit:"minutes",source:"from RRULE"})}else d.dtstart&&d.dtstart>=a&&d.dtstart<=s&&o.push({key:Y(d.summary),label:d.summary,date:d.dtstart,amount:m,unit:"minutes",source:"detected from repeats"})}let u=z(W(i),Y).series,l=z(W(o),Y).series,c=[...u.map(d=>({...d,source:"from RRULE",findings:ct(d,[...u,...l],r)})),...l.map(d=>({...d,source:"detected from repeats",findings:ct(d,[...u,...l],r)}))];c.sort((d,m)=>m.annualToll-d.annualToll),vt(c,r)}function vt(t,e){let n=document.getElementById("app");if(!n)return;if(!t.length){n.innerHTML=`<p>No recurring meetings found.</p>
      <button id="back">Back</button>`,document.getElementById("back")?.addEventListener("click",ut);return}let r=t.filter(o=>!dt.has(o.key)).reduce((o,u)=>o+u.annualToll,0).toFixed(1),a=t.map(o=>{let u=dt.has(o.key);return`<rv-grave 
        data-key="${o.key}"
        name="${o.label.replace(/"/g,"&quot;")}" 
        cadence="${o.cadence}"
        next="${Ft(o.nextDate)}" 
        toll="${o.annualToll.toFixed(0)}" 
        toll-unit="hrs/yr"
        stability="${o.stability.toFixed(2)}" 
        explain="${o.explain.replace(/"/g,"&quot;")}"
        source="${o.source==="from RRULE"?"RRULE":"detected"}"
        class="${u?"kept":""}">
      </rv-grave>`}).join("");n.innerHTML=`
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
    <rv-crypt>${a}</rv-crypt>
    <button id="back">Back</button>
  `;let s=document.querySelector("#load-chart");s&&(s.chartData=Bt(t,e));let i=document.querySelector("#haunted-week");i&&(i.weekData=Vt(t,e)),document.getElementById("back")?.addEventListener("click",ut),document.querySelectorAll("rv-grave").forEach(o=>{o.addEventListener("click",()=>{let u=t.find(l=>l.key===o.getAttribute("data-key"));u&&Wt(u,t,e)})})}function Bt(t,e){let n=[];for(let r=0;r<8;r++){let a=k(e,r*7),s=k(a,6),i=0;for(let o of t)for(let u of o.dates)u>=a&&u<=s&&(i+=o.typicalAmount/60);n.push({week:a,value:Math.round(i*10)/10,label:`W${r+1}`})}return n}function Vt(t,e){let n=[],r=new Map,a=new Date(e+"T00:00:00Z"),s=a.getUTCDay(),i=s===0?-6:1-s,o=new Date(a);o.setUTCDate(a.getUTCDate()+i);for(let u of t)for(let l of u.dates){let c=new Date(l+"T00:00:00Z");if(c<o)continue;let d=new Date(o);if(d.setUTCDate(o.getUTCDate()+7),c>=d)continue;let m=c.getUTCDay(),p=9;if(l.includes(" ")){let T=l.split(" ")[1],mt=parseInt(T.slice(0,2));isNaN(mt)||(p=mt)}let f=`${m}-${p}`,b=r.get(f)||{label:u.label,count:0};r.set(f,{label:b.label,count:b.count+1})}for(let[u,l]of r){let[c,d]=u.split("-").map(Number);n.push({day:c,hour:d,label:l.label,count:l.count})}return n}function Wt(t,e,n){let r=document.getElementById("lay-to-rest-dialog"),a=document.getElementById("dialog-series-name"),s=document.getElementById("dialog-drafts"),i=document.getElementById("dialog-keep"),o=document.getElementById("dialog-close");a&&(a.textContent=t.label);let u=t.annualToll.toFixed(1),l=[{title:"End the series",text:`Hi, cancel ${t.label}. It takes ${u} hrs/yr.`},{title:"Biweekly",text:`Move ${t.label} to biweekly? Save ${u} hrs/yr.`},{title:"Make optional",text:`${t.label} optional? Currently ${u} hrs/yr.`}];s&&(s.innerHTML=l.map(c=>`
      <div class="draft">
        <div class="draft-title">${c.title}</div>
        <div class="draft-text">${c.text}</div>
        <button class="copy-btn" data-text="${c.text.replace(/"/g,"&quot;")}">Copy</button>
      </div>
    `).join(""),document.querySelectorAll(".copy-btn").forEach(c=>{c.addEventListener("click",()=>{let d=c.getAttribute("data-text");navigator.clipboard.writeText(d).catch(()=>{let m=document.createElement("textarea");m.value=d,document.body.appendChild(m),m.select(),document.execCommand("copy"),document.body.removeChild(m)}),c.textContent="Copied!",setTimeout(()=>{c.textContent="Copy"},2e3)})})),i&&(i.onclick=()=>{dt.add(t.key),r?.classList.remove("active"),vt(e,n)}),o&&(o.onclick=()=>r?.classList.remove("active")),r?.classList.add("active")}ut();
