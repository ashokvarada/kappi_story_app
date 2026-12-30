const fs = require('fs');
let code = fs.readFileSync('app/src/main/assets/web/assets/index-CPD3zoLH.js', 'utf8');

// 1. Remove the skip IIFE from gt component
let idx = code.indexOf('_fc>=3');
if (idx !== -1) {
    let startIdx = code.lastIndexOf('function(){', idx);
    let endIdx = code.indexOf('}()', idx) + 2;
    if (code[startIdx - 1] === ',') {
        startIdx--;
    }
    code = code.substring(0, startIdx) + code.substring(endIdx);
    console.log('Successfully removed skip snippet from gt');
} else {
    console.log('_fc>=3 not found');
}

// 2. Insert the skip option in main.tsx right after gt call
let gtCallIdx = code.indexOf('onSkipLevel:qe},void 0,!1');
if (gtCallIdx !== -1) {
    let insertIdx = code.indexOf('},this)', gtCallIdx) + 7;
    let skipJsx = `,!S&&r.status!==\"won\"&&((r?.failCounts&&r.failCounts[T.id])||0)>=3&&!d&&!m&&!g&&L.jsxDEV(\`div\`,{className:\`pointer-events-auto absolute right-4 bottom-4 sm:right-6 sm:bottom-6 z-30 hud-reveal flex items-center gap-3 bg-transparent border-0 shadow-none\`,children:[L.jsxDEV(\`div\`,{className:\`flex flex-col text-right pr-0.5\`,children:[L.jsxDEV(\`div\`,{className:\`flex items-center justify-end gap-1.5\`,children:[L.jsxDEV(\`span\`,{className:\`h-1.5 w-1.5 rounded-full bg-[#f5d08a] shadow-[0_0_6px_#f5d08a]\`},void 0,!1,{fileName:ib,lineNumber:515,columnNumber:15},this),L.jsxDEV(\`span\`,{className:\`text-[9.5px] font-medium tracking-[0.2em] uppercase text-[#e8be70]\`,children:[\`Tried \`,((r?.failCounts&&r.failCounts[T.id])||0),\` times\`]},void 0,!0,{fileName:ib,lineNumber:516,columnNumber:15},this)]},void 0,!0,{fileName:ib,lineNumber:514,columnNumber:13},this),L.jsxDEV(\`span\`,{className:\`text-[10px] font-light tracking-[0.14em] uppercase text-[#f7e7cb]/75\`,children:\`Skip this level?\`},void 0,!1,{fileName:ib,lineNumber:517,columnNumber:13},this)]},void 0,!0,{fileName:ib,lineNumber:513,columnNumber:11},this),L.jsxDEV(\`button\`,{type:\`button\`,onClick:qe,className:\`inline-flex h-11 items-center gap-1.5 rounded-xl border border-[#f5d08a]/80 bg-[#f5d08a]/18 px-3.5 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#fff9ee] transition-all hover:bg-[#f5d08a] hover:text-[#1e130f] active:scale-95 cursor-pointer whitespace-nowrap shadow-[0_2px_8px_rgba(0,0,0,0.35)]\`,children:[L.jsxDEV(\`span\`,{children:\`Skip\`},void 0,!1,{fileName:ib,lineNumber:520,columnNumber:15},this),L.jsxDEV(\`span\`,{\"aria-hidden\":true,className:\`text-[13px] leading-none\`,children:\`⏭\`},void 0,!1,{fileName:ib,lineNumber:521,columnNumber:15},this)]},void 0,!0,{fileName:ib,lineNumber:518,columnNumber:11},this)]},void 0,!0,{fileName:ib,lineNumber:512,columnNumber:9},this)`;

    code = code.substring(0, insertIdx) + skipJsx + code.substring(insertIdx);
    console.log('Successfully inserted skip JSX into main.tsx');
} else {
    console.log('gt call not found');
}

fs.writeFileSync('app/src/main/assets/web/assets/index-CPD3zoLH.js', code, 'utf8');
