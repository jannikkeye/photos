import type { Plugin } from "@opencode-ai/plugin";

const SENSITIVE_PATTERNS = [
  /\.env($|\.)/, // .env, .env.local, .env.production, etc.
  /\.pem$/, // TLS/SSH private keys
  /\.key$/, // private key files
  /credentials/i, // credentials files
  /secret/i, // secret files
];

export const SensitiveFileProtection: Plugin = async () => {
  return {
    "tool.execute.before": async (input, output) => {
      if (input.tool !== "read") return;

      const filePath: string = output.args.filePath;
      const fileName = filePath.split("/").pop() ?? filePath;

      for (const pattern of SENSITIVE_PATTERNS) {
        if (pattern.test(fileName) || pattern.test(filePath)) {
          throw new Error(
            `Blocked: reading sensitive file "${filePath}" is not allowed. `
              + `Matched pattern: ${pattern}`,
          );
        }
      }
    },
  };
};
