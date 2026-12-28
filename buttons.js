'use strict';
// BIG PAD: large round Shoot and Dunk bottom right, dribble moves in a tidy grid above them
addEventListener('DOMContentLoaded',()=>{
const P='html body #pad',B=P+' button',css=document.createElement('style');
css.textContent=`
${P}{position:fixed!important;left:auto!important;top:auto!important;right:calc(env(safe-area-inset-right,0px) + 10px)!important;bottom:calc(env(safe-area-inset-bottom,0px) + 34px)!important;width:264px!important;height:auto!important;display:flex!important;flex-wrap:wrap;justify-content:flex-end;align-items:flex-end;gap:6px!important;margin:0;padding:0;background:none;pointer-events:none}
${P}::before{content:'';order:2;flex-basis:100%;height:2px}
${B}{position:static!important;order:1;margin:0!important;width:61px!important;height:52px!important;min-width:0;padding:0 2px!important;border:2px solid #fff9!important;border-radius:16px!important;background:#10162ab3!important;color:#fff!important;font:800 12px/1.1 system-ui!important;pointer-events:auto;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
${B}.pick{order:0;height:30px!important;border-style:dashed!important;font-size:11px!important}
${B}[data-a=dunk]{order:3;width:112px!important;height:112px!important;border-radius:50%!important;border:4px solid #b79cff!important;background:#4a2a9ad9!important;font-size:22px!important}
${B}[data-a=shoot]{order:4;width:142px!important;height:142px!important;border-radius:50%!important;border:5px solid #ffb06a!important;background:#d8581ad9!important;font-size:28px!important}
${B}:active{transform:scale(.93);filter:brightness(1.5)}
@media (max-height:500px){${P}{bottom:calc(env(safe-area-inset-bottom,0px) + 14px)!important}${B}{height:40px!important}${B}[data-a=dunk]{width:92px!important;height:92px!important}${B}[data-a=shoot]{width:118px!important;height:118px!important}}`;
document.head.append(css);
});
