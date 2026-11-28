var q=[31,28,31,30,31,30,31,31,30,31,30,31];function b(t){return t%4===0&&t%100!==0||t%400===0}function C(t,e){return e===1&&b(t)?29:q[e]}function D(t){let[e,n,s]=t.split("-").map(Number),r=0;if(e>=1970)for(let i=1970;i<e;i++)r+=b(i)?366:365;else for(let i=e;i<1970;i++)r-=b(i)?366:365;for(let i=0;i<n-1;i++)r+=C(e,i);return r+=s,r}function j(t){let e=1970,n=t;if(n>=0)for(;n>0;){let i=b(e)?366:365;if(n>=i)n-=i,e++;else break}else for(;n<0;){e--;let i=b(e)?366:365;n+=i}let s=0;for(;s<12&&n>C(e,s);)n-=C(e,s),s++;let r=n;return`${e}-${String(s+1).padStart(2,"0")}-${String(r).padStart(2,"0")}`}function v(t,e){return j(D(t)+e)}function S(t,e){let[n,s,r]=t.split("-").map(Number),i=s+e,o=n;for(;i>12;)i-=12,o++;for(;i<1;)i+=12,o--;let l=C(o,i-1),a=Math.min(r,l);return`${o}-${String(i).padStart(2,"0")}-${String(a).padStart(2,"0")}`}function $(t,e){return D(e)-D(t)}function A(t,e){let n={};for(let s of t)e?.has(s.key)||(n[s.key]||(n[s.key]=[]),n[s.key].push(s));return n}var _=[{name:"weekly",periodDays:7,tolerance:1},{name:"biweekly",periodDays:14,tolerance:1},{name:"fourweekly",periodDays:28,tolerance:2},{name:"monthly",periodDays:30,tolerance:3,monthStep:1},{name:"quarterly",periodDays:91,tolerance:4,monthStep:3},{name:"yearly",periodDays:365,tolerance:5,monthStep:12}];function K(t,e){if(t.length<2)return 0;if(e.monthStep){let n=1;for(let s=1;s<t.length;s++){let r=S(t[0],e.monthStep*s);Math.abs($(r,t[s]))<=e.tolerance&&n++}return n/t.length}else{let n=[];for(let r=1;r<t.length;r++)n.push($(t[r-1],t[r]));let s=0;for(let r of n)Math.abs(r-e.periodDays)<=e.tolerance&&s++;return s/n.length}}function X(t,e){if(t.length===0)return"";let n=t[t.length-1];return e.monthStep?S(t[0],e.monthStep*t.length):v(n,e.periodDays)}function Z(t){if(t.length===0)return 0;if(t.every(r=>r===t[0]))return 1;let e=t.reduce((r,i)=>r+i,0)/t.length,n=t.reduce((r,i)=>r+(i-e)**2,0)/t.length,s=Math.sqrt(n);return s===0?1:e===0?0:Math.max(0,1-s/e)}function Q(t){return[...t].sort()}function G(t){if(t.length<2)return null;let e=Q(t.map(c=>c.date)),n=t.sort((c,u)=>c.date.localeCompare(u.date)).map(c=>c.amount),s=null;for(let c of _){let u=K(e,c);u>=.75&&(!s||u>s.regularity)&&(s={cfg:c,regularity:u})}if(!s)return null;let r=s.cfg,i=Math.min(...n),o=Math.max(...n),l=(i+o)/2,a=r.name==="weekly"?52:r.name==="biweekly"?26:r.name==="fourweekly"?13:r.name==="monthly"?12:r.name==="quarterly"?4:1;return{key:t[0].key,label:t[0].label,cadence:r.name,dates:e,amounts:n,regularity:s.regularity,nextDate:X(e,r),typicalAmount:l,firstAmount:n[0],lastAmount:n[n.length-1],periodsPerYear:a,annualToll:l*a,stability:Z(n),explain:`rose ${e.length} times, every ${r.name} (\xB1${r.tolerance} days), ${Math.round(s.regularity*100)}% regular`}}function T(t,e){let n=[],s=[],r=[];for(let[i,o]of Object.entries(t)){if(o.length<2){r.push(i);continue}let l=G(o);l?n.push(l):s.push(i)}return{series:n,skipped:s,singles:r}}function I(t,e){let n=t.length,s=e.length,r=Array(n+1).fill(null).map(()=>Array(s+1).fill(0));for(let i=0;i<=n;i++)r[i][0]=i;for(let i=0;i<=s;i++)r[0][i]=i;for(let i=1;i<=n;i++)for(let o=1;o<=s;o++)t[i-1]===e[o-1]?r[i][o]=r[i-1][o-1]:r[i][o]=1+Math.min(r[i-1][o],r[i][o-1],r[i-1][o-1]);return r[n][s]}function x(t){if(!t||typeof t!="string")return 0;let e=t.trim(),n=!1;e.startsWith("(")&&e.endsWith(")")?(n=!0,e=e.slice(1,-1)):e.startsWith("-")?(n=!0,e=e.slice(1)):e.startsWith("+")&&(e=e.slice(1)),e=e.replace(/[\s$€£¥₹₽₩₪₦₱₨₡₵₴₸₹₺₼₾฿₿₱฿¢¤]/g,"");let s=e.match(/[\d.,]/g);if(!s)return n?-0:0;let r=s.join(""),i=r.lastIndexOf(","),o=r.lastIndexOf("."),l=Math.max(i,o),a=r;if(l>-1){let u=r.length-l-1,p=l;if(u===2||u===3){let m=r[l],f=m===","?".":",";a=r.replace(new RegExp("\\"+f,"g"),""),a=a.replace(m,".")}else a=r.replace(/[,.]/g,"")}let c=parseFloat(a);return n?-c:c}function L(t,e){let n=e?.delimiter||",",s=J(t,n);if(s.length===0)return[];let r=e?.headers||s[0];return(e?.headers?s:s.slice(1)).map(o=>{let l={};for(let a=0;a<r.length;a++)l[r[a]]=o[a]||"";return l})}function J(t,e){let n=[],s=[],r="",i=!1,o=0;for(;o<t.length;){let l=t[o];if(l==='"')if(i&&t[o+1]==='"'){r+='"',o+=2;continue}else{i=!i,o++;continue}if(l===e&&!i){s.push(r),r="",o++;continue}if((l===`
`||l==="\r")&&!i){(r||s.length>0)&&(s.push(r),s.some(a=>a)&&n.push(s),s=[],r=""),l==="\r"&&t[o+1]===`
`?o+=2:o++;continue}r+=l,o++}return(r||s.length>0)&&(s.push(r),s.some(l=>l)&&n.push(s)),n}function k(t,e){if(!t)return null;if(t=t.trim(),/^\d{4}-\d{2}-\d{2}$/.test(t)){let[r,i,o]=t.split("-").map(Number);return g(r,i,o)?t:null}let n=[];if(t.includes("-")?n=t.split("-"):t.includes("/")?n=t.split("/"):t.includes(".")&&(n=t.split(".")),n.length!==3)return null;let s=n.map(Number).filter(r=>!isNaN(r));if(s.length!==3)return null;if(n[0].length===4){let r=s[0],i=s[1],o=s[2];if(i>=1&&i<=12&&g(r,i,o))return h(r,i,o);if(o>=1&&o<=12&&g(r,o,i))return h(r,o,i)}else if(n[2].length===4){let r=s[2],i=s[0],o=s[1];if(e==="mdy"){if(i>=1&&i<=12&&g(r,i,o))return h(r,i,o)}else if(e==="dmy"){if(o>=1&&o<=12&&g(r,o,i))return h(r,o,i)}else{if(i>12&&o>=1&&o<=12&&g(r,o,i))return h(r,o,i);if(o>12&&i>=1&&i<=12&&g(r,i,o))return h(r,i,o);if(i>=1&&i<=12&&g(r,i,o))return h(r,i,o)}}return null}function g(t,e,n){if(e<1||e>12||n<1)return!1;let s=[31,28,31,30,31,30,31,31,30,31,30,31],r=t%4===0&&t%100!==0||t%400===0,i=e===2&&r?29:s[e-1];return n<=i}function h(t,e,n){return`${t}-${String(e).padStart(2,"0")}-${String(n).padStart(2,"0")}`}function M(t){return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//REVENANT//Reminder//EN","BEGIN:VEVENT",`SUMMARY:${t.summary}`,`DTSTART:${V(t.date)}`,`DTEND:${V(ee(t.date))}`,"BEGIN:VALARM","ACTION:DISPLAY",`TRIGGER:-PT${t.alarmOffset||0}M`,"DESCRIPTION:Reminder","END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function V(t){if(!t)return"";let[e,n,s]=t.split("-");return`${e}${n}${s}`}function ee(t){let[e,n,s]=t.split("-").map(Number),r=new Date(e,n-1,s+1);return`${r.getFullYear()}-${String(r.getMonth()+1).padStart(2,"0")}-${String(r.getDate()).padStart(2,"0")}`}var E=`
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
`,N=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"})}connectedCallback(){let e=document.createElement("style");e.textContent=`
      ${E}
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
    `;let n=document.createElement("slot");n.textContent="Drop file here or click to upload",this.shadowRoot&&(this.shadowRoot.appendChild(e),this.shadowRoot.appendChild(n)),this.addEventListener("dragover",s=>s.preventDefault()),this.addEventListener("dragenter",()=>this.classList.add("drag-over")),this.addEventListener("dragleave",()=>this.classList.remove("drag-over")),this.addEventListener("drop",s=>{s.preventDefault(),this.classList.remove("drag-over"),this.handleFiles(s.dataTransfer?.files)})}handleFiles(e){if(e)for(let n of e){let s=new FileReader;s.onload=()=>{this.dispatchEvent(new CustomEvent("rv-file",{detail:{name:n.name,text:s.result}}))},s.readAsText(n)}}},O=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"})}connectedCallback(){let e=document.createElement("style");e.textContent=`
      ${E}
      :host {
        display: inline-block;
        font-family: monospace;
        padding: 2px 6px;
        background: var(--rv-muted);
        color: var(--rv-bg);
        border-radius: var(--rv-radius);
      }
    `;let n=document.createElement("slot");this.shadowRoot&&(this.shadowRoot.appendChild(e),this.shadowRoot.appendChild(n))}},F=class extends HTMLElement{constructor(){super();this._data=null;this.attachShadow({mode:"open"})}set data(n){this._data=n,this.render(n)}connectedCallback(){let n=this.getAttribute("data");if(n){let s=JSON.parse(n);this._data=s,this.render(s)}}render(n){let s=document.createElement("style");s.textContent=`
      ${E}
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
    `;let r=document.createElement("div");if(r.innerHTML=`
      <div class="tombstone"></div>
      <div class="label">${n.label}</div>
      <div class="amount">${n.amount}</div>
      <div class="cadence">${n.cadence}</div>
      <button>Lay to rest</button>
    `,this.shadowRoot){this.shadowRoot.innerHTML="",this.shadowRoot.appendChild(s),this.shadowRoot.appendChild(r);let i=this.shadowRoot.querySelector("button");i&&i.addEventListener("click",()=>{this.dispatchEvent(new CustomEvent("rv-lay-to-rest",{detail:{key:n.key}}))})}}},Y=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"})}connectedCallback(){let e=document.createElement("style");e.textContent=`
      ${E}
      :host {
        display: inline-block;
        padding: 4px 12px;
        background: var(--rv-accent);
        color: white;
        border-radius: var(--rv-radius);
      }
    `;let n=document.createElement("slot");this.shadowRoot&&(this.shadowRoot.appendChild(e),this.shadowRoot.appendChild(n))}},B=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"})}connectedCallback(){let e=document.createElement("style");e.textContent=`
      ${E}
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
    `;let n=document.createElement("div");n.innerHTML=`
      <h3>Lay to rest</h3>
      <ul>
        <li><input type="checkbox"> Contact support</li>
        <li><input type="checkbox"> Request cancellation</li>
        <li><input type="checkbox"> Confirm cancellation</li>
      </ul>
    `,this.shadowRoot&&(this.shadowRoot.appendChild(e),this.shadowRoot.appendChild(n))}};function H(){customElements.define("rv-dropzone",N),customElements.define("rv-crypt",O),customElements.define("rv-grave",F),customElements.define("rv-rising",Y),customElements.define("rv-lay-to-rest",B)}function P(t){if(!t||typeof t!="string")return"";let e=t.trim();e=e.toUpperCase();let n=["APPLE.COM/BILL ","AMZN MKTP ","PAYPAL *","GOOGLE *","POS ","ACH ","DEBIT ","CARD ","SQ *"];for(let s of n)if(e.startsWith(s)){e=e.slice(s.length).trim();break}return e=e.replace(/\s*[A-F0-9]{4,}$/,""),e=e.replace(/\s*\d{4,}$/,""),e=e.replace(/\s+/g," "),e.trim()}function te(t){if(t.amounts.length<2)return null;let e=t.firstAmount,n=t.lastAmount;if(Math.abs(e-n)<.01)return null;let s=(n-e)/e*100;return s>=5?{rule:"price-creep",message:`This zombie got hungrier: +${s.toFixed(1)}%`}:null}function ne(t){if(t.amounts.length<2)return null;let e=t.firstAmount;if(e>1)return null;for(let n=1;n<t.amounts.length;n++)if(t.amounts[n]>=e*3)return{rule:"risen-from-trial",message:`Rose from a free trial on ${t.dates[n]}`};return null}function re(t,e){for(let n of e){if(n.key===t.key||n.cadence!==t.cadence)continue;if(I(t.key,n.key)<=2)return{rule:"duplicate-haunting",message:"Two graves, one zombie?"}}return null}function z(t,e){let n=[],s=te(t);s&&n.push(s);let r=ne(t);r&&n.push(r);let i=re(t,e);return i&&n.push(i),n}var d={rows:[],occurrences:[],groups:{},series:[],kept:new Set,laid:new Set};H();function se(){let t=`
    <div id="dropzone">
      <rv-dropzone>Drop bank statement CSV or click to upload</rv-dropzone>
      <button id="sample-btn">Try the sample</button>
    </div>
  `;document.body.innerHTML=t,document.querySelector("rv-dropzone")?.addEventListener("rv-file",e=>{W(e.detail.name,e.detail.text)}),document.getElementById("sample-btn")?.addEventListener("click",()=>{ie()})}async function ie(){try{let e=await(await fetch("samples/sample-bank.csv")).text();W("sample-bank.csv",e)}catch{alert("Could not load sample")}}function W(t,e){try{let n=L(e);if(n.length===0){alert("No data found in file");return}oe(n)}catch(n){alert("Error parsing CSV: "+String(n))}}function oe(t){let e=Object.keys(t[0]),n=`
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
  `;document.body.innerHTML=n,document.getElementById("confirm-map")?.addEventListener("click",()=>{let s=document.getElementById("date-col")?.value,r=document.getElementById("desc-col")?.value,i=document.getElementById("amt-col")?.value,o=document.getElementById("sign")?.value;ae(t,s,r,i,o)})}function ae(t,e,n,s,r){let i=0,o=0,l=0,a=[];for(let c of t){let u=c[e]?.trim(),p=c[n]?.trim(),m=c[s]?.trim();if(!u||!p||!m){l++;continue}let f=k(u);if(!f){l++;continue}let y=x(m);if(!(r==="neg"?y<0:y>0)){o++;continue}let U=P(p);if(!U){l++;continue}a.push({label:p,key:U,date:f,amount:Math.abs(y),unit:"money",source:p}),i++}d.occurrences=a,d.rows=t,R(i,o,l)}function R(t,e,n){d.groups=A(d.occurrences);let s=T(d.groups,P);d.series=s.series;let r=d.series.filter(a=>!d.laid.has(a.key)).sort((a,c)=>{let u=d.kept.has(a.key)?1:0,p=d.kept.has(c.key)?1:0;if(u!==p)return u-p;let m=a.stability>=.8?1:0,f=c.stability>=.8?1:0;return m!==f?f-m:c.annualToll-a.annualToll}),i={};for(let a of d.series)i[a.key]=z(a,d.series);let o=r.filter(a=>!d.kept.has(a.key)).reduce((a,c)=>a+c.annualToll,0),l=`
    <div id="header">
      <h2>Zombie Subscriptions</h2>
      <div id="stats">
        <strong>${r.length}</strong> graves rising | <strong>$${o.toFixed(2)}</strong>/year
        <br><small>Survey data: <a href="https://www.crresearch.com/blog/subscription-service-statistics-and-costs/" target="_blank">C+R Research: consumers underestimate by 155%</a></small>
      </div>
      <small>Rows: ${t} used | ${e} credits | ${n} unparseable</small>
    </div>
    <div id="crypt">
  `;for(let a of r){let c=d.kept.has(a.key),u=a.amounts.slice(-6).map(w=>`${w.toFixed(0)}`).join(" "),m=(i[a.key]||[]).map(w=>`<small>\u26A0 ${w.message}</small>`).join("<br>"),f=a.stability>=.8?"stable":"irregular",y=c?" style='opacity: 0.6;'":"";l+=`
      <div class="grave" data-key="${a.key}"${y}>
        <h3>${a.label}</h3>
        <div>Cadence: ${a.cadence} (${f})</div>
        <div>Amount: $${a.typicalAmount.toFixed(2)} (${u})</div>
        <div>Annual: <strong>$${a.annualToll.toFixed(2)}</strong></div>
        <div><small>${a.explain}</small></div>
        ${m?`<div>${m}</div>`:""}
        <div>
          <button class="lay-btn" data-key="${a.key}">Lay to rest</button>
          <button class="keep-btn" data-key="${a.key}">${c?"Un-keep":"Keep"}</button>
        </div>
      </div>
    `}if(l+="</div>",d.laid.size>0){let a=d.series.filter(u=>d.laid.has(u.key)),c=a.reduce((u,p)=>u+p.annualToll,0);l+=`
      <div class="laid-to-rest">
        <h3>\u26B0\uFE0F Laid to rest: $${c.toFixed(2)}/year freed</h3>
        <div>${a.map(u=>u.label).join(", ")}</div>
      </div>
    `}document.body.innerHTML=l,document.querySelectorAll(".lay-btn").forEach(a=>{a.addEventListener("click",c=>{let u=c.target.dataset.key;le(u)})}),document.querySelectorAll(".keep-btn").forEach(a=>{a.addEventListener("click",c=>{let u=c.target.dataset.key;d.kept.has(u)?d.kept.delete(u):d.kept.add(u),R(t,e,n)})})}function le(t){let e=d.series.find(r=>r.key===t);if(!e)return;let n=v(e.nextDate,-3),s=`
    <div id="lay-modal">
      <div class="modal-content">
        <h2>Lay to rest: ${e.label}</h2>
        <p>Next charge: ${e.nextDate} (~$${e.typicalAmount.toFixed(2)})</p>
        <h3>Cancellation Checklist</h3>
        <ul>
          <li><input type="checkbox"> Find your account in app store or online</li>
          <li><input type="checkbox"> Navigate to subscriptions</li>
          <li><input type="checkbox"> Select "${e.label}"</li>
          <li><input type="checkbox"> Request cancellation</li>
          <li><input type="checkbox"> Save confirmation email</li>
          <li><input type="checkbox"> Check next statement (${n})</li>
        </ul>
        <button id="download-ics">Download reminder (${n})</button>
        <button id="confirm-lay">Mark laid to rest</button>
        <button id="cancel-lay">Back</button>
      </div>
    </div>
  `;document.body.innerHTML=s,document.getElementById("download-ics")?.addEventListener("click",()=>{let r=M({summary:`Verify ${e.label} cancelled`,date:n,alarmOffset:0}),i=new Blob([r],{type:"text/calendar"}),o=URL.createObjectURL(i),l=document.createElement("a");l.href=o,l.download=`${e.key.replace(/\s+/g,"-")}.ics`,l.click(),URL.revokeObjectURL(o)}),document.getElementById("confirm-lay")?.addEventListener("click",()=>{d.laid.add(t),d.kept.delete(t);let r=0,i=0,o=0;for(let l of d.rows)k(l.date)&&x(l.description)>0&&r++;R(r,i,o)}),document.getElementById("cancel-lay")?.addEventListener("click",()=>{let r=0,i=0,o=0;for(let l of d.rows)k(l.date)&&x(l.description)>0&&r++;R(r,i,o)})}se();
