import type { Plugin } from "@opencode-ai/plugin";

const BLOCKED_GIT_SUBCOMMANDS = [
  "push",
  "merge",
  "rebase",
];

const GIT_COMMAND_REGEX = new RegExp(
  `\\bgit\\b[^;|&]*\\b(${BLOCKED_GIT_SUBCOMMANDS.join("|")})\\b`,
);

export const GitGuard: Plugin = async () => {
  return {
    "tool.execute.before": async (input, output) => {
      if (input.tool !== "bash") return;

      const command: string = output.args.command;
      const match = command.match(GIT_COMMAND_REGEX);

      if (match) {
        throw new Error(
          `Blocked: "git ${match[1]}" is not allowed. `
            + `Remote-changing git commands (${
              BLOCKED_GIT_SUBCOMMANDS.join(", ")
            }) are prohibited by the git-guard plugin.`,
        );
      }
    },
  };
};
