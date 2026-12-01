var _=(t,e,n)=>{if(!e.has(t))throw TypeError("Cannot "+n)};var w=(t,e,n)=>(_(t,e,"read from private field"),n?n.call(t):e.get(t)),S=(t,e,n)=>{if(e.has(t))throw TypeError("Cannot add the same private member more than once");e instanceof WeakSet?e.add(t):e.set(t,n)},F=(t,e,n,r)=>(_(t,e,"write to private field"),r?r.call(t,n):e.set(t,n),n);var D=(t,e,n)=>(_(t,e,"access private method"),n);var $t=[31,28,31,30,31,30,31,31,30,31,30,31];function A(t){return t%4===0&&t%100!==0||t%400===0}function B(t,e){return e===1&&A(t)?29:$t[e]}function U(t){let[e,n,r]=t.split("-").map(Number),a=0;if(e>=1970)for(let o=1970;o<e;o++)a+=A(o)?366:365;else for(let o=e;o<1970;o++)a-=A(o)?366:365;for(let o=0;o<n-1;o++)a+=B(e,o);return a+=r,a}function ft(t){let e=1970,n=t;if(n>=0)for(;n>0;){let o=A(e)?366:365;if(n>=o)n-=o,e++;else break}else for(;n<0;){e--;let o=A(e)?366:365;n+=o}let r=0;for(;r<12&&n>B(e,r);)n-=B(e,r),r++;let a=n;return`${e}-${String(r+1).padStart(2,"0")}-${String(a).padStart(2,"0")}`}function $(t,e){return ft(U(t)+e)}function H(t,e){let[n,r,a]=t.split("-").map(Number),o=r+e,s=n;for(;o>12;)o-=12,s++;for(;o<1;)o+=12,s--;let i=B(s,o-1),d=Math.min(a,i);return`${s}-${String(o).padStart(2,"0")}-${String(d).padStart(2,"0")}`}function V(t,e){return U(e)-U(t)}function W(t,e){let n={};for(let r of t)e?.has(r.key)||(n[r.key]||(n[r.key]=[]),n[r.key].push(r));return n}var Tt=[{name:"weekly",periodDays:7,tolerance:1},{name:"biweekly",periodDays:14,tolerance:1},{name:"fourweekly",periodDays:28,tolerance:2},{name:"monthly",periodDays:30,tolerance:3,monthStep:1},{name:"quarterly",periodDays:91,tolerance:4,monthStep:3},{name:"yearly",periodDays:365,tolerance:5,monthStep:12}];function At(t,e){if(t.length<2)return 0;if(e.monthStep){let n=1;for(let r=1;r<t.length;r++){let a=H(t[0],e.monthStep*r);Math.abs(V(a,t[r]))<=e.tolerance&&n++}return n/t.length}else{let n=[];for(let a=1;a<t.length;a++)n.push(V(t[a-1],t[a]));let r=0;for(let a of n)Math.abs(a-e.periodDays)<=e.tolerance&&r++;return r/n.length}}function Ct(t,e){if(t.length===0)return"";let n=t[t.length-1];return e.monthStep?H(t[0],e.monthStep*t.length):$(n,e.periodDays)}function Mt(t){if(t.length===0)return 0;if(t.every(a=>a===t[0]))return 1;let e=t.reduce((a,o)=>a+o,0)/t.length,n=t.reduce((a,o)=>a+(o-e)**2,0)/t.length,r=Math.sqrt(n);return r===0?1:e===0?0:Math.max(0,1-r/e)}function Rt(t){return[...t].sort()}function bt(t){if(t.length<2)return null;let e=Rt(t.map(l=>l.date)),n=t.sort((l,m)=>l.date.localeCompare(m.date)).map(l=>l.amount),r=null;for(let l of Tt){let m=At(e,l);m>=.75&&(!r||m>r.regularity)&&(r={cfg:l,regularity:m})}if(!r)return null;let a=r.cfg,o=Math.min(...n),s=Math.max(...n),i=(o+s)/2,d=a.name==="weekly"?52:a.name==="biweekly"?26:a.name==="fourweekly"?13:a.name==="monthly"?12:a.name==="quarterly"?4:1;return{key:t[0].key,label:t[0].label,cadence:a.name,dates:e,amounts:n,regularity:r.regularity,nextDate:Ct(e,a),typicalAmount:i,firstAmount:n[0],lastAmount:n[n.length-1],periodsPerYear:d,annualToll:i*d,stability:Mt(n),explain:`rose ${e.length} times, every ${a.name} (\xB1${a.tolerance} days), ${Math.round(r.regularity*100)}% regular`}}function z(t,e){let n=[],r=[],a=[];for(let[o,s]of Object.entries(t)){if(s.length<2){a.push(o);continue}let i=bt(s);i?n.push(i):r.push(o)}return{series:n,skipped:r,singles:a}}function vt(t){let e=t.split(/\r?\n/),n=[],r="";for(let a of e)a.match(/^[ \t]/)&&r?r+=a.slice(1):(r&&n.push(r),r=a);return r&&n.push(r),n}function Z(t){let e=vt(t),n=[],r=null,a=!1;for(let o of e){let[s,...i]=o.split(":"),d=i.join(":"),l=s.split(";")[0];if(l==="BEGIN"&&d==="VEVENT")a=!0,r={};else if(l==="END"&&d==="VEVENT")r&&r.status!=="CANCELLED"&&n.push(r),r=null,a=!1;else if(a&&r)if(l==="SUMMARY")r.summary=d;else if(l==="DTSTART"){let m=/^\d{8}$/.test(d);r.dtstart=j(d),r.allDay=m}else if(l==="DTEND")r.dtend=j(d);else if(l==="DURATION"){let m=d.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);if(m){let p=parseInt(m[1]||"0")*60,c=parseInt(m[2]||"0"),u=parseInt(m[3]||"0")/60;r.duration=p+c+u}}else if(l==="RRULE")r.rrule=d;else if(l==="EXDATE"){r.exdate||(r.exdate=[]);let m=d.split(",").map(j);r.exdate.push(...m)}else l==="STATUS"&&(r.status=d.toUpperCase())}return n}function j(t){if(t.length===8)return`${t.slice(0,4)}-${t.slice(4,6)}-${t.slice(6,8)}`;if(t.includes("T")){let[e,n]=t.split("T"),r=n.replace("Z","").slice(0,6);return`${e.slice(0,4)}-${e.slice(4,6)}-${e.slice(6,8)} ${r.slice(0,2)}:${r.slice(2,4)}`}return t}function J(t,e,n){if(!t.rrule)return t.dtstart>=e&&t.dtstart<=n?[t.dtstart]:[];let r=It(t.rrule);if(!r)return[t.dtstart].filter(g=>g>=e&&g<=n);let a=[],o=r.freq||"DAILY",s=r.count,i=r.until,d=r.interval||1,l=r.byday||[],m=r.bymonthday||[],p=o==="WEEKLY"&&l.length>1;if(o==="MONTHLY"&&l.length>0&&l.some(g=>/^[+-]?\d+/.test(g))){let[g,h]=t.dtstart.split("-").map(Number);for(let b=0;b<(s??2e3);b++){for(let E of l){let k=Lt(g,h,E);if(k){if(k>(i??n)||k>n)break;k>=t.dtstart&&k>=e&&a.push(k)}}if(h+=d,h>12&&(g+=Math.floor((h-1)/12),h=(h-1)%12+1),`${g}-${String(h).padStart(2,"0")}-01`>n)break}return a.filter(b=>!t.exdate?.includes(b)).sort()}let u=t.dtstart,f=0,v=s??2e3;for(;f<v&&!(u>(i??n)||u>n);){let g=l.length===0||Nt(u,l),h=m.length===0||m.includes(parseInt(u.slice(8,10),10)),b=(()=>{if(o!=="WEEKLY"||d===1)return!0;let E=ht(t.dtstart),k=ht(u);return Math.floor((k-E)/7)%d===0})();g&&h&&b&&(f++,u>=e&&a.push(u)),u=p?yt(u,"DAILY",1):yt(u,o,d)}return a.filter(g=>!t.exdate?.includes(g)).sort()}function ht(t){let[e,n,r]=t.split("-").map(Number);return Math.floor(new Date(e,n-1,r).getTime()/864e5)}function It(t){let e={};for(let n of t.split(";")){let[r,a]=n.split("=");r&&a&&(e[r.toUpperCase()]=a)}return{freq:e.FREQ,interval:e.INTERVAL?parseInt(e.INTERVAL):void 0,count:e.COUNT?parseInt(e.COUNT):void 0,until:e.UNTIL?j(e.UNTIL):void 0,byday:e.BYDAY?e.BYDAY.split(","):[],bymonthday:e.BYMONTHDAY?e.BYMONTHDAY.split(",").map(Number):[]}}function Lt(t,e,n){let r=["MO","TU","WE","TH","FR","SA","SU"],a=n.match(/^([+-]?\d+)([A-Z]{2})$/i);if(!a)return null;let o=parseInt(a[1],10),s=a[2].toUpperCase(),i=r.indexOf(s);if(i===-1)return null;if(o>0){let d=new Date(t,e-1,1),p=1+((i===6?0:i+1)-d.getDay()+7)%7+(o-1)*7,c=new Date(t,e,0).getDate();return p>c?null:`${t}-${String(e).padStart(2,"0")}-${String(p).padStart(2,"0")}`}else{let d=new Date(t,e,0).getDate(),l=new Date(t,e-1,d),m=i===6?0:i+1,p=(l.getDay()-m+7)%7,c=d-p+(o+1)*7;return c<1?null:`${t}-${String(e).padStart(2,"0")}-${String(c).padStart(2,"0")}`}}function Nt(t,e){let n=["MO","TU","WE","TH","FR","SA","SU"],a=(new Date(t+"T00:00:00").getDay()+6)%7;return e.some(o=>o.replace(/^[+-]?\d+/,"").toUpperCase()===n[a])}function yt(t,e,n){let[r,a,o]=t.split("-").map(Number);if(e==="DAILY"){let s=new Date(r,a-1,o+n);return`${s.getFullYear()}-${String(s.getMonth()+1).padStart(2,"0")}-${String(s.getDate()).padStart(2,"0")}`}if(e==="WEEKLY"){let s=new Date(r,a-1,o+7*n);return`${s.getFullYear()}-${String(s.getMonth()+1).padStart(2,"0")}-${String(s.getDate()).padStart(2,"0")}`}if(e==="MONTHLY"){let s=a+n,i=r+Math.floor((s-1)/12),d=(s-1)%12+1,l=new Date(i,d,0).getDate(),m=Math.min(o,l);return`${i}-${String(d).padStart(2,"0")}-${String(m).padStart(2,"0")}`}return e==="YEARLY"?`${r+n}-${String(a).padStart(2,"0")}-${String(o).padStart(2,"0")}`:t}var Et=`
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
`;function Yt(t){if(typeof CSSStyleSheet<"u"&&"replaceSync"in CSSStyleSheet.prototype){let e=new CSSStyleSheet;return e.replaceSync(Et+t),e}return null}function Ot(t){let e=document.createElement("style");return e.textContent=Et+t,e}function T(t,e){let n=Yt(e);n?t.adoptedStyleSheets=[n]:t.prepend(Ot(e))}var x,C,et,tt=class extends HTMLElement{constructor(){super();S(this,C);S(this,x,void 0);this.attachShadow({mode:"open"})}connectedCallback(){let n=this.shadowRoot;T(n,`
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
    `,F(this,x,document.createElement("input")),w(this,x).type="file",w(this,x).accept=".csv,.ics,text/csv,text/calendar",w(this,x).setAttribute("aria-hidden","true"),w(this,x).tabIndex=-1,Object.assign(w(this,x).style,{position:"absolute",opacity:"0",pointerEvents:"none"}),this.append(w(this,x)),this.setAttribute("role","button"),this.setAttribute("tabindex","0"),this.addEventListener("dragover",r=>{r.preventDefault(),this.toggleAttribute("drag",!0)}),this.addEventListener("dragleave",()=>this.toggleAttribute("drag",!1)),this.addEventListener("drop",r=>{r.preventDefault(),this.toggleAttribute("drag",!1),D(this,C,et).call(this,r.dataTransfer?.files)}),this.addEventListener("click",()=>w(this,x).click()),this.addEventListener("keydown",r=>{(r.key==="Enter"||r.key===" ")&&(r.preventDefault(),w(this,x).click())}),w(this,x).addEventListener("change",()=>D(this,C,et).call(this,w(this,x).files??void 0))}};x=new WeakMap,C=new WeakSet,et=function(n){if(n)for(let r of n){let a=new FileReader;a.onload=()=>{this.dispatchEvent(new CustomEvent("rv-file",{bubbles:!0,composed:!0,detail:{name:r.name,text:a.result}}))},a.readAsText(r)}};var nt=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"})}connectedCallback(){T(this.shadowRoot,`
      :host { display: block; }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 1.25rem;
      }
    `),this.shadowRoot.innerHTML+='<div class="grid" role="list"><slot></slot></div>'}},M,rt,P=class extends HTMLElement{constructor(){super();S(this,M);this.attachShadow({mode:"open"})}set data(n){this.setAttribute("name",n.label),this.setAttribute("cadence",n.cadence),this.setAttribute("toll",String(n.amount))}connectedCallback(){D(this,M,rt).call(this)}attributeChangedCallback(){this.isConnected&&D(this,M,rt).call(this)}};M=new WeakSet,rt=function(){let n=this.shadowRoot,r=this.getAttribute("name")??"Unknown",a=this.getAttribute("cadence")??"?",o=this.getAttribute("next")??"",s=parseFloat(this.getAttribute("toll")??"0"),i=this.getAttribute("toll-unit")??"$",d=parseFloat(this.getAttribute("stability")??"1"),l=this.getAttribute("explain")??"",m=this.id||r,p=d>=.8,c=p?"stable":"irregular",u=p?"var(--rv-accent)":"var(--rv-amber)",f=i==="$"?`$${s.toFixed(2)}/yr`:`${s} ${i}`,v=o?new Intl.DateTimeFormat("en-US",{year:"numeric",month:"short",day:"numeric"}).format(new Date(o.slice(0,10)+"T00:00:00")):"unknown";T(n,`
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
        background: color-mix(in srgb, ${u} 20%, transparent);
        color: ${u};
        border: 1px solid ${u};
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
      <article role="listitem" aria-label="${y(r)} \u2014 ${a}">
        <div class="stone">
          <h3 class="name">${y(r)}</h3>
          <p class="cadence">${y(a)}</p>
        </div>
        <div class="body">
          <dl>
            <div class="row">
              <dt>Next rising</dt>
              <dd>${y(v)}</dd>
            </div>
            <div class="row">
              <dt>Annual toll</dt>
              <dd class="toll-value">${y(f)}</dd>
            </div>
            <div class="row">
              <dt>Stability</dt>
              <dd><span class="stability-badge">${y(c)}</span></dd>
            </div>
          </dl>
          ${l?`<p class="explain">${y(l)}</p>`:""}
        </div>
        <div class="actions">
          <button class="btn-lay" data-key="${y(m)}">Lay to rest</button>
          <button class="btn-keep" data-key="${y(m)}">Still alive \u2014 keep</button>
        </div>
      </article>
    `,n.querySelector(".btn-lay")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-lay-to-rest",{bubbles:!0,composed:!0,detail:{key:m}}))}),n.querySelector(".btn-keep")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:m}}))})},P.observedAttributes=["name","cadence","next","toll","toll-unit","stability","explain"];var R,at,G=class extends HTMLElement{constructor(){super();S(this,R);this.attachShadow({mode:"open"})}connectedCallback(){D(this,R,at).call(this)}attributeChangedCallback(){this.isConnected&&D(this,R,at).call(this)}};R=new WeakSet,at=function(){let n=this.shadowRoot,r=this.getAttribute("label")??"",a=this.getAttribute("date")??"",o="";if(a){let s=new Date(a.slice(0,10)+"T00:00:00").getTime()-Date.now(),i=Math.ceil(s/864e5);o=i>0?`in ${i} day${i===1?"":"s"}`:i===0?"today":"past due"}T(n,`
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
      <span class="label">${y(r)}<slot></slot></span>
      ${o?`<span class="count" aria-label="next occurrence">${y(o)}</span>`:""}
    `},G.observedAttributes=["date","label"];var I,L,ot,st=class extends HTMLElement{constructor(){super();S(this,L);S(this,I,[]);this.attachShadow({mode:"open"})}set weekData(n){F(this,I,n),this.isConnected&&D(this,L,ot).call(this)}connectedCallback(){D(this,L,ot).call(this)}};I=new WeakMap,L=new WeakSet,ot=function(){let n=this.shadowRoot,r=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],a=new Map;for(let l of w(this,I))a.set(`${l.day}-${l.hour}`,{label:l.label,count:l.count});T(n,`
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
    `);let o='<tr><th scope="col" class="hour-label"></th>';for(let l of r)o+=`<th scope="col">${l}</th>`;o+="</tr>";let s="";for(let l=0;l<24;l++){let m=`${String(l).padStart(2,"0")}:00`;s+=`<tr><th scope="row" class="hour-label">${m}</th>`;for(let p=0;p<7;p++){let c=a.get(`${p}-${l}`),u=c?Math.min(c.count,4):0,f=u>=2?'data-rattle="1"':"",v=c?`title="${y(c.label)}"`:"";s+=`<td class="cell" data-count="${u}" ${f} ${v} ${c?'tabindex="0"':'tabindex="-1"'} role="gridcell" aria-label="${y(c?.label??"")}"></td>`}s+="</tr>"}let i=[...a.entries()].sort(([l],[m])=>l.localeCompare(m)),d="";i.length>0&&(d=`
        <table class="text-table" aria-label="Meeting schedule text table">
          <caption>Schedule</caption>
          <thead><tr><th>Day</th><th>Hour</th><th>Meeting</th><th>Count</th></tr></thead>
          <tbody>${i.map(([m,p])=>{let[c,u]=m.split("-").map(Number);return`<tr><td>${r[c]}</td><td>${String(u).padStart(2,"0")}:00</td><td>${y(p.label)}</td><td>${p.count}</td></tr>`}).join("")}</tbody>
        </table>`),n.innerHTML=`
      <table role="grid" aria-label="Weekly meeting heatmap">
        <thead>${o}</thead>
        <tbody>${s}</tbody>
      </table>
      ${d}
    `};var N,Y,lt,it=class extends HTMLElement{constructor(){super();S(this,Y);S(this,N,[]);this.attachShadow({mode:"open"})}set chartData(n){F(this,N,n),this.isConnected&&D(this,Y,lt).call(this)}connectedCallback(){D(this,Y,lt).call(this)}};N=new WeakMap,Y=new WeakSet,lt=function(){let n=this.shadowRoot,r=w(this,N).slice(0,8),a=Math.max(...r.map(i=>i.value),1);T(n,`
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
    `);let o=r.map(i=>{let d=i.value/a*100;return`
        <div class="bar-wrap">
          <div class="bar" role="img" aria-label="${y(i.label)}: ${i.value}"
               style="height:${d}%"></div>
          <span class="week-label">${y(i.week)}</span>
        </div>`}).join(""),s=r.map(i=>`<tr><td>${y(i.week)}</td><td>${y(i.label)}</td><td>${i.value}</td></tr>`).join("");n.innerHTML=`
      <div class="chart" role="img" aria-label="8-week load chart">${o}</div>
      <table class="text-table" aria-label="Load chart data">
        <caption>Weekly load</caption>
        <thead><tr><th>Week</th><th>Label</th><th>Value</th></tr></thead>
        <tbody>${s}</tbody>
      </table>
    `};var O,ct,K=class extends HTMLElement{constructor(){super();S(this,O);this.attachShadow({mode:"open"})}connectedCallback(){D(this,O,ct).call(this)}attributeChangedCallback(){this.isConnected&&D(this,O,ct).call(this)}};O=new WeakSet,ct=function(){let n=this.shadowRoot,r=this.getAttribute("name")??"this subscription",a=this.getAttribute("next-date")??"",o=this.getAttribute("typical-amount")??"",s=this.getAttribute("series-key")??r,i=a?new Intl.DateTimeFormat("en-US",{year:"numeric",month:"long",day:"numeric"}).format(new Date(a.slice(0,10)+"T00:00:00")):"unknown";T(n,`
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
      <h3>Lay to rest: ${y(r)}</h3>
      <p class="sub">Next charge: ${y(i)}${o?` \xB7 $${y(o)}`:""}</p>
      <fieldset>
        <legend>Cancellation checklist</legend>
        <ol>
          <li><label><input type="checkbox">Find your account in the app or website</label></li>
          <li><label><input type="checkbox">Navigate to subscriptions or billing</label></li>
          <li><label><input type="checkbox">Select <em>${y(r)}</em> and request cancellation</label></li>
          <li><label><input type="checkbox">Save the confirmation email or screenshot</label></li>
          <li><label><input type="checkbox">Check next statement to confirm no charge</label></li>
        </ol>
      </fieldset>
      <div class="actions">
        <button class="btn-ics" id="ics-btn">Download reminder .ics</button>
        <button class="btn-confirm" id="confirm-btn">Mark laid to rest</button>
        <button class="btn-keep" id="keep-btn">Still alive \u2014 keep it</button>
      </div>
    `,n.getElementById("confirm-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-confirmed-lay",{bubbles:!0,composed:!0,detail:{key:s}}))}),n.getElementById("keep-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:s}}))}),n.getElementById("ics-btn")?.addEventListener("click",()=>{let d=Ft(r,a||new Date().toISOString().slice(0,10));this.dispatchEvent(new CustomEvent("rv-ics-download",{bubbles:!0,composed:!0,detail:{key:s,icsText:d}}));let l=new Blob([d],{type:"text/calendar"}),m=URL.createObjectURL(l),p=document.createElement("a");p.href=m,p.download=`${s.replace(/\s+/g,"-")}-reminder.ics`,p.click(),URL.revokeObjectURL(m)})},K.observedAttributes=["name","next-date","typical-amount","series-key"];function y(t){return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Ft(t,e){let n=new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z",r=e.replace(/-/g,"");return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//EN","BEGIN:VEVENT",`UID:revenant-${n}@revenant`,`DTSTAMP:${n}`,`DTSTART;VALUE=DATE:${r}`,`SUMMARY:Check: ${t} cancelled?`,"BEGIN:VALARM","TRIGGER:-P1D","ACTION:DISPLAY",`DESCRIPTION:Verify ${t} cancellation`,"END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function dt(){customElements.get("rv-dropzone")||customElements.define("rv-dropzone",tt),customElements.get("rv-crypt")||customElements.define("rv-crypt",nt),customElements.get("rv-grave")||customElements.define("rv-grave",P),customElements.get("rv-rising")||customElements.define("rv-rising",G),customElements.get("rv-haunted-week")||customElements.define("rv-haunted-week",st),customElements.get("rv-load-chart")||customElements.define("rv-load-chart",it),customElements.get("rv-lay-to-rest")||customElements.define("rv-lay-to-rest",K)}function Q(t){if(!t)return"";let e=t.trim();e=e.replace(/\s*\[[^\]]*\]\s*/g," ");let n="fwd|fw|re|updated|new|urgent|follow\\s*up|action|closed";return e=e.replace(new RegExp(`^\\s*(${n}):\\s*`,"i"),""),e=e.replace(/\s*(#\d+|[A-Z]+-\d+|TICKET[-:]?\d+)\s*/g," "),e=e.toLowerCase(),e=e.replace(/\s+/g," "),e.trim()}function Bt(){let t=g=>String(g).padStart(2,"0"),e=(g,h,b,E,k)=>`${g}${t(h)}${t(b)}T${t(E)}${t(k)}00`,n=new Date,[r,a,o]=[n.getFullYear(),n.getMonth()+1,n.getDate()];function s(g,h){let b=new Date(r,a-1,o-g);return b.setDate(b.getDate()-(b.getDay()-h+7)%7),[b.getFullYear(),b.getMonth()+1,b.getDate()]}function i(g,[h,b,E],k,pt,kt,St,gt){let X=["BEGIN:VEVENT",`SUMMARY:${g}`,`DTSTART:${e(h,b,E,k,pt)}`,`DTEND:${e(h,b,E,kt,St)}`];return gt&&X.push(`RRULE:${gt}`),X.push("END:VEVENT"),X.join(`
`)}let d=a-4<=0?a+8:a-4,l=a-4<=0?r-1:r,m=new Date(l,d-1,1),p=new Date(l,d-1,1+(2-m.getDay()+7)%7),[c,u,f]=[p.getFullYear(),p.getMonth()+1,p.getDate()];return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Revenant//EN","CALSCALE:GREGORIAN",...[i("Daily Stand-up",s(335,1),9,30,9,45,"FREQ=WEEKLY;BYDAY=MO"),i("Standup Tuesday",s(305,2),9,30,9,45,"FREQ=WEEKLY;BYDAY=TU"),i("Standup Wednesday",s(305,3),9,30,9,45,"FREQ=WEEKLY;BYDAY=WE"),i("Standup Thursday",s(305,4),9,30,9,45,"FREQ=WEEKLY;BYDAY=TH"),i("Standup Friday",s(305,5),9,30,9,45,"FREQ=WEEKLY;BYDAY=FR"),i("Weekly Sync",s(305,1),10,0,11,0,"FREQ=WEEKLY;BYDAY=MO"),i("Design Review",s(245,2),11,0,12,0,"FREQ=WEEKLY;BYDAY=TU"),i("1:1 Check-in",s(245,4),11,0,11,30,"FREQ=WEEKLY;BYDAY=TH"),i("Sprint Planning",s(210,1),14,0,15,30,"FREQ=WEEKLY;BYDAY=MO;INTERVAL=2"),i("Architecture Review",s(182,4),14,0,15,0,"FREQ=WEEKLY;BYDAY=TH;INTERVAL=2"),i("Team Retro",s(154,5),15,0,16,0,"FREQ=WEEKLY;BYDAY=FR;INTERVAL=2"),i("Monthly All-Hands",[c,u,f],16,0,17,0,"FREQ=MONTHLY;BYDAY=1TU"),i("Quarterly Review",s(90,3),13,0,15,0,"FREQ=MONTHLY;INTERVAL=3"),i("Project Deep-dive",s(182,3),13,0,14,0,"FREQ=WEEKLY;BYDAY=WE"),i("Legacy Checkpoint",s(365,3),13,0,13,30,"FREQ=WEEKLY;BYDAY=WE")],"END:VCALENDAR"].join(`
`)}var xt=Bt();dt();var ut=new Set,q=t=>t.replace(/"/g,"&quot;"),Ut=t=>new Intl.DateTimeFormat("en-US",{year:"numeric",month:"short",day:"numeric"}).format(new Date(t.slice(0,10)+"T00:00:00")),Ht=t=>{let e=t.indexOf("T");if(e!==-1){let r=parseInt(t.slice(e+1,e+3),10);return isNaN(r)?9:r}let n=t.indexOf(" ");if(n!==-1){let r=parseInt(t.slice(n+1,n+3),10);return isNaN(r)?9:r}return 9},Vt=(t,e)=>{let n=o=>{let s=o.replace(/Z$/i,"");return s.length>=15&&s[8]==="T"?`${s.slice(0,4)}-${s.slice(4,6)}-${s.slice(6,8)}T${s.slice(9,11)}:${s.slice(11,13)}:${s.slice(13,15)}`:s.replace(" ","T")},r=new Date(n(t)).getTime(),a=new Date(n(e)).getTime();return isNaN(r)||isNaN(a)?60:Math.max(1,Math.round((a-r)/6e4))};function wt(t,e){let n=Z(e),r=new Date().toISOString().slice(0,10),a=$(r,-365),o=$(r,56),s=new Map,i=new Map,d=[],l=[];for(let c of n){if(c.allDay||!c.summary)continue;let u=c.duration||60;c.dtstart&&c.dtend&&(u=Vt(c.dtstart,c.dtend));let f=Q(c.summary);if(s.has(f)||(s.set(f,Ht(c.dtstart??"")),i.set(f,u)),c.rrule){let v=J({...c,dtstart:c.dtstart?.slice(0,10)??""},a,o);for(let g of v)d.push({key:f,label:c.summary,date:g,amount:u,unit:"minutes",source:"from RRULE"})}else c.dtstart&&c.dtstart.slice(0,10)>=a&&c.dtstart.slice(0,10)<=o&&l.push({key:f,label:c.summary,date:c.dtstart.slice(0,10),amount:u,unit:"minutes",source:"detected from repeats"})}let m=c=>u=>({...u,source:c,startHour:s.get(u.key)??9,durationMins:i.get(u.key)??60,annualToll:u.annualToll/60}),p=[...z(W(d),Q).series.map(m("from RRULE")),...z(W(l),Q).series.map(m("detected from repeats"))].sort((c,u)=>u.annualToll-c.annualToll);Dt(p,r)}function Dt(t,e){let n=document.getElementById("app");if(!n)return;if(!t.length){n.innerHTML='<p>No recurring meetings found.</p><button id="back">Back</button>',document.getElementById("back")?.addEventListener("click",mt);return}let r=t.filter(c=>!ut.has(c.key)).reduce((c,u)=>c+u.annualToll,0).toFixed(1),a=t.map(c=>{let u=ut.has(c.key)?"kept":"";return`<rv-grave data-key="${q(c.key)}" name="${q(c.label)}"
      cadence="${c.cadence}" next="${q(Ut(c.nextDate))}"
      toll="${c.annualToll.toFixed(1)}" toll-unit="hrs/yr"
      stability="${c.stability.toFixed(2)}" explain="${q(c.explain)}"
      class="${u}"></rv-grave>`}).join(""),o=Array.from({length:8},(c,u)=>{let f=$(e,u*7),v=$(f,6),g=0;for(let b of t)for(let E of b.dates)E>=f&&E<=v&&(g+=b.durationMins/60);let h=Math.round(g*10)/10;return{week:f.slice(5),value:h,label:`${h} hrs`}}),s=new Date(e+"T00:00:00Z"),i=s.getUTCDay(),d=new Date(s);d.setUTCDate(s.getUTCDate()+(i===0?-6:1-i));let l=new Date(d);l.setUTCDate(d.getUTCDate()+7);let m=new Map;for(let c of t){let u=Math.max(1,Math.ceil(c.durationMins/60));for(let f of c.dates){let v=new Date(f+"T00:00:00Z");if(v<d||v>=l)continue;let g=v.getUTCDay();for(let h=0;h<u;h++){let b=`${g}-${(c.startHour+h)%24}`,E=m.get(b)??{label:c.label,count:0};m.set(b,{label:E.label,count:E.count+1})}}}let p=[...m].map(([c,u])=>{let[f,v]=c.split("-").map(Number);return{day:f,hour:v,label:u.label,count:u.count}});n.innerHTML=`
    <div class="freed-hours">Potential saved: <strong>${r}</strong> hrs/year
      if laid to rest</div>
    <div class="charts-row">
      <div class="chart-container"><div class="chart-title">Weekly Load (8 weeks)</div>
        <rv-load-chart id="load-chart"></rv-load-chart></div>
      <div class="chart-container"><div class="chart-title">Haunted Week Schedule</div>
        <rv-haunted-week id="haunted-week"></rv-haunted-week></div>
    </div>
    <div class="grave-row-label">Recurring meetings</div>
    <rv-crypt>${a}</rv-crypt><button id="back">Back</button>`,document.querySelector("#load-chart").chartData=o,document.querySelector("#haunted-week").weekData=p,document.getElementById("back")?.addEventListener("click",mt),document.querySelectorAll("rv-grave").forEach(c=>{c.addEventListener("click",()=>{let u=t.find(f=>f.key===c.getAttribute("data-key"));u&&Wt(u,t,e)})})}function Wt(t,e,n){let r=document.getElementById("lay-to-rest-dialog"),a=document.getElementById("dialog-series-name"),o=document.getElementById("dialog-drafts"),s=document.getElementById("dialog-keep");a&&(a.textContent=t.label);let i=t.annualToll.toFixed(1),d=[{title:"End the series",text:`Hi, cancel ${t.label}. It takes ${i} hrs/yr.`},{title:"Biweekly",text:`Move ${t.label} to biweekly? Save ${i} hrs/yr.`},{title:"Make optional",text:`${t.label} optional? Currently ${i} hrs/yr.`}];o&&(o.innerHTML=d.map(l=>`<div class="draft"><div class="draft-title">${l.title}</div>
       <div class="draft-text">${l.text}</div>
       <button class="copy-btn" data-text="${l.text.replace(/"/g,"&quot;")}">Copy</button></div>`).join(""),document.querySelectorAll(".copy-btn").forEach(l=>{l.addEventListener("click",()=>{let m=l.getAttribute("data-text");navigator.clipboard.writeText(m).catch(()=>{let p=document.createElement("textarea");p.value=m,document.body.appendChild(p),p.select(),document.execCommand("copy"),document.body.removeChild(p)}),l.textContent="Copied!",setTimeout(()=>{l.textContent="Copy"},2e3)})})),s&&(s.onclick=()=>{ut.add(t.key),r?.classList.remove("active"),Dt(e,n)}),document.getElementById("dialog-close").onclick=()=>r?.classList.remove("active"),r?.classList.add("active")}function mt(){let t=document.getElementById("app");t&&(t.innerHTML=`
    <rv-dropzone id="dz">Drop an .ics calendar export or click to upload</rv-dropzone>
    <button id="sample-btn">Try the sample</button>`,document.querySelector("#dz")?.addEventListener("rv-file",e=>wt(e.detail.name,e.detail.text)),document.getElementById("sample-btn")?.addEventListener("click",()=>wt("sample.ics",xt)))}mt();
