const { FlatCompat } = require("@eslint/eslintrc");

const compat = new FlatCompat({ baseDirectory: __dirname });
module.exports = [
	{ files: ["src/**/*.ts"] },
	...compat.config({
		extends: ["@akashic/eslint-config", "prettier"],
		plugins: ["prettier"],
		parserOptions: {
			project: "./tsconfig.json",
			sourceType: "module"
		},
		ignorePatterns: ["*.js", "**/*.d.ts"],
		rules: {
			// MZ reads plugin metadata from /*: and /*:ja comment headers.
			"spaced-comment": ["error", "always", { markers: ["/", ":", ":ja"] }],
			"@typescript-eslint/explicit-function-return-type": "off",
			"@typescript-eslint/naming-convention": [
				"error",
				{
					selector: ["variable", "function", "classProperty", "classMethod"],
					format: ["camelCase", "UPPER_CASE"],
					leadingUnderscore: "allow"
				},
				{
					selector: ["typeAlias", "interface"],
					format: ["PascalCase"]
				}
			]
		}
	})
];
