const path = require('path'), { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox'] });
  const pg = await b.newPage();
  await pg.goto('file://' + path.resolve(process.argv[2]));
  await pg.pdf({ path: process.argv[3], format: 'A4', printBackground: true,
    margin: { top: '16mm', bottom: '16mm', left: '14mm', right: '14mm' } });
  await b.close();
  console.log('生成:', process.argv[3]);
})();
