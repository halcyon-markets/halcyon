import{a as Et,b as zt,c as Rt,d as Mt}from"./c-Y67PFKLN.js";import{a as Cr}from"./c-3KVBQJV3.js";import{a as wr}from"./c-X6JTQRRL.js";import{a as _t,b as Ut,c as Ft,d as Lt,e as jt,g as Zt,h as Ht,i as Jt,j as Qt}from"./c-DIADUSSB.js";import{a as gr}from"./c-OIS34QMU.js";import{J as Vt,O as Gt,P as Kt,Q as qt,R as Xt,S as Ie,b as u,k as At,n as X,o as Yt,p as Bt,u as Se,v as Wt,w as Pt,z as Ot}from"./c-YPWORFBX.js";import"./c-CCN52YQY.js";import{a as vr}from"./c-2QEDYNWP.js";import{a as er}from"./c-U4JWYGS2.js";import"./c-MXIKJZTS.js";import"./c-B4JPUBIZ.js";import{a as fr,b as br,c as yr,d as G}from"./c-BNZU2PD3.js";import{C as sr,E as lr,G as dr,N as ur,S as cr,T as pr,a as tr,e as Ne,f as M,h as rr,i as Z,k as _e,n as H,r as nr,t as or,v as ar,z as ir}from"./c-ESZGHSQ4.js";import{a as hr}from"./c-ENV2KXYY.js";import{a as mr}from"./c-NVTCENEW.js";import{a as Te,b as d}from"./c-N7QI234L.js";import"./c-ASEAY5ZR.js";import"./c-MLYHLCKF.js";import"./c-5DWJ3DFQ.js";import"./c-C4ATFV3R.js";import"./c-ENWVGY26.js";import"./c-6P75ZRUL.js";import"./c-FKNR4ZMH.js";import{Aa as kt,Ba as Dt,Bb as St,Fb as It,Hb as Nt,Ia as Tt,P as bt,aa as yt,ba as gt,ca as vt,ea as ce,fa as wt,ha as Ct,va as xe,ya as $t}from"./c-K6IQ5DQR.js";import"./c-EWQ5IT2K.js";import"./c-AE2PCOBC.js";import{a as ke,b as De}from"./c-3K3OCJR3.js";import"./c-4WWY73GX.js";import"./c-BQLGSJEZ.js";import"./c-J3OJNKD4.js";import{la as O,na as xt}from"./c-E3WRBUZZ.js";import"./c-BX3KG5ID.js";import"./c-CQKVC2GA.js";import"./c-EKOG4TLM.js";import"./c-YPRG5NRX.js";import"./c-GZXSTSVX.js";import"./c-I76KC63G.js";import"./c-JLEAGVWN.js";import"./c-DBE6YW6D.js";import"./c-LKG26DYS.js";import"./c-4ERX45K7.js";import"./c-2HUIGDKY.js";import{e as j}from"./c-2NN4MGXG.js";var n=j(De(),1),v=j(ke(),1);var Ae=j(De(),1);var C=j(ke(),1);var Ue=(0,C.createContext)(null);Ue.displayName="GroupContext";var Co=C.Fragment;function $o(e){var t;let[r,o]=(0,C.useState)(null),[a,i]=Ht(),[s,l]=qt(),c=(0,C.useMemo)(()=>({switch:r,setSwitch:o}),[r,o]),m={},p=e,b=Se();return C.default.createElement(l,{name:"Switch.Description",value:s},C.default.createElement(i,{name:"Switch.Label",value:a,props:{htmlFor:(t=c.switch)==null?void 0:t.id,onClick(D){r&&(Vt(D.currentTarget)&&D.preventDefault(),r.click(),r.focus({preventScroll:!0}))}}},C.default.createElement(Ue.Provider,{value:c},b({ourProps:m,theirProps:p,slot:{},defaultTag:Co,name:"Switch.Group"}))))}var ko="button";function Do(e,t){var r;let o=(0,Ot.useId)(),a=Lt(),i=Bt(),{id:s=a||`headlessui-switch-${o}`,disabled:l=i||!1,checked:c,defaultChecked:m,onChange:p,name:b,value:D,form:N,autoFocus:f=!1,...x}=e,S=(0,C.useContext)(Ue),[B,E]=(0,C.useState)(null),de=(0,C.useRef)(null),ue=Gt(de,t,S===null?null:S.setSwitch,E),z=zt(m),[V,q]=Et(c,p,z??!1),no=At(),[oo,ht]=(0,C.useState)(!1),ft=X(()=>{ht(!0),q?.(!V),no.nextFrame(()=>{ht(!1)})}),ao=X(A=>{if(jt(A.currentTarget))return A.preventDefault();A.preventDefault(),ft()}),io=X(A=>{A.key===Ie.Space?(A.preventDefault(),ft()):A.key===Ie.Enter&&Rt(A.currentTarget)}),so=X(A=>A.preventDefault()),lo=Zt(),uo=Kt(),{isFocusVisible:co,focusProps:po}=_t({autoFocus:f}),{isHovered:mo,hoverProps:ho}=Ut({isDisabled:l}),{pressed:fo,pressProps:bo}=Ft({disabled:l}),yo=Yt({checked:V,disabled:l,hover:mo,focus:co,active:fo,autofocus:f,changing:oo}),go=Wt({id:s,ref:ue,role:"switch",type:Qt(e,B),tabIndex:e.tabIndex===-1?0:(r=e.tabIndex)!=null?r:0,"aria-checked":V,"aria-labelledby":lo,"aria-describedby":uo,disabled:l||void 0,autoFocus:f,onClick:ao,onKeyUp:io,onKeyPress:so},po,ho,bo),vo=(0,C.useCallback)(()=>{if(z!==void 0)return q?.(z)},[q,z]),wo=Se();return C.default.createElement(C.default.Fragment,null,b!=null&&C.default.createElement(Mt,{disabled:l,data:{[b]:D||"on"},overrides:{type:"checkbox",checked:V},form:N,onReset:vo}),wo({ourProps:go,theirProps:x,slot:yo,defaultTag:ko,name:"Switch"}))}var xo=Pt(Do),To=$o,So=Jt,Io=Xt,$r=Object.assign(xo,{Group:To,Label:So,Description:Io});var kr=d.div`
  animation: ${vr} 2s linear infinite;
  border-radius: var(--privy-border-radius-sm);
  color: transparent;
`,Dr=({checked:e,...t})=>(0,Ae.jsx)(_o,{checked:e,$checked:e,...t,children:(0,Ae.jsx)(Uo,{$checked:e})}),xr="2.75rem",Fe="1.125rem",Ye="0.1875rem",No=`calc(${xr} - ${Fe} - (2 * ${Ye}))`,_o=d($r)`
  appearance: none;
  flex-shrink: 0;
  box-sizing: border-box;
  position: relative;
  width: ${xr};
  height: ${"1.5rem"};
  padding: 0;
  border: none;
  border-radius: var(--privy-border-radius-full);
  cursor: pointer;

  /* Doubled specificity to outrank cssNormalize's scoped button reset */
  && {
    background: ${({$checked:e})=>e?"var(--privy-color-accent)":"var(--privy-color-icon-default-disabled)"};
  }
  transition: background 160ms ease;

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }

  &:focus-visible {
    outline: 0.125rem solid var(--privy-color-accent);
    outline-offset: 0.125rem;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`,Uo=d.span`
  position: absolute;
  top: ${Ye};
  left: ${Ye};
  width: ${Fe};
  height: ${Fe};
  border-radius: var(--privy-border-radius-full);
  /* stylelint-disable-next-line declaration-property-value-disallowed-list -- the knob is white in
     both color schemes so it reads against the accent track */
  background: #fff;
  transform: ${({$checked:e})=>e?`translateX(${No})`:"translateX(0)"};
  transition: transform 160ms ease;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;var h=j(De(),1);var me=j(ke(),1),U=Tt((()=>null)),y=(e,t)=>{let r=U.getState();r===null||r.controller.signal.aborted||t!=null&&r.flowId!==t||U.setState(e)},w=()=>{let e=U.getState();if(e===null)throw Error("No tMMF flow is open");return e};var g="\u2014",Ao=new Intl.DateTimeFormat("en-US",{month:"short",day:"numeric",year:"numeric"}),Me=e=>Ao.format(e),Fo=new Intl.NumberFormat("en-US",{minimumFractionDigits:2,maximumFractionDigits:2}),I=e=>Fo.format(Number(e)),W=e=>{let t=Math.round(100*Number(e));return`${t<0?"-":""}${kt(t)}`},cl=new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",notation:"compact",minimumFractionDigits:0,maximumFractionDigits:2});var Ur=e=>{let t=/^(.*?)([.,]\d{2}\D*)$/.exec(e);return t?[t[1]??e,t[2]??""]:[e,""]},Yo=new Intl.DateTimeFormat("en-US",{month:"2-digit",day:"2-digit",year:"numeric",timeZone:"UTC"}),Ar=e=>{let t=Fr(e);return t?Yo.format(t):e},Bo=new Intl.DateTimeFormat("en-US",{month:"short",day:"numeric",timeZone:"UTC"}),Pe=e=>{let t=Fr(e);return t?Bo.format(t):e},pl=new Intl.DateTimeFormat("en-US",{month:"short",day:"numeric",year:"numeric",timeZone:"UTC"});var Fr=e=>{let t=/^(\d{4})-(\d{2})-(\d{2})(T.*)?$/.exec(e);if(!t)return null;let[,r,o,a]=t,i=new Date(Date.UTC(Number(r),Number(o)-1,Number(a)));return i.getUTCDate()===Number(a)&&i.getUTCMonth()===Number(o)-1?i:null},Wo=new Intl.NumberFormat("en-US",{style:"percent",minimumFractionDigits:2,maximumFractionDigits:2}),Le=e=>{let t=Number(e);return e.trim()!==""&&Number.isFinite(t)?Wo.format(t):e},he=e=>e?Le(e.value):null,Yr=6,Ve=({side:e,fundDetails:t})=>{if(e==="sell")return null;let r=t?.minimum_order_usd;return r&&te.test(r)?r:null},Br=({amount:e,available:t,asset:r,minimum:o})=>Ze(e)?o!==null&&k(e)<k(o)?`The minimum is ${o} ${r}.`:t.status==="ready"&&k(e)>k(t.value)?`You only have ${je(t.value)} ${r} available.`:void 0:void 0,je=e=>I(O(k(e)/10n**BigInt(16),2)),Ge=({amount:e,available:t,minimum:r})=>Ze(e)&&(r===null||k(e)>=k(r))&&t.status==="ready"&&k(e)<=k(t.value),Ke=({side:e,orderType:t,amount:r,navUsd:o,terms:a})=>{if(!Pr(r))return"0";let i=Wr({orderType:t,navUsd:o,terms:a});if(i===null)return null;let s=k(r.replace(/\.$/,"")),l=10n**BigInt(18),c=a&&te.test(a.fee_bps)?k(a.fee_bps):0n,m=p=>p-Ee(p,c);return e==="sell"?O(m(s*i/l),18):i===0n?null:O(m(s)*l/i,18)},qe=({side:e,orderType:t,amount:r,navUsd:o,terms:a})=>{if(!Pr(r))return"0";if(!a||!te.test(a.fee_bps))return null;let i=k(a.fee_bps),s=k(r.replace(/\.$/,""));if(e==="buy")return O(Ee(s,i),18);let l=Wr({orderType:t,navUsd:o,terms:a});return l===null?null:O(Ee(s*l/10n**BigInt(18),i),18)},Wr=({orderType:e,navUsd:t,terms:r})=>{let o=r?.rate??null,a=e==="secondary"?o??t:t??o;return a!==null&&te.test(a)?k(a):null},Ee=(e,t)=>e*t/(Po*10n**BigInt(18)),Xe=({tradeTerms:e,side:t,orderType:r})=>e?.[r][t==="buy"?"deposit":"withdraw"]??null,Po=10000n,Eo=({type:e,amount:t,navUsd:r,fee:o})=>{if(![t,r,o].every((l=>te.test(l))))return null;let a=k(r);if(a===0n)return null;let i=10n**BigInt(18),s=e==="tmmf_deposit"?(k(t)-k(o))*i/a:k(t)*a/i-k(o);return O(s>0n?s:0n,18)},Pr=e=>Ze(e.replace(/\.$/,"")),Er=(e,t)=>{let r=k(e)-k(t);return O(r>0n?r:0n,18)},te=/^\d+(\.\d+)?$/,Ze=e=>/^\d+(\.\d+)?$/.test(e)&&k(e)>0n,k=e=>xt(e,18),re=(e,{navUsd:t=null}={})=>{let r=e.nav_usd??t,o=$t(e);return{sent:e.steps?.find((i=>i.type!=="wisdomtree_settlement"))?.status==="confirmed"||o?.status==="pending"||o?.status==="confirmed",settled:o?.status==="confirmed",delivered:e.status==="succeeded",received:e.received?.amount??null,expectedDelivery:r?Eo({type:e.type,amount:e.requested.amount,navUsd:r,fee:e.fee?.amount??"0"}):null}},J=class extends Error{constructor(t){super("TMMF_ORDER_FAILED"),this.name="TmmfOrderFailedError",this.order=t}},zo=e=>({step:"trade-amount",side:e,orderType:"primary",amount:""}),ne=e=>{y({state:zo(e)}),He(e)},zr=e=>{let{state:t}=w();t.step==="trade-amount"&&y({state:{...t,orderType:e}})},He=async e=>{let{api:t,controller:r,flowId:o}=w();y({trade:{available:{status:"loading"}}},o);let a=()=>{let i=U.getState();return i?.flowId===o&&fe(i.state)&&i.state.side===e};try{let i=await t.getAvailable(e,r.signal);a()&&y({trade:{available:{status:"ready",value:i}}},o)}catch(i){a()&&y({trade:{available:{status:"error",error:oe(i)}}},o)}},Or=()=>{let{state:e}=w();e.step==="trade-amount"&&He(e.side)},Rr=e=>{let{state:t}=w();t.step==="trade-amount"&&y({state:{...t,amount:e}})},Mr=()=>{let{state:e,trade:t,fundDetails:r}=w();if(e.step!=="trade-amount")return;let o=Ve({side:e.side,fundDetails:r});Ge({amount:e.amount,available:t.available,minimum:o})&&y({state:{...e,step:"trade-confirm"}})},Lr=async()=>{let e,{state:t,api:r,flowId:o}=w();if(t.step!=="trade-confirm")return;let a={side:t.side,orderType:t.orderType,amount:t.amount};y({state:{...a,step:"trade-submitting"}},o);try{e=await r.placeOrder(a)}catch(i){return void(Tr(o)&&y({state:{...a,step:"trade-error",error:oe(i)}},o))}Tr(o)&&(y({placedOrders:{...w().placedOrders,[a.side]:e},state:{...a,step:"trade-pending",order:e}},o),await Oo(e,a.orderType))},Oo=async(e,t)=>{let{api:r,controller:o,flowId:a}=w();await xe({operation:()=>r.getOrder(e.id,o.signal),until:i=>(Mo(i,a),i.status!=="pending"||t==="primary"&&re(i).sent),interval:5e3,attempts:720,signal:o.signal})},Vr=()=>{let{state:e}=w();e.step==="trade-error"&&(y({state:{step:"trade-amount",side:e.side,orderType:e.orderType,amount:e.amount}}),He(e.side))},jr=()=>{let{state:e}=w();if(!fe(e))return;let t=Ro(e);t&&y({state:t})},Ro=e=>e.step==="trade-confirm"?{...e,step:"trade-amount"}:null,fe=e=>e.step.startsWith("trade-"),Mo=(e,t)=>{let r=U.getState();if(!r||r.flowId!==t)return;let o=Lo(e);r.placedOrders[o]?.id===e.id&&y({placedOrders:{...r.placedOrders,[o]:e}},t);let{state:a}=r;if(a.step!=="trade-pending"||a.order.id!==e.id)return;let i={side:a.side,orderType:a.orderType,amount:a.amount};switch(e.status){case"pending":return void y({state:{...i,step:"trade-pending",order:e}},t);case"succeeded":return void y({state:{...i,step:"trade-success",order:e}},t);case"rejected":case"failed":return void y({state:{...i,step:"trade-error",error:new J(e)}},t);default:return void e.status}},Tr=e=>{let t=U.getState();return t?.flowId===e&&!t.controller.signal.aborted&&t.state.step==="trade-submitting"},Lo=e=>e.type==="tmmf_deposit"?"buy":"sell",oe=e=>e instanceof Error?e:Error("tMMF request failed"),Gr=()=>{y({state:{step:"balance"}}),Je()},Je=async()=>{let{api:e,controller:t,flowId:r}=w();y({balance:{status:"loading"}},r);try{let o=await e.getPosition(t.signal);y({balance:{status:"ready",value:o}},r)}catch(o){y({balance:{status:"error",error:oe(o)}},r)}},Kr=()=>{y({state:{step:"balance-dividends"}})},ae=()=>{y({state:{step:"balance"}})},qr=async e=>{y({state:{step:"order-status",order:e}},w().flowId),await Vo(e)},Vo=async(e,{fresh:t=!1}={})=>{let{api:r,controller:o,flowId:a}=w();await xe({operation:()=>r.getOrder(e.id,o.signal),until:i=>{let s=U.getState();return s?.flowId!==a||s.state.step!=="order-status"||s.state.order.id!==e.id||(y({state:{step:"order-status",order:i}},a),i.status!=="pending")},delay:t?5e3:void 0,interval:5e3,attempts:720,signal:o.signal})},jo={"data.first_name":{label:"first name",field:"firstName"},"data.last_name":{label:"last name",field:"lastName"},"data.email":{label:"email",field:"email"},"data.phone":{label:"phone number",field:"phoneNumber"},"data.date_of_birth":{label:"date of birth",field:"dateOfBirth"},"data.identifying_information":{label:"SSN",field:"idNumber"},"data.residential_address.street_line_1":{label:"street address",field:"streetLine1"},"data.residential_address.street_line_2":{label:"street address line 2",field:"streetLine2"},"data.residential_address.city":{label:"city",field:"city"},"data.residential_address.subdivision":{label:"state",field:"subdivision"},"data.residential_address.postal_code":{label:"postal code",field:"postalCode"},"data.residential_address.country":{label:"country",field:null},"data.source_of_funds":{label:"source of funds",field:"sourceOfFunds"}},Xr=e=>{let t=Ko(e);if(!t)return null;let r=t.map((o=>jo[o]));return r.every((o=>o!==void 0))?r:null},Zr=e=>Xr(e)?.map((({label:t})=>t))??null,Hr=e=>{let t=e.length===1?"it":"them";return`WisdomTree could not verify your ${qo(e)}. Check ${t} and try again.`},Go=({label:e})=>`WisdomTree could not verify your ${e}.`,Ko=e=>{let t=e.data,r=typeof t=="object"&&t!==null?t.rejected_fields:void 0;return Array.isArray(r)&&r.length>0&&r.every((o=>typeof o=="string"))?r:null},qo=e=>e.length<=2?e.join(" and "):`${e.slice(0,-1).join(", ")}, and ${e.at(-1)}`,Jr=[{value:"Savings",label:"Savings"},{value:"Employment or business income",label:"Employment or business income"},{value:"Inheritance",label:"Inheritance"},{value:"Investment",label:"Investment"}],Xo=({email:e,phone:t}={})=>({firstName:"",lastName:"",dateOfBirth:"",email:e??"",...t?Ho(t):{phoneCountry:"US",phoneNumber:""},streetLine1:"",streetLine2:"",city:"",subdivision:"",postalCode:"",idNumber:"",sourceOfFunds:null}),Q=e=>{switch(e){case"about-you":return["firstName","lastName","dateOfBirth"];case"contact":return["email","phoneNumber"];case"address":return["streetLine1","streetLine2","city","subdivision","postalCode"];case"identification":return["idNumber"];default:return[]}},Zo=/^(?!\.)(?!.*\.\.)([A-Z0-9_'+\-.]*)[A-Z0-9_+-]@([A-Z0-9][A-Z0-9-]*\.)+[A-Z]{2,}$/i,Ho=e=>{let{countryCode:t,phone:r}=Ct(e);return{phoneCountry:t,phoneNumber:ce(t).input(r.replace(/\D/g,""))}},Jo=(e,t)=>{let r=e.trim();return gt(r.startsWith("+")?r:vt(r,t))},Qr=e=>{let t=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(e);if(!t)return null;let[r,o,a]=[Number(t[1]),Number(t[2]),Number(t[3])],i=new Date(a,r-1,o);return i.getFullYear()===a&&i.getMonth()===r-1&&i.getDate()===o&&a>=1900?i:null},en=e=>{let t=e.replace(/\D/g,"").slice(0,8);return[t.slice(0,2),t.slice(2,4),t.slice(4,8)].filter(Boolean).join("/")},Qo=(e,t,r)=>new Date(e.getFullYear()+t,e.getMonth(),e.getDate())<=r,ea=e=>[String(e.getFullYear()),String(e.getMonth()+1).padStart(2,"0"),String(e.getDate()).padStart(2,"0")].join("-"),R=["about-you","contact","address","identification"],tn=()=>{let{state:e}=w();e.step==="sign-up-intro"&&on({step:"sign-up-requirements"})},ie=()=>{let{state:e,kycDraft:t}=w();if(!nn(e))return;let r=ta(rn(e,t));r&&on(r)},rn=(e,t)=>e.step!=="sign-up-form"||t?e:{step:"sign-up-requirements"},ta=e=>{switch(e.step){case"sign-up-requirements":return{step:"sign-up-intro"};case"sign-up-form":{let t=R[R.indexOf(e.page)-1];return t?{...e,page:t,errors:{}}:{step:"sign-up-requirements"}}case"sign-up-source-of-funds":return{step:"sign-up-form",page:R[R.length-1],errors:{}};default:return null}},nn=e=>e.step.startsWith("sign-up-"),on=e=>y({state:e}),Qe=(e={})=>{let{state:t,kycDraft:r}=w();nn(t)&&rn(t,r).step==="sign-up-requirements"&&y({kycDraft:r??Xo(e),state:{step:"sign-up-form",page:"about-you",errors:{}}})},et=e=>{let{state:t,kycDraft:r}=w();if(!r)return;let o=t.step==="sign-up-form"?Object.fromEntries(Object.entries(t.errors).filter((([a])=>!(a in e)))):null;y({kycDraft:{...r,...e},...t.step==="sign-up-form"&&o?{state:{...t,errors:o}}:{}})},an=(e=new Date)=>{let{state:t,kycDraft:r}=w();if(t.step!=="sign-up-form"||!r)return;let o=(({page:i,draft:s,now:l})=>{let c={},m=(p,b)=>{String(s[p]).trim()===""&&(c[p]=b)};for(let p of Q(i))switch(p){case"firstName":m(p,"Enter your first name.");break;case"lastName":m(p,"Enter your last name.");break;case"dateOfBirth":{let b=Qr(s.dateOfBirth);b?Qo(b,18,l)||(c[p]="You must be 18 or older."):c[p]="Enter your date of birth as MM/DD/YYYY.";break}case"email":Zo.test(s.email.trim())||(c[p]="Enter a valid email address.");break;case"phoneNumber":yt(s.phoneNumber,s.phoneCountry)||(c[p]="Enter a valid phone number.");break;case"streetLine1":s.streetLine1.trim().length<4&&(c[p]="Enter your street address.");break;case"city":m(p,"Enter your city.");break;case"subdivision":m(p,"Choose your state or territory.");break;case"postalCode":m(p,"Enter your postal code.");break;case"idNumber":s.idNumber.length!==9&&(c[p]="Enter all 9 digits.")}return c})({page:t.page,draft:r,now:e});if(Object.keys(o).length>0)return void y({state:{...t,errors:o}});let a=R[R.indexOf(t.page)+1];y({state:a?{...t,page:a,errors:{}}:{step:"sign-up-source-of-funds",error:null}})},sn=e=>{let{state:t}=w();t.step==="sign-up-source-of-funds"&&(et({sourceOfFunds:e}),y({state:{...t,error:null}}))},ra=()=>{let{state:e,kycDraft:t}=w();return e.step==="sign-up-source-of-funds"&&t?t.sourceOfFunds?(r=>{let o=Qr(r.dateOfBirth);if(!o||!r.sourceOfFunds)throw Error("The KYC draft is incomplete");let a=r.streetLine2.trim();return{first_name:r.firstName.trim(),last_name:r.lastName.trim(),email:r.email.trim(),phone:Jo(r.phoneNumber,r.phoneCountry),date_of_birth:ea(o),residential_address:{street_line_1:r.streetLine1.trim(),...a?{street_line_2:a}:{},city:r.city.trim(),subdivision:r.subdivision,postal_code:r.postalCode.trim(),country:"USA"},identifying_information:[{type:"ssn",issuing_country:"USA",number:r.idNumber}],source_of_funds:r.sourceOfFunds}})(t):(y({state:{...e,error:"Choose where your money comes from."}}),null):null},na=async()=>{let e,{kyc:t,flowId:r,target:o}=w();if(!t)return;y({state:{step:"sign-up-loading"}},r);try{e=tt(await t.getStatus({environment:ot(o)}))}catch(i){return void mn(r,"sign-up-loading",pe(i))}if(!ee(r,"sign-up-loading"))return;let a=rt(e);y(a?{state:a,signUpStatus:nt(e)}:{state:pe(Error(`Unknown KYC status: ${String(e.status)}`))},r)},ln=(e=new Date)=>{let t=ra();t&&cn(t,e)},dn=()=>{let{state:e}=w();e.step==="sign-up-error"&&e.retry==="submit"&&y({state:oa(e.error)})},oa=e=>{let t=new Map;for(let a of Xr(e)??[])a.field&&t.set(a.field,Go(a));let r=R.find((a=>Q(a).some((i=>t.has(i)))));if(r){let a=Q(r);return{step:"sign-up-form",page:r,errors:Object.fromEntries([...t].filter((([i])=>a.includes(i))))}}let o=t.get("sourceOfFunds");return o?{step:"sign-up-source-of-funds",error:o}:{step:"sign-up-form",page:R[0],errors:{}}},un=()=>{let{state:e}=w();if(e.step==="sign-up-error"){if(e.retry==="status")return void na();cn(e.data)}},cn=async(e,t=new Date)=>{let r,o,{kyc:a,flowId:i,target:s,controller:l}=w();if(!a)return;y({state:{step:"sign-up-submitting"}},i);try{r=await er(a.submit({termsAcceptedAt:t,data:e,environment:ot(s)}),9e4,l.signal)}catch(b){return void mn(i,"sign-up-submitting",{step:"sign-up-error",error:oe(b),retry:"submit",data:e})}if(!ee(i,"sign-up-submitting"))return;let c={...w().signUpProgress,documentsSubmittedAt:t};try{o=tt(r)}catch(b){return void y({signUpProgress:c,signUpStatus:"in_review",state:pe(b)},i)}let m=o.status==="not_started"?{...o,status:"pending"}:o,p=rt(m);y({signUpProgress:c,signUpStatus:nt(m)??"in_review",state:p??pe(Error(`Unknown KYC status: ${String(m.status)}`))},i)},pn=async e=>{let{kyc:t,flowId:r,target:o}=w();if(t)for(let a=0;a<180;a++){let i;if(await aa(e),e.aborted||!ee(r,"sign-up-in-review"))return;try{i=tt(await t.getStatus({environment:ot(o)}))}catch(l){console.error("[tMMF] Unable to read the KYC status",l);continue}if(e.aborted||!ee(r,"sign-up-in-review"))return;if(i.status==="pending"||i.status==="not_started")continue;let s=rt(i);if(s)return void y({state:s,signUpStatus:nt(i)},r)}},be=()=>{let{onContactSupport:e,close:t}=w();e&&(t(),e())},tt=e=>{if("kyc_statuses"in e){let t=e.kyc_statuses.find((r=>r.provider==="wisdomtree"));if(!t)throw Error("The KYC status response lists no WisdomTree status");return t}if(e.provider!==void 0&&e.provider!=="wisdomtree")throw Error(`The KYC status is ${e.provider}'s, not WisdomTree's`);return e},rt=({status:e,kyc:t})=>{switch(e){case"not_started":return{step:"sign-up-intro"};case"pending":return{step:"sign-up-in-review"};case"action_required":return{step:"sign-up-action-required"};case"approved":return{step:"sign-up-approved"};case"rejected":case"suspended":return{step:"sign-up-not-approved",reasons:t?.rejection_reasons??[]};default:return null}},nt=({status:e})=>{switch(e){case"not_started":default:return null;case"pending":return"in_review";case"action_required":return"action_required";case"approved":return"approved";case"rejected":case"suspended":return"rejected"}},ot=({environment:e})=>e??"production",pe=e=>({step:"sign-up-error",error:oe(e),retry:"status"}),ee=(e,t)=>{let r=U.getState();return r?.flowId===e&&!r.controller.signal.aborted&&r.state.step===t},mn=(e,t,r)=>{ee(e,t)&&y({state:r},e)},aa=e=>new Promise((t=>{if(e.aborted)return t();let r=()=>{clearTimeout(o),t()},o=setTimeout((()=>{e.removeEventListener("abort",r),t()}),1e4);e.addEventListener("abort",r,{once:!0})})),hn="USDC",F="3:30 p.m.",fn=`${F} ET`,bn=`Orders placed after ${F} ET fill the next business day.`,yn=`Waiting for ${F} ET`,ia=e=>{if(e?.order_type==="secondary"){if(e.status==="pending")return"in about a minute";let r=vn(new Date(e.created_at));return r?Pe(r):g}let t=e?.expected_settlement_date??(e?.status==="pending"&&e.order_type==="primary"?gn(new Date(e.created_at)):null);return t?`${Pe(t)} at ${F} ET`:g},sa=e=>{if(!e)return null;let t=e.order_type==="secondary"?vn(new Date(e.created_at)):e.expected_settlement_date??(e.status==="pending"?gn(new Date(e.created_at)):null);return t?Pe(t):null},gn=e=>{let t=wn(e);if(!t)return null;let r=Date.UTC(Number(t.year),Number(t.month)-1,Number(t.day)),o=()=>[0,6].includes(new Date(r).getUTCDay()),a=60*Number(t.hour)+Number(t.minute);if(o()||a>=la)do r+=da;while(o());return new Date(r).toISOString().slice(0,10)},vn=e=>{let t=wn(e);return t?`${t.year}-${t.month}-${t.day}`:null},wn=e=>Number.isNaN(e.getTime())?null:Object.fromEntries(ua.formatToParts(e).map((({type:t,value:r})=>[t,r]))),la=930,da=864e5,ua=new Intl.DateTimeFormat("en-US",{timeZone:"America/New_York",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}),ca=1e4,pa=e=>{let t=r=>r?.trim()&&Number.isFinite(Number(r))&&Number(r)>=0?Le(r):g;return`${t(e?.gross_expense_ratio)} gross / ${t(e?.expense_ratio)} net`},Cn={title:"7-day yield",body:"The current yield reflects the current earnings of the Fund, while the total return reflects a specific past holding period. The 7-Day Yield is the average income return over the previous seven days, assuming the rate stays the same for one year. It is the Fund\u2019s total income net of expenses, divided by the total number of outstanding shares."},$n=(e,t)=>({title:"NAV per share",body:`${e} seeks to maintain a stable $1.00 net asset value per share, as of ${t?Ar(t):g}. You could lose money by investing in the fund.`}),at=({side:e,orderType:t,fund:r,fundDetails:o=null,order:a=null})=>{let i=(({fundDetails:l,side:c})=>{let m=l?.trade_terms?.secondary[c==="buy"?"deposit":"withdraw"],p=Number(m?.fee_bps);return m?.fee_bps.trim()&&Number.isFinite(p)&&p>=0?{rate:Le(String(p/ca)),isFree:p===0}:{rate:`${g}%`,isFree:!1}})({fundDetails:o,side:e}),s={fund:r,isPrimary:t==="primary",fillTime:ia(a),fillDay:sa(a),expenseRatios:pa(o),feeRate:i.rate,isInstantFree:i.isFree};switch(e){case"buy":return ma(s);case"sell":return wa(s);default:throw Error(`Unknown tMMF trade side: ${String(e)}`)}},kn=e=>e?` on ${e}`:"",Dn=({feeRate:e,isInstantFree:t})=>t?"No fee":`${e} fee`,ma=e=>({icon:nr,sendAsset:hn,receiveAsset:e.fund,collapsibleDisclosures:!1,paidTo:{label:"Paid to WisdomTree",info:{title:"Paid to WisdomTree",body:"WisdomTree, the issuer of the fund, receives the payment for your trade."}},fee:null,amount:ha(e),confirm:fa(e),submitting:{title:"Submitting your purchase",subtitle:"Approve the transaction in your wallet if asked. Keep this window open."},pending:ba(e),success:ya(e),error:{notPlaced:{title:"Your purchase did not go through",subtitle:"Your USDC is still in your wallet. Try again, or contact support if this keeps happening."},failed:{title:"Your purchase did not complete",subtitle:"WisdomTree could not complete it after your USDC left your wallet. Check your wallet balance, and contact support if the USDC does not come back."}},info:ga(e),status:va(e)}),ha=e=>({title:`Buy ${e.fund}`,subtitle:e.isPrimary?`Pay with USDC from your wallet. Orders fill at ${F} ET each business day.`:"Pay with USDC from your wallet. Instant purchases arrive in about a minute.",cta:"Review purchase",instantLabel:"Buy instantly",instantDescription:`${Dn(e)} \xB7 Arrives in about a minute`}),fa=({isPrimary:e,feeRate:t,isInstantFree:r})=>({title:"Confirm your purchase",subtitle:"Check the details before you buy.",sendLabel:"You pay",settles:e?fn:"In about 1 minute",disclosure:e?bn:r?"Secondary market purchases have no fee.":`Secondary market purchases include a ${t} fee, taken from the amount you pay.`,cta:"Confirm purchase",showPaidTo:!e}),ba=({fund:e,isPrimary:t,fillTime:r})=>({title:t?"Your purchase is scheduled":"Your purchase is in progress",subtitle:t?`${e} arrives ${r}. You can close this window.`:`${e} usually arrives in about a minute. You can close this window.`,sentTitle:"USDC sent",sentDescription:o=>`${o} USDC left your wallet.`,settleTitle:t?yn:"Trade confirming",settleDescription:t?`WisdomTree fills your order ${r}.`:`Buying ${e} on the secondary market.`,deliveredTitle:`${e} delivered`,deliveredDescription:o=>`${o??g} ${e} to your wallet.`}),ya=({fund:e,fillDay:t})=>({title:"Purchase complete",subtitle:({received:r})=>`You bought ${r??g} ${e}${kn(t)}. It is now in your wallet.`,sentLabel:"You paid",receivedLabel:"You received",lastRow:"apy"}),ga=({fund:e,isPrimary:t,expenseRatios:r,feeRate:o,isInstantFree:a})=>({send:i=>({title:"What you pay",body:`You pay ${i} USDC. ${t?"There is no transaction fee.":a?"Instant purchases have no fee.":`Instant purchases include a ${o} fee.`} The expense ratio is ${r} and is charged inside the fund, not at purchase.`}),nav:i=>$n(e,i),settles:t?{title:"When your order settles",body:`Orders received by WisdomTree Securities, Inc. before ${F} ET fill and settle the same day. Later orders fill the next business day.`}:{title:"When your trade settles",body:"Instant purchases settle on the secondary market in about a minute."},receive:{title:"Estimated amount",body:t?`This is an estimate. Your ${e} amount is set at ${F} ET, and delivered to your wallet when the order settles.`:"This is an estimate based on the current secondary market price. The final amount is confirmed when the trade settles, usually in about a minute."},apy:Cn}),va=({fund:e,isPrimary:t,fillTime:r})=>({title:t?"Purchase scheduled":"Purchase in progress",subtitle:o=>t?`You placed this order ${o}. ${e} arrives ${r}.`:`You placed this order ${o}. ${e} usually arrives in about a minute.`,banner:o=>t?`${o} ${e} arrives ${r}. Tap to check status.`:`${o} ${e} usually arrives in about a minute. Tap to check status.`}),wa=e=>({icon:tr,sendAsset:e.fund,receiveAsset:hn,collapsibleDisclosures:!0,paidTo:{label:"Paid by WisdomTree",info:{title:"Paid by WisdomTree",body:"WisdomTree, the issuer of the fund, buys back your shares and pays you for them."}},amount:Ca(e),fee:$a(e),confirm:ka(e),submitting:{title:"Submitting your sale",subtitle:"Approve the transaction in your wallet if asked. Keep this window open."},pending:Da(e),success:xa(e),error:Ta(e),info:Sa(e),status:Ia(e)}),Ca=e=>({title:`Sell ${e.fund}`,subtitle:e.isPrimary?`Get USDC back in your wallet. WisdomTree redeems shares at ${F} ET each business day.`:"Get USDC back in your wallet. Instant sales arrive in about a minute.",cta:"Review sale",instantLabel:"Sell instantly",instantDescription:`${Dn(e)} \xB7 Arrives in about a minute`}),$a=({isPrimary:e,expenseRatios:t,feeRate:r,isInstantFree:o})=>e?{label:"Redemption fee",value:"No fee",positive:!0,info:{title:"Redemption fee",body:`There is no fee to sell. The expense ratio is ${t}.`}}:o?{label:"Sell fee",value:"No fee",positive:!0,info:{title:"Sell fee",body:"Instant sales have no fee."}}:{label:`Sell fee (${r})`,value:null,positive:!1,info:{title:"Sell fee",body:`Instant sales include a ${r} fee.`}},ka=({isPrimary:e,feeRate:t,isInstantFree:r})=>({title:"Confirm your sale",subtitle:"Check the details before you sell.",sendLabel:"You sell",settles:e?fn:"In about 1 minute",disclosure:e?bn:r?"Secondary market sales have no fee.":`Secondary market sales include a ${t} fee, taken from the USDC you receive.`,cta:"Confirm sale",showPaidTo:!e}),Da=({fund:e,isPrimary:t,fillTime:r})=>({title:t?"Your sale is scheduled":"Your sale is in progress",subtitle:t?`USDC arrives ${r}. You can close this window.`:"USDC usually arrives in about a minute. You can close this window.",sentTitle:`${e} sent`,sentDescription:o=>`${o} ${e} left your wallet.`,settleTitle:t?yn:"Trade confirming",settleDescription:t?`WisdomTree redeems your ${e} ${r}.`:`Selling ${e} on the secondary market.`,deliveredTitle:"USDC delivered",deliveredDescription:o=>`${o??g} USDC to your wallet.`}),xa=({fund:e,fillDay:t})=>({title:"Sale complete",subtitle:({sent:r})=>`You sold ${r} ${e}${kn(t)}. Your USDC is now in your wallet.`,sentLabel:"You sold",receivedLabel:"You received",lastRow:"remaining-balance"}),Ta=({fund:e})=>({notPlaced:{title:"Your sale did not go through",subtitle:`Your ${e} is still in your wallet. Try again, or contact support if this keeps happening.`},failed:{title:"Your sale did not complete",subtitle:`WisdomTree could not complete it after your ${e} left your wallet. Check your wallet balance, and contact support if the ${e} does not come back.`}}),Sa=({fund:e,isPrimary:t})=>({send:null,nav:r=>$n(e,r),settles:t?{title:"When your sale settles",body:`Sell orders received by WisdomTree Securities, Inc. before ${F} ET are redeemed and settle the same day. Later orders are redeemed the next business day.`}:{title:"When your trade settles",body:"Instant sales settle on the secondary market in about a minute."},receive:{title:"Estimated amount",body:t?`This is an estimate. You receive USDC at ${F} ET. ${e} redemptions settle the same day.`:"This is an estimate based on the current secondary market price. Your USDC arrives when the trade settles, usually in about a minute."},apy:Cn}),Ia=({isPrimary:e,fillTime:t})=>({title:e?"Sale scheduled":"Sale in progress",subtitle:r=>e?`You placed this order ${r}. USDC arrives ${t}.`:`You placed this order ${r}. USDC usually arrives in about a minute.`,banner:r=>e?`${r} USDC arrives ${t}. Tap to check status.`:`${r} USDC usually arrives in about a minute. Tap to check status.`}),xn=e=>e?Ar(e):g,it=(e,t)=>`${e?W(e):g} NAV per share as of ${xn(t)}`,ye=e=>`${he(e)??g} as of ${xn(e?.date??null)}`,st=(e,t)=>at({side:e.type==="tmmf_deposit"?"buy":"sell",orderType:e.order_type,fund:t,order:e}),Tn=(e,t,r=null)=>{let o=e.reduce(((c,m)=>c&&Date.parse(c.created_at)>=Date.parse(m.created_at)?c:m),null);if(!o)return null;let a=st(o,t),{received:i,expectedDelivery:s}=re(o,{navUsd:r}),l=i??s;return{title:a.status.title,description:a.status.banner(l?I(l):g),order:o}},ge=()=>(0,h.jsx)(hr,{size:"9.75rem"}),Sn=({title:e,description:t,tone:r="info",onClick:o})=>{let a=(0,h.jsxs)(h.Fragment,{children:[(0,h.jsx)(_a,{children:e}),(0,h.jsx)(Ua,{children:t})]});return(0,h.jsx)(Na,o?{as:"button",type:"button",$tone:r,onClick:o,children:a}:{$tone:r,children:a})},Be={info:{background:"--privy-color-info-bg",hover:"--privy-color-info-bg-hover",border:"--privy-color-border-focus"},success:{background:"--privy-color-success-bg",hover:"--privy-color-success-bg",border:"--privy-color-border-success"},warning:{background:"--privy-color-warn-bg",hover:"--privy-color-warn-bg",border:"--privy-color-border-warning"},error:{background:"--privy-color-error-bg",hover:"--privy-color-error-bg-hover",border:"--privy-color-border-error"}},Na=d.div`
  && {
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    width: 100%;
    margin: 0;
    padding: 1rem;
    border: 1px solid ${({$tone:e})=>u(Be[e].border)};
    border-radius: 0.25rem;
    background: ${({$tone:e})=>u(Be[e].background)};
    color: ${u("--privy-color-foreground")};
    font: inherit;
    text-align: left;
  }

  &&:is(button) {
    cursor: pointer;
  }

  &&:is(button):hover {
    background: ${({$tone:e})=>u(Be[e].hover)};
  }

  &&:is(button):focus-visible {
    box-shadow: ${u("--privy-shadow-focus-ring")};
  }
`,_a=d.span`
  font-size: 0.875rem;
  font-weight: 600;
  line-height: 1.375rem;
`,Ua=d.span`
  font-size: 0.875rem;
  font-weight: 400;
  line-height: 1.375rem;
`,L=d.dl`
  && {
    display: flex;
    flex-direction: column;
    width: 100%;
    margin: 0;
    border: 1px solid ${u("--privy-color-border-default")};
    border-radius: ${u("--privy-border-radius-md")};
    background: ${u("--privy-color-background")};
    overflow: hidden;
  }
`,T=({label:e,value:t,tone:r="default",onInfo:o,infoLabel:a})=>(0,h.jsxs)(Aa,{children:[(0,h.jsxs)(Fa,{children:[e,o?(0,h.jsx)(Ba,{type:"button","aria-label":a??(typeof e=="string"?`About ${e}`:"More information"),onClick:o,children:(0,h.jsx)(Z,{size:16,strokeWidth:1.5,absoluteStrokeWidth:!0,"aria-hidden":"true"})}):null]}),(0,h.jsx)(Ya,{$tone:r,children:t})]}),Aa=d.div`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  min-height: 3.5rem;
  padding: 0 1rem;

  /* The divider is inset by the row padding, so it is drawn instead of using a border. */
  &::after {
    content: '';
    position: absolute;
    right: 1rem;
    bottom: 0;
    left: 1rem;
    border-bottom: 1px solid ${u("--privy-color-border-default")};
  }

  &:last-child::after {
    display: none;
  }
`,Fa=d.dt`
  && {
    display: flex;
    align-items: center;
    gap: 0.375rem;
    margin: 0;
    font-size: 0.875rem;
    font-weight: 500;
    line-height: 1.375rem;
    color: ${u("--privy-color-foreground-2")};
    text-align: left;
  }
`,Ya=d.dd`
  && {
    margin: 0;
    font-size: 0.875rem;
    font-weight: 600;
    line-height: 1.375rem;
    color: ${({$tone:e})=>u(e==="positive"?"--privy-color-icon-success":"--privy-color-foreground")};
    text-align: right;
  }
`,Ba=d.button`
  && {
    display: flex;
    flex-shrink: 0;
    margin: 0;
    padding: 0;
    border: none;
    border-radius: ${u("--privy-border-radius-full")};
    background: none;
    color: ${u("--privy-color-icon-muted")};
    cursor: pointer;
  }

  &&:hover {
    color: ${u("--privy-color-icon-muted-hover")};
  }

  &&:focus-visible {
    box-shadow: ${u("--privy-shadow-focus-ring")};
  }
`,We="https://www.wisdomtreeconnect.com/digital-funds/money-market/wtgxx",ze={prospectus:{label:"Prospectus (WTGXX)",url:"https://www.wisdomtreeconnect.com/prospectus-regulatory-reports"},fundDetails:{label:"Fund details and performance (WTGXX)",url:We},definitions:{label:"Definitions",url:We},riskInformation:{label:"Risk information",url:We},brokerCheck:{label:"BrokerCheck: WisdomTree Securities, Inc.",url:"https://brokercheck.finra.org/firm/summary/317624"},generalDisclosures:{label:"WisdomTree general disclosures",url:null}},Oe="Yield, NAV and price information is provided by our integration partners, and may be lower or higher than quoted and may also be out of date.",In="Performance data shown represents past performance and is no guarantee of future results. Please see the individual performance disclaimers for each product.",Nn="You could lose money by investing in WTGXX, including possible loss of principal. A money market fund seeks to preserve the value of your investment at $1.00 per share but cannot guarantee it will do so; other funds have a net asset value (NAV) that floats and will rise and fall with market conditions. An investment in a Fund is not a bank account and is not insured or guaranteed by the Federal Deposit Insurance Corporation or any other government agency. A Fund\u2019s adviser is not required to reimburse the Fund for losses, and you should not expect that the adviser will provide financial support to a Fund at any time, including during periods of market stress.",_n="WisdomTree Digital Funds are distributed by WisdomTree Securities, Inc., Member FINRA. WisdomTree is not affiliated with any other named entities.",Wa=["fundDetails","definitions","riskInformation","brokerCheck"],ve=({confirmButtonLabel:e,collapsible:t=!1})=>(0,h.jsxs)(Pa,{children:[(0,h.jsx)(Sr,{title:"Important information",collapsible:t,preview:Oe,footer:(0,h.jsx)(Re,{link:ze.prospectus,$size:"md"}),children:(0,h.jsxs)(Ra,{children:[(0,h.jsx)(_,{children:Oe}),(0,h.jsx)(_,{children:In}),(0,h.jsx)(_,{$weight:600,children:"WisdomTree"}),(0,h.jsx)(_,{children:Nn}),(0,h.jsx)(_,{children:_n})]})}),(0,h.jsx)(Sr,{title:"Additional disclosures",collapsible:t,children:(0,h.jsx)(ja,{children:Wa.map((r=>(0,h.jsx)("li",{children:(0,h.jsx)(Re,{link:ze[r],$size:"sm"})},r)))})}),(0,h.jsx)(_,{$weight:600,$tone:"default",children:"NOT FDIC INSURED | NO BANK GUARANTEE | MAY LOSE VALUE"}),e?(0,h.jsxs)(_,{children:["By tapping the \u201C",e,"\u201D button below, I acknowledge that I have carefully reviewed the terms and agree to each of the agreements listed above in connection with my Fund transactions."]}):null]}),we=({variant:e="card"})=>(0,h.jsxs)(Ga,{$variant:e,children:[(0,h.jsx)(_,{children:Oe}),(0,h.jsx)(_,{children:In}),(0,h.jsx)(_r,{$size:"md",children:"Important information"}),(0,h.jsx)(_r,{$size:"sm",children:"WisdomTree"}),(0,h.jsx)(_,{children:Nn}),(0,h.jsx)(_,{children:_n}),(0,h.jsx)(Re,{link:ze.generalDisclosures,$size:"md"})]}),Sr=({title:e,collapsible:t,preview:r,footer:o,children:a})=>{let[i,s]=(0,me.useState)(!0),l=(0,me.useId)(),c=!t||i,m=()=>s((p=>!p));return(0,h.jsxs)(Ea,{children:[t?(0,h.jsxs)(Oa,{type:"button","aria-expanded":i,"aria-controls":l,onClick:m,children:[(0,h.jsx)(Ir,{children:e}),(0,h.jsx)(i?rr:M,{size:16,strokeWidth:2,absoluteStrokeWidth:!0,"aria-hidden":"true"})]}):(0,h.jsx)(Ir,{children:e}),(0,h.jsx)(za,{id:l,children:c?a:r?(0,h.jsxs)(Ma,{children:[(0,h.jsx)(La,{children:r}),(0,h.jsx)(Va,{type:"button",tabIndex:-1,"aria-hidden":"true",onClick:m,children:"read more"})]}):null}),o]})},Re=({link:e,$size:t})=>e.url?(0,h.jsx)(Nr,{$size:t,href:e.url,target:"_blank",rel:"noopener noreferrer",children:e.label}):(0,h.jsx)(Nr,{as:"span",$size:t,children:e.label}),Pa=d.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  width: 100%;
  text-align: left;
`,Ea=d.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.25rem;
  width: 100%;
`,za=d.div`
  width: 100%;
  min-width: 0;
`,Ir=d.span`
  flex: 1;
  min-width: 0;
  font-size: 0.875rem;
  font-weight: 600;
  line-height: 1.375rem;
  color: ${u("--privy-color-foreground")};
  text-align: left;
`,Oa=d.button`
  && {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    width: 100%;
    margin: 0;
    padding: 0;
    border: none;
    border-radius: ${u("--privy-border-radius-xs")};
    background: none;
    color: ${u("--privy-color-icon-muted")};
    cursor: pointer;
  }

  &&:focus-visible {
    box-shadow: ${u("--privy-shadow-focus-ring")};
  }
`,Ra=d.div`
  display: flex;
  flex-direction: column;
  gap: 1.125rem;
`,_=d.p`
  && {
    margin: 0;
    font-size: 0.75rem;
    font-weight: ${({$weight:e=400})=>e};
    line-height: 1.125rem;
    color: ${({$tone:e="muted"})=>u(e==="default"?"--privy-color-foreground":"--privy-color-foreground-2")};
    text-align: left;
  }
`,Ma=d.div`
  display: flex;
  align-items: center;
  gap: 0.125rem;
  width: 100%;
`,La=d.span`
  flex: 1;
  min-width: 0;
  overflow: hidden;
  font-size: 0.75rem;
  line-height: 1.125rem;
  color: ${u("--privy-color-foreground-2")};
  white-space: nowrap;
  text-overflow: ellipsis;
`,Va=d.button`
  && {
    flex-shrink: 0;
    margin: 0;
    padding: 0;
    border: none;
    background: none;
    font-size: 0.75rem;
    font-weight: 600;
    line-height: 1.125rem;
    color: ${u("--privy-color-foreground-interactive")};
    cursor: pointer;
  }
`,ja=d.ul`
  && {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
`,Nr=d.a`
  && {
    font-size: ${({$size:e})=>e==="md"?"0.875rem":"0.75rem"};
    font-weight: ${({$size:e})=>e==="md"?500:400};
    line-height: ${({$size:e})=>e==="md"?"1.375rem":"1.125rem"};
    color: ${u("--privy-color-foreground-interactive")};
    text-align: left;
    text-decoration: none;
  }

  &&[href]:hover {
    text-decoration: underline;
  }
`,Ga=d.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.5rem;
  box-sizing: border-box;
  width: 100%;
  padding: ${({$variant:e})=>e==="card"?"1rem":"0"};
  border-radius: ${u("--privy-border-radius-md")};
  background: ${({$variant:e})=>e==="card"?u("--privy-color-background-hover"):"none"};
  text-align: left;
`,_r=d.p`
  && {
    margin: 0;
    font-size: ${({$size:e})=>e==="md"?"0.8125rem":"0.75rem"};
    font-weight: 600;
    line-height: 1.25rem;
    color: ${u("--privy-color-foreground")};
  }
`;var $=({id:e,className:t,children:r,title:o,subtitle:a,icon:i,iconVariant:s,primaryCta:l,secondaryCta:c,...m})=>{let p=!(!l&&!c);return(0,n.jsx)(Ka,{children:(0,n.jsxs)(qa,{id:e,className:t,$hasActions:p,children:[(0,n.jsx)(Xa,{children:(0,n.jsx)(G.Header,{...m})}),(0,n.jsx)(G.Title,{title:o,subtitle:a,icon:i,iconVariant:s}),r?(0,n.jsx)(G.Body,{children:r}):null,p?(0,n.jsx)(Za,{children:(0,n.jsxs)(G.Actions,{children:[l?(0,n.jsx)(Un,{cta:l,variant:"primary"}):null,c?(0,n.jsx)(Un,{cta:c,variant:"secondary"}):null]})}):null]})})},Un=({cta:{label:e,...t},variant:r})=>(0,n.jsx)(mr,{...t,variant:t.variant??r,style:{width:"100%",...t.style},children:e}),Ka=d(fr)`
  overflow: clip;
`,qa=d(br)`
  padding-bottom: ${({$hasActions:e})=>e?"0":"var(--screen-space)"};

  > ${yr} {
    gap: 1.5rem;
    /* The title sits right under the chrome, as in the shared header. */
    margin-top: calc(-1 * var(--screen-space-lg));
  }
`,Xa=d.div`
  position: sticky;
  top: 0;
  z-index: 1;
  background: ${u("--privy-color-background")};
`,Za=d(G.Footer)`
  && {
    position: sticky;
    bottom: 0;
    z-index: 1;
    margin-top: 0;
    padding: 0.5rem 0 var(--screen-space);
    background: ${u("--privy-color-background")};
  }
`,le=d.p`
  && {
    margin: 0;
    font-size: 0.75rem;
    font-weight: 400;
    line-height: 1.125rem;
    color: ${u("--privy-color-foreground-2")};
    text-align: ${({$align:e="left"})=>e};
  }
`,Y=d.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  width: 100%;
`,An=W("0"),Ha=({balance:e,fund:t,sevenDayYield:r,onBuy:o,onSell:a,onShowDividends:i,onCheckStatus:s,onRetry:l,onClose:c})=>{let m={primaryCta:{label:"Buy",onClick:o},secondaryCta:{label:"Sell",onClick:a}};switch(e.status){case"loading":return(0,n.jsx)($,{showClose:!0,onClose:c,...m,children:(0,n.jsxs)(Y,{"aria-busy":"true","aria-label":"Loading your balance",children:[(0,n.jsxs)(ti,{children:[(0,n.jsx)(K,{style:{width:"6rem",height:"1rem",borderRadius:lt}}),(0,n.jsx)(K,{style:{width:"11.5rem",height:"2.5rem",borderRadius:Ja}}),(0,n.jsx)(K,{style:{width:"9.5rem",height:"1rem",borderRadius:lt}}),(0,n.jsx)(ri,{children:(0,n.jsx)(K,{style:{width:"5.5rem",height:"1.5rem",borderRadius:ei}})})]}),(0,n.jsx)(K,{style:{width:"100%",height:"10.5rem",borderRadius:Qa}}),(0,n.jsx)(K,{style:{width:"8.75rem",height:"1rem",borderRadius:lt,alignSelf:"center"}})]})});case"error":return(0,n.jsx)($,{showClose:!0,onClose:c,icon:H,iconVariant:"error",title:"Your balance did not load",subtitle:"Check your connection and try again. Your funds are safe in your wallet.",primaryCta:{label:"Try again",onClick:l}});case"ready":{let p=e.value,b=p?Tn(p.pending_orders,t,p.nav_usd):null;if(!p||Number(p.shares)===0){let D=p?g:An;return(0,n.jsx)($,{showClose:!0,onClose:c,primaryCta:{label:`Buy ${t}`,onClick:o},children:(0,n.jsxs)(Y,{children:[(0,n.jsx)(Fn,{fund:t,valueUsd:"0",subline:`${I("0")} ${t}`}),b?(0,n.jsx)(Wn,{status:b,onCheckStatus:s}):null,(0,n.jsx)(Bn,{paidToDate:D,toBePaid:p?Yn(p):An,sevenDayYield:ye(r)}),(0,n.jsx)(we,{}),b?null:(0,n.jsxs)(le,{$align:"center",children:["Buy ",t," with USDC to start earning dividends."]})]})})}return(0,n.jsx)($,{showClose:!0,onClose:c,...m,children:(0,n.jsxs)(Y,{children:[(0,n.jsx)(Fn,{fund:t,valueUsd:p.share_value_usd,subline:`${I(p.shares)} ${t} at ${it(p.nav_usd,p.nav_date)}`}),b?(0,n.jsx)(Wn,{status:b,onCheckStatus:s}):null,(0,n.jsx)(Bn,{paidToDate:g,toBePaid:Yn(p),sevenDayYield:ye(r)}),(0,n.jsx)(we,{}),b?null:(0,n.jsx)(ii,{type:"button",onClick:i,children:"View dividend history"})]})})}default:return null}},Fn=({fund:e,valueUsd:t,subline:r})=>{let[o,a]=Ur(t?W(t):g);return(0,n.jsxs)(ni,{children:[(0,n.jsxs)(Pn,{children:[e," balance"]}),(0,n.jsxs)(oi,{children:[o,a?(0,n.jsx)(ai,{children:a}):null]}),(0,n.jsx)(Pn,{children:r})]})},Yn=e=>e.pending_dividends_usd?W(e.pending_dividends_usd):g,Bn=({paidToDate:e,toBePaid:t,sevenDayYield:r})=>(0,n.jsxs)(L,{children:[(0,n.jsx)(T,{label:"Dividends paid to date",value:e}),(0,n.jsx)(T,{label:"Dividends to be paid",value:t}),(0,n.jsx)(T,{label:"Next payout date",value:g}),(0,n.jsx)(T,{label:"7-Day Yield",value:r,tone:"positive"})]}),Wn=({status:e,onCheckStatus:t})=>{let{order:r}=e;return(0,n.jsx)(Sn,{title:e.title,description:e.description,onClick:()=>t(r)})},lt=u("--privy-border-radius-xs"),Ja=u("--privy-border-radius-sm"),Qa=u("--privy-border-radius-mdlg"),ei=u("--privy-border-radius-full"),K=d(kr)`
  flex-shrink: 0;
`,ti=d.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding-top: 0.5rem;
`,ri=d.div`
  display: flex;
  padding-top: 0.5rem;
`,ni=d.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  padding-top: 0.5rem;
`,Pn=d.span`
  font-size: 0.875rem;
  font-weight: 400;
  line-height: 1.375rem;
  color: ${u("--privy-color-foreground-2")};
`,oi=d.span`
  font-size: 2.25rem;
  font-weight: 600;
  line-height: 3rem;
  color: ${u("--privy-color-foreground")};
`,ai=d.span`
  color: ${u("--privy-color-foreground-2")};
`,ii=d.button`
  && {
    align-self: center;
    padding: 0;
    border: none;
    background: none;
    font-size: 0.875rem;
    font-weight: 500;
    line-height: 1.375rem;
    color: ${u("--privy-color-foreground-interactive")};
    cursor: pointer;
  }
`,si=({position:e,fund:t,sevenDayYield:r,payouts:o,onDone:a,onBack:i,onClose:s})=>{let l=e?.nav_date??null,c=ye(r);return(0,n.jsx)($,{showBack:!0,onBack:i,showClose:!0,onClose:s,title:"Dividends",subtitle:`${t} pays dividends monthly. Amounts are in USD at ${it(e?.nav_usd??null,l)}.`,primaryCta:{label:"Done",onClick:a},children:(0,n.jsxs)(Y,{children:[(0,n.jsx)(li,{payouts:o}),(0,n.jsxs)(L,{children:[(0,n.jsx)(T,{label:"Dividends to be paid",value:e?.pending_dividends_usd?W(e.pending_dividends_usd):g}),(0,n.jsx)(T,{label:"Next payout date",value:g}),(0,n.jsx)(T,{label:"7-Day Yield",value:c,tone:"positive"})]}),(0,n.jsxs)(le,{$align:"center",children:["Past performance is no guarantee of future results. 7-Day Yield ",c,"."]}),(0,n.jsx)(we,{})]})})},li=({payouts:e})=>{let[t,r]=(0,v.useState)(!0),o=(0,v.useId)();if(e.length===0)return(0,n.jsx)(En,{children:(0,n.jsxs)(zn,{as:"div",children:[(0,n.jsx)(On,{children:"Paid to date"}),(0,n.jsxs)(Rn,{children:[g,(0,n.jsx)(Mn,{children:(0,n.jsx)(M,{size:24,strokeWidth:2,absoluteStrokeWidth:!0,"aria-hidden":"true"})})]})]})});let a=e.reduce(((i,s)=>i+Number(s.amountUsd)),0);return(0,n.jsxs)(En,{children:[(0,n.jsxs)(zn,{type:"button","aria-expanded":t,"aria-controls":o,onClick:()=>r((i=>!i)),children:[(0,n.jsx)(On,{children:"Paid to date"}),(0,n.jsxs)(Rn,{children:[W(String(a)),(0,n.jsx)(Mn,{children:(0,n.jsx)(M,{size:24,strokeWidth:2,absoluteStrokeWidth:!0,"aria-hidden":"true"})})]})]}),t?(0,n.jsx)(di,{id:o,children:e.map((i=>(0,n.jsxs)(ui,{children:[(0,n.jsx)("dt",{children:Me(i.paidOn)}),(0,n.jsx)("dd",{children:W(i.amountUsd)})]},i.paidOn.toISOString())))}):null]})},En=d.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  border-bottom: 1px solid ${u("--privy-color-border-default")};
`,zn=d.button`
  && {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    box-sizing: border-box;
    width: 100%;
    height: 3rem;
    margin: 0;
    padding: 0.9688rem 0 0;
    border: none;
    border-radius: 0;
    background: none;
    font: inherit;
    text-align: left;
  }

  &&:is(button) {
    cursor: pointer;
  }

  &&:is(button):focus-visible {
    box-shadow: ${u("--privy-shadow-focus-ring")};
  }
`,On=d.span`
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1.375rem;
  color: ${u("--privy-color-foreground-2")};
`,Rn=d.span`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
  line-height: 1.375rem;
  color: ${u("--privy-color-foreground")};
`,Mn=d.span`
  position: relative;
  flex-shrink: 0;
  width: 1rem;
  height: 1.5rem;
  color: ${u("--privy-color-icon-default")};

  > svg {
    position: absolute;
    top: -1px;
    left: -0.25rem;
  }
`,di=d.dl`
  && {
    display: flex;
    flex-direction: column;
    margin: 0;
    padding: 0 0 0.5rem;
  }
`,ui=d.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.5rem 0;
  font-size: 0.75rem;
  line-height: 1.125rem;

  > dt,
  > dd {
    margin: 0;
    color: ${u("--privy-color-foreground-2")};
  }

  > dt {
    font-weight: 400;
  }

  > dd {
    font-weight: 600;
  }
`,ci=({title:e,body:t,onClose:r})=>(0,n.jsx)($,{showClose:!0,onClose:r,title:e,subtitle:t,primaryCta:{label:"Close",onClick:r}}),qn=(0,v.createContext)(null),ut=()=>{let[e,t]=(0,v.useState)(null),r=(0,v.useCallback)((i=>t(i)),[]),o=(0,v.useContext)(qn),a=e!==null;return(0,v.useEffect)((()=>{if(o&&a)return o((()=>t(null))),()=>o(null)}),[o,a]),{infoSheet:e?(0,n.jsx)(ci,{title:e.title,body:e.body,onClose:()=>t(null)}):null,showInfo:r}},Xn=({onClose:e})=>(0,n.jsx)($,{showClose:!0,onClose:e,icon:(0,n.jsx)(pi,{children:(0,n.jsx)(ge,{})}),iconVariant:"logo"}),pi=d.div`
  padding-bottom: 3.5rem;
`,mi=({onContactSupport:e,onClose:t})=>(0,n.jsx)($,{showClose:!0,onClose:t,icon:Z,iconVariant:"warning",title:"WisdomTree needs more information",subtitle:e?"Contact support to finish your review. Your other details are saved.":"You cannot add this information here. Your other details are saved.",primaryCta:e?{label:"Contact support",onClick:e}:{label:"Close",onClick:t},secondaryCta:e?{label:"Close",onClick:t}:void 0}),hi=({apy:e,onBuy:t,onClose:r})=>(0,n.jsx)($,{showClose:!0,onClose:r,icon:_e,iconVariant:"success",title:"You are approved",subtitle:"Your WisdomTree account is ready. You can now buy WTGXX with USDC.",primaryCta:t?{label:"Buy WTGXX",onClick:t}:{label:"Done",onClick:r},secondaryCta:t?{label:"Not now",onClick:r}:void 0,children:(0,n.jsxs)(L,{children:[(0,n.jsx)(T,{label:"Fund",value:"WTGXX"}),(0,n.jsx)(T,{label:"Current APY",value:e??g,tone:"positive"})]})}),fi=({failed:e,error:t,onRetry:r,onEditDetails:o,onContactSupport:a,onClose:i})=>{let s=e==="submit"?Zr(t):null,l=!!a,c={label:"Try again",onClick:r},m=o?{label:"Edit details",onClick:o}:null;return(0,n.jsx)($,{showClose:!0,onClose:i,icon:H,iconVariant:"error",title:e==="submit"?"We could not submit your details":"We could not reach WisdomTree",subtitle:s?Zn(Hr(s),l):bi(e,l),primaryCta:s&&m?m:c,secondaryCta:s&&m?c:m??{label:"Close",onClick:i},children:a?(0,n.jsx)(Y,{children:(0,n.jsx)(yi,{type:"button",onClick:a,children:"Contact support"})}):null})},Zn=(e,t)=>t?`${e} Contact support if this keeps happening.`:e,bi=(e,t)=>{switch(e){case"submit":return Zn("Check your details and try again.",t);case"status":return t?"Try again, or contact support if this keeps happening.":"Try again in a few minutes.";default:return""}},yi=d.button`
  && {
    align-self: center;
    padding: 0;
    border: none;
    background: none;
    font-size: 0.875rem;
    font-weight: 500;
    line-height: 1.375rem;
    color: ${u("--privy-color-foreground-interactive")};
    cursor: pointer;
  }
`,ct=({items:e})=>(0,n.jsx)(gi,{children:e.map((t=>(0,n.jsxs)(vi,{"data-status":t.status,"aria-current":t.status==="in-progress"?"step":void 0,children:[(0,n.jsx)(wi,{"aria-hidden":"true",children:(0,n.jsx)(Ci,{$status:t.status,children:t.status==="in-progress"?(0,n.jsx)($i,{size:12,strokeWidth:3}):(0,n.jsx)(Ne,{size:12,strokeWidth:3})})}),(0,n.jsxs)(ki,{children:[(0,n.jsx)(Di,{children:t.title}),t.description?(0,n.jsx)(xi,{children:t.description}):null]})]},t.title)))}),gi=d.ul`
  && {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    width: 100%;
    margin: 0;
    padding: 0.25rem 0 0.5rem;
    list-style: none;
    text-align: left;
  }
`,vi=d.li`
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
`,wi=d.span`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 2rem;
  height: 2rem;
`,Ci=d.span`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 1.5rem;
  height: 1.5rem;
  border-radius: ${u("--privy-border-radius-full")};
  background: ${({$status:e})=>u(e==="complete"?"--privy-color-success-bg":"--privy-color-background-2")};
  color: ${({$status:e})=>u(e==="complete"?"--privy-color-icon-success":"--privy-color-icon-muted")};
`,$i=d(sr)`
  animation: tmmf-step-spin 1s linear infinite;

  @keyframes tmmf-step-spin {
    to {
      transform: rotate(360deg);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`,ki=d.span`
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  min-width: 0;
`,Di=d.span`
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1.375rem;
  color: ${u("--privy-color-foreground")};
`,xi=d.span`
  font-size: 0.75rem;
  font-weight: 400;
  line-height: 1.125rem;
  color: ${u("--privy-color-foreground-2")};
`,Ti=({appName:e,progress:t,onDone:r})=>(0,n.jsx)($,{showClose:!0,onClose:r,icon:or,title:"WisdomTree is reviewing your details",subtitle:`Most reviews finish within 1 business day. ${e} will notify you when it is done.`,secondaryCta:{label:"Close",onClick:r},children:(0,n.jsx)(ct,{items:[{title:"Details submitted",description:t.documentsSubmittedAt?Me(t.documentsSubmittedAt):g,status:"complete"},{title:"WisdomTree review",description:"Usually within 1 business day.",status:"in-progress"},{title:"Account ready",description:"Buy WTGXX once you are approved.",status:"incomplete"}]})}),Si=({apy:e,sevenDayApy:t,onContinue:r,onClose:o})=>{let a=e??g;return(0,n.jsx)($,{showClose:!0,onClose:o,icon:dr,title:"Earn on your available cash",subtitle:(0,n.jsxs)(n.Fragment,{children:[`Put your USDC in WTGXX, a WisdomTree fund that holds US government securities to earn ${a} APY.`,(0,n.jsxs)(Ii,{as:"span",$align:"center",children:["Fund shares are not bank deposits, are not FDIC insured, and can lose value."," ",a," current APY | ",t??g," prior 7-day APY."]})]}),primaryCta:{label:"Get started",onClick:r}})},Ii=d(le)`
  && {
    display: block;
    margin-top: 0.75rem;
  }
`,Ni=({reasons:e=[],onContactSupport:t,onClose:r})=>(0,n.jsx)($,{showClose:!0,onClose:r,icon:H,iconVariant:"error",title:"WisdomTree could not approve your account",subtitle:t?"This can happen when your details do not match your documents. Contact support to learn more or ask for another review.":"This can happen when your details do not match your documents.",primaryCta:t?{label:"Contact support",onClick:t}:{label:"Close",onClick:r},secondaryCta:t?{label:"Close",onClick:r}:void 0,children:e.length>0?(0,n.jsx)(_i,{"aria-label":"Reasons",children:e.map((o=>(0,n.jsx)("li",{children:o},o)))}):null}),_i=d.ul`
  margin: 0;
  padding-left: 1.25rem;
  color: ${u("--privy-color-foreground-2")};
  font-size: 0.875rem;
  line-height: 1.375rem;
  text-align: left;
`,Ln=["requirements","about-you","contact","address","identification","sourceOfFunds"],pt=e=>({current:Ln.indexOf(e)+1,total:Ln.length+1}),Ui=[{title:"Name, birth date, and contact details",description:"Your legal name as it appears on your ID, plus your email and phone."},{title:"US residential address",description:"PO boxes are not accepted."},{title:"Social Security number",description:"Used for tax reporting on your dividends."}],Vn=({onContinue:e,onBack:t,onClose:r})=>(0,n.jsx)($,{showBack:!0,onBack:t,showClose:!0,onClose:r,step:pt("requirements"),icon:ar,title:"What you will need",subtitle:"As a US resident, have these ready. You will enter them in the next few steps.",primaryCta:{label:"Continue",onClick:e},children:(0,n.jsxs)(Y,{children:[(0,n.jsx)(ct,{items:Ui.map((o=>({...o,status:"incomplete"})))}),(0,n.jsx)(le,{$align:"center",children:"Your details are encrypted and shared only with WisdomTree and Stripe."})]})}),jn=({reason:e,onClose:t})=>e==="loading"?(0,n.jsx)(Xn,{onClose:t}):(0,n.jsx)($,{showClose:!1,icon:(0,n.jsx)(ge,{}),iconVariant:"logo",title:"Submitting your details",subtitle:"WisdomTree reviews them next. Keep this window open."}),se=({id:e,label:t,optional:r,hint:o,error:a,children:i})=>{let s=`${e}-hint`,l=`${e}-error`,c=[o?s:null,a?l:null].filter(Boolean).join(" ");return(0,n.jsxs)(Ai,{children:[(0,n.jsxs)(Fi,{htmlFor:e,children:[t,r?(0,n.jsx)(Yi,{children:"(optional)"}):null]}),o?(0,n.jsx)(Bi,{id:s,children:o}):null,i(c||void 0),a?(0,n.jsx)(Hn,{id:l,role:"alert",children:a}):null]})},Gn=({id:e,value:t,options:r,onChange:o,placeholder:a,hasError:i,describedBy:s})=>(0,n.jsxs)(Wi,{$hasError:i,children:[(0,n.jsxs)(Pi,{id:e,value:t,onChange:l=>o(l.target.value),"aria-invalid":i,"aria-describedby":s,children:[a?(0,n.jsx)("option",{value:"",disabled:!0,children:a}):null,r.map((l=>(0,n.jsx)("option",{value:l.value,children:l.label},l.value)))]}),(0,n.jsx)(M,{size:20,strokeWidth:2,"aria-hidden":"true"})]}),Ai=d.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  width: 100%;
  text-align: left;
`,Fi=d.label`
  && {
    font-size: 0.875rem;
    font-weight: 500;
    line-height: 1.375rem;
    color: ${u("--privy-color-foreground")};
  }
`,Yi=d.span`
  margin-left: 0.125rem;
  font-size: 0.75rem;
  font-weight: 400;
  line-height: 1.125rem;
  color: ${u("--privy-color-foreground-2")};
`,Bi=d.span`
  font-size: 0.875rem;
  font-weight: 400;
  line-height: 1.375rem;
  color: ${u("--privy-color-foreground-2")};
`,$e=d.div`
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  box-sizing: border-box;
  height: 2.5rem;
  /* The Figma label block has 2px of bottom padding on top of the 4px field gap. */
  margin-top: 0.125rem;
  padding: 0 0.75rem;
  border: 1px solid
    ${({$hasError:e})=>u(e?"--privy-color-border-error":"--privy-color-border-default")};
  /* Figma draws tMMF inputs with a 4px radius. No theme token has this value. */
  border-radius: 4px;
  background: ${u("--privy-color-background")};

  &:focus-within {
    border-color: ${({$hasError:e})=>u(e?"--privy-color-border-error":"--privy-color-border-focus")};
  }

  > svg {
    flex-shrink: 0;
    color: ${u("--privy-color-icon-muted")};
    pointer-events: none;
  }
`,Wi=d($e)`
  border-radius: ${u("--privy-border-radius-sm")};
  box-shadow: 0 1px 3px ${u("--privy-color-shadow-elevation")};
`,mt=d.input`
  && {
    flex: 1;
    min-width: 0;
    padding: 0;
    border: none;
    outline: none;
    box-shadow: none;
    background: transparent;
    font-size: 1rem;
    font-weight: 400;
    line-height: 1.5rem;
    color: ${u("--privy-color-foreground")};
  }

  &&::placeholder {
    color: ${u("--privy-color-foreground-3")};
  }

  /* The box shows focus with its border, so the input drops the global focus ring. */
  &&:focus,
  &&:focus-visible {
    outline: none;
    box-shadow: none;
  }
`,Pi=d.select`
  && {
    flex: 1;
    min-width: 0;
    height: 100%;
    padding: 0;
    border: none;
    outline: none;
    box-shadow: none;
    background: transparent;
    font-size: 0.875rem;
    line-height: 1.375rem;
    color: ${u("--privy-color-foreground")};
    appearance: none;
    cursor: pointer;
  }

  &&:focus,
  &&:focus-visible {
    outline: none;
    box-shadow: none;
  }
`,Hn=d.span`
  font-size: 0.875rem;
  font-weight: 400;
  line-height: 1.375rem;
  color: ${u("--privy-color-error")};
`,Ei=[{code:"AL",name:"Alabama"},{code:"AK",name:"Alaska"},{code:"AS",name:"American Samoa"},{code:"AZ",name:"Arizona"},{code:"AR",name:"Arkansas"},{code:"CA",name:"California"},{code:"CO",name:"Colorado"},{code:"CT",name:"Connecticut"},{code:"DE",name:"Delaware"},{code:"DC",name:"District of Columbia"},{code:"FL",name:"Florida"},{code:"GA",name:"Georgia"},{code:"GU",name:"Guam"},{code:"HI",name:"Hawaii"},{code:"ID",name:"Idaho"},{code:"IL",name:"Illinois"},{code:"IN",name:"Indiana"},{code:"IA",name:"Iowa"},{code:"KS",name:"Kansas"},{code:"KY",name:"Kentucky"},{code:"LA",name:"Louisiana"},{code:"ME",name:"Maine"},{code:"MD",name:"Maryland"},{code:"MA",name:"Massachusetts"},{code:"MI",name:"Michigan"},{code:"MN",name:"Minnesota"},{code:"MS",name:"Mississippi"},{code:"MO",name:"Missouri"},{code:"MT",name:"Montana"},{code:"NE",name:"Nebraska"},{code:"NV",name:"Nevada"},{code:"NH",name:"New Hampshire"},{code:"NJ",name:"New Jersey"},{code:"NM",name:"New Mexico"},{code:"NY",name:"New York"},{code:"NC",name:"North Carolina"},{code:"ND",name:"North Dakota"},{code:"MP",name:"Northern Mariana Islands"},{code:"OH",name:"Ohio"},{code:"OK",name:"Oklahoma"},{code:"OR",name:"Oregon"},{code:"PA",name:"Pennsylvania"},{code:"PR",name:"Puerto Rico"},{code:"RI",name:"Rhode Island"},{code:"SC",name:"South Carolina"},{code:"SD",name:"South Dakota"},{code:"TN",name:"Tennessee"},{code:"TX",name:"Texas"},{code:"UM",name:"United States Minor Outlying Islands"},{code:"UT",name:"Utah"},{code:"VT",name:"Vermont"},{code:"VI",name:"Virgin Islands, U.S."},{code:"VA",name:"Virginia"},{code:"WA",name:"Washington"},{code:"WV",name:"West Virginia"},{code:"WI",name:"Wisconsin"},{code:"WY",name:"Wyoming"}],zi=({page:e,draft:t,errors:r,onChange:o,onContinue:a,onBack:i,onClose:s})=>{let l=Li[e],c=f=>r[f],m=(0,v.useRef)(!1);(0,v.useEffect)((()=>{if(!m.current)return;m.current=!1;let f=Q(e).find((x=>r[x]));f&&document.getElementById(P(f))?.focus()}),[r,e]);let p=()=>{m.current=!0,a()},b=(f,x,S={})=>(0,n.jsx)(Oi,{field:f,label:x,value:String(t[f]),error:c(f),onChange:B=>o({[f]:B}),...S},f),D=(f,x,S)=>(0,n.jsx)(se,{id:P(f),label:x,hint:S.hint,error:c(f),children:B=>(0,n.jsx)(Gn,{id:P(f),value:String(t[f]),options:S.options,onChange:E=>o({[f]:E}),placeholder:S.placeholder??"Select",hasError:!!c(f),describedBy:B})},f),N=(()=>{switch(e){case"about-you":return[b("firstName","First name",{autoComplete:"given-name"}),b("lastName","Last name",{autoComplete:"family-name"}),b("dateOfBirth","Date of birth",{hint:"MM/DD/YYYY. You must be 18 or older.",placeholder:"MM/DD/YYYY",inputMode:"numeric",format:en})];case"contact":return[b("email","Email",{type:"email",autoComplete:"email",inputMode:"email"}),(0,n.jsx)(Ri,{country:t.phoneCountry,number:t.phoneNumber,error:c("phoneNumber"),onChange:o},"phoneNumber")];case"address":return[(0,n.jsx)(se,{id:P("country"),label:"Country",children:()=>(0,n.jsx)(Gn,{id:P("country"),value:"US",options:[{value:"US",label:"United States"}],onChange:()=>{},hasError:!1})},"country"),b("streetLine1","Street address",{autoComplete:"address-line1"}),b("streetLine2","Street address line 2",{optional:!0,autoComplete:"address-line2"}),b("city","City",{autoComplete:"address-level2"}),D("subdivision","State or territory",{options:Ei.map((f=>({value:f.code,label:f.name})))}),b("postalCode","Postal code",{autoComplete:"postal-code"})];case"identification":return[b("idNumber","Social Security number",{hint:"Encrypted and shared only with WisdomTree.",inputMode:"numeric",secret:!0,format:f=>f.replace(/\D/g,"").slice(0,9),display:ji})];default:return[]}})();return(0,n.jsx)($,{showBack:!0,onBack:i,showClose:!0,onClose:s,step:pt(e),icon:l.icon,title:l.title,subtitle:l.subtitle,primaryCta:{label:"Continue",onClick:p},children:(0,n.jsxs)(Gi,{noValidate:!0,onSubmit:f=>{f.preventDefault(),p()},children:[N,(0,n.jsx)(Ki,{type:"submit",tabIndex:-1,"aria-hidden":"true"})]})})},Oi=({field:e,label:t,value:r,error:o,onChange:a,hint:i,optional:s,placeholder:l,type:c="text",inputMode:m="text",autoComplete:p="off",secret:b,format:D,display:N})=>{let[f,x]=(0,v.useState)(!1),S=N?N(r):r;return(0,n.jsx)(se,{id:P(e),label:t,optional:s,hint:i,error:o,children:B=>(0,n.jsx)($e,{$hasError:!!o,children:(0,n.jsx)(mt,{id:P(e),type:c,inputMode:m,autoComplete:b?"off":p,placeholder:l,value:b&&!f?Vi(S):S,onChange:E=>a(D?D(E.target.value):E.target.value),onFocus:()=>x(!0),onBlur:()=>x(!1),"aria-invalid":!!o,"aria-describedby":B})})})},Ri=({country:e,number:t,error:r,onChange:o})=>(0,n.jsx)(se,{id:P("phoneNumber"),label:"Phone number",error:r,children:a=>(0,n.jsxs)($e,{$hasError:!!r,children:[(0,n.jsxs)(qi,{children:[(0,n.jsx)(Xi,{"aria-hidden":"true",children:e}),(0,n.jsx)(M,{size:20,strokeWidth:2,"aria-hidden":"true"}),(0,n.jsx)(wr,{"aria-label":"Phone country code",value:e,onChange:i=>{let s=wt.find((({code:l})=>l===i.target.value));s&&o({phoneCountry:s.code})}})]}),(0,n.jsxs)(Zi,{children:[(0,n.jsx)(Hi,{"aria-hidden":"true",children:`+${bt(e)} `}),(0,n.jsx)(mt,{id:P("phoneNumber"),type:"tel",inputMode:"tel",autoComplete:"tel-national",value:t,onChange:i=>o({phoneNumber:Mi({value:i.target.value,number:t,country:e})}),"aria-invalid":!!r,"aria-describedby":a})]})]})}),Mi=({value:e,number:t,country:r})=>e.replace(/\D/g,"")===t.replace(/\D/g,"")?e:ce(r).input(e),Li={"about-you":{icon:cr,title:"Tell us about yourself",subtitle:"Enter your name exactly as it appears on your government ID."},contact:{icon:lr,title:"How can WisdomTree reach you?",subtitle:"WisdomTree requires these to open your account and may use them to contact you about it."},address:{icon:ir,title:"What is your home address?",subtitle:"Use the address where you live. PO boxes are not accepted."},identification:{icon:ur,title:"What is your Social Security number?",subtitle:"WisdomTree uses this to verify your identity and report your dividends to the IRS."}},P=e=>`tmmf-kyc-${e}`,Vi=e=>e.replace(/\w(?=(?:\W*\w){4})/g,"\u2022"),ji=e=>[e.slice(0,3),e.slice(3,5),e.slice(5,9)].filter(Boolean).join("-"),Gi=d.form`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  width: 100%;
`,Ki=d.button`
  display: none;
`,qi=d.div`
  position: relative;
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 0.25rem;

  > svg {
    flex-shrink: 0;
    color: ${u("--privy-color-icon-muted")};
    pointer-events: none;
  }

  && > select {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    appearance: none;
    cursor: pointer;
  }
`,Xi=d.span`
  font-size: 1rem;
  line-height: 1.5rem;
  color: ${u("--privy-color-foreground")};
`,Zi=d.div`
  display: flex;
  flex: 1;
  align-items: center;
  min-width: 0;
`,Hi=d.span`
  flex-shrink: 0;
  /* Keeps the trailing space, which separates the calling code from the number. */
  white-space: pre;
  font-size: 1rem;
  line-height: 1.5rem;
  color: ${u("--privy-color-foreground")};
`,Ji=({name:e,value:t,checked:r,onSelect:o,title:a})=>(0,n.jsxs)(rs,{$state:r?"checked":"unchecked",children:[(0,n.jsx)(ns,{type:"radio",name:e,value:t,checked:r,onChange:o}),(0,n.jsx)(os,{children:a})]}),Qi=d.div.attrs({role:"radiogroup"})`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  width: 100%;
`,es={checked:Te`
    border-color: ${u("--privy-color-border-interactive")};
    background-color: ${u("--privy-color-info-bg")};
    color: ${u("--privy-color-foreground-interactive")};
  `,unchecked:Te`
    border-color: ${u("--privy-color-border-default")};
    background-color: ${u("--privy-color-background")};
    color: ${u("--privy-color-foreground")};
  `},ts={checked:u("--privy-color-info-bg-hover"),unchecked:u("--privy-color-background-hover")},rs=d.label`
  && {
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    width: 100%;
    min-height: 3.5rem;
    padding: 0 1rem;
    border: 1px solid;
    border-radius: ${u("--privy-border-radius-xs")};
    cursor: pointer;
    transition:
      background-color 200ms ease,
      border-color 200ms ease;
    ${({$state:e})=>es[e]}
  }

  &:hover {
    background-color: ${({$state:e})=>ts[e]};
  }

  &:has(input:focus-visible) {
    box-shadow: ${u("--privy-shadow-focus-ring")};
  }
`,ns=d.input`
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
`,os=d.span`
  font-size: 1rem;
  font-weight: 500;
  line-height: 1.5rem;
  text-align: center;
`,Kn="Where does your money come from?",as=({sourceOfFunds:e,error:t,onSelect:r,onContinue:o,onBack:a,onClose:i})=>(0,n.jsx)($,{showBack:!0,onBack:a,showClose:!0,onClose:i,step:pt("sourceOfFunds"),icon:pr,title:Kn,subtitle:"Choose the main source. WisdomTree uses this to meet anti-money laundering rules.",primaryCta:{label:"Continue",onClick:o},children:(0,n.jsxs)(Y,{children:[(0,n.jsx)(Qi,{"aria-label":Kn,children:Jr.map((s=>(0,n.jsx)(Ji,{name:"tmmf-source-of-funds",value:s.value,checked:e===s.value,onSelect:()=>r(s.value),title:s.label},s.value)))}),t?(0,n.jsx)(Hn,{role:"alert",children:t}):null]})}),is=({id:e,label:t,hint:r,value:o,onChange:a,suffix:i,decimals:s,error:l,autoFocus:c})=>{let{inputRef:m,displayValue:p,handleChange:b}=ss({value:o,onChange:a,decimals:s});return(0,n.jsx)(se,{id:e,label:t,hint:r,error:l,children:D=>(0,n.jsxs)(cs,{$hasError:!!l,children:[(0,n.jsx)(mt,{ref:m,id:e,type:"text",inputMode:"decimal",autoComplete:"off",placeholder:"0.00",value:p,onChange:b,autoFocus:c,"aria-invalid":!!l,"aria-describedby":D}),(0,n.jsx)(ps,{"aria-hidden":"true",children:i})]})})},ss=({value:e,onChange:t,decimals:r})=>{let o=(0,v.useRef)(null),a=(0,v.useRef)(null),i=ls(e);return(0,v.useLayoutEffect)((()=>{let s=o.current,l=a.current;if(a.current=null,!s||l===null||s.ownerDocument.activeElement!==s)return;let c=us(i,l);s.setSelectionRange(c,c)})),{inputRef:o,displayValue:i,handleChange:s=>{let{value:l,selectionStart:c}=s.target;a.current=ds(l.slice(0,c??l.length)),t(Cr(l,r))}}},ls=e=>{let[t="",...r]=e.split("."),o=t.replace(/\B(?=(\d{3})+(?!\d))/g,",");return r.length>0?`${o}.${r.join("")}`:o},ds=e=>e.replace(/[^\d.]/g,"").length,us=(e,t)=>{let r=0;for(let o=0;o<e.length;o++){if(r===t)return o;/[\d.]/.test(e.charAt(o))&&r++}return e.length},cs=d($e)`
  gap: 1.5rem;
  padding-right: 0.5rem;
`,ps=d.span`
  flex-shrink: 0;
  font-size: 1rem;
  font-weight: 400;
  line-height: 1.5rem;
  color: ${u("--privy-color-foreground")};
`,Jn=({fee:e,asset:t,estimate:r,onInfo:o})=>{let a=e.value??(r===null?g:`${I(r)} ${t}`);return(0,n.jsx)(T,{label:e.label,value:e.positive?(0,n.jsx)(ms,{children:a}):a,onInfo:o,infoLabel:`About ${e.info.title}`})},ms=d.span`
  color: ${u("--privy-color-success-dark")};
`,Qn=({paidTo:e,onInfo:t})=>(0,n.jsxs)(hs,{children:[(0,n.jsx)(fs,{children:e.label}),(0,n.jsx)(bs,{type:"button","aria-label":`About ${e.label}`,onClick:()=>t(e.info),children:(0,n.jsx)(Z,{size:16,strokeWidth:1.5,absoluteStrokeWidth:!0,"aria-hidden":"true"})})]}),hs=d.div`
  display: flex;
  align-items: center;
  gap: 0.375rem;
`,fs=d.span`
  && {
    font-size: 0.875rem;
    font-weight: 500;
    line-height: 1.375rem;
    color: ${u("--privy-color-foreground-2")};
    text-align: left;
  }
`,bs=d.button`
  && {
    display: flex;
    flex-shrink: 0;
    margin: 0;
    padding: 0;
    border: none;
    border-radius: ${u("--privy-border-radius-full")};
    background: none;
    color: ${u("--privy-color-icon-muted")};
    cursor: pointer;
  }

  &&:hover {
    color: ${u("--privy-color-icon-muted-hover")};
  }

  &&:focus-visible {
    box-shadow: ${u("--privy-shadow-focus-ring")};
  }
`,ys=({copy:e,side:t,orderType:r,amount:o,available:a,navUsd:i,tradeTerms:s,minimumAmount:l,onAmountChange:c,onOrderTypeChange:m,onReview:p,onRetryBalance:b,onBack:D,onClose:N})=>{let{infoSheet:f,showInfo:x}=ut();if(f)return f;let{fee:S}=e,B=Br({amount:o,available:a,asset:e.sendAsset,minimum:l}),E=a.status==="ready"?je(a.value):g,de=a.status==="error",ue=Xe({tradeTerms:s,side:t,orderType:r}),z=Ke({side:t,orderType:r,amount:o,navUsd:i,terms:ue});return(0,n.jsx)($,{showBack:!0,onBack:D,showClose:!0,onClose:N,icon:e.icon,title:e.amount.title,subtitle:e.amount.subtitle,primaryCta:de?{label:"Try again",onClick:b}:{label:e.amount.cta,onClick:p,disabled:!Ge({amount:o,available:a,minimum:l})},children:(0,n.jsxs)(Y,{children:[(0,n.jsx)(is,{id:"tmmf-trade-amount",label:"Amount",hint:`Balance: ${E} ${e.sendAsset}`,value:o,onChange:c,suffix:e.sendAsset,decimals:Yr,error:B,autoFocus:!0}),de?(0,n.jsx)(gr,{role:"alert",children:"We could not read your balance. Try again."}):null,(0,n.jsxs)(L,{children:[S?(0,n.jsx)(Jn,{fee:S,asset:e.receiveAsset,estimate:qe({side:t,orderType:r,amount:o,navUsd:i,terms:ue}),onInfo:()=>x(S.info)}):null,(0,n.jsx)(T,{label:"You receive",value:z===null?g:`${I(z)} ${e.receiveAsset}`,onInfo:()=>x(e.info.receive)})]}),(0,n.jsxs)(gs,{children:[(0,n.jsxs)(vs,{children:[(0,n.jsx)(ws,{children:e.amount.instantLabel}),(0,n.jsx)(Cs,{children:e.amount.instantDescription})]}),(0,n.jsx)(Dr,{checked:r==="secondary",onChange:V=>m(V?"secondary":"primary"),"aria-label":e.amount.instantLabel})]}),(0,n.jsx)(Qn,{paidTo:e.paidTo,onInfo:x}),(0,n.jsx)(ve,{collapsible:e.collapsibleDisclosures})]})})},gs=d.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.25rem 0;
  text-align: left;
`,vs=d.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.125rem;
  min-width: 0;
`,ws=d.span`
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1.375rem;
  color: ${u("--privy-color-foreground")};
`,Cs=d.span`
  font-size: 0.75rem;
  font-weight: 400;
  line-height: 1.125rem;
  color: ${u("--privy-color-foreground-2")};
`,$s=({copy:e,side:t,orderType:r,amount:o,navUsd:a,tradeTerms:i,navDate:s,onConfirm:l,onBack:c,onClose:m})=>{let{infoSheet:p,showInfo:b}=ut();if(p)return p;let{fee:D}=e,N=I(o),f=e.info.send,x=Xe({tradeTerms:i,side:t,orderType:r}),S=Ke({side:t,orderType:r,amount:o,navUsd:a,terms:x});return(0,n.jsx)($,{showBack:!0,onBack:c,showClose:!0,onClose:m,icon:Ne,title:e.confirm.title,subtitle:e.confirm.subtitle,primaryCta:{label:e.confirm.cta,onClick:l},children:(0,n.jsxs)(Y,{children:[(0,n.jsxs)(L,{children:[(0,n.jsx)(T,{label:e.confirm.sendLabel,value:`${N} ${e.sendAsset}`,onInfo:f?()=>b(f(N)):void 0}),(0,n.jsx)(T,{label:"NAV per share",value:a?W(a):g,onInfo:()=>b(e.info.nav(s))}),D?(0,n.jsx)(Jn,{fee:D,asset:e.receiveAsset,estimate:qe({side:t,orderType:r,amount:o,navUsd:a,terms:x}),onInfo:()=>b(D.info)}):null,(0,n.jsx)(T,{label:"Settles",value:e.confirm.settles,onInfo:()=>b(e.info.settles)}),(0,n.jsx)(T,{label:"You receive",value:S===null?g:`${I(S)} ${e.receiveAsset}`,onInfo:()=>b(e.info.receive)})]}),(0,n.jsx)(le,{$align:t==="buy"&&r==="primary"?"center":"left",children:e.confirm.disclosure}),e.confirm.showPaidTo?(0,n.jsx)(Qn,{paidTo:e.paidTo,onInfo:b}):null,(0,n.jsx)(ve,{confirmButtonLabel:e.confirm.cta,collapsible:e.collapsibleDisclosures})]})})},eo=({copy:e,orderFailed:t,onRetry:r,onClose:o})=>{let a=t?e.error.failed:e.error.notPlaced;return(0,n.jsx)($,{showClose:!0,onClose:o,icon:H,iconVariant:"error",title:a.title,subtitle:a.subtitle,primaryCta:{label:"Try again",onClick:r},secondaryCta:{label:"Close",onClick:o}})},to=({copy:e,navUsd:t,amount:r,order:o,heading:a,onBack:i,onDone:s,onClose:l})=>{let c=re(o,{navUsd:t}),m=c.received??c.expectedDelivery,p=m?I(m):null;return(0,n.jsx)($,{showBack:!!i,onBack:i,showClose:!0,onClose:l,icon:e.icon,title:a?.title??e.pending.title,subtitle:a?.subtitle??e.pending.subtitle,primaryCta:{label:"Done",onClick:s},children:(0,n.jsx)(ct,{items:[{title:e.pending.sentTitle,description:e.pending.sentDescription(r?I(r):g),status:c.sent?"complete":"incomplete"},{title:e.pending.settleTitle,description:e.pending.settleDescription,status:c.settled?"complete":"incomplete"},{title:e.pending.deliveredTitle,description:e.pending.deliveredDescription(p),status:c.delivered?"complete":"incomplete"}]})})},ks=({copy:e})=>(0,n.jsx)($,{showClose:!1,icon:(0,n.jsx)(ge,{}),iconVariant:"logo",title:e.submitting.title,subtitle:e.submitting.subtitle}),ro=({copy:e,amount:t,order:r,apy:o,available:a,onViewBalance:i,onDone:s})=>{let{infoSheet:l,showInfo:c}=ut();if(l)return l;let{received:m}=re(r),p=m?I(m):null;return(0,n.jsx)($,{showClose:!0,onClose:s,icon:_e,iconVariant:"success",title:e.success.title,subtitle:e.success.subtitle({sent:I(t),received:p}),primaryCta:i?{label:"View balance",onClick:i}:{label:"Done",onClick:s},secondaryCta:i?{label:"Done",onClick:s}:void 0,children:(0,n.jsxs)(Y,{children:[(0,n.jsxs)(L,{children:[(0,n.jsx)(T,{label:e.success.sentLabel,value:`${I(t)} ${e.sendAsset}`}),(0,n.jsx)(T,{label:e.success.receivedLabel,value:p?`${p} ${e.receiveAsset}`:g}),e.success.lastRow==="apy"?(0,n.jsx)(T,{label:"Current APY",value:o??g,onInfo:()=>c(e.info.apy)}):(0,n.jsx)(T,{label:"Remaining balance",value:a.status==="ready"?`${I(Er(a.value,t))} ${e.sendAsset}`:g})]}),(0,n.jsx)(ve,{collapsible:e.collapsibleDisclosures})]})})},Ds=()=>{},dt=0,xs=e=>({email:e?.email?.address??e?.google?.email??e?.apple?.email,phone:e?.phone?.number}),Ce=e=>he(e?.seven_day_effective_yield),Ts=({state:e,target:t,signUpProgress:r,trade:o,balance:a,fundDetails:i,kycDraft:s,kycContact:l,canContactSupport:c,appName:m,onClose:p})=>fe(e)?(0,n.jsx)(Is,{state:e,fund:t.fund,trade:o,fundDetails:i,onBackToBalance:a?ae:void 0,onClose:p}):_s(e)?(0,n.jsx)(Ns,{state:e,fund:t.fund,balance:a??{status:"loading"},fundDetails:i,onBackToBalance:a?ae:void 0,onClose:p}):(0,n.jsx)(Ss,{state:e,signUpProgress:r,fundDetails:i,kycDraft:s,kycContact:l,canContactSupport:c,appName:m,onClose:p}),Ss=({state:e,signUpProgress:t,fundDetails:r,kycDraft:o,kycContact:a,canContactSupport:i,appName:s,onClose:l})=>{switch(e.step){case"sign-up-intro":return(0,n.jsx)(Si,{apy:Ce(r),sevenDayApy:he(r?.seven_day_yield),onContinue:tn,onClose:l});case"sign-up-requirements":return(0,n.jsx)(Vn,{onContinue:()=>Qe(a),onBack:ie,onClose:l});case"sign-up-form":return o?(0,n.jsx)(zi,{page:e.page,draft:o,errors:e.errors,onChange:et,onContinue:()=>an(),onBack:ie,onClose:l}):(0,n.jsx)(Vn,{onContinue:()=>Qe(a),onBack:ie,onClose:l});case"sign-up-source-of-funds":return(0,n.jsx)(as,{sourceOfFunds:o?.sourceOfFunds??null,error:e.error,onSelect:sn,onContinue:()=>ln(),onBack:ie,onClose:l});case"sign-up-in-review":return(0,n.jsx)(Ti,{appName:s,progress:t,onDone:l});case"sign-up-approved":return(0,n.jsx)(hi,{apy:Ce(r),onBuy:()=>ne("buy"),onClose:l});case"sign-up-not-approved":return(0,n.jsx)(Ni,{reasons:e.reasons,onContactSupport:i?be:void 0,onClose:l});case"sign-up-action-required":return(0,n.jsx)(mi,{onContactSupport:i?be:void 0,onClose:l});case"sign-up-loading":return(0,n.jsx)(jn,{reason:"loading",onClose:l});case"sign-up-submitting":return(0,n.jsx)(jn,{reason:"submitting",onClose:l});case"sign-up-error":return(0,n.jsx)(fi,{failed:e.retry,error:e.error,onRetry:un,onEditDetails:e.retry==="submit"?dn:void 0,onContactSupport:i?be:void 0,onClose:l});default:return null}},Is=({state:e,fund:t,trade:r,fundDetails:o,onBackToBalance:a,onClose:i})=>{let s=at({side:e.side,orderType:e.orderType,fund:t,fundDetails:o,order:"order"in e?e.order:null});switch(e.step){case"trade-amount":return(0,n.jsx)(ys,{copy:s,side:e.side,orderType:e.orderType,amount:e.amount,available:r.available,navUsd:o?.nav_usd??null,tradeTerms:o?.trade_terms??null,minimumAmount:Ve({side:e.side,fundDetails:o}),onAmountChange:Rr,onOrderTypeChange:zr,onReview:Mr,onRetryBalance:Or,onBack:a??i,onClose:i});case"trade-confirm":return(0,n.jsx)($s,{copy:s,side:e.side,orderType:e.orderType,amount:e.amount,navUsd:o?.nav_usd??null,tradeTerms:o?.trade_terms??null,navDate:o?.nav_date??null,onConfirm:()=>{Lr()},onBack:jr,onClose:i});case"trade-submitting":return(0,n.jsx)(ks,{copy:s});case"trade-pending":return(0,n.jsx)(to,{copy:s,navUsd:o?.nav_usd??null,amount:e.amount,order:e.order,onDone:i,onClose:i});case"trade-success":return(0,n.jsx)(ro,{copy:s,amount:e.amount,order:e.order,apy:Ce(o),available:r.available,onViewBalance:Gr,onDone:i});case"trade-error":return(0,n.jsx)(eo,{copy:s,orderFailed:e.error instanceof J&&e.error.order.status==="failed",onRetry:Vr,onClose:i});default:return null}},Ns=({state:e,fund:t,balance:r,fundDetails:o,onBackToBalance:a,onClose:i})=>{switch(e.step){case"balance":return(0,n.jsx)(Ha,{balance:r,fund:t,sevenDayYield:o?.seven_day_yield??null,onBuy:()=>ne("buy"),onSell:()=>ne("sell"),onShowDividends:Kr,onCheckStatus:s=>{qr(s)},onRetry:()=>{Je()},onClose:i});case"balance-dividends":return(0,n.jsx)(si,{position:r.status==="ready"?r.value:null,fund:t,sevenDayYield:o?.seven_day_yield??null,payouts:[],onDone:ae,onBack:ae,onClose:i});case"order-status":{let{order:s}=e,l=st(s,t),c=s.requested.amount;return s.status==="succeeded"?(0,n.jsx)(ro,{copy:l,amount:c,order:s,apy:Ce(o),available:{status:"loading"},onViewBalance:a,onDone:a??i}):s.status==="rejected"||s.status==="failed"?(0,n.jsx)(eo,{copy:l,orderFailed:s.status==="failed",onRetry:()=>ne(s.type==="tmmf_deposit"?"buy":"sell"),onClose:i}):(0,n.jsx)(to,{copy:l,navUsd:o?.nav_usd??null,amount:c,order:s,heading:{title:l.status.title,subtitle:l.status.subtitle(Dt({unixSeconds:Date.parse(s.created_at)/1e3}))},onBack:a,onDone:a??i,onClose:i})}default:return null}},_s=e=>e.step==="balance"||e.step==="balance-dividends"||e.step==="order-status",Tl={component:()=>{let{onUserCloseViaDialogOrKeybindRef:e}=It(),t=U(),r=St(),{user:o}=Nt(),a=t?.close,i=(0,v.useRef)(t?.flowId);i.current=t?.flowId;let s=!(t&&(m=t.state,m.step==="trade-submitting"||m.step==="sign-up-submitting")),l=(0,v.useRef)(null),c=(0,v.useCallback)((f=>{l.current=f}),[]);var m;(0,v.useEffect)((()=>{e.current=a?s?()=>l.current?l.current():a?.():Ds:null}),[e,a,s]),(0,v.useEffect)((()=>(dt+=1,()=>{dt-=1;let f=i.current;setTimeout((()=>{let x=U.getState();dt===0&&x&&x.flowId===f&&x.close()}),0)})),[]);let p=t?.state.step,b=t?.state.step==="sign-up-form"?t.state.page:null;(0,v.useEffect)((()=>{let f=document.getElementById("privy-modal-content");f&&(f.scrollTop=0)}),[t?.flowId,p,b]);let D=t?.flowId,N=t?.state.step==="sign-up-in-review";return(0,v.useEffect)((()=>{if(!N)return;let f=new AbortController;return pn(f.signal),()=>f.abort()}),[D,N]),t?t.fundLoading||t.state.step==="trade-amount"&&t.trade.available.status==="loading"?(0,n.jsx)(Xn,{onClose:t.close}):(0,n.jsx)(qn.Provider,{value:c,children:(0,n.jsx)(Ts,{state:t.state,target:t.target,signUpProgress:t.signUpProgress,trade:t.trade,balance:t.balance,fundDetails:t.fundDetails,kycDraft:t.kycDraft,kycContact:xs(o),canContactSupport:t.onContactSupport!==null,appName:r.name,onClose:t.close})}):null}};export{Tl as default};
