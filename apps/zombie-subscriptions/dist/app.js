var J=(e,n,t)=>{if(!n.has(e))throw TypeError("Cannot "+t)};var E=(e,n,t)=>(J(e,n,"read from private field"),t?t.call(e):n.get(e)),C=(e,n,t)=>{if(n.has(e))throw TypeError("Cannot add the same private member more than once");n instanceof WeakSet?n.add(e):n.set(e,t)},j=(e,n,t,a)=>(J(e,n,"write to private field"),a?a.call(e,t):n.set(e,t),t);var D=(e,n,t)=>(J(e,n,"access private method"),t);var Me=[31,28,31,30,31,30,31,31,30,31,30,31];function R(e){return e%4===0&&e%100!==0||e%400===0}function q(e,n){return n===1&&R(e)?29:Me[n]}function G(e){let[n,t,a]=e.split("-").map(Number),r=0;if(n>=1970)for(let s=1970;s<n;s++)r+=R(s)?366:365;else for(let s=n;s<1970;s++)r-=R(s)?366:365;for(let s=0;s<t-1;s++)r+=q(n,s);return r+=a,r}function Se(e){let n=1970,t=e;if(t>=0)for(;t>0;){let s=R(n)?366:365;if(t>=s)t-=s,n++;else break}else for(;t<0;){n--;let s=R(n)?366:365;t+=s}let a=0;for(;a<12&&t>q(n,a);)t-=q(n,a),a++;let r=t;return`${n}-${String(a+1).padStart(2,"0")}-${String(r).padStart(2,"0")}`}function N(e,n){return Se(G(e)+n)}function W(e,n){let[t,a,r]=e.split("-").map(Number),s=a+n,o=t;for(;s>12;)s-=12,o++;for(;s<1;)s+=12,o--;let l=q(o,s-1),u=Math.min(r,l);return`${o}-${String(s).padStart(2,"0")}-${String(u).padStart(2,"0")}`}function X(e,n){return G(n)-G(e)}function ee(e,n){let t={};for(let a of e)n?.has(a.key)||(t[a.key]||(t[a.key]=[]),t[a.key].push(a));return t}var Le={weekly:"every week",biweekly:"every two weeks",fourweekly:"every four weeks",monthly:"every month",quarterly:"every quarter",yearly:"every year"},Ie=[{name:"weekly",periodDays:7,tolerance:1},{name:"biweekly",periodDays:14,tolerance:1},{name:"fourweekly",periodDays:28,tolerance:2},{name:"monthly",periodDays:30,tolerance:3,monthStep:1},{name:"quarterly",periodDays:91,tolerance:4,monthStep:3},{name:"yearly",periodDays:365,tolerance:5,monthStep:12}];function Re(e,n){if(e.length<2)return 0;if(n.monthStep){let t=1;for(let a=1;a<e.length;a++){let r=W(e[0],n.monthStep*a);Math.abs(X(r,e[a]))<=n.tolerance&&t++}return t/e.length}else{let t=[];for(let r=1;r<e.length;r++)t.push(X(e[r-1],e[r]));let a=0;for(let r of t)Math.abs(r-n.periodDays)<=n.tolerance&&a++;return a/t.length}}function Ne(e,n){if(e.length===0)return"";let t=e[e.length-1];return n.monthStep?W(e[0],n.monthStep*e.length):N(t,n.periodDays)}function Oe(e){if(e.length===0)return 0;if(e.every(r=>r===e[0]))return 1;let n=e.reduce((r,s)=>r+s,0)/e.length,t=e.reduce((r,s)=>r+(s-n)**2,0)/e.length,a=Math.sqrt(t);return a===0?1:n===0?0:Math.max(0,1-a/n)}function Fe(e){return[...e].sort()}function Ee(e){if(e.length<2)return null;let n=Fe(e.map(d=>d.date)),t=e.sort((d,m)=>d.date.localeCompare(m.date)).map(d=>d.amount),a=null;for(let d of Ie){let m=Re(n,d);m>=.75&&(!a||m>a.regularity)&&(a={cfg:d,regularity:m})}if(!a)return null;let r=a.cfg,s=Math.min(...t),o=Math.max(...t),l=(s+o)/2,u=r.name==="weekly"?52:r.name==="biweekly"?26:r.name==="fourweekly"?13:r.name==="monthly"?12:r.name==="quarterly"?4:1;return{key:e[0].key,label:e[0].label,cadence:r.name,dates:n,amounts:t,regularity:a.regularity,nextDate:Ne(n,r),typicalAmount:l,firstAmount:t[0],lastAmount:t[t.length-1],periodsPerYear:u,annualToll:l*u,stability:Oe(t),explain:`rose ${n.length} times, ${Le[r.name]} (\xB1${r.tolerance} days), ${Math.round(a.regularity*100)}% regular`}}function te(e,n){let t=[],a=[],r=[];for(let[s,o]of Object.entries(e)){if(o.length<2){r.push(s);continue}let l=Ee(o);l?t.push(l):a.push(s)}return{series:t,skipped:a,singles:r}}function ne(e,n){let t=e.length,a=n.length,r=Array(t+1).fill(null).map(()=>Array(a+1).fill(0));for(let s=0;s<=t;s++)r[s][0]=s;for(let s=0;s<=a;s++)r[0][s]=s;for(let s=1;s<=t;s++)for(let o=1;o<=a;o++)e[s-1]===n[o-1]?r[s][o]=r[s-1][o-1]:r[s][o]=1+Math.min(r[s-1][o],r[s][o-1],r[s-1][o-1]);return r[t][a]}function re(e){if(!e||typeof e!="string")return 0;let n=e.trim(),t=!1;n.startsWith("(")&&n.endsWith(")")?(t=!0,n=n.slice(1,-1)):n.startsWith("-")?(t=!0,n=n.slice(1)):n.startsWith("+")&&(n=n.slice(1)),n=n.replace(/[\s$€£¥₹₽₩₪₦₱₨₡₵₴₸₹₺₼₾฿₿₱฿¢¤]/g,"");let a=n.match(/[\d.,]/g);if(!a)return t?-0:0;let r=a.join(""),s=r.lastIndexOf(","),o=r.lastIndexOf("."),l=Math.max(s,o),u=r;if(l>-1){let m=r.length-l-1,y=l;if(m===2||m===3){let c=r[l],g=c===","?".":",";u=r.replace(new RegExp("\\"+g,"g"),""),u=u.replace(c,".")}else u=r.replace(/[,.]/g,"")}let d=parseFloat(u);return t?-d:d}function se(e=14,n=new Date){if(e<1||e>60)throw new Error("months must be between 1 and 60");let t=["Date,Description,Amount"],a=new Date(n.getFullYear(),n.getMonth()-(e-1),1),r=d=>d.getTime()<=n.getTime(),s=[{name:"MOONLIT STREAMING",cadence:"monthly",day:15,amounts:[12.99,13.49,13.99,14.49,14.99,15.49,15.99,16.49,16.99,17.49,17.99,17.99,17.99,17.99]},{name:"CRYPTCLOUD STORAGE",cadence:"monthly",day:5,amount:8.99},{name:"BATWING FITNESS",cadence:"monthly",day:1,amounts:[1,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99,29.99]},{name:"GHOUL GAZETTE",cadence:"yearly",month:0,day:20,amount:49.99},{name:"HEXBOX MUSIC",cadence:"monthly",day:10,amount:9.99},{name:"HEXBOX MUSIX",cadence:"monthly",day:10,amount:9.99}],o=[5,12,19,26],l=[120,150,90,110,140,130];function u(d){let m=String(d.getMonth()+1).padStart(2,"0"),y=String(d.getDate()).padStart(2,"0");return`${m}/${y}/${d.getFullYear()}`}for(let d=0;d<e;d++){let m=new Date(a);m.setMonth(m.getMonth()+d);for(let c of s)if(c.cadence==="monthly"){let g=new Date(m.getFullYear(),m.getMonth(),c.day),h="amounts"in c?c.amounts:[c.amount],i=h[Math.min(d,h.length-1)];r(g)&&t.push(`${u(g)},"${c.name}",${i.toFixed(2)}`)}else if(c.cadence==="yearly"&&d%12===c.month){let g=new Date(m.getFullYear(),m.getMonth(),c.day);r(g)&&t.push(`${u(g)},"${c.name}",${c.amount.toFixed(2)}`)}let y=new Date(m.getFullYear(),m.getMonth(),1);r(y)&&t.push(`${u(y)},RENT PAYMENT,-1500.00`);for(let c=0;c<o.length;c++){let g=new Date(m.getFullYear(),m.getMonth(),o[c]),h=l[(d*o.length+c)%l.length];r(g)&&t.push(`${u(g)},"GROCERY MARKET CHAIN",-${h}.00`)}}return t.join(`
`)}function ae(e,n){let t=n?.delimiter||",",a=He(e,t);if(a.length===0)return[];let r=n?.headers||a[0];return(n?.headers?a:a.slice(1)).map(o=>{let l={};for(let u=0;u<r.length;u++)l[r[u]]=o[u]||"";return l})}function He(e,n){let t=[],a=[],r="",s=!1,o=0;for(;o<e.length;){let l=e[o];if(l==='"')if(s&&e[o+1]==='"'){r+='"',o+=2;continue}else{s=!s,o++;continue}if(l===n&&!s){a.push(r),r="",o++;continue}if((l===`
`||l==="\r")&&!s){(r||a.length>0)&&(a.push(r),a.some(u=>u)&&t.push(a),a=[],r=""),l==="\r"&&e[o+1]===`
`?o+=2:o++;continue}r+=l,o++}return(r||a.length>0)&&(a.push(r),a.some(l=>l)&&t.push(a)),t}function oe(e,n){if(!e)return null;if(e=e.trim(),/^\d{4}-\d{2}-\d{2}$/.test(e)){let[r,s,o]=e.split("-").map(Number);return A(r,s,o)?e:null}let t=[];if(e.includes("-")?t=e.split("-"):e.includes("/")?t=e.split("/"):e.includes(".")&&(t=e.split(".")),t.length!==3)return null;let a=t.map(Number).filter(r=>!isNaN(r));if(a.length!==3)return null;if(t[0].length===4){let r=a[0],s=a[1],o=a[2];if(s>=1&&s<=12&&A(r,s,o))return T(r,s,o);if(o>=1&&o<=12&&A(r,o,s))return T(r,o,s)}else if(t[2].length===4){let r=a[2],s=a[0],o=a[1];if(n==="mdy"){if(s>=1&&s<=12&&A(r,s,o))return T(r,s,o)}else if(n==="dmy"){if(o>=1&&o<=12&&A(r,o,s))return T(r,o,s)}else{if(s>12&&o>=1&&o<=12&&A(r,o,s))return T(r,o,s);if(o>12&&s>=1&&s<=12&&A(r,s,o))return T(r,s,o);if(s>=1&&s<=12&&A(r,s,o))return T(r,s,o)}}return null}function A(e,n,t){if(n<1||n>12||t<1)return!1;let a=[31,28,31,30,31,30,31,31,30,31,30,31],r=e%4===0&&e%100!==0||e%400===0,s=n===2&&r?29:a[n-1];return t<=s}function T(e,n,t){return`${e}-${String(n).padStart(2,"0")}-${String(t).padStart(2,"0")}`}function ie(e){for(let n of e){let t=n.split(/[-/.]/).map(Number);if(t.length===3){let a=t[0],r=t[1];if(a>12)return"dmy";if(r>12)return"mdy"}}return"unknown"}var Ye=`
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
  }`;function Ue(){if(typeof document>"u"||!("adoptedStyleSheets"in document)||typeof CSSStyleSheet>"u"||!("replaceSync"in CSSStyleSheet.prototype))return;let e=new CSSStyleSheet;e.replaceSync(Ye),document.adoptedStyleSheets=[e,...document.adoptedStyleSheets]}var we=`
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
`;function Pe(e){if(typeof CSSStyleSheet<"u"&&"replaceSync"in CSSStyleSheet.prototype){let n=new CSSStyleSheet;return n.replaceSync(we+e),n}return null}function Be(e){let n=document.createElement("style");return n.textContent=we+e,n}function M(e,n){let t=Pe(n);t?e.adoptedStyleSheets=[t]:e.prepend(Be(n))}function $e(e,n){let t=new Date(e.slice(0,10)+"T00:00:00");return isNaN(t.getTime())?"unknown":new Intl.DateTimeFormat("en-US",{year:"numeric",month:n,day:"numeric"}).format(t)}var Ve={weekly:"weekly",biweekly:"every two weeks",fourweekly:"every four weeks",monthly:"monthly",quarterly:"quarterly",yearly:"yearly"},w,O,ce,le=class extends HTMLElement{constructor(){super();C(this,O);C(this,w,void 0);this.attachShadow({mode:"open"})}connectedCallback(){let t=this.shadowRoot;M(t,`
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
    `);let a=(this.getAttribute("accept")??"").toLowerCase(),r=a==="csv"?"CSV file":a==="ics"?"ICS calendar file":"CSV or ICS";t.innerHTML+=`
      <span class="icon" aria-hidden="true">\u26B0\uFE0F</span>
      <p><slot>Drop a file here, or press Enter to browse</slot></p>
      <p class="hint">${r} \u2014 nothing leaves your device</p>
    `,j(this,w,document.createElement("input")),E(this,w).type="file",E(this,w).accept=a==="csv"?".csv,text/csv":a==="ics"?".ics,text/calendar":".csv,.ics,text/csv,text/calendar",E(this,w).setAttribute("aria-hidden","true"),E(this,w).tabIndex=-1,Object.assign(E(this,w).style,{position:"absolute",opacity:"0",pointerEvents:"none"}),this.append(E(this,w)),this.setAttribute("role","button"),this.setAttribute("tabindex","0"),this.addEventListener("dragover",s=>{s.preventDefault(),this.toggleAttribute("drag",!0)}),this.addEventListener("dragleave",()=>this.toggleAttribute("drag",!1)),this.addEventListener("drop",s=>{s.preventDefault(),this.toggleAttribute("drag",!1),D(this,O,ce).call(this,s.dataTransfer?.files)}),this.addEventListener("click",()=>E(this,w).click()),this.addEventListener("keydown",s=>{(s.key==="Enter"||s.key===" ")&&(s.preventDefault(),E(this,w).click())}),E(this,w).addEventListener("change",()=>D(this,O,ce).call(this,E(this,w).files??void 0))}};w=new WeakMap,O=new WeakSet,ce=function(t){if(t)for(let a of t){let r=new FileReader;r.onload=()=>{this.dispatchEvent(new CustomEvent("rv-file",{bubbles:!0,composed:!0,detail:{name:a.name,text:r.result}}))},r.readAsText(a)}};var de=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"})}connectedCallback(){M(this.shadowRoot,`
      :host { display: block; }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 1.25rem;
      }
    `),this.shadowRoot.innerHTML+='<div class="grid" role="list"><slot></slot></div>'}},F,ue,_=class extends HTMLElement{constructor(){super();C(this,F);this.attachShadow({mode:"open"})}set data(t){this.setAttribute("name",t.label),this.setAttribute("cadence",t.cadence),this.setAttribute("toll",String(t.amount))}connectedCallback(){D(this,F,ue).call(this)}attributeChangedCallback(){this.isConnected&&D(this,F,ue).call(this)}};F=new WeakSet,ue=function(){let t=this.shadowRoot,a=this.getAttribute("name")??"Unknown",r=this.getAttribute("cadence")??"?",s=this.getAttribute("next")??"",o=parseFloat(this.getAttribute("toll")??"0"),l=this.getAttribute("toll-unit")??"$",u=this.getAttribute("toll-label")??"Annual toll",d=this.getAttribute("next-label")??"Next rising",m=this.getAttribute("lay-label")??"Lay to rest",y=this.getAttribute("keep-label")??"Still alive \u2014 keep",c=Ve[r]??r,g=parseFloat(this.getAttribute("stability")??"1"),h=this.getAttribute("explain")??"",i=this.id||a,b=g>=.8,$=b?"stable":"irregular",k=b?"var(--rv-accent)":"var(--rv-amber)",S=l==="$"?`$${o.toFixed(2)}/yr`:`${o} ${l}`,L=s?$e(s,"short"):"unknown";M(t,`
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
        background: color-mix(in srgb, ${k} 20%, transparent);
        color: ${k};
        border: 1px solid ${k};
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
    `),t.innerHTML=`
      <article role="listitem" aria-label="${p(a)} \u2014 ${p(c)}">
        <div class="stone">
          <h3 class="name">${p(a)}</h3>
          <p class="cadence">${p(c)}</p>
        </div>
        <div class="body">
          <dl>
            <div class="row">
              <dt>${p(d)}</dt>
              <dd>${p(L)}</dd>
            </div>
            <div class="row">
              <dt>${p(u)}</dt>
              <dd class="toll-value">${p(S)}</dd>
            </div>
            <div class="row">
              <dt>Stability</dt>
              <dd><span class="stability-badge">${p($)}</span></dd>
            </div>
          </dl>
          ${h?`<p class="explain">${p(h)}</p>`:""}
          <div class="findings"><slot name="finding"></slot></div>
        </div>
        <div class="actions">
          ${m?`<button class="btn-lay" data-key="${p(i)}">${p(m)}</button>`:""}
          ${y?`<button class="btn-keep" data-key="${p(i)}">${p(y)}</button>`:""}
        </div>
      </article>
    `,t.querySelector(".btn-lay")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-lay-to-rest",{bubbles:!0,composed:!0,detail:{key:i}}))}),t.querySelector(".btn-keep")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:i}}))})},_.observedAttributes=["name","cadence","next","toll","toll-unit","toll-label","next-label","lay-label","keep-label","stability","explain"];var H,pe,Z=class extends HTMLElement{constructor(){super();C(this,H);this.attachShadow({mode:"open"})}connectedCallback(){D(this,H,pe).call(this)}attributeChangedCallback(){this.isConnected&&D(this,H,pe).call(this)}};H=new WeakSet,pe=function(){let t=this.shadowRoot,a=this.getAttribute("label")??"",r=this.getAttribute("date")??"",s="";if(r){let o=new Date(r.slice(0,10)+"T00:00:00").getTime()-Date.now(),l=Math.ceil(o/864e5);s=l>0?`in ${l} day${l===1?"":"s"}`:l===0?"today":"past due"}M(t,`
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
    `),t.innerHTML=`
      <span class="label">${p(a)}<slot></slot></span>
      ${s?`<span class="count" aria-label="next occurrence">${p(s)}</span>`:""}
    `},Z.observedAttributes=["date","label"];var I,Y,fe,me=class extends HTMLElement{constructor(){super();C(this,Y);C(this,I,[]);this.attachShadow({mode:"open"})}set weekData(t){j(this,I,t),this.isConnected&&D(this,Y,fe).call(this)}connectedCallback(){D(this,Y,fe).call(this)}};I=new WeakMap,Y=new WeakSet,fe=function(){let t=this.shadowRoot,a=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],r=new Map;for(let c of E(this,I))r.set(`${c.day}-${c.hour}`,{label:c.label,count:c.count});M(t,`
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
    `);let s=E(this,I).map(c=>c.hour),o=Math.max(0,Math.min(8,...s)),l=Math.min(23,Math.max(18,...s)),u='<tr><th scope="col" class="hour-label corner"></th>';for(let c of a)u+=`<th scope="col">${c}</th>`;u+="</tr>";let d="";for(let c=o;c<=l;c++){let g=`${String(c).padStart(2,"0")}:00`;d+=`<tr><th scope="row" class="hour-label">${g}</th>`;for(let h=0;h<7;h++){let i=r.get(`${h}-${c}`),b=i?Math.min(i.count,4):0,$=b>=2?'data-rattle="1"':"",k=i?`title="${p(i.label)}"`:"";d+=`<td class="cell" data-count="${b}" ${$} ${k} ${i?'tabindex="0"':'tabindex="-1"'} role="gridcell" aria-label="${p(i?.label??"")}"></td>`}d+="</tr>"}let m=[...r.entries()].sort(([c],[g])=>c.localeCompare(g)),y="";m.length>0&&(y=`
        <table class="text-table" aria-label="Meeting schedule text table">
          <caption>Schedule</caption>
          <thead><tr><th>Day</th><th>Hour</th><th>Meeting</th><th>Count</th></tr></thead>
          <tbody>${m.map(([g,h])=>{let[i,b]=g.split("-").map(Number);return`<tr><td>${a[i]}</td><td>${String(b).padStart(2,"0")}:00</td><td>${p(h.label)}</td><td>${h.count}</td></tr>`}).join("")}</tbody>
        </table>`),t.innerHTML=`
      <table role="grid" aria-label="Weekly meeting heatmap">
        <thead>${u}</thead>
        <tbody>${d}</tbody>
      </table>
      ${y}
    `};var U,P,be,ge=class extends HTMLElement{constructor(){super();C(this,P);C(this,U,[]);this.attachShadow({mode:"open"})}set chartData(t){j(this,U,t),this.isConnected&&D(this,P,be).call(this)}connectedCallback(){D(this,P,be).call(this)}};U=new WeakMap,P=new WeakSet,be=function(){let t=this.shadowRoot,a=E(this,U).slice(0,8),r=Math.max(...a.map(l=>l.value),1);M(t,`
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
    `);let s=a.map(l=>{let u=l.value/r*100;return`
        <div class="bar-wrap">
          <div class="bar" role="img" aria-label="${p(l.label)}: ${l.value}"
               data-pct="${u.toFixed(2)}"></div>
          <span class="week-label">${p(l.week)}</span>
        </div>`}).join(""),o=a.map(l=>`<tr><td>${p(l.week)}</td><td>${p(l.label)}</td><td>${l.value}</td></tr>`).join("");t.innerHTML=`
      <div class="chart" role="img" aria-label="8-week load chart">${s}</div>
      <table class="text-table" aria-label="Load chart data">
        <caption>Weekly load</caption>
        <thead><tr><th>Week</th><th>Label</th><th>Value</th></tr></thead>
        <tbody>${o}</tbody>
      </table>
    `,t.querySelectorAll(".bar").forEach(l=>{l.style.height=`${l.dataset.pct??0}%`})};var B,he,K=class extends HTMLElement{constructor(){super();C(this,B);this.attachShadow({mode:"open"})}connectedCallback(){D(this,B,he).call(this)}attributeChangedCallback(){this.isConnected&&D(this,B,he).call(this)}};B=new WeakSet,he=function(){let t=this.shadowRoot,a=this.getAttribute("name")??"this subscription",r=this.getAttribute("next-date")??"",s=this.getAttribute("typical-amount")??"",o=this.getAttribute("series-key")??a,l=this.getAttribute("heading")??"Lay to rest",u=this.getAttribute("next-label")??"Next charge",d=this.getAttribute("amount-unit")??"$",m=this.getAttribute("legend")??"Cancellation checklist",y=this.getAttribute("steps"),c=this.getAttribute("confirm-label")??"Mark laid to rest",g=this.getAttribute("keep-label")??"Still alive \u2014 keep it",h=y?y.split("|").map(S=>p(S.trim())):["Find your account in the app or website","Navigate to subscriptions or billing",`Select <em>${p(a)}</em> and request cancellation`,"Save the confirmation email or screenshot","Check next statement to confirm no charge"],i=this.getAttribute("remind-date")||r,b=this.getAttribute("remind-summary")??`Check: ${a} cancelled?`,$=s?d==="$"?` \xB7 $${p(s)}`:` \xB7 ${p(s)} ${p(d)}`:"",k=r?$e(r,"long"):"unknown";M(t,`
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
    `),t.innerHTML=`
      <h3>${p(l)}: ${p(a)}</h3>
      <p class="sub">${p(u)}: ${p(k)}${$}</p>
      <fieldset>
        <legend>${p(m)}</legend>
        <ol>
          ${h.map(S=>`<li><label><input type="checkbox"><span>${S}</span></label></li>`).join("")}
        </ol>
      </fieldset>
      <div class="actions">
        <button class="btn-ics" id="ics-btn">Download reminder .ics</button>
        ${c?`<button class="btn-confirm" id="confirm-btn">${p(c)}</button>`:""}
        ${g?`<button class="btn-keep" id="keep-btn">${p(g)}</button>`:""}
      </div>
    `,t.getElementById("confirm-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-confirmed-lay",{bubbles:!0,composed:!0,detail:{key:o}}))}),t.getElementById("keep-btn")?.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-keep",{bubbles:!0,composed:!0,detail:{key:o}}))}),t.getElementById("ics-btn")?.addEventListener("click",()=>{let S=ze(b,i||new Date().toISOString().slice(0,10));this.dispatchEvent(new CustomEvent("rv-ics-download",{bubbles:!0,composed:!0,detail:{key:o,icsText:S}}));let L=new Blob([S],{type:"text/calendar"}),ke=URL.createObjectURL(L),Q=document.createElement("a");Q.href=ke,Q.download=`${o.replace(/\s+/g,"-")}-reminder.ics`,Q.click(),URL.revokeObjectURL(ke)})},K.observedAttributes=["name","next-date","typical-amount","series-key","heading","next-label","amount-unit","legend","steps","confirm-label","keep-label","remind-date","remind-summary"];function p(e){return String(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function ze(e,n){let t=new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z",a=n.replace(/-/g,""),r=e.replace(/([\\,;])/g,"\\$1");return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//EN","BEGIN:VEVENT",`UID:revenant-${t}@revenant`,`DTSTAMP:${t}`,`DTSTART;VALUE=DATE:${a}`,`SUMMARY:${r}`,"BEGIN:VALARM","TRIGGER:-P1D","ACTION:DISPLAY",`DESCRIPTION:${r}`,"END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function ye(){customElements.get("rv-grave")||Ue(),customElements.get("rv-dropzone")||customElements.define("rv-dropzone",le),customElements.get("rv-crypt")||customElements.define("rv-crypt",de),customElements.get("rv-grave")||customElements.define("rv-grave",_),customElements.get("rv-rising")||customElements.define("rv-rising",Z),customElements.get("rv-haunted-week")||customElements.define("rv-haunted-week",me),customElements.get("rv-load-chart")||customElements.define("rv-load-chart",ge),customElements.get("rv-lay-to-rest")||customElements.define("rv-lay-to-rest",K)}function ve(e){if(!e||typeof e!="string")return"";let n=e.trim();n=n.toUpperCase();let t=["APPLE.COM/BILL ","AMZN MKTP ","PAYPAL *","GOOGLE *","POS ","ACH ","DEBIT ","CARD ","SQ *"];for(let a of t)if(n.startsWith(a)){n=n.slice(a.length).trim();break}return n=n.replace(/\s*[A-F0-9]{4,}$/,""),n=n.replace(/\s*\d{4,}$/,""),n=n.replace(/\s+/g," "),n.trim()}function je(e){if(e.amounts.length<2)return null;let n=e.firstAmount,t=e.lastAmount;if(Math.abs(n-t)<.01)return null;let a=(t-n)/n*100;return a>=5?{rule:"price-creep",message:`This zombie got hungrier: +${a.toFixed(1)}%`}:null}function qe(e){if(e.amounts.length<2)return null;let n=e.firstAmount;if(n>1)return null;for(let t=1;t<e.amounts.length;t++)if(e.amounts[t]>=n*3)return{rule:"risen-from-trial",message:`Rose from a free trial on ${new Intl.DateTimeFormat("en-US",{month:"short",day:"numeric",year:"numeric"}).format(new Date(e.dates[t]+"T00:00:00"))}`};return null}function Ge(e,n){for(let t of n){if(t.key===e.key||t.cadence!==e.cadence)continue;if(ne(e.key,t.key)<=2)return{rule:"duplicate-haunting",message:"Two graves, one zombie?"}}return null}function De(e,n){let t=[],a=qe(e);if(a&&t.push(a),!a){let s=je(e);s&&t.push(s)}let r=Ge(e,n);return r&&t.push(r),t}ye();var v=document.querySelector("main"),x=e=>String(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"),We=e=>new Intl.DateTimeFormat("en-US",{year:"numeric",month:"short",day:"numeric"}).format(new Date(e+"T00:00:00")),f={occurrences:[],series:[],kept:new Set,laid:new Set,usedCount:0,creditCount:0,skipCount:0,isSample:!1};function xe(){v.innerHTML=`
    <section class="drop-section">
      <header class="app-header">
        <h1 class="app-title">Zombie Subscriptions</h1>
        <p class="app-lead">Drop a bank statement CSV and see every subscription as a grave.</p>
      </header>
      <rv-dropzone id="dz" accept="csv">Drop CSV here, or press Enter to browse</rv-dropzone>
      <p class="sample-hint">No statement handy?
        <button id="sample-btn" class="btn-ghost">Try the sample</button></p>
      <p class="privacy-note">Files never leave your device.
        CSP <code>connect-src 'none'</code> blocks all network.</p>
    </section>`,v.querySelector("rv-dropzone")?.addEventListener("rv-file",e=>{let{name:n,text:t}=e.detail;Ce(n,t,!1)}),v.querySelector("#sample-btn")?.addEventListener("click",()=>Ce("sample-bank.csv",se(),!0))}function Xe(e){let n=Object.keys(e[0]),t=n.map(o=>`<option value="${x(o)}">${x(o)}</option>`).join(""),a=o=>n.find(l=>o.test(l.toLowerCase()))??n[0],r=n.flatMap(o=>e.slice(0,20).map(l=>l[o])).filter(Boolean),s=ie(r);v.innerHTML=`
    <section class="map-section">
      <h2 class="section-title">Map columns</h2>
      <form id="map-form" class="map-form" novalidate>
        <label class="field-label">Date<select id="dc" class="field-select">${t}</select></label>
        <label class="field-label">Description
          <select id="xc" class="field-select">${t}</select></label>
        <label class="field-label">Amount
          <select id="ac" class="field-select">${t}</select></label>
        <label class="field-label">Debit sign
          <select id="sg" class="field-select">
            <option value="neg">Debits are negative (\u2212150.00)</option>
            <option value="pos">Debits are positive (150.00)</option>
          </select></label>
        ${s!=="unknown"?`<p class="hint-note">Date format hint: <strong>${s}</strong></p>`:""}
        <button type="submit" class="btn-primary">Find zombies</button>
      </form></section>`,v.querySelector("#dc").value=a(/date/),v.querySelector("#xc").value=a(/desc|merchant|payee|name/),v.querySelector("#ac").value=a(/amount|amt|sum|debit|credit/),v.querySelector("#map-form")?.addEventListener("submit",o=>{o.preventDefault(),Te(e,v.querySelector("#dc").value,v.querySelector("#xc").value,v.querySelector("#ac").value,v.querySelector("#sg").value)})}function Te(e,n,t,a,r){let s=0,o=0,l=0,u=[];for(let d of e){let m=d[n]?.trim(),y=d[t]?.trim(),c=d[a]?.trim();if(!m||!y||!c){l++;continue}let g=oe(m);if(!g){l++;continue}let h=re(c);if(r==="neg"?h>=0:h<=0){o++;continue}let i=ve(y);if(!i){l++;continue}u.push({label:y,key:i,date:g,amount:Math.abs(h),unit:"money",source:y}),s++}f.occurrences=u,f.usedCount=s,f.creditCount=o,f.skipCount=l,f.series=te(ee(u),ve).series,f.isSample&&f.kept.add("RENT PAYMENT"),z()}var V=e=>e.lastAmount*e.periodsPerYear;function z(){let e={};for(let i of f.series)e[i.key]=De(i,f.series);let n=f.series.filter(i=>!f.laid.has(i.key)).sort((i,b)=>{let $=f.kept.has(i.key)?1:0,k=f.kept.has(b.key)?1:0;if($!==k)return $-k;let S=i.stability>=.8?1:0,L=b.stability>=.8?1:0;return S!==L?L-S:V(b)-V(i)}),t=n.filter(i=>!f.kept.has(i.key)).reduce((i,b)=>i+V(b),0),a=f.series.filter(i=>f.laid.has(i.key)),r=a.reduce((i,b)=>i+V(b),0),s="",o="";for(let i of f.occurrences)(!s||i.date<s)&&(s=i.date),(!o||i.date>o)&&(o=i.date);let[l,u]=s.split("-").map(Number),[d,m]=o.split("-").map(Number),y=s&&o?Math.max(1,(d-l)*12+(m-u)+1):0,c=n.map(i=>{let $=(e[i.key]??[]).map(S=>`<span slot="finding" class="finding-chip">${x(S.message)}</span>`).join(""),k=f.kept.has(i.key)?" grave-kept":"";return`<rv-grave id="${x(i.key)}" name="${x(i.label)}"
      cadence="${x(i.cadence)}" next="${x(i.nextDate)}" toll="${V(i).toFixed(2)}"
      toll-unit="$" stability="${i.stability.toFixed(3)}" explain="${x(i.explain)}"
      class="grave-card${k}">${$}</rv-grave>`}).join(""),g=new Date().toISOString().slice(0,10),h=n.filter(i=>!f.kept.has(i.key)&&i.nextDate>g).sort((i,b)=>i.nextDate.localeCompare(b.nextDate)).slice(0,4).map(i=>`<rv-rising date="${x(i.nextDate)}" label="${x(i.label)}"></rv-rising>`).join("");v.innerHTML=`
    <header class="crypt-header">
      <div class="crypt-title-row">
        <h1 class="app-title">Zombie Subscriptions</h1>
        <button id="back-btn" class="btn-ghost">\u2190 Load another file</button>
      </div>
      <div class="crypt-stats">
        <span class="stat-pill stat-graves">
          ${n.length} grave${n.length!==1?"s":""} rising</span>
        <span class="stat-pill stat-toll">$${t.toFixed(2)}/yr</span>
        <span class="stat-pill stat-span">${y} month${y!==1?"s":""} of data</span>
      </div>
      ${h?`<div class="rising-chips">${h}</div>`:""}
      <p class="row-counts">Rows: ${f.usedCount} used \xB7 ${f.creditCount} credits \xB7
        ${f.skipCount} unparseable</p>
      <p class="cr-cite">C+R Research, 2022: people guessed their subscriptions cost $86 a month;
        itemised, they came to $219.
        <a href="https://www.crresearch.com/blog/subscription-service-statistics-and-costs/"
          target="_blank" rel="noopener">Source</a></p>
    </header>
    <rv-crypt id="crypt">${c}</rv-crypt>
    ${a.length>0?`<section class="laid-section">
      <h3 class="laid-title">\u26B0 Laid to rest \u2014 $${r.toFixed(2)}/yr freed</h3>
      <ul class="laid-list">${a.map(i=>`<li>${x(i.label)}</li>`).join("")}</ul>
    </section>`:""}`,v.addEventListener("rv-lay-to-rest",i=>{let b=i.detail.key,$=f.series.find(k=>k.key===b);$&&_e($)},{once:!1}),v.addEventListener("rv-keep",i=>{let b=i.detail.key;f.kept.has(b)?f.kept.delete(b):f.kept.add(b),z()}),v.querySelector("#back-btn")?.addEventListener("click",()=>{Object.assign(f,{occurrences:[],series:[],usedCount:0,creditCount:0,skipCount:0,isSample:!1}),f.kept.clear(),f.laid.clear(),xe()})}function _e(e){let n=N(e.nextDate,-3);v.innerHTML=`
    <section class="ltr-section">
      <button id="ltr-back" class="btn-ghost">\u2190 Back to graveyard</button>
      <rv-lay-to-rest name="${x(e.label)}" next-date="${x(e.nextDate)}"
        typical-amount="${e.lastAmount.toFixed(2)}" series-key="${x(e.key)}"
        remind-date="${x(n)}" remind-summary="${x(`Verify ${e.label} cancelled`)}">
      </rv-lay-to-rest>
      <p class="reminder-note">Reminder set for <strong>${x(We(n))}</strong>
        \u2014 3 days before the next charge.</p>
    </section>`,v.querySelector("#ltr-back")?.addEventListener("click",()=>z()),v.addEventListener("rv-confirmed-lay",t=>{let a=t.detail.key;f.laid.add(a),f.kept.delete(a),z()},{once:!0}),v.addEventListener("rv-keep",t=>{f.kept.add(t.detail.key),z()},{once:!0})}function Ce(e,n,t){let a=n.split(`
`).filter(r=>!r.trimStart().startsWith("#")).join(`
`);try{let r=ae(a);if(!r.length){Ae("No data found in file \u2014 is it a valid CSV?");return}f.isSample=t,t?Te(r,"Date","Description","Amount","pos"):Xe(r)}catch(r){Ae("Could not parse CSV: "+String(r))}}function Ae(e){v.innerHTML=`<section class="error-section">
    <p class="error-msg">${x(e)}</p>
    <button id="eb" class="btn-ghost">\u2190 Try again</button></section>`,v.querySelector("#eb")?.addEventListener("click",()=>xe())}xe();
