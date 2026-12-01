var q=(e,t,n)=>{if(!t.has(e))throw TypeError("Cannot "+n)};var D=(e,t,n)=>(q(e,t,"read from private field"),n?n.call(e):t.get(e)),S=(e,t,n)=>{if(t.has(e))throw TypeError("Cannot add the same private member more than once");t instanceof WeakSet?t.add(e):t.set(e,n)},F=(e,t,n,r)=>(q(e,t,"write to private field"),r?r.call(e,n):t.set(e,n),n);var w=(e,t,n)=>(q(e,t,"access private method"),n);var wt=[31,28,31,30,31,30,31,31,30,31,30,31];function A(e){return e%4===0&&e%100!==0||e%400===0}function B(e,t){return t===1&&A(e)?29:wt[t]}function U(e){let[t,n,r]=e.split("-").map(Number),s=0;if(t>=1970)for(let l=1970;l<t;l++)s+=A(l)?366:365;else for(let l=t;l<1970;l++)s-=A(l)?366:365;for(let l=0;l<n-1;l++)s+=B(t,l);return s+=r,s}function gt(e){let t=1970,n=e;if(n>=0)for(;n>0;){let l=A(t)?366:365;if(n>=l)n-=l,t++;else break}else for(;n<0;){t--;let l=A(t)?366:365;n+=l}let r=0;for(;r<12&&n>B(t,r);)n-=B(t,r),r++;let s=n;return`${t}-${String(r+1).padStart(2,"0")}-${String(s).padStart(2,"0")}`}function $(e,t){return gt(U(e)+t)}function H(e,t){let[n,r,s]=e.split("-").map(Number),l=r+t,c=n;for(;l>12;)l-=12,c++;for(;l<1;)l+=12,c--;let d=B(c,l-1),u=Math.min(s,d);return`${c}-${String(l).padStart(2,"0")}-${String(u).padStart(2,"0")}`}function W(e,t){return U(t)-U(e)}function V(e,t){let n={};for(let r of e)t?.has(r.key)||(n[r.key]||(n[r.key]=[]),n[r.key].push(r));return n}var kt=[{name:"weekly",periodDays:7,tolerance:1},{name:"biweekly",periodDays:14,tolerance:1},{name:"fourweekly",periodDays:28,tolerance:2},{name:"monthly",periodDays:30,tolerance:3,monthStep:1},{name:"quarterly",periodDays:91,tolerance:4,monthStep:3},{name:"yearly",periodDays:365,tolerance:5,monthStep:12}];function St(e,t){if(e.length<2)return 0;if(t.monthStep){let n=1;for(let r=1;r<e.length;r++){let s=H(e[0],t.monthStep*r);Math.abs(W(s,e[r]))<=t.tolerance&&n++}return n/e.length}else{let n=[];for(let s=1;s<e.length;s++)n.push(W(e[s-1],e[s]));let r=0;for(let s of n)Math.abs(s-t.periodDays)<=t.tolerance&&r++;return r/n.length}}function $t(e,t){if(e.length===0)return"";let n=e[e.length-1];return t.monthStep?H(e[0],t.monthStep*e.length):$(n,t.periodDays)}function Tt(e){if(e.length===0)return 0;if(e.every(s=>s===e[0]))return 1;let t=e.reduce((s,l)=>s+l,0)/e.length,n=e.reduce((s,l)=>s+(l-t)**2,0)/e.length,r=Math.sqrt(n);return r===0?1:t===0?0:Math.max(0,1-r/t)}function At(e){return[...e].sort()}function ft(e){if(e.length<2)return null;let t=At(e.map(a=>a.date)),n=e.sort((a,o)=>a.date.localeCompare(o.date)).map(a=>a.amount),r=null;for(let a of kt){let o=St(t,a);o>=.75&&(!r||o>r.regularity)&&(r={cfg:a,regularity:o})}if(!r)return null;let s=r.cfg,l=Math.min(...n),c=Math.max(...n),d=(l+c)/2,u=s.name==="weekly"?52:s.name==="biweekly"?26:s.name==="fourweekly"?13:s.name==="monthly"?12:s.name==="quarterly"?4:1;return{key:e[0].key,label:e[0].label,cadence:s.name,dates:t,amounts:n,regularity:r.regularity,nextDate:$t(t,s),typicalAmount:d,firstAmount:n[0],lastAmount:n[n.length-1],periodsPerYear:u,annualToll:d*u,stability:Tt(n),explain:`rose ${t.length} times, every ${s.name} (\xB1${s.tolerance} days), ${Math.round(r.regularity*100)}% regular`}}function z(e,t){let n=[],r=[],s=[];for(let[l,c]of Object.entries(e)){if(c.length<2){s.push(l);continue}let d=ft(c);d?n.push(d):r.push(l)}return{series:n,skipped:r,singles:s}}function yt(e){let t=e.split(/\r?\n/),n=[],r="";for(let s of t)s.match(/^[ \t]/)&&r?r+=s.slice(1):(r&&n.push(r),r=s);return r&&n.push(r),n}function _(e){let t=yt(e),n=[],r=null,s=!1;for(let l of t){let[c,...d]=l.split(":"),u=d.join(":"),a=c.split(";")[0];if(a==="BEGIN"&&u==="VEVENT")s=!0,r={};else if(a==="END"&&u==="VEVENT")r&&r.status!=="CANCELLED"&&n.push(r),r=null,s=!1;else if(s&&r)if(a==="SUMMARY")r.summary=u;else if(a==="DTSTART"){let o=/^\d{8}$/.test(u);r.dtstart=j(u),r.allDay=o}else if(a==="DTEND")r.dtend=j(u);else if(a==="DURATION"){let o=u.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);if(o){let i=parseInt(o[1]||"0")*60,g=parseInt(o[2]||"0"),p=parseInt(o[3]||"0")/60;r.duration=i+g+p}}else if(a==="RRULE")r.rrule=u;else if(a==="EXDATE"){r.exdate||(r.exdate=[]);let o=u.split(",").map(j);r.exdate.push(...o)}else a==="STATUS"&&(r.status=u.toUpperCase())}return n}function j(e){if(e.length===8)return`${e.slice(0,4)}-${e.slice(4,6)}-${e.slice(6,8)}`;if(e.includes("T")){let[t,n]=e.split("T"),r=n.replace("Z","").slice(0,6);return`${t.slice(0,4)}-${t.slice(4,6)}-${t.slice(6,8)} ${r.slice(0,2)}:${r.slice(2,4)}`}return e}function X(e,t,n){if(!e.rrule)return e.dtstart>=t&&e.dtstart<=n?[e.dtstart]:[];let r=Ct(e.rrule);if(!r)return[e.dtstart].filter(h=>h>=t&&h<=n);let s=[],l=r.freq||"DAILY",c=r.count,d=r.until,u=r.interval||1,a=r.byday||[],o=r.bymonthday||[],i=l==="WEEKLY"&&a.length>1;if(l==="MONTHLY"&&a.length>0&&a.some(h=>/^[+-]?\d+/.test(h))){let[h,y]=e.dtstart.split("-").map(Number);for(let v=0;v<(c??2e3);v++){for(let k of a){let x=Rt(h,y,k);if(x){if(x>(d??n)||x>n)break;x>=e.dtstart&&x>=t&&s.push(x)}}if(y+=u,y>12&&(h+=Math.floor((y-1)/12),y=(y-1)%12+1),`${h}-${String(y).padStart(2,"0")}-01`>n)break}return s.filter(v=>!e.exdate?.includes(v)).sort()}let p=e.dtstart,m=0,f=c??2e3;for(;m<f&&!(p>(d??n)||p>n);){let h=a.length===0||Mt(p,a),y=o.length===0||o.includes(parseInt(p.slice(8,10),10)),v=(()=>{if(l!=="WEEKLY"||u===1)return!0;let k=ht(e.dtstart),x=ht(p);return Math.floor((x-k)/7)%u===0})();h&&y&&v&&(m++,p>=t&&s.push(p)),p=i?bt(p,"DAILY",1):bt(p,l,u)}return s.filter(h=>!e.exdate?.includes(h)).sort()}function ht(e){let[t,n,r]=e.split("-").map(Number);return Math.floor(new Date(t,n-1,r).getTime()/864e5)}function Ct(e){let t={};for(let n of e.split(";")){let[r,s]=n.split("=");r&&s&&(t[r.toUpperCase()]=s)}return{freq:t.FREQ,interval:t.INTERVAL?parseInt(t.INTERVAL):void 0,count:t.COUNT?parseInt(t.COUNT):void 0,until:t.UNTIL?j(t.UNTIL):void 0,byday:t.BYDAY?t.BYDAY.split(","):[],bymonthday:t.BYMONTHDAY?t.BYMONTHDAY.split(",").map(Number):[]}}function Rt(e,t,n){let r=["MO","TU","WE","TH","FR","SA","SU"],s=n.match(/^([+-]?\d+)([A-Z]{2})$/i);if(!s)return null;let l=parseInt(s[1],10),c=s[2].toUpperCase(),d=r.indexOf(c);if(d===-1)return null;if(l>0){let u=new Date(e,t-1,1),i=1+((d===6?0:d+1)-u.getDay()+7)%7+(l-1)*7,g=new Date(e,t,0).getDate();return i>g?null:`${e}-${String(t).padStart(2,"0")}-${String(i).padStart(2,"0")}`}else{let u=new Date(e,t,0).getDate(),a=new Date(e,t-1,u),o=d===6?0:d+1,i=(a.getDay()-o+7)%7,g=u-i+(l+1)*7;return g<1?null:`${e}-${String(t).padStart(2,"0")}-${String(g).padStart(2,"0")}`}}function Mt(e,t){let n=["MO","TU","WE","TH","FR","SA","SU"],s=(new Date(e+"T00:00:00").getDay()+6)%7;return t.some(l=>l.replace(/^[+-]?\d+/,"").toUpperCase()===n[s])}function bt(e,t,n){let[r,s,l]=e.split("-").map(Number);if(t==="DAILY"){let c=new Date(r,s-1,l+n);return`${c.getFullYear()}-${String(c.getMonth()+1).padStart(2,"0")}-${String(c.getDate()).padStart(2,"0")}`}if(t==="WEEKLY"){let c=new Date(r,s-1,l+7*n);return`${c.getFullYear()}-${String(c.getMonth()+1).padStart(2,"0")}-${String(c.getDate()).padStart(2,"0")}`}if(t==="MONTHLY"){let c=s+n,d=r+Math.floor((c-1)/12),u=(c-1)%12+1,a=new Date(d,u,0).getDate(),o=Math.min(l,a);return`${d}-${String(u).padStart(2,"0")}-${String(o).padStart(2,"0")}`}return t==="YEARLY"?`${r+n}-${String(s).padStart(2,"0")}-${String(l).padStart(2,"0")}`:e}var vt=`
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
`;function Lt(e){if(typeof CSSStyleSheet<"u"&&"replaceSync"in CSSStyleSheet.prototype){let t=new CSSStyleSheet;return t.replaceSync(vt+e),t}return null}function It(e){let t=document.createElement("style");return t.textContent=vt+e,t}function T(e,t){let n=Lt(t);n?e.adoptedStyleSheets=[n]:e.prepend(It(t))}var E,C,J,Z=class extends HTMLElement{constructor(){super();S(this,C);S(this,E,void 0);this.attachShadow({mode:"open"})}connectedCallback(){let n=this.shadowRoot;T(n,`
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
    `,F(this,E,document.createElement("input")),D(this,E).type="file",D(this,E).accept=".csv,.ics,text/csv,text/calendar",D(this,E).setAttribute("aria-hidden","true"),D(this,E).tabIndex=-1,Object.assign(D(this,E).style,{position:"absolute",opacity:"0",pointerEvents:"none"}),this.append(D(this,E)),this.setAttribute("role","button"),this.setAttribute("tabindex","0"),this.addEventListener("dragover",r=>{r.preventDefault(),this.toggleAttribute("drag",!0)}),this.addEventListener("dragleave",()=>this.toggleAttribute("drag",!1)),this.addEventListener("drop",r=>{r.preventDefault(),this.toggleAttribute("drag",!1),w(this,C,J).call(this,r.dataTransfer?.files)}),this.addEventListener("click",()=>D(this,E).click()),this.addEventListener("keydown",r=>{(r.key==="Enter"||r.key===" ")&&(r.preventDefault(),D(this,E).click())}),D(this,E).addEventListener("change",()=>w(this,C,J).call(this,D(this,E).files??void 0))}};E=new WeakMap,C=new WeakSet,J=function(n){if(n)for(let r of n){let s=new FileReader;s.onload=()=>{this.dispatchEvent(new CustomEvent("rv-file",{bubbles:!0,composed:!0,detail:{name:r.name,text:s.result}}))},s.readAsText(r)}};var tt=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"})}connectedCallback(){T(this.shadowRoot,`
      :host { display: block; }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 1.25rem;
      }
    `),this.shadowRoot.innerHTML+='<div class="grid" role="list"><slot></slot></div>'}},R,et,P=class extends HTMLElement{constructor(){super();S(this,R);this.attachShadow({mode:"open"})}set data(n){this.setAttribute("name",n.label),this.setAttribute("cadence",n.cadence),this.setAttribute("toll",String(n.amount))}connectedCallback(){w(this,R,et).call(this)}attributeChangedCallback(){this.isConnected&&w(this,R,et).call(this)}};R=new WeakSet,et=function(){let n=this.shadowRoot,r=this.getAttribute("name")??"Unknown",s=this.getAttribute("cadence")??"?",l=this.getAttribute("next")??"",c=parseFloat(this.getAttribute("toll")??"0"),d=this.getAttribute("toll-unit")??"$",u=parseFloat(this.getAttribute("stability")??"1"),a=this.getAttribute("explain")??"",o=this.id||r,i=u>=.8,g=i?"stable":"irregular",p=i?"var(--rv-accent)":"var(--rv-amber)",m=d==="$"?`$${c.toFixed(2)}/yr`:`${c} ${d}`,f=l?new Intl.DateTimeFormat("en-US",{year:"numeric",month:"short",day:"numeric"}).format(new Date(l.slice(0,10)+"T00:00:00")):"unknown";T(n,`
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
      <article role="listitem" aria-label="${b(r)} \u2014 ${s}">
        <div class="stone">
          <h3 class="name">${b(r)}</h3>
          <p class="cadence">${b(s)}</p>
        </div>
        <div class="body">
          <dl>
            <div class="row">
              <dt>Next rising</dt>
              <dd>${b(f)}</dd>
            </div>
            <div class="row">
              <dt>Annual toll</dt>
              <dd class="toll-value">${b(m)}</dd>
            </div>
            <div class="row">
              <dt>Stability</dt>
              <dd><span class="stability-badge">${b(g)}</span></dd>
            </div>
          </dl>
          ${a?`<p class="explain">${b(a)}</p>`:""}
        </div>
        <div class="actions">
          <button class="btn-lay" data-key="${b(o)}">Lay to rest</button>
          <button class="btn-keep" data-key="${b(o)}">Still alive \u2014 keep</button>
        </div>
      </article>
    `,n.querySelector(".btn-lay")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-lay-to-rest",{bubbles:!0,composed:!0,detail:{key:o}}))}),n.querySelector(".btn-keep")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:o}}))})},P.observedAttributes=["name","cadence","next","toll","toll-unit","stability","explain"];var M,nt,G=class extends HTMLElement{constructor(){super();S(this,M);this.attachShadow({mode:"open"})}connectedCallback(){w(this,M,nt).call(this)}attributeChangedCallback(){this.isConnected&&w(this,M,nt).call(this)}};M=new WeakSet,nt=function(){let n=this.shadowRoot,r=this.getAttribute("label")??"",s=this.getAttribute("date")??"",l="";if(s){let c=new Date(s.slice(0,10)+"T00:00:00").getTime()-Date.now(),d=Math.ceil(c/864e5);l=d>0?`in ${d} day${d===1?"":"s"}`:d===0?"today":"past due"}T(n,`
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
      ${l?`<span class="count" aria-label="next occurrence">${b(l)}</span>`:""}
    `},G.observedAttributes=["date","label"];var L,I,at,rt=class extends HTMLElement{constructor(){super();S(this,I);S(this,L,[]);this.attachShadow({mode:"open"})}set weekData(n){F(this,L,n),this.isConnected&&w(this,I,at).call(this)}connectedCallback(){w(this,I,at).call(this)}};L=new WeakMap,I=new WeakSet,at=function(){let n=this.shadowRoot,r=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],s=new Map;for(let a of D(this,L))s.set(`${a.day}-${a.hour}`,{label:a.label,count:a.count});T(n,`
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
    `);let l='<tr><th scope="col" class="hour-label"></th>';for(let a of r)l+=`<th scope="col">${a}</th>`;l+="</tr>";let c="";for(let a=0;a<24;a++){let o=`${String(a).padStart(2,"0")}:00`;c+=`<tr><th scope="row" class="hour-label">${o}</th>`;for(let i=0;i<7;i++){let g=s.get(`${i}-${a}`),p=g?Math.min(g.count,4):0,m=p>=2?'data-rattle="1"':"",f=g?`title="${b(g.label)}"`:"";c+=`<td class="cell" data-count="${p}" ${m} ${f} ${g?'tabindex="0"':'tabindex="-1"'} role="gridcell" aria-label="${b(g?.label??"")}"></td>`}c+="</tr>"}let d=[...s.entries()].sort(([a],[o])=>a.localeCompare(o)),u="";d.length>0&&(u=`
        <table class="text-table" aria-label="Meeting schedule text table">
          <caption>Schedule</caption>
          <thead><tr><th>Day</th><th>Hour</th><th>Meeting</th><th>Count</th></tr></thead>
          <tbody>${d.map(([o,i])=>{let[g,p]=o.split("-").map(Number);return`<tr><td>${r[g]}</td><td>${String(p).padStart(2,"0")}:00</td><td>${b(i.label)}</td><td>${i.count}</td></tr>`}).join("")}</tbody>
        </table>`),n.innerHTML=`
      <table role="grid" aria-label="Weekly meeting heatmap">
        <thead>${l}</thead>
        <tbody>${c}</tbody>
      </table>
      ${u}
    `};var N,Y,ot,st=class extends HTMLElement{constructor(){super();S(this,Y);S(this,N,[]);this.attachShadow({mode:"open"})}set chartData(n){F(this,N,n),this.isConnected&&w(this,Y,ot).call(this)}connectedCallback(){w(this,Y,ot).call(this)}};N=new WeakMap,Y=new WeakSet,ot=function(){let n=this.shadowRoot,r=D(this,N).slice(0,8),s=Math.max(...r.map(d=>d.value),1);T(n,`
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
    `);let l=r.map(d=>{let u=d.value/s*100;return`
        <div class="bar-wrap">
          <div class="bar" role="img" aria-label="${b(d.label)}: ${d.value}"
               style="height:${u}%"></div>
          <span class="week-label">${b(d.week)}</span>
        </div>`}).join(""),c=r.map(d=>`<tr><td>${b(d.week)}</td><td>${b(d.label)}</td><td>${d.value}</td></tr>`).join("");n.innerHTML=`
      <div class="chart" role="img" aria-label="8-week load chart">${l}</div>
      <table class="text-table" aria-label="Load chart data">
        <caption>Weekly load</caption>
        <thead><tr><th>Week</th><th>Label</th><th>Value</th></tr></thead>
        <tbody>${c}</tbody>
      </table>
    `};var O,it,K=class extends HTMLElement{constructor(){super();S(this,O);this.attachShadow({mode:"open"})}connectedCallback(){w(this,O,it).call(this)}attributeChangedCallback(){this.isConnected&&w(this,O,it).call(this)}};O=new WeakSet,it=function(){let n=this.shadowRoot,r=this.getAttribute("name")??"this subscription",s=this.getAttribute("next-date")??"",l=this.getAttribute("typical-amount")??"",c=this.getAttribute("series-key")??r,d=s?new Intl.DateTimeFormat("en-US",{year:"numeric",month:"long",day:"numeric"}).format(new Date(s.slice(0,10)+"T00:00:00")):"unknown";T(n,`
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
      <p class="sub">Next charge: ${b(d)}${l?` \xB7 $${b(l)}`:""}</p>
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
    `,n.getElementById("confirm-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-confirmed-lay",{bubbles:!0,composed:!0,detail:{key:c}}))}),n.getElementById("keep-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:c}}))}),n.getElementById("ics-btn")?.addEventListener("click",()=>{let u=Nt(r,s||new Date().toISOString().slice(0,10));this.dispatchEvent(new CustomEvent("rv-ics-download",{bubbles:!0,composed:!0,detail:{key:c,icsText:u}}));let a=new Blob([u],{type:"text/calendar"}),o=URL.createObjectURL(a),i=document.createElement("a");i.href=o,i.download=`${c.replace(/\s+/g,"-")}-reminder.ics`,i.click(),URL.revokeObjectURL(o)})},K.observedAttributes=["name","next-date","typical-amount","series-key"];function b(e){return String(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Nt(e,t){let n=new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z",r=t.replace(/-/g,"");return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//EN","BEGIN:VEVENT",`UID:revenant-${n}@revenant`,`DTSTAMP:${n}`,`DTSTART;VALUE=DATE:${r}`,`SUMMARY:Check: ${e} cancelled?`,"BEGIN:VALARM","TRIGGER:-P1D","ACTION:DISPLAY",`DESCRIPTION:Verify ${e} cancellation`,"END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function lt(){customElements.get("rv-dropzone")||customElements.define("rv-dropzone",Z),customElements.get("rv-crypt")||customElements.define("rv-crypt",tt),customElements.get("rv-grave")||customElements.define("rv-grave",P),customElements.get("rv-rising")||customElements.define("rv-rising",G),customElements.get("rv-haunted-week")||customElements.define("rv-haunted-week",rt),customElements.get("rv-load-chart")||customElements.define("rv-load-chart",st),customElements.get("rv-lay-to-rest")||customElements.define("rv-lay-to-rest",K)}function Q(e){if(!e)return"";let t=e.trim();t=t.replace(/\s*\[[^\]]*\]\s*/g," ");let n="fwd|fw|re|updated|new|urgent|follow\\s*up|action|closed";return t=t.replace(new RegExp(`^\\s*(${n}):\\s*`,"i"),""),t=t.replace(/\s*(#\d+|[A-Z]+-\d+|TICKET[-:]?\d+)\s*/g," "),t=t.toLowerCase(),t=t.replace(/\s+/g," "),t.trim()}function Yt(){let e=a=>String(a).padStart(2,"0");function t(a,o,i,g,p){return`${a}${e(o)}${e(i)}T${e(g)}${e(p)}00`}let n=new Date,r=n.getFullYear(),s=n.getMonth()+1,l=n.getDate();function c(a,o){let i=new Date(r,s-1,l-a),g=(i.getDay()-o+7)%7;return i.setDate(i.getDate()-g),[i.getFullYear(),i.getMonth()+1,i.getDate()]}function d(a,o,i,g){let p=["BEGIN:VEVENT",`SUMMARY:${a}`,`DTSTART:${o}`,`DTEND:${i}`];return g&&p.push(`RRULE:${g}`),p.push("END:VEVENT"),p.join(`
`)}let u=[];{let[a,o,i]=c(335,1);u.push(d("Daily Stand-up",t(a,o,i,9,30),t(a,o,i,9,45),"FREQ=WEEKLY;BYDAY=MO"))}{let[a,o,i]=c(305,2);u.push(d("Standup Tuesday",t(a,o,i,9,30),t(a,o,i,9,45),"FREQ=WEEKLY;BYDAY=TU"))}{let[a,o,i]=c(305,3);u.push(d("Standup Wednesday",t(a,o,i,9,30),t(a,o,i,9,45),"FREQ=WEEKLY;BYDAY=WE"))}{let[a,o,i]=c(305,1);u.push(d("Weekly Sync",t(a,o,i,10,0),t(a,o,i,11,0),"FREQ=WEEKLY;BYDAY=MO"))}{let[a,o,i]=c(245,2);u.push(d("Design Review",t(a,o,i,11,0),t(a,o,i,12,0),"FREQ=WEEKLY;BYDAY=TU"))}{let[a,o,i]=c(210,1);u.push(d("Sprint Planning",t(a,o,i,14,0),t(a,o,i,15,30),"FREQ=WEEKLY;BYDAY=MO;INTERVAL=2"))}{let[a,o,i]=c(245,4);u.push(d("1:1 Check-in",t(a,o,i,11,0),t(a,o,i,11,30),"FREQ=WEEKLY;BYDAY=TH"))}{let[a,o,i]=c(305,4);u.push(d("Standup Thursday",t(a,o,i,9,30),t(a,o,i,9,45),"FREQ=WEEKLY;BYDAY=TH"))}{let[a,o,i]=c(305,5);u.push(d("Standup Friday",t(a,o,i,9,30),t(a,o,i,9,45),"FREQ=WEEKLY;BYDAY=FR"))}{let[a,o,i]=c(182,4);u.push(d("Architecture Review",t(a,o,i,14,0),t(a,o,i,15,0),"FREQ=WEEKLY;BYDAY=TH;INTERVAL=2"))}{let[a,o,i]=c(154,5);u.push(d("Team Retro",t(a,o,i,15,0),t(a,o,i,16,0),"FREQ=WEEKLY;BYDAY=FR;INTERVAL=2"))}{let a=s-4<=0?s-4+12:s-4,o=s-4<=0?r-1:r,g=(2-new Date(o,a-1,1).getDay()+7)%7,p=new Date(o,a-1,1+g);u.push(d("Monthly All-Hands",t(p.getFullYear(),p.getMonth()+1,p.getDate(),16,0),t(p.getFullYear(),p.getMonth()+1,p.getDate(),17,0),"FREQ=MONTHLY;BYDAY=1TU"))}{let[a,o,i]=c(90,3);u.push(d("Quarterly Review",t(a,o,i,13,0),t(a,o,i,15,0),"FREQ=MONTHLY;INTERVAL=3"))}{let[a,o,i]=c(182,3);u.push(d("Project Deep-dive",t(a,o,i,13,0),t(a,o,i,14,0),"FREQ=WEEKLY;BYDAY=WE"))}{let[a,o,i]=c(365,3);u.push(d("Legacy Checkpoint",t(a,o,i,13,0),t(a,o,i,13,30),"FREQ=WEEKLY;BYDAY=WE"))}return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Revenant//EN","CALSCALE:GREGORIAN",...u,"END:VCALENDAR"].join(`
`)}var xt=Yt();lt();var ct=new Set,Ot=e=>{if(!e)return 9;let t=e.indexOf("T");if(t!==-1){let r=parseInt(e.slice(t+1,t+3),10);return isNaN(r)?9:r}let n=e.indexOf(" ");if(n!==-1){let r=parseInt(e.slice(n+1,n+3),10);return isNaN(r)?9:r}return 9},Ft=(e,t)=>{let n=l=>{let c=l.replace(/Z$/i,"");return c.length>=15&&c[8]==="T"?`${c.slice(0,4)}-${c.slice(4,6)}-${c.slice(6,8)}T${c.slice(9,11)}:${c.slice(11,13)}:${c.slice(13,15)}`:c.replace(" ","T")},r=new Date(n(e)).getTime(),s=new Date(n(t)).getTime();return isNaN(r)||isNaN(s)?60:Math.max(1,Math.round((s-r)/6e4))};function Et(e,t){let n=_(t),r=new Date().toISOString().slice(0,10),s=$(r,-365),l=$(r,56),c=new Map,d=new Map,u=[],a=[];for(let m of n){if(m.allDay||!m.summary)continue;let f=m.duration||60;m.dtstart&&m.dtend&&(f=Ft(m.dtstart,m.dtend));let h=Q(m.summary);if(c.has(h)||(c.set(h,Ot(m.dtstart??"")),d.set(h,f)),m.rrule){let y=m.dtstart?m.dtstart.slice(0,10):m.dtstart,v={...m,dtstart:y},k=X(v,s,l);for(let x of k)u.push({key:h,label:m.summary,date:x,amount:f,unit:"minutes",source:"from RRULE"})}else m.dtstart&&m.dtstart.slice(0,10)>=s&&m.dtstart.slice(0,10)<=l&&a.push({key:h,label:m.summary,date:m.dtstart.slice(0,10),amount:f,unit:"minutes",source:"detected from repeats"})}let o=z(V(u),Q).series,i=z(V(a),Q).series,g=m=>f=>({...f,source:m,startHour:c.get(f.key)??9,durationMins:d.get(f.key)??60,annualToll:f.annualToll/60}),p=[...o.map(g("from RRULE")),...i.map(g("detected from repeats"))].sort((m,f)=>f.annualToll-m.annualToll);Dt(p,r)}function Dt(e,t){let n=document.getElementById("app");if(!n)return;if(!e.length){n.innerHTML='<p>No recurring meetings found.</p><button id="back">Back</button>',document.getElementById("back")?.addEventListener("click",dt);return}let r=e.filter(m=>!ct.has(m.key)).reduce((m,f)=>m+f.annualToll,0).toFixed(1),s=m=>new Intl.DateTimeFormat("en-US",{year:"numeric",month:"short",day:"numeric"}).format(new Date(m+"T00:00:00Z")),l=e.map(m=>{let f=ct.has(m.key),h=k=>k.replace(/"/g,"&quot;"),y=m.source==="from RRULE"?"RRULE":"detected",v=f?"kept":"";return`<rv-grave data-key="${m.key}" name="${h(m.label)}"
        cadence="${m.cadence}" next="${s(m.nextDate)}"
        toll="${m.annualToll.toFixed(1)}" toll-unit="hrs/yr"
        stability="${m.stability.toFixed(2)}" explain="${h(m.explain)}"
        source="${y}" class="${v}"></rv-grave>`}).join(""),c=[];for(let m=0;m<8;m++){let f=$(t,m*7),h=$(f,6),y=0;for(let v of e)for(let k of v.dates)k>=f&&k<=h&&(y+=v.durationMins/60);c.push({week:f.slice(5),value:Math.round(y*10)/10,label:`${Math.round(y*10)/10} hrs`})}let d=new Date(t+"T00:00:00Z"),u=d.getUTCDay(),a=u===0?-6:1-u,o=new Date(d);o.setUTCDate(d.getUTCDate()+a);let i=new Date(o);i.setUTCDate(o.getUTCDate()+7);let g=[],p=new Map;for(let m of e){let f=m.startHour,h=Math.max(1,Math.ceil(m.durationMins/60));for(let y of m.dates){let v=new Date(y+"T00:00:00Z");if(v<o||v>=i)continue;let k=v.getUTCDay();for(let x=0;x<h;x++){let ut=(f+x)%24,mt=`${k}-${ut}`,pt=p.get(mt)??{label:m.label,count:0};p.set(mt,{label:pt.label,count:pt.count+1})}}}for(let[m,f]of p){let[h,y]=m.split("-").map(Number);g.push({day:h,hour:y,label:f.label,count:f.count})}n.innerHTML=`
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
    <rv-crypt>${l}</rv-crypt>
    <button id="back">Back</button>
  `,document.querySelector("#load-chart").chartData=c,document.querySelector("#haunted-week").weekData=g,document.getElementById("back")?.addEventListener("click",dt),document.querySelectorAll("rv-grave").forEach(m=>{m.addEventListener("click",()=>{let f=e.find(h=>h.key===m.getAttribute("data-key"));f&&Bt(f,e,t)})})}function Bt(e,t,n){let r=document.getElementById("lay-to-rest-dialog"),s=document.getElementById("dialog-series-name"),l=document.getElementById("dialog-drafts"),c=document.getElementById("dialog-keep");s&&(s.textContent=e.label);let d=e.annualToll.toFixed(1),u=[{title:"End the series",text:`Hi, cancel ${e.label}. It takes ${d} hrs/yr.`},{title:"Biweekly",text:`Move ${e.label} to biweekly? Save ${d} hrs/yr.`},{title:"Make optional",text:`${e.label} optional? Currently ${d} hrs/yr.`}];l&&(l.innerHTML=u.map(a=>`
      <div class="draft">
        <div class="draft-title">${a.title}</div>
        <div class="draft-text">${a.text}</div>
        <button class="copy-btn" data-text="${a.text.replace(/"/g,"&quot;")}">Copy</button>
      </div>
    `).join(""),document.querySelectorAll(".copy-btn").forEach(a=>{a.addEventListener("click",()=>{let o=a.getAttribute("data-text");navigator.clipboard.writeText(o).catch(()=>{let i=document.createElement("textarea");i.value=o,document.body.appendChild(i),i.select(),document.execCommand("copy"),document.body.removeChild(i)}),a.textContent="Copied!",setTimeout(()=>{a.textContent="Copy"},2e3)})})),c&&(c.onclick=()=>{ct.add(e.key),r?.classList.remove("active"),Dt(t,n)}),document.getElementById("dialog-close").onclick=()=>r?.classList.remove("active"),r?.classList.add("active")}function dt(){let e=document.getElementById("app");e&&(e.innerHTML=`
    <rv-dropzone id="dz">Drop an .ics calendar export or click to upload</rv-dropzone>
    <button id="sample-btn">Try the sample</button>
  `,document.querySelector("#dz")?.addEventListener("rv-file",t=>Et(t.detail.name,t.detail.text)),document.getElementById("sample-btn")?.addEventListener("click",()=>Et("sample.ics",xt)))}dt();
