const fs = require('node:fs');
const files = fs.readFileSync('stock.js','utf8').match(/assets\/[0-9]+\.(?:webp|jpeg)/g);
const images = files.map(path=>'data:image/'+path.split('.').pop()+';base64,'+fs.readFileSync(path).toString('base64'));
fs.writeFileSync('photos.js','const photos='+JSON.stringify(images)+';');
