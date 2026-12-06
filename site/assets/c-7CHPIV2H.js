import{a as de}from"./c-56PD7X2F.js";import{a as Me}from"./c-YR6EOPYD.js";import{a as Se}from"./c-QZ3VVWFQ.js";import{a as Ce}from"./c-KGC7NO24.js";import{a as Ae}from"./c-E3O6UFT6.js";import{a as b}from"./c-G72LGIQ3.js";import{a as te,b as be}from"./c-W7IDPP2Q.js";import{a as we}from"./c-MSNO2NSH.js";import{b as ke}from"./c-VA4SWF5J.js";import{a as le}from"./c-EBWH2T5L.js";import{a as se}from"./c-KN2O65JI.js";import{b as Ie}from"./c-B5KQEPSY.js";import{a as oe}from"./c-T6WMB25F.js";import{a as P}from"./c-OIS34QMU.js";import{b as ne}from"./c-6XTLBIBA.js";import{a as B,b as n,c as i,d as Te,e as t}from"./c-GGZZKXJ3.js";import{a as l}from"./c-SHZTHIY4.js";import{b as ae}from"./c-2QEDYNWP.js";import{Jg as fe}from"./c-NJ34DOIF.js";import{b as X,g as ye,i as ie,j as ve,k as xe,m as _}from"./c-NVTCENEW.js";import{b as d}from"./c-N7QI234L.js";import{Bb as re,Ha as ge,O as ee,R as pe,ua as W}from"./c-K6IQ5DQR.js";import{a as nr,b as ir}from"./c-3K3OCJR3.js";import{E as ue}from"./c-CQKVC2GA.js";import{e as me}from"./c-2NN4MGXG.js";var e=me(ir(),1);var F=me(nr(),1);var R=d(i)`
  cursor: pointer;
  display: inline-flex;
  gap: 8px;
  align-items: center;
  color: var(--privy-color-accent);
  svg {
    fill: var(--privy-color-accent);
  }
`;var Ee=({iconUrl:s,value:h,symbol:o,usdValue:u,nftName:T,nftCount:y,decimals:c,$isLoading:a})=>{if(a)return(0,e.jsx)(Ne,{$isLoading:a});let x=h&&u&&c?(function(k,I,M){let A=parseFloat(k),p=parseFloat(M);if(A===0||p===0||Number.isNaN(A)||Number.isNaN(p))return k;let v=Math.ceil(-Math.log10(.01/(p/A))),C=Math.pow(10,v=Math.max(v=Math.min(v,I),1)),S=+(Math.floor(A*C)/C).toFixed(v).replace(/\.?0+$/,"");return Intl.NumberFormat(void 0,{maximumFractionDigits:I}).format(S)})(h,c,u):h;return(0,e.jsxs)("div",{children:[(0,e.jsxs)(Ne,{$isLoading:a,children:[s&&(0,e.jsx)(or,{src:s,alt:"Token icon"}),y&&y>1?y+"x":void 0," ",T,x," ",o]}),u&&(0,e.jsxs)(tr,{$isLoading:a,children:["$",u]})]})},Ne=d.span`
  color: var(--privy-color-foreground);
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1.375rem;
  word-break: break-all;
  text-align: right;
  display: flex;
  justify-content: flex-end;

  /**
   * @NOTE This is a code smell anti-pattern for styling components.
   * We are mixing JSX definitions with styled-components CSS definitions.
   * This is not ideal and should be refactored in the future to separate concerns.
   * This is also hard to read, as it makes it difficult to understand the structure
   * of the component and its styles by viewing the JSX.
   */

  ${ae}
`,tr=d.span`
  color: var(--privy-color-foreground-2);
  font-size: 12px;
  font-weight: 400;
  line-height: 18px;
  word-break: break-all;
  text-align: right;
  display: flex;
  justify-content: flex-end;

  ${ae}
`,or=d.img`
  height: 14px;
  width: 14px;
  margin-right: 4px;
  object-fit: contain;
`,ar=s=>{let{chain:h,transactionDetails:o,isTokenContractInfoLoading:u,symbol:T}=s,{action:y,functionName:c}=o;return(0,e.jsx)(Ie,{children:(0,e.jsxs)(B,{children:[y!=="transaction"&&(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Action"}),(0,e.jsx)(t,{children:c})]}),c==="mint"&&"args"in o&&o.args.filter((a=>a)).map(((a,x)=>(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:`Param ${x}`}),(0,e.jsx)(t,{children:typeof a=="string"&&ue(a)?(0,e.jsx)(l,{address:a,url:h?.blockExplorers?.default?.url,showCopyIcon:!1}):a?.toString()})]},x))),c==="setApprovalForAll"&&o.operator&&(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Operator"}),(0,e.jsx)(t,{children:(0,e.jsx)(l,{address:o.operator,url:h?.blockExplorers?.default?.url,showCopyIcon:!1})})]}),c==="setApprovalForAll"&&o.approved!==void 0&&(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Set approval to"}),(0,e.jsx)(t,{children:o.approved?"true":"false"})]}),c==="transfer"||c==="transferWithMemo"||c==="transferFrom"||c==="safeTransferFrom"||c==="approve"?(0,e.jsxs)(e.Fragment,{children:["formattedAmount"in o&&o.formattedAmount&&(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Amount"}),(0,e.jsxs)(t,{$isLoading:u,children:[o.formattedAmount," ",T]})]}),"tokenId"in o&&o.tokenId&&(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Token ID"}),(0,e.jsx)(t,{children:o.tokenId.toString()})]})]}):null,c==="safeBatchTransferFrom"&&(0,e.jsxs)(e.Fragment,{children:["amounts"in o&&o.amounts&&(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Amounts"}),(0,e.jsx)(t,{children:o.amounts.join(", ")})]}),"tokenIds"in o&&o.tokenIds&&(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Token IDs"}),(0,e.jsx)(t,{children:o.tokenIds.join(", ")})]})]}),c==="approve"&&o.spender&&(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Spender"}),(0,e.jsx)(t,{children:(0,e.jsx)(l,{address:o.spender,url:h?.blockExplorers?.default?.url,showCopyIcon:!1})})]}),(c==="transferFrom"||c==="safeTransferFrom"||c==="safeBatchTransferFrom")&&o.transferFrom&&(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Transferring from"}),(0,e.jsx)(t,{children:(0,e.jsx)(l,{address:o.transferFrom,url:h?.blockExplorers?.default?.url,showCopyIcon:!1})})]}),(c==="transferFrom"||c==="safeTransferFrom"||c==="safeBatchTransferFrom")&&o.transferTo&&(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Transferring to"}),(0,e.jsx)(t,{children:(0,e.jsx)(l,{address:o.transferTo,url:h?.blockExplorers?.default?.url,showCopyIcon:!1})})]})]})})},lr=({variant:s,setPreventMaliciousTransaction:h,colorScheme:o="light",preventMaliciousTransaction:u})=>s==="warn"?(0,e.jsx)($e,{children:(0,e.jsxs)(Ce,{theme:o,children:[(0,e.jsx)("span",{style:{fontWeight:"500"},children:"Warning: Suspicious transaction"}),(0,e.jsx)("br",{}),"This has been flagged as a potentially deceptive request. Approving could put your assets or funds at risk."]})}):s==="error"?(0,e.jsx)(e.Fragment,{children:(0,e.jsxs)($e,{children:[(0,e.jsx)(Me,{theme:o,children:(0,e.jsxs)("div",{children:[(0,e.jsx)("strong",{children:"This is a malicious transaction"}),(0,e.jsx)("br",{}),"This transaction transfers tokens to a known malicious address. Proceeding may result in the loss of valuable assets."]})}),(0,e.jsxs)(sr,{children:[(0,e.jsx)(Se,{color:"var(--privy-color-error)",checked:!u,readOnly:!0,onClick:()=>h(!u)}),(0,e.jsx)("span",{children:"I understand and want to proceed anyways."})]})]})}):null,$e=d.div`
  margin-top: 1.5rem;
`,sr=d.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.75rem;
`,dr=({transaction:s})=>(0,e.jsx)(cr,{as:"pre","aria-label":"Raw transaction data",tabIndex:0,children:fe().decode(s)}),cr=d(de)`
  && {
    margin-top: 1rem;
  }

  min-width: 0;
  max-width: 100%;
  overflow: auto;
  overflow-wrap: anywhere;
`,hr=({transactionRequest:s})=>(0,e.jsx)(mr,{as:"pre","aria-label":"Raw transaction data",tabIndex:0,children:JSON.stringify(s,((h,o)=>typeof o=="bigint"?o.toString():o),2)}),mr=d(de)`
  && {
    margin-top: 1rem;
  }

  min-width: 0;
  max-width: 100%;
  overflow: auto;
  overflow-wrap: anywhere;
`,pr=({transactionIndex:s,maxIndex:h})=>typeof s!="number"||h===0?"":` (${s+1} / ${h+1})`,an=({img:s,submitError:h,prepareError:o,onClose:u,action:T,title:y,subtitle:c,txValue:a,rawTransaction:x,to:k,tokenAddress:I,network:M,missingFunds:A,fee:p,from:v,cta:C,disabled:S,chain:g,isSubmitting:E,isPreparing:D,isTokenPriceLoading:V,isTokenContractInfoLoading:z,isSponsored:q,symbol:U,balance:O,onClick:J,transactionDetails:N,transactionIndex:$,maxIndex:G,onBack:H,chainName:r,validation:f,hasScanDetails:ce,setIsScanDetailsOpen:qe,preventMaliciousTransaction:Ue,setPreventMaliciousTransaction:Je,tokensSent:K,tokensReceived:Q,isScanning:We,isCancellable:Xe,functionName:_e})=>{let[Y,Ge]=(0,F.useState)(!1),{showTransactionDetails:Z,setShowTransactionDetails:He,hasMoreDetails:Ke,isErc20Ish:Qe}=(m=>{let[L,je]=(0,F.useState)(!1),j=!0,he=!1;return(!m||m.isErc20Ish||m.action==="transaction")&&(j=!1),j&&(he=Object.entries(m||{}).some((([er,rr])=>rr&&!["action","isErc20Ish","isNFTIsh"].includes(er)))),{showTransactionDetails:L,setShowTransactionDetails:je,hasMoreDetails:j&&he,isErc20Ish:m?.isErc20Ish}})(N),Ye=re(),Ze=Qe&&z||D||V||We;return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)(_,{onClose:u,backFn:H}),s&&(0,e.jsx)(Re,{children:s}),(0,e.jsxs)(se,{style:{marginTop:s?"1.5rem":0},children:[y,(0,e.jsx)(pr,{maxIndex:G,transactionIndex:$})]}),(0,e.jsx)(le,{children:c}),Y&&x&&(0,e.jsx)(hr,{transactionRequest:x}),(0,e.jsxs)(B,{style:{marginTop:"1rem",display:Y?"none":void 0},children:[a!==void 0&&BigInt(a)!==0n&&(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Value"}),(0,e.jsxs)(t,{children:[W({amount:BigInt(a),decimals:g?.nativeCurrency.decimals??18})," ",g?.nativeCurrency.symbol??"ETH"]})]}),(!!K[0]||Ze)&&(0,e.jsxs)(n,{children:[Q.length>0?(0,e.jsx)(i,{children:"Send"}):(0,e.jsx)(i,{children:T==="approve"?"Approval amount":"Amount"}),(0,e.jsxs)("div",{className:"flex flex-col",children:[K.length===0&&(0,e.jsx)(t,{children:"--"}),K.map(((m,L)=>(0,e.jsx)(Ee,{iconUrl:m.iconUrl,value:_e==="setApprovalForAll"?"All":m.value,usdValue:m.usdValue,symbol:m.symbol,nftName:m.nftName,nftCount:m.nftCount,decimals:m.decimals},L)))]})]}),Q.length>0&&(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Receive"}),(0,e.jsx)("div",{className:"flex flex-col",children:Q.map(((m,L)=>(0,e.jsx)(Ee,{iconUrl:m.iconUrl,value:m.value,usdValue:m.usdValue,symbol:m.symbol,nftName:m.nftName,nftCount:m.nftCount,decimals:m.decimals},L)))})]}),N&&"spender"in N&&N?.spender?(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Spender"}),(0,e.jsx)(t,{children:(0,e.jsx)(l,{address:N.spender,url:g?.blockExplorers?.default?.url})})]}):null,k&&(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"To"}),(0,e.jsx)(t,{children:(0,e.jsx)(l,{address:k,url:g?.blockExplorers?.default?.url,showCopyIcon:!0})})]}),I&&(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Token address"}),(0,e.jsx)(t,{children:(0,e.jsx)(l,{address:I,url:g?.blockExplorers?.default?.url})})]}),(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Network"}),(0,e.jsx)(t,{children:M})]}),(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Estimated fee"}),(0,e.jsx)(t,{$isLoading:D||V||q===void 0,children:q?(0,e.jsxs)(Ve,{children:[(0,e.jsxs)(ze,{children:["Sponsored by ",Ye.name]}),(0,e.jsx)(te,{height:16,width:16})]}):p})]}),Ke&&!ce&&(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)(n,{className:"cursor-pointer",onClick:()=>He(!Z),children:(0,e.jsxs)(Te,{className:"flex items-center gap-x-1",children:["Details"," ",(0,e.jsx)(oe,{style:{width:"0.75rem",marginLeft:"0.25rem",transform:Z?"rotate(180deg)":void 0}})]})}),Z&&N&&(0,e.jsx)(ar,{action:T,chain:g,transactionDetails:N,isTokenContractInfoLoading:z,symbol:U})]}),ce&&(0,e.jsx)(n,{children:(0,e.jsxs)(R,{onClick:()=>qe(!0),children:[(0,e.jsx)("span",{className:"text-color-primary",children:"Details"}),(0,e.jsx)(xe,{height:"14px",width:"14px",strokeWidth:"2"})]})})]}),x&&(0,e.jsx)(n,{style:{marginTop:"0.5rem"},children:(0,e.jsx)(R,{as:"button",type:"button",onClick:()=>Ge((m=>!m)),children:Y?"View formatted":"View raw"})}),(0,e.jsx)(ne,{}),h?(0,e.jsx)(P,{style:{marginTop:"2rem"},children:h.message}):o&&$===0?(0,e.jsx)(P,{style:{marginTop:"2rem"},children:o.shortMessage??Be}):null,(0,e.jsx)(lr,{variant:f,preventMaliciousTransaction:Ue,setPreventMaliciousTransaction:Je}),(0,e.jsx)(Pe,{$useSmallMargins:!(!o&&!h&&f!=="warn"&&f!=="error"),address:v,balance:O,errMsg:D||o||h||!A?void 0:`Add funds on ${g?.name??r} to complete transaction.`}),(0,e.jsx)(X,{style:{marginTop:"1rem"},loading:E,disabled:S||D,onClick:J,children:C}),Xe&&(0,e.jsx)(ye,{style:{marginTop:"1rem"},onClick:u,isSubmitting:!1,children:"Not now"}),(0,e.jsx)(ie,{})]})},ln=({rawTransaction:s,img:h,title:o,subtitle:u,cta:T,instructions:y,network:c,blockExplorerUrl:a,isMissingFunds:x,submitError:k,parseError:I,total:M,swap:A,transactingWalletAddress:p,fee:v,balance:C,disabled:S,isSubmitting:g,isPreparing:E,isTokenPriceLoading:D,onClick:V,onClose:z,onBack:q,isSponsored:U})=>{let O=E||D,[J,N]=(0,F.useState)(!1),[$,G]=(0,F.useState)(!1),H=re();return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)(_,{onClose:z,backFn:q}),h&&(0,e.jsx)(Re,{children:h}),(0,e.jsx)(se,{style:{marginTop:h?"1.5rem":0},children:o}),(0,e.jsx)(le,{children:u}),$&&(0,e.jsx)(dr,{transaction:s}),(0,e.jsxs)(B,{style:{marginTop:"1rem",marginBottom:".5rem",display:$?"none":void 0},children:[(M||O)&&(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Amount"}),(0,e.jsx)(t,{$isLoading:O,children:M})]}),A&&(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Swap"}),(0,e.jsx)(t,{children:A})]}),c&&(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Network"}),(0,e.jsx)(t,{children:c})]}),(v||O||U!==void 0)&&(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Estimated fee"}),(0,e.jsx)(t,{$isLoading:O,children:U&&!O?(0,e.jsxs)(Ve,{children:[(0,e.jsxs)(ze,{children:["Sponsored by ",H.name]}),(0,e.jsx)(te,{height:16,width:16})]}):v})]})]}),(0,e.jsx)(n,{style:{display:$?"none":void 0},children:(0,e.jsxs)(R,{onClick:()=>N((r=>!r)),children:[(0,e.jsx)("span",{children:"Advanced"}),(0,e.jsx)(oe,{height:"16px",width:"16px",strokeWidth:"2",style:{transition:"all 300ms",transform:J?"rotate(180deg)":void 0}})]})}),!$&&J&&(0,e.jsx)(e.Fragment,{children:y.map(((r,f)=>r.type==="sol-transfer"?(0,e.jsxs)(w,{children:[(0,e.jsx)(n,{children:(0,e.jsxs)(b,{children:["Transfer ",r.withSeed?"with seed":""]})}),(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Amount"}),(0,e.jsxs)(t,{children:[W({amount:r.value,decimals:r.token.decimals})," ",r.token.symbol]})]}),!!r.toAccount&&(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Destination"}),(0,e.jsx)(t,{children:(0,e.jsx)(l,{address:r.toAccount,url:a})})]})]},f):r.type==="spl-transfer"?(0,e.jsxs)(w,{children:[(0,e.jsx)(n,{children:(0,e.jsxs)(b,{children:["Transfer ",r.token.symbol]})}),(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Amount"}),(0,e.jsx)(t,{children:r.value.toString()})]}),!!r.fromAta&&(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Source"}),(0,e.jsx)(t,{children:(0,e.jsx)(l,{address:r.fromAta,url:a})})]}),!!r.toAta&&(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Destination"}),(0,e.jsx)(t,{children:(0,e.jsx)(l,{address:r.toAta,url:a})})]}),!!r.token.address&&(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Token"}),(0,e.jsx)(t,{children:(0,e.jsx)(l,{address:r.token.address,url:a})})]})]},f):r.type==="ata-creation"?(0,e.jsxs)(w,{children:[(0,e.jsx)(n,{children:(0,e.jsx)(b,{children:"Create token account"})}),(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Program ID"}),(0,e.jsx)(t,{children:(0,e.jsx)(l,{address:r.program,url:a})})]}),!!r.owner&&(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Owner"}),(0,e.jsx)(t,{children:(0,e.jsx)(l,{address:r.owner,url:a})})]})]},f):r.type==="create-account"?(0,e.jsxs)(w,{children:[(0,e.jsx)(n,{children:(0,e.jsxs)(b,{children:["Create account ",r.withSeed?"with seed":""]})}),!!r.account&&(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Account"}),(0,e.jsx)(t,{children:(0,e.jsx)(l,{address:r.account,url:a})})]}),(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Amount"}),(0,e.jsxs)(t,{children:[W({amount:r.value,decimals:9})," SOL"]})]})]},f):r.type==="spl-init-account"?(0,e.jsxs)(w,{children:[(0,e.jsx)(n,{children:(0,e.jsx)(b,{children:"Initialize token account"})}),!!r.account&&(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Account"}),(0,e.jsx)(t,{children:(0,e.jsx)(l,{address:r.account,url:a})})]}),!!r.mint&&(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Mint"}),(0,e.jsx)(t,{children:(0,e.jsx)(l,{address:r.mint,url:a})})]}),!!r.owner&&(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Owner"}),(0,e.jsx)(t,{children:(0,e.jsx)(l,{address:r.owner,url:a})})]})]},f):r.type==="spl-close-account"?(0,e.jsxs)(w,{children:[(0,e.jsx)(n,{children:(0,e.jsx)(b,{children:"Close token account"})}),!!r.source&&(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Source"}),(0,e.jsx)(t,{children:(0,e.jsx)(l,{address:r.source,url:a})})]}),!!r.destination&&(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Destination"}),(0,e.jsx)(t,{children:(0,e.jsx)(l,{address:r.destination,url:a})})]}),!!r.owner&&(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Owner"}),(0,e.jsx)(t,{children:(0,e.jsx)(l,{address:r.owner,url:a})})]})]},f):r.type==="spl-sync-native"?(0,e.jsxs)(w,{children:[(0,e.jsx)(n,{children:(0,e.jsx)(b,{children:"Sync native"})}),(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Program ID"}),(0,e.jsx)(t,{children:(0,e.jsx)(l,{address:r.program,url:a})})]})]},f):r.type==="raydium-swap-base-input"?(0,e.jsxs)(w,{children:[(0,e.jsx)(n,{children:(0,e.jsxs)(b,{children:["Raydium swap"," ",r.tokenIn&&r.tokenOut?`${r.tokenIn.symbol} \u2192 ${r.tokenOut.symbol}`:""]})}),(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Amount in"}),(0,e.jsx)(t,{children:r.amountIn.toString()})]}),(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Minimum amount out"}),(0,e.jsx)(t,{children:r.minimumAmountOut.toString()})]}),r.mintIn&&(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Token in"}),(0,e.jsx)(t,{children:(0,e.jsx)(l,{address:r.mintIn,url:a})})]}),r.mintOut&&(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Token out"}),(0,e.jsx)(t,{children:(0,e.jsx)(l,{address:r.mintOut,url:a})})]})]},f):r.type==="raydium-swap-base-output"?(0,e.jsxs)(w,{children:[(0,e.jsx)(n,{children:(0,e.jsxs)(b,{children:["Raydium swap"," ",r.tokenIn&&r.tokenOut?`${r.tokenIn.symbol} \u2192 ${r.tokenOut.symbol}`:""]})}),(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Max amount in"}),(0,e.jsx)(t,{children:r.maxAmountIn.toString()})]}),(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Amount out"}),(0,e.jsx)(t,{children:r.amountOut.toString()})]}),r.mintIn&&(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Token in"}),(0,e.jsx)(t,{children:(0,e.jsx)(l,{address:r.mintIn,url:a})})]}),r.mintOut&&(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Token out"}),(0,e.jsx)(t,{children:(0,e.jsx)(l,{address:r.mintOut,url:a})})]})]},f):r.type==="jupiter-swap-shared-accounts-route"?(0,e.jsxs)(w,{children:[(0,e.jsx)(n,{children:(0,e.jsxs)(b,{children:["Jupiter swap"," ",r.tokenIn&&r.tokenOut?`${r.tokenIn.symbol} \u2192 ${r.tokenOut.symbol}`:""]})}),(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"In amount"}),(0,e.jsx)(t,{children:r.inAmount.toString()})]}),(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Quoted out amount"}),(0,e.jsx)(t,{children:r.quotedOutAmount.toString()})]}),r.mintIn&&(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Token in"}),(0,e.jsx)(t,{children:(0,e.jsx)(l,{address:r.mintIn,url:a})})]}),r.mintOut&&(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Token out"}),(0,e.jsx)(t,{children:(0,e.jsx)(l,{address:r.mintOut,url:a})})]})]},f):r.type==="jupiter-swap-exact-out-route"?(0,e.jsxs)(w,{children:[(0,e.jsx)(n,{children:(0,e.jsxs)(b,{children:["Jupiter swap"," ",r.tokenIn&&r.tokenOut?`${r.tokenIn.symbol} \u2192 ${r.tokenOut.symbol}`:""]})}),(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Quoted in amount"}),(0,e.jsx)(t,{children:r.quotedInAmount.toString()})]}),(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Amount out"}),(0,e.jsx)(t,{children:r.outAmount.toString()})]}),r.mintIn&&(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Token in"}),(0,e.jsx)(t,{children:(0,e.jsx)(l,{address:r.mintIn,url:a})})]}),r.mintOut&&(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Token out"}),(0,e.jsx)(t,{children:(0,e.jsx)(l,{address:r.mintOut,url:a})})]})]},f):(0,e.jsxs)(w,{children:[(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Program ID"}),(0,e.jsx)(t,{children:(0,e.jsx)(l,{address:r.program,url:a})})]}),(0,e.jsxs)(n,{children:[(0,e.jsx)(i,{children:"Data"}),(0,e.jsx)(t,{children:r.discriminator})]})]},f)))}),(0,e.jsx)(n,{style:{marginTop:"0.5rem"},children:(0,e.jsx)(R,{as:"button",type:"button",onClick:()=>G((r=>!r)),children:$?"View formatted":"View raw"})}),(0,e.jsx)(ne,{}),k?(0,e.jsx)(P,{style:{marginTop:"2rem"},children:k.message}):I?(0,e.jsx)(P,{style:{marginTop:"2rem"},children:Be}):null,(0,e.jsx)(Pe,{$useSmallMargins:!(!I&&!k),title:"",address:p,balance:C,errMsg:E||I||k||!x?void 0:"Add funds on Solana to complete transaction."}),(0,e.jsx)(X,{style:{marginTop:"1rem"},loading:g,disabled:S||E,onClick:V,children:T}),(0,e.jsx)(ie,{})]})},Pe=d(Ae)`
  ${s=>s.$useSmallMargins?"margin-top: 0.5rem;":"margin-top: 2rem;"}
`,w=d(B)`
  margin-top: 0.5rem;
  border: 1px solid var(--privy-color-foreground-4);
  border-radius: var(--privy-border-radius-sm);
  padding: 0.5rem;
`,Be="There was an error preparing your transaction. Your transaction request will likely fail.",Re=d.div`
  display: flex;
  width: 100%;
  justify-content: center;
  max-height: 40px;

  > img {
    object-fit: contain;
    border-radius: var(--privy-border-radius-sm);
  }
`,Ve=d.span`
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
`,ze=d.span`
  font-size: 14px;
  font-weight: 500;
  color: var(--privy-color-foreground);
`,Oe=s=>s?.code===ee.COMPLIANCE_BLOCKED,ur=()=>(0,e.jsxs)(vr,{children:[(0,e.jsx)(kr,{}),(0,e.jsx)(xr,{})]}),sn=({transactionError:s,chainId:h,onClose:o,onRetry:u,chainType:T,transactionHash:y})=>{let{chains:c}=ge(),[a,x]=(0,F.useState)(!1),{errorCode:k,errorMessage:I}=((p,v)=>{if(p instanceof pe&&p.code===ee.MISSING_MFA_ENROLLMENT)return{errorCode:"MFA enrollment required",errorMessage:p.message};if(v==="ethereum")return Oe(p)?{errorCode:"Transaction blocked",errorMessage:p.message}:{errorCode:p.details??p.message,errorMessage:p.shortMessage};let C=p.txSignature,S=p?.transactionMessage||"Something went wrong.";if(Array.isArray(p.logs)){let g=p.logs.find((E=>/insufficient (lamports|funds)/gi.test(E)));g&&(S=g)}return{transactionHash:C,errorMessage:S}})(s,T),M=Oe(s),A=(({chains:p,chainId:v,chainType:C,transactionHash:S})=>C==="ethereum"?p.find((g=>g.id===v))?.blockExplorers?.default.url??"https://etherscan.io":(function(g,E){return`https://explorer.solana.com/tx/${g}?chain=${E}`})(S||"",v))({chains:c,chainId:h,chainType:T,transactionHash:y});return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)(_,{onClose:o}),(0,e.jsxs)(gr,{children:[(0,e.jsx)(ur,{}),(0,e.jsx)(fr,{children:k}),(0,e.jsx)(yr,{children:M?"This transaction cannot be completed.":"Please try again."}),(0,e.jsxs)(Fe,{children:[(0,e.jsx)(De,{children:"Error message"}),(0,e.jsx)(Le,{$clickable:!1,children:I})]}),y&&(0,e.jsxs)(Fe,{children:[(0,e.jsx)(De,{children:"Transaction hash"}),(0,e.jsxs)(wr,{children:["Copy this hash to view details about the transaction on a"," ",(0,e.jsx)("u",{children:(0,e.jsx)("a",{href:A,children:"block explorer"})}),"."]}),(0,e.jsxs)(Le,{$clickable:!0,onClick:async()=>{await navigator.clipboard.writeText(y),x(!0)},children:[y,(0,e.jsx)(Ar,{clicked:a})]})]}),!M&&(0,e.jsx)(br,{onClick:()=>u({resetNonce:!!y}),children:"Retry transaction"})]}),(0,e.jsx)(ve,{})]})},gr=d.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
`,fr=d.span`
  color: var(--privy-color-foreground);
  font-size: 1.125rem;
  font-weight: 500;
  line-height: 1.25rem; /* 111.111% */
  text-align: center;
  margin: 10px;
`,yr=d.span`
  margin-top: 4px;
  margin-bottom: 10px;
  color: var(--privy-color-foreground-3);
  text-align: center;

  font-size: 0.875rem;
  font-style: normal;
  font-weight: 400;
  line-height: 20px; /* 142.857% */
  letter-spacing: -0.008px;
`,vr=d.div`
  position: relative;
  width: 60px;
  height: 60px;
  margin: 10px;
  display: flex;
  justify-content: center;
  align-items: center;
`,xr=d(we)`
  position: absolute;
  width: 35px;
  height: 35px;
  color: var(--privy-color-error);
`,kr=d.div`
  position: absolute;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background-color: var(--privy-color-error);
  opacity: 0.1;
`,br=d(X)`
  && {
    margin-top: 24px;
  }
  transition:
    color 350ms ease,
    background-color 350ms ease;
`,De=d.span`
  width: 100%;
  text-align: left;
  font-size: 0.825rem;
  color: var(--privy-color-foreground);
  padding: 4px;
`,Fe=d.div`
  width: 100%;
  margin: 5px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
`,wr=d.text`
  position: relative;
  width: 100%;
  padding: 5px;
  font-size: 0.8rem;
  color: var(--privy-color-foreground-3);
  text-align: left;
  overflow-wrap: break-word;
`,Le=d.span`
  position: relative;
  width: 100%;
  background-color: var(--privy-color-background-2);
  padding: 8px 12px;
  border-radius: 10px;
  margin-top: 5px;
  font-size: 14px;
  color: var(--privy-color-foreground-3);
  text-align: left;
  overflow-wrap: break-word;
  ${s=>s.$clickable&&`cursor: pointer;
  transition: background-color 0.3s;
  padding-right: 45px;

  &:hover {
    background-color: var(--privy-color-foreground-4);
  }`}
`,Tr=d(be)`
  position: absolute;
  top: 13px;
  right: 13px;
  width: 24px;
  height: 24px;
`,Ir=d(ke)`
  position: absolute;
  top: 13px;
  right: 13px;
  width: 24px;
  height: 24px;
`,Ar=({clicked:s})=>(0,e.jsx)(s?Ir:Tr,{});export{an as a,ln as b,sn as c};
