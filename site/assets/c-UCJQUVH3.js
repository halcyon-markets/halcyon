import{a as z,b as q}from"./c-56PD7X2F.js";import{a as k}from"./c-M64JB46K.js";import{g as j}from"./c-TA54UTTD.js";import{a as F}from"./c-TMEBJFAV.js";import"./c-BNZU2PD3.js";import{M as P}from"./c-ESZGHSQ4.js";import"./c-ENV2KXYY.js";import"./c-NVTCENEW.js";import{b as d}from"./c-N7QI234L.js";import{B as x,C as E}from"./c-ASEAY5ZR.js";import"./c-MLYHLCKF.js";import"./c-5DWJ3DFQ.js";import"./c-C4ATFV3R.js";import"./c-ENWVGY26.js";import"./c-6P75ZRUL.js";import"./c-FKNR4ZMH.js";import{Fb as O,Ha as N,Hb as I,O as R,R as D,T as f,Xa as U,tb as M}from"./c-K6IQ5DQR.js";import"./c-EWQ5IT2K.js";import{b as v}from"./c-AE2PCOBC.js";import{a as B,b as X}from"./c-3K3OCJR3.js";import"./c-4WWY73GX.js";import"./c-BQLGSJEZ.js";import"./c-J3OJNKD4.js";import"./c-E3WRBUZZ.js";import"./c-BX3KG5ID.js";import{h as L,t as A}from"./c-CQKVC2GA.js";import"./c-EKOG4TLM.js";import"./c-YPRG5NRX.js";import"./c-GZXSTSVX.js";import"./c-I76KC63G.js";import"./c-JLEAGVWN.js";import"./c-DBE6YW6D.js";import"./c-LKG26DYS.js";import"./c-4ERX45K7.js";import"./c-2HUIGDKY.js";import{e as _}from"./c-2NN4MGXG.js";var t=_(X(),1);var a=_(B(),1);var Y=d.img`
  && {
    height: ${e=>e.size==="sm"?"65px":"140px"};
    width: ${e=>e.size==="sm"?"65px":"140px"};
    border-radius: 16px;
    margin-bottom: 12px;
  }
`,Z=e=>{if(!L(e))return e;try{let i=A(e);return i.includes("\uFFFD")?e:i}catch{return e}},ee=e=>{try{let i=v.decode(e),o=new TextDecoder().decode(i);return o.includes("\uFFFD")?e:o}catch{return e}},te=e=>{let{types:i,primaryType:o,...l}=e.typedData;return(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)(ae,{data:l}),(0,t.jsx)(k,{text:(n=e.typedData,JSON.stringify(n,null,2)),itemName:"full payload to clipboard"})," "]});var n},re=({method:e,messageData:i,copy:o,iconUrl:l,isLoading:n,success:p,walletProxyIsLoading:g,errorMessage:u,isCancellable:h,onSign:c,onCancel:C,onClose:m})=>(0,t.jsx)(F,{title:o.title,subtitle:o.description,showClose:!0,onClose:m,icon:P,iconVariant:"subtle",helpText:u?(0,t.jsx)(oe,{children:u}):void 0,primaryCta:{label:o.buttonText,onClick:c,disabled:n||p||g,loading:n},secondaryCta:h?{label:"Not now",onClick:C,disabled:n||p||g}:void 0,watermark:!0,children:(0,t.jsxs)(j,{children:[l?(0,t.jsx)(Y,{style:{alignSelf:"center"},size:"sm",src:l,alt:"app image"}):null,(0,t.jsxs)(ie,{children:[e==="personal_sign"&&(0,t.jsx)(V,{children:Z(i)}),e==="eth_signTypedData_v4"&&(0,t.jsx)(te,{typedData:i}),e==="solana_signMessage"&&(0,t.jsx)(V,{children:ee(i)})]})]})}),Ee={component:()=>{let{authenticated:e}=I(),{initializeWalletProxy:i,closePrivyModal:o}=N(),{navigate:l,data:n,onUserCloseViaDialogOrKeybindRef:p}=O(),[g,u]=(0,a.useState)(!0),[h,c]=(0,a.useState)(""),[C,m]=(0,a.useState)(),[S,b]=(0,a.useState)(null),[J,T]=(0,a.useState)(!1);(0,a.useEffect)((()=>{e||l("LandingScreen")}),[e]),(0,a.useEffect)((()=>{i(M).then((r=>{u(!1),r||(c("An error has occurred, please try again."),m(new E(new x(h,f.E32603_DEFAULT_INTERNAL_ERROR.eipCode))))}))}),[]);let{method:W,data:$,confirmAndSign:G,onSuccess:H,onFailure:K,uiOptions:s}=n.signMessage,Q={title:s?.title||"Sign message",description:s?.description||"Signing this message will not cost you any fees.",buttonText:s?.buttonText||"Sign and continue"},y=r=>{r?H(r):K(C||new E(new x("The user rejected the request.",f.E4001_USER_REJECTED_REQUEST.eipCode))),o({shouldCallAuthOnSuccess:!1}),setTimeout((()=>{b(null),c(""),m(void 0)}),200)};return p.current=()=>{y(S)},(0,t.jsx)(re,{method:W,messageData:$,copy:Q,iconUrl:s?.iconUrl&&typeof s.iconUrl=="string"?s.iconUrl:void 0,isLoading:J,success:S!==null,walletProxyIsLoading:g,errorMessage:h,isCancellable:s?.isCancellable,onSign:async()=>{T(!0),c("");try{let r=await G();b(r),T(!1),setTimeout((()=>{y(r)}),U)}catch(r){console.error(r);let w=r instanceof D&&r.code===R.MISSING_MFA_ENROLLMENT?r.message:"An error has occurred, please try again.";c(w),m(new E(new x(w,f.E32603_DEFAULT_INTERNAL_ERROR.eipCode))),T(!1)}},onCancel:()=>y(null),onClose:()=>y(S)})}},ie=d.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
`,oe=d.p`
  && {
    margin: 0;
    width: 100%;
    text-align: center;
    color: var(--privy-color-error-dark);
    font-size: 14px;
    line-height: 22px;
  }
`,ae=d(q)`
  margin-top: 0;
`,V=d(z)`
  margin-top: 0;
`;export{Ee as SignRequestScreen,re as SignRequestView,Ee as default};
