const fs=require('node:fs'),path=require('node:path');
const root=path.resolve('samples/cheat-skill-dungeon');
const expected=JSON.parse(fs.readFileSync(path.join(root,'tools/used-assets.json'),'utf8'));
const missing=expected.filter(name=>!fs.existsSync(path.join(root,name)));
const result={expectedCount:expected.length,missingCount:missing.length,missing,sourceModified:false};
fs.writeFileSync('reports/output_dungeon-asset-audit.json',JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({expectedCount:expected.length,missingCount:missing.length,firstMissing:missing.slice(0,8)},null,2));
