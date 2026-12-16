const { convert } = require('../../../skills/convert-tkoolmz-nicolive/scripts/convert.cjs');
convert({ input: 'Project_Sample_Battle', runtime: '.', output: 'dist/Project_Sample_Battle_nicolive', 'omit-effekseer': true })
 .catch(error => { console.error(error.message); process.exitCode = 1; });
