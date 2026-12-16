const fs = require("fs"),
	ts = require("typescript"),
	Module = require("module"),
	path = require("path");
require.extensions[".ts"] = (mod, filename) => {
	mod._compile(
		ts.transpileModule(fs.readFileSync(filename, "utf8"), {
			compilerOptions: { target: ts.ScriptTarget.ES5, module: ts.ModuleKind.CommonJS },
		}).outputText,
		filename,
	);
};
const file = path.resolve(__dirname, "mz-runtime.test.cjs");
const compiled = ts.transpileModule(fs.readFileSync(file, "utf8"), {
	compilerOptions: { target: ts.ScriptTarget.ES5, module: ts.ModuleKind.CommonJS },
}).outputText;
const test = new Module(file, module);
test.filename = file;
test.paths = module.paths;
test._compile(compiled, file);
