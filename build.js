// Empaqueta el prototipo en un único HTML (kickon-prototipo.html) para publicarlo o abrirlo sin servidor.
const fs = require('fs'), p = (f) => fs.readFileSync(__dirname + '/' + f, 'utf8');
const css = [p('tokens.css'), p('base.css'), p('app.css').replace(/@import url\("\.\/(tokens|base)\.css"\);\n?/g, '')].join('\n');
let html = p('index.html')
  .replace('<link rel="stylesheet" href="app.css">', () => `<style>\n${css}\n</style>`)
  .replace('src="logo-kickon.png?v=2"', () => 'src="data:image/png;base64,' + fs.readFileSync(__dirname + '/logo-kickon.png').toString('base64') + '"')
  .replace('<script src="app.js"></script>', () => `<script>\n${p('app.js')}\n</script>`);
// Las fotos de ejemplo van dentro del HTML
for (const f of fs.readdirSync(__dirname + '/img')) html = html.split('img/' + f).join('data:image/jpeg;base64,' + fs.readFileSync(__dirname + '/img/' + f).toString('base64'));
fs.mkdirSync(__dirname + '/dist', { recursive: true });
fs.writeFileSync(__dirname + '/dist/index.html', html);
console.log('dist/index.html', html.length);
