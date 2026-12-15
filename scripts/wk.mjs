const pw = await import('file:///C:/Users/lrame/AppData/Roaming/npm/node_modules/playwright/index.mjs');
try { const b = await pw.webkit.launch(); console.log('webkit ok', b.version()); await b.close(); } catch(e){ console.log('no webkit', String(e).slice(0,200)); }
