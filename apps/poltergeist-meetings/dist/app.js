var _=(t,e,n)=>{if(!e.has(t))throw TypeError("Cannot "+n)};var w=(t,e,n)=>(_(t,e,"read from private field"),n?n.call(t):e.get(t)),S=(t,e,n)=>{if(e.has(t))throw TypeError("Cannot add the same private member more than once");e instanceof WeakSet?e.add(t):e.set(t,n)},F=(t,e,n,r)=>(_(t,e,"write to private field"),r?r.call(t,n):e.set(t,n),n);var D=(t,e,n)=>(_(t,e,"access private method"),n);var Tt=[31,28,31,30,31,30,31,31,30,31,30,31];function A(t){return t%4===0&&t%100!==0||t%400===0}function B(t,e){return e===1&&A(t)?29:Tt[e]}function H(t){let[e,n,r]=t.split("-").map(Number),a=0;if(e>=1970)for(let o=1970;o<e;o++)a+=A(o)?366:365;else for(let o=e;o<1970;o++)a-=A(o)?366:365;for(let o=0;o<n-1;o++)a+=B(e,o);return a+=r,a}function ft(t){let e=1970,n=t;if(n>=0)for(;n>0;){let o=A(e)?366:365;if(n>=o)n-=o,e++;else break}else for(;n<0;){e--;let o=A(e)?366:365;n+=o}let r=0;for(;r<12&&n>B(e,r);)n-=B(e,r),r++;let a=n;return`${e}-${String(r+1).padStart(2,"0")}-${String(a).padStart(2,"0")}`}function $(t,e){return ft(H(t)+e)}function U(t,e){let[n,r,a]=t.split("-").map(Number),o=r+e,s=n;for(;o>12;)o-=12,s++;for(;o<1;)o+=12,s--;let i=B(s,o-1),d=Math.min(a,i);return`${s}-${String(o).padStart(2,"0")}-${String(d).padStart(2,"0")}`}function V(t,e){return H(e)-H(t)}function W(t,e){let n={};for(let r of t)e?.has(r.key)||(n[r.key]||(n[r.key]=[]),n[r.key].push(r));return n}var At=[{name:"weekly",periodDays:7,tolerance:1},{name:"biweekly",periodDays:14,tolerance:1},{name:"fourweekly",periodDays:28,tolerance:2},{name:"monthly",periodDays:30,tolerance:3,monthStep:1},{name:"quarterly",periodDays:91,tolerance:4,monthStep:3},{name:"yearly",periodDays:365,tolerance:5,monthStep:12}];function Ct(t,e){if(t.length<2)return 0;if(e.monthStep){let n=1;for(let r=1;r<t.length;r++){let a=U(t[0],e.monthStep*r);Math.abs(V(a,t[r]))<=e.tolerance&&n++}return n/t.length}else{let n=[];for(let a=1;a<t.length;a++)n.push(V(t[a-1],t[a]));let r=0;for(let a of n)Math.abs(a-e.periodDays)<=e.tolerance&&r++;return r/n.length}}function Mt(t,e){if(t.length===0)return"";let n=t[t.length-1];return e.monthStep?U(t[0],e.monthStep*t.length):$(n,e.periodDays)}function Rt(t){if(t.length===0)return 0;if(t.every(a=>a===t[0]))return 1;let e=t.reduce((a,o)=>a+o,0)/t.length,n=t.reduce((a,o)=>a+(o-e)**2,0)/t.length,r=Math.sqrt(n);return r===0?1:e===0?0:Math.max(0,1-r/e)}function Lt(t){return[...t].sort()}function bt(t){if(t.length<2)return null;let e=Lt(t.map(l=>l.date)),n=t.sort((l,u)=>l.date.localeCompare(u.date)).map(l=>l.amount),r=null;for(let l of At){let u=Ct(e,l);u>=.75&&(!r||u>r.regularity)&&(r={cfg:l,regularity:u})}if(!r)return null;let a=r.cfg,o=Math.min(...n),s=Math.max(...n),i=(o+s)/2,d=a.name==="weekly"?52:a.name==="biweekly"?26:a.name==="fourweekly"?13:a.name==="monthly"?12:a.name==="quarterly"?4:1;return{key:t[0].key,label:t[0].label,cadence:a.name,dates:e,amounts:n,regularity:r.regularity,nextDate:Mt(e,a),typicalAmount:i,firstAmount:n[0],lastAmount:n[n.length-1],periodsPerYear:d,annualToll:i*d,stability:Rt(n),explain:`rose ${e.length} times, every ${a.name} (\xB1${a.tolerance} days), ${Math.round(r.regularity*100)}% regular`}}function z(t,e){let n=[],r=[],a=[];for(let[o,s]of Object.entries(t)){if(s.length<2){a.push(o);continue}let i=bt(s);i?n.push(i):r.push(o)}return{series:n,skipped:r,singles:a}}function vt(t){let e=t.split(/\r?\n/),n=[],r="";for(let a of e)a.match(/^[ \t]/)&&r?r+=a.slice(1):(r&&n.push(r),r=a);return r&&n.push(r),n}function Z(t){let e=vt(t),n=[],r=null,a=!1;for(let o of e){let[s,...i]=o.split(":"),d=i.join(":"),l=s.split(";")[0];if(l==="BEGIN"&&d==="VEVENT")a=!0,r={};else if(l==="END"&&d==="VEVENT")r&&r.status!=="CANCELLED"&&n.push(r),r=null,a=!1;else if(a&&r)if(l==="SUMMARY")r.summary=d;else if(l==="DTSTART"){let u=/^\d{8}$/.test(d);r.dtstart=j(d),r.allDay=u}else if(l==="DTEND")r.dtend=j(d);else if(l==="DURATION"){let u=d.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);if(u){let p=parseInt(u[1]||"0")*60,m=parseInt(u[2]||"0"),c=parseInt(u[3]||"0")/60;r.duration=p+m+c}}else if(l==="RRULE")r.rrule=d;else if(l==="EXDATE"){r.exdate||(r.exdate=[]);let u=d.split(",").map(j);r.exdate.push(...u)}else l==="STATUS"&&(r.status=d.toUpperCase())}return n}function j(t){if(t.length===8)return`${t.slice(0,4)}-${t.slice(4,6)}-${t.slice(6,8)}`;if(t.includes("T")){let[e,n]=t.split("T"),r=n.replace("Z","").slice(0,6);return`${e.slice(0,4)}-${e.slice(4,6)}-${e.slice(6,8)} ${r.slice(0,2)}:${r.slice(2,4)}`}return t}function J(t,e,n){if(!t.rrule)return t.dtstart>=e&&t.dtstart<=n?[t.dtstart]:[];let r=It(t.rrule);if(!r)return[t.dtstart].filter(f=>f>=e&&f<=n);let a=[],o=r.freq||"DAILY",s=r.count,i=r.until,d=r.interval||1,l=r.byday||[],u=r.bymonthday||[],p=o==="WEEKLY"&&l.length>1;if(o==="MONTHLY"&&l.length>0&&l.some(f=>/^[+-]?\d+/.test(f))){let[f,b]=t.dtstart.split("-").map(Number);for(let h=0;h<(s??2e3);h++){for(let x of l){let k=Nt(f,b,x);if(k){if(k>(i??n)||k>n)break;k>=t.dtstart&&k>=e&&a.push(k)}}if(b+=d,b>12&&(f+=Math.floor((b-1)/12),b=(b-1)%12+1),`${f}-${String(b).padStart(2,"0")}-01`>n)break}return a.filter(h=>!t.exdate?.includes(h)).sort()}let c=t.dtstart,g=0,v=s??2e3;for(;g<v&&!(c>(i??n)||c>n);){let f=l.length===0||Yt(c,l),b=u.length===0||u.includes(parseInt(c.slice(8,10),10)),h=(()=>{if(o!=="WEEKLY"||d===1)return!0;let x=ht(t.dtstart),k=ht(c);return Math.floor((k-x)/7)%d===0})();f&&b&&h&&(g++,c>=e&&a.push(c)),c=p?yt(c,"DAILY",1):yt(c,o,d)}return a.filter(f=>!t.exdate?.includes(f)).sort()}function ht(t){let[e,n,r]=t.split("-").map(Number);return Math.floor(new Date(e,n-1,r).getTime()/864e5)}function It(t){let e={};for(let n of t.split(";")){let[r,a]=n.split("=");r&&a&&(e[r.toUpperCase()]=a)}return{freq:e.FREQ,interval:e.INTERVAL?parseInt(e.INTERVAL):void 0,count:e.COUNT?parseInt(e.COUNT):void 0,until:e.UNTIL?j(e.UNTIL):void 0,byday:e.BYDAY?e.BYDAY.split(","):[],bymonthday:e.BYMONTHDAY?e.BYMONTHDAY.split(",").map(Number):[]}}function Nt(t,e,n){let r=["MO","TU","WE","TH","FR","SA","SU"],a=n.match(/^([+-]?\d+)([A-Z]{2})$/i);if(!a)return null;let o=parseInt(a[1],10),s=a[2].toUpperCase(),i=r.indexOf(s);if(i===-1)return null;if(o>0){let d=new Date(t,e-1,1),p=1+((i===6?0:i+1)-d.getDay()+7)%7+(o-1)*7,m=new Date(t,e,0).getDate();return p>m?null:`${t}-${String(e).padStart(2,"0")}-${String(p).padStart(2,"0")}`}else{let d=new Date(t,e,0).getDate(),l=new Date(t,e-1,d),u=i===6?0:i+1,p=(l.getDay()-u+7)%7,m=d-p+(o+1)*7;return m<1?null:`${t}-${String(e).padStart(2,"0")}-${String(m).padStart(2,"0")}`}}function Yt(t,e){let n=["MO","TU","WE","TH","FR","SA","SU"],a=(new Date(t+"T00:00:00").getDay()+6)%7;return e.some(o=>o.replace(/^[+-]?\d+/,"").toUpperCase()===n[a])}function yt(t,e,n){let[r,a,o]=t.split("-").map(Number);if(e==="DAILY"){let s=new Date(r,a-1,o+n);return`${s.getFullYear()}-${String(s.getMonth()+1).padStart(2,"0")}-${String(s.getDate()).padStart(2,"0")}`}if(e==="WEEKLY"){let s=new Date(r,a-1,o+7*n);return`${s.getFullYear()}-${String(s.getMonth()+1).padStart(2,"0")}-${String(s.getDate()).padStart(2,"0")}`}if(e==="MONTHLY"){let s=a+n,i=r+Math.floor((s-1)/12),d=(s-1)%12+1,l=new Date(i,d,0).getDate(),u=Math.min(o,l);return`${i}-${String(d).padStart(2,"0")}-${String(u).padStart(2,"0")}`}return e==="YEARLY"?`${r+n}-${String(a).padStart(2,"0")}-${String(o).padStart(2,"0")}`:t}var xt=`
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
`;function Ot(t){if(typeof CSSStyleSheet<"u"&&"replaceSync"in CSSStyleSheet.prototype){let e=new CSSStyleSheet;return e.replaceSync(xt+t),e}return null}function Ft(t){let e=document.createElement("style");return e.textContent=xt+t,e}function T(t,e){let n=Ot(e);n?t.adoptedStyleSheets=[n]:t.prepend(Ft(e))}function Et(t,e){let n=new Date(t.slice(0,10)+"T00:00:00");return isNaN(n.getTime())?"unknown":new Intl.DateTimeFormat("en-US",{year:"numeric",month:e,day:"numeric"}).format(n)}var E,C,et,tt=class extends HTMLElement{constructor(){super();S(this,C);S(this,E,void 0);this.attachShadow({mode:"open"})}connectedCallback(){let n=this.shadowRoot;T(n,`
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
    `,F(this,E,document.createElement("input")),w(this,E).type="file",w(this,E).accept=".csv,.ics,text/csv,text/calendar",w(this,E).setAttribute("aria-hidden","true"),w(this,E).tabIndex=-1,Object.assign(w(this,E).style,{position:"absolute",opacity:"0",pointerEvents:"none"}),this.append(w(this,E)),this.setAttribute("role","button"),this.setAttribute("tabindex","0"),this.addEventListener("dragover",r=>{r.preventDefault(),this.toggleAttribute("drag",!0)}),this.addEventListener("dragleave",()=>this.toggleAttribute("drag",!1)),this.addEventListener("drop",r=>{r.preventDefault(),this.toggleAttribute("drag",!1),D(this,C,et).call(this,r.dataTransfer?.files)}),this.addEventListener("click",()=>w(this,E).click()),this.addEventListener("keydown",r=>{(r.key==="Enter"||r.key===" ")&&(r.preventDefault(),w(this,E).click())}),w(this,E).addEventListener("change",()=>D(this,C,et).call(this,w(this,E).files??void 0))}};E=new WeakMap,C=new WeakSet,et=function(n){if(n)for(let r of n){let a=new FileReader;a.onload=()=>{this.dispatchEvent(new CustomEvent("rv-file",{bubbles:!0,composed:!0,detail:{name:r.name,text:a.result}}))},a.readAsText(r)}};var nt=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"})}connectedCallback(){T(this.shadowRoot,`
      :host { display: block; }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 1.25rem;
      }
    `),this.shadowRoot.innerHTML+='<div class="grid" role="list"><slot></slot></div>'}},M,rt,P=class extends HTMLElement{constructor(){super();S(this,M);this.attachShadow({mode:"open"})}set data(n){this.setAttribute("name",n.label),this.setAttribute("cadence",n.cadence),this.setAttribute("toll",String(n.amount))}connectedCallback(){D(this,M,rt).call(this)}attributeChangedCallback(){this.isConnected&&D(this,M,rt).call(this)}};M=new WeakSet,rt=function(){let n=this.shadowRoot,r=this.getAttribute("name")??"Unknown",a=this.getAttribute("cadence")??"?",o=this.getAttribute("next")??"",s=parseFloat(this.getAttribute("toll")??"0"),i=this.getAttribute("toll-unit")??"$",d=this.getAttribute("toll-label")??"Annual toll",l=parseFloat(this.getAttribute("stability")??"1"),u=this.getAttribute("explain")??"",p=this.id||r,m=l>=.8,c=m?"stable":"irregular",g=m?"var(--rv-accent)":"var(--rv-amber)",v=i==="$"?`$${s.toFixed(2)}/yr`:`${s} ${i}`,f=o?Et(o,"short"):"unknown";T(n,`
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
        background: color-mix(in srgb, ${g} 20%, transparent);
        color: ${g};
        border: 1px solid ${g};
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
              <dd>${y(f)}</dd>
            </div>
            <div class="row">
              <dt>${y(d)}</dt>
              <dd class="toll-value">${y(v)}</dd>
            </div>
            <div class="row">
              <dt>Stability</dt>
              <dd><span class="stability-badge">${y(c)}</span></dd>
            </div>
          </dl>
          ${u?`<p class="explain">${y(u)}</p>`:""}
        </div>
        <div class="actions">
          <button class="btn-lay" data-key="${y(p)}">Lay to rest</button>
          <button class="btn-keep" data-key="${y(p)}">Still alive \u2014 keep</button>
        </div>
      </article>
    `,n.querySelector(".btn-lay")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-lay-to-rest",{bubbles:!0,composed:!0,detail:{key:p}}))}),n.querySelector(".btn-keep")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:p}}))})},P.observedAttributes=["name","cadence","next","toll","toll-unit","toll-label","stability","explain"];var R,at,G=class extends HTMLElement{constructor(){super();S(this,R);this.attachShadow({mode:"open"})}connectedCallback(){D(this,R,at).call(this)}attributeChangedCallback(){this.isConnected&&D(this,R,at).call(this)}};R=new WeakSet,at=function(){let n=this.shadowRoot,r=this.getAttribute("label")??"",a=this.getAttribute("date")??"",o="";if(a){let s=new Date(a.slice(0,10)+"T00:00:00").getTime()-Date.now(),i=Math.ceil(s/864e5);o=i>0?`in ${i} day${i===1?"":"s"}`:i===0?"today":"past due"}T(n,`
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
    `},G.observedAttributes=["date","label"];var L,I,ot,st=class extends HTMLElement{constructor(){super();S(this,I);S(this,L,[]);this.attachShadow({mode:"open"})}set weekData(n){F(this,L,n),this.isConnected&&D(this,I,ot).call(this)}connectedCallback(){D(this,I,ot).call(this)}};L=new WeakMap,I=new WeakSet,ot=function(){let n=this.shadowRoot,r=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],a=new Map;for(let l of w(this,L))a.set(`${l.day}-${l.hour}`,{label:l.label,count:l.count});T(n,`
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
    `);let o='<tr><th scope="col" class="hour-label"></th>';for(let l of r)o+=`<th scope="col">${l}</th>`;o+="</tr>";let s="";for(let l=0;l<24;l++){let u=`${String(l).padStart(2,"0")}:00`;s+=`<tr><th scope="row" class="hour-label">${u}</th>`;for(let p=0;p<7;p++){let m=a.get(`${p}-${l}`),c=m?Math.min(m.count,4):0,g=c>=2?'data-rattle="1"':"",v=m?`title="${y(m.label)}"`:"";s+=`<td class="cell" data-count="${c}" ${g} ${v} ${m?'tabindex="0"':'tabindex="-1"'} role="gridcell" aria-label="${y(m?.label??"")}"></td>`}s+="</tr>"}let i=[...a.entries()].sort(([l],[u])=>l.localeCompare(u)),d="";i.length>0&&(d=`
        <table class="text-table" aria-label="Meeting schedule text table">
          <caption>Schedule</caption>
          <thead><tr><th>Day</th><th>Hour</th><th>Meeting</th><th>Count</th></tr></thead>
          <tbody>${i.map(([u,p])=>{let[m,c]=u.split("-").map(Number);return`<tr><td>${r[m]}</td><td>${String(c).padStart(2,"0")}:00</td><td>${y(p.label)}</td><td>${p.count}</td></tr>`}).join("")}</tbody>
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
               data-pct="${d.toFixed(2)}"></div>
          <span class="week-label">${y(i.week)}</span>
        </div>`}).join(""),s=r.map(i=>`<tr><td>${y(i.week)}</td><td>${y(i.label)}</td><td>${i.value}</td></tr>`).join("");n.innerHTML=`
      <div class="chart" role="img" aria-label="8-week load chart">${o}</div>
      <table class="text-table" aria-label="Load chart data">
        <caption>Weekly load</caption>
        <thead><tr><th>Week</th><th>Label</th><th>Value</th></tr></thead>
        <tbody>${s}</tbody>
      </table>
    `,n.querySelectorAll(".bar").forEach(i=>{i.style.height=`${i.dataset.pct??0}%`})};var O,ct,K=class extends HTMLElement{constructor(){super();S(this,O);this.attachShadow({mode:"open"})}connectedCallback(){D(this,O,ct).call(this)}attributeChangedCallback(){this.isConnected&&D(this,O,ct).call(this)}};O=new WeakSet,ct=function(){let n=this.shadowRoot,r=this.getAttribute("name")??"this subscription",a=this.getAttribute("next-date")??"",o=this.getAttribute("typical-amount")??"",s=this.getAttribute("series-key")??r,i=a?Et(a,"long"):"unknown";T(n,`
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
    `,n.getElementById("confirm-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-confirmed-lay",{bubbles:!0,composed:!0,detail:{key:s}}))}),n.getElementById("keep-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:s}}))}),n.getElementById("ics-btn")?.addEventListener("click",()=>{let d=Bt(r,a||new Date().toISOString().slice(0,10));this.dispatchEvent(new CustomEvent("rv-ics-download",{bubbles:!0,composed:!0,detail:{key:s,icsText:d}}));let l=new Blob([d],{type:"text/calendar"}),u=URL.createObjectURL(l),p=document.createElement("a");p.href=u,p.download=`${s.replace(/\s+/g,"-")}-reminder.ics`,p.click(),URL.revokeObjectURL(u)})},K.observedAttributes=["name","next-date","typical-amount","series-key"];function y(t){return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Bt(t,e){let n=new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z",r=e.replace(/-/g,"");return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//EN","BEGIN:VEVENT",`UID:revenant-${n}@revenant`,`DTSTAMP:${n}`,`DTSTART;VALUE=DATE:${r}`,`SUMMARY:Check: ${t} cancelled?`,"BEGIN:VALARM","TRIGGER:-P1D","ACTION:DISPLAY",`DESCRIPTION:Verify ${t} cancellation`,"END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function dt(){customElements.get("rv-dropzone")||customElements.define("rv-dropzone",tt),customElements.get("rv-crypt")||customElements.define("rv-crypt",nt),customElements.get("rv-grave")||customElements.define("rv-grave",P),customElements.get("rv-rising")||customElements.define("rv-rising",G),customElements.get("rv-haunted-week")||customElements.define("rv-haunted-week",st),customElements.get("rv-load-chart")||customElements.define("rv-load-chart",it),customElements.get("rv-lay-to-rest")||customElements.define("rv-lay-to-rest",K)}function q(t){if(!t)return"";let e=t.trim();e=e.replace(/\s*\[[^\]]*\]\s*/g," ");let n="fwd|fw|re|updated|new|urgent|follow\\s*up|action|closed";return e=e.replace(new RegExp(`^\\s*(${n}):\\s*`,"i"),""),e=e.replace(/\s*(#\d+|[A-Z]+-\d+|TICKET[-:]?\d+)\s*/g," "),e=e.toLowerCase(),e=e.replace(/\s+/g," "),e.trim()}function Ht(){let t=f=>String(f).padStart(2,"0"),e=(f,b,h,x,k)=>`${f}${t(b)}${t(h)}T${t(x)}${t(k)}00`,n=new Date,[r,a,o]=[n.getFullYear(),n.getMonth()+1,n.getDate()];function s(f,b){let h=new Date(r,a-1,o-f);return h.setDate(h.getDate()-(h.getDay()-b+7)%7),[h.getFullYear(),h.getMonth()+1,h.getDate()]}function i(f,[b,h,x],k,pt,St,$t,gt){let X=["BEGIN:VEVENT",`SUMMARY:${f}`,`DTSTART:${e(b,h,x,k,pt)}`,`DTEND:${e(b,h,x,St,$t)}`];return gt&&X.push(`RRULE:${gt}`),X.push("END:VEVENT"),X.join(`
`)}let d=a-4<=0?a+8:a-4,l=a-4<=0?r-1:r,u=new Date(l,d-1,1),p=new Date(l,d-1,1+(2-u.getDay()+7)%7),[m,c,g]=[p.getFullYear(),p.getMonth()+1,p.getDate()];return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Revenant//EN","CALSCALE:GREGORIAN",...[i("Daily Stand-up",s(335,1),9,30,9,45,"FREQ=WEEKLY;BYDAY=MO"),i("Standup Tuesday",s(305,2),9,30,9,45,"FREQ=WEEKLY;BYDAY=TU"),i("Standup Wednesday",s(305,3),9,30,9,45,"FREQ=WEEKLY;BYDAY=WE"),i("Standup Thursday",s(305,4),9,30,9,45,"FREQ=WEEKLY;BYDAY=TH"),i("Standup Friday",s(305,5),9,30,9,45,"FREQ=WEEKLY;BYDAY=FR"),i("Weekly Sync",s(305,1),10,0,11,0,"FREQ=WEEKLY;BYDAY=MO"),i("Design Review",s(245,2),11,0,12,0,"FREQ=WEEKLY;BYDAY=TU"),i("1:1 Check-in",s(245,4),11,0,11,30,"FREQ=WEEKLY;BYDAY=TH"),i("Sprint Planning",s(210,1),14,0,15,30,"FREQ=WEEKLY;BYDAY=MO;INTERVAL=2"),i("Architecture Review",s(182,4),14,0,15,0,"FREQ=WEEKLY;BYDAY=TH;INTERVAL=2"),i("Team Retro",s(154,5),15,0,16,0,"FREQ=WEEKLY;BYDAY=FR;INTERVAL=2"),i("Monthly All-Hands",[m,c,g],16,0,17,0,"FREQ=MONTHLY;BYDAY=1TU"),i("Quarterly Review",s(90,3),13,0,15,0,"FREQ=MONTHLY;INTERVAL=3"),i("Project Deep-dive",s(182,3),13,0,14,0,"FREQ=WEEKLY;BYDAY=WE"),i("Legacy Checkpoint",s(365,3),13,0,13,30,"FREQ=WEEKLY;BYDAY=WE")],"END:VCALENDAR"].join(`
`)}var wt=Ht();dt();var ut=new Set,Q=t=>t.replace(/"/g,"&quot;"),Ut=t=>{let e=t.indexOf("T");if(e!==-1){let r=parseInt(t.slice(e+1,e+3),10);return isNaN(r)?9:r}let n=t.indexOf(" ");if(n!==-1){let r=parseInt(t.slice(n+1,n+3),10);return isNaN(r)?9:r}return 9},Vt=(t,e)=>{let n=o=>{let s=o.replace(/Z$/i,"");return s.length>=15&&s[8]==="T"?`${s.slice(0,4)}-${s.slice(4,6)}-${s.slice(6,8)}T${s.slice(9,11)}:${s.slice(11,13)}:${s.slice(13,15)}`:s.replace(" ","T")},r=new Date(n(t)).getTime(),a=new Date(n(e)).getTime();return isNaN(r)||isNaN(a)?60:Math.max(1,Math.round((a-r)/6e4))};function Dt(t,e){let n=Z(e),r=new Date().toISOString().slice(0,10),a=$(r,-365),o=$(r,56),s=new Map,i=new Map,d=[],l=[];for(let c of n){if(c.allDay||!c.summary)continue;let g=c.duration||60;c.dtstart&&c.dtend&&(g=Vt(c.dtstart,c.dtend));let v=q(c.summary);if(s.has(v)||(s.set(v,Ut(c.dtstart??"")),i.set(v,g)),c.rrule){let f=J({...c,dtstart:c.dtstart?.slice(0,10)??""},a,o);for(let b of f)d.push({key:v,label:c.summary,date:b,amount:g,unit:"minutes",source:"from RRULE"})}else c.dtstart&&c.dtstart.slice(0,10)>=a&&c.dtstart.slice(0,10)<=o&&l.push({key:v,label:c.summary,date:c.dtstart.slice(0,10),amount:g,unit:"minutes",source:"detected from repeats"})}let u=new Map;for(let c of[...d,...l]){let g=u.get(c.key);c.date>=r&&(!g||c.date<g)&&u.set(c.key,c.date)}let p=c=>g=>({...g,nextDate:u.get(g.key)??g.nextDate,source:c,startHour:s.get(g.key)??9,durationMins:i.get(g.key)??60,annualToll:g.annualToll/60}),m=[...z(W(d),q).series.map(p("from RRULE")),...z(W(l),q).series.map(p("detected from repeats"))].sort((c,g)=>g.annualToll-c.annualToll);kt(m,r)}function kt(t,e){let n=document.getElementById("app");if(!n)return;if(!t.length){n.innerHTML='<p>No recurring meetings found.</p><button id="back">Back</button>',document.getElementById("back")?.addEventListener("click",mt);return}let r=t.filter(m=>!ut.has(m.key)).reduce((m,c)=>m+c.annualToll,0).toFixed(1),a=t.map(m=>{let c=ut.has(m.key)?"kept":"";return`<rv-grave data-key="${Q(m.key)}" name="${Q(m.label)}"
      cadence="${m.cadence}" next="${Q(m.nextDate.slice(0,10))}"
      toll="${m.annualToll.toFixed(1)}" toll-unit="hrs/yr"
      stability="${m.stability.toFixed(2)}" explain="${Q(m.explain)}"
      class="${c}"></rv-grave>`}).join(""),o=Array.from({length:8},(m,c)=>{let g=$(e,c*7),v=$(g,6),f=0;for(let h of t)for(let x of h.dates)x>=g&&x<=v&&(f+=h.durationMins/60);let b=Math.round(f*10)/10;return{week:g.slice(5),value:b,label:`${b} hrs`}}),s=new Date(e+"T00:00:00Z"),i=s.getUTCDay(),d=new Date(s);d.setUTCDate(s.getUTCDate()+(i===0?-6:1-i));let l=new Date(d);l.setUTCDate(d.getUTCDate()+7);let u=new Map;for(let m of t){let c=Math.max(1,Math.ceil(m.durationMins/60));for(let g of m.dates){let v=new Date(g+"T00:00:00Z");if(v<d||v>=l)continue;let f=v.getUTCDay();for(let b=0;b<c;b++){let h=`${f}-${(m.startHour+b)%24}`,x=u.get(h)??{label:m.label,count:0};u.set(h,{label:x.label,count:x.count+1})}}}let p=[...u].map(([m,c])=>{let[g,v]=m.split("-").map(Number);return{day:g,hour:v,label:c.label,count:c.count}});n.innerHTML=`
    <div class="freed-hours">Potential saved: <strong>${r}</strong> hrs/year
      if laid to rest</div>
    <div class="charts-row">
      <div class="chart-container"><div class="chart-title">Weekly Load (8 weeks)</div>
        <rv-load-chart id="load-chart"></rv-load-chart></div>
      <div class="chart-container"><div class="chart-title">Haunted Week Schedule</div>
        <rv-haunted-week id="haunted-week"></rv-haunted-week></div>
    </div>
    <div class="grave-row-label">Recurring meetings</div>
    <rv-crypt>${a}</rv-crypt><button id="back">Back</button>`,document.querySelector("#load-chart").chartData=o,document.querySelector("#haunted-week").weekData=p,document.getElementById("back")?.addEventListener("click",mt),document.querySelectorAll("rv-grave").forEach(m=>{m.addEventListener("click",()=>{let c=t.find(g=>g.key===m.getAttribute("data-key"));c&&Wt(c,t,e)})})}function Wt(t,e,n){let r=document.getElementById("lay-to-rest-dialog"),a=document.getElementById("dialog-series-name"),o=document.getElementById("dialog-drafts"),s=document.getElementById("dialog-keep");a&&(a.textContent=t.label);let i=t.annualToll.toFixed(1),d=[{title:"End the series",text:`Hi, cancel ${t.label}. It takes ${i} hrs/yr.`},{title:"Biweekly",text:`Move ${t.label} to biweekly? Save ${i} hrs/yr.`},{title:"Make optional",text:`${t.label} optional? Currently ${i} hrs/yr.`}];o&&(o.innerHTML=d.map(l=>`<div class="draft"><div class="draft-title">${l.title}</div>
       <div class="draft-text">${l.text}</div>
       <button class="copy-btn" data-text="${l.text.replace(/"/g,"&quot;")}">Copy</button></div>`).join(""),document.querySelectorAll(".copy-btn").forEach(l=>{l.addEventListener("click",()=>{let u=l.getAttribute("data-text");navigator.clipboard.writeText(u).catch(()=>{let p=document.createElement("textarea");p.value=u,document.body.appendChild(p),p.select(),document.execCommand("copy"),document.body.removeChild(p)}),l.textContent="Copied!",setTimeout(()=>{l.textContent="Copy"},2e3)})})),s&&(s.onclick=()=>{ut.add(t.key),r?.classList.remove("active"),kt(e,n)}),document.getElementById("dialog-close").onclick=()=>r?.classList.remove("active"),r?.classList.add("active")}function mt(){let t=document.getElementById("app");t&&(t.innerHTML=`
    <rv-dropzone id="dz">Drop an .ics calendar export or click to upload</rv-dropzone>
    <button id="sample-btn">Try the sample</button>`,document.querySelector("#dz")?.addEventListener("rv-file",e=>Dt(e.detail.name,e.detail.text)),document.getElementById("sample-btn")?.addEventListener("click",()=>Dt("sample.ics",wt)))}mt();
