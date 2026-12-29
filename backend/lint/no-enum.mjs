/**
 * Custom Oxlint rule banning TypeScript `enum` declarations in favor of
 * `as const` objects + derived union types.
 */
const noEnumRule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow TypeScript enum declarations; use const objects with `as const` instead.",
    },
    schema: [],
    messages: {
      noEnum:
        "TypeScript `enum` is disallowed; use a `const` object with `as const` and a derived union type instead.",
    },
  },
  create(context) {
    return {
      TSEnumDeclaration(node) {
        context.report({
          node,
          messageId: "noEnum",
        });
      },
    };
  },
};

export default {
  meta: {
    name: "project",
  },
  rules: {
    "no-enum": noEnumRule,
  },
};
