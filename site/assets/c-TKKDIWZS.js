import{a as x}from"./c-3KVBQJV3.js";import{c}from"./c-U4JWYGS2.js";import{a as w}from"./c-TMEBJFAV.js";import{f as b}from"./c-ESZGHSQ4.js";import{b as r}from"./c-N7QI234L.js";import{a as S,b as L}from"./c-3K3OCJR3.js";import{e as y}from"./c-2NN4MGXG.js";var e=y(L(),1);var i=y(S(),1);var Q=({currency:o="usd",value:a,onChange:n,inputMode:l="decimal",autoFocus:p})=>{let[f,C]=(0,i.useState)("0"),[u,z]=(0,i.useState)(null),h=(0,i.useRef)(null),m=(0,i.useRef)(null),s=a??f,g=c[o]?.symbol??"$",d=s.length>9?"small":s.length>6?"compact":"default";(0,i.useLayoutEffect)((()=>{let t=m.current?.offsetWidth;z(t?Math.ceil(t)+2:null)}),[d,s]);let A=(0,i.useCallback)((t=>{let v=x(t.target.value)||"0";n?n(v):C(v)}),[n]),$=(0,i.useCallback)((t=>{!(["Delete","Backspace","Tab","Escape","Enter",".","ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End"].includes(t.key)||(t.ctrlKey||t.metaKey)&&["a","c","v","x"].includes(t.key.toLowerCase()))&&(t.key>="0"&&t.key<="9"||t.preventDefault())}),[]);return(0,e.jsxs)(j,{$size:d,onClick:()=>h.current?.focus(),children:[(0,e.jsx)(k,{$size:d,children:g}),(0,e.jsx)(D,{ref:h,type:"text",inputMode:l,value:s,onChange:A,onKeyDown:$,autoFocus:p,placeholder:"0","aria-label":"Amount",style:u?{width:`${u}px`}:void 0}),(0,e.jsx)(E,{ref:m,"aria-hidden":"true",children:s}),(0,e.jsx)(k,{$size:d,style:{opacity:0},children:g})]})},V=({selectedAsset:o,onEditSourceAsset:a})=>{let{icon:n}=c[o];return(0,e.jsxs)(B,{onClick:a,children:[(0,e.jsx)(K,{children:n}),(0,e.jsx)(M,{children:o.toLocaleUpperCase()}),(0,e.jsx)(U,{children:(0,e.jsx)(b,{})})]})},j=r.span`
  position: relative;
  background-color: var(--privy-color-background);
  width: 100%;
  box-sizing: border-box;
  text-align: center;
  font-kerning: none;
  font-feature-settings: 'calt' off;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  cursor: pointer;

  && {
    color: var(--privy-color-foreground);
    font-size: ${({$size:o})=>o==="small"?"2.25rem":o==="compact"?"3rem":"3.75rem"};
    font-style: normal;
    font-weight: 600;
    line-height: 5.375rem;
  }
`,D=r.input`
  appearance: none;
  align-self: flex-start;
  min-width: 1ch;
  padding: 0;
  border: none;
  background: transparent;
  color: inherit;
  font: inherit;
  line-height: inherit;
  letter-spacing: inherit;
  text-align: left;
  caret-color: currentcolor;

  &:focus {
    outline: none !important;
    border: none !important;
    box-shadow: none !important;
  }
`,E=r.span`
  position: absolute;
  visibility: hidden;
  white-space: pre;
  pointer-events: none;
`,k=r.span`
  color: var(--privy-color-foreground);
  font-kerning: none;
  font-feature-settings: 'calt' off;
  font-size: ${({$size:o})=>o==="small"?"0.75rem":o==="compact"?"0.875rem":"1rem"};
  font-style: normal;
  font-weight: 600;
  line-height: 1.5rem;
  margin-top: 0.75rem;
`,B=r.button`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: auto;
  gap: 0.5rem;
  border: 1px solid var(--privy-color-border-default);
  border-radius: var(--privy-border-radius-full);

  && {
    margin: auto;
    padding: 0.5rem 1rem;
  }
`,K=r.div`
  svg {
    width: 1rem;
    height: 1rem;
    border-radius: var(--privy-border-radius-full);
    overflow: hidden;
    border: solid 0.1px var(--privy-color-border-default);
  }
`,M=r.span`
  color: var(--privy-color-foreground);
  font-kerning: none;
  font-feature-settings: 'calt' off;
  font-size: 0.875rem;
  font-style: normal;
  font-weight: 500;
  line-height: 1.375rem;
`,U=r.div`
  color: var(--privy-color-foreground);

  svg {
    width: 1.25rem;
    height: 1.25rem;
  }
`,X=({opts:o,isLoading:a,onSelectSource:n})=>(0,e.jsx)(w,{showClose:!1,showBack:!0,onBack:()=>n(o.source.selectedAsset),title:"Select currency",children:(0,e.jsx)(F,{children:o.source.assets.map((l=>{let{icon:p,name:f}=c[l];return(0,e.jsx)(R,{onClick:()=>n(l),disabled:a,children:(0,e.jsxs)(H,{children:[(0,e.jsx)(T,{children:p}),(0,e.jsxs)(W,{children:[(0,e.jsx)(q,{children:f}),(0,e.jsx)(G,{children:l.toLocaleUpperCase()})]})]})},l)}))})}),F=r.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  width: 100%;
  max-height: 20.875rem;
  overflow-y: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
`,R=r.button`
  border-color: var(--privy-color-border-default);
  border-width: 1px;
  border-radius: var(--privy-border-radius-mdlg);
  border-style: solid;
  display: flex;

  && {
    padding: 0.75rem 1rem;
  }
`,H=r.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  width: 100%;
`,T=r.div`
  svg {
    width: 2.25rem;
    height: 2.25rem;
    border-radius: var(--privy-border-radius-full);
    overflow: hidden;
    border: solid 0.1px var(--privy-color-border-default);
  }
`,W=r.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.125rem;
`,q=r.span`
  color: var(--privy-color-foreground);
  font-size: 0.875rem;
  font-weight: 600;
  line-height: 1.25rem;
`,G=r.span`
  color: var(--privy-color-foreground-3);
  font-size: 0.75rem;
  font-weight: 400;
  line-height: 1.125rem;
`;export{Q as a,V as b,X as c};
