const path = require('path'), { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox'] });
  const pg = await b.newPage();
  await pg.goto('file://' + path.resolve(process.argv[2]));
  await pg.pdf({
    path: process.argv[3], format: 'A4', printBackground: true,
    margin: { top: '20mm', bottom: '22mm', left: '18mm', right: '18mm' },
    displayHeaderFooter: true,
    headerTemplate: '<div></div>',
    footerTemplate: '<div style="width:100%;text-align:center;' +
      "font-family:'IPAPGothic',sans-serif;font-size:8.5pt;color:#555;" +
      'letter-spacing:0.14em;">OLD ORDER ｜ Internal Use Only</div>'
  });
  await b.close();
  console.log('生成:', process.argv[3]);
})();
