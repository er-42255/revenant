/**
 * UI Kit: Custom elements with shadow DOM and CSS theming
 * Framework-free, prefixed with rv-
 */

const THEME_CSS = `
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
`;

/**
 * rv-dropzone: file drop zone
 * Emits rv-file event with { name: string; text: string }
 */
export class RvDropzone extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback() {
    const style = document.createElement("style");
    style.textContent = `
      ${THEME_CSS}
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
    `;

    const slot = document.createElement("slot");
    slot.textContent = "Drop file here or click to upload";

    if (this.shadowRoot) {
      this.shadowRoot.appendChild(style);
      this.shadowRoot.appendChild(slot);
    }

    this.addEventListener("dragover", (e) => e.preventDefault());
    this.addEventListener("dragenter", () => this.classList.add("drag-over"));
    this.addEventListener("dragleave", () => this.classList.remove("drag-over"));
    this.addEventListener("drop", (e) => {
      e.preventDefault();
      this.classList.remove("drag-over");
      this.handleFiles(e.dataTransfer?.files);
    });
  }

  private handleFiles(files?: FileList) {
    if (!files) return;
    for (const file of files) {
      const reader = new FileReader();
      reader.onload = () => {
        this.dispatchEvent(
          new CustomEvent("rv-file", {
            detail: { name: file.name, text: reader.result },
          })
        );
      };
      reader.readAsText(file);
    }
  }
}

/**
 * rv-crypt: encrypted data display (placeholder)
 */
export class RvCrypt extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback() {
    const style = document.createElement("style");
    style.textContent = `
      ${THEME_CSS}
      :host {
        display: inline-block;
        font-family: monospace;
        padding: 2px 6px;
        background: var(--rv-muted);
        color: var(--rv-bg);
        border-radius: var(--rv-radius);
      }
    `;
    const slot = document.createElement("slot");
    if (this.shadowRoot) {
      this.shadowRoot.appendChild(style);
      this.shadowRoot.appendChild(slot);
    }
  }
}

/**
 * rv-grave: tombstone for a series (subscription/meeting)
 * Emits rv-lay-to-rest event with detail: { key: string }
 */
export class RvGrave extends HTMLElement {
  private _data: { key: string; label: string; amount: number; cadence: string } | null = null;

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  set data(val: { key: string; label: string; amount: number; cadence: string }) {
    this._data = val;
    this.render(val);
  }

  connectedCallback() {
    const dataAttr = this.getAttribute("data");
    if (dataAttr) {
      const val = JSON.parse(dataAttr);
      this._data = val;
      this.render(val);
    }
  }

  private render(data: { key: string; label: string; amount: number; cadence: string }) {
    const style = document.createElement("style");
    style.textContent = `
      ${THEME_CSS}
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
    `;

    const html = document.createElement("div");
    html.innerHTML = `
      <div class="tombstone"></div>
      <div class="label">${data.label}</div>
      <div class="amount">${data.amount}</div>
      <div class="cadence">${data.cadence}</div>
      <button>Lay to rest</button>
    `;

    if (this.shadowRoot) {
      this.shadowRoot.innerHTML = "";
      this.shadowRoot.appendChild(style);
      this.shadowRoot.appendChild(html);

      const btn = this.shadowRoot.querySelector("button");
      if (btn) {
        btn.addEventListener("click", () => {
          this.dispatchEvent(new CustomEvent("rv-lay-to-rest", { detail: { key: data.key } }));
        });
      }
    }
  }
}

/**
 * rv-rising: next occurrence indicator
 */
export class RvRising extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback() {
    const style = document.createElement("style");
    style.textContent = `
      ${THEME_CSS}
      :host {
        display: inline-block;
        padding: 4px 12px;
        background: var(--rv-accent);
        color: white;
        border-radius: var(--rv-radius);
      }
    `;
    const slot = document.createElement("slot");
    if (this.shadowRoot) {
      this.shadowRoot.appendChild(style);
      this.shadowRoot.appendChild(slot);
    }
  }
}

/**
 * rv-lay-to-rest: action card with checklist
 */
export class RvLayToRest extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback() {
    const style = document.createElement("style");
    style.textContent = `
      ${THEME_CSS}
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
    `;

    const html = document.createElement("div");
    html.innerHTML = `
      <h3>Lay to rest</h3>
      <ul>
        <li><input type="checkbox"> Contact support</li>
        <li><input type="checkbox"> Request cancellation</li>
        <li><input type="checkbox"> Confirm cancellation</li>
      </ul>
    `;

    if (this.shadowRoot) {
      this.shadowRoot.appendChild(style);
      this.shadowRoot.appendChild(html);
    }
  }
}

/**
 * Register all custom elements
 */
export function defineRevenantElements() {
  customElements.define("rv-dropzone", RvDropzone);
  customElements.define("rv-crypt", RvCrypt);
  customElements.define("rv-grave", RvGrave);
  customElements.define("rv-rising", RvRising);
  customElements.define("rv-lay-to-rest", RvLayToRest);
}
