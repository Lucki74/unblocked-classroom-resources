import { chromium } from 'file:///C:/Users/lrame/AppData/Roaming/npm/node_modules/playwright/index.mjs';
const b = await chromium.launch();
for (const s of ['dark','light']) { const p = await b.newPage({ viewport:{width:1280,height:820}, colorScheme:s, deviceScaleFactor:2 });
await p.goto('file:///D:/LEXAR/dev%20projects/ublck-clsrm-res-wt-overhaul/design/icons/index.html'); await p.waitForTimeout(400);
await p.screenshot({ path:`C:/Users/lrame/AppData/Local/Temp/claude/s/508515448303/scratchpad/icons-${s}.png`, fullPage:true }); }
await b.close();
