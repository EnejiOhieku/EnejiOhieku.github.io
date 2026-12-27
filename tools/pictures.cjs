// Makes the still pictures of both 3D viewers, the sharing picture and the resume PDF from the built site.
// usage: node tools/pictures.cjs <built site folder> [resume]      (needs Playwright with Chromium)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const site = path.resolve(process.argv[2]), out = path.join(__dirname, '..', 'assets'), only = process.argv[3];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const server = http.createServer((q, s) => {
  let f = path.join(site, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html';
  if (!f.startsWith(site) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); s.end(fs.readFileSync(f));
});
server.listen(0, async () => {
  const at = `http://localhost:${server.address().port}`, browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const pdf = await browser.newPage(); await pdf.goto(`${at}/resume/`); await pdf.evaluate(() => document.fonts.ready);
  await pdf.pdf({ path: `${out}/resume/Eneji-Ohieku-Resume.pdf`, preferCSSPageSize: true, printBackground: true, tagged: true });
  if (only !== 'resume') {
    const page = await browser.newPage({ viewport: { width: 1400, height: 900 }, reducedMotion: 'reduce' });
    await page.goto(`${at}/projects/tarsus/`);
    for (const [name, sel, file, apart] of [['tarsus', '[data-robot]', 'tarsus-robot', 0], ['board', '[data-board]', 'tarsus-board', 0]]) {
      await page.locator(sel).scrollIntoViewIfNeeded(); await page.waitForSelector(`${sel}.is-ready`, { timeout: 60000 });
      const url = await page.evaluate(([name, sel, apart]) => {
        const v = document.querySelector(sel)[name], s = v.stage; s.visible = false; v.apart.goal = apart; s.renderer.setPixelRatio(1.4); s.resize(); s.onFrame(.02);
        s.renderer.render(s.scene, s.camera); return s.canvas.toDataURL('image/webp', .86);
      }, [name, sel, apart]);
      fs.writeFileSync(`${out}/images/${file}.webp`, Buffer.from(url.split(',')[1], 'base64'));
    }
  }
  if (only !== 'resume') {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
    await page.goto(at); await page.waitForSelector('.hero.is-ready', { timeout: 60000 });
    await page.addStyleTag({ content: '.top nav, .hero .actions, .hero-controls { display: none !important } .hero-text { min-height: 630px !important; padding-top: 120px !important }' });
    await page.waitForTimeout(1500); await page.screenshot({ path: `${out}/images/share.jpg`, type: 'jpeg', quality: 86 });
  }
  await browser.close(); server.close();
});
