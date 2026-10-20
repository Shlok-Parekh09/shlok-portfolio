import fs from 'node:fs';
const filename=new URL('../public/config.json',import.meta.url);
const config=JSON.parse(fs.readFileSync(filename,'utf8'));
const asset=config.assets['901002'];
if(!asset||asset.type!=='texture')throw new Error('Expected project texture 901002');
asset.name='custbuds';
asset.file.url='portfolio/projects/3.ai_based_crm.png';
asset.file.filename='3.ai_based_crm.png';
asset.file.size=fs.statSync(new URL('../public/portfolio/projects/3.ai_based_crm.png',import.meta.url)).size;
// The old hash describes the Matrix image, not the replacement.
delete asset.file.hash;
fs.writeFileSync(filename,JSON.stringify(config));
