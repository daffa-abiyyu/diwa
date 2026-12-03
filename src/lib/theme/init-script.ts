import {
  ACCENT_STORAGE_KEY,
  ACCENT_VARS_STORAGE_KEY,
  DEFAULT_ACCENT,
  THEME_STORAGE_KEY,
} from "./accents";

/**
 * Runs synchronously in <head> before first paint so the persisted theme and
 * accent are applied without a flash of the default colours.
 */
export const THEME_INIT_SCRIPT = `(function(){try{
var d=document.documentElement,s=localStorage;
var t=s.getItem(${JSON.stringify(THEME_STORAGE_KEY)});
var dark=t==="dark"||(t==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);
d.classList.toggle("dark",dark);
var a=s.getItem(${JSON.stringify(ACCENT_STORAGE_KEY)})||${JSON.stringify(DEFAULT_ACCENT)};
d.dataset.accent=a;
if(a==="custom"){var v=JSON.parse(s.getItem(${JSON.stringify(ACCENT_VARS_STORAGE_KEY)})||"null");
if(v){d.style.setProperty("--ac-l",v.l);d.style.setProperty("--ac-c",v.c);d.style.setProperty("--ac-h",v.h);}}
var l=s.getItem("diwa-language");if(l==="en"||l==="id")d.lang=l;
}catch(e){}})();`;
