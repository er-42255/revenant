var W=[31,28,31,30,31,30,31,31,30,31,30,31];function h(t){return t%4===0&&t%100!==0||t%400===0}function x(t,e){return e===1&&h(t)?29:W[e]}function k(t){let[e,r,s]=t.split("-").map(Number),i=0;if(e>=1970)for(let n=1970;n<e;n++)i+=h(n)?366:365;else for(let n=e;n<1970;n++)i-=h(n)?366:365;for(let n=0;n<r-1;n++)i+=x(e,n);return i+=s,i}function U(t){let e=1970,r=t;if(r>=0)for(;r>0;){let n=h(e)?366:365;if(r>=n)r-=n,e++;else break}else for(;r<0;){e--;let n=h(e)?366:365;r+=n}let s=0;for(;s<12&&r>x(e,s);)r-=x(e,s),s++;let i=r;return`${e}-${String(s+1).padStart(2,"0")}-${String(i).padStart(2,"0")}`}function y(t,e){return U(k(t)+e)}function E(t,e){let[r,s,i]=t.split("-").map(Number),n=s+e,o=r;for(;n>12;)n-=12,o++;for(;n<1;)n+=12,o--;let a=x(o,n-1),l=Math.min(i,a);return`${o}-${String(n).padStart(2,"0")}-${String(l).padStart(2,"0")}`}function C(t,e){return k(e)-k(t)}function S(t,e){let r={};for(let s of t)e?.has(s.key)||(r[s.key]||(r[s.key]=[]),r[s.key].push(s));return r}var q=[{name:"weekly",periodDays:7,tolerance:1},{name:"biweekly",periodDays:14,tolerance:1},{name:"fourweekly",periodDays:28,tolerance:2},{name:"monthly",periodDays:30,tolerance:3,monthStep:1},{name:"quarterly",periodDays:91,tolerance:4,monthStep:3},{name:"yearly",periodDays:365,tolerance:5,monthStep:12}];function _(t,e){if(t.length<2)return 0;if(e.monthStep){let r=1;for(let s=1;s<t.length;s++){let i=E(t[0],e.monthStep*s);Math.abs(C(i,t[s]))<=e.tolerance&&r++}return r/t.length}else{let r=[];for(let i=1;i<t.length;i++)r.push(C(t[i-1],t[i]));let s=0;for(let i of r)Math.abs(i-e.periodDays)<=e.tolerance&&s++;return s/r.length}}function Z(t,e){if(t.length===0)return"";let r=t[t.length-1];return e.monthStep?E(t[0],e.monthStep*t.length):y(r,e.periodDays)}function X(t){if(t.length===0)return 0;if(t.every(i=>i===t[0]))return 1;let e=t.reduce((i,n)=>i+n,0)/t.length,r=t.reduce((i,n)=>i+(n-e)**2,0)/t.length,s=Math.sqrt(r);return s===0?1:e===0?0:Math.max(0,1-s/e)}function K(t){return[...t].sort()}function j(t){if(t.length<2)return null;let e=K(t.map(u=>u.date)),r=t.sort((u,d)=>u.date.localeCompare(d.date)).map(u=>u.amount),s=null;for(let u of q){let d=_(e,u);d>=.75&&(!s||d>s.regularity)&&(s={cfg:u,regularity:d})}if(!s)return null;let i=s.cfg,n=Math.min(...r),o=Math.max(...r),a=(n+o)/2,l=i.name==="weekly"?52:i.name==="biweekly"?26:i.name==="fourweekly"?13:i.name==="monthly"?12:i.name==="quarterly"?4:1;return{key:t[0].key,label:t[0].label,cadence:i.name,dates:e,amounts:r,regularity:s.regularity,nextDate:Z(e,i),typicalAmount:a,firstAmount:r[0],lastAmount:r[r.length-1],periodsPerYear:l,annualToll:a*l,stability:X(r),explain:`rose ${e.length} times, every ${i.name} (\xB1${i.tolerance} days), ${Math.round(s.regularity*100)}% regular`}}function $(t,e){let r=[],s=[],i=[];for(let[n,o]of Object.entries(t)){if(o.length<2){i.push(n);continue}let a=j(o);a?r.push(a):s.push(n)}return{series:r,skipped:s,singles:i}}function R(t,e){let r=t.length,s=e.length,i=Array(r+1).fill(null).map(()=>Array(s+1).fill(0));for(let n=0;n<=r;n++)i[n][0]=n;for(let n=0;n<=s;n++)i[0][n]=n;for(let n=1;n<=r;n++)for(let o=1;o<=s;o++)t[n-1]===e[o-1]?i[n][o]=i[n-1][o-1]:i[n][o]=1+Math.min(i[n-1][o],i[n][o-1],i[n-1][o-1]);return i[r][s]}function A(t){if(!t||typeof t!="string")return 0;let e=t.trim(),r=!1;e.startsWith("(")&&e.endsWith(")")?(r=!0,e=e.slice(1,-1)):e.startsWith("-")?(r=!0,e=e.slice(1)):e.startsWith("+")&&(e=e.slice(1)),e=e.replace(/[\s$€£¥₹₽₩₪₦₱₨₡₵₴₸₹₺₼₾฿₿₱฿¢¤]/g,"");let s=e.match(/[\d.,]/g);if(!s)return r?-0:0;let i=s.join(""),n=i.lastIndexOf(","),o=i.lastIndexOf("."),a=Math.max(n,o),l=i;if(a>-1){let d=i.length-a-1,f=a;if(d===2||d===3){let g=i[a],v=g===","?".":",";l=i.replace(new RegExp("\\"+v,"g"),""),l=l.replace(g,".")}else l=i.replace(/[,.]/g,"")}let u=parseFloat(l);return r?-u:u}function T(t,e){let r=e?.delimiter||",",s=Q(t,r);if(s.length===0)return[];let i=e?.headers||s[0];return(e?.headers?s:s.slice(1)).map(o=>{let a={};for(let l=0;l<i.length;l++)a[i[l]]=o[l]||"";return a})}function Q(t,e){let r=[],s=[],i="",n=!1,o=0;for(;o<t.length;){let a=t[o];if(a==='"')if(n&&t[o+1]==='"'){i+='"',o+=2;continue}else{n=!n,o++;continue}if(a===e&&!n){s.push(i),i="",o++;continue}if((a===`
`||a==="\r")&&!n){(i||s.length>0)&&(s.push(i),s.some(l=>l)&&r.push(s),s=[],i=""),a==="\r"&&t[o+1]===`
`?o+=2:o++;continue}i+=a,o++}return(i||s.length>0)&&(s.push(i),s.some(a=>a)&&r.push(s)),r}function I(t,e){if(!t)return null;if(t=t.trim(),/^\d{4}-\d{2}-\d{2}$/.test(t)){let[i,n,o]=t.split("-").map(Number);return p(i,n,o)?t:null}let r=[];if(t.includes("-")?r=t.split("-"):t.includes("/")?r=t.split("/"):t.includes(".")&&(r=t.split(".")),r.length!==3)return null;let s=r.map(Number).filter(i=>!isNaN(i));if(s.length!==3)return null;if(r[0].length===4){let i=s[0],n=s[1],o=s[2];if(n>=1&&n<=12&&p(i,n,o))return m(i,n,o);if(o>=1&&o<=12&&p(i,o,n))return m(i,o,n)}else if(r[2].length===4){let i=s[2],n=s[0],o=s[1];if(e==="mdy"){if(n>=1&&n<=12&&p(i,n,o))return m(i,n,o)}else if(e==="dmy"){if(o>=1&&o<=12&&p(i,o,n))return m(i,o,n)}else{if(n>12&&o>=1&&o<=12&&p(i,o,n))return m(i,o,n);if(o>12&&n>=1&&n<=12&&p(i,n,o))return m(i,n,o);if(n>=1&&n<=12&&p(i,n,o))return m(i,n,o)}}return null}function p(t,e,r){if(e<1||e>12||r<1)return!1;let s=[31,28,31,30,31,30,31,31,30,31,30,31],i=t%4===0&&t%100!==0||t%400===0,n=e===2&&i?29:s[e-1];return r<=n}function m(t,e,r){return`${t}-${String(e).padStart(2,"0")}-${String(r).padStart(2,"0")}`}function L(t){return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//Reminder//EN","BEGIN:VEVENT",`SUMMARY:${t.summary}`,`DTSTART:${G(t.date)}`,`DTEND:${G(J(t.date))}`,"BEGIN:VALARM","ACTION:DISPLAY",`TRIGGER:-PT${t.alarmOffset||0}M`,"DESCRIPTION:Reminder","END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function G(t){if(!t)return"";let[e,r,s]=t.split("-");return`${e}${r}${s}`}function J(t){let[e,r,s]=t.split("-").map(Number),i=new Date(e,r-1,s+1);return`${i.getFullYear()}-${String(i.getMonth()+1).padStart(2,"0")}-${String(i.getDate()).padStart(2,"0")}`}var b=`
  :host {
    --rv-bg: #ffffff;
    --rv-fg: #000000;
    --rv-accent: #0066cc;
    --rv-muted: #666666;
    --rv-danger: #cc0000;
    --rv-radius: 4px;
  }

  * {
    box-sizing: border-box;
  }

  body {
    font-family: system-ui, sans-serif;
    background: var(--rv-bg);
    color: var(--rv-fg);
  }

  @media (prefers-reduced-motion: reduce) {
    * {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }

  @media (prefers-color-scheme: dark) {
    :host {
      --rv-bg: #1a1a1a;
      --rv-fg: #ffffff;
      --rv-muted: #999999;
    }
  }
`,M=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"})}connectedCallback(){let e=document.createElement("style");e.textContent=`
      ${b}
      :host {
        display: block;
        border: 2px dashed var(--rv-accent);
        border-radius: var(--rv-radius);
        padding: 20px;
        text-align: center;
        cursor: pointer;
      }
      :host(.drag-over) {
        background: var(--rv-accent);
        color: white;
      }
    `;let r=document.createElement("slot");r.textContent="Drop file here or click to upload",this.shadowRoot&&(this.shadowRoot.appendChild(e),this.shadowRoot.appendChild(r)),this.addEventListener("dragover",s=>s.preventDefault()),this.addEventListener("dragenter",()=>this.classList.add("drag-over")),this.addEventListener("dragleave",()=>this.classList.remove("drag-over")),this.addEventListener("drop",s=>{s.preventDefault(),this.classList.remove("drag-over"),this.handleFiles(s.dataTransfer?.files)})}handleFiles(e){if(e)for(let r of e){let s=new FileReader;s.onload=()=>{this.dispatchEvent(new CustomEvent("rv-file",{detail:{name:r.name,text:s.result}}))},s.readAsText(r)}}},N=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"})}connectedCallback(){let e=document.createElement("style");e.textContent=`
      ${b}
      :host {
        display: inline-block;
        font-family: monospace;
        padding: 2px 6px;
        background: var(--rv-muted);
        color: var(--rv-bg);
        border-radius: var(--rv-radius);
      }
    `;let r=document.createElement("slot");this.shadowRoot&&(this.shadowRoot.appendChild(e),this.shadowRoot.appendChild(r))}},O=class extends HTMLElement{constructor(){super();this._data=null;this.attachShadow({mode:"open"})}set data(r){this._data=r,this.render(r)}connectedCallback(){let r=this.getAttribute("data");if(r){let s=JSON.parse(r);this._data=s,this.render(s)}}render(r){let s=document.createElement("style");s.textContent=`
      ${b}
      :host {
        display: block;
        border: 1px solid var(--rv-muted);
        border-radius: var(--rv-radius);
        padding: 16px;
        margin: 8px 0;
      }
      .tombstone {
        clip-path: polygon(0 0, 100% 0, 100% 85%, 50% 100%, 0 85%);
        background: linear-gradient(135deg, var(--rv-muted) 0%, var(--rv-accent) 100%);
        height: 80px;
        margin-bottom: 12px;
      }
      .label {
        font-weight: bold;
        color: var(--rv-fg);
      }
      .amount {
        font-size: 18px;
        color: var(--rv-accent);
      }
      .cadence {
        color: var(--rv-muted);
        font-size: 12px;
      }
      button {
        background: var(--rv-danger);
        color: white;
        border: none;
        padding: 8px 16px;
        border-radius: var(--rv-radius);
        cursor: pointer;
        margin-top: 12px;
      }
      button:hover {
        opacity: 0.8;
      }
    `;let i=document.createElement("div");if(i.innerHTML=`
      <div class="tombstone"></div>
      <div class="label">${r.label}</div>
      <div class="amount">${r.amount}</div>
      <div class="cadence">${r.cadence}</div>
      <button>Lay to rest</button>
    `,this.shadowRoot){this.shadowRoot.innerHTML="",this.shadowRoot.appendChild(s),this.shadowRoot.appendChild(i);let n=this.shadowRoot.querySelector("button");n&&n.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-lay-to-rest",{detail:{key:r.key}}))})}}},F=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"})}connectedCallback(){let e=document.createElement("style");e.textContent=`
      ${b}
      :host {
        display: inline-block;
        padding: 4px 12px;
        background: var(--rv-accent);
        color: white;
        border-radius: var(--rv-radius);
      }
    `;let r=document.createElement("slot");this.shadowRoot&&(this.shadowRoot.appendChild(e),this.shadowRoot.appendChild(r))}},Y=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"})}connectedCallback(){let e=document.createElement("style");e.textContent=`
      ${b}
      :host {
        display: block;
        border: 1px solid var(--rv-muted);
        border-radius: var(--rv-radius);
        padding: 16px;
      }
      h3 {
        margin-top: 0;
      }
      ul {
        list-style: none;
        padding: 0;
      }
      li {
        padding: 8px;
        display: flex;
        align-items: center;
      }
      input[type="checkbox"] {
        margin-right: 8px;
      }
    `;let r=document.createElement("div");r.innerHTML=`
      <h3>Lay to rest</h3>
      <ul>
        <li><input type="checkbox"> Contact support</li>
        <li><input type="checkbox"> Request cancellation</li>
        <li><input type="checkbox"> Confirm cancellation</li>
      </ul>
    `,this.shadowRoot&&(this.shadowRoot.appendChild(e),this.shadowRoot.appendChild(r))}};function H(){customElements.define("rv-dropzone",M),customElements.define("rv-crypt",N),customElements.define("rv-grave",O),customElements.define("rv-rising",F),customElements.define("rv-lay-to-rest",Y)}function B(t){if(!t||typeof t!="string")return"";let e=t.trim();e=e.toUpperCase();let r=["APPLE.COM/BILL ","AMZN MKTP ","PAYPAL *","GOOGLE *","POS ","ACH ","DEBIT ","CARD ","SQ *"];for(let s of r)if(e.startsWith(s)){e=e.slice(s.length).trim();break}return e=e.replace(/\s*[A-F0-9]{4,}$/,""),e=e.replace(/\s*\d{4,}$/,""),e=e.replace(/\s+/g," "),e.trim()}function ee(t){if(t.amounts.length<2)return null;let e=t.firstAmount,r=t.lastAmount;if(Math.abs(e-r)<.01)return null;let s=(r-e)/e*100;return s>=5?{rule:"price-creep",message:`This zombie got hungrier: +${s.toFixed(1)}%`}:null}function te(t){if(t.amounts.length<2)return null;let e=t.firstAmount;if(e>1)return null;for(let r=1;r<t.amounts.length;r++)if(t.amounts[r]>=e*3)return{rule:"risen-from-trial",message:`Rose from a free trial on ${t.dates[r]}`};return null}function ne(t,e){for(let r of e){if(r.key===t.key||r.cadence!==t.cadence)continue;if(R(t.key,r.key)<=2)return{rule:"duplicate-haunting",message:"Two graves, one zombie?"}}return null}function V(t,e){let r=[],s=ee(t);s&&r.push(s);let i=te(t);i&&r.push(i);let n=ne(t,e);return n&&r.push(n),r}var c={rows:[],occurrences:[],groups:{},series:[],kept:new Set,laid:new Set};H();function re(){let t=`
    <div id="dropzone">
      <rv-dropzone>Drop bank statement CSV or click to upload</rv-dropzone>
      <button id="sample-btn">Try the sample</button>
    </div>
  `;document.body.innerHTML=t,document.querySelector("rv-dropzone")?.addEventListener("rv-file",e=>{z(e.detail.name,e.detail.text)}),document.getElementById("sample-btn")?.addEventListener("click",()=>{se()})}async function se(){try{let e=await(await fetch("samples/sample-bank.csv")).text();z("sample-bank.csv",e)}catch{alert("Could not load sample")}}function z(t,e){try{let r=T(e);if(r.length===0){alert("No data found in file");return}ie(r)}catch(r){alert("Error parsing CSV: "+String(r))}}function ie(t){let e=Object.keys(t[0]),r=`
    <div id="mapping">
      <h2>Map your columns</h2>
      <p>Headers found: ${e.join(", ")}</p>
      <div>
        <label>Date column: 
          <select id="date-col">
            ${e.map(s=>`<option>${s}</option>`).join("")}
          </select>
        </label>
        <label>Description column:
          <select id="desc-col">
            ${e.map(s=>`<option>${s}</option>`).join("")}
          </select>
        </label>
        <label>Amount column:
          <select id="amt-col">
            ${e.map(s=>`<option>${s}</option>`).join("")}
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
  `;document.body.innerHTML=r,document.getElementById("confirm-map")?.addEventListener("click",()=>{let s=document.getElementById("date-col")?.value,i=document.getElementById("desc-col")?.value,n=document.getElementById("amt-col")?.value,o=document.getElementById("sign")?.value;oe(t,s,i,n,o)})}function oe(t,e,r,s,i){let n=0,o=0,a=0,l=[];for(let u of t){let d=u[e]?.trim(),f=u[r]?.trim(),g=u[s]?.trim();if(!d||!f||!g){a++;continue}let v=I(d);if(!v){a++;continue}let D=A(g);if(!(i==="neg"?D<0:D>0)){o++;continue}let P=B(f);if(!P){a++;continue}l.push({label:f,key:P,date:v,amount:Math.abs(D),unit:"money",source:f}),n++}c.occurrences=l,c.rows=t,ae(n,o,a),w()}function ae(t,e,r){let s=`
    <div id="header">
      <h2>Zombie Subscriptions</h2>
      <p>Rows used: ${t} | Credits skipped: ${e} | Unparseable: ${r}</p>
    </div>
  `;document.body.innerHTML=s}function w(){c.groups=S(c.occurrences);let t=$(c.groups,B);c.series=t.series.sort((n,o)=>o.annualToll-n.annualToll);let e=c.series.filter(n=>!c.laid.has(n.key)).reduce((n,o)=>n+(c.kept.has(o.key)?0:o.annualToll),0),r=c.series.filter(n=>!c.laid.has(n.key)).sort((n,o)=>{let a=c.kept.has(n.key)?1:0,l=c.kept.has(o.key)?1:0;return a!==l?a-l:n.stability-o.stability}),s={};for(let n of c.series)s[n.key]=V(n,c.series);let i=`
    <div id="header">
      <h2>Zombie Subscriptions</h2>
      <div id="stats">
        <strong>${c.series.length}</strong> graves rising | <strong>$${e.toFixed(2)}</strong>/year
        <br><small><a href="https://www.crresearch.com/blog/subscription-service-statistics-and-costs/" target="_blank">C+R Research: consumers underestimate by 155%</a></small>
      </div>
    </div>
    <div id="crypt">
  `;for(let n of r){let o=c.kept.has(n.key),a=n.amounts.slice(-6).map(d=>`${d.toFixed(0)}`).join(" "),u=(s[n.key]||[]).map(d=>`<small>${d.message}</small>`).join("<br>");i+=`
      <div class="grave" data-key="${n.key}">
        <h3>${n.label}</h3>
        <div>Cadence: ${n.cadence}</div>
        <div>Amount: $${n.typicalAmount.toFixed(2)} (${a})</div>
        <div>Annual: $${n.annualToll.toFixed(2)}</div>
        <div><small>${n.explain}</small></div>
        ${u?`<div>${u}</div>`:""}
        <button class="lay-btn" data-key="${n.key}">Lay to rest</button>
        <button class="keep-btn" data-key="${n.key}">${o?"Un-keep":"Keep (rent)"}</button>
      </div>
    `}if(i+="</div>",c.laid.size>0){let n=c.series.filter(a=>c.laid.has(a.key)),o=n.reduce((a,l)=>a+l.annualToll,0);i+=`
      <div class="laid-to-rest">
        <h3>Laid to rest: $${o.toFixed(2)}/year freed</h3>
        <div>${n.map(a=>a.label).join(", ")}</div>
      </div>
    `}document.body.innerHTML=i,document.querySelectorAll(".lay-btn").forEach(n=>{n.addEventListener("click",o=>{let a=o.target.dataset.key;le(a)})}),document.querySelectorAll(".keep-btn").forEach(n=>{n.addEventListener("click",o=>{let a=o.target.dataset.key;c.kept.has(a)?c.kept.delete(a):c.kept.add(a),w()})})}function le(t){let e=c.series.find(i=>i.key===t);if(!e)return;let r=y(e.nextDate,-3),s=`
    <div id="lay-modal">
      <div class="modal-content">
        <h2>Lay to rest: ${e.label}</h2>
        <h3>Cancellation Checklist</h3>
        <ul>
          <li><input type="checkbox"> Find your account in app store or online</li>
          <li><input type="checkbox"> Navigate to subscriptions</li>
          <li><input type="checkbox"> Select "${e.label}"</li>
          <li><input type="checkbox"> Request cancellation</li>
          <li><input type="checkbox"> Save confirmation email</li>
          <li><input type="checkbox"> Check next statement (${r})</li>
        </ul>
        <button id="download-ics">Download reminder (${r})</button>
        <button id="confirm-lay">Mark laid to rest</button>
        <button id="cancel-lay">Cancel</button>
      </div>
    </div>
  `;document.body.innerHTML=s,document.getElementById("download-ics")?.addEventListener("click",()=>{let i=L({summary:`Verify ${e.label} cancelled`,date:r,alarmOffset:0}),n=new Blob([i],{type:"text/calendar"}),o=URL.createObjectURL(n),a=document.createElement("a");a.href=o,a.download=`${e.key.replace(/\s+/g,"-")}.ics`,a.click(),URL.revokeObjectURL(o)}),document.getElementById("confirm-lay")?.addEventListener("click",()=>{c.laid.add(t),w()}),document.getElementById("cancel-lay")?.addEventListener("click",()=>{w()})}re();
