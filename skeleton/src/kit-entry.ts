/**
 * kit-entry.ts — browser bundle entry point for skeleton/dist/kit.js
 *
 * Re-exports everything from the public API and auto-registers the
 * custom elements so a page only needs:
 *   <script type="module" src="../dist/kit.js"></script>
 */
export * from "./index";
import { defineRevenantElements } from "./ui/index";
defineRevenantElements();
