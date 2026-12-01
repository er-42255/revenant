var ee=(e,t,n)=>{if(!t.has(e))throw TypeError("Cannot "+n)};var w=(e,t,n)=>(ee(e,t,"read from private field"),n?n.call(e):t.get(e)),S=(e,t,n)=>{if(t.has(e))throw TypeError("Cannot add the same private member more than once");t instanceof WeakSet?t.add(e):t.set(e,n)},U=(e,t,n,r)=>(ee(e,t,"write to private field"),r?r.call(e,n):t.set(e,n),n);var D=(e,t,n)=>(ee(e,t,"access private method"),n);var Ae=[31,28,31,30,31,30,31,31,30,31,30,31];function L(e){return e%4===0&&e%100!==0||e%400===0}function V(e,t){return t===1&&L(e)?29:Ae[t]}function W(e){let[t,n,r]=e.split("-").map(Number),a=0;if(t>=1970)for(let s=1970;s<t;s++)a+=L(s)?366:365;else for(let s=t;s<1970;s++)a-=L(s)?366:365;for(let s=0;s<n-1;s++)a+=V(t,s);return a+=r,a}function be(e){let t=1970,n=e;if(n>=0)for(;n>0;){let s=L(t)?366:365;if(n>=s)n-=s,t++;else break}else for(;n<0;){t--;let s=L(t)?366:365;n+=s}let r=0;for(;r<12&&n>V(t,r);)n-=V(t,r),r++;let a=n;return`${t}-${String(r+1).padStart(2,"0")}-${String(a).padStart(2,"0")}`}function $(e,t){return be(W(e)+t)}function z(e,t){let[n,r,a]=e.split("-").map(Number),s=r+t,o=n;for(;s>12;)s-=12,o++;for(;s<1;)s+=12,o--;let i=V(o,s-1),d=Math.min(a,i);return`${o}-${String(s).padStart(2,"0")}-${String(d).padStart(2,"0")}`}function j(e,t){return W(t)-W(e)}function P(e,t){let n={};for(let r of e)t?.has(r.key)||(n[r.key]||(n[r.key]=[]),n[r.key].push(r));return n}var Te={weekly:"every week",biweekly:"every two weeks",fourweekly:"every four weeks",monthly:"every month",quarterly:"every quarter",yearly:"every year"},Ce=[{name:"weekly",periodDays:7,tolerance:1},{name:"biweekly",periodDays:14,tolerance:1},{name:"fourweekly",periodDays:28,tolerance:2},{name:"monthly",periodDays:30,tolerance:3,monthStep:1},{name:"quarterly",periodDays:91,tolerance:4,monthStep:3},{name:"yearly",periodDays:365,tolerance:5,monthStep:12}];function Me(e,t){if(e.length<2)return 0;if(t.monthStep){let n=1;for(let r=1;r<e.length;r++){let a=z(e[0],t.monthStep*r);Math.abs(j(a,e[r]))<=t.tolerance&&n++}return n/e.length}else{let n=[];for(let a=1;a<e.length;a++)n.push(j(e[a-1],e[a]));let r=0;for(let a of n)Math.abs(a-t.periodDays)<=t.tolerance&&r++;return r/n.length}}function Re(e,t){if(e.length===0)return"";let n=e[e.length-1];return t.monthStep?z(e[0],t.monthStep*e.length):$(n,t.periodDays)}function Le(e){if(e.length===0)return 0;if(e.every(a=>a===e[0]))return 1;let t=e.reduce((a,s)=>a+s,0)/e.length,n=e.reduce((a,s)=>a+(s-t)**2,0)/e.length,r=Math.sqrt(n);return r===0?1:t===0?0:Math.max(0,1-r/t)}function Ie(e){return[...e].sort()}function he(e){if(e.length<2)return null;let t=Ie(e.map(u=>u.date)),n=e.sort((u,m)=>u.date.localeCompare(m.date)).map(u=>u.amount),r=null;for(let u of Ce){let m=Me(t,u);m>=.75&&(!r||m>r.regularity)&&(r={cfg:u,regularity:m})}if(!r)return null;let a=r.cfg,s=Math.min(...n),o=Math.max(...n),i=(s+o)/2,d=a.name==="weekly"?52:a.name==="biweekly"?26:a.name==="fourweekly"?13:a.name==="monthly"?12:a.name==="quarterly"?4:1;return{key:e[0].key,label:e[0].label,cadence:a.name,dates:t,amounts:n,regularity:r.regularity,nextDate:Re(t,a),typicalAmount:i,firstAmount:n[0],lastAmount:n[n.length-1],periodsPerYear:d,annualToll:i*d,stability:Le(n),explain:`rose ${t.length} times, ${Te[a.name]} (\xB1${a.tolerance} days), ${Math.round(r.regularity*100)}% regular`}}function G(e,t){let n=[],r=[],a=[];for(let[s,o]of Object.entries(e)){if(o.length<2){a.push(s);continue}let i=he(o);i?n.push(i):r.push(s)}return{series:n,skipped:r,singles:a}}function xe(e){let t=e.split(/\r?\n/),n=[],r="";for(let a of t)a.match(/^[ \t]/)&&r?r+=a.slice(1):(r&&n.push(r),r=a);return r&&n.push(r),n}function te(e){let t=xe(e),n=[],r=null,a=!1;for(let s of t){let[o,...i]=s.split(":"),d=i.join(":"),u=o.split(";")[0];if(u==="BEGIN"&&d==="VEVENT")a=!0,r={};else if(u==="END"&&d==="VEVENT")r&&r.status!=="CANCELLED"&&n.push(r),r=null,a=!1;else if(a&&r)if(u==="SUMMARY")r.summary=d;else if(u==="DTSTART"){let m=/^\d{8}$/.test(d);r.dtstart=q(d),r.allDay=m}else if(u==="DTEND")r.dtend=q(d);else if(u==="DURATION"){let m=d.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);if(m){let v=parseInt(m[1]||"0")*60,c=parseInt(m[2]||"0"),l=parseInt(m[3]||"0")/60;r.duration=v+c+l}}else if(u==="RRULE")r.rrule=d;else if(u==="EXDATE"){r.exdate||(r.exdate=[]);let m=d.split(",").map(q);r.exdate.push(...m)}else u==="STATUS"&&(r.status=d.toUpperCase())}return n}function q(e){if(e.length===8)return`${e.slice(0,4)}-${e.slice(4,6)}-${e.slice(6,8)}`;if(e.includes("T")){let[t,n]=e.split("T"),r=n.replace("Z","").slice(0,6);return`${t.slice(0,4)}-${t.slice(4,6)}-${t.slice(6,8)} ${r.slice(0,2)}:${r.slice(2,4)}`}return e}function ne(e,t,n){if(!e.rrule)return e.dtstart>=t&&e.dtstart<=n?[e.dtstart]:[];let r=Ne(e.rrule);if(!r)return[e.dtstart].filter(g=>g>=t&&g<=n);let a=[],s=r.freq||"DAILY",o=r.count,i=r.until,d=r.interval||1,u=r.byday||[],m=r.bymonthday||[],v=s==="WEEKLY"&&u.length>1;if(s==="MONTHLY"&&u.length>0&&u.some(g=>/^[+-]?\d+/.test(g))){let[g,y]=e.dtstart.split("-").map(Number);for(let h=0;h<(o??2e3);h++){for(let x of u){let E=Ye(g,y,x);if(E){if(E>(i??n)||E>n)break;E>=e.dtstart&&E>=t&&a.push(E)}}if(y+=d,y>12&&(g+=Math.floor((y-1)/12),y=(y-1)%12+1),`${g}-${String(y).padStart(2,"0")}-01`>n)break}return a.filter(h=>!e.exdate?.includes(h)).sort()}let l=e.dtstart,p=0,b=o??2e3;for(;p<b&&!(l>(i??n)||l>n);){let g=u.length===0||Oe(l,u),y=m.length===0||m.includes(parseInt(l.slice(8,10),10)),h=(()=>{if(s!=="WEEKLY"||d===1)return!0;let x=ye(e.dtstart),E=ye(l);return Math.floor((E-x)/7)%d===0})();g&&y&&h&&(p++,l>=t&&a.push(l)),l=v?ve(l,"DAILY",1):ve(l,s,d)}return a.filter(g=>!e.exdate?.includes(g)).sort()}function ye(e){let[t,n,r]=e.split("-").map(Number);return Math.floor(new Date(t,n-1,r).getTime()/864e5)}function Ne(e){let t={};for(let n of e.split(";")){let[r,a]=n.split("=");r&&a&&(t[r.toUpperCase()]=a)}return{freq:t.FREQ,interval:t.INTERVAL?parseInt(t.INTERVAL):void 0,count:t.COUNT?parseInt(t.COUNT):void 0,until:t.UNTIL?q(t.UNTIL):void 0,byday:t.BYDAY?t.BYDAY.split(","):[],bymonthday:t.BYMONTHDAY?t.BYMONTHDAY.split(",").map(Number):[]}}function Ye(e,t,n){let r=["MO","TU","WE","TH","FR","SA","SU"],a=n.match(/^([+-]?\d+)([A-Z]{2})$/i);if(!a)return null;let s=parseInt(a[1],10),o=a[2].toUpperCase(),i=r.indexOf(o);if(i===-1)return null;if(s>0){let d=new Date(e,t-1,1),v=1+((i===6?0:i+1)-d.getDay()+7)%7+(s-1)*7,c=new Date(e,t,0).getDate();return v>c?null:`${e}-${String(t).padStart(2,"0")}-${String(v).padStart(2,"0")}`}else{let d=new Date(e,t,0).getDate(),u=new Date(e,t-1,d),m=i===6?0:i+1,v=(u.getDay()-m+7)%7,c=d-v+(s+1)*7;return c<1?null:`${e}-${String(t).padStart(2,"0")}-${String(c).padStart(2,"0")}`}}function Oe(e,t){let n=["MO","TU","WE","TH","FR","SA","SU"],a=(new Date(e+"T00:00:00").getDay()+6)%7;return t.some(s=>s.replace(/^[+-]?\d+/,"").toUpperCase()===n[a])}function ve(e,t,n){let[r,a,s]=e.split("-").map(Number);if(t==="DAILY"){let o=new Date(r,a-1,s+n);return`${o.getFullYear()}-${String(o.getMonth()+1).padStart(2,"0")}-${String(o.getDate()).padStart(2,"0")}`}if(t==="WEEKLY"){let o=new Date(r,a-1,s+7*n);return`${o.getFullYear()}-${String(o.getMonth()+1).padStart(2,"0")}-${String(o.getDate()).padStart(2,"0")}`}if(t==="MONTHLY"){let o=a+n,i=r+Math.floor((o-1)/12),d=(o-1)%12+1,u=new Date(i,d,0).getDate(),m=Math.min(s,u);return`${i}-${String(d).padStart(2,"0")}-${String(m).padStart(2,"0")}`}return t==="YEARLY"?`${r+n}-${String(a).padStart(2,"0")}-${String(s).padStart(2,"0")}`:e}var Fe=`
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
  }`;function Be(){if(typeof document>"u"||!("adoptedStyleSheets"in document)||typeof CSSStyleSheet>"u"||!("replaceSync"in CSSStyleSheet.prototype))return;let e=new CSSStyleSheet;e.replaceSync(Fe),document.adoptedStyleSheets=[e,...document.adoptedStyleSheets]}var Ee=`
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
`;function He(e){if(typeof CSSStyleSheet<"u"&&"replaceSync"in CSSStyleSheet.prototype){let t=new CSSStyleSheet;return t.replaceSync(Ee+e),t}return null}function Ue(e){let t=document.createElement("style");return t.textContent=Ee+e,t}function A(e,t){let n=He(t);n?e.adoptedStyleSheets=[n]:e.prepend(Ue(t))}function we(e,t){let n=new Date(e.slice(0,10)+"T00:00:00");return isNaN(n.getTime())?"unknown":new Intl.DateTimeFormat("en-US",{year:"numeric",month:t,day:"numeric"}).format(n)}var Ve={weekly:"weekly",biweekly:"every two weeks",fourweekly:"every four weeks",monthly:"monthly",quarterly:"quarterly",yearly:"yearly"},k,I,ae,re=class extends HTMLElement{constructor(){super();S(this,I);S(this,k,void 0);this.attachShadow({mode:"open"})}connectedCallback(){let n=this.shadowRoot;A(n,`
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
    `);let r=(this.getAttribute("accept")??"").toLowerCase(),a=r==="csv"?"CSV file":r==="ics"?"ICS calendar file":"CSV or ICS";n.innerHTML+=`
      <span class="icon" aria-hidden="true">\u26B0\uFE0F</span>
      <p><slot>Drop a file here, or press Enter to browse</slot></p>
      <p class="hint">${a} \u2014 nothing leaves your device</p>
    `,U(this,k,document.createElement("input")),w(this,k).type="file",w(this,k).accept=r==="csv"?".csv,text/csv":r==="ics"?".ics,text/calendar":".csv,.ics,text/csv,text/calendar",w(this,k).setAttribute("aria-hidden","true"),w(this,k).tabIndex=-1,Object.assign(w(this,k).style,{position:"absolute",opacity:"0",pointerEvents:"none"}),this.append(w(this,k)),this.setAttribute("role","button"),this.setAttribute("tabindex","0"),this.addEventListener("dragover",s=>{s.preventDefault(),this.toggleAttribute("drag",!0)}),this.addEventListener("dragleave",()=>this.toggleAttribute("drag",!1)),this.addEventListener("drop",s=>{s.preventDefault(),this.toggleAttribute("drag",!1),D(this,I,ae).call(this,s.dataTransfer?.files)}),this.addEventListener("click",()=>w(this,k).click()),this.addEventListener("keydown",s=>{(s.key==="Enter"||s.key===" ")&&(s.preventDefault(),w(this,k).click())}),w(this,k).addEventListener("change",()=>D(this,I,ae).call(this,w(this,k).files??void 0))}};k=new WeakMap,I=new WeakSet,ae=function(n){if(n)for(let r of n){let a=new FileReader;a.onload=()=>{this.dispatchEvent(new CustomEvent("rv-file",{bubbles:!0,composed:!0,detail:{name:r.name,text:a.result}}))},a.readAsText(r)}};var se=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"})}connectedCallback(){A(this.shadowRoot,`
      :host { display: block; }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 1.25rem;
      }
    `),this.shadowRoot.innerHTML+='<div class="grid" role="list"><slot></slot></div>'}},N,oe,K=class extends HTMLElement{constructor(){super();S(this,N);this.attachShadow({mode:"open"})}set data(n){this.setAttribute("name",n.label),this.setAttribute("cadence",n.cadence),this.setAttribute("toll",String(n.amount))}connectedCallback(){D(this,N,oe).call(this)}attributeChangedCallback(){this.isConnected&&D(this,N,oe).call(this)}};N=new WeakSet,oe=function(){let n=this.shadowRoot,r=this.getAttribute("name")??"Unknown",a=this.getAttribute("cadence")??"?",s=this.getAttribute("next")??"",o=parseFloat(this.getAttribute("toll")??"0"),i=this.getAttribute("toll-unit")??"$",d=this.getAttribute("toll-label")??"Annual toll",u=this.getAttribute("next-label")??"Next rising",m=this.getAttribute("lay-label")??"Lay to rest",v=this.getAttribute("keep-label")??"Still alive \u2014 keep",c=Ve[a]??a,l=parseFloat(this.getAttribute("stability")??"1"),p=this.getAttribute("explain")??"",b=this.id||r,g=l>=.8,y=g?"stable":"irregular",h=g?"var(--rv-accent)":"var(--rv-amber)",x=i==="$"?`$${o.toFixed(2)}/yr`:`${o} ${i}`,E=s?we(s,"short"):"unknown";A(n,`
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
        background: color-mix(in srgb, ${h} 20%, transparent);
        color: ${h};
        border: 1px solid ${h};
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
    `),n.innerHTML=`
      <article role="listitem" aria-label="${f(r)} \u2014 ${f(c)}">
        <div class="stone">
          <h3 class="name">${f(r)}</h3>
          <p class="cadence">${f(c)}</p>
        </div>
        <div class="body">
          <dl>
            <div class="row">
              <dt>${f(u)}</dt>
              <dd>${f(E)}</dd>
            </div>
            <div class="row">
              <dt>${f(d)}</dt>
              <dd class="toll-value">${f(x)}</dd>
            </div>
            <div class="row">
              <dt>Stability</dt>
              <dd><span class="stability-badge">${f(y)}</span></dd>
            </div>
          </dl>
          ${p?`<p class="explain">${f(p)}</p>`:""}
          <div class="findings"><slot name="finding"></slot></div>
        </div>
        <div class="actions">
          ${m?`<button class="btn-lay" data-key="${f(b)}">${f(m)}</button>`:""}
          ${v?`<button class="btn-keep" data-key="${f(b)}">${f(v)}</button>`:""}
        </div>
      </article>
    `,n.querySelector(".btn-lay")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-lay-to-rest",{bubbles:!0,composed:!0,detail:{key:b}}))}),n.querySelector(".btn-keep")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:b}}))})},K.observedAttributes=["name","cadence","next","toll","toll-unit","toll-label","next-label","lay-label","keep-label","stability","explain"];var Y,ie,Q=class extends HTMLElement{constructor(){super();S(this,Y);this.attachShadow({mode:"open"})}connectedCallback(){D(this,Y,ie).call(this)}attributeChangedCallback(){this.isConnected&&D(this,Y,ie).call(this)}};Y=new WeakSet,ie=function(){let n=this.shadowRoot,r=this.getAttribute("label")??"",a=this.getAttribute("date")??"",s="";if(a){let o=new Date(a.slice(0,10)+"T00:00:00").getTime()-Date.now(),i=Math.ceil(o/864e5);s=i>0?`in ${i} day${i===1?"":"s"}`:i===0?"today":"past due"}A(n,`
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
    `),n.innerHTML=`
      <span class="label">${f(r)}<slot></slot></span>
      ${s?`<span class="count" aria-label="next occurrence">${f(s)}</span>`:""}
    `},Q.observedAttributes=["date","label"];var T,O,ce,le=class extends HTMLElement{constructor(){super();S(this,O);S(this,T,[]);this.attachShadow({mode:"open"})}set weekData(n){U(this,T,n),this.isConnected&&D(this,O,ce).call(this)}connectedCallback(){D(this,O,ce).call(this)}};T=new WeakMap,O=new WeakSet,ce=function(){let n=this.shadowRoot,r=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],a=new Map;for(let c of w(this,T))a.set(`${c.day}-${c.hour}`,{label:c.label,count:c.count});A(n,`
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
    `);let s=w(this,T).map(c=>c.hour),o=Math.max(0,Math.min(8,...s)),i=Math.min(23,Math.max(18,...s)),d='<tr><th scope="col" class="hour-label corner"></th>';for(let c of r)d+=`<th scope="col">${c}</th>`;d+="</tr>";let u="";for(let c=o;c<=i;c++){let l=`${String(c).padStart(2,"0")}:00`;u+=`<tr><th scope="row" class="hour-label">${l}</th>`;for(let p=0;p<7;p++){let b=a.get(`${p}-${c}`),g=b?Math.min(b.count,4):0,y=g>=2?'data-rattle="1"':"",h=b?`title="${f(b.label)}"`:"";u+=`<td class="cell" data-count="${g}" ${y} ${h} ${b?'tabindex="0"':'tabindex="-1"'} role="gridcell" aria-label="${f(b?.label??"")}"></td>`}u+="</tr>"}let m=[...a.entries()].sort(([c],[l])=>c.localeCompare(l)),v="";m.length>0&&(v=`
        <table class="text-table" aria-label="Meeting schedule text table">
          <caption>Schedule</caption>
          <thead><tr><th>Day</th><th>Hour</th><th>Meeting</th><th>Count</th></tr></thead>
          <tbody>${m.map(([l,p])=>{let[b,g]=l.split("-").map(Number);return`<tr><td>${r[b]}</td><td>${String(g).padStart(2,"0")}:00</td><td>${f(p.label)}</td><td>${p.count}</td></tr>`}).join("")}</tbody>
        </table>`),n.innerHTML=`
      <table role="grid" aria-label="Weekly meeting heatmap">
        <thead>${d}</thead>
        <tbody>${u}</tbody>
      </table>
      ${v}
    `};var F,B,ue,de=class extends HTMLElement{constructor(){super();S(this,B);S(this,F,[]);this.attachShadow({mode:"open"})}set chartData(n){U(this,F,n),this.isConnected&&D(this,B,ue).call(this)}connectedCallback(){D(this,B,ue).call(this)}};F=new WeakMap,B=new WeakSet,ue=function(){let n=this.shadowRoot,r=w(this,F).slice(0,8),a=Math.max(...r.map(i=>i.value),1);A(n,`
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
    `);let s=r.map(i=>{let d=i.value/a*100;return`
        <div class="bar-wrap">
          <div class="bar" role="img" aria-label="${f(i.label)}: ${i.value}"
               data-pct="${d.toFixed(2)}"></div>
          <span class="week-label">${f(i.week)}</span>
        </div>`}).join(""),o=r.map(i=>`<tr><td>${f(i.week)}</td><td>${f(i.label)}</td><td>${i.value}</td></tr>`).join("");n.innerHTML=`
      <div class="chart" role="img" aria-label="8-week load chart">${s}</div>
      <table class="text-table" aria-label="Load chart data">
        <caption>Weekly load</caption>
        <thead><tr><th>Week</th><th>Label</th><th>Value</th></tr></thead>
        <tbody>${o}</tbody>
      </table>
    `,n.querySelectorAll(".bar").forEach(i=>{i.style.height=`${i.dataset.pct??0}%`})};var H,me,X=class extends HTMLElement{constructor(){super();S(this,H);this.attachShadow({mode:"open"})}connectedCallback(){D(this,H,me).call(this)}attributeChangedCallback(){this.isConnected&&D(this,H,me).call(this)}};H=new WeakSet,me=function(){let n=this.shadowRoot,r=this.getAttribute("name")??"this subscription",a=this.getAttribute("next-date")??"",s=this.getAttribute("typical-amount")??"",o=this.getAttribute("series-key")??r,i=this.getAttribute("heading")??"Lay to rest",d=this.getAttribute("next-label")??"Next charge",u=this.getAttribute("amount-unit")??"$",m=this.getAttribute("legend")??"Cancellation checklist",v=this.getAttribute("steps"),c=this.getAttribute("confirm-label")??"Mark laid to rest",l=this.getAttribute("keep-label")??"Still alive \u2014 keep it",p=v?v.split("|").map(x=>f(x.trim())):["Find your account in the app or website","Navigate to subscriptions or billing",`Select <em>${f(r)}</em> and request cancellation`,"Save the confirmation email or screenshot","Check next statement to confirm no charge"],b=this.getAttribute("remind-date")||a,g=this.getAttribute("remind-summary")??`Check: ${r} cancelled?`,y=s?u==="$"?` \xB7 $${f(s)}`:` \xB7 ${f(s)} ${f(u)}`:"",h=a?we(a,"long"):"unknown";A(n,`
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
    `),n.innerHTML=`
      <h3>${f(i)}: ${f(r)}</h3>
      <p class="sub">${f(d)}: ${f(h)}${y}</p>
      <fieldset>
        <legend>${f(m)}</legend>
        <ol>
          ${p.map(x=>`<li><label><input type="checkbox"><span>${x}</span></label></li>`).join("")}
        </ol>
      </fieldset>
      <div class="actions">
        <button class="btn-ics" id="ics-btn">Download reminder .ics</button>
        ${c?`<button class="btn-confirm" id="confirm-btn">${f(c)}</button>`:""}
        ${l?`<button class="btn-keep" id="keep-btn">${f(l)}</button>`:""}
      </div>
    `,n.getElementById("confirm-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-confirmed-lay",{bubbles:!0,composed:!0,detail:{key:o}}))}),n.getElementById("keep-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:o}}))}),n.getElementById("ics-btn")?.addEventListener("click",()=>{let x=We(g,b||new Date().toISOString().slice(0,10));this.dispatchEvent(new CustomEvent("rv-ics-download",{bubbles:!0,composed:!0,detail:{key:o,icsText:x}}));let E=new Blob([x],{type:"text/calendar"}),M=URL.createObjectURL(E),R=document.createElement("a");R.href=M,R.download=`${o.replace(/\s+/g,"-")}-reminder.ics`,R.click(),URL.revokeObjectURL(M)})},X.observedAttributes=["name","next-date","typical-amount","series-key","heading","next-label","amount-unit","legend","steps","confirm-label","keep-label","remind-date","remind-summary"];function f(e){return String(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function We(e,t){let n=new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z",r=t.replace(/-/g,""),a=e.replace(/([\\,;])/g,"\\$1");return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//EN","BEGIN:VEVENT",`UID:revenant-${n}@revenant`,`DTSTAMP:${n}`,`DTSTART;VALUE=DATE:${r}`,`SUMMARY:${a}`,"BEGIN:VALARM","TRIGGER:-P1D","ACTION:DISPLAY",`DESCRIPTION:${a}`,"END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function pe(){customElements.get("rv-grave")||Be(),customElements.get("rv-dropzone")||customElements.define("rv-dropzone",re),customElements.get("rv-crypt")||customElements.define("rv-crypt",se),customElements.get("rv-grave")||customElements.define("rv-grave",K),customElements.get("rv-rising")||customElements.define("rv-rising",Q),customElements.get("rv-haunted-week")||customElements.define("rv-haunted-week",le),customElements.get("rv-load-chart")||customElements.define("rv-load-chart",de),customElements.get("rv-lay-to-rest")||customElements.define("rv-lay-to-rest",X)}function _(e){if(!e)return"";let t=e.trim();t=t.replace(/\s*\[[^\]]*\]\s*/g," ");let n="fwd|fw|re|updated|new|urgent|follow\\s*up|action|closed";return t=t.replace(new RegExp(`^\\s*(${n}):\\s*`,"i"),""),t=t.replace(/\s*(#\d+|[A-Z]+-\d+|TICKET[-:]?\d+)\s*/g," "),t=t.toLowerCase(),t=t.replace(/\s+/g," "),t.trim()}function ze(){let e=g=>String(g).padStart(2,"0"),t=(g,y,h,x,E)=>`${g}${e(y)}${e(h)}T${e(x)}${e(E)}00`,n=new Date,[r,a,s]=[n.getFullYear(),n.getMonth()+1,n.getDate()];function o(g,y){let h=new Date(r,a-1,s-g);return h.setDate(h.getDate()-(h.getDay()-y+7)%7),[h.getFullYear(),h.getMonth()+1,h.getDate()]}function i(g,[y,h,x],E,M,R,$e,fe){let J=["BEGIN:VEVENT",`SUMMARY:${g}`,`DTSTART:${t(y,h,x,E,M)}`,`DTEND:${t(y,h,x,R,$e)}`];return fe&&J.push(`RRULE:${fe}`),J.push("END:VEVENT"),J.join(`
`)}let d=a-4<=0?a+8:a-4,u=a-4<=0?r-1:r,m=new Date(u,d-1,1),v=new Date(u,d-1,1+(2-m.getDay()+7)%7),[c,l,p]=[v.getFullYear(),v.getMonth()+1,v.getDate()];return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Revenant//EN","CALSCALE:GREGORIAN",...[i("Daily Stand-up",o(335,1),9,30,9,45,"FREQ=WEEKLY;BYDAY=MO"),i("Standup Tuesday",o(305,2),9,30,9,45,"FREQ=WEEKLY;BYDAY=TU"),i("Standup Wednesday",o(305,3),9,30,9,45,"FREQ=WEEKLY;BYDAY=WE"),i("Standup Thursday",o(305,4),9,30,9,45,"FREQ=WEEKLY;BYDAY=TH"),i("Standup Friday",o(305,5),9,30,9,45,"FREQ=WEEKLY;BYDAY=FR"),i("Weekly Sync",o(305,1),10,0,11,0,"FREQ=WEEKLY;BYDAY=MO"),i("Design Review",o(245,2),11,0,12,0,"FREQ=WEEKLY;BYDAY=TU"),i("1:1 Check-in",o(245,4),11,0,11,30,"FREQ=WEEKLY;BYDAY=TH"),i("Sprint Planning",o(210,1),14,0,15,30,"FREQ=WEEKLY;BYDAY=MO;INTERVAL=2"),i("Architecture Review",o(182,4),14,0,15,0,"FREQ=WEEKLY;BYDAY=TH;INTERVAL=2"),i("Team Retro",o(154,5),15,0,16,0,"FREQ=WEEKLY;BYDAY=FR;INTERVAL=2"),i("Monthly All-Hands",[c,l,p],16,0,17,0,"FREQ=MONTHLY;BYDAY=1TU"),i("Quarterly Review",o(90,3),13,0,15,0,"FREQ=MONTHLY;INTERVAL=3"),i("Project Deep-dive",o(182,3),13,0,14,0,"FREQ=WEEKLY;BYDAY=WE"),i("Legacy Checkpoint",o(365,3),13,0,13,30,"FREQ=WEEKLY;BYDAY=WE")],"END:VCALENDAR"].join(`
`)}var ke=ze();pe();var Z=new Set,C=e=>e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"),je=e=>new Intl.DateTimeFormat("en-US",{month:"short",day:"numeric"}).format(new Date(e+"T00:00:00")),Pe=e=>{let t=e.indexOf("T");if(t!==-1){let r=parseInt(e.slice(t+1,t+3),10);return isNaN(r)?9:r}let n=e.indexOf(" ");if(n!==-1){let r=parseInt(e.slice(n+1,n+3),10);return isNaN(r)?9:r}return 9},Ge=(e,t)=>{let n=s=>{let o=s.replace(/Z$/i,"");return o.length>=15&&o[8]==="T"?`${o.slice(0,4)}-${o.slice(4,6)}-${o.slice(6,8)}T${o.slice(9,11)}:${o.slice(11,13)}:${o.slice(13,15)}`:o.replace(" ","T")},r=new Date(n(e)).getTime(),a=new Date(n(t)).getTime();return isNaN(r)||isNaN(a)?60:Math.max(1,Math.round((a-r)/6e4))};function De(e,t){let n=te(t),r=new Date().toISOString().slice(0,10),a=$(r,-365),s=$(r,56),o=new Map,i=new Map,d=[],u=[];for(let l of n){if(l.allDay||!l.summary)continue;let p=l.duration||60;l.dtstart&&l.dtend&&(p=Ge(l.dtstart,l.dtend));let b=_(l.summary);if(o.has(b)||(o.set(b,Pe(l.dtstart??"")),i.set(b,p)),l.rrule){let g=ne({...l,dtstart:l.dtstart?.slice(0,10)??""},a,s);for(let y of g)d.push({key:b,label:l.summary,date:y,amount:p,unit:"minutes",source:"from RRULE"})}else l.dtstart&&l.dtstart.slice(0,10)>=a&&l.dtstart.slice(0,10)<=s&&u.push({key:b,label:l.summary,date:l.dtstart.slice(0,10),amount:p,unit:"minutes",source:"detected from repeats"})}let m=new Map;for(let l of[...d,...u]){let p=m.get(l.key);l.date>=r&&(!p||l.date<p)&&m.set(l.key,l.date)}let v=l=>p=>({...p,nextDate:m.get(p.key)??p.nextDate,source:l,startHour:o.get(p.key)??9,durationMins:i.get(p.key)??60,annualToll:p.annualToll/60}),c=[...G(P(d),_).series.map(v("from RRULE")),...G(P(u),_).series.map(v("detected from repeats"))].sort((l,p)=>p.annualToll-l.annualToll);Se(c,r)}function Se(e,t){let n=document.getElementById("app");if(!n)return;if(!e.length){n.innerHTML='<p>No recurring meetings found.</p><button id="back">Back</button>',document.getElementById("back")?.addEventListener("click",ge);return}let r=e.filter(c=>!Z.has(c.key)).reduce((c,l)=>c+l.annualToll,0).toFixed(1),a=e.map(c=>{let l=Z.has(c.key)?"kept":"";return`<rv-grave data-key="${C(c.key)}" name="${C(c.label)}"
      cadence="${c.cadence}" next="${C(c.nextDate.slice(0,10))}"
      toll="${c.annualToll.toFixed(1)}" toll-unit="hrs/yr"
      stability="${c.stability.toFixed(2)}" explain="${C(c.explain)}"
      class="${l}"></rv-grave>`}).join(""),s=Array.from({length:8},(c,l)=>{let p=$(t,l*7),b=$(p,6),g=0;for(let h of e)for(let x of h.dates)x>=p&&x<=b&&(g+=h.durationMins/60);let y=Math.round(g*10)/10;return{week:je(p),value:y,label:`${y} hrs`}}),o=new Date(t+"T00:00:00Z"),i=o.getUTCDay(),d=new Date(o);d.setUTCDate(o.getUTCDate()+(i===0?-6:1-i));let u=new Date(d);u.setUTCDate(d.getUTCDate()+7);let m=new Map;for(let c of e){let l=Math.max(1,Math.ceil(c.durationMins/60));for(let p of c.dates){let b=new Date(p+"T00:00:00Z");if(b<d||b>=u)continue;let g=b.getUTCDay();for(let y=0;y<l;y++){let h=`${g}-${(c.startHour+y)%24}`,x=m.get(h)??{label:c.label,count:0};m.set(h,{label:x.label,count:x.count+1})}}}let v=[...m].map(([c,l])=>{let[p,b]=c.split("-").map(Number);return{day:p,hour:b,label:l.label,count:l.count}});n.innerHTML=`
    <div class="freed-hours">Recurring meetings take <strong>${r}</strong> hrs a year
      ${Z.size?"(kept series not counted)":""}</div>
    <div class="charts-row">
      <div class="chart-container"><div class="chart-title">Weekly Load (8 weeks)</div>
        <rv-load-chart id="load-chart"></rv-load-chart></div>
      <div class="chart-container"><div class="chart-title">Haunted Week Schedule</div>
        <rv-haunted-week id="haunted-week"></rv-haunted-week></div>
    </div>
    <div class="grave-row-label">Recurring meetings</div>
    <rv-crypt>${a}</rv-crypt><button id="back">Back</button>`,document.querySelector("#load-chart").chartData=s,document.querySelector("#haunted-week").weekData=v,document.getElementById("back")?.addEventListener("click",ge),document.querySelectorAll("rv-grave").forEach(c=>{c.addEventListener("click",()=>{let l=e.find(p=>p.key===c.getAttribute("data-key"));l&&qe(l,e,t)})})}function qe(e,t,n){let r=document.getElementById("lay-to-rest-dialog"),a=document.getElementById("dialog-series-name"),s=document.getElementById("dialog-drafts"),o=document.getElementById("dialog-keep");a&&(a.textContent=e.label);let i=e.annualToll.toFixed(1),d=(e.annualToll/2).toFixed(1),u=[{title:"End the series",text:`Hi all,
I'd like to end "${e.label}". It takes about ${i} hours a year of each person's time, and I think we can cover it in writing. If you still need it, reply this week and I'll keep it.`},{title:"Biweekly",text:`Hi all,
could we move "${e.label}" to every other week? That gives each of us back about ${d} hours a year. If something can't wait, I'll set up a short call.`},{title:"Make optional",text:`Hi all,
from next week "${e.label}" is optional. It takes about ${i} hours a year, so join when the agenda needs you; I'll share notes after each one.`}];s&&(s.innerHTML=u.map(m=>`<div class="draft"><div class="draft-title">${m.title}</div>
       <div class="draft-text">${C(m.text)}</div>
       <button class="copy-btn" data-text="${C(m.text)}">Copy</button></div>`).join(""),document.querySelectorAll(".copy-btn").forEach(m=>{m.addEventListener("click",()=>{let v=m.getAttribute("data-text");navigator.clipboard.writeText(v).catch(()=>{let c=document.createElement("textarea");c.value=v,document.body.appendChild(c),c.select(),document.execCommand("copy"),document.body.removeChild(c)}),m.textContent="Copied!",setTimeout(()=>{m.textContent="Copy"},2e3)})})),o&&(o.onclick=()=>{Z.add(e.key),r?.classList.remove("active"),Se(t,n)}),document.getElementById("dialog-close").onclick=()=>r?.classList.remove("active"),r?.classList.add("active")}function ge(){let e=document.getElementById("app");e&&(e.innerHTML=`
    <rv-dropzone id="dz" accept="ics">Drop an .ics calendar export or click to upload</rv-dropzone>
    <button id="sample-btn">Try the sample</button>`,document.querySelector("#dz")?.addEventListener("rv-file",t=>De(t.detail.name,t.detail.text)),document.getElementById("sample-btn")?.addEventListener("click",()=>De("sample.ics",ke)))}ge();
