import{a as P,b as V,c as G}from"./c-N7QI234L.js";import{a as v}from"./c-3K3OCJR3.js";import{e as f}from"./c-2NN4MGXG.js";var ie=P`
  *,
  ::before,
  ::after {
    box-sizing: border-box;
    border-width: 0;
    border-style: solid;
  }

  line-height: 1.15;
  -webkit-text-size-adjust: 100%;
  -moz-tab-size: 4;
  tab-size: 4;
  font-feature-settings: normal;

  margin: 0;
  font-family:
    system-ui,
    -apple-system,
    'Segoe UI',
    Roboto,
    Helvetica,
    Arial,
    sans-serif,
    'Apple Color Emoji',
    'Segoe UI Emoji';

  hr {
    height: 0;
    color: inherit;
    border-top-width: 1px;
  }

  abbr:where([title]) {
    text-decoration: underline dotted;
  }

  h1,
  h2,
  h3,
  h4,
  h5,
  h6 {
    font-size: inherit;
    font-weight: inherit;
    font-family:
      system-ui,
      -apple-system,
      'Segoe UI',
      Roboto,
      Helvetica,
      Arial,
      sans-serif,
      'Apple Color Emoji',
      'Segoe UI Emoji';
    display: inline;
  }

  a {
    color: inherit;
    text-decoration: inherit;
  }

  b,
  strong {
    font-weight: bolder;
  }

  code,
  kbd,
  samp,
  pre {
    font-family: ui-monospace, SFMono-Regular, Consolas, 'Liberation Mono', Menlo, monospace;
    font-size: 1em;
  }

  small {
    font-size: 80%;
  }

  sub,
  sup {
    font-size: 75%;
    line-height: 0;
    position: relative;
    vertical-align: baseline;
  }

  sub {
    bottom: -0.25em;
  }

  sup {
    top: -0.5em;
  }

  table {
    text-indent: 0;
    border-color: inherit;
    border-collapse: collapse;
  }

  button,
  input,
  optgroup,
  select,
  textarea {
    font-family: inherit;
    font-size: 100%;
    font-weight: inherit;
    line-height: inherit;
    color: inherit;
    margin: 0;
    padding: 0;
  }

  button,
  select {
    text-transform: none;
  }

  button,
  [type='button'],
  [type='reset'],
  [type='submit'] {
    -webkit-appearance: button;
    background-color: transparent;
    background-image: none;
  }

  ::-moz-focus-inner {
    border-style: none;
    padding: 0;
  }

  :-moz-focusring {
    outline: 1px dotted ButtonText;
  }

  :-moz-ui-invalid {
    box-shadow: none;
  }

  legend {
    padding: 0;
  }

  progress {
    vertical-align: baseline;
  }

  ::-webkit-inner-spin-button,
  ::-webkit-outer-spin-button {
    height: auto;
  }

  [type='search'] {
    -webkit-appearance: textfield;
    outline-offset: -2px;
  }

  ::-webkit-search-decoration {
    -webkit-appearance: none;
  }

  ::-webkit-file-upload-button {
    -webkit-appearance: button;
    font: inherit;
  }

  summary {
    display: list-item;
  }

  blockquote,
  dl,
  dd,
  h1,
  h2,
  h3,
  h4,
  h5,
  h6,
  hr,
  figure,
  p,
  pre {
    margin: 0;
  }

  fieldset {
    margin: 0;
    padding: 0;
  }

  legend {
    padding: 0;
  }

  ol,
  ul,
  menu {
    list-style: none;
    margin: 0;
    padding: 0;
  }

  textarea {
    resize: vertical;
  }

  input::placeholder,
  textarea::placeholder {
    opacity: 1;
    color: #9ca3af;
  }

  button,
  [role='button'] {
    cursor: pointer;
  }

  :disabled {
    cursor: default;
  }

  img,
  svg,
  video,
  canvas,
  audio,
  iframe,
  embed,
  object {
    display: block;
  }

  img,
  video {
    max-width: 100%;
    height: auto;
  }

  [hidden] {
    display: none;
  }
`,je=G`
  :root {
     ${e=>ae(e.palette)}
  };
`,Ae=e=>`var(${e})`,ae=e=>{let t=(function(r){return{"--privy-color-background":r.background,"--privy-color-background-2":r.background2,"--privy-color-background-3":r.background3,"--privy-color-foreground":r.foreground,"--privy-color-foreground-2":r.foreground2,"--privy-color-foreground-3":r.foreground3,"--privy-color-foreground-4":r.foreground4,"--privy-color-foreground-accent":r.foregroundAccent,"--privy-color-accent":r.accent,"--privy-color-accent-light":r.accentLight,"--privy-color-accent-hover":r.accentHover,"--privy-color-accent-dark":r.accentDark,"--privy-color-accent-darkest":r.accentDarkest,"--privy-color-success":r.success,"--privy-color-success-dark":r.successDark,"--privy-color-success-light":r.successLight,"--privy-color-success-bg":r.successBg,"--privy-color-error":r.error,"--privy-color-error-light":r.errorLight,"--privy-color-error-bg":r.errorBg,"--privy-color-error-bg-hover":r.errorBgHover,"--privy-color-warn":r.warn,"--privy-color-warn-light":r.warnLight,"--privy-color-warn-bg":r.warnBg,"--privy-color-warning-dark":r.warningDark,"--privy-color-error-dark":r.errorDark,"--privy-color-info-bg":r.infoBg,"--privy-color-info-bg-hover":r.infoBgHover,"--privy-color-border-default":r.borderDefault,"--privy-color-border-hover":r.borderHover,"--privy-color-border-focus":r.borderFocus,"--privy-color-border-error":r.borderError,"--privy-color-border-success":r.borderSuccess,"--privy-color-border-warning":r.borderWarning,"--privy-color-border-info":r.borderInfo,"--privy-color-border-interactive":r.borderInteractive,"--privy-color-border-interactive-hover":r.borderInteractiveHover,"--privy-color-background-hover":r.backgroundHover,"--privy-color-background-clicked":r.backgroundClicked,"--privy-color-background-disabled":r.backgroundDisabled,"--privy-color-background-interactive":r.backgroundInteractive,"--privy-color-background-interactive-hover":r.backgroundInteractiveHover,"--privy-color-background-interactive-clicked":r.backgroundInteractiveClicked,"--privy-color-background-interactive-disabled":r.backgroundInteractiveDisabled,"--privy-color-foreground-hover":r.foregroundHover,"--privy-color-foreground-clicked":r.foregroundClicked,"--privy-color-foreground-disabled":r.foregroundDisabled,"--privy-color-foreground-interactive":r.foregroundInteractive,"--privy-color-foreground-interactive-hover":r.foregroundInteractiveHover,"--privy-link-navigation-color":r.linkNavigationColor,"--privy-link-navigation-decoration":r.linkNavigationDecoration,"--privy-accent-has-good-contrast":r.accentHasGoodContrast,"--privy-color-icon-default":r.iconDefault,"--privy-color-icon-muted":r.iconMuted,"--privy-color-icon-subtle":r.iconSubtle,"--privy-color-icon-inverse":r.iconInverse,"--privy-color-icon-success":r.iconSuccess,"--privy-color-icon-warning":r.iconWarning,"--privy-color-icon-error":r.iconError,"--privy-color-icon-interactive":r.iconInteractive,"--privy-color-icon-default-hover":r.iconDefaultHover,"--privy-color-icon-muted-hover":r.iconMutedHover,"--privy-color-icon-subtle-hover":r.iconSubtleHover,"--privy-color-icon-default-clicked":r.iconDefaultClicked,"--privy-color-icon-muted-clicked":r.iconMutedClicked,"--privy-color-icon-subtle-clicked":r.iconSubtleClicked,"--privy-color-icon-default-disabled":r.iconDefaultDisabled,"--privy-color-icon-muted-disabled":r.iconMutedDisabled,"--privy-color-icon-subtle-disabled":r.iconSubtleDisabled,"--privy-color-icon-error-hover":r.iconErrorHover,"--privy-color-icon-interactive-hover":r.iconInteractiveHover,"--privy-color-icon-error-clicked":r.iconErrorClicked,"--privy-color-icon-interactive-clicked":r.iconInteractiveClicked,"--privy-color-icon-muted-disabled-alt":r.iconMutedDisabledAlt,"--privy-color-icon-subtle-disabled-alt":r.iconSubtleDisabledAlt,"--privy-color-shadow-elevation":r.shadow,"--privy-shadow-popover":"0 2px 4px var(--privy-color-shadow-elevation)","--privy-shadow-sheet":"0 0 36px var(--privy-color-shadow-elevation)","--privy-shadow-modal":"0 8px 36px var(--privy-color-shadow-elevation)","--privy-shadow-focus-ring":"0 0 0 3px var(--privy-color-border-focus)","--privy-border-radius-xs":"6px","--privy-border-radius-sm":"8px","--privy-border-radius-md":"12px","--privy-border-radius-mdlg":"16px","--privy-border-radius-lg":"24px","--privy-border-radius-full":"9999px","--privy-height-modal-full":"620px","--privy-height-modal-compact":"480px"}})(e);return P`
    ${Object.entries(t).map((([r,o])=>`${r}: ${o};`)).join(`
`)}
  `},Te=V.div`
  /* css normalize only the privy application to avoid conflicts
     with consuming application */
  ${ie}

  /* Privy styles */
  color: var(--privy-color-foreground-2);

  h3 {
    font-size: 16px;
    line-height: 24px;
    font-weight: 500;
    color: var(--privy-color-foreground-2);
  }

  h4 {
    font-size: 14px;
    line-height: 20px;
    font-weight: 500;
    color: var(--privy-color-foreground);
  }

  p {
    font-size: 13px;
    line-height: 20px;
    color: var(--privy-color-foreground-2);
  }

  button:focus,
  input:focus,
  optgroup:focus,
  select:focus,
  textarea:focus {
    outline: none;
  }

  button:focus-visible,
  input:focus-visible,
  optgroup:focus-visible,
  select:focus-visible,
  textarea:focus-visible {
    outline: none;
    border-color: var(--privy-color-accent-light);
    box-shadow: var(--privy-shadow-focus-ring);
  }

  .mobile-only {
    @media (min-width: 441px) {
      display: none;
    }
  }

  /* Animations */

  @keyframes fadein {
    0% {
      opacity: 0;
    }
    100% {
      opacity: 1;
    }
  }
`;var se=Object.defineProperty,le=(e,t,r)=>t in e?se(e,t,{enumerable:!0,configurable:!0,writable:!0,value:r}):e[t]=r,F=(e,t,r)=>(le(e,typeof t!="symbol"?t+"":t,r),r),z=class{constructor(){F(this,"current",this.detect()),F(this,"handoffState","pending"),F(this,"currentId",0)}set(t){this.current!==t&&(this.handoffState="pending",this.currentId=0,this.current=t)}reset(){this.set(this.detect())}nextId(){return++this.currentId}get isServer(){return this.current==="server"}get isClient(){return this.current==="client"}detect(){return typeof window>"u"||typeof document>"u"?"server":"client"}handoff(){this.handoffState==="pending"&&(this.handoffState="complete")}get isHandoffComplete(){return this.handoffState==="complete"}},w=new z;function Me(e){var t;return w.isServer?null:e==null?document:(t=e?.ownerDocument)!=null?t:document}function ce(e){var t,r;return w.isServer?null:e==null?document:(r=(t=e?.getRootNode)==null?void 0:t.call(e))!=null?r:document}function ue(e){var t,r;return(r=(t=ce(e))==null?void 0:t.activeElement)!=null?r:null}function Ce(e){return ue(e)===e}function K(e){typeof queueMicrotask=="function"?queueMicrotask(e):Promise.resolve().then(e).catch(t=>setTimeout(()=>{throw t}))}function $(){let e=[],t={addEventListener(r,o,n,i){return r.addEventListener(o,n,i),t.add(()=>r.removeEventListener(o,n,i))},requestAnimationFrame(...r){let o=requestAnimationFrame(...r);return t.add(()=>cancelAnimationFrame(o))},nextFrame(...r){return t.requestAnimationFrame(()=>t.requestAnimationFrame(...r))},setTimeout(...r){let o=setTimeout(...r);return t.add(()=>clearTimeout(o))},microTask(...r){let o={current:!0};return K(()=>{o.current&&r[0]()}),t.add(()=>{o.current=!1})},style(r,o,n){let i=r.style.getPropertyValue(o);return Object.assign(r.style,{[o]:n}),this.add(()=>{Object.assign(r.style,{[o]:i})})},group(r){let o=$();return r(o),this.add(()=>o.dispose())},add(r){return e.includes(r)||e.push(r),()=>{let o=e.indexOf(r);if(o>=0)for(let n of e.splice(o,1))n()}},dispose(){for(let r of e.splice(0))r()}};return t}var H=f(v(),1);function Ue(){let[e]=(0,H.useState)($);return(0,H.useEffect)(()=>()=>e.dispose(),[e]),e}var I=f(v(),1);var j=(e,t)=>{w.isServer?(0,I.useEffect)(e,t):(0,I.useLayoutEffect)(e,t)};var Y=f(v(),1);function _(e){let t=(0,Y.useRef)(e);return j(()=>{t.current=e},[e]),t}var X=f(v(),1);var A=function(e){let t=_(e);return X.default.useCallback((...r)=>t.current(...r),[t])};var Z=f(v(),1);function J(e){return(0,Z.useMemo)(()=>e,Object.values(e))}var k=f(v(),1),de=(0,k.createContext)(void 0);function Q(){return(0,k.useContext)(de)}function U(e,t,...r){if(e in t){let n=t[e];return typeof n=="function"?n(...r):n}let o=new Error(`Tried to handle "${e}" but there is no handler defined. Only defined handlers are: ${Object.keys(t).map(n=>`"${n}"`).join(", ")}.`);throw Error.captureStackTrace&&Error.captureStackTrace(o,U),o}var c=f(v(),1);function B(...e){return Array.from(new Set(e.flatMap(t=>typeof t=="string"?t.split(" "):[]))).filter(Boolean).join(" ")}var pe=(e=>(e[e.None=0]="None",e[e.RenderStrategy=1]="RenderStrategy",e[e.Static=2]="Static",e))(pe||{}),fe=(e=>(e[e.Unmount=0]="Unmount",e[e.Hidden=1]="Hidden",e))(fe||{});function R(){let e=me();return(0,c.useCallback)(t=>ve({mergeRefs:e,...t}),[e])}function ve({ourProps:e,theirProps:t,slot:r,defaultTag:o,features:n,visible:i=!0,name:s,mergeRefs:l}){l=l??be;let a=ee(t,e);if(i)return T(a,r,o,s,l);let b=n??0;if(b&2){let{static:u=!1,...d}=a;if(u)return T(d,r,o,s,l)}if(b&1){let{unmount:u=!0,...d}=a;return U(u?0:1,{0(){return null},1(){return T({...d,hidden:!0,style:{display:"none"}},r,o,s,l)}})}return T(a,r,o,s,l)}function T(e,t={},r,o,n){let{as:i=r,children:s,refName:l="ref",...a}=W(e,["unmount","static"]),b=e.ref!==void 0?{[l]:e.ref}:{},u=typeof s=="function"?s(t):s;u=re(u),"className"in a&&a.className&&typeof a.className=="function"&&(a.className=a.className(t)),a["aria-labelledby"]&&a["aria-labelledby"]===a.id&&(a["aria-labelledby"]=void 0);let d={};if(t){let m=!1,g=[];for(let[y,E]of Object.entries(t))typeof E=="boolean"&&(m=!0),E===!0&&g.push(y.replace(/([A-Z])/g,S=>`-${S.toLowerCase()}`));if(m){d["data-headlessui-state"]=g.join(" ");for(let y of g)d[`data-${y}`]=""}}if(N(i)&&(Object.keys(h(a)).length>0||Object.keys(h(d)).length>0))if(!(0,c.isValidElement)(u)||Array.isArray(u)&&u.length>1||ye(u)){if(Object.keys(h(a)).length>0)throw new Error(['Passing props on "Fragment"!',"",`The current component <${o} /> is rendering a "Fragment".`,"However we need to passthrough the following props:",Object.keys(h(a)).concat(Object.keys(h(d))).map(m=>`  - ${m}`).join(`
`),"","You can apply a few solutions:",['Add an `as="..."` prop, to ensure that we render an actual element instead of a "Fragment".',"Render a single element as the child so that we can forward the props onto that element."].map(m=>`  - ${m}`).join(`
`)].join(`
`))}else{let m=u.props,g=m?.className,y=typeof g=="function"?(...D)=>B(g(...D),a.className):B(g,a.className),E=y?{className:y}:{},S=ee(u.props,h(W(a,["ref"])));for(let D in d)D in S&&delete d[D];return(0,c.cloneElement)(u,Object.assign({},S,d,b,{ref:n(ge(u),b.ref)},E))}return(0,c.createElement)(i,Object.assign({},W(a,["ref"]),!N(i)&&b,!N(i)&&d),u)}function me(){let e=(0,c.useRef)([]),t=(0,c.useCallback)(r=>{for(let o of e.current)o!=null&&(typeof o=="function"?o(r):o.current=r)},[]);return(...r)=>{if(!r.every(o=>o==null))return e.current=r,t}}function be(...e){return e.every(t=>t==null)?void 0:t=>{for(let r of e)r!=null&&(typeof r=="function"?r(t):r.current=t)}}function ee(...e){var t;if(e.length===0)return{};if(e.length===1)return e[0];let r={},o={};for(let n of e)for(let i in n)i.startsWith("on")&&typeof n[i]=="function"?((t=o[i])!=null||(o[i]=[]),o[i].push(n[i])):r[i]=n[i];if(r.disabled||r["aria-disabled"])for(let n in o)/^(on(?:Click|Pointer|Mouse|Key)(?:Down|Up|Press)?)$/.test(n)&&(o[n]=[i=>{var s;return(s=i?.preventDefault)==null?void 0:s.call(i)}]);for(let n in o)Object.assign(r,{[n](i,...s){let l=o[n];for(let a of l){if((i instanceof Event||i?.nativeEvent instanceof Event)&&i.defaultPrevented)return;a(i,...s)}}});return r}function rr(...e){var t;if(e.length===0)return{};if(e.length===1)return e[0];let r={},o={};for(let n of e)for(let i in n)i.startsWith("on")&&typeof n[i]=="function"?((t=o[i])!=null||(o[i]=[]),o[i].push(n[i])):r[i]=n[i];for(let n in o)Object.assign(r,{[n](...i){let s=o[n];for(let l of s)l?.(...i)}});return r}function L(e){var t;return Object.assign((0,c.forwardRef)(e),{displayName:(t=e.displayName)!=null?t:e.name})}function h(e){let t=Object.assign({},e);for(let r in t)t[r]===void 0&&delete t[r];return t}function W(e,t=[]){let r=Object.assign({},e);for(let o of t)o in r&&delete r[o];return r}function ge(e){return c.default.version.split(".")[0]>="19"?e.props.ref:e.ref}function re(e){if(e!=null&&e.$$typeof===Symbol.for("react.lazy")){let t=e._payload;if(t!=null&&t.status==="fulfilled")return re(t.value)}return e}function N(e){return e===c.Fragment||e===Symbol.for("react.fragment")}function ye(e){return N(e.type)}var q=f(v(),1);function he(e){return typeof e!="object"||e===null?!1:"nodeType"in e}function M(e){return he(e)&&"tagName"in e}function x(e){return M(e)&&"accessKey"in e}function nr(e){return M(e)&&"tabIndex"in e}function ir(e){return M(e)&&"style"in e}function ar(e){return x(e)&&e.nodeName==="IFRAME"}function sr(e){return x(e)&&e.nodeName==="INPUT"}function lr(e){return x(e)&&e.nodeName==="LABEL"}function cr(e){return x(e)&&e.nodeName==="FIELDSET"}function ur(e){return x(e)&&e.nodeName==="LEGEND"}function dr(e){return M(e)?e.matches('a[href],audio[controls],button,details,embed,iframe,img[usemap],input:not([type="hidden"]),label,select,textarea,video[controls]'):!1}var C=f(v(),1);var te=Symbol();function vr(e,t=!0){return Object.assign(e,{[te]:t})}function oe(...e){let t=(0,C.useRef)(e);(0,C.useEffect)(()=>{t.current=e},[e]);let r=A(o=>{for(let n of t.current)n!=null&&(typeof n=="function"?n(o):n.current=o)});return e.every(o=>o==null||o?.[te])?void 0:r}var p=f(v(),1);var O=(0,p.createContext)(null);O.displayName="DescriptionContext";function ne(){let e=(0,p.useContext)(O);if(e===null){let t=new Error("You used a <Description /> component, but it is not inside a relevant parent.");throw Error.captureStackTrace&&Error.captureStackTrace(t,ne),t}return e}function Er(){var e,t;return(t=(e=(0,p.useContext)(O))==null?void 0:e.value)!=null?t:void 0}function Sr(){let[e,t]=(0,p.useState)([]);return[e.length>0?e.join(" "):void 0,(0,p.useMemo)(()=>function(r){let o=A(i=>(t(s=>[...s,i]),()=>t(s=>{let l=s.slice(),a=l.indexOf(i);return a!==-1&&l.splice(a,1),l}))),n=(0,p.useMemo)(()=>({register:o,slot:r.slot,name:r.name,props:r.props,value:r.value}),[o,r.slot,r.name,r.props,r.value]);return p.default.createElement(O.Provider,{value:n},r.children)},[t])]}var we="p";function ke(e,t){let r=(0,q.useId)(),o=Q(),{id:n=`headlessui-description-${r}`,...i}=e,s=ne(),l=oe(t);j(()=>s.register(n),[n,s.register]);let a=J({...s.slot,disabled:o||!1}),b={ref:l,...s.props,id:n};return R()({ourProps:b,theirProps:i,slot:a,defaultTag:we,name:s.name||"Description"})}var xe=L(ke),Dr=Object.assign(xe,{});var Ee=(e=>(e.Space=" ",e.Enter="Enter",e.Escape="Escape",e.Backspace="Backspace",e.Delete="Delete",e.ArrowLeft="ArrowLeft",e.ArrowUp="ArrowUp",e.ArrowRight="ArrowRight",e.ArrowDown="ArrowDown",e.Home="Home",e.End="End",e.PageUp="PageUp",e.PageDown="PageDown",e.Tab="Tab",e))(Ee||{});var Se="span",De=(e=>(e[e.None=1]="None",e[e.Focusable=2]="Focusable",e[e.Hidden=4]="Hidden",e))(De||{});function He(e,t){var r;let{features:o=1,...n}=e,i={ref:t,"aria-hidden":(o&2)===2?!0:(r=n["aria-hidden"])!=null?r:void 0,hidden:(o&4)===4?!0:void 0,style:{position:"fixed",top:1,left:1,width:1,height:0,padding:0,margin:-1,overflow:"hidden",clip:"rect(0, 0, 0, 0)",whiteSpace:"nowrap",borderWidth:"0",...(o&4)===4&&(o&2)!==2&&{display:"none"}}};return R()({ourProps:i,theirProps:n,slot:{},defaultTag:Se,name:"Hidden"})}var Ar=L(He);export{je as a,Ae as b,Te as c,w as d,Me as e,ce as f,ue as g,Ce as h,K as i,$ as j,Ue as k,j as l,_ as m,A as n,J as o,Q as p,B as q,U as r,pe as s,fe as t,R as u,rr as v,L as w,h as x,N as y,q as z,De as A,Ar as B,he as C,M as D,x as E,nr as F,ir as G,ar as H,sr as I,lr as J,cr as K,ur as L,dr as M,vr as N,oe as O,Er as P,Sr as Q,Dr as R,Ee as S};
