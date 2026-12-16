// Adapt original plugin scripts without executing them during conversion.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createRequire } = require('node:module');

function convertPlugin(source, name, runtime) {
 const filename = name + '.js';
 new vm.Script(source, { filename }); // Syntax check only; never run editor scripts here.
 let ts;
 try { ts = createRequire(path.join(runtime, 'package.json'))('typescript'); }
 catch (_) { ts = require('typescript'); }
 const tree = ts.createSourceFile(filename, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
 const compilerOptions = {allowJs:true,noLib:true,noResolve:true,target:ts.ScriptTarget.Latest};
 const host = ts.createCompilerHost(compilerOptions);
 host.getSourceFile = file => file === filename ? tree : undefined;
 const checker = ts.createProgram([filename],compilerOptions,host).getTypeChecker();
 let prefix = '__akashicPlugin';
 while (source.includes(prefix)) prefix += '_';
 const scope = prefix + 'Scope', runtimeVar = prefix + 'Runtime';
 const ambient = new Set(('undefined NaN Infinity arguments Object Function Array Number BigInt Boolean String Symbol Date RegExp Error EvalError RangeError ReferenceError SyntaxError TypeError URIError AggregateError JSON Reflect Proxy Promise Map Set WeakMap WeakSet ArrayBuffer SharedArrayBuffer DataView Atomics Intl WebAssembly Uint8Array Uint8ClampedArray Uint16Array Uint32Array Int8Array Int16Array Int32Array Float32Array Float64Array BigInt64Array BigUint64Array parseInt parseFloat isNaN isFinite decodeURI decodeURIComponent encodeURI encodeURIComponent escape unescape console require module exports g document window globalThis XMLHttpRequest fetch PIXI eval setTimeout clearTimeout setInterval clearInterval performance navigator localStorage sessionStorage process Buffer').split(' '));
 const globals = new Map(), edits = [], warnings = new Set(), imageReferences = new Set();
 const imageFolders = {loadAnimation:'animations',loadBattleback1:'battlebacks1',loadBattleback2:'battlebacks2',loadEnemy:'enemies',loadCharacter:'characters',loadFace:'faces',loadParallax:'parallaxes',loadPicture:'pictures',loadSvActor:'sv_actors',loadSvEnemy:'sv_enemies',loadSystem:'system',loadTileset:'tilesets',loadTitle1:'titles1',loadTitle2:'titles2'};
 function binding(node, kind) {
  if (ts.isIdentifier(node)) globals.set(node.text, kind);
  else for (const element of node.elements) if (element.name) binding(element.name, kind);
 }
 for (const statement of tree.statements) {
  if (ts.isVariableStatement(statement)) {
   const kind = statement.declarationList.flags & ts.NodeFlags.Const ? 'const' : statement.declarationList.flags & ts.NodeFlags.Let ? 'let' : 'var';
   for (const declaration of statement.declarationList.declarations) binding(declaration.name, kind);
  } else if ((ts.isFunctionDeclaration(statement) || ts.isClassDeclaration(statement)) && statement.name) globals.set(statement.name.text, 'let');
 }
 function visit(node) {
  if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) && node.expression.expression.getText(tree) === 'ImageManager' && !checker.getSymbolAtLocation(node.expression.expression)) {
   const folder = imageFolders[node.expression.name.text], argument = node.arguments[0];
   if (folder && argument && ts.isStringLiteral(argument) && argument.text) imageReferences.add('img/' + folder + '/' + argument.text + '.png');
  }
  if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.EqualsToken && ts.isIdentifier(node.left) && /^(?:\$(?:game|data)|Game_|Scene_|Sprite_|Spriteset_|Window_|Bitmap$|Graphics$|.*Manager$)/.test(node.left.text)) warnings.add('Review replacement of runtime binding: ' + node.left.text);
  if (ts.isPropertyAccessExpression(node) && node.expression.getText(tree) === 'document' && node.name.text === 'currentScript') {
   edits.push([node.getStart(tree), node.end, '(' + JSON.stringify({src: 'js/plugins/' + encodeURIComponent(name) + '.js'}) + ')']);
   return;
  }
  if (ts.isIdentifier(node) && ['document', 'window', 'XMLHttpRequest', 'fetch', 'PIXI', 'eval'].includes(node.text)) warnings.add('Review browser/external API: ' + node.text);
  if (ts.isIdentifier(node) && (!ambient.has(node.text) || node.text === 'globalThis')) {
   const parent = node.parent;
   const propertyName = (ts.isBindingElement(parent) && parent.propertyName === node) || (ts.isPropertyAccessExpression(parent) && parent.name === node) ||
    ((ts.isPropertyAssignment(parent) || ts.isMethodDeclaration(parent) || ts.isGetAccessor(parent) || ts.isSetAccessor(parent) || ts.isPropertyDeclaration(parent)) && parent.name === node && !ts.isComputedPropertyName(parent.name));
   const label = ts.isLabeledStatement(parent) || ts.isBreakStatement(parent) || ts.isContinueStatement(parent);
   const shorthand = ts.isShorthandPropertyAssignment(parent);
   const symbol = shorthand ? checker.getShorthandAssignmentValueSymbol(parent) : checker.getSymbolAtLocation(node);
   const unknownAssignment = ts.isBinaryExpression(parent) && parent.left === node && parent.operatorToken.kind === ts.SyntaxKind.EqualsToken;
   // TypeScript treats globalThis.foo = ... in JS as an expando declaration
   // on the identifier. A parameter or local variable still shadows globalThis.
   const unbound = !symbol || (node.text === 'globalThis' && !symbol.declarations?.some(d => !ts.isIdentifier(d)));
   if (!propertyName && !label && unbound && !unknownAssignment) edits.push([node.getStart(tree),node.end,(shorthand ? node.text + ': ' : '') + scope + '[' + JSON.stringify(node.text) + ']']);
  }
  ts.forEachChild(node, visit);
 }
 visit(tree);
 for (const [start,end,value] of edits.sort((a,b) => b[0]-a[0])) source = source.slice(0,start) + value + source.slice(end);
 const directiveList = [];
 for (const statement of tree.statements) {
  if (!ts.isExpressionStatement(statement) || !ts.isStringLiteral(statement.expression)) break;
  directiveList.push(JSON.stringify(statement.expression.text) + ';');
 }
 const directives = directiveList.join('\n');
 const seed = [...globals].filter(([,kind]) => kind === 'var').map(([key]) => `var ${key} = ${scope}[${JSON.stringify(key)}];`).join('\n');
 const expose = [...globals].map(([key,kind]) => `Object.defineProperty(${scope}, ${JSON.stringify(key)}, {configurable:true, enumerable:true, get:function(){return ${key};}${kind === 'const' ? '' : ', set:function(value){' + key + '=value;}'} });`).join('\n');
 const code = `// Generated MZ plugin adapter: ${JSON.stringify(name)}\n` +
  `var ${runtimeVar} = require("../");\nvar ${scope} = ${runtimeVar}.PluginManager.createScriptScope(${runtimeVar});\n` +
  `(function() {\n${directives}\n${seed}\n${source}\n${expose}\n}).call(${scope});\n` +
  (name === "RogueHUD" ? `${runtimeVar}.installRogueHudRendering(${scope}["globalThis"].Scene_Rogue);\n` : "");
 new vm.Script('"use strict";\n' + code, {filename});
 return {code, warnings: [...warnings], imageReferences: [...imageReferences]};
}

function planPlugins(plugins, input, runtime, blockers, warnings) {
 return plugins.filter(p => p.status).map(plugin => {
  const name = plugin.name;
  if (fs.existsSync(path.join(runtime,'src/tkool/plugins',name+'.ts')) || fs.existsSync(path.join(runtime,'script/tkool/plugins',name+'.js'))) return {name, mode:'runtime'};
  const file = path.join(input,'js/plugins',name+'.js');
  try {
   const result = convertPlugin(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''),name,runtime);
   warnings.push('Generated plugin adapter: ' + name + '; verify behavior in sandbox.');
   warnings.push(...result.warnings.map(w => name + ': ' + w));
   return {name, mode:'generated', ...result};
  } catch (error) {
   blockers.push('Cannot convert active plugin ' + name + ': ' + error.message);
   return {name, mode:'failed'};
  }
 });
}
module.exports = {convertPlugin, planPlugins};
