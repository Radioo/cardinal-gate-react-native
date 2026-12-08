const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");

const noComments = {
    meta: {
        type: "suggestion",
        messages: { comment: "Comments are not allowed in this project." },
        schema: [],
    },
    create(context) {
        return {
            Program() {
                for (const comment of context.sourceCode.getAllComments()) {
                    if (comment.type === "Shebang") continue;
                    if (comment.type === "Line" && /^\/\s*<reference\b/.test(comment.value)) continue;
                    context.report({ loc: comment.loc, messageId: "comment" });
                }
            },
        };
    },
};

module.exports = defineConfig([
    expoConfig,
    {
        ignores: ["dist/**", "coverage/**", "android/**", "ios/**", ".expo/**", ".desloppify/**", "expo-env.d.ts", "modules/*/android/build/**"],
    },
    {
        plugins: { project: { rules: { "no-comments": noComments } } },
        rules: {
            quotes: ["error", "double", { avoidEscape: true, allowTemplateLiterals: true }],
            "project/no-comments": "error",
        },
    },
    {
        files: ["__tests__/**", "modules/expo-material-you/src/index.ts"],
        rules: {
            "@typescript-eslint/no-require-imports": "off",
            "react/display-name": "off",
        },
    },
    {
        files: ["components/ui/**"],
        rules: {
            quotes: "off",
        },
    },
]);
