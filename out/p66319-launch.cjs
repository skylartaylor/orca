const __importMetaUrl=require('url').pathToFileURL(__filename).href;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// entries/launch.ts
var launch_exports = {};
__export(launch_exports, {
  buildAgentStartupPlan: () => buildAgentStartupPlan,
  buildWindowsPowerShellSpawnAttempts: () => buildWindowsPowerShellSpawnAttempts,
  createSequencedSetupAgentCommands: () => createSequencedSetupAgentCommands,
  quotePowerShellLiteral: () => quotePowerShellLiteral,
  tokenizeStartupCommand: () => tokenizeStartupCommand
});
module.exports = __toCommonJS(launch_exports);

// trees/p66319/src/shared/app-lifecycle/app-environment.ts
var SLOT = /* @__PURE__ */ Symbol.for("orca.host.appEnvironment");
function slot() {
  return globalThis;
}
function read() {
  return slot()[SLOT] ?? null;
}
function hasAppEnvironment() {
  return read() !== null;
}
function getAppEnvironment() {
  const current = read();
  if (!current) {
    throw new Error(
      "AppEnvironment not initialized \u2014 call setAppEnvironment() during startup before resolving app paths"
    );
  }
  return current;
}

// trees/p66319/src/shared/cli/orca-cli-command-name.ts
function getOrcaCliCommandNameForPlatform(platform) {
  if (platform === "linux") {
    return "orca-ide";
  }
  if (platform === "win32") {
    return "orca.cmd";
  }
  return "orca";
}
function skipsLinuxOrcaCliRename(isRemote) {
  if (isRemote) {
    return true;
  }
  const launcher = hasAppEnvironment() ? getAppEnvironment().getCliLauncherPath?.() : null;
  return launcher?.endsWith("/orca") ?? false;
}

// trees/p66319/src/shared/agent-status/process/minimax-code-non-interactive-command.ts
var ONE_SHOT_SUBCOMMANDS = /* @__PURE__ */ new Set([
  "exec",
  "acp",
  "app-server",
  "app",
  "ppt",
  "login",
  "logout",
  "update",
  "help"
]);
var TUI_OR_CHILD_SUBCOMMANDS = /* @__PURE__ */ new Set(["provider", "plugin", "mcp"]);
var MINIMAX_CODE_SUBCOMMANDS = [
  ...ONE_SHOT_SUBCOMMANDS,
  ...TUI_OR_CHILD_SUBCOMMANDS,
  "init"
];

// trees/p66319/src/shared/agent-launch/catalog/tui-agent-config.ts
function resolveTuiAgentConfig(source) {
  return {
    ...source,
    launchCmd: source.launchCmd ?? source.detectCmd,
    expectedProcess: source.expectedProcess ?? source.detectCmd
  };
}
var TUI_AGENT_CONFIG_SOURCE = {
  claude: {
    detectCmd: "claude",
    promptInjectionMode: "argv",
    // Why: a trailing `--disallowedTools Agent` or `--debug` default arg would take the prompt as its value (#48072).
    argvPromptSeparator: "--",
    pasteNeedsTypedRequest: true,
    // Native --prefill avoids paste-after-ready races (https://github.com/stablyai/orca/pull/926).
    draftPromptFlag: "--prefill",
    preflightTrust: "claude",
    // Why: CLAUDE_CODE_DISABLE_TERMINAL_TITLE drops the `✳` title tui-idle waits on (#22655).
    draftPasteReadySignal: "claude-composer-prompt",
    workerStartReadsComposerMarker: true,
    // Why: Claude decodes CSI-u Ctrl+Enter on local ConPTY; CR made a remapped ctrl+enter act as Enter (#29711).
    ctrlEnterEncoding: "csi-u",
    // Why: mitigation for Claude Code reading CSI 3;5~ as Delete, even in kitty mode; \ed deletes the next word (#65693).
    ctrlDeleteEncoding: "esc-d"
  },
  "claude-agent-teams": {
    // This launch mode uses Orca’s CLI wrapper rather than a separate agent binary.
    detectCmd: "orca",
    detectCmdAliases: ["orca-dev", "orca-ide"],
    // Orca’s always-present shim alone must not report installed Agent Teams without Claude.
    detectRequiredCommands: ["claude"],
    // Windows/WSL use Claude’s in-process fallback, not this native-pane/tmux wrapper.
    detectUnsupportedRuntimes: ["win32", "wsl"],
    launchCmd: "orca claude-teams",
    launchCmdByPlatform: {
      linux: `${getOrcaCliCommandNameForPlatform("linux")} claude-teams`,
      win32: `${getOrcaCliCommandNameForPlatform("win32")} claude-teams`
    },
    expectedProcess: "claude",
    promptInjectionMode: "stdin-after-start",
    pasteNeedsTypedRequest: true,
    preflightTrust: "claude",
    draftPasteReadySignal: "claude-composer-prompt",
    workerStartReadsComposerMarker: true,
    // Why: runs the same Claude binary, so Ctrl+Enter and Ctrl+Delete must match `claude`.
    ctrlEnterEncoding: "csi-u",
    ctrlDeleteEncoding: "esc-d"
  },
  // Why: their commander parsers read a dash-leading prompt (`- [ ] fix …`) as an unknown option.
  // prettier-ignore
  codebuddy: { detectCmd: "codebuddy", detectCmdAliases: ["cbc"], promptInjectionMode: "argv", argvPromptSeparator: "--" },
  // prettier-ignore
  openclaude: { detectCmd: "openclaude", promptInjectionMode: "argv", argvPromptSeparator: "--", draftPromptFlag: "--prefill" },
  codex: {
    detectCmd: "codex",
    promptInjectionMode: "argv",
    // Why: without it clap reads `- [ ] …`/`-zz` as flags, `exec`/`help` as subcommands, and a trailing `--image` takes the prompt.
    argvPromptSeparator: "--",
    windowsInputRecordPasteNewline: "alt-enter",
    preflightTrust: "codex",
    draftPasteReadySignal: "codex-composer-prompt",
    draftPasteReadyTimeoutMs: 2e4,
    submitRetryDelayMs: 1200
  },
  autohand: { detectCmd: "autohand", promptInjectionMode: "stdin-after-start" },
  ante: {
    detectCmd: "ante",
    // Why: `ante --prompt` is headless (runs once and exits), so launch the bare TUI and inject after startup.
    promptInjectionMode: "stdin-after-start"
  },
  trae: {
    // Use TRAE CN’s unique traecli alias; unrelated bytedance/trae-agent also installs trae-cli.
    detectCmd: "traecli",
    promptInjectionMode: "argv",
    // Cobra’s -- stops subcommands and flags from consuming prompt text such as help/config/-….
    argvPromptSeparator: "--"
  },
  opencode: {
    detectCmd: "opencode",
    promptInjectionMode: "flag-prompt",
    // Why: opencode enables bracketed paste before its composer mounts; wait for the post-\x1b[?2004h show-cursor so paste lands.
    draftPasteReadySignal: "render-cursor-after-bracketed-paste",
    // OpenCode 2 renders input before loading its agent list; only the later agent/model row proves submit readiness.
    submitPasteReadySignal: "opencode-agent-row",
    // Two Windows ConPTY hosts enabled paste at ~4.8s and composer readiness at ~10s; the 8s default pasted blind. Signals arrived reliably (#22479).
    draftPasteReadyTimeoutMs: 2e4,
    // Why: OpenCode inserts a paste asynchronously and drops an Enter that beats it, leaving `[Pasted ~N lines]` held (#45760).
    // One retry: the paste lands well within the first recheck; a refusal after that is OpenCode's own (no model).
    submitRetryBudgetMs: 1e3,
    // Why: OpenCode decodes CSI-u Ctrl+Enter without local ConPTY kitty negotiation (#25372).
    ctrlEnterEncoding: "csi-u",
    // Why: OpenCode binds Home/End to first/last message and Ctrl+A/E to input line start/end.
    kittyCmdArrowEncoding: "ctrl-a-e",
    composerReadyCaptures: [
      "opencode-1-18-32-timed-boot-slow",
      "opencode-1-18-32-timed-boot-hidden-pane",
      "opencode-1-18-32-timed-first-launch",
      "opencode-cmd-2-0-21-timed-warm-server"
    ]
  },
  opencode2: {
    detectCmd: "opencode2",
    // The private server inherits this pane's hook endpoint and identity.
    launchCmd: "opencode2 --standalone",
    promptInjectionMode: "flag-prompt",
    draftPasteReadySignal: "render-cursor-after-bracketed-paste",
    submitPasteReadySignal: "opencode-agent-row",
    draftPasteReadyTimeoutMs: 2e4,
    submitRetryBudgetMs: 1e3,
    kittyCmdArrowEncoding: "ctrl-a-e",
    composerReadyCaptures: [
      "opencode-2-0-18-timed-boot-hidden-pane",
      "opencode-2-0-21-timed-cold-standalone",
      "opencode-2-0-21-timed-cold-standalone-hidden-pane",
      "opencode-2-0-21-timed-natural-load-enter-dropped",
      "opencode-2-0-14-timed-cold-standalone"
    ]
  },
  "mimo-code": {
    detectCmd: "mimo",
    promptInjectionMode: "flag-prompt",
    // Mirror OpenCode’s cursor gate by parity; MiMo startup has not been separately validated.
    draftPasteReadySignal: "render-cursor-after-bracketed-paste"
  },
  // Why: the CLI sets process.title to minimax-code; `--` keeps multi-word prompts positional, but a bare subcommand name still dispatches.
  // prettier-ignore
  "minimax-code": { detectCmd: "mcode", expectedProcess: "minimax-code", promptInjectionMode: "argv", argvPromptSeparator: "--", argvReservedPrompts: MINIMAX_CODE_SUBCOMMANDS },
  pi: {
    detectCmd: "pi",
    promptInjectionMode: "argv",
    // Why: Pi rejects an unknown `-x` and reads `--word` as an extension flag; `--` ends options (pi 0.84.3+).
    argvPromptSeparator: "--",
    // Why: Pi 0.84.2 and older read `--` as a flag and eat the prompt, so plain prompts keep their old launch.
    argvPromptSeparatorDashPromptsOnly: true,
    // Pi has no prefill flag; the managed extension seeds env to avoid its long startup paste race.
    draftPromptEnvVar: "ORCA_PI_PREFILL",
    // Why: until startup finishes, Pi puts a submitted prompt back in its editor, so an early Enter left the dispatch unsent (#54065).
    submitRetryBudgetMs: 2e4,
    // Why: Pi decodes CSI-u; Esc+CR submits after tool subprocesses reset live KKP state (#9703).
    windowsShiftEnterEncoding: "csi-u"
  },
  omp: {
    detectCmd: "omp",
    promptInjectionMode: "argv",
    argvPromptSeparator: "--",
    draftPromptEnvVar: "ORCA_OMP_PREFILL",
    // Why: while OMP starts it takes a pasted prompt but not the Enter written with it, so the prompt stays in its editor.
    submitRetryBudgetMs: 2e4,
    // OMP embeds Pi’s CSI-u reader; preserve newline encoding after live Kitty state resets.
    windowsShiftEnterEncoding: "csi-u"
  },
  "prime-agent": {
    detectCmd: "prime-agent",
    promptInjectionMode: "argv",
    // -- forces all later arguments to be messages instead of Prime Agent subcommands/flags.
    argvPromptSeparator: "--",
    // Prime Agent embeds Pi’s CSI-u reader.
    windowsShiftEnterEncoding: "csi-u"
  },
  qoder: {
    detectCmd: "qodercli",
    // The documented `qoder` dispatcher still launches the legacy CLI binary.
    detectCmdAliases: ["qoder"],
    promptInjectionMode: "flag-prompt-interactive",
    preflightTrust: "qoder"
  },
  "qoder-cn": {
    detectCmd: "qoderclicn",
    detectCmdAliases: ["qodercn"],
    promptInjectionMode: "flag-prompt-interactive",
    preflightTrust: "qoder-cn"
  },
  gemini: { detectCmd: "gemini", promptInjectionMode: "flag-prompt-interactive" },
  antigravity: {
    detectCmd: "agy",
    promptInjectionMode: "flag-prompt-interactive",
    // Antigravity trust is exact-path, so every child workspace can show a menu that consumes paste; pre-write trust (agent-trust-presets.ts).
    preflightTrust: "antigravity",
    // The shell's own 2004h armed the quiet window, so a slow agy start got the paste in cooked mode (#18088).
    draftPasteReadySignal: "antigravity-composer-prompt",
    draftPasteReadyTimeoutMs: 2e4,
    // agy 1.2.x expands collapsed multiline pastes over seconds; byte ingest finishing does not prove submit readiness.
    submitLineSettleMsPerLine: 45,
    suppressOscColorQueryReplies: true
  },
  aider: { detectCmd: "aider", promptInjectionMode: "stdin-after-start" },
  goose: {
    detectCmd: "goose",
    promptInjectionMode: "stdin-after-start"
  },
  amp: {
    detectCmd: "amp",
    promptInjectionMode: "stdin-after-start"
  },
  kilo: {
    detectCmd: "kilo",
    promptInjectionMode: "stdin-after-start"
  },
  kiro: {
    // The installer ships kiro-cli; preserve kiro as the stored preference ID.
    detectCmd: "kiro-cli",
    // Kiro trust flags belong to chat, not the top-level command.
    launchCmd: "kiro-cli chat --tui",
    promptInjectionMode: "stdin-after-start"
  },
  crush: {
    detectCmd: "crush",
    promptInjectionMode: "stdin-after-start"
  },
  aug: {
    // The package installs auggie; preserve aug as the stored preference ID.
    detectCmd: "auggie",
    promptInjectionMode: "stdin-after-start"
  },
  cline: { detectCmd: "cline", promptInjectionMode: "stdin-after-start" },
  freebuff: {
    detectCmd: "freebuff",
    promptInjectionMode: "stdin-after-start"
  },
  codebuff: {
    detectCmd: "codebuff",
    promptInjectionMode: "stdin-after-start"
  },
  "command-code": {
    // Avoid cmd alias detection colliding with Windows cmd.exe.
    detectCmd: "command-code",
    // Why: `--trust` skips the first-run trust prompt so it doesn't consume the task text.
    launchCmd: "command-code --trust",
    promptInjectionMode: "argv",
    // Why: its parser allows unknown options, but a prompt starting with one of its own flags is read as that flag.
    argvPromptSeparator: "--"
  },
  continue: {
    // Use the actual cn binary; continue resolves to a shell keyword.
    detectCmd: "cn",
    promptInjectionMode: "stdin-after-start"
  },
  cursor: {
    detectCmd: "cursor-agent",
    promptInjectionMode: "argv",
    argvPromptSeparator: "--",
    // Why: first-launch trust menu swallows the bracketed paste; pre-write the .workspace-trusted marker so it skips (agent-trust-presets.ts).
    preflightTrust: "cursor",
    // Why: a busy Cursor can read the paste only after Enter (0.8-1.4 s late on macOS) and keep `[Pasted text #N +M lines]` held (#20695).
    submitRetryBudgetMs: 3e3
  },
  droid: {
    detectCmd: "droid",
    promptInjectionMode: "argv",
    // Why: Droid decodes CSI-u on Windows; the legacy Esc+CR fallback reads as Enter and submits instead of newline.
    windowsShiftEnterEncoding: "csi-u",
    ctrlEnterEncoding: "csi-u"
  },
  kimi: {
    preflightTrust: "kimi",
    // The kimi launcher runs as kimi-code; recognize the alias for reuse and dispatch --inject.
    detectCmd: "kimi",
    detectCmdAliases: ["kimi-code"],
    promptInjectionMode: "stdin-after-start"
  },
  "mistral-vibe": {
    // Installers expose vibe; keep mistral-vibe for wrapped installs.
    detectCmd: "vibe",
    detectCmdAliases: ["mistral-vibe"],
    promptInjectionMode: "stdin-after-start"
  },
  // Qwen 0.24.7 drops Enter for 500ms after paste on Windows/Node <20; delayed retry is harmless if the first submit landed.
  // prettier-ignore
  "qwen-code": { detectCmd: "qwen", promptInjectionMode: "stdin-after-start", preflightTrust: "qwen-code", submitRetryDelayMs: 1200 },
  rovo: {
    // Rovo is an acli subcommand; passing an instruction there would run one-shot.
    detectCmd: "acli",
    launchCmd: "acli rovodev run",
    promptInjectionMode: "stdin-after-start"
  },
  hermes: {
    detectCmd: "hermes",
    // Bare hermes opens the classic REPL; --tui selects the hosted full-screen interface.
    launchCmd: "hermes --tui",
    // Why: Hermes delivers the prompt via its startup-query contract, submitting only after the composer is ready.
    promptInjectionMode: "hermes-query"
  },
  // prettier-ignore
  openclaw: { detectCmd: "openclaw", promptInjectionMode: "stdin-after-start" },
  copilot: {
    detectCmd: "copilot",
    // Why: `--prompt` exits on completion (kills the hosted session); `-i/--interactive` keeps it interactive.
    promptInjectionMode: "flag-interactive",
    // Why: first-launch trust menu swallows the bracketed paste; pre-write trust so it skips (see agent-trust-presets.ts).
    preflightTrust: "copilot",
    draftPasteReadySignal: "copilot-composer-prompt",
    // Why: org-managed Copilot accounts reject early Enter while policy loads, holding [Paste #1 - N lines] (#44248).
    submitRetryBudgetMs: 15e3
  },
  grok: {
    detectCmd: "grok",
    // Why: argv (grok takes a positional prompt) so multi-line/special-char text isn't mangled as raw PTY keystrokes.
    promptInjectionMode: "argv",
    // Why: separator so prompts like `help`/`--version` aren't parsed as Grok CLI syntax.
    argvPromptSeparator: "--",
    // Grok’s shimmering logo never satisfies render quiet; its composer glyph arrives around 0.6s instead of the 8s timeout.
    draftPasteReadySignal: "grok-composer-prompt",
    ctrlEnterEncoding: "csi-u"
  },
  muse: {
    detectCmd: "muse",
    launchCmd: "muse --trust-workspace",
    // Muse 1.3 treats subcommand-shaped prompts as commands even after `--`.
    promptInjectionMode: "stdin-after-start",
    // Why: Windows Muse reads console input records (crossterm), so an Enter landing mid-paste stays in its draft (#43126).
    windowsInputRecordPasteNewline: "alt-enter"
  },
  dsh: {
    detectCmd: "dsh-tui",
    detectCmdAliases: ["dst"],
    detectRequiredCommands: ["dsh"],
    // A first bare launch opens the session browser instead of the composer.
    launchCmd: "dsh-tui .",
    expectedProcess: "dsh",
    promptInjectionMode: "stdin-after-start",
    // The whale intro keeps repainting behind the ready composer.
    draftPasteReadySignal: "dsh-composer-prompt",
    // Why: dsh-tui's launchpad (0.17) and chat composer (0.20) refuse Enter, keeping the draft,
    // until its session is ready (1-24 s).
    submitRetryDelayMs: 1e3,
    submitRetryBudgetMs: 3e4
  },
  zcode: {
    detectCmd: "zcode",
    // ZCode sets process.title to zcode-cli; matching only its zcode launch name would reject dispatch as no_agent_detected.
    expectedProcess: "zcode-cli",
    // ZCode treats positional text as subcommands and -p is headless; inject into the running TUI.
    promptInjectionMode: "stdin-after-start",
    // Its banner animates indefinitely; wait for the input box corner instead of render quiet.
    draftPasteReadySignal: "zcode-composer-prompt",
    composerReadyCaptures: ["zcode-composer-ready", "zcode-app-cli-composer-ready"]
  },
  // Why: stdin-after-start's follow-up wrote before Devin's input loop existed (#26302); `devin -- <prompt>` submits reliably.
  // prettier-ignore
  devin: { detectCmd: "devin", promptInjectionMode: "argv", argvPromptSeparator: "--" },
  // prettier-ignore
  jcode: { detectCmd: "jcode", launchCmd: "jcode", expectedProcess: "jcode", promptInjectionMode: "stdin-after-start", suppressOscColorQueryReplies: true },
  // Bare `reasonix` opens its interactive TUI; `-p`/`run` are headless one-shots.
  // prettier-ignore
  reasonix: { detectCmd: "reasonix", promptInjectionMode: "stdin-after-start" }
};
var TUI_AGENT_CONFIG = Object.fromEntries(
  Object.entries(TUI_AGENT_CONFIG_SOURCE).map(([agent, source]) => [
    agent,
    resolveTuiAgentConfig(source)
  ])
);
function isTuiAgent(value) {
  return typeof value === "string" && Object.hasOwn(TUI_AGENT_CONFIG, value);
}
function getTuiAgentDetectCommands(config2) {
  return [config2.detectCmd, ...config2.detectCmdAliases ?? []];
}
function getTuiAgentLaunchCommand(config2, platform, opts) {
  if (platform === "linux" && skipsLinuxOrcaCliRename(opts?.isRemote)) {
    return config2.launchCmd;
  }
  return config2.launchCmdByPlatform?.[platform] ?? config2.launchCmd;
}

// trees/p66319/src/shared/agent-launch/startup/claude-chat-entrypoint.ts
var CLAUDE_ENTRYPOINT_ENV = "CLAUDE_CODE_ENTRYPOINT";

// trees/p66319/src/shared/agent-launch/startup/parent-agent-session-env.ts
var PARENT_AGENT_SESSION_STAMP_ENV_KEYS = [
  "CLAUDECODE",
  "CLAUDE_CODE_CHILD_SESSION",
  "CLAUDE_CODE_SESSION_ID",
  "CLAUDE_CODE_BRIDGE_SESSION_ID",
  "CLAUDE_CODE_HOST_SESSION_ID",
  "CLAUDE_CODE_SESSION_ATTENDED",
  "CLAUDE_CODE_MESSAGING_SOCKET",
  "CLAUDE_CODE_MESSAGING_TOKEN",
  "CLAUDE_CODE_EXECPATH",
  CLAUDE_ENTRYPOINT_ENV,
  "CLAUDE_CODE_DESKTOP_APP_VERSION",
  "CLAUDE_EFFORT",
  "CLAUDE_PID",
  "CLAUDE_AGENT_SDK_VERSION",
  "CODEX_THREAD_ID",
  "CODEX_SESSION_ID",
  "CODEX_TOOL_CALL_ID",
  "CODEX_VERSION",
  "CODEX_CI",
  "CODEX_PERMISSION_PROFILE",
  "CODEX_APPLY_PATCH_PRESERVE_LINE_ENDINGS",
  "CODEX_PLUGIN_METRICS_OUTPUT",
  // Registered Core needs Codex Desktop's package identity, which no Orca-launched process has (#39272).
  "CODEX_WINDOWS_REGISTERED_CORE"
];
var ORCA_HOST_CREDENTIAL_ENV_KEYS = [
  "ORCA_AZURE_DEVOPS_TOKEN",
  "ORCA_AZURE_DEVOPS_PAT",
  "ORCA_AZURE_DEVOPS_ACCESS_TOKEN",
  "ORCA_GITEA_TOKEN",
  "ORCA_BITBUCKET_ACCESS_TOKEN",
  "ORCA_BITBUCKET_API_TOKEN"
];
var stampKeys = /* @__PURE__ */ new Set([
  ...PARENT_AGENT_SESSION_STAMP_ENV_KEYS,
  ...ORCA_HOST_CREDENTIAL_ENV_KEYS
]);

// trees/p66319/src/shared/shell/launch/command-environment.ts
var ENV_VALUE_FLAGS = /* @__PURE__ */ new Set([
  "-u",
  "--unset",
  "-C",
  "--chdir",
  "-P"
]);
function extractLeadingEnvAssignments(tokens) {
  const assignments = /* @__PURE__ */ new Map();
  let index = 0;
  for (const token of tokens) {
    if (!/^[A-Za-z_][A-Za-z0-9_]*=/.test(token)) {
      break;
    }
    const equals = token.indexOf("=");
    const name = token.slice(0, equals);
    assignments.delete(name);
    assignments.set(name, token.slice(equals + 1));
    index++;
  }
  return {
    ...assignments.size ? { env: Object.fromEntries(assignments) } : {},
    rest: tokens.slice(index)
  };
}

// trees/p66319/src/shared/text/surrogate-safe-text-slice.ts
function sliceAtCodeUnitLimit(value, limit) {
  if (limit <= 0) {
    return "";
  }
  if (value.length <= limit) {
    return value;
  }
  const end = isHighSurrogate(value.charCodeAt(limit - 1)) ? limit - 1 : limit;
  return value.slice(0, end);
}
function isHighSurrogate(code) {
  return code >= 55296 && code <= 56319;
}

// trees/p66319/src/shared/source-control/ai/generation/commit-message-prompt.ts
var SHELL_SYNTAX = /[|&;<>(){}[\]*?!]/;
function tokenizeCustomCommandTemplate(template, backslash = "escape") {
  const backslashEscapes = backslash === "escape";
  const tokens = [];
  const spans = [];
  let current = "";
  let inToken = false;
  let tokenStart = 0;
  let divergesFromShell = false;
  let unquotedShellSyntax = false;
  let shellExpands = false;
  let quote = null;
  let i = 0;
  while (i < template.length) {
    const ch = template[i];
    if (quote) {
      if (backslashEscapes && ch === "\\" && quote === '"' && i + 1 < template.length) {
        divergesFromShell ||= !'$`"\\'.includes(template[i + 1]);
        current += template[i + 1];
        i += 2;
        continue;
      }
      divergesFromShell ||= quote === '"' && (ch === "`" || ch === "$" && "({".includes(template[i + 1] ?? "\0"));
      shellExpands ||= quote === '"' && (ch === "$" || ch === "`");
      if (ch === quote) {
        quote = null;
        i++;
        inToken = true;
        continue;
      }
      current += ch;
      i++;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      if (!inToken) {
        tokenStart = i;
      }
      inToken = true;
      i++;
      continue;
    }
    if (backslashEscapes && ch === "\\" && i + 1 < template.length) {
      divergesFromShell ||= template[i + 1] === "\n";
      current += template[i + 1];
      if (!inToken) {
        tokenStart = i;
      }
      inToken = true;
      i += 2;
      continue;
    }
    if (/\s/.test(ch)) {
      if (inToken) {
        tokens.push(current);
        spans.push({
          start: tokenStart,
          end: i,
          divergesFromShell,
          shellExpands,
          unquotedShellSyntax
        });
        current = "";
        inToken = false;
        divergesFromShell = false;
        unquotedShellSyntax = false;
        shellExpands = false;
      }
      i++;
      continue;
    }
    if (!inToken) {
      tokenStart = i;
    }
    divergesFromShell ||= backslashEscapes && ch === "\\" && i + 1 >= template.length;
    divergesFromShell ||= ";&|<>`".includes(ch) || ch === "#" && !inToken || ch === "$" && `({'"`.includes(template[i + 1] ?? "\0");
    unquotedShellSyntax ||= SHELL_SYNTAX.test(ch);
    shellExpands ||= "$`*?[".includes(ch);
    current += ch;
    inToken = true;
    i++;
  }
  if (quote) {
    return { ok: false, error: "Unclosed quote in command template." };
  }
  if (inToken) {
    tokens.push(current);
    spans.push({
      start: tokenStart,
      end: template.length,
      divergesFromShell,
      shellExpands,
      unquotedShellSyntax
    });
  }
  return { ok: true, tokens, spans };
}

// trees/p66319/src/shared/shell/launch/powershell-native-argument.ts
var POWERSHELL_TYPOGRAPHIC_SINGLE_QUOTES = "\u2018\u2019\u201A\u201B";
var SINGLE_QUOTES = new RegExp(`['${POWERSHELL_TYPOGRAPHIC_SINGLE_QUOTES}]`, "g");
function quotePowerShellLiteral(value) {
  if (/[\r\n\t]/.test(value)) {
    return quotePowerShellEscapedDoubleQuotedLiteral(value);
  }
  return `'${value.replace(SINGLE_QUOTES, "$&$&")}'`;
}
var DOUBLE_QUOTED_ESCAPES = {
  '"': '""',
  "\r": "`r",
  "\n": "`n",
  "	": "`t"
};
function quotePowerShellEscapedDoubleQuotedLiteral(value) {
  const escaped = value.replace(
    /[`$"\u201C\u201D\u201E\r\n\t]/g,
    (char) => DOUBLE_QUOTED_ESCAPES[char] ?? `\`${char}`
  );
  return `"${escaped}"`;
}
function selfQuotePowerShellNativeArgExpression(variable) {
  return String.raw`'"' + ((${variable} -replace '(\\*)"', '$1$1""') -replace '(\\+)\z', '$1$1') + '"'`;
}
function escapePowerShellNativeArgQuotesExpression(variable) {
  return String.raw`${variable} -replace '(\\*)"', '$1$1\"'`;
}
function getPowerShellEscapeNativeArgsFunction() {
  return `function Global:__OrcaEscapeNativeArgs([string]$Program, [object[]]$Arguments) {
    Set-StrictMode -Off
    $mode = $PSNativeCommandArgumentPassing
    $cmd = $Program -match '\\.(bat|cmd)$'
    if ($mode -eq 'Standard' -or ($mode -eq 'Windows' -and -not $cmd)) { return $Arguments }
    $selfQuote = $cmd -or $PSVersionTable.PSVersion.Major -lt 6
    foreach ($arg in $Arguments) {
        if ($arg -isnot [string] -or $arg -notmatch '["\\\\]') { $arg; continue }
        if ($selfQuote) { ${selfQuotePowerShellNativeArgExpression("$arg")} }
        else { ${escapePowerShellNativeArgQuotesExpression("$arg")} }
    }
}`;
}

// trees/p66319/src/shared/agent-launch/startup/tui-agent-startup-shell.ts
function isPosixStartupShell(shell) {
  return shell === "posix";
}
function isWindowsStartupShell(shell) {
  return shell === "powershell" || shell === "cmd";
}
function countPrecedingBackslashes(value, quoteIndex) {
  let backslashes = 0;
  while (value[quoteIndex - 1 - backslashes] === "\\") {
    backslashes += 1;
  }
  return backslashes;
}
function tokenizeWindowsStartupCommand(value, shell) {
  const tokens = [];
  const spans = [];
  let token = "";
  let tokenStart = 0;
  let divergesFromShell = false;
  let shellExpands = false;
  let quote = null;
  let tokenStarted = false;
  for (let index = 0; index < value.length; index += 1) {
    const char = value[index];
    const escape = shell === "cmd" ? "^" : "`";
    const isEscape = char === escape && index + 1 < value.length && !(shell === "cmd" && quote === '"') && !(shell === "powershell" && quote === "'");
    if (isEscape) {
      const next = value[index + 1];
      const wasTokenStarted = tokenStarted;
      if (!tokenStarted) {
        tokenStart = index;
      }
      tokenStarted = true;
      if (shell === "powershell" && quote === '"' && (next === "n" || next === "r" || next === "t")) {
        token += next === "n" ? "\n" : next === "r" ? "\r" : "	";
        index += 1;
        continue;
      }
      divergesFromShell ||= (shell === "cmd" ? /[\s"]/.test(next) : /[\n\r]/.test(next)) || // Leading backtick-whitespace disappears without producing a token.
      shell === "powershell" && !wasTokenStarted && /\s/.test(next) || // Recognized PowerShell escapes change values in both bare and quoted arguments.
      shell === "powershell" && "0abefnrtuv".includes(next);
      token += next;
      index += 1;
      continue;
    }
    if (quote) {
      divergesFromShell ||= shell === "powershell" && quote === '"' && char === "$" && (value[index + 1] === "(" || value[index + 1] === "{");
      shellExpands ||= shell === "cmd" ? char === "%" : quote === '"' && char === "$";
      if (shell === "powershell" && quote === "'" && POWERSHELL_TYPOGRAPHIC_SINGLE_QUOTES.includes(char) && POWERSHELL_TYPOGRAPHIC_SINGLE_QUOTES.includes(value[index + 1])) {
        token += value[index + 1];
        index += 1;
        continue;
      }
      if (char === quote) {
        if (shell === "cmd" && char === '"') {
          const backslashes = countPrecedingBackslashes(value, index);
          if (backslashes % 2 === 1) {
            divergesFromShell = true;
            quote = null;
          } else {
            if (backslashes > 0) {
              token = token.slice(0, -(backslashes / 2));
            }
            if (value[index + 1] === '"') {
              token += '"';
              index += 1;
            } else {
              quote = null;
            }
          }
        } else if (shell === "powershell" && value[index + 1] === quote) {
          token += quote;
          index += 1;
        } else {
          quote = null;
        }
      } else {
        token += char;
      }
      tokenStarted = true;
      continue;
    }
    if (char === "'" || char === '"') {
      divergesFromShell ||= shell === "cmd" && char === '"' && countPrecedingBackslashes(value, index) % 2 === 1;
      quote = char;
      divergesFromShell ||= shell === "cmd" && char === "'";
      if (!tokenStarted) {
        tokenStart = index;
      }
      tokenStarted = true;
    } else if (/\s/.test(char)) {
      if (tokenStarted) {
        tokens.push(token);
        spans.push({ start: tokenStart, end: index, divergesFromShell, shellExpands });
        token = "";
        tokenStarted = false;
        divergesFromShell = false;
        shellExpands = false;
      }
    } else {
      if (!tokenStarted) {
        tokenStart = index;
      }
      divergesFromShell ||= char === escape && index + 1 >= value.length;
      divergesFromShell ||= ";&|<>".includes(char) || shell === "powershell" && // Bare parentheses evaluate and braces create script blocks; span splicing cannot model them.
      ("(){}".includes(char) || char === "#" && !tokenStarted || char === "$" && (value[index + 1] === "(" || value[index + 1] === "{"));
      shellExpands ||= shell === "cmd" ? char === "%" : char === "$" || char === "@" && !tokenStarted;
      token += char;
      tokenStarted = true;
    }
  }
  if (quote) {
    return { ok: false, error: "Unclosed quote in command template." };
  }
  if (tokenStarted) {
    tokens.push(token);
    spans.push({ start: tokenStart, end: value.length, divergesFromShell, shellExpands });
  }
  return { ok: true, tokens, spans };
}
function tokenizeStartupCommand(value, shell) {
  return isWindowsStartupShell(shell) ? tokenizeWindowsStartupCommand(value, shell) : tokenizeCustomCommandTemplate(value);
}
function resolveStartupShell(platform, shell) {
  return shell ?? (platform === "win32" ? "powershell" : "posix");
}
function quotePortableUnixArg(value) {
  if (!value) {
    return "''";
  }
  const parts = [];
  let literal2 = "";
  const flushLiteral = () => {
    if (literal2) {
      parts.push(`'${literal2}'`);
      literal2 = "";
    }
  };
  for (const char of value) {
    if (char === "'") {
      flushLiteral();
      parts.push(`"'"`);
    } else if (char === "\\") {
      flushLiteral();
      parts.push(`"\\\\"`);
    } else {
      literal2 += char;
    }
  }
  flushLiteral();
  return parts.join("");
}
function quoteCmdStartupArg(value) {
  if (!value) {
    return '""';
  }
  return value.split("%").map((part) => {
    if (!part) {
      return "";
    }
    const escaped = part.replace(/(\\*)"/g, '$1$1""').replace(/(\\+)$/, "$1$1");
    return `"${escaped}"`;
  }).join("^%");
}
function quoteStartupArg(value, shell) {
  if (shell === "powershell") {
    return quotePowerShellLiteral(value);
  }
  if (shell === "cmd") {
    return quoteCmdStartupArg(value);
  }
  return quotePortableUnixArg(value);
}
function buildShellCommandFromArgv(args, shell) {
  const command = args.map((arg) => quoteStartupArg(arg, shell)).join(" ");
  if (shell === "powershell" && command) {
    return `& ${command}`;
  }
  return command;
}

// trees/p66319/src/shared/cli/command-option-occurrence.ts
function matchesOption(token, aliases) {
  return aliases.some(
    (alias) => token === alias || alias !== "--" && token.startsWith(`${alias}=`) || // Only single-character short flags pack values directly (-mfoo); multi-letter Go flags (-mode, -model) never do.
    alias.length === 2 && alias.startsWith("-") && !alias.startsWith("--") && token.startsWith(alias) && token.length > alias.length
  );
}
function findOptionOccurrence(tokens, aliases, stopAtTerminator, valueOptions = [], startIndex = 0, takesValue = true) {
  for (let index = startIndex; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (stopAtTerminator && token === "--") {
      break;
    }
    if (!matchesOption(token, aliases)) {
      if (valueOptions.includes(token)) {
        index += 1;
      }
      continue;
    }
    const nextToken = tokens[index + 1];
    const consumesNext = takesValue && aliases.includes(token) && nextToken !== void 0 && (takesValue === "required" || !nextToken.startsWith("-"));
    const alias = aliases.find((name) => matchesOption(token, [name]));
    const value = consumesNext ? nextToken : alias && token !== alias ? token.slice(alias.length + (token[alias.length] === "=" ? 1 : 0)) : void 0;
    return { index, consumed: consumesNext ? 2 : 1, value };
  }
  return null;
}

// trees/p66319/src/shared/agent-session/options/option-catalog-agent.ts
function optionCatalogAgent(agent) {
  return agent === "claude-agent-teams" ? "claude" : agent;
}

// trees/p66319/src/shared/agent-session/options/launch/agent-session-option-agent-args.ts
var AGENT_REQUIRED_VALUE_OPTIONS = {
  claude: [
    "--add-dir",
    "--agent",
    "--agents",
    "--allowedTools",
    "--allowed-tools",
    "--append-system-prompt",
    "--append-system-prompt-file",
    "--autocompact",
    "--betas",
    "--debug-file",
    "--disallowedTools",
    "--disallowed-tools",
    "--effort",
    "--environment",
    "--fallback-model",
    "--file",
    "--input-format",
    "--json-schema",
    "--max-budget-usd",
    "--mcp-config",
    "--model",
    "-n",
    "--name",
    "--output-format",
    "--permission-mode",
    "--permission-prompts",
    "--permission-prompt-tool",
    "--plugin-dir",
    "--plugin-url",
    "--prefill",
    "--remote-control-session-name-prefix",
    "--session-id",
    "--setting-sources",
    "--settings",
    "--system-prompt",
    "--system-prompt-file",
    "--system-prompt-snapshot",
    "--tools"
  ],
  // Pi 1.5.0 parseArgs (dist/cli/args.js); --mode, --use-theme, --tui-mode refuse dash-leading values.
  pi: [
    "--provider",
    "--model",
    "--api-key",
    "--system-prompt",
    "--append-system-prompt",
    "--name",
    "-n",
    "--session",
    "--session-id",
    "--fork",
    "--session-dir",
    "--models",
    "--tools",
    "-t",
    "--exclude-tools",
    "-xt",
    "--thinking",
    "--export",
    "--extension",
    "-e",
    "--skill",
    "--prompt-template",
    "--theme"
  ],
  cursor: [
    "--api-key",
    "-H",
    "--header",
    "-e",
    "--endpoint",
    "--output-format",
    "--mode",
    "--model",
    "--sandbox",
    "--workspace",
    "--add-dir",
    "--plugin-dir",
    "--worktree-base"
  ],
  // Go flags accept single- and double-dash spellings and always consume the next token for non-bool flags.
  antigravity: [
    "-add-dir",
    "--add-dir",
    "-agent",
    "--agent",
    "-conversation",
    "--conversation",
    "-effort",
    "--effort",
    "-i",
    "--i",
    "-input-format",
    "--input-format",
    "-json-schema",
    "--json-schema",
    "-log-file",
    "--log-file",
    "-mode",
    "--mode",
    "-model",
    "--model",
    "-output-format",
    "--output-format",
    "-p",
    "--p",
    "-print",
    "--print",
    "-print-timeout",
    "--print-timeout",
    "-project",
    "--project",
    "-prompt",
    "--prompt",
    "-prompt-interactive",
    "--prompt-interactive",
    "-r",
    "--r",
    "-resume",
    "--resume",
    "-settings",
    "--settings"
  ]
};
function agentArgTerminatorIndex(agent, tokens, startIndex = 0) {
  return findOptionOccurrence(tokens, ["--"], false, agentRequiredValueOptions(agent), startIndex)?.index ?? tokens.length;
}
function insertBeforeAgentArgTerminator(agent, tokens, inserted) {
  const terminator = agentArgTerminatorIndex(agent, tokens);
  return [...tokens.slice(0, terminator), ...inserted, ...tokens.slice(terminator)];
}
function removeAgentArgOption(agent, tokens, aliases, matchesValue = () => true, takesValue = true) {
  const kept = [];
  const required2 = agentRequiredValueOptions(agent);
  let cursor = 0;
  let found = findOptionOccurrence(tokens, aliases, true, required2, cursor, takesValue);
  while (found) {
    const end = found.index + found.consumed;
    const keptEnd = matchesValue(found.value) ? found.index : end;
    for (let index = cursor; index < keptEnd; index += 1) {
      kept.push(tokens[index]);
    }
    cursor = end;
    found = findOptionOccurrence(tokens, aliases, true, required2, cursor, takesValue);
  }
  for (let index = cursor; index < tokens.length; index += 1) {
    kept.push(tokens[index]);
  }
  return kept;
}
function agentRequiredValueOptions(agent) {
  const value = Object.getOwnPropertyDescriptor(
    AGENT_REQUIRED_VALUE_OPTIONS,
    optionCatalogAgent(agent)
  )?.value;
  return Array.isArray(value) && value.every((item) => typeof item === "string") ? value : [];
}

// trees/p66319/src/shared/agent-launch/startup/agent-executable-args.ts
var ENV_VAR_NAME = /^[A-Za-z_][A-Za-z0-9_]*$/;
var POSIX_ENV_ASSIGNMENT = /^[A-Za-z_][A-Za-z0-9_]*=/;
function isAgentExecutableToken(token, names) {
  const base = (token.split(/[\\/]/).pop() ?? "").toLowerCase();
  const stem = base.replace(/\.(exe|cmd|bat|ps1)$/, "");
  return names.includes(stem);
}
function isKnownPrefixCommand(token, shell) {
  if (!token) {
    return false;
  }
  if (shell === "powershell") {
    return token === "Set-Location" || token === "Remove-Item" || token.startsWith("$env:");
  }
  const lower = token.toLowerCase();
  return lower === "cd" || shell === "cmd" && lower === "set";
}
function findAgentExecutableIndex(tokens, shell, isExecutable) {
  let commandPosition = true;
  let statementCommand = null;
  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];
    if (commandPosition) {
      if (isExecutable(token)) {
        return i;
      }
      if (
        // NAME=value prefixes are POSIX/fish3.1+ syntax; Windows shells treat them as executable names.
        isPosixStartupShell(shell) && POSIX_ENV_ASSIGNMENT.test(token) || shell === "powershell" && token === "&"
      ) {
        continue;
      }
      if (isPosixStartupShell(shell) && token === "env" && tokens[i + 1] === "-u") {
        let next = i + 1;
        while (tokens[next] === "-u" && tokens[next + 1] !== void 0 && ENV_VAR_NAME.test(tokens[next + 1])) {
          next += 2;
        }
        if (next > i + 1) {
          i = next - 1;
          continue;
        }
      }
      statementCommand = token;
      if (shell === "powershell" && isKnownPrefixCommand(statementCommand, shell) && token.endsWith(";")) {
        statementCommand = null;
        continue;
      }
      commandPosition = false;
      continue;
    }
    if (token === "--" || isKnownPrefixCommand(statementCommand, shell) && (token === "&&" || token === ";" || shell === "cmd" && token === "&" || shell === "powershell" && token.endsWith(";"))) {
      commandPosition = true;
      statementCommand = null;
    }
  }
  return -1;
}

// trees/p66319/src/shared/agent-launch/permissions/agent-full-access-policy.ts
var readBlocked = () => false;
function isAgentFullAccessBlocked() {
  return readBlocked();
}
function allowedAgentPermission(choice) {
  return choice === "full-access" && isAgentFullAccessBlocked() ? "ask" : choice;
}

// trees/p66319/src/shared/agent-launch/permissions/agent-chat-permission-support.ts
var CLAUDE_CHAT_PERMISSION_MODES = {
  modes: ["ask", "accept-edits", "auto", "full-access"]
};
var CODEX_CHAT_PERMISSION_MODES = {
  modes: ["ask", "auto", "full-access"]
};
var ACP_CHAT_PERMISSION_MODES = {
  modes: ["ask", "full-access"]
};
var ASK_WHEN_NEEDED_CHAT_PERMISSION_MODES = {
  modes: ["ask", "auto", "full-access"]
};
var EDIT_ACCEPTING_CHAT_PERMISSION_MODES = {
  modes: ["ask", "accept-edits", "full-access"]
};
var NATIVE_CHAT_AGENTS = [
  "claude",
  "codex",
  "grok",
  "opencode",
  "opencode2",
  "omp",
  "copilot",
  "cursor",
  "kimi",
  "kiro",
  "pi",
  "antigravity",
  "hermes",
  "goose",
  "aug",
  "kilo",
  "mimo-code",
  "gemini",
  "droid",
  "qwen-code",
  "cline",
  "devin",
  "codebuddy",
  "dsh",
  "qoder-cn"
];
var AGENT_CHAT_PERMISSION_MODES_BY_AGENT = {
  claude: CLAUDE_CHAT_PERMISSION_MODES,
  codex: CODEX_CHAT_PERMISSION_MODES,
  grok: ACP_CHAT_PERMISSION_MODES,
  opencode: ACP_CHAT_PERMISSION_MODES,
  opencode2: ACP_CHAT_PERMISSION_MODES,
  omp: ACP_CHAT_PERMISSION_MODES,
  // Copilot ACP exposes native Manual (`off`), Assisted (`auto`), and Allow All (`on`) permissions.
  copilot: ASK_WHEN_NEEDED_CHAT_PERMISSION_MODES,
  cursor: ACP_CHAT_PERMISSION_MODES,
  kimi: ASK_WHEN_NEEDED_CHAT_PERMISSION_MODES,
  kiro: ACP_CHAT_PERMISSION_MODES,
  goose: ASK_WHEN_NEEDED_CHAT_PERMISSION_MODES,
  droid: ASK_WHEN_NEEDED_CHAT_PERMISSION_MODES,
  // Pi asks no approvals, so its chats run with every tool it has, as its terminal does.
  pi: null,
  // AGY offers native Accept edits and Auto modes; full access is a launch flag.
  antigravity: CLAUDE_CHAT_PERMISSION_MODES,
  hermes: EDIT_ACCEPTING_CHAT_PERMISSION_MODES,
  // Auggie asks none unless its own tool permissions say so, as in its terminal.
  aug: null,
  kilo: ACP_CHAT_PERMISSION_MODES,
  "mimo-code": ACP_CHAT_PERMISSION_MODES,
  gemini: ACP_CHAT_PERMISSION_MODES,
  // Qwen's own modes: Auto Edit approves edits, and Auto has a model approve what is safe.
  "qwen-code": CLAUDE_CHAT_PERMISSION_MODES,
  cline: ACP_CHAT_PERMISSION_MODES,
  // Devin's own modes: Code approves edits, and Smart has a model approve what is safe.
  devin: CLAUDE_CHAT_PERMISSION_MODES,
  // CodeBuddy's own modes, as Claude Code's: Accept Edits, and Auto has a model review each action.
  codebuddy: CLAUDE_CHAT_PERMISSION_MODES,
  dsh: ACP_CHAT_PERMISSION_MODES,
  "qoder-cn": ACP_CHAT_PERMISSION_MODES
};
var WITHOUT_FULL_ACCESS = new Map(
  Object.values(AGENT_CHAT_PERMISSION_MODES_BY_AGENT).flatMap(
    (support) => support ? [[support, { modes: support.modes.filter((mode) => mode !== "full-access") }]] : []
  )
);
function isNativeChatAgent(agent) {
  return NATIVE_CHAT_AGENTS.some((entry) => entry === agent);
}
function savableChatPermissionModes(agent) {
  return isNativeChatAgent(agent) ? AGENT_CHAT_PERMISSION_MODES_BY_AGENT[agent] : null;
}

// trees/p66319/src/shared/agent-launch/permissions/tui-agent-permissions.ts
var AUTO_TUI_AGENT_ARGS = {
  claude: "--permission-mode auto",
  "claude-agent-teams": "--permission-mode auto",
  codex: "--approve-for-me",
  // Why: Cursor's server classifier runs safe tool calls and asks for the rest; its ACP server has no such mode.
  cursor: "--auto-review",
  // Why: agy --mode auto approves safe actions and asks on risky ones; ACP chats keep their own modes.
  antigravity: "--mode auto"
};
var YOLO_TUI_AGENT_ARGS = {
  claude: "--dangerously-skip-permissions",
  codebuddy: "--dangerously-skip-permissions",
  "claude-agent-teams": "--dangerously-skip-permissions",
  openclaude: "--dangerously-skip-permissions",
  codex: "--dangerously-bypass-approvals-and-sandbox",
  qoder: "--dangerously-skip-permissions",
  "qoder-cn": "--dangerously-skip-permissions",
  gemini: "--yolo",
  antigravity: "--dangerously-skip-permissions",
  aider: "--yes-always",
  amp: "--dangerously-allow-all",
  kiro: "--trust-all-tools",
  crush: "--yolo",
  autohand: "--unrestricted",
  cline: "--auto-approve true",
  "command-code": "--yolo",
  continue: '--allow "*"',
  cursor: "--yolo",
  // Why: Kimi Code's --yolo is Ask When Needed; --auto is its Never Ask mode.
  kimi: "--auto",
  muse: "--yolo",
  // Why: ZCode gates tools by collaboration mode; `yolo` is its bypass-everything mode.
  zcode: "--mode yolo",
  "mistral-vibe": "--agent auto-approve",
  "qwen-code": "--approval-mode yolo",
  rovo: "--yolo",
  hermes: "--yolo",
  copilot: "--yolo",
  grok: "--permission-mode bypassPermissions",
  devin: "--permission-mode bypass --respect-workspace-trust false",
  ante: "--yolo",
  trae: "--yolo",
  droid: "--auto high"
};
var YOLO_TUI_AGENT_ENV = {
  goose: { GOOSE_MODE: "auto" },
  // Why: DSH 0.2 reads its launch permission plane from env; this is its official full-access preset.
  dsh: { DSH_PERMISSION_MODE: "danger-full-access" }
};
var PERMISSION_AGENT_IDS = Object.keys(TUI_AGENT_CONFIG).filter(
  (agent) => agent in YOLO_TUI_AGENT_ARGS || agent in YOLO_TUI_AGENT_ENV
);

// trees/p66319/src/shared/agent-launch/permissions/tui-agent-permission-choice.ts
var AGENT_PERMISSION_CHOICES = [
  "own",
  "ask",
  "accept-edits",
  "auto",
  "full-access"
];
function isAgentPermissionChoice(value) {
  return AGENT_PERMISSION_CHOICES.some((choice) => choice === value);
}
var ASK_TUI_AGENT_ARGS = {
  claude: "--permission-mode default",
  "claude-agent-teams": "--permission-mode default",
  grok: "--permission-mode default",
  codex: "-a on-request -s read-only -c approvals_reviewer=user"
};
var ACCEPT_EDITS_TUI_AGENT_ARGS = {
  claude: "--permission-mode acceptEdits",
  "claude-agent-teams": "--permission-mode acceptEdits"
};
var ARGS_BY_CHOICE = {
  ask: ASK_TUI_AGENT_ARGS,
  "accept-edits": ACCEPT_EDITS_TUI_AGENT_ARGS,
  auto: AUTO_TUI_AGENT_ARGS,
  "full-access": YOLO_TUI_AGENT_ARGS
};
function agentPermissionArgs(agent, choice) {
  return choice === "own" ? "" : ARGS_BY_CHOICE[choice][agent] ?? "";
}
function agentPermissionEnv(agent, choice) {
  return choice === "full-access" ? { ...YOLO_TUI_AGENT_ENV[agent] } : {};
}
function readLaunchPermissionChoice(values) {
  const choice = values?.permissionMode ?? values?.mode;
  return isAgentPermissionChoice(choice) ? choice : void 0;
}
function agentPermissionHasTerminalChoice(agent, choice) {
  if (choice === "own") {
    return AGENT_PERMISSION_CHOICES.some(
      (mode) => mode !== "own" && agentPermissionHasTerminalChoice(agent, mode)
    );
  }
  return agentPermissionArgs(agent, choice) !== "" || Object.keys(agentPermissionEnv(agent, choice)).length > 0;
}
function supportsChoice(agent, choice) {
  return choice === "own" || agentPermissionHasTerminalChoice(agent, choice) || savableChatPermissionModes(agent)?.modes.includes(choice) === true;
}
function agentPermissionChoices(agent) {
  return AGENT_PERMISSION_CHOICES.filter((choice) => supportsChoice(agent, choice));
}
var PERMISSION_CHOICE_AGENTS = Object.keys(TUI_AGENT_CONFIG).filter(
  (agent) => isTuiAgent(agent) && agentPermissionChoices(agent).length > 1
);

// trees/p66319/src/shared/agent-session/options/catalog-providers/agent-session-option-catalog-dsh.ts
var DSH_EFFORT_LEVELS = [
  "default",
  "none",
  "off",
  "minimal",
  "low",
  "medium",
  "high",
  "xhigh",
  "max"
];
var DSH_LAUNCH_OPTION_CATALOG = {
  supportsWorkerLaunchPreferences: true,
  models: [],
  modelApply: {},
  unknownModelOptions: [
    {
      id: "effort",
      label: "Reasoning effort",
      category: "thought_level",
      kind: {
        type: "select",
        choices: DSH_EFFORT_LEVELS.map((level) => ({ value: level, label: level })),
        defaultValue: ""
      },
      apply: {}
    }
  ]
};

// trees/p66319/src/shared/agent-launch/choices/agent-choice-settings.ts
function readAgentChoiceSettings(value) {
  if (!value?.trim().startsWith("{")) {
    return void 0;
  }
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? Object.fromEntries(Object.entries(parsed)) : void 0;
  } catch {
    return void 0;
  }
}
function agentChoiceSettingsOccurrences(agent, names, tokens) {
  const occurrences = [];
  let found = findOptionOccurrence(tokens, names, true, agentRequiredValueOptions(agent));
  while (found) {
    occurrences.push(found);
    found = findOptionOccurrence(
      tokens,
      names,
      true,
      agentRequiredValueOptions(agent),
      found.index + found.consumed
    );
  }
  return occurrences;
}
function mergeAgentChoiceSettings(agent, names, tokens, key, value) {
  return agentChoiceSettingsOccurrences(agent, names, tokens).length ? [] : [names[0], JSON.stringify({ [key]: value })];
}
function rewriteAgentChoiceSettings(agent, names, tokens, key, value) {
  const effective = agentChoiceSettingsOccurrences(agent, names, tokens).at(-1);
  const settings = readAgentChoiceSettings(effective?.value);
  if (!effective || !settings) {
    return [...tokens];
  }
  const edited = JSON.stringify({ ...settings, [key]: value });
  const result = [...tokens];
  if (effective.consumed === 2) {
    result[effective.index + 1] = edited;
  } else {
    result[effective.index] = `${tokens[effective.index].split("=")[0]}=${edited}`;
  }
  return result;
}
function withoutInlineAgentChoiceSettings(agent, names, tokens) {
  const effective = agentChoiceSettingsOccurrences(agent, names, tokens).at(-1);
  return effective && readAgentChoiceSettings(effective.value) ? removeAgentArgOption(agent, tokens, names) : [...tokens];
}

// trees/p66319/src/shared/agent-launch/choices/agent-choice-cli-apply.ts
var BARE_TOML_SCALAR_KEYWORDS = /* @__PURE__ */ new Set(["true", "false", "inf", "nan"]);
function agentChoiceConfigValue(value, key) {
  const separator = value.indexOf("=");
  return separator !== -1 && value.slice(0, separator).trim() === key ? value.slice(separator + 1) : void 0;
}
function agentChoiceConfigCanonicalString(value) {
  return /^[A-Za-z_][A-Za-z0-9_./:-]*$/.test(value) && !BARE_TOML_SCALAR_KEYWORDS.has(value) ? value : void 0;
}
function configString(value) {
  return agentChoiceConfigCanonicalString(value) ?? JSON.stringify(value);
}
function agentChoiceCliApply(agent, forms, emitted) {
  const encoder2 = forms.find((form) => form.names.includes(emitted)) ?? forms[0];
  return {
    cli: forms,
    launchArgs: (value, trailing = []) => encoder2.kind === "settings" ? mergeAgentChoiceSettings(agent, encoder2.names, trailing, encoder2.key, value) : encoder2.kind === "config" ? [emitted, `${encoder2.key}=${configString(String(value))}`] : [emitted, String(value)],
    removeAgentArgs: (tokens) => forms.reduce(
      (kept, form) => form.kind === "settings" ? withoutInlineAgentChoiceSettings(agent, form.names, kept) : removeAgentArgOption(
        agent,
        kept,
        form.names,
        form.kind === "config" ? (value) => agentChoiceConfigValue(value ?? "", form.key) !== void 0 : void 0
      ),
      [...tokens]
    )
  };
}

// trees/p66319/src/shared/agent-session/options/catalog-providers/agent-session-option-catalog-opencode.ts
var OPENCODE_LAUNCH_EFFORTS = [
  "none",
  "minimal",
  "low",
  "medium",
  "high",
  "xhigh",
  "max",
  "default"
];
var OPENCODE_LAUNCH_OPTION_CATALOG = {
  supportsWorkerLaunchPreferences: true,
  models: [],
  modelApply: {
    ...agentChoiceCliApply(
      "opencode",
      [
        {
          kind: "value",
          names: ["-m", "--model"],
          lift: "separate-and-long-equals"
        }
      ],
      "--model"
    )
  },
  // Launch-only effort vocabulary; OpenCode resolves per-model variant support at runtime.
  unknownModelLaunchOnlyEfforts: OPENCODE_LAUNCH_EFFORTS
};

// trees/p66319/src/shared/agent-session/options/catalog-providers/agent-session-option-catalog-codebuddy.ts
var CODEBUDDY_EFFORT = {
  id: "effort",
  label: "Reasoning effort",
  category: "thought_level",
  kind: {
    type: "select",
    choices: [
      { value: "minimal", label: "Minimal" },
      { value: "low", label: "Low" },
      { value: "medium", label: "Medium" },
      { value: "high", label: "High" },
      { value: "xhigh", label: "Extra high" },
      { value: "max", label: "Max" }
    ],
    defaultValue: "medium"
  },
  apply: {
    ...agentChoiceCliApply(
      "codebuddy",
      [
        {
          kind: "value",
          names: ["--effort"],
          lift: "separate-and-long-equals"
        }
      ],
      "--effort"
    )
  }
};
var CODEBUDDY_SESSION_OPTION_CATALOG = {
  supportsWorkerLaunchPreferences: true,
  // Stable CLI aliases let CodeBuddy resolve the account's current model choices.
  models: [
    { id: "default-model", label: "Default" },
    { id: "fast-model", label: "Fast" },
    { id: "balanced-model", label: "Balanced" },
    { id: "primary-model", label: "Primary" },
    { id: "deep-model", label: "Deep" }
  ].map((model) => ({ ...model, options: [CODEBUDDY_EFFORT] })),
  modelApply: {
    ...agentChoiceCliApply(
      "codebuddy",
      [
        {
          kind: "value",
          names: ["--model"],
          lift: "separate-and-long-equals"
        }
      ],
      "--model"
    )
  },
  unknownModelOptions: [CODEBUDDY_EFFORT]
};

// trees/p66319/src/shared/agent-session/options/catalog-providers/agent-session-option-catalog-copilot.ts
var COPILOT_EFFORT_LEVELS = [
  "none",
  "minimal",
  "low",
  "medium",
  "high",
  "xhigh",
  "max"
];
var COPILOT_EFFORT_LABELS = {
  none: "None",
  minimal: "Minimal",
  low: "Low",
  medium: "Medium",
  high: "High",
  xhigh: "Extra high",
  max: "Max"
};
var isCopilotEffortLevel = (value) => COPILOT_EFFORT_LEVELS.some((level) => level === value);
var COPILOT_LAUNCH_OPTION_CATALOG = {
  supportsWorkerLaunchPreferences: true,
  models: [],
  modelApply: agentChoiceCliApply(
    "copilot",
    [{ kind: "value", names: ["--model"], lift: "separate-and-long-equals" }],
    "--model"
  ),
  unknownModelOptions: [
    {
      id: "effort",
      label: "Reasoning effort",
      category: "thought_level",
      kind: {
        type: "select",
        choices: COPILOT_EFFORT_LEVELS.map((value) => ({
          value,
          label: COPILOT_EFFORT_LABELS[value]
        })),
        // Copilot's own config decides effort when none is requested.
        defaultValue: ""
      },
      apply: agentChoiceCliApply(
        "copilot",
        [
          {
            kind: "value",
            names: ["--reasoning-effort"],
            lift: "separate-and-long-equals",
            recognizes: isCopilotEffortLevel
          }
        ],
        "--reasoning-effort"
      )
    }
  ]
};

// trees/p66319/src/shared/agent-session/options/catalog-providers/agent-session-option-catalog-antigravity.ts
var ANTIGRAVITY_EFFORT_LEVELS = [
  "none",
  "minimal",
  "low",
  "medium",
  "high",
  "xhigh",
  "max"
];
var ANTIGRAVITY_LEVEL_SUFFIX = new RegExp(
  `^(.+)[-:](${ANTIGRAVITY_EFFORT_LEVELS.join("|")})$`
);
function isAntigravityDashLeveledModel(agent, model) {
  return agent === "antigravity" && typeof model === "string" && parseAntigravityLevelModelId(model)?.separator === "-";
}
function parseAntigravityLevelModelId(modelId) {
  const match = ANTIGRAVITY_LEVEL_SUFFIX.exec(modelId);
  if (!match) {
    return null;
  }
  const family = match[1];
  const separator = modelId[family.length] === ":" ? ":" : "-";
  return { family, separator, level: match[2] };
}
function composeAntigravityLaunchModel(modelId, effort) {
  const parsed = parseAntigravityLevelModelId(modelId);
  return typeof effort === "string" && parsed?.separator === "-" && parsed.level !== effort ? parsed.family : modelId;
}
var ANTIGRAVITY_MODEL_FLAGS = ["--model", "-model"];
var ANTIGRAVITY_EFFORT_FLAGS = ["--effort", "-effort"];
var ANTIGRAVITY_EFFORT = {
  id: "effort",
  label: "Reasoning effort",
  category: "thought_level",
  kind: {
    type: "select",
    choices: [
      { value: "low", label: "Low" },
      { value: "medium", label: "Medium" },
      { value: "high", label: "High" }
    ],
    defaultValue: "high"
  },
  apply: {
    ...agentChoiceCliApply(
      "antigravity",
      [
        {
          kind: "value",
          names: ANTIGRAVITY_EFFORT_FLAGS,
          lift: "separate-and-long-equals"
        }
      ],
      "--effort"
    ),
    midSession: { kind: "command", build: (value) => `/effort ${String(value)}` }
  }
};
var ANTIGRAVITY_SESSION_OPTION_CATALOG = {
  supportsWorkerLaunchPreferences: true,
  // Model availability is account-scoped; worker-start accepts the slug reported by `agy models`.
  models: [],
  modelApply: {
    ...agentChoiceCliApply(
      "antigravity",
      [
        {
          kind: "value",
          names: ANTIGRAVITY_MODEL_FLAGS,
          lift: "separate-and-long-equals"
        }
      ],
      "--model"
    ),
    midSession: { kind: "agent-picker", command: "/model" }
  },
  unknownModelOptions: [ANTIGRAVITY_EFFORT],
  composeModelValue: (modelId, values) => composeAntigravityLaunchModel(modelId, values.effort)
};

// trees/p66319/src/shared/text-generation/launch/claude-background-run-isolation.ts
function claudeBackgroundArgs(strictMcp = true, userArgs = []) {
  const hasSettings = userArgs.some((arg) => arg === "--settings" || arg.startsWith("--settings="));
  return [
    ...strictMcp ? ["--strict-mcp-config"] : [],
    ...hasSettings ? [] : ["--settings", '{"disableAllHooks":true}']
  ];
}

// trees/p66319/src/shared/json-stream/json-text-structure-limit.ts
var JsonTextStructureCapacityError = class extends Error {
  constructor(resource, limit) {
    super(
      resource === "structuralTokens" ? `JSON structure exceeds ${limit} tokens` : `JSON nesting exceeds ${limit} levels`
    );
    this.resource = resource;
    this.limit = limit;
    this.name = "JsonTextStructureCapacityError";
  }
  resource;
  limit;
};
function assertJsonTextStructureWithinLimits(content, limits) {
  new JsonTextStructureValidator(limits).consume(content);
}
var JsonTextStructureValidator = class {
  constructor(limits) {
    this.limits = limits;
    assertLimit(limits.structuralTokens);
    assertLimit(limits.nestingDepth);
  }
  limits;
  structuralTokens = 0;
  depth = 0;
  maximumDepth = 0;
  inString = false;
  escaped = false;
  consume(content) {
    let linearString = false;
    for (let index = 0; index < content.length; index += 1) {
      const character = content[index];
      if (this.inString) {
        if (this.escaped) {
          this.escaped = false;
          continue;
        }
        if (!linearString) {
          const quote = content.indexOf('"', index);
          const end = quote === -1 ? content.length : quote;
          let backslashes = 0;
          for (let at = end - 1; at >= index && content[at] === "\\"; at -= 1) {
            backslashes++;
          }
          if (quote === -1) {
            this.escaped = backslashes % 2 !== 0;
            return;
          }
          index = quote;
          if (backslashes % 2 === 0) {
            this.inString = false;
          } else {
            linearString = true;
          }
          continue;
        }
        if (character === "\\") {
          this.escaped = true;
        } else if (character === '"') {
          this.inString = false;
          linearString = false;
        }
        continue;
      }
      if (character === '"') {
        this.inString = true;
        continue;
      }
      if (!isStructuralToken(character)) {
        continue;
      }
      this.structuralTokens++;
      if (this.structuralTokens > this.limits.structuralTokens) {
        throw new JsonTextStructureCapacityError("structuralTokens", this.limits.structuralTokens);
      }
      if (character === "{" || character === "[") {
        this.depth++;
        this.maximumDepth = Math.max(this.maximumDepth, this.depth);
        if (this.depth > this.limits.nestingDepth) {
          throw new JsonTextStructureCapacityError("nestingDepth", this.limits.nestingDepth);
        }
      } else if (character === "}" || character === "]") {
        this.depth = Math.max(0, this.depth - 1);
      }
    }
  }
  usage() {
    return { structuralTokens: this.structuralTokens, nestingDepth: this.maximumDepth };
  }
};
function assertLimit(value) {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError("JSON structure limits must be non-negative safe integers");
  }
}
function isStructuralToken(character) {
  return character === "{" || character === "}" || character === "[" || character === "]" || character === "," || character === ":";
}

// trees/p66319/src/shared/terminal/protocol/escape/terminal-escape-introducer.ts
function classifyTerminalEscapeIntroducer(code) {
  if (code === 91) {
    return "csi";
  }
  if (code === 93) {
    return "osc";
  }
  if (code === 80 || code === 88 || code === 94 || code === 95) {
    return "string";
  }
  if (code >= 32 && code <= 47) {
    return "intermediate";
  }
  if (code < 32 || code === 127) {
    return "execute";
  }
  return "final";
}
function findTerminalEscapeSequenceEnd(value, escapeIndex, introducer) {
  if (introducer === "csi") {
    for (let index = escapeIndex + 2; index < value.length; index += 1) {
      const code = value.charCodeAt(index);
      if (code >= 64 && code <= 126) {
        return index;
      }
    }
    return -1;
  }
  if (introducer === "osc" || introducer === "string") {
    for (let index = escapeIndex + 2; index < value.length; index += 1) {
      const code = value.charCodeAt(index);
      if (code === 7 && introducer === "osc") {
        return index;
      }
      if (code === 27 && value.charCodeAt(index + 1) === 92) {
        return index + 1;
      }
    }
    return -1;
  }
  if (introducer === "intermediate") {
    let index = escapeIndex + 2;
    let code = value.charCodeAt(index);
    while (code >= 32 && code <= 47) {
      index += 1;
      code = value.charCodeAt(index);
    }
    if (index === value.length) {
      return -1;
    }
    return code >= 48 && code <= 126 ? index : index - 1;
  }
  return escapeIndex + 1;
}

// trees/p66319/src/shared/json-stream/terminal-escape-prefix.ts
var ESC = 27;
var OPEN_BRACE = 123;
var MAX_ESCAPE_PREFIX_CHARS = 64 * 1024;
function sequenceEnd(line, index, csi) {
  let unit = line.charCodeAt(index);
  while (csi && unit >= 48 && unit <= 63) {
    index += 1;
    unit = line.charCodeAt(index);
  }
  while (unit >= 32 && unit <= 47) {
    index += 1;
    unit = line.charCodeAt(index);
  }
  return unit >= (csi ? 64 : 48) && unit <= 126 ? index + 1 : -1;
}
function escapePrefixEnd(text) {
  if (text.charCodeAt(0) !== ESC) {
    return -1;
  }
  const prefix = text.slice(0, MAX_ESCAPE_PREFIX_CHARS);
  let end = 0;
  while (prefix.charCodeAt(end) === ESC) {
    const introducer = classifyTerminalEscapeIntroducer(prefix.charCodeAt(end + 1));
    if (introducer === "osc" || introducer === "string") {
      const last = findTerminalEscapeSequenceEnd(prefix, end, introducer);
      end = last === -1 ? -1 : last + 1;
    } else {
      const csi = introducer === "csi";
      end = sequenceEnd(prefix, csi ? end + 2 : end + 1, csi);
    }
    if (end === -1) {
      return -1;
    }
  }
  return end;
}
function withoutTerminalEscapePrefix(line) {
  const end = escapePrefixEnd(line);
  return end !== -1 && line.charCodeAt(end) === OPEN_BRACE ? line.slice(end) : line;
}

// trees/p66319/src/shared/agent-session/options/model-catalog/dsh-model-id.ts
function parseDshModelTuple(wireId) {
  if (!wireId.startsWith("[")) {
    return null;
  }
  try {
    const parsed = JSON.parse(wireId);
    return Array.isArray(parsed) && parsed.length === 2 && typeof parsed[0] === "string" && typeof parsed[1] === "string" ? [parsed[0], parsed[1]] : null;
  } catch {
    return null;
  }
}

// trees/p66319/src/shared/agent-session/options/model-catalog/model-id-label.ts
function labelFromModelId(id) {
  const dshModel = parseDshModelTuple(id)?.[1];
  if (dshModel) {
    return labelFromModelId(dshModel);
  }
  return id.replace(
    /(^|[/-])([a-z]+-)((?:[1-9]\d|\d)(?:-(?:[1-9]\d|\d))+)(?=$|[-/[])/gi,
    (match, start, name, version2) => /^\d\d(?:-\d\d)+$/.test(version2) ? match : `${start}${name}${version2.replace(/-/g, ".")}`
  ).replace(/\[(\d+[km])\]$/i, (_, size) => ` (${size.toUpperCase()} context)`).split(/[/-]/).filter(Boolean).map((part) => {
    if (/^gpt$/i.test(part)) {
      return "GPT";
    }
    if (/^deepseek$/i.test(part)) {
      return "DeepSeek";
    }
    return part.length <= 3 && /^\d/.test(part) ? part.toUpperCase() : part.charAt(0).toUpperCase() + part.slice(1);
  }).join(" ");
}
function unlistedModelLabel(agent, modelId) {
  const label = labelFromModelId(modelId);
  return agent === "claude" ? withoutClaudeVendor(label) : label;
}
function withoutClaudeVendor(label) {
  return label.replace(/^Claude (?=[a-z])/i, "");
}
var MODEL_WINDOW_SUFFIX = /\[[^\]]*\]$/u;
function hasWindowSuffix(model) {
  return MODEL_WINDOW_SUFFIX.test(model);
}
function withoutWindowSuffix(model) {
  return model.replace(MODEL_WINDOW_SUFFIX, "");
}
function baseModelId(model) {
  return withoutWindowSuffix(model).trim().toLowerCase();
}

// trees/p66319/src/shared/agent-session/options/model-catalog/claude-model-list-probe.ts
var CLAUDE_MODEL_LIST_STDIN = `${JSON.stringify({
  type: "control_request",
  request_id: "orca-model-discovery",
  request: { subtype: "list_models" }
})}
`;
function buildClaudeModelListArgs(strictMcp = true, userArgs = []) {
  return [
    "-p",
    "--input-format",
    "stream-json",
    "--output-format",
    "stream-json",
    "--verbose",
    ...claudeBackgroundArgs(strictMcp, userArgs)
  ];
}
var CLAUDE_MODEL_LIST_ARGS = buildClaudeModelListArgs();
function claudeListedModelLabel(modelId) {
  return withoutClaudeVendor(labelFromModelId(modelId.replace(/-\d{8}(?=$|\[)/, "")));
}
function claudeListedRowId(value, resolvedModel) {
  return resolvedModel && baseModelId(resolvedModel) !== baseModelId(value) ? resolvedModel : value;
}
function claudeCliModelLabel(displayName) {
  return /^Claude [a-z]+ \d/i.test(displayName) ? withoutClaudeVendor(displayName) : displayName;
}
function claudeAliasLabel(alias, label, listed) {
  const taken = (candidate) => listed.some((row) => row.label === candidate);
  if (!taken(label)) {
    return label;
  }
  const aliasLabel = claudeListedModelLabel(alias);
  if (!taken(aliasLabel)) {
    return aliasLabel;
  }
  const qualified = `${aliasLabel} (${alias})`;
  if (!taken(qualified)) {
    return qualified;
  }
  if (!taken(alias)) {
    return alias;
  }
  let suffix = 2;
  while (taken(`${qualified} ${suffix}`)) {
    suffix += 1;
  }
  return `${qualified} ${suffix}`;
}
function claudeListingRows(entries) {
  const choices = entries.filter((entry) => entry.id !== "default");
  const rows = [];
  for (const entry of choices) {
    const id = claudeListedRowId(entry.id, entry.resolvedModel);
    if (id !== "default" && !rows.some((row) => row.id === id)) {
      const label = id === entry.id ? entry.label : claudeListedModelLabel(id);
      rows.push({ entry, id, label, isDefault: false });
    }
  }
  const plainLabels = new Set(
    rows.filter((row) => !hasWindowSuffix(row.id)).map((row) => row.label)
  );
  for (const row of rows) {
    const plain = withoutWindowSuffix(row.id);
    if (hasWindowSuffix(row.id) && (plainLabels.has(row.label) || unlistedModelLabel("claude", plain) === row.label)) {
      row.label = `${row.label}${labelFromModelId(row.id.slice(plain.length))}`;
    }
  }
  const defaultEntry = entries.find((entry) => entry.id === "default");
  const defaultRuns = defaultEntry?.resolvedModel;
  if (defaultEntry && defaultRuns && defaultRuns !== "default") {
    const runs = rows.find((row) => row.id === defaultRuns) ?? rows.find((row) => baseModelId(row.id) === baseModelId(defaultRuns));
    if (runs) {
      runs.isDefault = true;
    } else {
      rows.push({
        entry: defaultEntry,
        id: defaultRuns,
        label: claudeListedModelLabel(defaultRuns),
        isDefault: true
      });
    }
  }
  for (const entry of choices) {
    if (!rows.some((row) => row.id === entry.id)) {
      rows.push({
        entry,
        id: entry.id,
        label: claudeAliasLabel(entry.id, entry.label, rows),
        isDefault: false
      });
    }
  }
  return rows;
}
var CLAUDE_MODEL_LIST_JSON_LIMITS = {
  structuralTokens: 64 * 1024,
  nestingDepth: 16
};
function toListedModel(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }
  const raw = value;
  const id = typeof raw.value === "string" ? raw.value.trim() : "";
  if (!id || raw.disabled === true) {
    return null;
  }
  const label = typeof raw.displayName === "string" && raw.displayName.trim() ? claudeCliModelLabel(raw.displayName) : id;
  const description = typeof raw.description === "string" && raw.description.trim() ? raw.description : void 0;
  const resolvedModel = typeof raw.resolvedModel === "string" && raw.resolvedModel.trim() ? raw.resolvedModel : void 0;
  const effortLevels = raw.supportsEffort === true && Array.isArray(raw.supportedEffortLevels) ? raw.supportedEffortLevels.filter((level) => typeof level === "string") : [];
  return {
    id,
    label,
    ...description ? { description } : {},
    effortLevels,
    supportsFastMode: raw.supportsFastMode === true,
    ...typeof raw.supportsAutoMode === "boolean" ? { supportsAutoMode: raw.supportsAutoMode } : {},
    ...resolvedModel ? { resolvedModel } : {}
  };
}
function parseClaudeModelList(stdout) {
  for (const rawLine of stdout.split(/\r?\n/)) {
    const line = withoutTerminalEscapePrefix(rawLine.trim());
    if (!line.startsWith("{") || !line.includes("control_response")) {
      continue;
    }
    let parsed;
    try {
      assertJsonTextStructureWithinLimits(line, CLAUDE_MODEL_LIST_JSON_LIMITS);
      parsed = JSON.parse(line);
    } catch {
      continue;
    }
    if (parsed.type !== "control_response" || parsed.response?.subtype !== "success") {
      continue;
    }
    const models = parsed.response.response?.models;
    if (!Array.isArray(models)) {
      continue;
    }
    const listed = claudeListingRows(models.flatMap((entry) => toListedModel(entry) ?? [])).map(
      ({ entry, id, label, isDefault }) => ({
        ...entry,
        id,
        label,
        ...isDefault ? { isDefault: true } : {}
      })
    );
    if (listed.length > 0) {
      return listed;
    }
  }
  return [];
}

// trees/p66319/src/shared/agent-session/options/catalog-providers/agent-session-option-catalog-claude-codex.ts
var STANDARD_EFFORT_CHOICES = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" }
];
var EXTENDED_EFFORT_CHOICES = [
  ...STANDARD_EFFORT_CHOICES,
  { value: "xhigh", label: "Extra high" },
  { value: "max", label: "Max" }
];
function claudeEffort(extended2) {
  return claudeEffortWithChoices(extended2 ? EXTENDED_EFFORT_CHOICES : STANDARD_EFFORT_CHOICES);
}
function claudeEffortWithChoices(choices, defaultValue = "high") {
  return {
    id: "effort",
    label: "Effort",
    category: "thought_level",
    kind: {
      type: "select",
      choices,
      defaultValue: choices.some((choice) => choice.value === defaultValue) ? defaultValue : choices[0]?.value ?? defaultValue
    },
    apply: {
      ...agentChoiceCliApply(
        "claude",
        [
          {
            kind: "value",
            names: ["--effort"],
            lift: "separate-and-long-equals"
          }
        ],
        "--effort"
      ),
      midSession: { kind: "command", build: (value) => `/effort ${String(value)}` }
    }
  };
}
function createClaudeCatalogOptions(args) {
  const effortChoices = EXTENDED_EFFORT_CHOICES.filter(
    (choice) => args.effortLevelIds.includes(choice.value)
  );
  return [
    ...effortChoices.length > 0 ? [claudeEffortWithChoices(effortChoices)] : [],
    ...args.supportsFastMode ? [CLAUDE_FAST_MODE] : []
  ];
}
function parseClaudeCatalogModels(stdout) {
  return parseClaudeModelList(stdout).map((model) => {
    return {
      id: model.id,
      label: model.label,
      ...model.description ? { description: model.description } : {},
      ...model.resolvedModel ? { resolvedModel: model.resolvedModel } : {},
      ...model.isDefault ? { isDefault: true } : {},
      options: createClaudeCatalogOptions({
        effortLevelIds: model.effortLevels,
        supportsFastMode: model.supportsFastMode
      })
    };
  });
}
var CLAUDE_FAST_MODE = {
  id: "fastMode",
  label: "Fast mode",
  category: "mode",
  kind: { type: "boolean", defaultValue: false },
  apply: {
    ...agentChoiceCliApply(
      "claude",
      [{ kind: "settings", names: ["--settings"], key: "fastMode", lift: "merged-json" }],
      "--settings"
    ),
    midSession: { kind: "toggle-command", command: "/fast" }
  }
};
var CLAUDE_BUILTIN_MODEL_DESCRIPTIONS = {
  fable: "Most capable for the hardest, longest-running tasks",
  opus: "Best for everyday, complex tasks",
  sonnet: "Efficient for routine tasks",
  haiku: "Fastest for quick answers"
};
var CLAUDE_SESSION_OPTION_CATALOG = {
  supportsWorkerLaunchPreferences: true,
  // Use CLI family aliases/labels across versions; pinned names mislabel older hosts and break header/model-echo matching. listModels supplies exact host names.
  models: [
    {
      id: "fable",
      label: "Fable",
      description: CLAUDE_BUILTIN_MODEL_DESCRIPTIONS.fable,
      options: [claudeEffort(true)]
    },
    {
      id: "opus",
      label: "Opus",
      description: CLAUDE_BUILTIN_MODEL_DESCRIPTIONS.opus,
      options: [claudeEffort(true), CLAUDE_FAST_MODE]
    },
    {
      id: "sonnet",
      label: "Sonnet",
      description: CLAUDE_BUILTIN_MODEL_DESCRIPTIONS.sonnet,
      isDefault: true,
      options: [claudeEffort(true)]
    },
    {
      id: "haiku",
      label: "Haiku",
      description: CLAUDE_BUILTIN_MODEL_DESCRIPTIONS.haiku,
      // Haiku's own default: older hosts are sent it when no effort is picked.
      options: [claudeEffortWithChoices(EXTENDED_EFFORT_CHOICES, "medium")]
    }
  ],
  modelApply: {
    ...agentChoiceCliApply(
      "claude",
      [
        {
          kind: "value",
          names: ["--model"],
          lift: "separate-and-long-equals"
        }
      ],
      "--model"
    ),
    midSession: {
      kind: "command",
      build: (value) => `/model ${String(value)}`,
      pickerCommand: "/model",
      // Detect the actual cached-history confirmation prompt so ordinary model changes stay in native chat.
      detectAgentInteraction: "claude-model-switch-confirmation"
    }
  },
  unknownModelOptions: [claudeEffort(true), CLAUDE_FAST_MODE],
  listModels: {
    command: `echo '${CLAUDE_MODEL_LIST_STDIN.trim()}' | claude ${CLAUDE_MODEL_LIST_ARGS.join(" ")}`,
    parse: parseClaudeCatalogModels
  }
};
var CODEX_EFFORT_CHOICES = [
  { value: "minimal", label: "Minimal" },
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "xhigh", label: "Extra high" },
  { value: "max", label: "Max" },
  { value: "ultra", label: "Ultra" },
  { value: "persistent", label: "Persistent" }
];
function codexEffort(ceiling) {
  const ceilingIndex = CODEX_EFFORT_CHOICES.findIndex((choice) => choice.value === ceiling);
  return {
    id: "effort",
    label: "Reasoning effort",
    category: "thought_level",
    kind: {
      type: "select",
      choices: CODEX_EFFORT_CHOICES.slice(0, ceilingIndex + 1),
      defaultValue: "medium"
    },
    apply: {
      ...agentChoiceCliApply(
        "codex",
        [
          {
            kind: "config",
            names: ["-c", "--config"],
            key: "model_reasoning_effort",
            lift: "codex-bare-string"
          },
          { kind: "value", names: ["--reasoning-effort"], lift: "never" }
        ],
        "-c"
      ),
      midSession: { kind: "agent-picker", command: "/model", delivery: "type" }
    }
  };
}
var CODEX_SERVICE_TIER = {
  id: "serviceTier",
  label: "Speed",
  category: "mode",
  kind: { type: "select", choices: [], defaultValue: "default" },
  apply: agentChoiceCliApply(
    "codex",
    [{ kind: "config", names: ["-c", "--config"], key: "service_tier", lift: "codex-bare-string" }],
    "-c"
  )
};
var CODEX_SESSION_OPTION_CATALOG = {
  supportsWorkerLaunchPreferences: true,
  hostListingNamesConfiguredModel: true,
  // Auth scopes Codex access; keep a short seed and admit unknown persisted IDs.
  models: [
    {
      id: "gpt-5.6-sol",
      label: "GPT-5.6 Sol",
      options: [codexEffort("ultra")]
    },
    {
      id: "gpt-5.6-terra",
      label: "GPT-5.6 Terra",
      options: [codexEffort("ultra")]
    },
    {
      id: "gpt-5.6-luna",
      label: "GPT-5.6 Luna",
      options: [codexEffort("max")]
    },
    { id: "gpt-5.5", label: "GPT-5.5", options: [codexEffort("xhigh")] },
    {
      id: "gpt-5.2-codex",
      label: "GPT-5.2 Codex",
      options: [codexEffort("xhigh")]
    }
  ],
  modelApply: {
    ...agentChoiceCliApply(
      "codex",
      [
        {
          kind: "value",
          names: ["-m", "--model"],
          lift: "separate-and-long-equals"
        },
        { kind: "config", names: ["-c", "--config"], key: "model", lift: "codex-bare-string" }
      ],
      "-m"
    ),
    // Codex treats multi-character writes as paste; type the command and let its picker select an account-supported model.
    midSession: { kind: "agent-picker", command: "/model", delivery: "type" }
  },
  // New models may support efforts up to persistent; unsupported efforts fall back to the model default instead of failing.
  unknownModelOptions: [codexEffort("persistent"), CODEX_SERVICE_TIER]
};

// trees/p66319/src/shared/source-control/ai/generation/commit-message-model-parsers.ts
var OPENAI_THINKING_LEVELS = [
  { id: "low", label: "Low" },
  { id: "medium", label: "Medium" },
  { id: "high", label: "High" },
  { id: "xhigh", label: "Extra High" }
];
function uniqueModels(models) {
  const seen = /* @__PURE__ */ new Set();
  return models.filter((model) => {
    if (!model.id || seen.has(model.id)) {
      return false;
    }
    seen.add(model.id);
    return true;
  });
}
function* iterateModelOutputLines(output) {
  let lineStart = 0;
  for (let index = 0; index < output.length; index++) {
    const code = output.charCodeAt(index);
    if (code !== 10 && code !== 13) {
      continue;
    }
    yield output.slice(lineStart, index);
    if (code === 13 && output.charCodeAt(index + 1) === 10) {
      index++;
    }
    lineStart = index + 1;
  }
  if (lineStart <= output.length) {
    yield output.slice(lineStart);
  }
}
function withOpenAiThinking(id) {
  return /(?:gpt-5|codex)/i.test(id) ? { thinkingLevels: OPENAI_THINKING_LEVELS, defaultThinkingLevel: "low" } : {};
}
function parseCursorModels(stdout) {
  const models = [];
  for (const rawLine of iterateModelOutputLines(stdout)) {
    const match = /^(\S+)(?:\s+-\s+(.+?))?(?:\s+\(((?:current|default)(?:,\s*(?:current|default))?)\))?$/i.exec(
      rawLine.trim()
    );
    if (!match || !match[2] && !/^[a-z0-9](?:[a-z0-9._-]*[a-z0-9])?$/i.test(match[1])) {
      continue;
    }
    models.push({
      id: match[1],
      label: match[2] ?? match[1],
      .../default/i.test(match[3] ?? "") ? { isDefault: true } : {},
      ...withOpenAiThinking(match[1])
    });
  }
  return uniqueModels(models);
}

// trees/p66319/src/shared/agent-session/options/catalog-providers/agent-session-option-catalog-gemini-cursor.ts
var GEMINI_SESSION_OPTION_CATALOG = {
  // As `gemini --list-models` lists them (0.72.0); no choice keeps Gemini's own Auto routing.
  models: [
    { id: "gemini-3.1-pro-preview", label: "Gemini 3.1 Pro Preview", options: [] },
    { id: "gemini-3.8-flash", label: "Gemini 3.8 Flash", options: [] },
    { id: "gemini-3-flash-preview", label: "Gemini 3 Flash Preview", options: [] },
    { id: "gemini-2.5-pro", label: "Gemini 2.5 Pro", options: [] },
    { id: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash Lite", options: [] }
  ],
  modelApply: {
    ...agentChoiceCliApply(
      "gemini",
      [
        {
          kind: "value",
          names: ["-m", "--model"],
          lift: "separate-and-long-equals"
        }
      ],
      "-m"
    ),
    midSession: { kind: "agent-picker", command: "/model" }
  }
};
var CURSOR_CLI_EFFORTS = [
  { value: "none", label: "None" },
  { value: "minimal", label: "Minimal" },
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "xhigh", label: "XHigh" },
  { value: "extra-high", label: "Extra high" },
  { value: "max", label: "Max" }
];
var CURSOR_CLI_MODEL_SUFFIX = new RegExp(
  `^(-thinking)?(?:-(${CURSOR_CLI_EFFORTS.map(({ value }) => value).join("|")}))?(-fast)?$`
);
var CURSOR_PREFIXED_CHAT_MODEL_IDS = /* @__PURE__ */ new Set(["grok-4.5", "grok-4.6"]);
function isCursorCliVariant(modelId) {
  return [...modelId].some(
    (char, index) => char === "-" && index > 0 && CURSOR_CLI_MODEL_SUFFIX.test(modelId.slice(index))
  );
}
var CURSOR_EFFORT = {
  id: "effort",
  label: "Effort",
  category: "thought_level",
  kind: {
    type: "select",
    choices: [
      { value: "low", label: "Low" },
      { value: "medium", label: "Medium" },
      { value: "high", label: "High" }
    ],
    defaultValue: "high"
  },
  apply: { composedIntoModel: true }
};
var CURSOR_LISTED_EFFORT = {
  ...CURSOR_EFFORT,
  kind: { type: "select", choices: CURSOR_CLI_EFFORTS, defaultValue: "" }
};
var CURSOR_FAST = {
  id: "fastMode",
  label: "Fast mode",
  category: "mode",
  kind: { type: "boolean", defaultValue: false },
  apply: { composedIntoModel: true }
};
var CURSOR_THINKING = {
  id: "thinking",
  label: "Thinking",
  category: "model_config",
  kind: { type: "boolean", defaultValue: true },
  apply: { composedIntoModel: true }
};
function parseCursorCatalogModels(stdout) {
  return parseCursorModels(stdout).map(({ id, label, isDefault }) => ({
    id,
    label,
    ...isDefault ? { isDefault } : {},
    options: []
  }));
}
var CURSOR_SESSION_OPTION_CATALOG = {
  supportsWorkerLaunchPreferences: true,
  models: [
    { id: "auto", label: "Auto", isDefault: true, options: [] },
    {
      id: "gpt-5.3-codex",
      label: "GPT-5.3 Codex",
      options: [CURSOR_EFFORT, CURSOR_FAST]
    },
    {
      id: "claude-opus-4-8",
      label: "Claude Opus 4.8",
      options: [CURSOR_THINKING, CURSOR_EFFORT]
    }
  ],
  modelApply: {
    ...agentChoiceCliApply(
      "cursor",
      [
        {
          kind: "value",
          names: ["-m", "--model"],
          lift: "separate-and-long-equals"
        }
      ],
      "--model"
    ),
    midSession: { kind: "command", build: (value) => `/model ${String(value)}` }
  },
  unknownModelOptions: [CURSOR_LISTED_EFFORT, CURSOR_FAST],
  composeModelValue: (modelId, values) => {
    if (modelId === "auto" || modelId === "default") {
      return "auto";
    }
    if (isCursorCliVariant(modelId)) {
      return modelId;
    }
    const effort = typeof values.effort === "string" && values.effort ? `-${values.effort === "extra-high" ? "xhigh" : values.effort}` : "";
    const fast = values.fastMode === true ? "-fast" : "";
    const thinking = modelId.startsWith("claude-") && (values.thinking === true || values.thinking === void 0 && (effort || fast)) ? "-thinking" : "";
    const suffix = `${thinking}${effort}${fast}`;
    const prefix = suffix && CURSOR_PREFIXED_CHAT_MODEL_IDS.has(modelId) ? "cursor-" : "";
    return `${prefix}${modelId}${suffix}`;
  },
  listModels: { command: "cursor-agent models", parse: parseCursorCatalogModels }
};

// trees/p66319/src/shared/agent-session/options/model-catalog/grok-model-list-probe.ts
var AVAILABLE_MODELS_HEADER = "Available models:";
var MODEL_BULLET = /^\s*[*-]\s+([^\s(]+)(.*)$/;
var DEFAULT_MARKER = /\(default\)/;
function parseGrokModelList(stdout) {
  const lines = stdout.split(/\r?\n/);
  const headerIndex = lines.findIndex((line) => line.trim() === AVAILABLE_MODELS_HEADER);
  if (headerIndex === -1) {
    return [];
  }
  const byId = /* @__PURE__ */ new Map();
  for (const line of lines.slice(headerIndex + 1)) {
    if (line.trim() === "" && byId.size > 0) {
      break;
    }
    const match = MODEL_BULLET.exec(line);
    const id = match?.[1];
    if (!id) {
      continue;
    }
    const model = byId.get(id) ?? { id, label: labelFromModelId(id) };
    if (DEFAULT_MARKER.test(match[2])) {
      model.isDefault = true;
    }
    byId.set(id, model);
  }
  return [...byId.values()];
}

// trees/p66319/src/shared/agent-session/options/catalog-providers/agent-session-option-catalog-grok.ts
var GROK_EFFORT_CHOICES = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "xhigh", label: "Extra high" }
];
function grokEffort(ceiling) {
  const ceilingIndex = GROK_EFFORT_CHOICES.findIndex((choice) => choice.value === ceiling);
  return {
    // Keep effort: strict LaunchPreferences drops/rejects novel IDs at client/wire boundaries.
    id: "effort",
    label: "Reasoning effort",
    category: "thought_level",
    kind: {
      type: "select",
      choices: GROK_EFFORT_CHOICES.slice(0, ceilingIndex + 1),
      // Every grok model defaults to high; an untouched picker must not silently escalate.
      defaultValue: "high"
    },
    apply: {
      ...agentChoiceCliApply(
        "grok",
        [
          {
            kind: "value",
            names: ["--effort", "--reasoning-effort"],
            lift: "separate-and-long-equals"
          }
        ],
        "--reasoning-effort"
      ),
      midSession: { kind: "command", build: (value) => `/effort ${String(value)}` }
    }
  };
}
function parseGrokCatalogModels(stdout) {
  return parseGrokModelList(stdout).map((model) => ({ ...model, options: [] }));
}
var GROK_BUILTIN_MODEL_DESCRIPTIONS = {
  "grok-4.7": "xAI's latest frontier model",
  "grok-4.6": "xAI's previous frontier model",
  "grok-4.5": "An earlier xAI frontier model"
};
var GROK_SESSION_OPTION_CATALOG = {
  supportsWorkerLaunchPreferences: true,
  // Account and model config scope access; seed verified models and discover the rest.
  models: [
    {
      id: "grok-4.7",
      label: "Grok 4.7",
      description: GROK_BUILTIN_MODEL_DESCRIPTIONS["grok-4.7"],
      isDefault: true,
      options: [grokEffort("xhigh")]
    },
    {
      id: "grok-4.6",
      label: "Grok 4.6",
      description: GROK_BUILTIN_MODEL_DESCRIPTIONS["grok-4.6"],
      options: [grokEffort("xhigh")]
    },
    {
      id: "grok-4.5",
      label: "Grok 4.5",
      description: GROK_BUILTIN_MODEL_DESCRIPTIONS["grok-4.5"],
      options: [grokEffort("high")]
    }
  ],
  modelApply: {
    ...agentChoiceCliApply(
      "grok",
      [{ kind: "value", names: ["-m", "--model"], lift: "separate-and-long-equals" }],
      "-m"
    ),
    // agent-picker replaces the list and never persists a model, preventing -m emission.
    midSession: { kind: "command", build: (value) => `/model ${String(value)}` }
  },
  // Supply the picker menu for IDs absent from the launch seed; unsupported tiers warn.
  unknownModelOptions: [grokEffort("xhigh")],
  // Custom BYOK models can advertise max; grok parses it and warns, never fails, where a model lacks it.
  unknownModelLaunchOnlyEfforts: ["max"],
  // Authoritative discovery must retire stale IDs because grok fails launch on them.
  discoveredModelsAreAuthoritative: true,
  // Match the CLI's reported Default model and (default) row marker.
  defaultModelIsCliDefault: true,
  listModels: { command: "grok models", parse: parseGrokCatalogModels }
};

// trees/p66319/src/shared/agent-session/options/catalog-providers/agent-session-option-catalog-muse.ts
var MUSE_EFFORT = {
  id: "effort",
  label: "Reasoning effort",
  category: "thought_level",
  kind: {
    type: "select",
    choices: [
      { value: "minimal", label: "Minimal" },
      { value: "low", label: "Low" },
      { value: "medium", label: "Medium" },
      { value: "high", label: "High" },
      { value: "xhigh", label: "Extra high" },
      { value: "max", label: "Max" },
      { value: "ultra", label: "Ultra" }
    ],
    defaultValue: "high"
  },
  apply: {
    ...agentChoiceCliApply(
      "muse",
      [
        {
          kind: "value",
          names: ["--reasoning-effort"],
          lift: "separate-and-long-equals"
        }
      ],
      "--reasoning-effort"
    )
  }
};
var MUSE_SESSION_OPTION_CATALOG = {
  supportsWorkerLaunchPreferences: true,
  // Muse has account-scoped IDs and no listing command: seed no picker; let worker-start pass the caller's --model.
  models: [],
  modelApply: {
    ...agentChoiceCliApply(
      "muse",
      [
        {
          kind: "value",
          names: ["--model"],
          lift: "separate-and-long-equals"
        }
      ],
      "--model"
    )
  },
  unknownModelOptions: [MUSE_EFFORT]
};

// trees/p66319/src/shared/agent-session/options/model-catalog/omp-model-list-probe.ts
function parseJsonObject(stdout) {
  const trimmed = stdout.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start === -1 || end <= start) {
      return null;
    }
    try {
      return JSON.parse(trimmed.slice(start, end + 1));
    } catch {
      return null;
    }
  }
}
function ompModelSelector(provider, model) {
  return provider && model ? `${provider}/${model}` : null;
}
function parseOmpModelList(stdout) {
  const parsed = parseJsonObject(stdout);
  if (!parsed || typeof parsed !== "object" || !("models" in parsed)) {
    return [];
  }
  const rows = parsed.models;
  if (!Array.isArray(rows)) {
    return [];
  }
  const byId = /* @__PURE__ */ new Map();
  for (const row of rows) {
    const value = row;
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      continue;
    }
    const provider = "provider" in value && typeof value.provider === "string" ? value.provider.trim() : "";
    const bareId = "id" in value && typeof value.id === "string" ? value.id.trim() : "";
    const selector = "selector" in value && typeof value.selector === "string" ? value.selector.trim() : "";
    const id = selector || ompModelSelector(provider, bareId);
    if (!id || byId.has(id)) {
      continue;
    }
    const name = "name" in value && typeof value.name === "string" ? value.name.trim() : "";
    const contextWindow = "contextWindow" in value && typeof value.contextWindow === "number" ? value.contextWindow : null;
    byId.set(id, {
      id,
      label: name || labelFromModelId(id),
      // Provider distinguishes identical model labels across accounts/providers.
      ...provider ? { description: provider } : {},
      ...contextWindow !== null && Number.isFinite(contextWindow) && contextWindow > 0 ? { contextWindowTokens: contextWindow } : {}
    });
  }
  return [...byId.values()];
}

// trees/p66319/src/shared/agent-session/options/catalog-providers/agent-session-option-catalog-omp.ts
function parseOmpCatalogModels(stdout) {
  return parseOmpModelList(stdout).map((model) => ({ ...model, options: [] }));
}
var OMP_THINKING = {
  id: "effort",
  label: "Thinking",
  category: "thought_level",
  kind: {
    type: "select",
    choices: [
      { value: "off", label: "Off" },
      { value: "minimal", label: "Minimal" },
      { value: "low", label: "Low" },
      { value: "medium", label: "Medium" },
      { value: "high", label: "High" },
      { value: "xhigh", label: "Extra high" },
      { value: "max", label: "Max" },
      { value: "auto", label: "Auto" }
    ],
    // OMP's own config decides the level when none is sent; no listed choice stands for it.
    defaultValue: ""
  },
  apply: agentChoiceCliApply(
    "omp",
    [{ kind: "value", names: ["--thinking"], lift: "separate-and-long-equals" }],
    "--thinking"
  )
};
var OMP_SESSION_OPTION_CATALOG = {
  supportsWorkerLaunchPreferences: true,
  // OMP models depend on configured provider keys; unknown /model IDs fail. Seed none, discover picker rows, and retain the hook-reported current model.
  models: [],
  modelApply: {
    ...agentChoiceCliApply(
      "omp",
      [
        {
          kind: "value",
          names: ["--model"],
          lift: "separate-and-long-equals"
        }
      ],
      "--model"
    ),
    // OMP only opens its TUI picker for /model; our extension applies the exact selector.
    midSession: { kind: "command", build: (value) => `/orca-model ${String(value)}` }
  },
  // Saved model IDs remain launch selections even when discovery no longer lists them.
  discoveredModelsAreAuthoritative: true,
  unknownModelOptions: [OMP_THINKING],
  listModels: { command: "omp models --json", parse: parseOmpCatalogModels }
};

// trees/p66319/src/shared/agent-session/options/model-catalog/agent-model-catalog-ownership.ts
var EXPIRING_AGENT_MODEL_LISTING_TTL_MS = 15 * 6e4;

// trees/p66319/src/shared/agent-session/options/reconciliation/structured-agent-session-effective-effort.ts
var PI_THINKING_LEVELS = [
  "off",
  "minimal",
  "low",
  "medium",
  "high",
  "xhigh",
  "max"
];

// trees/p66319/src/shared/agent-session/options/catalog-providers/agent-session-option-catalog-pi.ts
var PI_LAUNCH_OPTION_CATALOG = {
  supportsWorkerLaunchPreferences: true,
  // Pi models depend on configured providers; ids are opaque `provider/id` selectors.
  models: [],
  modelApply: agentChoiceCliApply(
    "pi",
    [
      {
        kind: "value",
        names: ["--model"],
        lift: "separate-and-long-equals",
        // Pi's CLI fuzzy-matches `--model`; chats need exact ids, so Arguments never become a model choice.
        recognizes: () => false
      }
    ],
    "--model"
  ),
  unknownModelOptions: [
    {
      id: "effort",
      label: "Reasoning effort",
      category: "thought_level",
      kind: {
        type: "select",
        choices: PI_THINKING_LEVELS.map((level) => ({ value: level, label: level })),
        // Pi's own config decides the level when none is sent.
        defaultValue: ""
      },
      apply: agentChoiceCliApply(
        "pi",
        [
          {
            kind: "value",
            names: ["--thinking"],
            lift: "separate-and-long-equals",
            recognizes: (value) => PI_THINKING_LEVELS.includes(value)
          }
        ],
        "--thinking"
      )
    }
  ]
};

// trees/p66319/src/shared/agent-session/options/agent-session-option-catalog.ts
var CATALOGS = {
  antigravity: ANTIGRAVITY_SESSION_OPTION_CATALOG,
  claude: CLAUDE_SESSION_OPTION_CATALOG,
  codebuddy: CODEBUDDY_SESSION_OPTION_CATALOG,
  codex: CODEX_SESSION_OPTION_CATALOG,
  gemini: GEMINI_SESSION_OPTION_CATALOG,
  cursor: CURSOR_SESSION_OPTION_CATALOG,
  grok: GROK_SESSION_OPTION_CATALOG,
  muse: MUSE_SESSION_OPTION_CATALOG,
  omp: OMP_SESSION_OPTION_CATALOG
};
function getAgentSessionOptionCatalog(agent) {
  return CATALOGS[optionCatalogAgent(agent)] ?? null;
}
function findCatalogModel(catalog, modelId) {
  return catalog.models.find((model) => model.id === modelId);
}
function getAgentSessionOptionLaunchCatalog(agent) {
  return agent === "copilot" ? COPILOT_LAUNCH_OPTION_CATALOG : agent === "opencode" ? OPENCODE_LAUNCH_OPTION_CATALOG : agent === "pi" ? PI_LAUNCH_OPTION_CATALOG : agent === "dsh" ? DSH_LAUNCH_OPTION_CATALOG : getAgentSessionOptionCatalog(agent);
}

// trees/p66319/src/shared/agent-launch/permissions/grok-launch-option-names.ts
var GROK_LAUNCH_SWITCHES = [
  "-c",
  "--continue",
  "--debug",
  "--disable-web-search",
  "--experimental-memory",
  "--force-login",
  "--fork-session",
  "--fs-read",
  "--fs-write",
  "--fullscreen",
  "-h",
  "--help",
  "--include-partial-messages",
  "--leader",
  "--log-sampling",
  "--memory-flush",
  "--minimal",
  "--no-alt-screen",
  "--no-ask-user",
  "--no-auto-update",
  "--no-leader",
  "--no-memory",
  "--no-plan",
  "--no-subagents",
  "--no-wait-for-background",
  "--oauth",
  "--restore-code",
  "--terminal",
  "--todo-gate",
  "--verbatim",
  "-v",
  "-V",
  "--version"
];
var GROK_LAUNCH_VALUE_OPTIONS = [
  "--agent",
  "--agents",
  "--append-system-prompt",
  "--background-wait-timeout",
  "--client-identifier",
  "--compaction-detail",
  "--compaction-mode",
  "--cwd",
  "--debug-file",
  "--hunk-tracker-mode",
  "--installer",
  "--json-schema",
  "--leader-socket",
  "--load",
  "--max-turns",
  "--output-format",
  "-p",
  "--print",
  "--prompt-file",
  "--prompt-json",
  "--ref",
  "--rules",
  "-s",
  "--session-id",
  "--single",
  "--storage-mode",
  "--system-prompt",
  "--system-prompt-override",
  "--worktree-ref"
];

// trees/p66319/src/shared/agent-launch/permissions/copilot-launch-option-names.ts
var COPILOT_PERMISSION_CARRIERS = [
  "--allow-all",
  "--allow-all-tools",
  "--allow-all-paths",
  "--allow-all-urls",
  "--allow-tool",
  "--allow-url",
  "--assisted-approval",
  "--yolo"
];
var COPILOT_LAUNCH_SWITCHES = [
  "--disable-builtin-mcps",
  "--disable-client-telemetry",
  "--disallow-temp-dir",
  "--enable-all-github-mcp-tools",
  "--experimental",
  "--no-ask-user",
  "--no-auto-update",
  "--no-experimental",
  "--sandbox"
];
var COPILOT_VARIADIC = [
  "--allow-tool",
  "--allow-url",
  "--available-tools",
  "--deny-tool",
  "--deny-url",
  "--excluded-tools",
  "--secret-env-vars"
];
var COPILOT_LAUNCH_VALUE_OPTIONS = [
  "--add-dir",
  "--add-github-mcp-tool",
  "--add-github-mcp-toolset",
  "--additional-mcp-config",
  "--agent",
  "--allow-tool",
  "--allow-url",
  "--auto-tier",
  "--available-tools",
  "--context",
  "--deny-tool",
  "--deny-url",
  "--disable-mcp-server",
  "--enable-mcp-server",
  "--excluded-tools",
  "--log-dir",
  "--log-level",
  "--max-ai-credits",
  "--max-autopilot-continues",
  "--mode",
  "--model",
  "--plugin-dir",
  "--reasoning-effort",
  "--secret-env-vars"
];

// trees/p66319/src/shared/agent-launch/permissions/agent-permission-args.ts
var CODEX_PERMISSION_CONFIG_ROOTS = [
  "approval_policy",
  "sandbox_mode",
  "approvals_reviewer",
  "sandbox_workspace_write"
];
var CLAUDE_PERMISSION_OPTIONS = [
  "--permission-mode",
  "--dangerously-skip-permissions",
  "--allow-dangerously-skip-permissions",
  "--permission-prompt-tool",
  "--permission-prompts",
  "--allowedTools",
  "--allowed-tools",
  "--disallowedTools",
  "--disallowed-tools"
];
var CLAUDE_SWITCHES = [
  "--allow-dangerously-skip-permissions",
  "--ax-screen-reader",
  "--bg",
  "--background",
  "--bare",
  "--brief",
  "--chrome",
  "-c",
  "--continue",
  "--dangerously-skip-permissions",
  "--desktop",
  "--disable-slash-commands",
  "--exclude-dynamic-system-prompt-sections",
  "--fork-session",
  "--forward-subagent-text",
  "-h",
  "--help",
  "--ide",
  "--include-hook-events",
  "--include-partial-messages",
  "--no-chrome",
  "--no-session-persistence",
  "-p",
  "--print",
  "--replay-user-messages",
  "--restricted",
  "--safe-mode",
  "--strict-mcp-config",
  "--verbose",
  "-v",
  "--version"
];
var EXTRA_CARRIERS = {
  claude: CLAUDE_PERMISSION_OPTIONS,
  "claude-agent-teams": CLAUDE_PERMISSION_OPTIONS,
  codex: ["-a", "--ask-for-approval", "-s", "--sandbox", "--yolo", "--not-so-yolo", "--full-auto"],
  grok: ["--permission-mode", "--always-approve", "--yolo", "--dangerously-skip-permissions"],
  gemini: ["--approval-mode", "-y"],
  // Why: Cursor exits when --auto-review meets --force (or its -f, --yolo aliases).
  cursor: ["-f", "--force"],
  // Why: agy parses Go flags, accepting single-dash aliases for --mode and --dangerously-skip-permissions.
  antigravity: ["-mode", "-dangerously-skip-permissions"],
  // Why: Kimi rejects --yolo (and its aliases) combined with --auto.
  kimi: ["-y", "--yolo", "--yes", "--auto-approve"],
  copilot: COPILOT_PERMISSION_CARRIERS
};
var CODEX_VALUES = [
  "-a",
  "--ask-for-approval",
  "-s",
  "--sandbox",
  "-c",
  "--config",
  "-m",
  "--model",
  "--local-provider",
  "--enable",
  "--disable"
];
var EXTRA_VALUES = {
  codex: CODEX_VALUES,
  antigravity: ["-mode"],
  gemini: ["--approval-mode"],
  grok: GROK_LAUNCH_VALUE_OPTIONS,
  copilot: COPILOT_LAUNCH_VALUE_OPTIONS
};
var EXTRA_SWITCHES = {
  claude: CLAUDE_SWITCHES,
  "claude-agent-teams": CLAUDE_SWITCHES,
  grok: GROK_LAUNCH_SWITCHES,
  copilot: COPILOT_LAUNCH_SWITCHES
};
var MODEL_VALUES = ["--model", "--effort"];
var CLAUDE_VARIADIC = [
  "--tools",
  "--allowedTools",
  "--allowed-tools",
  "--disallowedTools",
  "--disallowed-tools",
  "--add-dir",
  "--mcp-config",
  "--betas",
  "--plugin-dir"
];
var PERMISSION_LAUNCH_GRAMMARS = [
  "posix",
  "powershell",
  "cmd"
];
function words(text) {
  const parsed = tokenizeStartupCommand(text, "posix");
  return parsed.ok ? parsed.tokens : [];
}
function optionName(agent, token) {
  if (agent !== "antigravity" && (agent === "codex" && /^-[acs].+/.test(token) || /^-m.+/.test(token))) {
    return token.slice(0, 2);
  }
  return token.split("=", 1)[0];
}
function isPermissionConfig(value) {
  if (!value?.includes("=")) {
    return false;
  }
  const root = value.slice(0, value.indexOf("=")).trim().split(".")[0];
  return CODEX_PERMISSION_CONFIG_ROOTS.some((key) => key === root);
}
function permissionOptionInventory(agent) {
  const forms = agentChoiceCliForms(agent);
  const recipes = agentPermissionChoices(agent).flatMap((choice) => {
    const tokens = words(agentPermissionArgs(agent, choice));
    return tokens.map((token, index) => ({ token, next: tokens[index + 1] }));
  });
  const carriers = new Set(EXTRA_CARRIERS[agent]);
  const values = new Set(EXTRA_VALUES[agent]);
  const switches = new Set(EXTRA_SWITCHES[agent]);
  for (const { token, next } of recipes) {
    if (!token.startsWith("-")) {
      continue;
    }
    const name = optionName(agent, token);
    if (name !== "-c" && name !== "--config") {
      carriers.add(name);
    }
    if (token === name && next && !next.startsWith("-")) {
      values.add(name);
    } else {
      switches.add(name);
    }
  }
  for (const { form } of forms) {
    if (form.kind !== "recipe") {
      form.names.forEach((name) => values.add(name));
    }
  }
  return { carriers, values, switches };
}
function analyzeAgentChoiceWords(agent, tokens, inventory = permissionOptionInventory(agent)) {
  const claude = agent === "claude" || agent === "claude-agent-teams";
  const required2 = agentRequiredValueOptions(agent);
  const roles = [];
  const optionIndices = /* @__PURE__ */ new Set();
  let uncertain = false;
  let terminated = false;
  const carrierIndices = [];
  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (terminated) {
      roles[index] = "positional";
      continue;
    }
    if (token === "--" && !uncertain) {
      roles[index] = "terminator";
      terminated = true;
      continue;
    }
    const name = optionName(agent, token);
    const inline = token !== name;
    const value = inline ? token.slice(name.length + (token[name.length] === "=" ? 1 : 0)) : tokens[index + 1];
    const policy = inventory.carriers.has(name) || agent === "codex" && ["-c", "--config"].includes(name) && isPermissionConfig(value);
    if (policy) {
      carrierIndices.push(index);
    }
    const knownValue = inventory.values.has(name) || required2.includes(name) || ["claude", "claude-agent-teams", "grok", "codex"].includes(agent) && MODEL_VALUES.includes(name);
    const known = knownValue || inventory.carriers.has(name) || inventory.switches.has(name) || agent === "codex" && ["--search", "--oss", "--no-alt-screen", "--no-daemon"].includes(name);
    roles[index] = uncertain || !known ? "uncertain" : `option:${name}`;
    if (!uncertain && known) {
      optionIndices.add(index);
    }
    if (!known) {
      uncertain = true;
    }
    if (!knownValue || inline || uncertain) {
      continue;
    }
    const consumesDash = required2.includes(name);
    if (value === void 0 || !consumesDash && value.startsWith("-")) {
      continue;
    }
    roles[++index] = uncertain ? "uncertain" : `value:${name}`;
    if (claude && CLAUDE_VARIADIC.includes(name) || agent === "copilot" && COPILOT_VARIADIC.some((flag) => flag === name)) {
      while (tokens[index + 1] !== void 0 && !tokens[index + 1].startsWith("-")) {
        roles[++index] = uncertain ? "uncertain" : `value:${name}`;
      }
    }
  }
  return { roles, optionIndices, carrier: carrierIndices.length > 0, carrierIndices };
}
function agentArgsSetPermission(agent, text) {
  return PERMISSION_LAUNCH_GRAMMARS.some((grammar) => {
    const parsed = tokenizeStartupCommand(text ?? "", grammar);
    return parsed.ok && analyzeAgentChoiceWords(agent, parsed.tokens).carrier;
  });
}
function agentChoiceCliForms(agent) {
  const catalog = getAgentSessionOptionLaunchCatalog(agent);
  const options = [
    ...catalog?.unknownModelOptions ?? [],
    ...catalog?.models.flatMap((model) => model.options) ?? []
  ];
  const forms = (catalog?.modelApply.cli ?? []).map(
    (form) => ({ key: "model", form })
  );
  for (const option of options) {
    for (const form of option.apply.cli ?? []) {
      if (!forms.some(
        (entry) => entry.key === option.id && JSON.stringify(entry.form) === JSON.stringify(form)
      )) {
        forms.push({ key: option.id, form });
      }
    }
  }
  for (const value of agentPermissionChoices(agent)) {
    const recipe = words(agentPermissionArgs(agent, value));
    if (recipe.length) {
      forms.push({ key: "permissionMode", form: { kind: "recipe", words: recipe, value } });
    }
  }
  return forms;
}
function agentPermissionArgsForLaunch(agent, choice, text) {
  return choice === "own" ? "" : agentArgsSetPermission(agent, text) ? null : agentPermissionArgs(agent, allowedAgentPermission(choice));
}

// trees/p66319/src/shared/agent-launch/permissions/agent-permission-env.ts
function permissionEnvNameMatches(left, right, platform) {
  return platform === "win32" ? left.toLowerCase() === right.toLowerCase() : left === right;
}

// trees/p66319/src/shared/agent-launch/permissions/agent-full-access-args.ts
var CLAUDE_FORMS = [
  ["--dangerously-skip-permissions"],
  ["--allow-dangerously-skip-permissions"],
  ["--permission-mode", "bypassPermissions"]
];
var EXTRA_FORMS = {
  claude: CLAUDE_FORMS,
  "claude-agent-teams": CLAUDE_FORMS,
  openclaude: CLAUDE_FORMS,
  codebuddy: CLAUDE_FORMS,
  qoder: CLAUDE_FORMS,
  "qoder-cn": CLAUDE_FORMS,
  opencode: [["--dangerously-skip-permissions"]],
  kilo: [["--dangerously-skip-permissions"]],
  codex: [["--yolo"], ["-s", "danger-full-access"], ["--sandbox", "danger-full-access"]],
  grok: [["--always-approve"], ["--yolo"], ["--dangerously-skip-permissions"]],
  gemini: [["-y"], ["--approval-mode", "yolo"]],
  "qwen-code": [["--yolo"], ["-y"]],
  antigravity: [["-dangerously-skip-permissions"]],
  cursor: [["--force"], ["-f"]],
  copilot: [["--allow-all"], ["--allow-all-tools"], ["--allow-all-paths"], ["--allow-all-urls"]],
  devin: [["--permission-mode", "dangerous"]],
  kiro: [["-a"]],
  crush: [["-y"]]
};
var CODEX_SANDBOX_CONFIG = /^sandbox_mode\s*=\s*["']?danger-full-access["']?$/;
function fullAccessForms(agent) {
  const parsed = tokenizeStartupCommand(YOLO_TUI_AGENT_ARGS[agent] ?? "", "posix");
  const tokens = parsed.ok ? parsed.tokens : [];
  const forms = [...EXTRA_FORMS[agent] ?? []];
  for (let index = 0; index < tokens.length; index += 1) {
    const next = tokens[index + 1];
    forms.push(
      next !== void 0 && !next.startsWith("-") ? [tokens[index], tokens[++index]] : [tokens[index]]
    );
  }
  return forms;
}
function fullAccessLength(agent, forms, tokens, index) {
  const token = tokens[index];
  const next = tokens[index + 1];
  for (const [flag, value] of forms) {
    if (value === void 0) {
      if (token === flag || token === `${flag}=true`) {
        return 1;
      }
    } else if (token === flag && next === value) {
      return 2;
    } else if (token === `${flag}=${value}` || /^-\w$/.test(flag) && token === flag + value) {
      return 1;
    }
  }
  if (agent === "codex") {
    if ((token === "-c" || token === "--config") && CODEX_SANDBOX_CONFIG.test(next ?? "")) {
      return 2;
    }
    const inline = /^(?:-c=?|--config=)(.+)$/.exec(token)?.[1];
    return inline && CODEX_SANDBOX_CONFIG.test(inline) ? 1 : 0;
  }
  return 0;
}
function agentExecutableIndex(agent, tokens, shell) {
  const names = getTuiAgentDetectCommands(TUI_AGENT_CONFIG[agent]);
  return findAgentExecutableIndex(tokens, shell, (token) => isAgentExecutableToken(token, names));
}
function withoutFullAccessArgs(agent, text, shell) {
  const parsed = tokenizeStartupCommand(text, shell);
  return parsed.ok ? cutText(text, parsed.spans, fullAccessRanges(agent, parsed.tokens, 0, true)) : text;
}
function withoutFullAccessCommand(agent, command, shell) {
  const parsed = tokenizeStartupCommand(command, shell);
  if (!parsed.ok) {
    return command;
  }
  const executable = agentExecutableIndex(agent, parsed.tokens, shell);
  const words2 = fullAccessRanges(agent, parsed.tokens, executable + 1, executable !== -1);
  const variables = fullAccessAssignments(agent, parsed.tokens, executable);
  const allowed = cutText(command, parsed.spans, [...variables, ...words2]);
  return agent === "codex" ? withCodexResumePermission(allowed, shell) : allowed;
}
function fullAccessRanges(agent, all, first, endsAtTerminator) {
  const forms = fullAccessForms(agent);
  const tokens = all.slice(first);
  const { roles } = analyzeAgentChoiceWords(agent, tokens);
  const ranges = [];
  for (let index = 0; index < tokens.length; index += 1) {
    if (roles[index]?.startsWith("value:")) {
      continue;
    }
    if (endsAtTerminator && tokens[index] === "--") {
      break;
    }
    const length = fullAccessLength(agent, forms, tokens, index);
    if (length) {
      ranges.push([first + index, first + index + length]);
      index += length - 1;
    }
  }
  return ranges;
}
function fullAccessAssignments(agent, tokens, executable) {
  const grants = Object.entries(YOLO_TUI_AGENT_ENV[agent] ?? {}).map(
    ([name, value]) => `${name}=${value}`
  );
  const before = executable === -1 ? tokens : tokens.slice(0, executable);
  return before.flatMap((token, index) => grants.includes(token) ? [[index, index + 1]] : []);
}
function cutText(text, spans, ranges) {
  let kept = "";
  let from = 0;
  for (const [start, end] of ranges) {
    kept += text.slice(from, spans[start].start).trimEnd();
    from = spans[end - 1].end;
  }
  return from === 0 ? text : (kept + text.slice(from)).trim();
}
var CODEX_NAMES_SANDBOX = /^(?:-s|--sandbox(?:=|$)|--approve-for-me$|--full-auto$|sandbox_mode\s*=)/;
var CODEX_NAMES_APPROVAL = /^(?:-a|--ask-for-approval(?:=|$)|approval_policy\s*=)/;
function withCodexResumePermission(command, shell) {
  const parsed = tokenizeStartupCommand(command, shell);
  if (!parsed.ok) {
    return command;
  }
  const executable = agentExecutableIndex("codex", parsed.tokens, shell);
  const all = parsed.tokens.slice(executable + 1);
  const { roles } = analyzeAgentChoiceWords("codex", all);
  const isWord = (index) => !roles[index]?.startsWith("value:") || /^value:(?:-c|--config)$/.test(roles[index]);
  const ends = (from) => {
    const at2 = all.findIndex((arg, index) => index >= from && arg === "--" && isWord(index));
    return at2 === -1 ? all.length : at2;
  };
  const subcommand = all.findIndex(
    (arg, index) => (arg === "resume" || arg === "fork") && isWord(index)
  );
  if (subcommand === -1 || executable !== -1 && ends(0) < subcommand) {
    return command;
  }
  const args = all.filter((_, index) => index < ends(subcommand) && isWord(index));
  if (args.some((arg) => CODEX_NAMES_SANDBOX.test(arg))) {
    return command;
  }
  const added = args.some((arg) => CODEX_NAMES_APPROVAL.test(arg)) ? ["-s", "read-only"] : agentPermissionArgs("codex", "ask").split(" ");
  const quoted = added.map((arg) => quoteStartupArg(arg, shell)).join(" ");
  const at = executable === -1 ? parsed.spans[subcommand].start : parsed.spans[executable].end + 1;
  return `${command.slice(0, at)}${quoted} ${command.slice(at)}`;
}
function withoutFullAccessEnv(agent, env, platform) {
  const grants = Object.entries(
    Object.entries(YOLO_TUI_AGENT_ENV).find(([name]) => name === agent)?.[1] ?? {}
  );
  return isAgentFullAccessBlocked() && grants.length ? Object.fromEntries(
    Object.entries(env).filter(
      ([name, value]) => !grants.some(
        ([grant, granted]) => permissionEnvNameMatches(name, grant, platform) && value === granted
      )
    )
  ) : env;
}
function withoutBlockedFullAccess(launch, context) {
  if (!isAgentFullAccessBlocked()) {
    return launch;
  }
  const { agent, platform, shell } = context;
  const override = launch.cmdOverrides?.[agent];
  return {
    ...launch,
    ...override ? {
      cmdOverrides: {
        ...launch.cmdOverrides,
        [agent]: withoutFullAccessCommand(agent, override, shell)
      }
    } : {},
    ...launch.agentArgs ? { agentArgs: withoutFullAccessArgs(agent, launch.agentArgs, shell) } : {},
    ...launch.agentCommand ? { agentCommand: withoutFullAccessCommand(agent, launch.agentCommand, shell) } : {},
    ...launch.agentEnv ? { agentEnv: withoutFullAccessEnv(agent, launch.agentEnv, platform) } : {}
  };
}

// trees/p66319/src/shared/agent-launch/startup/omp-draft-launch.ts
var FUNCTION_NAME = "__orca_omp_draft";
var OMP_DRAFT_LAUNCH_PREFIX = `eval 'builtin --query set' 2>/dev/null && eval 'function ${FUNCTION_NAME}; `;

// trees/p66319/src/shared/agent-launch/startup/powershell-call-operator.ts
var POWERSHELL_PROGRAM_CALL_OPERATOR = /^[ \t]*&[ \t]+(?![ \t{])/;
function withPowerShellCallOperator(command, shell) {
  return shell === "powershell" && /^\s*['"]/.test(command) ? `& ${command.trimStart()}` : command;
}
function withPlanPowerShellCallOperator(plan, shell) {
  return plan && { ...plan, launchCommand: withPowerShellCallOperator(plan.launchCommand, shell) };
}
function startupProgramTokenIndex(tokens, shell) {
  return shell === "powershell" && tokens[0] === "&" ? 1 : 0;
}

// trees/p66319/src/shared/agent-launch/startup/omp-fresh-launch.ts
var ORCA_OMP_FRESH_CONFIG_ENV = "ORCA_OMP_FRESH_CONFIG";
var VALUE_FLAGS = /* @__PURE__ */ new Set([
  "--model",
  "--provider",
  "--thinking",
  "--config",
  "--profile",
  "--extension",
  "-e",
  "--system-prompt",
  "--append-system-prompt",
  "--tools",
  "--skill",
  "--theme",
  "--api-key"
]);
var SWITCH_FLAGS = /* @__PURE__ */ new Set(["--no-extensions", "--no-skills", "--no-prompt-templates"]);
var CMD_FRESH_CONFIG_FOR = "for %! in (.) do @";
function withFreshOmpLaunch(command, shell, suffix = "") {
  const parsed = tokenizeStartupCommand(command, shell);
  const head = parsed.ok ? startupProgramTokenIndex(parsed.tokens, shell) : 0;
  if (!parsed.ok || parsed.spans.slice(head).some((span) => span.divergesFromShell)) {
    return command + suffix;
  }
  const executable = parsed.tokens[head]?.split(/[\\/]/).at(-1)?.toLowerCase();
  if (!["omp", "omp.exe", "omp.cmd", "omp.bat", "omp.sh", "omp.js"].includes(executable ?? "")) {
    return command + suffix;
  }
  let index = parsed.tokens[head + 1] === "launch" ? head + 2 : head + 1;
  for (; index < parsed.tokens.length; index++) {
    const token = parsed.tokens[index];
    const equals = token.indexOf("=");
    const flag = equals === -1 ? token : token.slice(0, equals);
    if (VALUE_FLAGS.has(flag)) {
      if (equals === -1 && ++index >= parsed.tokens.length) {
        return command + suffix;
      }
    } else if (!SWITCH_FLAGS.has(token)) {
      return command + suffix;
    }
  }
  const path = shell === "cmd" ? `"%~$${ORCA_OMP_FRESH_CONFIG_ENV}:!"` : shell === "powershell" ? `"$env:${ORCA_OMP_FRESH_CONFIG_ENV}"` : `"$${ORCA_OMP_FRESH_CONFIG_ENV}"`;
  const launch = `${withPowerShellCallOperator(command, shell)} --config ${path}${suffix}`;
  const error2 = "Orca: fresh OMP settings are unavailable on this host. Restart the terminal after updating Orca.";
  if (shell === "powershell") {
    return `if (${path} -and (Test-Path -LiteralPath ${path} -PathType Leaf)) { ${launch} } else { $global:LASTEXITCODE = 1; Write-Error '${error2}' }`;
  }
  if (shell === "cmd") {
    return `${CMD_FRESH_CONFIG_FOR}if exist ${path} (if not exist "${path.slice(1, -1)}\\*" (${launch}) else (echo ${error2} 1>&2 & verify invalid 2>nul)) else (echo ${error2} 1>&2 & verify invalid 2>nul)`;
  }
  const available = `printenv ${ORCA_OMP_FRESH_CONFIG_ENV} >/dev/null && test -f ${path}`;
  return `${available} || printf '%s\\n' '${error2}' >&2; ${available} && ${launch}`;
}

// trees/p66319/src/shared/shell/command-resolution/command-token-scanner.ts
function getCommandTokenPathBasename(token) {
  for (let index = token.length - 1; index >= 0; index -= 1) {
    const code = token.charCodeAt(index);
    if (code === 47 || code === 92) {
      return token.slice(index + 1);
    }
  }
  return token;
}

// trees/p66319/src/shared/agent-status/process/shell-process-detection.ts
var SHELL_NAMES = new Set(
  "|bash|zsh|sh|fish|cmd|cmd.exe|powershell|powershell.exe|pwsh|pwsh.exe|nu|ksh|mksh|dash|ash|tcsh|csh|elvish|xonsh".split(
    "|"
  )
);

// trees/p66319/src/shared/shell/launch/startup-command-submission.ts
function hasControlByte(line) {
  for (let i = 0; i < line.length; i += 1) {
    const code = line.charCodeAt(i);
    if (code < 32 || code === 127) {
      return true;
    }
  }
  return false;
}

// trees/p66319/src/shared/agent-session/lifecycle/resume/sleeping-agent-launch-config.ts
function buildSleepingAgentLaunchConfig(args) {
  return {
    ...args.agentCommand?.trim() ? { agentCommand: args.agentCommand } : {},
    agentArgs: args.agentArgs ?? "",
    // Startup env may contain prompt/pane transport; persist only Orca-managed launch inputs.
    agentEnv: args.agentEnv ? { ...args.agentEnv } : {},
    ...args.ompResumeFilePath?.trim() ? { ompResumeFilePath: args.ompResumeFilePath.trim() } : {},
    ...args.forkParentSessionId?.trim() ? { forkParentSessionId: args.forkParentSessionId.trim() } : {}
  };
}

// trees/p66319/src/shared/shell/launch/powershell-command-encoding.ts
function encodePowerShellCommand(command) {
  let bytes = "";
  for (let index = 0; index < command.length; index += 1) {
    const code = command.charCodeAt(index);
    bytes += String.fromCharCode(code & 255, code >>> 8);
  }
  return btoa(bytes);
}

// trees/p66319/src/shared/agent-launch/startup/hermes-startup-query.ts
var QUERY_ENV_LIMIT = 24e3;
var QUERY_PLACEHOLDER = "__ORCA_HERMES_STARTUP_QUERY__";
var QUERY_ARG_PLACEHOLDER = `--query=${QUERY_PLACEHOLDER}`;
var POSIX_QUERY_VARIABLE = "__orca_hermes_startup_query";
var POWERSHELL_QUERY_VARIABLE = "orcaHermesStartupQuery";
var POWERSHELL_NATIVE_QUERY_VARIABLE = "orcaHermesNativeQuery";
var ORCA_HERMES_STARTUP_QUERY_ENV = "ORCA_HERMES_STARTUP_QUERY";
function encodePosixEvalScript(command) {
  return Array.from(
    new TextEncoder().encode(command),
    (byte) => `\\0${byte.toString(8).padStart(3, "0")}`
  ).join("");
}
function tokenizeCommand(value, shell) {
  const tokenized = tokenizeStartupCommand(value, shell);
  return tokenized.ok && tokenized.tokens.length > 0 ? tokenized.tokens : null;
}
function isHermesExecutableToken(value) {
  const basename2 = value.replaceAll("\\", "/").split("/").pop()?.toLowerCase() ?? "";
  return basename2 === "hermes" || basename2 === "hermes.exe" || basename2 === "hermes.cmd";
}
var HERMES_VALUELESS_FLAGS = /* @__PURE__ */ new Set([
  "--tui",
  "--cli",
  "--verbose",
  "-v",
  "--quiet",
  "-Q",
  "--worktree",
  "-w",
  "--accept-hooks",
  "--checkpoints",
  "--yolo",
  "--pass-session-id",
  "--ignore-user-config",
  "--ignore-rules",
  "--safe-mode",
  "--dev"
]);
function findChatSubcommand(args) {
  for (let index = 0; index < args.length; index += 1) {
    const token = args[index];
    if (token === "chat") {
      return index;
    }
    if (token.startsWith("-") && !token.includes("=") && !HERMES_VALUELESS_FLAGS.has(token)) {
      index += 1;
    }
  }
  return -1;
}
function stripOrcaOwnedHermesArgs(args) {
  const normalized = [];
  for (let index = 0; index < args.length; index += 1) {
    const token = args[index];
    if (token === "--query" || token === "-q") {
      index += 1;
      continue;
    }
    if (token.startsWith("--query=") || token.startsWith("-q=") || token.startsWith("-q") && token.length > 2 || token === "--tui" || token === "--cli") {
      continue;
    }
    normalized.push(token);
  }
  return normalized;
}
function normalizeHermesArgv(baseArgv, configuredArgv, shell) {
  const executableCandidates = [];
  for (let index = 0; index < baseArgv.length; index += 1) {
    if (isHermesExecutableToken(baseArgv[index])) {
      executableCandidates.push(index);
    }
  }
  let anchoredExecutable;
  for (const index of executableCandidates) {
    if (findChatSubcommand(baseArgv.slice(index + 1)) !== -1) {
      anchoredExecutable = index;
    }
  }
  const executableIndex = anchoredExecutable ?? executableCandidates.at(-1) ?? -1;
  if (executableIndex === -1) {
    return null;
  }
  let commandPrefix = baseArgv.slice(startupProgramTokenIndex(baseArgv, shell), executableIndex + 1);
  let assignmentCount = 0;
  while (/^[A-Za-z_][A-Za-z0-9_]*=/.test(commandPrefix[assignmentCount] ?? "")) {
    assignmentCount += 1;
  }
  if (assignmentCount > 0) {
    if (!isPosixStartupShell(shell)) {
      return null;
    }
    commandPrefix = ["env", ...commandPrefix];
  }
  const baseArgs = baseArgv.slice(executableIndex + 1);
  const chatIndex = findChatSubcommand(baseArgs);
  const baseArgsWithoutChat = chatIndex === -1 ? baseArgs : baseArgs.filter((_, index) => index !== chatIndex);
  const configuredChatIndex = findChatSubcommand(configuredArgv);
  const configuredArgsWithoutChat = configuredChatIndex === -1 ? configuredArgv : configuredArgv.filter((_, index) => index !== configuredChatIndex);
  return [
    ...commandPrefix,
    "chat",
    QUERY_ARG_PLACEHOLDER,
    ...stripOrcaOwnedHermesArgs(baseArgsWithoutChat),
    ...stripOrcaOwnedHermesArgs(configuredArgsWithoutChat),
    "--tui"
  ];
}
function buildQueryCommand(argv, shell) {
  if (!isPosixStartupShell(shell)) {
    const invocation2 = buildShellCommandFromArgv(argv, "powershell").replace(
      quoteStartupArg(QUERY_ARG_PLACEHOLDER, "powershell"),
      `"--query=$${POWERSHELL_NATIVE_QUERY_VARIABLE}"`
    );
    const script2 = `$${POWERSHELL_QUERY_VARIABLE} = $env:${ORCA_HERMES_STARTUP_QUERY_ENV}; $${POWERSHELL_NATIVE_QUERY_VARIABLE} = $${POWERSHELL_QUERY_VARIABLE} -replace '(\\\\*)"', '$1$1\\"'; Remove-Item Env:${ORCA_HERMES_STARTUP_QUERY_ENV} -ErrorAction SilentlyContinue; ${invocation2}`;
    return `powershell.exe -NoProfile -EncodedCommand ${encodePowerShellCommand(script2)}`;
  }
  const invocation = buildShellCommandFromArgv(argv, "posix").replace(
    quoteStartupArg(QUERY_ARG_PLACEHOLDER, "posix"),
    `"--query=\${${POSIX_QUERY_VARIABLE}}"`
  );
  const encodedInvocation = encodePosixEvalScript(invocation);
  const script = `${POSIX_QUERY_VARIABLE}="\${${ORCA_HERMES_STARTUP_QUERY_ENV}}"; unset ${ORCA_HERMES_STARTUP_QUERY_ENV}; eval "$(printf %b "${encodedInvocation}")"`;
  return `sh -c ${quoteStartupArg(script, shell)}`;
}
function planHermesStartupQuery(args) {
  const baseArgv = tokenizeCommand(args.baseCommand, args.shell);
  const configuredArgv = args.agentArgs?.trim() ? tokenizeCommand(args.agentArgs, args.shell) : [];
  if (!baseArgv || !configuredArgv) {
    return null;
  }
  const argv = normalizeHermesArgv(baseArgv, configuredArgv, args.shell);
  if (!argv) {
    return null;
  }
  const command = buildQueryCommand(argv, args.shell);
  const env = {
    ...args.agentEnv,
    [ORCA_HERMES_STARTUP_QUERY_ENV]: args.prompt
  };
  const envSize = Object.entries(env).reduce((total, [key, value]) => {
    if (args.platform === "win32") {
      return total + key.length + value.length + 2;
    }
    return total + new TextEncoder().encode(`${key}=${value}`).byteLength + 1;
  }, 0);
  const commandSize = args.platform === "win32" ? command.length : new TextEncoder().encode(command).byteLength;
  return commandSize + envSize <= QUERY_ENV_LIMIT ? { command, env } : null;
}

//
function getLineColFromPtr(string3, ptr) {
  let lines = string3.slice(0, ptr).split(/\r?\n/);
  return [lines.length, lines.pop().length + 1];
}
function makeCodeBlock(string3, line, column) {
  let lines = string3.split(/\r?\n/);
  let codeblock = "";
  let numberLen = (Math.log10(line + 1) | 0) + 1;
  for (let i = line - 1; i <= line + 1; i++) {
    let l = lines[i - 1];
    if (!l)
      continue;
    codeblock += i.toString().padEnd(numberLen, " ");
    codeblock += ":  ";
    codeblock += l;
    codeblock += "\n";
    if (i === line) {
      codeblock += " ".repeat(numberLen + column + 2);
      codeblock += "^\n";
    }
  }
  return codeblock;
}
var TomlError = class _TomlError extends Error {
  line;
  column;
  codeblock;
  constructor(message, options) {
    const [line, column] = getLineColFromPtr(options.toml, options.ptr);
    const codeblock = makeCodeBlock(options.toml, line, column);
    super(`Invalid TOML document: ${message}

${codeblock}`, options);
    this.line = line;
    this.column = column;
    this.codeblock = codeblock;
  }
  /** @internal */
  static x(message, ctx, ptr) {
    throw new _TomlError(message, { toml: ctx.s, ptr: ptr ?? ctx.p });
  }
};

//
function parseString(ctx) {
  let startPtr = ctx.p;
  let c = ctx.s.charCodeAt(ctx.p++);
  let first = c;
  let isLiteral = c === 39;
  let isMultiline = c === ctx.s.charCodeAt(ctx.p) && c === ctx.s.charCodeAt(ctx.p + 1);
  if (isMultiline) {
    if ((c = ctx.s.charCodeAt(ctx.p += 2)) === 10)
      ctx.p++;
    else if (c === 13 && ctx.s.charCodeAt(ctx.p + 1) === 10)
      ctx.p += 2;
  }
  let parsed = "";
  let sliceStart = ctx.p;
  let state = 0;
  for (; ctx.p < ctx.s.length; ctx.p++) {
    c = ctx.s.charCodeAt(ctx.p);
    if (isMultiline && (c === 10 || c === 13 && ctx.s.charCodeAt(ctx.p + 1) === 10)) {
      state = state && 3;
    } else if (c < 32 && c !== 9 || c === 127) {
      TomlError.x("control characters are not allowed in strings", ctx);
    } else if ((!state || state === 3) && c === first && (!isMultiline || ctx.s.charCodeAt(ctx.p + 1) === first && ctx.s.charCodeAt(ctx.p + 2) === first)) {
      if (isMultiline) {
        if (ctx.s.charCodeAt(ctx.p + 3) === first)
          ctx.p++;
        if (ctx.s.charCodeAt(ctx.p + 3) === first)
          ctx.p++;
      }
      if (!state) {
        let s = ctx.s.slice(sliceStart, ctx.p);
        parsed = parsed ? parsed + s : s;
      }
      ctx.p += isMultiline ? 3 : 1;
      return parsed;
    } else if (!state) {
      if (!isLiteral && c === 92) {
        parsed += ctx.s.slice(sliceStart, sliceStart = ctx.p);
        state = 1;
      }
    } else if (state === 1) {
      if (c === 120 || c === 117 || c === 85) {
        let errPtr = ctx.p++ - 1;
        let value = 0;
        let len = c === 120 ? 2 : c === 117 ? 4 : 8;
        for (let j = 0; j < len; j++, ctx.p++) {
          let hex = ctx.s.charCodeAt(ctx.p);
          let digit = (
            /* 0-9 */
            hex >= 48 && hex <= 57 ? hex - 48 : (
              /* A-F */
              hex >= 65 && hex <= 70 ? hex - 65 + 10 : (
                /* a-f */
                hex >= 97 && hex <= 102 ? hex - 97 + 10 : -1
              )
            )
          );
          if (digit < 0)
            TomlError.x("invalid non-hex character in unicode escape", ctx);
          value = value << 4 | digit;
        }
        if (value < 0 || value > 1114111 || value >= 55296 && value <= 57343) {
          TomlError.x("invalid unicode escape", ctx, errPtr);
        }
        parsed += String.fromCodePoint(value);
        sliceStart = ctx.p--;
        state = 0;
      } else if (isMultiline && (c === 32 || c === 9)) {
        state = 2;
      } else {
        if (c === 98)
          parsed += "\b";
        else if (c === 116)
          parsed += "	";
        else if (c === 110)
          parsed += "\n";
        else if (c === 102)
          parsed += "\f";
        else if (c === 114)
          parsed += "\r";
        else if (c === 101)
          parsed += "\x1B";
        else if (c === 34)
          parsed += '"';
        else if (c === 92)
          parsed += "\\";
        else
          TomlError.x("unrecognised escape sequence", ctx);
        sliceStart = ctx.p + 1;
        state = 0;
      }
    } else if (c !== 32 && c !== 9) {
      if (state === 2)
        TomlError.x("invalid escape: only line-ending whitespace may be escaped", ctx, sliceStart);
      state = !isLiteral && c === 92 ? 1 : 0;
      sliceStart = ctx.p;
    }
  }
  TomlError.x("unfinished string", ctx, startPtr);
}

//
var DATE_TIME_RE = /^(\d{4}-\d{2}-\d{2})?[Tt ]?(?:(\d{2}):\d{2}(?::\d{2}(?:\.\d+)?)?)?(Z|z|[-+]\d{2}:\d{2})?$/i;
var TomlDate = class _TomlDate extends Date {
  #hasDate = false;
  #hasTime = false;
  #offset = null;
  constructor(date2, fasttype, unsafeDelim) {
    let hasDate = true;
    let hasTime = true;
    let offset = "Z";
    let c;
    if (typeof date2 === "string") {
      if (fasttype)
        prep: {
          if (fasttype < 3) {
            if (+date2.slice(11, 13) > 23) {
              date2 = "";
              break prep;
            }
            if (fasttype === 2) {
              offset = null;
              date2 += "Z";
            } else if ((c = date2.charCodeAt(date2.length - 1)) !== 90 && c !== 122) {
              offset = date2.slice(date2.length - 6);
            }
            if (unsafeDelim)
              date2 = date2.slice(0, 10) + "T" + date2.slice(11);
          } else if (fasttype === 4) {
            date2 = +date2.slice(0, 2) > 23 ? "" : `0000-01-01T${date2}Z`;
          }
          hasDate = fasttype !== 4;
          hasTime = fasttype !== 3;
        }
      else {
        let match = date2.match(DATE_TIME_RE);
        if (match) {
          if (!match[1]) {
            hasDate = false;
            date2 = `0000-01-01T${date2}`;
          }
          hasTime = !!match[2];
          hasTime && date2[10] === " " && (date2 = date2.replace(" ", "T"));
          if (match[2] && +match[2] > 23) {
            date2 = "";
          } else {
            offset = match[3] || null;
            if (!offset && hasTime)
              date2 += "Z";
          }
        } else {
          date2 = "";
        }
      }
    }
    super(date2);
    if (!isNaN(this.getTime())) {
      this.#hasDate = hasDate;
      this.#hasTime = hasTime;
      this.#offset = offset;
    }
  }
  isDateTime() {
    return this.#hasDate && this.#hasTime;
  }
  isLocal() {
    return !this.#hasDate || !this.#hasTime || !this.#offset;
  }
  isDate() {
    return this.#hasDate && !this.#hasTime;
  }
  isTime() {
    return this.#hasTime && !this.#hasDate;
  }
  isValid() {
    return this.#hasDate || this.#hasTime;
  }
  toISOString() {
    let iso = super.toISOString();
    if (this.isDate())
      return iso.slice(0, 10);
    if (this.isTime())
      return iso.slice(11, 23);
    if (this.#offset === null)
      return iso.slice(0, -1);
    if (this.#offset === "Z" || this.#offset === "z")
      return iso;
    let offset = +this.#offset.slice(1, 3) * 60 + +this.#offset.slice(4, 6);
    offset = this.#offset[0] === "-" ? offset : -offset;
    let offsetDate = new Date(this.getTime() - offset * 6e4);
    return offsetDate.toISOString().slice(0, -1) + this.#offset;
  }
  static wrapAsOffsetDateTime(jsDate, offset = "Z") {
    let date2 = new _TomlDate(jsDate);
    date2.#offset = offset;
    return date2;
  }
  static wrapAsLocalDateTime(jsDate) {
    let date2 = new _TomlDate(jsDate);
    date2.#offset = null;
    return date2;
  }
  static wrapAsLocalDate(jsDate) {
    let date2 = new _TomlDate(jsDate);
    date2.#hasTime = false;
    date2.#offset = null;
    return date2;
  }
  static wrapAsLocalTime(jsDate) {
    let date2 = new _TomlDate(jsDate);
    date2.#hasDate = false;
    date2.#offset = null;
    return date2;
  }
};

//
function isDigit(char, base = 10) {
  return base === 16 ? char > 47 && char < 58 || char > 64 && char < 71 || char > 96 && char < 103 : char > 47 && char < 48 + base;
}
function isEndOfValue(char, delim) {
  return char === 32 || char === 9 || char === 10 || char === 13 || // Structure end or next value delimiter
  delim && (char === delim || char === 44) || // Comment
  char === 35;
}
function extractValue(ctx, end) {
  let errPtr = ctx.p;
  let c = ctx.s.charCodeAt(ctx.p);
  if (c === 91 || c === 123) {
    ctx.d-- || TomlError.x("document contains excessively nested structures. aborting.", ctx);
    let value = c === 91 ? parseArray(ctx) : parseInlineTable(ctx);
    ctx.d++;
    return value;
  }
  if (c === 34 || c === 39) {
    return parseString(ctx);
  }
  if (c === 116) {
    if (ctx.s.charCodeAt(++ctx.p) !== 114 || ctx.s.charCodeAt(++ctx.p) !== 117 || ctx.s.charCodeAt(++ctx.p) !== 101)
      TomlError.x("invalid value", ctx, errPtr);
    return ctx.p++, true;
  }
  if (c === 102) {
    if (ctx.s.charCodeAt(++ctx.p) !== 97 || ctx.s.charCodeAt(++ctx.p) !== 108 || ctx.s.charCodeAt(++ctx.p) !== 115 || ctx.s.charCodeAt(++ctx.p) !== 101)
      TomlError.x("invalid value", ctx, errPtr);
    return ctx.p++, false;
  }
  if (c === 43 || c === 45) {
    return parseNumber(ctx, ctx.p, ctx.s.charCodeAt(++ctx.p), 44 - c, end);
  }
  if (ctx.s.charCodeAt(ctx.p + 4) === 45 && ctx.s.charCodeAt(ctx.p + 7) === 45) {
    return parseDate(ctx, c, end);
  }
  if (ctx.s.charCodeAt(ctx.p + 2) === 58) {
    return parseTime(ctx, c, end);
  }
  return parseNumber(ctx, ctx.p, c, 0, end);
}
function parseNumber(ctx, startPtr, startChr, sign, endChr) {
  let c = startChr;
  let state = 0;
  let hasUnderscores = false;
  if (c === 105) {
    if (ctx.s.charCodeAt(++ctx.p) !== 110 || ctx.s.charCodeAt(++ctx.p) !== 102)
      TomlError.x("invalid value", ctx, startPtr);
    return ctx.p++, (sign || 1) / 0;
  }
  if (c === 110) {
    if (ctx.s.charCodeAt(++ctx.p) !== 97 || ctx.s.charCodeAt(++ctx.p) !== 110)
      TomlError.x("invalid value", ctx, startPtr);
    return ctx.p++, NaN;
  }
  if (c === 48) {
    if (++ctx.p >= ctx.s.length || isEndOfValue(c = ctx.s.charCodeAt(ctx.p), endChr))
      return ctx.bi === true ? 0n : 0;
    if (!sign) {
      if (c === 120)
        return parseIntegerBaseN(ctx, startPtr, 16, endChr);
      else if (c === 98)
        return parseIntegerBaseN(ctx, startPtr, 2, endChr);
      else if (c === 111)
        return parseIntegerBaseN(ctx, startPtr, 8, endChr);
    }
    if (c === 46)
      state = 2;
    else if (c === 101 || c === 69)
      state = 4;
    else
      TomlError.x("illegal leading zero", ctx, startPtr);
  } else if (!isDigit(c))
    TomlError.x("invalid value", ctx, startPtr);
  while (++ctx.p < ctx.s.length && (c = ctx.s.charCodeAt(ctx.p), !isEndOfValue(c, endChr))) {
    if (!state)
      state = 1;
    if (c === 95) {
      if (!(state & 1))
        TomlError.x("illegal underscore", ctx);
      state += 11;
      hasUnderscores = true;
    } else if (state === 1 && c === 46)
      state = 2;
    else if ((state === 1 || state === 3) && (c === 101 || c === 69))
      state = 4;
    else if (state === 4 && (c === 43 || c === 45)) {
      state = 6;
    } else if (!isDigit(c))
      TomlError.x(`illegal character in numeric literal`, ctx);
    else if (state > 9)
      state -= 11;
    else if (!(state & 1))
      state++;
  }
  if (!state) {
    let val = (startChr - 48) * (sign || 1);
    return ctx.bi === true ? BigInt(val) : val;
  }
  if (!(state & 1))
    TomlError.x("unfinished numeric value", ctx, startPtr);
  let str = ctx.s.slice(startPtr, ctx.p);
  if (hasUnderscores)
    str = str.replaceAll("_", "");
  return state > 1 ? parseFloat(str) : parseInteger(ctx, str, 10, startPtr);
}
function parseIntegerBaseN(ctx, startPtr, base, endChr) {
  let c, underscore = 1;
  while (++ctx.p < ctx.s.length && (c = ctx.s.charCodeAt(ctx.p), !isEndOfValue(c, endChr))) {
    if (c === 95) {
      if (underscore & 1)
        TomlError.x("illegal underscore", ctx);
      underscore = 3;
    } else if (!isDigit(c, base))
      TomlError.x(`illegal character in numeric literal`, ctx);
    else if (underscore & 1)
      underscore--;
  }
  if (underscore & 1)
    TomlError.x("unfinished numeric value", ctx);
  let str = ctx.s.slice(startPtr + 2, ctx.p);
  if (underscore)
    str = str.replaceAll("_", "");
  return parseInteger(ctx, str, base, startPtr);
}
function parseInteger(ctx, str, base, startPtr) {
  if (ctx.bi !== true)
    int: {
      let val = parseInt(str, base);
      if (!Number.isSafeInteger(val)) {
        if (ctx.bi)
          break int;
        TomlError.x("integer value cannot be represented losslessly", ctx, startPtr);
      }
      return val;
    }
  return base === 10 ? BigInt(str) : BigInt((base === 2 ? "0b" : base === 8 ? "0o" : "0x") + str);
}
function parseDate(ctx, c, endChr) {
  let startPtr = ctx.p++, unsafeSeparator;
  if (!isDigit(c) || !isDigit(ctx.s.charCodeAt(ctx.p++)) || !isDigit(ctx.s.charCodeAt(ctx.p++)) || !isDigit(ctx.s.charCodeAt(ctx.p++))) {
    return parseNumber(ctx, ctx.p = startPtr, c, 0, endChr);
  }
  ctx.p += 5;
  if (!isDigit(ctx.s.charCodeAt(ctx.p++)))
    TomlError.x("invalid date-time: date part is malformed", ctx, startPtr);
  if (ctx.p >= ctx.s.length || ((c = ctx.s.charCodeAt(ctx.p)) !== 32 || (unsafeSeparator = true, !isDigit(ctx.s.charCodeAt(ctx.p + 1)))) && c !== 84 && c !== 116) {
    let t2 = ctx.s.slice(startPtr, ctx.p);
    return readDate(ctx, t2, 3, false, startPtr);
  }
  if (ctx.s.charCodeAt(ctx.p += 3) !== 58)
    TomlError.x("invalid date-time: time part is malformed", ctx, startPtr);
  if (ctx.s.charCodeAt(ctx.p += 3) === 58)
    ctx.p += 3;
  if (ctx.s.charCodeAt(ctx.p) === 46)
    while (isDigit(ctx.s.charCodeAt(++ctx.p)))
      ;
  if (c = ctx.s.charCodeAt(ctx.p)) {
    if (c === 90 || c === 122) {
      let t2 = ctx.s.slice(startPtr, ++ctx.p);
      return readDate(ctx, t2, 1, unsafeSeparator, startPtr, "[+00:00]");
    }
    if (c === 43 || c === 45) {
      let t2 = ctx.s.slice(startPtr, ctx.p += 6);
      return readDate(ctx, t2, 1, unsafeSeparator, startPtr, !ctx.ld && "[" + ctx.s.slice(ctx.p - 6, ctx.p) + "]");
    }
  }
  let t = ctx.s.slice(startPtr, ctx.p);
  return readDate(ctx, t, 2, unsafeSeparator, startPtr);
}
function parseTime(ctx, c, endChr) {
  let start = ctx.p;
  if (!isDigit(c) || !isDigit(ctx.s.charCodeAt(++ctx.p))) {
    return parseNumber(ctx, --ctx.p, c, 0, endChr);
  }
  if (ctx.s.charCodeAt(ctx.p += 4) === 58)
    ctx.p += 3;
  if (ctx.s.charCodeAt(ctx.p) === 46)
    while (isDigit(ctx.s.charCodeAt(++ctx.p)))
      ;
  let t = ctx.s.slice(start, ctx.p);
  return readDate(ctx, t, 4, false, start);
}
function readDate(ctx, str, type, unsafeDelim, errPtr, temporalSuffix) {
  if (ctx.ld) {
    let date2 = new TomlDate(str, type, unsafeDelim);
    if (!date2.isValid())
      TomlError.x("invalid date", ctx, errPtr);
    return date2;
  }
  try {
    if (temporalSuffix)
      str += temporalSuffix;
    switch (type) {
      case 1:
        return Temporal.ZonedDateTime.from(str);
      case 2:
        return Temporal.PlainDateTime.from(str);
      case 3:
        return Temporal.PlainDate.from(str);
      case 4:
        return Temporal.PlainTime.from(str);
    }
  } catch (e) {
    TomlError.x(e instanceof Error ? e.message : "" + e, ctx, errPtr);
  }
}

//
function skipComment(ctx) {
  for (; ctx.p < ctx.s.length; ctx.p++) {
    let c = ctx.s.charCodeAt(ctx.p);
    if (c === 10)
      break;
    if (c === 13 && ctx.s.charCodeAt(ctx.p + 1) === 10) {
      ctx.p++;
      break;
    }
    if (c < 32 && c !== 9 || c === 127) {
      TomlError.x("control characters are not allowed in comments", ctx);
    }
  }
}
function skipVoid(ctx, banNewLines, banComments) {
  let c;
  while (ctx.p < ctx.s.length) {
    while (ctx.p < ctx.s.length && ((c = ctx.s.charCodeAt(ctx.p)) === 32 || c === 9 || !banNewLines && (c === 10 || c === 13 && ctx.s.charCodeAt(ctx.p + 1) === 10)))
      ctx.p++;
    if (banComments || c !== 35)
      break;
    skipComment(ctx);
  }
}

//
function parseKey(ctx, end = 61) {
  let startPtr;
  let state = 0;
  let parsed = [];
  let sliceStart;
  let c = ctx.s.charCodeAt(startPtr = ctx.p);
  do {
    if (c === end) {
      if (!state)
        TomlError.x("unexpected end of key", ctx);
      if (state === 1)
        parsed.push(ctx.s.slice(sliceStart, ctx.p));
      return ctx.p++, parsed;
    } else if (c === 46) {
      if (!state)
        TomlError.x("illegal empty bare key", ctx);
      if (state === 1)
        parsed.push(ctx.s.slice(sliceStart, ctx.p));
      state = 0;
    } else if (!state && (c === 34 || c === 39)) {
      if (c === ctx.s.charCodeAt(ctx.p + 1) && c === ctx.s.charCodeAt(ctx.p + 2))
        TomlError.x("illegal quoted key: multiline strings are not allowed", ctx);
      parsed.push(parseString(ctx));
      state = 2;
      ctx.p--;
    } else if (c === 32 || c === 9) {
      if (state === 1) {
        parsed.push(ctx.s.slice(sliceStart, ctx.p));
        state = 2;
      }
    } else if (state === 2 || c < 48 && c !== 45 || c > 57 && c < 65 || c > 90 && c < 97 && c !== 95 || c > 122) {
      TomlError.x("illegal character in key", ctx);
    } else if (!state) {
      state = 1;
      sliceStart = ctx.p;
    }
  } while (c = ctx.s.charCodeAt(++ctx.p));
  TomlError.x("incomplete key-value: cannot find end of key", ctx, startPtr);
}
function parseInlineTable(ctx) {
  let startPtr = ctx.p++;
  let res = /* @__PURE__ */ Object.create(null);
  let seen = /* @__PURE__ */ new Set();
  let c;
  while (ctx.p < ctx.s.length) {
    skipVoid(ctx);
    if ((c = ctx.s.charCodeAt(ctx.p)) === 125) {
      ctx.p++;
      return res;
    }
    let k;
    let t = res;
    let hasOwn = false;
    let errPtr = ctx.p;
    let key = parseKey(ctx);
    for (let i = 0; i < key.length; i++) {
      if (i)
        t = hasOwn ? t[k] : t[k] = /* @__PURE__ */ Object.create(null);
      k = key[i];
      if ((hasOwn = Object.hasOwn(t, k)) && (typeof t[k] !== "object" || seen.has(t[k]))) {
        TomlError.x("trying to redefine an already defined value", ctx, errPtr);
      }
      let unsafe = k === "__proto__";
      if (ctx.uk && (unsafe || k === "constructor")) {
        t = ctx.uk !== 1 && TomlError.x("document contains an unsafe property", ctx, errPtr);
        break;
      }
      if (!hasOwn && unsafe) {
        Object.defineProperty(t, k, { enumerable: true, configurable: true, writable: true });
      }
    }
    if (hasOwn) {
      TomlError.x("trying to redefine an already defined value", ctx, errPtr);
    }
    skipVoid(ctx, true, true);
    let value = extractValue(
      ctx,
      125
      /* } */
    );
    if (t && typeof (t[k] = value) === "object")
      seen.add(value);
    skipVoid(ctx);
    if ((c = ctx.s.charCodeAt(ctx.p++)) === 125) {
      return res;
    }
    if (c !== 44)
      TomlError.x("expected comma or end of structure", ctx, ctx.p - 1);
  }
  TomlError.x("unfinished table", ctx, startPtr);
}
function parseArray(ctx) {
  let startPtr = ctx.p++;
  let res = [];
  let c;
  while (ctx.p < ctx.s.length) {
    skipVoid(ctx);
    if ((c = ctx.s.charCodeAt(ctx.p)) === 93) {
      ctx.p++;
      return res;
    }
    res.push(extractValue(
      ctx,
      93
      /* ] */
    ));
    skipVoid(ctx);
    if ((c = ctx.s.charCodeAt(ctx.p++)) === 93) {
      return res;
    }
    if (c !== 44)
      TomlError.x("expected comma or end of structure", ctx, ctx.p - 1);
  }
  TomlError.x("unfinished array", ctx, startPtr);
}

//
function peekTable(ctx, key, table, meta2, type) {
  let t = table;
  let m = meta2;
  let k;
  let hasOwn = false;
  let state;
  for (let i = 0; i < key.length; i++) {
    if (i) {
      t = hasOwn ? t[k] : t[k] = /* @__PURE__ */ Object.create(null);
      m = (state = m[k]).c;
      if (type === 0 && (state.t === 1 || state.t === 2)) {
        return null;
      }
      if (state.t === 2) {
        let l = t.length - 1;
        t = t[l];
        m = m[l].c;
      }
    }
    k = key[i];
    if ((hasOwn = Object.hasOwn(t, k)) && m[k]?.t === 0 && m[k]?.d) {
      return null;
    }
    if (!hasOwn) {
      let unsafe = k === "__proto__";
      if (ctx.uk && (unsafe || k === "constructor"))
        return false;
      if (unsafe) {
        Object.defineProperty(t, k, { enumerable: true, configurable: true, writable: true });
        Object.defineProperty(m, k, { enumerable: true, configurable: true, writable: true });
      }
      m[k] = {
        t: i < key.length - 1 && type === 2 ? 3 : type,
        d: false,
        i: 0,
        c: /* @__PURE__ */ Object.create(null)
      };
    }
  }
  state = m[k];
  if (state.t !== type && !(type === 1 && state.t === 3)) {
    return null;
  }
  if (type === 2) {
    if (!state.d) {
      state.d = true;
      t[k] = [];
    }
    t[k].push(t = /* @__PURE__ */ Object.create(null));
    state.c[state.i++] = state = { t: 1, d: false, i: 0, c: /* @__PURE__ */ Object.create(null) };
  }
  if (state.d) {
    return null;
  }
  state.d = true;
  if (type === 1) {
    t = hasOwn ? t[k] : t[k] = /* @__PURE__ */ Object.create(null);
  } else if (type === 0 && hasOwn) {
    return null;
  }
  return [k, t, state.c];
}
function validateTablePeek(ctx, peek, ptr) {
  if (peek === null || ctx.uk === 2)
    TomlError.x(peek === null ? "trying to redefine an already defined table or value" : "document contains an unsafe property", ctx, ptr);
}
function parse(toml, options = {}) {
  let ctx = {
    s: toml,
    p: 0,
    d: options.maxDepth ?? 1e3,
    bi: options.integersAsBigInt ?? false,
    ld: options.useLegacyDate ?? true,
    uk: options.unsafeKeyBehaviour === "throw" ? 2 : options.unsafeKeyBehaviour === "drop" ? 1 : 0
  };
  let res = /* @__PURE__ */ Object.create(null);
  let meta2 = /* @__PURE__ */ Object.create(null);
  let tmp;
  let skipping = false;
  let tbl = res;
  let m = meta2;
  if (toml.charCodeAt(0) === 65279)
    ctx.p++;
  skipVoid(ctx);
  while (ctx.p < toml.length) {
    if (toml.charCodeAt(ctx.p) === 91) {
      let isTableArray = toml.charCodeAt(++ctx.p) === 91;
      tmp = ctx.p += +isTableArray;
      skipping = false;
      let k = parseKey(
        ctx,
        93
        /* ] */
      );
      if (isTableArray) {
        if (toml.charCodeAt(ctx.p) !== 93) {
          TomlError.x("expected end of table array declaration", ctx);
        }
        ctx.p++;
      }
      let p = peekTable(
        ctx,
        k,
        res,
        meta2,
        isTableArray ? 2 : 1
        /* Type.EXPLICIT */
      );
      if (!p) {
        validateTablePeek(ctx, p, tmp);
        skipping = true;
      } else {
        m = p[2];
        tbl = p[1];
      }
    } else {
      tmp = ctx.p;
      let k = parseKey(ctx);
      let p = peekTable(
        ctx,
        k,
        tbl,
        m,
        0
        /* Type.DOTTED */
      );
      if (!p && !skipping)
        validateTablePeek(ctx, p, tmp);
      skipVoid(ctx, true, true);
      let v = extractValue(ctx, void 0);
      if (p && !skipping)
        p[1][p[0]] = v;
    }
    skipVoid(ctx, true);
    if (ctx.p < toml.length && (tmp = toml.charCodeAt(ctx.p)) !== 10 && (tmp !== 13 || toml.charCodeAt(ctx.p + 1) !== 10)) {
      TomlError.x("each key-value declaration must be followed by an end-of-line", ctx);
    }
    skipVoid(ctx);
  }
  return res;
}

//
var HAS_WELLFORMED = !!"".isWellFormed;

// trees/p66319/src/shared/agent-launch/choices/agent-choice-config-string.ts
function agentChoiceConfigString(value) {
  try {
    const scalar = parse(`value=${value}`);
    return Object.keys(scalar).length === 1 && typeof scalar.value === "string" ? scalar.value : void 0;
  } catch {
    return value.trim().replace(/^["']+|["']+$/g, "");
  }
}

// trees/p66319/src/shared/agent-launch/choices/agent-choice-args-analysis.ts
function analyzeChoiceArgs(agent, text, grammars, generatedCarriers) {
  const forms = agentChoiceCliForms(agent);
  const inventory = permissionOptionInventory(agent);
  const originals = grammars.map((shell) => {
    const parsed = tokenizeStartupCommand(text, shell);
    return parsed.ok ? {
      parsed,
      analysis: analyzeAgentChoiceWords(agent, parsed.tokens, inventory),
      offsets: new Map(parsed.spans.map((span, index) => [span.start, index]))
    } : null;
  });
  const first = originals[0];
  const occurrences = [];
  const seen = /* @__PURE__ */ new Set();
  const opaqueKeys = /* @__PURE__ */ new Set();
  const effectiveSettings = /* @__PURE__ */ new Map();
  for (const { key, form } of forms) {
    if (form.kind !== "settings") {
      continue;
    }
    const effective = first ? agentChoiceSettingsOccurrences(agent, form.names, first.parsed.tokens).at(-1) : void 0;
    effectiveSettings.set(form, effective);
    if (!first || effective && (!readAgentChoiceSettings(effective.value) || !first.analysis.optionIndices.has(effective.index) || first.analysis.roles[effective.index] === "uncertain" || !originals.every((original) => {
      if (!original) {
        return false;
      }
      const start = first.parsed.spans[effective.index].start;
      const at = original.offsets.get(start) ?? -1;
      return at >= 0 && Array.from({ length: effective.consumed }, (_, offset) => offset).every(
        (offset) => original.parsed.spans[at + offset]?.end === first.parsed.spans[effective.index + offset].end && original.parsed.tokens[at + offset] === first.parsed.tokens[effective.index + offset]
      );
    }))) {
      opaqueKeys.add(key);
    }
  }
  if (first && originals.every((original) => original !== null)) {
    for (let index = 0; index < first.parsed.tokens.length; index++) {
      const token = first.parsed.tokens[index];
      if (first.analysis.roles[index]?.startsWith("value:") || first.analysis.roles[index] === "positional" || first.analysis.roles[index] === "terminator") {
        continue;
      }
      for (const { key, form } of forms) {
        let count = 1;
        let value = "";
        let valueType = "string";
        let lift = false;
        let replacement;
        if (form.kind === "recipe") {
          count = form.words.length;
          if (!form.words.every((word, offset) => first.parsed.tokens[index + offset] === word)) {
            continue;
          }
          value = form.value;
          const recipe = agentPermissionArgs(agent, form.value);
          const parsedRecipe = tokenizeStartupCommand(recipe, "posix");
          lift = parsedRecipe.ok && parsedRecipe.spans.every(
            (span, offset) => text.slice(
              first.parsed.spans[index + offset].start,
              first.parsed.spans[index + offset].end
            ) === recipe.slice(span.start, span.end)
          );
        } else {
          const name = optionName(agent, token);
          if (!form.names.includes(name)) {
            continue;
          }
          const inline = token !== name;
          value = inline ? token.slice(name.length + (token[name.length] === "=" ? 1 : 0)) : first.parsed.tokens[index + 1] ?? "";
          count = !inline && first.analysis.roles[index + 1] === `value:${name}` ? 2 : 1;
          lift = form.lift !== "never" && (!inline || token[name.length] === "=" && (name.startsWith("--") || name.length > 2)) && !!value && !value.startsWith("-");
          if (form.kind === "value" && form.recognizes?.(value) === false) {
            valueType = void 0;
            lift = false;
          }
          if (form.kind === "settings") {
            const effective = effectiveSettings.get(form);
            if (effective?.index !== index || opaqueKeys.has(key)) {
              continue;
            }
            const settings = readAgentChoiceSettings(value);
            const choice = settings?.[form.key];
            if (!settings || typeof choice !== "boolean" && typeof choice !== "string") {
              continue;
            }
            const { [form.key]: _removed, ...remaining } = settings;
            replacement = `${name} ${quoteStartupArg(JSON.stringify(remaining), grammars[0])}`;
            value = String(choice);
            valueType = typeof choice === "boolean" ? "boolean" : "string";
          }
          if (form.kind === "config") {
            const configValue = agentChoiceConfigValue(value, form.key);
            if (configValue === void 0) {
              continue;
            }
            const decoded = agentChoiceConfigString(configValue);
            valueType = decoded === void 0 ? void 0 : "string";
            value = decoded ?? configValue;
            lift &&= decoded !== void 0;
          }
        }
        const spans = first.parsed.spans.slice(index, index + count);
        const start = spans[0].start;
        const end = spans.at(-1)?.end ?? start;
        const words2 = first.parsed.tokens.slice(index, index + count);
        const currentGeneratedCarrier = generatedCarriers?.some(
          (entry) => entry.key === key && entry.value === value && entry.valueType === valueType && entry.words.length === words2.length && entry.words[0] === words2[0] && spans.every(
            (span, offset) => !span.divergesFromShell || text.slice(span.start, span.end) === quoteStartupArg(words2[offset], grammars[0])
          )
        ) ?? false;
        const sourceAgreed = originals.every((original, grammarIndex) => {
          if (!original) {
            return false;
          }
          const at = original.offsets.get(start) ?? -1;
          return at >= 0 && original.parsed.spans[at + count - 1]?.end === end && spans.every(
            (_, offset) => (grammars[grammarIndex] === "cmd" || !original.parsed.spans[at + offset]?.divergesFromShell || currentGeneratedCarrier) && original.parsed.tokens[at + offset] === first.parsed.tokens[index + offset]
          ) && (original.analysis.optionIndices.has(at) || key === "permissionMode" && at === 0) && (key !== "permissionMode" || original.analysis.carrierIndices.every(
            (carrier) => carrier >= at && carrier < at + count
          ));
        });
        const agreed = sourceAgreed && originals.every(
          (original) => original && spans.every((span) => {
            const at = original.offsets.get(span.start);
            return at !== void 0 && (!original.parsed.spans[at].divergesFromShell || currentGeneratedCarrier);
          })
        );
        if (!seen.has(`${key}:${start}`)) {
          seen.add(`${key}:${start}`);
          occurrences.push({
            key,
            value,
            valueType,
            words: words2,
            start,
            end,
            lift: lift && agreed,
            owned: agreed,
            source: sourceAgreed && valueType !== void 0,
            ...replacement !== void 0 ? { replacement } : {}
          });
        }
      }
    }
  }
  const cut = (selected) => {
    if (!first || !selected.length) {
      return selected.length ? null : text;
    }
    const ranges = [...selected].sort((a, b) => a.start - b.start);
    if (ranges.some((range, index) => index > 0 && range.start < ranges[index - 1].end)) {
      return null;
    }
    const replacements = new Map(
      ranges.filter((range) => range.replacement).map((range) => [range.start, range.replacement])
    );
    const chunks = [];
    let cursor = 0;
    for (const { start, end, replacement } of ranges) {
      chunks.push(text.slice(cursor, start), replacement ?? "");
      cursor = end;
    }
    chunks.push(text.slice(cursor));
    const args = chunks.join("").trim();
    const proven = originals.every((original, grammarIndex) => {
      if (!original) {
        return false;
      }
      let rangeIndex = 0;
      const removed = original.parsed.spans.map((span) => {
        while (rangeIndex < ranges.length && ranges[rangeIndex].end <= span.start) {
          rangeIndex++;
        }
        const range = ranges[rangeIndex];
        return !!range && span.start >= range.start && span.end <= range.end;
      });
      const kept = original.parsed.tokens.filter((_, index) => !removed[index]);
      const expected = original.parsed.tokens.flatMap((token, index) => {
        if (!removed[index]) {
          return [token];
        }
        const text2 = replacements.get(original.parsed.spans[index].start);
        if (!text2) {
          return [];
        }
        const replacement = tokenizeStartupCommand(text2, grammars[grammarIndex]);
        return replacement.ok ? replacement.tokens : [];
      });
      const parsed = tokenizeStartupCommand(args, grammars[grammarIndex]);
      if (!parsed.ok || expected.length !== parsed.tokens.length || !expected.every((token, index) => token === parsed.tokens[index])) {
        return false;
      }
      const prefix = original.parsed.tokens.filter((_, index) => removed[index]);
      const composed = analyzeAgentChoiceWords(agent, [...prefix, ...kept], inventory);
      const roles = original.analysis.roles.filter((_, index) => !removed[index]);
      const leading = removed.slice(0, removed.lastIndexOf(true) + 1).every(Boolean);
      return leading || !original.analysis.roles.includes("uncertain") && roles.every((role, index) => role === composed.roles[prefix.length + index]);
    });
    return proven ? args : null;
  };
  return { occurrences, cut, opaqueKeys };
}

//
var util_exports = {};
__export(util_exports, {
  BIGINT_FORMAT_RANGES: () => BIGINT_FORMAT_RANGES,
  CONSTANT_CATCH: () => CONSTANT_CATCH,
  Class: () => Class,
  NUMBER_FORMAT_RANGES: () => NUMBER_FORMAT_RANGES,
  aborted: () => aborted,
  allowsEval: () => allowsEval,
  assert: () => assert,
  assertEqual: () => assertEqual,
  assertIs: () => assertIs,
  assertNever: () => assertNever,
  assertNotEqual: () => assertNotEqual,
  assignProp: () => assignProp,
  attachSchema: () => attachSchema,
  base64ToUint8Array: () => base64ToUint8Array,
  base64urlToUint8Array: () => base64urlToUint8Array,
  cached: () => cached,
  captureStackTrace: () => captureStackTrace,
  cleanEnum: () => cleanEnum,
  cleanRegex: () => cleanRegex,
  clone: () => clone,
  cloneDef: () => cloneDef,
  codePointLength: () => codePointLength,
  constantCatch: () => constantCatch,
  createTransparentProxy: () => createTransparentProxy,
  defineLazy: () => defineLazy,
  defineLazyInternal: () => defineLazyInternal,
  derived: () => derived,
  esc: () => esc,
  escapeRegex: () => escapeRegex,
  explicitlyAborted: () => explicitlyAborted,
  extend: () => extend,
  finalizeIssue: () => finalizeIssue,
  floatSafeRemainder: () => floatSafeRemainder,
  getElementAtPath: () => getElementAtPath,
  getEnumValues: () => getEnumValues,
  getLengthableOrigin: () => getLengthableOrigin,
  getParsedType: () => getParsedType,
  getSizableOrigin: () => getSizableOrigin,
  hexToUint8Array: () => hexToUint8Array,
  hide: () => hide,
  installLazyProp: () => installLazyProp,
  isObject: () => isObject,
  isPlainObject: () => isPlainObject,
  issue: () => issue,
  joinValues: () => joinValues,
  jsonStringifyReplacer: () => jsonStringifyReplacer,
  members: () => members,
  merge: () => merge,
  mergeDefs: () => mergeDefs,
  normalizeParams: () => normalizeParams,
  nullish: () => nullish,
  numKeys: () => numKeys,
  objectClone: () => objectClone,
  omit: () => omit,
  optionalKeys: () => optionalKeys,
  own: () => own,
  parsedType: () => parsedType,
  partial: () => partial,
  pick: () => pick,
  prefixIssues: () => prefixIssues,
  primitiveTypes: () => primitiveTypes,
  promiseAllObject: () => promiseAllObject,
  propertyKeyTypes: () => propertyKeyTypes,
  randomString: () => randomString,
  rawShape: () => rawShape,
  required: () => required,
  safeExtend: () => safeExtend,
  shallowClone: () => shallowClone,
  sizeCaps: () => sizeCaps,
  slugify: () => slugify,
  stringifyPrimitive: () => stringifyPrimitive,
  toZod: () => toZod,
  uint8ArrayToBase64: () => uint8ArrayToBase64,
  uint8ArrayToBase64url: () => uint8ArrayToBase64url,
  uint8ArrayToHex: () => uint8ArrayToHex,
  unwrapMessage: () => unwrapMessage
});
function assertEqual(val) {
  return val;
}
function assertNotEqual(val) {
  return val;
}
function toZod() {
  return (schema) => schema;
}
function assertIs(_arg) {
}
function assertNever(_x) {
  throw new Error("Unexpected value in exhaustive check");
}
function assert(_) {
}
function getEnumValues(entries) {
  const numericValues = Object.values(entries).filter((v) => typeof v === "number");
  const values = Object.entries(entries).filter(([k, _]) => numericValues.indexOf(+k) === -1).map(([_, v]) => v);
  return values;
}
function joinValues(array2, separator = "|") {
  return array2.map((val) => stringifyPrimitive(val)).join(separator);
}
function jsonStringifyReplacer(_, value) {
  if (typeof value === "bigint")
    return value.toString();
  return value;
}
var Cached = class {
  constructor(getter) {
    this._getter = getter;
    this._value = void 0;
  }
  get value() {
    const getter = this._getter;
    if (getter !== void 0) {
      this._value = getter();
      this._getter = void 0;
    }
    return this._value;
  }
};
function cached(getter) {
  return new Cached(getter);
}
function nullish(input) {
  return input === null || input === void 0;
}
function cleanRegex(source) {
  const start = source.startsWith("^") ? 1 : 0;
  const end = source.endsWith("$") ? source.length - 1 : source.length;
  return source.slice(start, end);
}
function floatSafeRemainder(val, step) {
  const ratio = val / step;
  const roundedRatio = Math.round(ratio);
  const tolerance = 4 * Number.EPSILON * Math.max(Math.abs(ratio), 1);
  if (Math.abs(ratio - roundedRatio) < tolerance)
    return 0;
  return ratio - roundedRatio;
}
var EVALUATING = /* @__PURE__ */ Symbol("evaluating");
function defineLazy(object2, key, getter) {
  let value = void 0;
  Object.defineProperty(object2, key, {
    get() {
      if (value === EVALUATING) {
        return void 0;
      }
      if (value === void 0) {
        value = EVALUATING;
        value = getter();
      }
      return value;
    },
    set(v) {
      Object.defineProperty(object2, key, {
        value: v
        // configurable: true,
      });
    },
    configurable: true
  });
}
function objectClone(obj) {
  return Object.create(Object.getPrototypeOf(obj), Object.getOwnPropertyDescriptors(obj));
}
function assignProp(target, prop, value) {
  Object.defineProperty(target, prop, {
    value,
    writable: true,
    enumerable: true,
    configurable: true
  });
}
function rawShape(def) {
  const desc = Object.getOwnPropertyDescriptor(def, "shape");
  return desc?.get ? desc.get.raw : desc?.value;
}
function sourceShape(schema) {
  return rawShape(schema._zod.def) ?? schema._zod.def.shape;
}
function deferProp(target, key, getter) {
  Object.defineProperty(target, key, {
    get() {
      const value = getter();
      assignProp(this, key, value);
      return value;
    },
    enumerable: true,
    configurable: true
  });
}
function putProp(target, key, value) {
  if (key in target)
    assignProp(target, key, value);
  else
    target[key] = value;
}
function mirrorShape(target, source, keys, wrap) {
  const raw = sourceShape(source);
  for (const key of keys) {
    const desc = Object.getOwnPropertyDescriptor(raw, key);
    if (!desc.enumerable)
      continue;
    if (desc.get) {
      deferProp(target, key, () => {
        const value = source._zod.def.shape[key];
        return wrap ? wrap(value, key) : value;
      });
    } else
      putProp(target, key, wrap ? wrap(desc.value, key) : desc.value);
  }
}
function mirrorProps(target, source) {
  for (const key of Reflect.ownKeys(source)) {
    const desc = Object.getOwnPropertyDescriptor(source, key);
    if (!desc.enumerable)
      continue;
    if (desc.get)
      deferProp(target, key, () => source[key]);
    else
      putProp(target, key, desc.value);
  }
}
function mergeDefs(...defs) {
  const mergedDescriptors = {};
  for (const def of defs) {
    const descriptors = Object.getOwnPropertyDescriptors(def);
    Object.assign(mergedDescriptors, descriptors);
  }
  return Object.defineProperties({}, mergedDescriptors);
}
function cloneDef(schema) {
  return mergeDefs(schema._zod.def);
}
function getElementAtPath(obj, path) {
  if (!path)
    return obj;
  return path.reduce((acc, key) => acc?.[key], obj);
}
function promiseAllObject(promisesObj) {
  const keys = Object.keys(promisesObj);
  const promises = keys.map((key) => promisesObj[key]);
  return Promise.all(promises).then((results) => {
    const resolvedObj = {};
    for (let i = 0; i < keys.length; i++) {
      resolvedObj[keys[i]] = results[i];
    }
    return resolvedObj;
  });
}
function randomString(length = 10) {
  const chars = "abcdefghijklmnopqrstuvwxyz";
  let str = "";
  for (let i = 0; i < length; i++) {
    str += chars[Math.floor(Math.random() * chars.length)];
  }
  return str;
}
function esc(str) {
  return JSON.stringify(str);
}
function slugify(input) {
  return input.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
}
var captureStackTrace = "captureStackTrace" in Error ? Error.captureStackTrace : (..._args) => {
};
function isObject(data) {
  return typeof data === "object" && data !== null && !Array.isArray(data);
}
var allowsEval = /* @__PURE__ */ cached(() => {
  if (globalConfig.jitless) {
    return false;
  }
  if (typeof navigator !== "undefined" && navigator?.userAgent?.includes("Cloudflare")) {
    return false;
  }
  try {
    const F = Function;
    new F("");
    return true;
  } catch (_) {
    return false;
  }
});
function isPlainObject(o) {
  if (isObject(o) === false)
    return false;
  const ctor = o.constructor;
  if (ctor === void 0)
    return true;
  if (typeof ctor !== "function")
    return true;
  const prot = ctor.prototype;
  if (isObject(prot) === false)
    return false;
  if (Object.prototype.hasOwnProperty.call(prot, "isPrototypeOf") === false) {
    return false;
  }
  return true;
}
function shallowClone(o) {
  if (isPlainObject(o))
    return { ...o };
  if (Array.isArray(o))
    return [...o];
  if (o instanceof Map)
    return new Map(o);
  if (o instanceof Set)
    return new Set(o);
  return o;
}
function numKeys(data) {
  let keyCount = 0;
  for (const key in data) {
    if (Object.prototype.hasOwnProperty.call(data, key)) {
      keyCount++;
    }
  }
  return keyCount;
}
var getParsedType = (data) => {
  const t = typeof data;
  switch (t) {
    case "undefined":
      return "undefined";
    case "string":
      return "string";
    case "number":
      return Number.isNaN(data) ? "nan" : "number";
    case "boolean":
      return "boolean";
    case "function":
      return "function";
    case "bigint":
      return "bigint";
    case "symbol":
      return "symbol";
    case "object":
      if (Array.isArray(data)) {
        return "array";
      }
      if (data === null) {
        return "null";
      }
      if (data.then && typeof data.then === "function" && data.catch && typeof data.catch === "function") {
        return "promise";
      }
      if (typeof Map !== "undefined" && data instanceof Map) {
        return "map";
      }
      if (typeof Set !== "undefined" && data instanceof Set) {
        return "set";
      }
      if (typeof Date !== "undefined" && data instanceof Date) {
        return "date";
      }
      if (typeof File !== "undefined" && data instanceof File) {
        return "file";
      }
      return "object";
    default:
      throw new Error(`Unknown data type: ${t}`);
  }
};
var propertyKeyTypes = /* @__PURE__ */ new Set(["string", "number", "symbol"]);
var primitiveTypes = /* @__PURE__ */ new Set([
  "string",
  "number",
  "bigint",
  "boolean",
  "symbol",
  "undefined"
]);
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function clone(inst, def, params) {
  const cl = new inst._zod.constr(def ?? inst._zod.def);
  if (!def || params?.parent)
    cl._zod.parent = inst;
  return cl;
}
function normalizeParams(_params) {
  const params = _params;
  if (!params)
    return {};
  if (typeof params === "string")
    return { error: () => params };
  if (params?.message !== void 0) {
    if (params?.error !== void 0)
      throw new Error("Cannot specify both `message` and `error` params");
    params.error = params.message;
  }
  delete params.message;
  if (typeof params.error === "string")
    return { ...params, error: () => params.error };
  return params;
}
function createTransparentProxy(getter) {
  let target;
  return new Proxy({}, {
    get(_, prop, receiver) {
      target ?? (target = getter());
      return Reflect.get(target, prop, receiver);
    },
    set(_, prop, value, receiver) {
      target ?? (target = getter());
      return Reflect.set(target, prop, value, receiver);
    },
    has(_, prop) {
      target ?? (target = getter());
      return Reflect.has(target, prop);
    },
    deleteProperty(_, prop) {
      target ?? (target = getter());
      return Reflect.deleteProperty(target, prop);
    },
    ownKeys(_) {
      target ?? (target = getter());
      return Reflect.ownKeys(target);
    },
    getOwnPropertyDescriptor(_, prop) {
      target ?? (target = getter());
      return Reflect.getOwnPropertyDescriptor(target, prop);
    },
    defineProperty(_, prop, descriptor) {
      target ?? (target = getter());
      return Reflect.defineProperty(target, prop, descriptor);
    }
  });
}
function stringifyPrimitive(value) {
  if (typeof value === "bigint")
    return value.toString() + "n";
  if (typeof value === "string")
    return `"${value}"`;
  return `${value}`;
}
function optionalKeys(shape) {
  return Object.keys(shape).filter((k) => {
    return shape[k]._zod.optin !== void 0 && shape[k]._zod.optout === "optional";
  });
}
var NUMBER_FORMAT_RANGES = /* @__PURE__ */ (() => ({
  safeint: [Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER],
  int32: [-2147483648, 2147483647],
  uint32: [0, 4294967295],
  float32: [-34028234663852886e22, 34028234663852886e22],
  float64: [-Number.MAX_VALUE, Number.MAX_VALUE]
}))();
var BIGINT_FORMAT_RANGES = {
  int64: [/* @__PURE__ */ BigInt("-9223372036854775808"), /* @__PURE__ */ BigInt("9223372036854775807")],
  uint64: [/* @__PURE__ */ BigInt(0), /* @__PURE__ */ BigInt("18446744073709551615")]
};
function pick(schema, mask) {
  const currDef = schema._zod.def;
  const checks = currDef.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    throw new Error(".pick() cannot be used on object schemas containing refinements");
  }
  const newShape = {};
  mirrorShape(newShape, schema, maskedKeys(schema, mask));
  return clone(schema, mergeDefs(currDef, { shape: newShape, checks: [] }));
}
function maskedKeys(schema, mask) {
  const raw = sourceShape(schema);
  const keys = [];
  for (const key of Reflect.ownKeys(mask)) {
    if (!Object.getOwnPropertyDescriptor(raw, key)?.enumerable) {
      throw new Error(`Unrecognized key: "${String(key)}"`);
    }
    if (mask[key])
      keys.push(key);
  }
  return keys;
}
function omit(schema, mask) {
  const currDef = schema._zod.def;
  const checks = currDef.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    throw new Error(".omit() cannot be used on object schemas containing refinements");
  }
  const omitted = new Set(maskedKeys(schema, mask));
  const newShape = {};
  mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)).filter((key) => !omitted.has(key)));
  return clone(schema, mergeDefs(currDef, { shape: newShape, checks: [] }));
}
function extend(schema, shape) {
  if (!isPlainObject(shape)) {
    throw new Error("Invalid input to extend: expected a plain object");
  }
  const checks = schema._zod.def.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    const existingShape = sourceShape(schema);
    for (const key of Reflect.ownKeys(shape)) {
      if (Object.getOwnPropertyDescriptor(existingShape, key) !== void 0) {
        throw new Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.");
      }
    }
  }
  return clone(schema, mergeDefs(schema._zod.def, { shape: extended(schema, shape) }));
}
function extended(schema, shape) {
  const newShape = {};
  mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)));
  mirrorProps(newShape, shape);
  return newShape;
}
function safeExtend(schema, shape) {
  if (!isPlainObject(shape)) {
    throw new Error("Invalid input to safeExtend: expected a plain object");
  }
  return clone(schema, mergeDefs(schema._zod.def, { shape: extended(schema, shape) }));
}
function merge(a, b) {
  if (!b?._zod?.def) {
    throw new Error("Invalid input to merge: expected an object schema. To merge a plain shape, use `.extend()`.");
  }
  if (a._zod.def.checks?.length) {
    throw new Error(".merge() cannot be used on object schemas containing refinements. Use .safeExtend() instead.");
  }
  const newShape = {};
  mirrorShape(newShape, a, Reflect.ownKeys(sourceShape(a)));
  mirrorShape(newShape, b, Reflect.ownKeys(sourceShape(b)));
  const def = mergeDefs(a._zod.def, {
    shape: newShape,
    get catchall() {
      return b._zod.def.catchall;
    },
    checks: b._zod.def.checks ?? []
  });
  return clone(a, def);
}
function partial(Class2, schema, mask, name = "partial") {
  const currDef = schema._zod.def;
  const checks = currDef.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    throw new Error(`.${name}() cannot be used on object schemas containing refinements`);
  }
  const selected = mask ? new Set(maskedKeys(schema, mask)) : void 0;
  const newShape = {};
  mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)), Class2 && ((value, key) => selected && !selected.has(key) ? value : new Class2({ type: "optional", innerType: value })));
  return clone(schema, mergeDefs(schema._zod.def, { shape: newShape, checks: [] }));
}
function required(Class2, schema, mask) {
  const selected = mask ? new Set(maskedKeys(schema, mask)) : void 0;
  const newShape = {};
  mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)), (value, key) => (
    // overwrite with non-optional
    selected && !selected.has(key) ? value : new Class2({ type: "nonoptional", innerType: value })
  ));
  return clone(schema, mergeDefs(schema._zod.def, { shape: newShape }));
}
function aborted(x, startIndex = 0) {
  if (x.aborted === true)
    return true;
  for (let i = startIndex; i < x.issues.length; i++) {
    if (x.issues[i]?.continue !== true) {
      return true;
    }
  }
  return false;
}
function explicitlyAborted(x, startIndex = 0) {
  if (x.aborted === true)
    return true;
  for (let i = startIndex; i < x.issues.length; i++) {
    if (x.issues[i]?.continue === false) {
      return true;
    }
  }
  return false;
}
function prefixIssues(path, issues) {
  return issues.map((iss) => {
    var _a3;
    (_a3 = iss).path ?? (_a3.path = []);
    iss.path.unshift(path);
    return iss;
  });
}
function unwrapMessage(message) {
  return typeof message === "string" ? message : message?.message;
}
function sizeCaps(defChecks) {
  const caps = [];
  for (const ch of defChecks ?? []) {
    const d = ch._zod.def;
    if (!/_(length|size)$|_equals$/.test(d.check))
      break;
    const max = d.maximum ?? d.length ?? d.size;
    if (max >= 0)
      caps.push([max, ch]);
  }
  return caps;
}
function attachSchema(issues, start, inst) {
  var _a3;
  for (let i = start; i < issues.length; i++) {
    (_a3 = issues[i]).schema ?? (_a3.schema = inst);
  }
}
function finalizeIssue(iss, ctx, config2) {
  var _a3;
  const traits = iss.inst?._zod?.traits;
  if (traits?.has("$ZodType")) {
    if (traits.has("$ZodCheck"))
      (_a3 = iss).schema ?? (_a3.schema = iss.inst);
    else
      iss.schema = iss.inst;
  }
  const schemaError = iss.schema !== iss.inst ? iss.schema?._zod.def?.error : void 0;
  const message = iss.message ? iss.message : unwrapMessage(iss.inst?._zod.def?.error?.(iss)) ?? unwrapMessage(schemaError?.(iss)) ?? unwrapMessage(ctx?.error?.(iss)) ?? unwrapMessage(config2.customError?.(iss)) ?? unwrapMessage(config2.localeError?.(iss)) ?? "Invalid input";
  const full = {};
  for (const k of Object.keys(iss)) {
    if (k === "inst" || k === "schema" || k === "continue" || k === "input" || k === "__proto__")
      continue;
    full[k] = iss[k];
  }
  full.path ?? (full.path = []);
  full.message = message;
  if (ctx?.reportInput) {
    full.input = iss.input;
  }
  return full;
}
function getSizableOrigin(input) {
  if (input instanceof Set)
    return "set";
  if (input instanceof Map)
    return "map";
  if (input instanceof File)
    return "file";
  return "unknown";
}
var highSurrogate = /[\uD800-\uDBFF]/;
function codePointLength(str) {
  const units = str.length;
  if (!highSurrogate.test(str))
    return units;
  let count = units;
  for (let i = 0; i < units - 1; i++) {
    if ((str.charCodeAt(i) & 64512) === 55296 && (str.charCodeAt(i + 1) & 64512) === 56320) {
      count--;
      i++;
    }
  }
  return count;
}
function getLengthableOrigin(input) {
  if (Array.isArray(input))
    return "array";
  if (typeof input === "string")
    return "string";
  return "unknown";
}
function parsedType(data) {
  const t = typeof data;
  switch (t) {
    case "number": {
      return Number.isNaN(data) ? "nan" : "number";
    }
    case "object": {
      if (data === null) {
        return "null";
      }
      if (Array.isArray(data)) {
        return "array";
      }
      const obj = data;
      if (obj && Object.getPrototypeOf(obj) !== Object.prototype && "constructor" in obj && obj.constructor) {
        return obj.constructor.name;
      }
    }
  }
  return t;
}
function issue(...args) {
  const [iss, input, inst] = args;
  if (typeof iss === "string") {
    return {
      message: iss,
      code: "custom",
      input,
      inst
    };
  }
  return { ...iss };
}
function cleanEnum(obj) {
  return Object.entries(obj).filter(([k, _]) => {
    return Number.isNaN(Number.parseInt(k, 10));
  }).map((el) => el[1]);
}
function base64ToUint8Array(base642) {
  const binaryString = atob(base642);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}
function uint8ArrayToBase64(bytes) {
  let binaryString = "";
  for (let i = 0; i < bytes.length; i++) {
    binaryString += String.fromCharCode(bytes[i]);
  }
  return btoa(binaryString);
}
function base64urlToUint8Array(base64url2) {
  const base642 = base64url2.replace(/-/g, "+").replace(/_/g, "/");
  const padding = "=".repeat((4 - base642.length % 4) % 4);
  return base64ToUint8Array(base642 + padding);
}
function uint8ArrayToBase64url(bytes) {
  return uint8ArrayToBase64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
}
function hexToUint8Array(hex) {
  const cleanHex = hex.replace(/^0x/, "");
  if (cleanHex.length % 2 !== 0) {
    throw new Error("Invalid hex string length");
  }
  const bytes = new Uint8Array(cleanHex.length / 2);
  for (let i = 0; i < cleanHex.length; i += 2) {
    bytes[i / 2] = Number.parseInt(cleanHex.slice(i, i + 2), 16);
  }
  return bytes;
}
function uint8ArrayToHex(bytes) {
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
}
var Class = class {
  constructor(..._args) {
  }
};
function members(proto, table) {
  for (const key in table) {
    const desc = Object.getOwnPropertyDescriptor(table, key);
    if (desc.get)
      Object.defineProperty(proto, key, { ...desc, enumerable: false });
    else
      defineBound(proto, key, desc.value);
  }
}
function own(inst, key, value, enumerable = true) {
  Object.defineProperty(inst, key, { configurable: true, writable: true, enumerable, value });
  return value;
}
function hide(inst, key, value) {
  return own(inst, key, value, false);
}
// @__NO_SIDE_EFFECTS__
function derived(computes, table) {
  for (const key in computes) {
    const compute = computes[key];
    Object.defineProperty(table, key, {
      configurable: true,
      enumerable: true,
      get() {
        return own(this, key, compute(this));
      },
      set(value) {
        own(this, key, value);
      }
    });
  }
  return table;
}
function defineBound(proto, key, fn) {
  Object.defineProperty(proto, key, {
    configurable: true,
    get() {
      return this == null ? fn : own(this, key, fn.bind(this));
    },
    set(value) {
      own(this, key, value);
    }
  });
}
function claim(inst, sentinel) {
  const proto = Object.getPrototypeOf(inst);
  return sentinel in proto ? void 0 : proto;
}
var installing;
var broke = false;
var breaker = {
  configurable: true,
  get() {
    broke = true;
    return void 0;
  }
};
function defineLazyInternal(inst, key, compute) {
  const proto = Object.getPrototypeOf(inst._zod);
  if (key in proto && installing !== inst._zod) {
    installing = void 0;
    return;
  }
  installing = inst._zod;
  Object.defineProperty(proto, key, {
    configurable: true,
    get() {
      Object.defineProperty(this, key, breaker);
      const outer = broke;
      broke = false;
      try {
        const value = compute(this);
        if (broke)
          delete this[key];
        else
          Object.defineProperty(this, key, { configurable: true, writable: true, value });
        broke = broke || outer;
        return value;
      } catch (err) {
        delete this[key];
        broke = broke || outer;
        throw err;
      }
    },
    set(value) {
      Object.defineProperty(this, key, { configurable: true, writable: true, value });
    }
  });
}
function installLazyProp(inst, key, make, enumerable) {
  const proto = claim(inst, key);
  if (!proto)
    return;
  Object.defineProperty(proto, key, {
    configurable: true,
    get() {
      const desc = { configurable: true, writable: true, enumerable, value: void 0 };
      Object.defineProperty(this, key, desc);
      desc.value = make(this);
      Object.defineProperty(this, key, desc);
      return desc.value;
    },
    set(value) {
      Object.defineProperty(this, key, { configurable: true, writable: true, enumerable, value });
    }
  });
}
var CONSTANT_CATCH = "~constantCatch";
function constantCatch(value) {
  const fn = () => value;
  fn[CONSTANT_CATCH] = true;
  return fn;
}

//
var _a;
var NEVER = /* @__PURE__ */ Object.freeze({
  status: "aborted"
});
var _zodDesc = { value: void 0, enumerable: false };
var _E = "captureStackTrace" in Error ? Error : null;
function newError(Definition) {
  const E = _E;
  if (E) {
    const saved = E.stackTraceLimit;
    if (typeof saved === "number") {
      try {
        E.stackTraceLimit = 0;
      } catch {
        _E = null;
        return new Definition();
      }
      try {
        return new Definition();
      } finally {
        E.stackTraceLimit = saved;
      }
    }
  }
  return new Definition();
}
// @__NO_SIDE_EFFECTS__
function $constructor(name, initializer3, proto, params) {
  const zodProto = {};
  function Internals(def) {
    this.def = def;
    this.constr = _;
    this.traits = /* @__PURE__ */ new Set();
  }
  Internals.prototype = zodProto;
  const protoMembers = proto;
  const initialized = protoMembers && /* @__PURE__ */ new WeakSet();
  function init(inst, def) {
    if (!inst._zod) {
      _zodDesc.value = new Internals(def);
      try {
        Object.defineProperty(inst, "_zod", _zodDesc);
      } finally {
        _zodDesc.value = void 0;
      }
    } else if (inst._zod.traits.has(name)) {
      return;
    }
    inst._zod.traits.add(name);
    initializer3(inst, def);
    if (initialized) {
      const own2 = Object.getPrototypeOf(inst);
      const ctorProto = inst._zod.constr.prototype;
      let up = own2;
      while (up && up !== ctorProto)
        up = Object.getPrototypeOf(up);
      const target = up ?? own2;
      if (!initialized.has(target)) {
        initialized.add(target);
        members(target, protoMembers);
      }
    }
    const proto2 = _.prototype;
    for (const k in proto2) {
      if (!Object.prototype.hasOwnProperty.call(proto2, k))
        continue;
      if (!(k in inst)) {
        inst[k] = proto2[k].bind(inst);
      }
    }
  }
  const Parent = params?.Parent ?? Object;
  class Definition extends Parent {
  }
  Object.defineProperty(Definition, "name", { value: name });
  function _(def) {
    const inst = params?.Parent ? newError(Definition) : this;
    init(inst, def);
    const deferred = inst._zod.deferred;
    if (deferred) {
      for (const fn of deferred) {
        fn();
      }
      inst._zod.deferred = void 0;
    }
    const pp = globalThis.__zod_globalConfig?.postProcessor;
    if (pp)
      pp(inst);
    return inst;
  }
  Object.defineProperty(_, "init", { value: init });
  Object.defineProperty(_, Symbol.hasInstance, {
    value: (inst) => {
      if (params?.Parent && inst instanceof params.Parent)
        return true;
      return inst?._zod?.traits?.has(name);
    }
  });
  Object.defineProperty(_, "name", { value: name });
  return _;
}
var $ZodAsyncError = class extends Error {
  constructor() {
    super(`Encountered Promise during synchronous parse. Use .parseAsync() instead.`);
  }
};
var $ZodEncodeError = class extends Error {
  constructor(name) {
    super(`Encountered unidirectional transform during encode: ${name}`);
    this.name = "ZodEncodeError";
  }
};
(_a = globalThis).__zod_globalConfig ?? (_a.__zod_globalConfig = {});
var globalConfig = globalThis.__zod_globalConfig;
function config(newConfig) {
  if (newConfig)
    Object.assign(globalConfig, newConfig);
  return globalConfig;
}

//
function _getMessage() {
  const internals = this._zod;
  internals.message ?? (internals.message = JSON.stringify(internals.def, jsonStringifyReplacer, 2));
  return internals.message;
}
function _setMessage(value) {
  this._zod.message = value;
}
var _messageDesc = {
  get: _getMessage,
  set: _setMessage,
  enumerable: true,
  configurable: true
};
var _issuesDesc = { value: void 0, enumerable: false };
var _installedToString = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
var initializer = (inst, def) => {
  inst.name = "$ZodError";
  _issuesDesc.value = def;
  Object.defineProperty(inst, "issues", _issuesDesc);
  _issuesDesc.value = void 0;
  Object.defineProperty(inst, "message", _messageDesc);
  const proto = Object.getPrototypeOf(inst);
  if (!_installedToString.has(proto)) {
    _installedToString.add(proto);
    Object.defineProperty(proto, "toString", {
      configurable: true,
      enumerable: false,
      get() {
        const value = () => this.message;
        Object.defineProperty(this, "toString", { value, configurable: true, writable: true });
        return value;
      },
      set(value) {
        Object.defineProperty(this, "toString", { value, configurable: true, writable: true });
      }
    });
  }
};
var $ZodError = $constructor("$ZodError", initializer);
var $ZodRealError = $constructor("$ZodError", initializer, void 0, {
  Parent: Error
});
function node(obj, key, make) {
  if (!Object.prototype.hasOwnProperty.call(obj, key)) {
    if (key === "__proto__") {
      Object.defineProperty(obj, key, { value: make(), writable: true, enumerable: true, configurable: true });
    } else {
      obj[key] = make();
    }
  }
  return obj[key];
}
function flattenError(error2, mapper = (issue2) => issue2.message) {
  const fieldErrors = {};
  const formErrors = [];
  for (const sub of error2.issues) {
    if (sub.path.length > 0) {
      node(fieldErrors, sub.path[0], () => []).push(mapper(sub));
    } else {
      formErrors.push(mapper(sub));
    }
  }
  return { formErrors, fieldErrors };
}
function formatError(error2, mapper = (issue2) => issue2.message) {
  const fieldErrors = { _errors: [] };
  const processError = (error3, path = []) => {
    for (const issue2 of error3.issues) {
      if (issue2.code === "invalid_union" && issue2.errors.length) {
        issue2.errors.map((issues) => processError({ issues }, [...path, ...issue2.path]));
      } else if (issue2.code === "invalid_key") {
        processError({ issues: issue2.issues }, [...path, ...issue2.path]);
      } else if (issue2.code === "invalid_element") {
        processError({ issues: issue2.issues }, [...path, ...issue2.path]);
      } else {
        const fullpath = [...path, ...issue2.path];
        if (fullpath.length === 0) {
          fieldErrors._errors.push(mapper(issue2));
        } else {
          let curr = fieldErrors;
          let i = 0;
          while (i < fullpath.length) {
            const el = fullpath[i];
            const terminal = i === fullpath.length - 1;
            if (el === "_errors") {
              if (terminal)
                curr._errors.push(mapper(issue2));
              i++;
              continue;
            }
            if (!Object.prototype.hasOwnProperty.call(curr, el)) {
              Object.defineProperty(curr, el, {
                value: { _errors: [] },
                enumerable: true,
                writable: true,
                configurable: true
              });
            }
            const node2 = curr[el];
            if (terminal) {
              node2._errors.push(mapper(issue2));
            }
            curr = node2;
            i++;
          }
        }
      }
    }
  };
  processError(error2);
  return fieldErrors;
}

//
function finalizeParams(callee, params) {
  return { callee: params?.callee ?? callee, Err: params?.Err };
}
var _parse = (_Err) => {
  const fn = (schema, value, _ctx, _params) => {
    const ctx = _ctx ? { ..._ctx, async: false } : { async: false };
    const result = schema._zod.run({ value, issues: [] }, ctx);
    if (result instanceof Promise) {
      throw new $ZodAsyncError();
    }
    if (result.issues.length) {
      const e = new (_params?.Err ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
      captureStackTrace(e, _params?.callee ?? fn);
      throw e;
    }
    return result.value;
  };
  return fn;
};
var _parseAsync = (_Err) => {
  const fn = async (schema, value, _ctx, params) => {
    const ctx = _ctx ? { ..._ctx, async: true } : { async: true };
    let result = schema._zod.run({ value, issues: [] }, ctx);
    if (result instanceof Promise)
      result = await result;
    if (result.issues.length) {
      const e = new (params?.Err ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
      captureStackTrace(e, params?.callee ?? fn);
      throw e;
    }
    return result.value;
  };
  return fn;
};
var _safeParse = (_Err) => (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, async: false } : { async: false };
  const result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise) {
    throw new $ZodAsyncError();
  }
  return result.issues.length ? failure(_Err, result.issues, ctx) : { success: true, data: result.value };
};
function failure(Err, issues, ctx) {
  let error2;
  return {
    success: false,
    get error() {
      if (!error2) {
        error2 = new Err(issues.map((iss) => finalizeIssue(iss, ctx, config())));
        issues = void 0;
        ctx = void 0;
      }
      return error2;
    },
    set error(e) {
      error2 = e;
      issues = void 0;
      ctx = void 0;
    }
  };
}
var _safeParseAsync = (_Err) => async (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, async: true } : { async: true };
  let result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise)
    result = await result;
  return result.issues.length ? failure(_Err, result.issues, ctx) : { success: true, data: result.value };
};
var COMPILE_INVALID = /* @__PURE__ */ Symbol.for("zod.compile.invalid");
var COMPILE_FALLBACK = /* @__PURE__ */ Symbol.for("zod.compile.fallback");
var validate = ((schema, value, _ctx) => {
  const validator = schema._zod.bag.validator;
  if (validator !== void 0) {
    if (validator(value) !== COMPILE_INVALID)
      return true;
    if (validator.definite === true && _ctx === void 0)
      return false;
  }
  return validateFallback(schema, value, _ctx);
});
function validateFallback(schema, value, _ctx) {
  const ctx = _ctx ? { ..._ctx, async: false, abortEarly: true } : { async: false, abortEarly: true };
  const fallbackRun = schema._zod.bag.fallbackRun;
  let result;
  if (fallbackRun) {
    ctx[COMPILE_FALLBACK] = true;
    result = fallbackRun({ value, issues: [] }, ctx);
  } else {
    result = schema._zod.run({ value, issues: [] }, ctx);
  }
  if (result instanceof Promise) {
    throw new $ZodAsyncError();
  }
  return result.issues.length === 0;
}
var validateAsync = async (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, async: true, abortEarly: true } : { async: true, abortEarly: true };
  let result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise)
    result = await result;
  return result.issues.length === 0;
};
var _encode = (_Err) => {
  const parse3 = _parse(_Err);
  const fn = (schema, value, _ctx, _params) => {
    const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
    return parse3(schema, value, ctx, finalizeParams(fn, _params));
  };
  return fn;
};
var _decode = (_Err) => {
  const parse3 = _parse(_Err);
  const fn = (schema, value, _ctx, _params) => {
    return parse3(schema, value, _ctx, finalizeParams(fn, _params));
  };
  return fn;
};
var _encodeAsync = (_Err) => {
  const parseAsync2 = _parseAsync(_Err);
  const fn = async (schema, value, _ctx, _params) => {
    const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
    return await parseAsync2(schema, value, ctx, finalizeParams(fn, _params));
  };
  return fn;
};
var _decodeAsync = (_Err) => {
  const parseAsync2 = _parseAsync(_Err);
  const fn = async (schema, value, _ctx, _params) => {
    return await parseAsync2(schema, value, _ctx, finalizeParams(fn, _params));
  };
  return fn;
};
var _safeEncode = (_Err) => (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
  return _safeParse(_Err)(schema, value, ctx);
};
var _safeDecode = (_Err) => (schema, value, _ctx) => {
  return _safeParse(_Err)(schema, value, _ctx);
};
var _safeEncodeAsync = (_Err) => async (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
  return _safeParseAsync(_Err)(schema, value, ctx);
};
var _safeDecodeAsync = (_Err) => async (schema, value, _ctx) => {
  return _safeParseAsync(_Err)(schema, value, _ctx);
};

//
var cuid = /^[cC][0-9a-z]{6,}$/;
var cuid2 = /^[0-9a-z]+$/;
var ulid = /^[0-7][0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{25}$/;
var xid = /^[0-9a-vA-V]{20}$/;
var ksuid = /^[A-Za-z0-9]{27}$/;
var nanoid = /^[a-zA-Z0-9_-]{21}$/;
function nanoidOfLength(length) {
  return new RegExp(`^[a-zA-Z0-9_-]{${length}}$`);
}
var duration = /^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/;
var guid = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/;
var uuid = (version2) => {
  if (!version2)
    return /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/;
  return new RegExp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${version2}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`);
};
var email = /^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/;
var _emoji = `^(?=[\\s\\S]*[\\p{Extended_Pictographic}\\p{Regional_Indicator}\\u20E3])[\\p{Extended_Pictographic}\\p{Emoji_Component}]+$`;
function emoji() {
  return new RegExp(_emoji, "u");
}
var ipv4 = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/;
var ipv6 = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/;
var cidrv4 = /^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/;
var cidrv6 = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/;
var base64 = /^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/;
var base64url = /^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$/;
var httpProtocol = /^https?$/;
var e164 = /^\+[1-9]\d{6,14}$/;
var dateSource = `(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))`;
function anchor(source) {
  return new RegExp(`^${source}$`);
}
var date = /* @__PURE__ */ anchor(dateSource);
function timeSource(args) {
  const hhmm = `(?:[01]\\d|2[0-3]):[0-5]\\d`;
  const regex = typeof args.precision === "number" ? args.precision === -1 ? `${hhmm}` : args.precision === 0 ? `${hhmm}:[0-5]\\d` : `${hhmm}:[0-5]\\d\\.\\d{${args.precision}}` : args.seconds ? `${hhmm}:[0-5]\\d(?:\\.\\d+)?` : `${hhmm}(?::[0-5]\\d(?:\\.\\d+)?)?`;
  return regex;
}
function time(args) {
  return new RegExp(`^${timeSource(args)}$`);
}
function datetime(args) {
  const opts = ["Z"];
  if (args.offset)
    opts.push(`([+-](?:[01]\\d|2[0-3]):[0-5]\\d)`);
  const qualified = `${timeSource({ precision: args.precision, seconds: true })}(?:${opts.join("|")})`;
  const timeRegex = args.local ? `${qualified}|${timeSource({ precision: args.precision })}` : qualified;
  return new RegExp(`^${dateSource}T(?:${timeRegex})$`);
}
var anyString = /^[\s\S]{0,}$/;
var number = /^-?\d+(?:\.\d+)?$/;
var boolean = /^(?:true|false)$/i;
var lowercase = /^[^A-Z]*$/;
var uppercase = /^[^a-z]*$/;

//
var $ZodCheck = /* @__PURE__ */ $constructor("$ZodCheck", (inst, def) => {
  var _a3;
  inst._zod ?? (inst._zod = {});
  inst._zod.def = def;
  (_a3 = inst._zod).onattach ?? (_a3.onattach = []);
});
var _whenHasLength = (payload) => {
  const val = payload.value;
  return !nullish(val) && val.length !== void 0;
};
var numericOriginMap = {
  number: "number",
  bigint: "bigint",
  object: "date"
};
var $ZodCheckLessThan = /* @__PURE__ */ $constructor("$ZodCheckLessThan", (inst, def) => {
  $ZodCheck.init(inst, def);
  const origin = numericOriginMap[typeof def.value];
  inst._zod.check = (payload) => {
    if (def.inclusive ? payload.value <= def.value : payload.value < def.value) {
      return;
    }
    payload.issues.push({
      origin: numericOriginMap[typeof payload.value] ?? origin,
      code: "too_big",
      maximum: typeof def.value === "object" ? def.value.getTime() : def.value,
      input: payload.value,
      inclusive: def.inclusive,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckGreaterThan = /* @__PURE__ */ $constructor("$ZodCheckGreaterThan", (inst, def) => {
  $ZodCheck.init(inst, def);
  const origin = numericOriginMap[typeof def.value];
  inst._zod.check = (payload) => {
    if (def.inclusive ? payload.value >= def.value : payload.value > def.value) {
      return;
    }
    payload.issues.push({
      origin: numericOriginMap[typeof payload.value] ?? origin,
      code: "too_small",
      minimum: typeof def.value === "object" ? def.value.getTime() : def.value,
      input: payload.value,
      inclusive: def.inclusive,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckMultipleOf = /* @__PURE__ */ $constructor("$ZodCheckMultipleOf", (inst, def) => {
  $ZodCheck.init(inst, def);
  inst._zod.check = (payload) => {
    if (typeof payload.value !== typeof def.value)
      throw new Error("Cannot mix number and bigint in multiple_of check.");
    const isMultiple = typeof payload.value === "bigint" ? (
      // `value % 0n` throws, and nothing is a multiple of zero — the number branch already fails this way via NaN
      def.value !== BigInt(0) && payload.value % def.value === BigInt(0)
    ) : floatSafeRemainder(payload.value, def.value) === 0;
    if (isMultiple)
      return;
    payload.issues.push({
      origin: typeof payload.value,
      code: "not_multiple_of",
      divisor: def.value,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckNumberFormat = /* @__PURE__ */ $constructor("$ZodCheckNumberFormat", (inst, def) => {
  $ZodCheck.init(inst, def);
  def.format = def.format || "float64";
  const isInt = def.format?.includes("int");
  const origin = isInt ? "int" : "number";
  const [minimum, maximum] = NUMBER_FORMAT_RANGES[def.format];
  inst._zod.check = (payload) => {
    const input = payload.value;
    if (isInt) {
      if (!Number.isInteger(input)) {
        payload.issues.push({
          expected: origin,
          format: def.format,
          code: "invalid_type",
          continue: false,
          input,
          inst
        });
        return;
      }
      if (!Number.isSafeInteger(input)) {
        if (input > 0) {
          payload.issues.push({
            input,
            code: "too_big",
            maximum: Number.MAX_SAFE_INTEGER,
            note: "Integers must be within the safe integer range.",
            inst,
            origin,
            inclusive: true,
            continue: !def.abort
          });
        } else {
          payload.issues.push({
            input,
            code: "too_small",
            minimum: Number.MIN_SAFE_INTEGER,
            note: "Integers must be within the safe integer range.",
            inst,
            origin,
            inclusive: true,
            continue: !def.abort
          });
        }
        return;
      }
    }
    if (input < minimum) {
      payload.issues.push({
        origin: "number",
        input,
        code: "too_small",
        minimum,
        inclusive: true,
        inst,
        continue: !def.abort
      });
    }
    if (input > maximum) {
      payload.issues.push({
        origin: "number",
        input,
        code: "too_big",
        maximum,
        inclusive: true,
        inst,
        continue: !def.abort
      });
    }
  };
});
var $ZodCheckMaxLength = /* @__PURE__ */ $constructor("$ZodCheckMaxLength", (inst, def) => {
  var _a3;
  $ZodCheck.init(inst, def);
  (_a3 = inst._zod.def).when ?? (_a3.when = _whenHasLength);
  inst._zod.check = (payload) => {
    const input = payload.value;
    const units = input.length;
    const length = typeof input === "string" && units > def.maximum ? codePointLength(input) : units;
    if (length <= def.maximum)
      return;
    const origin = getLengthableOrigin(input);
    payload.issues.push({
      origin,
      code: "too_big",
      maximum: def.maximum,
      inclusive: true,
      input,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckMinLength = /* @__PURE__ */ $constructor("$ZodCheckMinLength", (inst, def) => {
  var _a3;
  $ZodCheck.init(inst, def);
  (_a3 = inst._zod.def).when ?? (_a3.when = _whenHasLength);
  inst._zod.check = (payload) => {
    const input = payload.value;
    const units = input.length;
    const length = typeof input === "string" && units >= def.minimum && units < def.minimum * 2 ? codePointLength(input) : units;
    if (length >= def.minimum)
      return;
    const origin = getLengthableOrigin(input);
    payload.issues.push({
      origin,
      code: "too_small",
      minimum: def.minimum,
      inclusive: true,
      input,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckLengthEquals = /* @__PURE__ */ $constructor("$ZodCheckLengthEquals", (inst, def) => {
  var _a3;
  $ZodCheck.init(inst, def);
  (_a3 = inst._zod.def).when ?? (_a3.when = _whenHasLength);
  inst._zod.check = (payload) => {
    const input = payload.value;
    const units = input.length;
    const length = typeof input === "string" && units >= def.length && units <= def.length * 2 ? codePointLength(input) : units;
    if (length === def.length)
      return;
    const origin = getLengthableOrigin(input);
    const tooBig = length > def.length;
    payload.issues.push({
      origin,
      ...tooBig ? { code: "too_big", maximum: def.length } : { code: "too_small", minimum: def.length },
      inclusive: true,
      exact: true,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckStringFormat = /* @__PURE__ */ $constructor("$ZodCheckStringFormat", (inst, def) => {
  var _a3, _b;
  $ZodCheck.init(inst, def);
  if (def.pattern)
    (_a3 = inst._zod).check ?? (_a3.check = (payload) => {
      def.pattern.lastIndex = 0;
      if (def.pattern.test(payload.value))
        return;
      payload.issues.push({
        origin: "string",
        code: "invalid_format",
        format: def.format,
        input: payload.value,
        ...def.pattern ? { pattern: def.pattern.toString() } : {},
        inst,
        continue: !def.abort
      });
    });
  else
    (_b = inst._zod).check ?? (_b.check = () => {
    });
});
var $ZodCheckRegex = /* @__PURE__ */ $constructor("$ZodCheckRegex", (inst, def) => {
  $ZodCheckStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    def.pattern.lastIndex = 0;
    if (def.pattern.test(payload.value))
      return;
    payload.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "regex",
      input: payload.value,
      pattern: def.pattern.toString(),
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckLowerCase = /* @__PURE__ */ $constructor("$ZodCheckLowerCase", (inst, def) => {
  def.pattern ?? (def.pattern = lowercase);
  $ZodCheckStringFormat.init(inst, def);
});
var $ZodCheckUpperCase = /* @__PURE__ */ $constructor("$ZodCheckUpperCase", (inst, def) => {
  def.pattern ?? (def.pattern = uppercase);
  $ZodCheckStringFormat.init(inst, def);
});
var $ZodCheckIncludes = /* @__PURE__ */ $constructor("$ZodCheckIncludes", (inst, def) => {
  $ZodCheck.init(inst, def);
  const escapedRegex = escapeRegex(def.includes);
  const pattern = new RegExp(typeof def.position === "number" ? `^.{${def.position},}${escapedRegex}` : escapedRegex);
  def.pattern = pattern;
  inst._zod.check = (payload) => {
    if (payload.value.includes(def.includes, def.position))
      return;
    payload.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "includes",
      includes: def.includes,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckStartsWith = /* @__PURE__ */ $constructor("$ZodCheckStartsWith", (inst, def) => {
  $ZodCheck.init(inst, def);
  const pattern = new RegExp(`^${escapeRegex(def.prefix)}.*`);
  def.pattern ?? (def.pattern = pattern);
  inst._zod.check = (payload) => {
    if (payload.value.startsWith(def.prefix))
      return;
    payload.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "starts_with",
      prefix: def.prefix,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckEndsWith = /* @__PURE__ */ $constructor("$ZodCheckEndsWith", (inst, def) => {
  $ZodCheck.init(inst, def);
  const pattern = new RegExp(`.*${escapeRegex(def.suffix)}$`);
  def.pattern ?? (def.pattern = pattern);
  inst._zod.check = (payload) => {
    if (payload.value.endsWith(def.suffix))
      return;
    payload.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "ends_with",
      suffix: def.suffix,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckOverwrite = /* @__PURE__ */ $constructor("$ZodCheckOverwrite", (inst, def) => {
  $ZodCheck.init(inst, def);
  inst._zod.check = (payload) => {
    payload.value = def.tx(payload.value);
  };
});

//
var Doc = class {
  constructor(args = [], closed = {}) {
    this.content = [];
    this.indent = 0;
    this.args = args;
    this.closed = closed;
  }
  // the compiler catches a child's throw and keeps writing into this doc, so the indent has to unwind with it
  indented(fn) {
    this.indent += 1;
    try {
      fn(this);
    } finally {
      this.indent -= 1;
    }
  }
  write(arg) {
    if (typeof arg === "function") {
      arg(this, { execution: "sync" });
      arg(this, { execution: "async" });
      return;
    }
    const content = arg;
    const lines = content.split("\n").filter((x) => x);
    const minIndent = Math.min(...lines.map((x) => x.length - x.trimStart().length));
    const dedented = lines.map((x) => x.slice(minIndent)).map((x) => " ".repeat(this.indent * 2) + x);
    for (const line of dedented) {
      this.content.push(line);
    }
  }
  compile() {
    const F = Function;
    const content = this?.content ?? [``];
    const factory = new F(...Object.keys(this.closed), `return function (${this.args.join(", ")}) {
${content.join("\n")}
};`);
    return factory(...Object.values(this.closed));
  }
};

//
var version = {
  major: 4,
  minor: 6,
  patch: 7
};

//
var $ZodType = /* @__PURE__ */ $constructor("$ZodType", (inst, def) => {
  var _a3;
  inst ?? (inst = {});
  inst._zod.def = def;
  inst._zod.bag = inst._zod.bag || {};
  inst._zod.version = version;
  const defChecks = inst._zod.def.checks;
  const checks = inst._zod.traits.has("$ZodCheck") ? [inst, ...defChecks ?? []] : defChecks?.length ? [...defChecks] : [];
  for (const ch of checks) {
    for (const fn of ch._zod.onattach) {
      fn(inst);
    }
  }
  if (checks.length === 0) {
    (_a3 = inst._zod).deferred ?? (_a3.deferred = []);
    inst._zod.deferred?.push(() => {
      inst._zod.run = inst._zod.parse;
    });
  } else {
    const runChecks = (payload, checks2, ctx) => {
      if (payload.memo)
        return payload;
      let isAborted = aborted(payload);
      let asyncResult;
      for (const ch of checks2) {
        if (ch._zod.def.when) {
          if (explicitlyAborted(payload))
            continue;
          const shouldRun = ch._zod.def.when(payload);
          if (!shouldRun)
            continue;
        } else if (isAborted) {
          continue;
        }
        const currLen = payload.issues.length;
        const _ = ch._zod.check(payload);
        if (_ instanceof Promise && ctx?.async === false) {
          throw new $ZodAsyncError();
        }
        if (asyncResult || _ instanceof Promise) {
          asyncResult = (asyncResult ?? Promise.resolve()).then(async () => {
            await _;
            const nextLen = payload.issues.length;
            if (nextLen === currLen)
              return;
            attachSchema(payload.issues, currLen, inst);
            if (!isAborted)
              isAborted = aborted(payload, currLen);
          });
        } else {
          const nextLen = payload.issues.length;
          if (nextLen === currLen)
            continue;
          attachSchema(payload.issues, currLen, inst);
          if (!isAborted)
            isAborted = aborted(payload, currLen);
        }
      }
      if (asyncResult) {
        return asyncResult.then(() => {
          return payload;
        });
      }
      return payload;
    };
    const handleCanaryResult = (canary, payload, ctx) => {
      if (aborted(canary)) {
        canary.aborted = true;
        return canary;
      }
      const checkResult = runChecks(payload, checks, ctx);
      if (checkResult instanceof Promise) {
        if (ctx.async === false)
          throw new $ZodAsyncError();
        return checkResult.then((checkResult2) => inst._zod.parse(checkResult2, ctx));
      }
      return inst._zod.parse(checkResult, ctx);
    };
    inst._zod.run = (payload, ctx) => {
      if (ctx.skipChecks) {
        return inst._zod.parse(payload, ctx);
      }
      if (ctx.direction === "backward") {
        const canary = inst._zod.parse({ value: payload.value, issues: [] }, { ...ctx, skipChecks: true });
        if (canary instanceof Promise) {
          return canary.then((canary2) => {
            return handleCanaryResult(canary2, payload, ctx);
          });
        }
        return handleCanaryResult(canary, payload, ctx);
      }
      const result = inst._zod.parse(payload, ctx);
      if (result instanceof Promise) {
        if (ctx.async === false)
          throw new $ZodAsyncError();
        return result.then((result2) => runChecks(result2, checks, ctx));
      }
      return runChecks(result, checks, ctx);
    };
  }
}, {
  // Wrappers extend this by installing a richer factory over it; reading it eagerly would defeat the laziness.
  get "~standard"() {
    return hide(this, "~standard", standardProps(this));
  },
  set "~standard"(value) {
    own(this, "~standard", value);
  }
});
var toStandardResult = (r, ctx) => r.issues.length ? { issues: r.issues.map((iss) => finalizeIssue(iss, ctx, config())) } : { value: r.value };
async function validateAsync2(inst, value) {
  const ctx = { async: true };
  return toStandardResult(await inst._zod.run({ value, issues: [] }, ctx), ctx);
}
function standardProps(inst) {
  return {
    validate: (value) => {
      const ctx = { async: false };
      try {
        const r = inst._zod.run({ value, issues: [] }, ctx);
        if (!(r instanceof Promise))
          return toStandardResult(r, ctx);
      } catch (_) {
      }
      return validateAsync2(inst, value);
    },
    vendor: "zod",
    version: 1
  };
}
var $ZodString = /* @__PURE__ */ $constructor("$ZodString", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = def.pattern ?? anyString;
  inst._zod.parse = (payload, _) => {
    if (def.coerce)
      try {
        payload.value = String(payload.value);
      } catch (_2) {
      }
    if (typeof payload.value === "string")
      return payload;
    payload.issues.push({
      expected: "string",
      code: "invalid_type",
      input: payload.value,
      inst
    });
    return payload;
  };
});
var $ZodStringFormat = /* @__PURE__ */ $constructor("$ZodStringFormat", (inst, def) => {
  $ZodCheckStringFormat.init(inst, def);
  $ZodString.init(inst, def);
});
var $ZodGUID = /* @__PURE__ */ $constructor("$ZodGUID", (inst, def) => {
  def.pattern ?? (def.pattern = guid);
  $ZodStringFormat.init(inst, def);
});
var $ZodUUID = /* @__PURE__ */ $constructor("$ZodUUID", (inst, def) => {
  if (def.version) {
    const versionMap = {
      v1: 1,
      v2: 2,
      v3: 3,
      v4: 4,
      v5: 5,
      v6: 6,
      v7: 7,
      v8: 8
    };
    const v = versionMap[def.version];
    if (v === void 0)
      throw new Error(`Invalid UUID version: "${def.version}"`);
    def.pattern ?? (def.pattern = uuid(v));
  } else
    def.pattern ?? (def.pattern = uuid());
  $ZodStringFormat.init(inst, def);
});
var $ZodEmail = /* @__PURE__ */ $constructor("$ZodEmail", (inst, def) => {
  def.pattern ?? (def.pattern = email);
  $ZodStringFormat.init(inst, def);
});
var URL_BAD_FORMAT = 1;
var URL_UNPARSEABLE = 2;
function canParseURL(input) {
  try {
    if (typeof URL !== "undefined" && typeof URL.canParse === "function")
      return URL.canParse(input);
    new URL(input);
    return true;
  } catch {
    return false;
  }
}
function validateURL(trimmed, def) {
  if (!("normalize" in def) && !("hostname" in def) && !("protocol" in def)) {
    return canParseURL(trimmed) || URL_UNPARSEABLE;
  }
  return parseURLObject(trimmed, def);
}
function parseURLObject(trimmed, def) {
  if (!def.normalize && def.protocol?.source === httpProtocol.source && !/^https?:\/\//i.test(trimmed)) {
    return URL_BAD_FORMAT;
  }
  try {
    if (typeof URL !== "undefined") {
      const URLStatic = URL;
      if (typeof URLStatic.parse === "function")
        return URLStatic.parse(trimmed) ?? URL_UNPARSEABLE;
    }
    return new URL(trimmed);
  } catch {
    return URL_UNPARSEABLE;
  }
}
var asciiTabOrNewline = /[\t\n\r]/g;
function stripTabAndNewline(value) {
  return value.replace(asciiTabOrNewline, "");
}
function urlHostnameOk(url, hostname) {
  hostname.lastIndex = 0;
  return hostname.test(url.hostname);
}
function urlProtocolOk(url, protocol) {
  protocol.lastIndex = 0;
  return protocol.test(url.protocol.endsWith(":") ? url.protocol.slice(0, -1) : url.protocol);
}
var $ZodURL = /* @__PURE__ */ $constructor("$ZodURL", (inst, def) => {
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    try {
      const trimmed = payload.value.trim();
      const url = validateURL(trimmed, def);
      if (url === URL_BAD_FORMAT) {
        payload.issues.push({
          code: "invalid_format",
          format: "url",
          note: "Invalid URL format",
          input: payload.value,
          inst,
          continue: !def.abort
        });
        return;
      }
      if (url === URL_UNPARSEABLE) {
        payload.issues.push({
          code: "invalid_format",
          format: "url",
          input: payload.value,
          inst,
          continue: !def.abort
        });
        return;
      }
      if (url === true) {
        payload.value = stripTabAndNewline(trimmed);
        return;
      }
      if (def.hostname && !urlHostnameOk(url, def.hostname)) {
        payload.issues.push({
          code: "invalid_format",
          format: "url",
          note: "Invalid hostname",
          pattern: def.hostname.source,
          input: payload.value,
          inst,
          continue: !def.abort
        });
      }
      if (def.protocol && !urlProtocolOk(url, def.protocol)) {
        payload.issues.push({
          code: "invalid_format",
          format: "url",
          note: "Invalid protocol",
          pattern: def.protocol.source,
          input: payload.value,
          inst,
          continue: !def.abort
        });
      }
      payload.value = def.normalize ? url.href : stripTabAndNewline(trimmed);
      return;
    } catch (_) {
      payload.issues.push({
        code: "invalid_format",
        format: "url",
        input: payload.value,
        inst,
        continue: !def.abort
      });
    }
  };
});
var $ZodEmoji = /* @__PURE__ */ $constructor("$ZodEmoji", (inst, def) => {
  def.pattern ?? (def.pattern = emoji());
  $ZodStringFormat.init(inst, def);
});
var $ZodNanoID = /* @__PURE__ */ $constructor("$ZodNanoID", (inst, def) => {
  if (def.length !== void 0 && (!Number.isInteger(def.length) || def.length < 1))
    throw new Error(`Invalid nanoid length: ${def.length}`);
  def.pattern ?? (def.pattern = def.length === void 0 ? nanoid : nanoidOfLength(def.length));
  $ZodStringFormat.init(inst, def);
});
var $ZodCUID = /* @__PURE__ */ $constructor("$ZodCUID", (inst, def) => {
  def.pattern ?? (def.pattern = cuid);
  $ZodStringFormat.init(inst, def);
});
var $ZodCUID2 = /* @__PURE__ */ $constructor("$ZodCUID2", (inst, def) => {
  def.pattern ?? (def.pattern = cuid2);
  $ZodStringFormat.init(inst, def);
});
var $ZodULID = /* @__PURE__ */ $constructor("$ZodULID", (inst, def) => {
  def.pattern ?? (def.pattern = ulid);
  $ZodStringFormat.init(inst, def);
});
var $ZodXID = /* @__PURE__ */ $constructor("$ZodXID", (inst, def) => {
  def.pattern ?? (def.pattern = xid);
  $ZodStringFormat.init(inst, def);
});
var $ZodKSUID = /* @__PURE__ */ $constructor("$ZodKSUID", (inst, def) => {
  def.pattern ?? (def.pattern = ksuid);
  $ZodStringFormat.init(inst, def);
});
var $ZodISODateTime = /* @__PURE__ */ $constructor("$ZodISODateTime", (inst, def) => {
  def.pattern ?? (def.pattern = datetime(def));
  $ZodStringFormat.init(inst, def);
});
var $ZodISODate = /* @__PURE__ */ $constructor("$ZodISODate", (inst, def) => {
  def.pattern ?? (def.pattern = date);
  $ZodStringFormat.init(inst, def);
});
var $ZodISOTime = /* @__PURE__ */ $constructor("$ZodISOTime", (inst, def) => {
  def.pattern ?? (def.pattern = time(def));
  $ZodStringFormat.init(inst, def);
});
var $ZodISODuration = /* @__PURE__ */ $constructor("$ZodISODuration", (inst, def) => {
  def.pattern ?? (def.pattern = duration);
  $ZodStringFormat.init(inst, def);
});
var $ZodIPv4 = /* @__PURE__ */ $constructor("$ZodIPv4", (inst, def) => {
  def.pattern ?? (def.pattern = ipv4);
  $ZodStringFormat.init(inst, def);
});
var ipv6Alphabet = /^[0-9a-fA-F:.]+$/;
function isValidIPv6(value) {
  if (!ipv6Alphabet.test(value))
    return false;
  return canParseURL(`http://[${value}]`);
}
var $ZodIPv6 = /* @__PURE__ */ $constructor("$ZodIPv6", (inst, def) => {
  def.pattern ?? (def.pattern = ipv6);
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (!isValidIPv6(payload.value)) {
      payload.issues.push({
        code: "invalid_format",
        format: "ipv6",
        input: payload.value,
        inst,
        continue: !def.abort
      });
    }
  };
});
var $ZodCIDRv4 = /* @__PURE__ */ $constructor("$ZodCIDRv4", (inst, def) => {
  def.pattern ?? (def.pattern = cidrv4);
  $ZodStringFormat.init(inst, def);
});
function isValidCIDRv6(value) {
  const parts = value.split("/");
  if (parts.length !== 2)
    return false;
  const [address, prefix] = parts;
  if (!prefix)
    return false;
  const prefixNum = Number(prefix);
  if (`${prefixNum}` !== prefix)
    return false;
  if (prefixNum < 0 || prefixNum > 128)
    return false;
  return isValidIPv6(address);
}
var $ZodCIDRv6 = /* @__PURE__ */ $constructor("$ZodCIDRv6", (inst, def) => {
  def.pattern ?? (def.pattern = cidrv6);
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (!isValidCIDRv6(payload.value)) {
      payload.issues.push({
        code: "invalid_format",
        format: "cidrv6",
        input: payload.value,
        inst,
        continue: !def.abort
      });
    }
  };
});
function isValidBase64(data) {
  if (data === "")
    return true;
  if (/\s/.test(data))
    return false;
  if (data.length % 4 !== 0)
    return false;
  try {
    atob(data);
    return true;
  } catch {
    return false;
  }
}
var base64Charset = /^[0-9a-zA-Z+/]*={0,2}$/;
var $ZodBase64 = /* @__PURE__ */ $constructor("$ZodBase64", (inst, def) => {
  def.pattern ?? (def.pattern = base64Charset);
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (isValidBase64(payload.value))
      return;
    payload.issues.push({
      code: "invalid_format",
      format: "base64",
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var base64urlCharset = /^[A-Za-z0-9_-]*$/;
function isValidBase64URL(data) {
  if (!base64urlCharset.test(data))
    return false;
  const base642 = data.replace(/[-_]/g, (c) => c === "-" ? "+" : "/");
  const padded = base642.padEnd(Math.ceil(base642.length / 4) * 4, "=");
  return isValidBase64(padded);
}
var $ZodBase64URL = /* @__PURE__ */ $constructor("$ZodBase64URL", (inst, def) => {
  def.pattern ?? (def.pattern = base64urlCharset);
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (isValidBase64URL(payload.value))
      return;
    payload.issues.push({
      code: "invalid_format",
      format: "base64url",
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodE164 = /* @__PURE__ */ $constructor("$ZodE164", (inst, def) => {
  def.pattern ?? (def.pattern = e164);
  $ZodStringFormat.init(inst, def);
});
function isValidJWT(token, algorithm = null) {
  try {
    const tokensParts = token.split(".");
    if (tokensParts.length !== 3)
      return false;
    const [header] = tokensParts;
    if (!header)
      return false;
    const parsedHeader = JSON.parse(atob(header));
    if ("typ" in parsedHeader && parsedHeader?.typ !== "JWT")
      return false;
    if (!parsedHeader.alg)
      return false;
    if (algorithm && (!("alg" in parsedHeader) || parsedHeader.alg !== algorithm))
      return false;
    return true;
  } catch {
    return false;
  }
}
var $ZodJWT = /* @__PURE__ */ $constructor("$ZodJWT", (inst, def) => {
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (isValidJWT(payload.value, def.alg))
      return;
    payload.issues.push({
      code: "invalid_format",
      format: "jwt",
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodNumber = /* @__PURE__ */ $constructor("$ZodNumber", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = number;
  inst._zod.parse = (payload, _ctx) => {
    if (def.coerce)
      try {
        payload.value = Number(payload.value);
      } catch (_) {
      }
    const input = payload.value;
    if (typeof input === "number" && !Number.isNaN(input) && Number.isFinite(input)) {
      return payload;
    }
    const received = typeof input === "number" ? Number.isNaN(input) ? "NaN" : !Number.isFinite(input) ? String(input) : void 0 : void 0;
    payload.issues.push({
      expected: "number",
      code: "invalid_type",
      input,
      inst,
      ...received ? { received } : {}
    });
    return payload;
  };
});
var $ZodNumberFormat = /* @__PURE__ */ $constructor("$ZodNumberFormat", (inst, def) => {
  $ZodCheckNumberFormat.init(inst, def);
  $ZodNumber.init(inst, def);
});
var $ZodBoolean = /* @__PURE__ */ $constructor("$ZodBoolean", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = boolean;
  inst._zod.parse = (payload, _ctx) => {
    if (def.coerce)
      try {
        payload.value = Boolean(payload.value);
      } catch (_) {
      }
    const input = payload.value;
    if (typeof input === "boolean")
      return payload;
    payload.issues.push({
      expected: "boolean",
      code: "invalid_type",
      input,
      inst
    });
    return payload;
  };
});
var $ZodUnknown = /* @__PURE__ */ $constructor("$ZodUnknown", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload) => payload;
});
var $ZodNever = /* @__PURE__ */ $constructor("$ZodNever", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, _ctx) => {
    payload.issues.push({
      expected: "never",
      code: "invalid_type",
      input: payload.value,
      inst
    });
    return payload;
  };
});
function capSize(inst, size) {
  const caps = sizeCaps(inst._zod.def.checks);
  if (!caps.length)
    return;
  const cap = Math.min(...caps.map((c) => c[0]));
  const parse3 = inst._zod.parse;
  inst._zod.parse = (payload, ctx) => {
    const n = size(payload.value);
    if (n > cap && !ctx?.skipChecks && ctx?.direction !== "backward") {
      for (const [max, ch] of sizeCaps(inst._zod.def.checks)) {
        if (n > max && ch._zod.def.when(payload)) {
          const start = payload.issues.length;
          ch._zod.check(payload);
          payload.issues[start].continue = false;
          attachSchema(payload.issues, start, inst);
          return payload;
        }
      }
    }
    return parse3(payload, ctx);
  };
}
var arraySize = (input) => Array.isArray(input) ? input.length : -1;
function handleArrayResult(result, final, index) {
  if (result.issues.length) {
    final.issues.push(...prefixIssues(index, result.issues));
  }
  final.value[index] = result.value;
}
var $ZodArray = /* @__PURE__ */ $constructor("$ZodArray", (inst, def) => {
  $ZodType.init(inst, def);
  const memo2 = globalConfig.memoizer;
  memo2?.attach(inst);
  inst._zod.parse = (payload, ctx) => {
    const input = payload.value;
    if (!Array.isArray(input)) {
      payload.issues.push({
        expected: "array",
        code: "invalid_type",
        input,
        inst
      });
      return payload;
    }
    payload.value = memo2 ? memo2.alloc(inst, payload, Array(input.length), ctx) : Array(input.length);
    const proms = [];
    const abortEarly = ctx?.abortEarly;
    for (let i = 0; i < input.length; i++) {
      const item = input[i];
      const result = def.element._zod.run({
        value: item,
        issues: []
      }, ctx);
      if (result instanceof Promise) {
        proms.push(result.then((result2) => handleArrayResult(result2, payload, i)));
      } else {
        handleArrayResult(result, payload, i);
        if (abortEarly && result.issues.length !== 0 && aborted(result))
          break;
      }
    }
    if (proms.length) {
      return Promise.all(proms).then(() => payload);
    }
    return payload;
  };
  capSize(inst, arraySize);
});
function handlePropertyResult(result, final, key, input, optin, optout) {
  const isPresent = key in input;
  const isOptionalOut = optout === "optional";
  if (!isPresent && isOptionalOut && optin === "optional") {
    return;
  }
  if (result.issues.length) {
    if (optin !== void 0 && isOptionalOut && !isPresent) {
      return;
    }
    final.issues.push(...prefixIssues(key, result.issues));
  }
  if (!isPresent && optin === void 0) {
    if (!result.issues.length) {
      final.issues.push({
        code: "invalid_type",
        expected: "nonoptional",
        input: void 0,
        path: [key]
      });
    }
    return;
  }
  if (result.value === void 0) {
    if (isPresent || optin === "defaulted" && !isOptionalOut) {
      final.value[key] = void 0;
    }
  } else {
    final.value[key] = result.value;
  }
}
var NO_SYMBOL_KEYS = [];
function normalizeDef(def) {
  const keys = Object.keys(def.shape);
  const ownSymbols = Object.getOwnPropertySymbols(def.shape);
  const symbolKeys = ownSymbols.length ? ownSymbols : NO_SYMBOL_KEYS;
  const allKeys = symbolKeys.length ? [...keys, ...symbolKeys] : keys;
  for (const k of allKeys) {
    if (!def.shape?.[k]?._zod?.traits?.has("$ZodType")) {
      throw new Error(`Invalid element at key "${String(k)}": expected a Zod schema`);
    }
  }
  const okeys = optionalKeys(def.shape);
  return {
    ...def,
    allKeys,
    symbolKeys,
    // string-only: handleCatchall matches it against `for...in`, which never yields a symbol
    keySet: new Set(keys),
    numKeys: keys.length,
    optionalKeys: new Set(okeys)
  };
}
function handleCatchall(proms, input, payload, ctx, def, inst, abortEarly) {
  const unrecognized = [];
  const keySet = def.keySet;
  const _catchall = def.catchall._zod;
  const t = _catchall.def.type;
  const optin = _catchall.optin;
  const optout = _catchall.optout;
  let seen = 0;
  for (const key in input) {
    if (abortEarly && payload.issues.length !== seen) {
      if (aborted(payload, seen))
        break;
      seen = payload.issues.length;
    }
    if (keySet.has(key))
      continue;
    if (key === "__proto__") {
      if (t === "never")
        unrecognized.push(key);
      continue;
    }
    if (t === "never") {
      unrecognized.push(key);
      continue;
    }
    const r = _catchall.run({ value: input[key], issues: [] }, ctx);
    if (r instanceof Promise) {
      proms.push(r.then((r2) => handlePropertyResult(r2, payload, key, input, optin, optout)));
    } else {
      handlePropertyResult(r, payload, key, input, optin, optout);
    }
  }
  if (unrecognized.length) {
    payload.issues.push({
      code: "unrecognized_keys",
      keys: unrecognized,
      input,
      inst,
      // Describes the shape of the input, not the validity of the parsed value, so it never aborts. The parse still fails; the schema's own checks just get to run first, and an enclosing intersection can reconcile the key against a sibling operand.
      continue: true
    });
  }
  if (!proms.length)
    return payload;
  return Promise.all(proms).then(() => {
    return payload;
  });
}
var $ZodObject = /* @__PURE__ */ $constructor("$ZodObject", (inst, def) => {
  $ZodType.init(inst, def);
  const desc = Object.getOwnPropertyDescriptor(def, "shape");
  const sh = desc?.get ? desc.get.raw : def.shape ?? {};
  if (sh) {
    const get = () => {
      const newSh = { ...sh };
      Object.defineProperty(def, "shape", { value: newSh });
      get.raw = newSh;
      return newSh;
    };
    get.raw = sh;
    Object.defineProperty(def, "shape", { get });
  }
  const _normalized = cached(() => normalizeDef(def));
  defineLazyInternal(inst, "propValues", (zod) => {
    const shape = zod.def.shape;
    const propValues = {};
    for (const key in shape) {
      const field = shape[key]._zod;
      if (field.values) {
        if (!Object.prototype.hasOwnProperty.call(propValues, key)) {
          assignProp(propValues, key, /* @__PURE__ */ new Set());
        }
        for (const v of field.values)
          propValues[key].add(v);
        if (field.optin !== void 0)
          propValues[key].add(void 0);
      }
    }
    return propValues;
  });
  const isObject2 = isObject;
  const catchall = def.catchall;
  let value;
  const memo2 = globalConfig.memoizer;
  memo2?.attach(inst);
  inst._zod.parse = (payload, ctx) => {
    value ?? (value = _normalized.value);
    const input = payload.value;
    if (!isObject2(input)) {
      payload.issues.push({
        expected: "object",
        code: "invalid_type",
        input,
        inst
      });
      return payload;
    }
    payload.value = memo2 ? memo2.alloc(inst, payload, {}, ctx) : {};
    const proms = [];
    const shape = value.shape;
    const abortEarly = ctx?.abortEarly;
    let seen = payload.issues.length;
    for (const key of value.allKeys) {
      if (abortEarly && payload.issues.length !== seen) {
        if (aborted(payload, seen))
          break;
        seen = payload.issues.length;
      }
      if (key === "__proto__")
        continue;
      const el = shape[key];
      const optin = el._zod.optin;
      const optout = el._zod.optout;
      const r = el._zod.run({ value: input[key], issues: [] }, ctx);
      if (r instanceof Promise) {
        proms.push(r.then((r2) => handlePropertyResult(r2, payload, key, input, optin, optout)));
      } else {
        handlePropertyResult(r, payload, key, input, optin, optout);
      }
    }
    if (!catchall) {
      return proms.length ? Promise.all(proms).then(() => payload) : payload;
    }
    return handleCatchall(proms, input, payload, ctx, _normalized.value, inst, abortEarly === true);
  };
});
var $ZodObjectJIT = /* @__PURE__ */ $constructor("$ZodObjectJIT", (inst, def) => {
  $ZodObject.init(inst, def);
  const superParse = inst._zod.parse;
  const _normalized = cached(() => normalizeDef(def));
  const memo2 = globalConfig.memoizer;
  const generateFastpass = (shape) => {
    const normalized = _normalized.value;
    const syms = normalized.symbolKeys;
    const doc = new Doc(["payload", "ctx"], { shape, inst, memo: memo2, syms });
    const parseStr = (k) => `shape[${k}]._zod.run({ value: input[${k}], issues: [] }, ctx)`;
    const prefixStr = (id, k) => `
          let ${id}_ab = false;
          for (let i = 0; i < ${id}.issues.length; i++) {
            const iss = ${id}.issues[i];
            iss.path = iss.path ? [${k}, ...iss.path] : [${k}];
            payload.issues.push(iss);
            if (iss.continue !== true) ${id}_ab = true;
          }
          if (${id}_ab && ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }`;
    doc.write(`const input = payload.value;`);
    const ids = /* @__PURE__ */ Object.create(null);
    let counter = 0;
    for (const key of normalized.allKeys) {
      ids[key] = `key_${counter++}`;
    }
    doc.write(memo2 ? `const newResult = memo.alloc(inst, payload, {}, ctx);` : `const newResult = {};`);
    for (const key of normalized.allKeys) {
      if (key === "__proto__")
        continue;
      const id = ids[key];
      const k = typeof key === "symbol" ? `syms[${syms.indexOf(key)}]` : esc(key);
      const isPresent = `${k} in input`;
      const schema = shape[key];
      const optin = schema?._zod?.optin;
      const isOptionalIn = optin !== void 0;
      const isOptionalOut = schema?._zod?.optout === "optional";
      doc.write(`const ${id} = ${parseStr(k)};`);
      if (isOptionalIn && isOptionalOut) {
        const assign = optin === "optional" ? `${id}_present` : `${id}.value !== undefined || ${id}_present`;
        doc.write(`
        const ${id}_present = ${isPresent};
        if (!${id}.issues.length || ${id}_present) {
          if (${id}.issues.length) {${prefixStr(id, k)}
          }

          if (${assign}) {
            newResult[${k}] = ${id}.value;
          }
        }

      `);
      } else if (!isOptionalIn) {
        doc.write(`
        const ${id}_present = ${isPresent};
        if (${id}.issues.length) {${prefixStr(id, k)}
        }
        if (!${id}_present && !${id}.issues.length) {
          payload.issues.push({
            code: "invalid_type",
            expected: "nonoptional",
            input: undefined,
            path: [${k}]
          });
          if (ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }
        }

        if (${id}_present) {
          newResult[${k}] = ${id}.value;
        }

      `);
      } else {
        doc.write(`
        if (${id}.issues.length) {${prefixStr(id, k)}
        }
      `);
        if (optin === "defaulted") {
          doc.write(`newResult[${k}] = ${id}.value;`);
        } else {
          doc.write(`
        if (${id}.value !== undefined || ${isPresent}) {
          newResult[${k}] = ${id}.value;
        }
      `);
        }
      }
    }
    doc.write(`payload.value = newResult;`);
    doc.write(`return payload;`);
    return doc.compile();
  };
  let fastpass;
  const isObject2 = isObject;
  const jit = !globalConfig.jitless;
  const allowsEval2 = allowsEval;
  const fastEnabled = jit && allowsEval2.value;
  const catchall = def.catchall;
  let value;
  inst._zod.parse = (payload, ctx) => {
    value ?? (value = _normalized.value);
    const input = payload.value;
    if (!isObject2(input)) {
      payload.issues.push({
        expected: "object",
        code: "invalid_type",
        input,
        inst
      });
      return payload;
    }
    if (jit && fastEnabled && ctx?.async === false && ctx.jitless !== true) {
      if (!fastpass)
        fastpass = generateFastpass(def.shape);
      payload = fastpass(payload, ctx);
      if (!catchall)
        return payload;
      return handleCatchall([], input, payload, ctx, value, inst, ctx?.abortEarly === true);
    }
    return superParse(payload, ctx);
  };
});
function handleUnionResults(results, final, inst, ctx) {
  for (const result of results) {
    if (result.issues.length === 0) {
      final.value = result.value;
      return final;
    }
  }
  const nonaborted = results.filter((r) => !aborted(r));
  if (nonaborted.length === 1) {
    final.value = nonaborted[0].value;
    return nonaborted[0];
  }
  final.issues.push({
    code: "invalid_union",
    input: final.value,
    inst,
    errors: results.map((result) => result.issues.map((iss) => finalizeIssue(iss, ctx, config())))
  });
  return final;
}
var $ZodUnion = /* @__PURE__ */ $constructor("$ZodUnion", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "optin", (zod) => zod.def.options.some((o) => o._zod.optin === "defaulted") ? "defaulted" : zod.def.options.some((o) => o._zod.optin !== void 0) ? "optional" : void 0);
  defineLazyInternal(inst, "optout", (zod) => zod.def.options.some((o) => o._zod.optout === "optional") ? "optional" : void 0);
  defineLazyInternal(inst, "values", (zod) => {
    if (zod.def.options.every((o) => o._zod.values)) {
      return new Set(zod.def.options.flatMap((option) => Array.from(option._zod.values)));
    }
    return void 0;
  });
  defineLazyInternal(inst, "pattern", (zod) => {
    if (zod.def.options.every((o) => o._zod.pattern)) {
      const patterns = zod.def.options.map((o) => o._zod.pattern);
      return new RegExp(`^(${patterns.map((p) => cleanRegex(p.source)).join("|")})$`);
    }
    return void 0;
  });
  const first = def.options.length === 1 ? def.options[0]._zod.run : null;
  inst._zod.parse = (payload, ctx) => {
    if (first) {
      return first(payload, ctx);
    }
    let async = false;
    const results = [];
    for (const option of def.options) {
      const result = option._zod.run({
        value: payload.value,
        issues: []
      }, ctx);
      if (result instanceof Promise) {
        results.push(result);
        async = true;
      } else {
        if (result.issues.length === 0)
          return result;
        results.push(result);
      }
    }
    if (!async)
      return handleUnionResults(results, payload, inst, ctx);
    return Promise.all(results).then((results2) => {
      return handleUnionResults(results2, payload, inst, ctx);
    });
  };
});
function discriminatorMap(def) {
  const map = /* @__PURE__ */ new Map();
  for (const option of def.options) {
    const values = option._zod.propValues?.[def.discriminator];
    if (!values || values.size === 0)
      throw new Error(`Invalid discriminated union option at index "${def.options.indexOf(option)}"`);
    for (const value of values) {
      if (map.has(value)) {
        if (value !== void 0)
          throw new Error(`Duplicate discriminator value "${String(value)}"`);
        map.set(value, null);
      } else {
        map.set(value, option);
      }
    }
  }
  return map;
}
var $ZodDiscriminatedUnion = /* @__PURE__ */ $constructor("$ZodDiscriminatedUnion", (inst, def) => {
  def.inclusive = false;
  $ZodUnion.init(inst, def);
  const _super = inst._zod.parse;
  defineLazyInternal(inst, "propValues", (zod) => {
    const propValues = {};
    let undefinedCount = 0;
    for (const option of zod.def.options) {
      const pv = option._zod.propValues;
      if (!pv || Object.keys(pv).length === 0)
        throw new Error(`Invalid discriminated union option at index "${zod.def.options.indexOf(option)}"`);
      if (pv[zod.def.discriminator]?.has(void 0))
        undefinedCount++;
      for (const [k, v] of Object.entries(pv)) {
        if (!Object.prototype.hasOwnProperty.call(propValues, k)) {
          assignProp(propValues, k, /* @__PURE__ */ new Set());
        }
        for (const val of v) {
          propValues[k].add(val);
        }
      }
    }
    if (!zod.def.unionFallback && undefinedCount > 1)
      propValues[zod.def.discriminator]?.delete(void 0);
    return propValues;
  });
  def.options.forEach((option, i) => {
    const propShape = rawShape(option._zod.def);
    if (propShape && !Object.prototype.hasOwnProperty.call(propShape, def.discriminator)) {
      throw new Error(`Invalid discriminated union option at index "${i}"`);
    }
  });
  const disc = cached(() => discriminatorMap(def));
  inst._zod.parse = (payload, ctx) => {
    const input = payload.value;
    if (!isObject(input)) {
      payload.issues.push({
        code: "invalid_type",
        expected: "object",
        input,
        inst
      });
      return payload;
    }
    const value = input?.[def.discriminator];
    const opt = disc.value.get(value);
    if (opt && (value !== void 0 || ctx.direction !== "backward")) {
      return opt._zod.run(payload, ctx);
    }
    if (def.unionFallback || ctx.direction === "backward") {
      return _super(payload, ctx);
    }
    payload.issues.push({
      code: "invalid_union",
      errors: [],
      note: "No matching discriminator",
      discriminator: def.discriminator,
      options: Array.from(disc.value.keys()).filter((value2) => disc.value.get(value2) !== null),
      input,
      path: [def.discriminator],
      inst
    });
    return payload;
  };
});
var $ZodIntersection = /* @__PURE__ */ $constructor("$ZodIntersection", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, ctx) => {
    const input = payload.value;
    const left = def.left._zod.run({ value: input, issues: [] }, ctx);
    const right = def.right._zod.run({ value: input, issues: [] }, ctx);
    const async = left instanceof Promise || right instanceof Promise;
    if (async) {
      return Promise.all([left, right]).then(([left2, right2]) => {
        return handleIntersectionResults(payload, left2, right2);
      });
    }
    return handleIntersectionResults(payload, left, right);
  };
});
function mergeValues(a, b) {
  if (a === b) {
    return { valid: true, data: a };
  }
  if (a instanceof Date && b instanceof Date && +a === +b) {
    return { valid: true, data: a };
  }
  if (isPlainObject(a) && isPlainObject(b)) {
    const bKeys = Object.keys(b);
    const sharedKeys = Object.keys(a).filter((key) => bKeys.indexOf(key) !== -1);
    const newObj = { ...a, ...b };
    if (Object.prototype.hasOwnProperty.call(newObj, "__proto__"))
      delete newObj.__proto__;
    for (const key of sharedKeys) {
      if (key === "__proto__")
        continue;
      const sharedValue = mergeValues(a[key], b[key]);
      if (!sharedValue.valid) {
        return {
          valid: false,
          mergeErrorPath: [key, ...sharedValue.mergeErrorPath]
        };
      }
      newObj[key] = sharedValue.data;
    }
    return { valid: true, data: newObj };
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) {
      return { valid: false, mergeErrorPath: [] };
    }
    const newArray = [];
    for (let index = 0; index < a.length; index++) {
      const itemA = a[index];
      const itemB = b[index];
      const sharedValue = mergeValues(itemA, itemB);
      if (!sharedValue.valid) {
        return {
          valid: false,
          mergeErrorPath: [index, ...sharedValue.mergeErrorPath]
        };
      }
      newArray.push(sharedValue.data);
    }
    return { valid: true, data: newArray };
  }
  return { valid: false, mergeErrorPath: [] };
}
function handleIntersectionResults(result, left, right) {
  const unrecKeys = /* @__PURE__ */ new Map();
  let unrecIssue;
  const keyIssues = /* @__PURE__ */ new Map();
  const collect = (iss, side) => {
    let keys;
    if (iss.code === "unrecognized_keys" && !iss.path?.length) {
      unrecIssue ?? (unrecIssue = iss);
      keys = iss.keys;
    } else if (iss.code === "invalid_key" && iss.origin === "record" && iss.path?.length === 1) {
      const k = String(iss.path[0]);
      if (!keyIssues.has(k))
        keyIssues.set(k, iss);
      keys = [k];
    } else {
      return false;
    }
    for (const k of keys) {
      if (!unrecKeys.has(k))
        unrecKeys.set(k, {});
      unrecKeys.get(k)[side] = true;
    }
    return true;
  };
  for (const iss of left.issues) {
    if (!collect(iss, "l"))
      result.issues.push(iss);
  }
  for (const iss of right.issues) {
    if (!collect(iss, "r"))
      result.issues.push(iss);
  }
  const bothKeys = [...unrecKeys].filter(([, f]) => f.l && f.r).map(([k]) => k);
  if (bothKeys.length) {
    const aggregated = unrecIssue ? bothKeys.filter((k) => unrecIssue.keys.includes(k)) : [];
    if (aggregated.length)
      result.issues.push({ ...unrecIssue, keys: aggregated });
    for (const k of bothKeys) {
      if (!aggregated.includes(k) && keyIssues.has(k))
        result.issues.push(keyIssues.get(k));
    }
  }
  const merged = mergeValues(left.value, right.value);
  if (!merged.valid) {
    if (aborted(result))
      return result;
    throw new Error(`Unmergable intersection. Error path: ${JSON.stringify(merged.mergeErrorPath)}`);
  }
  result.value = merged.data;
  return result;
}
var $ZodEnum = /* @__PURE__ */ $constructor("$ZodEnum", (inst, def) => {
  $ZodType.init(inst, def);
  const values = getEnumValues(def.entries);
  const valuesSet = new Set(values);
  inst._zod.values = valuesSet;
  defineLazyInternal(inst, "pattern", (zod) => {
    const patternValues = getEnumValues(zod.def.entries).filter((k) => propertyKeyTypes.has(typeof k));
    return new RegExp(patternValues.length ? `^(${patternValues.map((o) => escapeRegex(o.toString())).join("|")})$` : "^[^\\s\\S]$");
  });
  inst._zod.parse = (payload, _ctx) => {
    const input = payload.value;
    if (valuesSet.has(input)) {
      return payload;
    }
    payload.issues.push({
      code: "invalid_value",
      values,
      input,
      inst
    });
    return payload;
  };
});
var $ZodLiteral = /* @__PURE__ */ $constructor("$ZodLiteral", (inst, def) => {
  $ZodType.init(inst, def);
  const values = new Set(def.values);
  inst._zod.values = values;
  defineLazyInternal(inst, "pattern", (zod) => {
    const vals = zod.def.values;
    return new RegExp(vals.length ? `^(${vals.map((o) => typeof o === "string" ? escapeRegex(o) : o ? escapeRegex(o.toString()) : String(o)).join("|")})$` : "^[^\\s\\S]$");
  });
  inst._zod.parse = (payload, _ctx) => {
    const input = payload.value;
    if (values.has(input)) {
      return payload;
    }
    payload.issues.push({
      code: "invalid_value",
      values: def.values,
      input,
      inst
    });
    return payload;
  };
});
var $ZodTransform = /* @__PURE__ */ $constructor("$ZodTransform", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "optional";
  globalConfig.memoizer?.guard(inst);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      throw new $ZodEncodeError(inst.constructor.name);
    }
    const _out = def.transform(payload.value, payload);
    if (ctx.async) {
      const output = _out instanceof Promise ? _out : Promise.resolve(_out);
      return output.then((output2) => {
        payload.value = output2;
        return payload;
      });
    }
    if (_out instanceof Promise) {
      throw new $ZodAsyncError();
    }
    payload.value = _out;
    return payload;
  };
});
function handleOptionalResult(payload, result) {
  payload.value = result.issues.length ? void 0 : result.value;
  return payload;
}
var $ZodOptional = /* @__PURE__ */ $constructor("$ZodOptional", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional");
  inst._zod.optout = "optional";
  defineLazyInternal(inst, "values", (zod) => {
    const values = zod.def.innerType._zod.values;
    return values ? /* @__PURE__ */ new Set([...values, void 0]) : void 0;
  });
  defineLazyInternal(inst, "pattern", (zod) => {
    const pattern = zod.def.innerType._zod.pattern;
    return pattern ? new RegExp(`^(${cleanRegex(pattern.source)})?$`) : void 0;
  });
  inst._zod.parse = (payload, ctx) => {
    if (payload.value === void 0) {
      if (def.innerType._zod.optin !== "defaulted")
        return payload;
      const result = def.innerType._zod.run({ value: payload.value, issues: [] }, ctx);
      if (result instanceof Promise)
        return result.then((result2) => handleOptionalResult(payload, result2));
      return handleOptionalResult(payload, result);
    }
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodExactOptional = /* @__PURE__ */ $constructor("$ZodExactOptional", (inst, def) => {
  $ZodOptional.init(inst, def);
  defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
  defineLazyInternal(inst, "pattern", (zod) => zod.def.innerType._zod.pattern);
  inst._zod.parse = (payload, ctx) => {
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodNullable = /* @__PURE__ */ $constructor("$ZodNullable", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin);
  defineLazyInternal(inst, "optout", (zod) => zod.def.innerType._zod.optout);
  defineLazyInternal(inst, "pattern", (zod) => {
    const pattern = zod.def.innerType._zod.pattern;
    return pattern ? new RegExp(`^(${cleanRegex(pattern.source)}|null)$`) : void 0;
  });
  defineLazyInternal(inst, "values", (zod) => {
    return zod.def.innerType._zod.values ? /* @__PURE__ */ new Set([...zod.def.innerType._zod.values, null]) : void 0;
  });
  inst._zod.parse = (payload, ctx) => {
    if (payload.value === null)
      return payload;
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodDefault = /* @__PURE__ */ $constructor("$ZodDefault", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "defaulted";
  defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    if (payload.value === void 0) {
      payload.value = def.defaultValue;
      return payload;
    }
    const result = def.innerType._zod.run(payload, ctx);
    if (result instanceof Promise) {
      return result.then((result2) => handleDefaultResult(result2, def));
    }
    return handleDefaultResult(result, def);
  };
});
function handleDefaultResult(payload, def) {
  if (payload.value === void 0) {
    payload.value = def.defaultValue;
  }
  return payload;
}
var $ZodPrefault = /* @__PURE__ */ $constructor("$ZodPrefault", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "defaulted";
  defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    if (payload.value === void 0) {
      payload.value = def.defaultValue;
    }
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodNonOptional = /* @__PURE__ */ $constructor("$ZodNonOptional", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "values", (zod) => {
    const v = zod.def.innerType._zod.values;
    return v ? new Set([...v].filter((x) => x !== void 0)) : void 0;
  });
  inst._zod.parse = (payload, ctx) => {
    const result = def.innerType._zod.run(payload, ctx);
    if (result instanceof Promise) {
      return result.then((result2) => handleNonOptionalResult(result2, inst));
    }
    return handleNonOptionalResult(result, inst);
  };
});
function handleNonOptionalResult(payload, inst) {
  if (!payload.issues.length && payload.value === void 0) {
    payload.issues.push({
      code: "invalid_type",
      expected: "nonoptional",
      input: payload.value,
      inst
    });
  }
  return payload;
}
function handleCatchResult(payload, result, def, ctx) {
  if (!result.issues.length) {
    payload.value = result.value;
    if (result.memo)
      payload.memo = true;
    return payload;
  }
  payload.value = def.catchValue({
    ...result,
    value: payload.value,
    error: {
      issues: result.issues.map((iss) => finalizeIssue(iss, ctx, config()))
    },
    input: payload.value
  });
  return payload;
}
var $ZodCatch = /* @__PURE__ */ $constructor("$ZodCatch", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional");
  defineLazyInternal(inst, "optout", (zod) => zod.def.innerType._zod.optout);
  defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    const result = def.innerType._zod.run({ value: payload.value, issues: [] }, ctx);
    if (result instanceof Promise) {
      return result.then((result2) => handleCatchResult(payload, result2, def, ctx));
    }
    return handleCatchResult(payload, result, def, ctx);
  };
});
var $ZodPipe = /* @__PURE__ */ $constructor("$ZodPipe", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "values", (zod) => zod.def.in._zod.values);
  defineLazyInternal(inst, "optin", (zod) => zod.def.in._zod.optin);
  defineLazyInternal(inst, "optout", (zod) => zod.def.out._zod.optout);
  defineLazyInternal(inst, "propValues", (zod) => zod.def.in._zod.propValues);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      const right = def.out._zod.run(payload, ctx);
      if (right instanceof Promise) {
        return right.then((right2) => handlePipeResult(right2, def.in, ctx));
      }
      return handlePipeResult(right, def.in, ctx);
    }
    const left = def.in._zod.run(payload, ctx);
    if (left instanceof Promise) {
      return left.then((left2) => handlePipeResult(left2, def.out, ctx));
    }
    return handlePipeResult(left, def.out, ctx);
  };
});
function handlePipeResult(left, next, ctx) {
  if (left.issues.some((iss) => iss.code !== "unrecognized_keys")) {
    left.aborted = true;
    return left;
  }
  return next._zod.run({ value: left.value, issues: left.issues }, ctx);
}
var $ZodReadonly = /* @__PURE__ */ $constructor("$ZodReadonly", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "propValues", (zod) => zod.def.innerType._zod.propValues);
  defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
  defineLazyInternal(inst, "optin", (zod) => zod.def.innerType?._zod?.optin);
  defineLazyInternal(inst, "optout", (zod) => zod.def.innerType?._zod?.optout);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    const result = def.innerType._zod.run(payload, ctx);
    if (result instanceof Promise) {
      return result.then(handleReadonlyResult);
    }
    return handleReadonlyResult(result);
  };
});
function handleReadonlyResult(payload) {
  if (!payload.memo)
    payload.value = Object.freeze(payload.value);
  return payload;
}
var $ZodCustom = /* @__PURE__ */ $constructor("$ZodCustom", (inst, def) => {
  $ZodCheck.init(inst, def);
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, _) => {
    return payload;
  };
  inst._zod.check = (payload) => {
    const input = payload.value;
    const r = def.fn(input);
    if (r instanceof Promise) {
      return r.then((r2) => handleRefineResult(r2, payload, input, inst));
    }
    handleRefineResult(r, payload, input, inst);
    return;
  };
});
function handleRefineResult(result, payload, input, inst) {
  if (!result) {
    const _iss = {
      code: "custom",
      input,
      inst,
      // incorporates params.error into issue reporting
      path: [...inst._zod.def.path ?? []],
      // incorporates params.error into issue reporting
      continue: !inst._zod.def.abort
      // params: inst._zod.def.params,
    };
    if (inst._zod.def.params)
      _iss.params = inst._zod.def.params;
    payload.issues.push(issue(_iss));
  }
}

//
var $ZodCyclicError = class extends Error {
  constructor() {
    super(`Cannot parse a reference cycle that closes through a transform`);
    this.name = "ZodCyclicError";
  }
};
var STATE = "~memo";
var NO_ISSUES = [];
function isRef(value) {
  return value !== null && typeof value === "object";
}
function cloneIssues(issues) {
  return issues.map((iss) => iss.path ? { ...iss, path: iss.path.slice() } : { ...iss });
}
var recursive = /* @__PURE__ */ new WeakMap();
var NONE = 0;
var ASSUMED = 1;
var PROVEN = 2;
function isRecursive(inst, stack, resolve) {
  const cached2 = recursive.get(inst);
  if (cached2 !== void 0)
    return cached2 ? PROVEN : NONE;
  if (stack.has(inst))
    return PROVEN;
  stack.add(inst);
  let result = NONE;
  const check = (child) => {
    if (result !== PROVEN && child?._zod) {
      const answer = isRecursive(child, stack, resolve);
      if (answer > result)
        result = answer;
    }
  };
  const shape = (sh, spread) => {
    let answer = NONE;
    for (const key of Reflect.ownKeys(sh)) {
      const desc = Object.getOwnPropertyDescriptor(sh, key);
      if (spread && !desc.enumerable)
        continue;
      const child = desc.get ? ASSUMED : desc.value?._zod ? isRecursive(desc.value, stack, resolve) : NONE;
      if (child > answer)
        answer = child;
    }
    return answer;
  };
  const merge2 = (answer) => {
    if (answer > result)
      result = answer;
  };
  const def = inst._zod.def;
  const kind = def.type;
  switch (kind) {
    case "object": {
      const raw = rawShape(def);
      merge2(raw ? shape(raw, true) : ASSUMED);
      check(def.catchall);
      break;
    }
    case "array":
      check(def.element);
      break;
    case "tuple":
      for (const el of def.items)
        check(el);
      check(def.rest);
      break;
    case "record":
    case "map":
      check(def.keyType);
      check(def.valueType);
      break;
    case "set":
      check(def.valueType);
      break;
    case "union":
      for (const el of def.options)
        check(el);
      break;
    case "intersection":
      check(def.left);
      check(def.right);
      break;
    case "optional":
    case "nullable":
    case "default":
    case "prefault":
    case "catch":
    case "readonly":
    case "nonoptional":
    case "promise":
    case "success":
      check(def.innerType);
      break;
    case "pipe":
      check(def.in);
      check(def.out);
      break;
    case "function":
      check(def.input);
      check(def.output);
      break;
    // `$ZodLazy` caches its inner on the def, so a resolved edge is followed exactly
    case "lazy": {
      const inner = def._cachedInner ?? (resolve ? inst._zod.innerType : void 0);
      merge2(inner ? isRecursive(inner, stack, false) : ASSUMED);
      break;
    }
    // a leaf by choice: `parts` are regex fragments, not data positions
    case "template_literal":
    // leaves
    case "string":
    case "number":
    case "int":
    case "boolean":
    case "bigint":
    case "symbol":
    case "undefined":
    case "null":
    case "void":
    case "never":
    case "any":
    case "unknown":
    case "date":
    case "nan":
    case "enum":
    case "literal":
    case "file":
    case "transform":
    case "custom":
      break;
    default: {
      kind;
      for (const key in def) {
        const desc = Object.getOwnPropertyDescriptor(def, key);
        if (!desc || desc.get)
          continue;
        const value = desc.value;
        if (!value || typeof value !== "object")
          continue;
        if (value._zod)
          check(value);
        else if (Array.isArray(value))
          for (const el of value)
            check(el);
      }
    }
  }
  stack.delete(inst);
  return settle(inst, result);
}
function settle(inst, answer) {
  if (answer !== ASSUMED)
    recursive.set(inst, answer === PROVEN);
  return answer;
}
function bucketFor(state, inst) {
  let bucket = state.buckets.get(inst);
  if (!bucket) {
    bucket = /* @__PURE__ */ new WeakMap();
    state.buckets.set(inst, bucket);
  }
  return bucket;
}
var handoff;
var open = [];
var memo = {
  alloc(_inst, payload, empty) {
    const bucket = handoff;
    if (!bucket)
      return empty;
    handoff = void 0;
    const entry = { value: empty, issues: null };
    bucket.set(payload.value, entry);
    open.push(entry);
    return empty;
  },
  guard(inst) {
    var _a3;
    (_a3 = inst._zod).deferred ?? (_a3.deferred = []);
    inst._zod.deferred.push(() => {
      const base = inst._zod.parse;
      const wrapped = (payload, ctx) => {
        if (ctx.direction !== "backward" && isBackEdge(ctx, payload.value))
          throw new $ZodCyclicError();
        return base(payload, ctx);
      };
      inst._zod.parse = wrapped;
      if (inst._zod.run === base)
        inst._zod.run = wrapped;
    });
  },
  attach(inst) {
    var _a3;
    let isRecursiveInst;
    let rechecked = false;
    let lastCtx;
    let lastBucket;
    (_a3 = inst._zod).deferred ?? (_a3.deferred = []);
    inst._zod.deferred.push(() => {
      const base = inst._zod.parse;
      const wrapped = (payload, ctx) => {
        if (isRecursiveInst === void 0) {
          const walked = isRecursive(inst, /* @__PURE__ */ new Set(), false);
          if (walked === NONE) {
            inst._zod.parse = base;
            if (inst._zod.run === wrapped)
              inst._zod.run = base;
            return base(payload, ctx);
          }
          if (walked === PROVEN || rechecked)
            isRecursiveInst = true;
          else
            rechecked = true;
        }
        const input = payload.value;
        if (!isRef(input))
          return base(payload, ctx);
        let state = ctx[STATE];
        if (!state) {
          state = { buckets: /* @__PURE__ */ new WeakMap(), backEdges: void 0 };
          ctx[STATE] = state;
        }
        let bucket;
        if (lastCtx === ctx) {
          bucket = lastBucket;
        } else {
          bucket = bucketFor(state, inst);
          lastCtx = ctx;
          lastBucket = bucket;
        }
        const hit = bucket.get(input);
        if (hit) {
          payload.value = hit.value;
          if (hit.issues) {
            if (hit.issues.length)
              payload.issues.push(...cloneIssues(hit.issues));
          } else {
            payload.memo = true;
            state.backEdges ?? (state.backEdges = /* @__PURE__ */ new WeakSet());
            state.backEdges.add(hit.value);
          }
          return payload;
        }
        handoff = bucket;
        const depth = open.length;
        const result = base(payload, ctx);
        handoff = void 0;
        const entry = open.length > depth ? open.pop() : void 0;
        if (result instanceof Promise) {
          return result.then((r) => {
            if (entry)
              entry.issues = r.issues.length ? cloneIssues(r.issues) : NO_ISSUES;
            return r;
          });
        }
        if (entry)
          entry.issues = result.issues.length ? cloneIssues(result.issues) : NO_ISSUES;
        return result;
      };
      inst._zod.parse = wrapped;
      if (inst._zod.run === base)
        inst._zod.run = wrapped;
    });
  }
};
function memoizer() {
  return memo;
}
function isBackEdge(ctx, value) {
  const backEdges = ctx[STATE]?.backEdges;
  return backEdges !== void 0 && isRef(value) && backEdges.has(value);
}

//
var error = () => {
  const Sizable = {
    string: { unit: "characters", verb: "to have" },
    file: { unit: "bytes", verb: "to have" },
    array: { unit: "items", verb: "to have" },
    set: { unit: "items", verb: "to have" },
    map: { unit: "entries", verb: "to have" }
  };
  function getSizing(origin) {
    return Sizable[origin] ?? null;
  }
  const FormatDictionary = {
    regex: "input",
    email: "email address",
    url: "URL",
    emoji: "emoji",
    uuid: "UUID",
    uuidv4: "UUIDv4",
    uuidv6: "UUIDv6",
    nanoid: "nanoid",
    guid: "GUID",
    cuid: "cuid",
    cuid2: "cuid2",
    ulid: "ULID",
    xid: "XID",
    ksuid: "KSUID",
    datetime: "ISO datetime",
    date: "ISO date",
    time: "ISO time",
    duration: "ISO duration",
    ipv4: "IPv4 address",
    ipv6: "IPv6 address",
    mac: "MAC address",
    cidrv4: "IPv4 range",
    cidrv6: "IPv6 range",
    base64: "base64-encoded string",
    base64url: "base64url-encoded string",
    json_string: "JSON string",
    e164: "E.164 number",
    currency_code: "currency code",
    credit_card: "credit card number",
    iban: "IBAN",
    jwt: "JWT",
    template_literal: "input"
  };
  const TypeDictionary = {
    // Compatibility: "nan" -> "NaN" for display
    nan: "NaN"
    // All other type names omitted - they fall back to raw values via ?? operator
  };
  function getTypeName(type, input) {
    if (type === "number" && typeof input === "number" && !Number.isFinite(input)) {
      return String(input);
    }
    return TypeDictionary[type] ?? type;
  }
  return (issue2) => {
    switch (issue2.code) {
      case "invalid_type": {
        const expected = getTypeName(issue2.expected);
        const receivedType = parsedType(issue2.input);
        const received = getTypeName(receivedType, issue2.input);
        return `Invalid input: expected ${expected}, received ${received}`;
      }
      case "invalid_value":
        if (issue2.values.length === 1)
          return `Invalid input: expected ${stringifyPrimitive(issue2.values[0])}`;
        return `Invalid option: expected one of ${joinValues(issue2.values, "|")}`;
      case "too_big": {
        const adj = issue2.exact ? "exactly " : issue2.inclusive ? "<=" : "<";
        const sizing = getSizing(issue2.origin);
        if (sizing)
          return `Too big: expected ${issue2.origin ?? "value"} to have ${adj}${issue2.maximum.toString()} ${sizing.unit ?? "elements"}`;
        return `Too big: expected ${issue2.origin ?? "value"} to be ${adj}${issue2.maximum.toString()}`;
      }
      case "too_small": {
        const adj = issue2.exact ? "exactly " : issue2.inclusive ? ">=" : ">";
        const sizing = getSizing(issue2.origin);
        if (sizing) {
          return `Too small: expected ${issue2.origin} to have ${adj}${issue2.minimum.toString()} ${sizing.unit}`;
        }
        return `Too small: expected ${issue2.origin} to be ${adj}${issue2.minimum.toString()}`;
      }
      case "invalid_format": {
        const _issue = issue2;
        if (_issue.format === "starts_with") {
          return `Invalid string: must start with "${_issue.prefix}"`;
        }
        if (_issue.format === "ends_with")
          return `Invalid string: must end with "${_issue.suffix}"`;
        if (_issue.format === "includes")
          return `Invalid string: must include "${_issue.includes}"`;
        if (_issue.format === "regex")
          return `Invalid string: must match pattern ${_issue.pattern}`;
        return `Invalid ${FormatDictionary[_issue.format] ?? issue2.format}`;
      }
      case "not_multiple_of":
        return `Invalid number: must be a multiple of ${issue2.divisor}`;
      case "unrecognized_keys":
        return `Unrecognized key${issue2.keys.length > 1 ? "s" : ""}: ${joinValues(issue2.keys, ", ")}`;
      case "invalid_key":
        return `Invalid key in ${issue2.origin}`;
      case "invalid_union":
        if (issue2.options && Array.isArray(issue2.options) && issue2.options.length > 0) {
          const opts = issue2.options.map((o) => `'${o}'`).join(" | ");
          return `Invalid discriminator value. Expected ${opts}`;
        }
        if (issue2.inclusive === false) {
          return "Invalid input: more than one option matched";
        }
        return "Invalid input";
      case "invalid_element":
        return `Invalid value in ${issue2.origin}`;
      default:
        return `Invalid input`;
    }
  };
};
function en_default() {
  return {
    localeError: error()
  };
}

//
var _a2;
var $ZodRegistry = class {
  constructor() {
    this._map = /* @__PURE__ */ new WeakMap();
    this._idmap = /* @__PURE__ */ new Map();
  }
  add(schema, ..._meta) {
    const meta2 = _meta[0];
    this._map.set(schema, meta2);
    if (meta2 && typeof meta2 === "object" && "id" in meta2) {
      this._idmap.set(meta2.id, schema);
    }
    return this;
  }
  clear() {
    this._map = /* @__PURE__ */ new WeakMap();
    this._idmap = /* @__PURE__ */ new Map();
    return this;
  }
  remove(schema) {
    const meta2 = this._map.get(schema);
    if (meta2 && typeof meta2 === "object" && "id" in meta2) {
      this._idmap.delete(meta2.id);
    }
    this._map.delete(schema);
    return this;
  }
  get(schema) {
    const p = schema._zod.parent;
    if (p) {
      const pm = { ...this.get(p) ?? {} };
      delete pm.id;
      const f = { ...pm, ...this._map.get(schema) };
      return Object.keys(f).length ? f : void 0;
    }
    return this._map.get(schema);
  }
  has(schema) {
    return this._map.has(schema);
  }
};
function registry() {
  return new $ZodRegistry();
}
(_a2 = globalThis).__zod_globalRegistry ?? (_a2.__zod_globalRegistry = registry());
var globalRegistry = globalThis.__zod_globalRegistry;

//
function snapshotChecks(def) {
  if (def.checks)
    def.checks = [...def.checks];
  return def;
}
// @__NO_SIDE_EFFECTS__
function _string(Class2, params) {
  return new Class2(snapshotChecks({ type: "string", ...normalizeParams(params) }));
}
// @__NO_SIDE_EFFECTS__
function _email(Class2, params) {
  return new Class2({
    type: "string",
    format: "email",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _guid(Class2, params) {
  return new Class2({
    type: "string",
    format: "guid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _uuid(Class2, params) {
  return new Class2({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _uuidv4(Class2, params) {
  return new Class2({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    version: "v4",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _uuidv6(Class2, params) {
  return new Class2({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    version: "v6",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _uuidv7(Class2, params) {
  return new Class2({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    version: "v7",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _url(Class2, params) {
  return new Class2({
    type: "string",
    format: "url",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _emoji2(Class2, params) {
  return new Class2({
    type: "string",
    format: "emoji",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _nanoid(Class2, params) {
  return new Class2({
    type: "string",
    format: "nanoid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _cuid(Class2, params) {
  return new Class2({
    type: "string",
    format: "cuid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _cuid2(Class2, params) {
  return new Class2({
    type: "string",
    format: "cuid2",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _ulid(Class2, params) {
  return new Class2({
    type: "string",
    format: "ulid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _xid(Class2, params) {
  return new Class2({
    type: "string",
    format: "xid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _ksuid(Class2, params) {
  return new Class2({
    type: "string",
    format: "ksuid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _ipv4(Class2, params) {
  return new Class2({
    type: "string",
    format: "ipv4",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _ipv6(Class2, params) {
  return new Class2({
    type: "string",
    format: "ipv6",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _cidrv4(Class2, params) {
  return new Class2({
    type: "string",
    format: "cidrv4",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _cidrv6(Class2, params) {
  return new Class2({
    type: "string",
    format: "cidrv6",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _base64(Class2, params) {
  return new Class2({
    type: "string",
    format: "base64",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _base64url(Class2, params) {
  return new Class2({
    type: "string",
    format: "base64url",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _e164(Class2, params) {
  return new Class2({
    type: "string",
    format: "e164",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _jwt(Class2, params) {
  return new Class2({
    type: "string",
    format: "jwt",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _isoDateTime(Class2, params) {
  return new Class2({
    type: "string",
    format: "datetime",
    check: "string_format",
    offset: false,
    local: false,
    precision: null,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _isoDate(Class2, params) {
  return new Class2({
    type: "string",
    format: "date",
    check: "string_format",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _isoTime(Class2, params) {
  return new Class2({
    type: "string",
    format: "time",
    check: "string_format",
    precision: null,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _isoDuration(Class2, params) {
  return new Class2({
    type: "string",
    format: "duration",
    check: "string_format",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _number(Class2, params) {
  return new Class2(snapshotChecks({ type: "number", checks: [], ...normalizeParams(params) }));
}
// @__NO_SIDE_EFFECTS__
function _int(Class2, params) {
  return new Class2({
    type: "number",
    check: "number_format",
    abort: false,
    format: "safeint",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _boolean(Class2, params) {
  return new Class2({
    type: "boolean",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _unknown(Class2) {
  return new Class2({
    type: "unknown"
  });
}
// @__NO_SIDE_EFFECTS__
function _never(Class2, params) {
  return new Class2({
    type: "never",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _lt(value, params) {
  return new $ZodCheckLessThan({
    check: "less_than",
    ...normalizeParams(params),
    value,
    inclusive: false
  });
}
// @__NO_SIDE_EFFECTS__
function _lte(value, params) {
  return new $ZodCheckLessThan({
    check: "less_than",
    ...normalizeParams(params),
    value,
    inclusive: true
  });
}
// @__NO_SIDE_EFFECTS__
function _gt(value, params) {
  return new $ZodCheckGreaterThan({
    check: "greater_than",
    ...normalizeParams(params),
    value,
    inclusive: false
  });
}
// @__NO_SIDE_EFFECTS__
function _gte(value, params) {
  return new $ZodCheckGreaterThan({
    check: "greater_than",
    ...normalizeParams(params),
    value,
    inclusive: true
  });
}
// @__NO_SIDE_EFFECTS__
function _multipleOf(value, params) {
  return new $ZodCheckMultipleOf({
    check: "multiple_of",
    ...normalizeParams(params),
    value
  });
}
// @__NO_SIDE_EFFECTS__
function _maxLength(maximum, params) {
  const ch = new $ZodCheckMaxLength({
    check: "max_length",
    ...normalizeParams(params),
    maximum
  });
  return ch;
}
// @__NO_SIDE_EFFECTS__
function _minLength(minimum, params) {
  return new $ZodCheckMinLength({
    check: "min_length",
    ...normalizeParams(params),
    minimum
  });
}
// @__NO_SIDE_EFFECTS__
function _length(length, params) {
  return new $ZodCheckLengthEquals({
    check: "length_equals",
    ...normalizeParams(params),
    length
  });
}
// @__NO_SIDE_EFFECTS__
function _regex(pattern, params) {
  return new $ZodCheckRegex({
    check: "string_format",
    format: "regex",
    ...normalizeParams(params),
    pattern
  });
}
// @__NO_SIDE_EFFECTS__
function _lowercase(params) {
  return new $ZodCheckLowerCase({
    check: "string_format",
    format: "lowercase",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _uppercase(params) {
  return new $ZodCheckUpperCase({
    check: "string_format",
    format: "uppercase",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _includes(includes, params) {
  return new $ZodCheckIncludes({
    check: "string_format",
    format: "includes",
    ...normalizeParams(params),
    includes
  });
}
// @__NO_SIDE_EFFECTS__
function _startsWith(prefix, params) {
  return new $ZodCheckStartsWith({
    check: "string_format",
    format: "starts_with",
    ...normalizeParams(params),
    prefix
  });
}
// @__NO_SIDE_EFFECTS__
function _endsWith(suffix, params) {
  return new $ZodCheckEndsWith({
    check: "string_format",
    format: "ends_with",
    ...normalizeParams(params),
    suffix
  });
}
// @__NO_SIDE_EFFECTS__
function _overwrite(tx) {
  return new $ZodCheckOverwrite({
    check: "overwrite",
    tx
  });
}
// @__NO_SIDE_EFFECTS__
function _normalize(form) {
  return /* @__PURE__ */ _overwrite((input) => input.normalize(form));
}
// @__NO_SIDE_EFFECTS__
function _trim() {
  return /* @__PURE__ */ _overwrite((input) => input.trim());
}
// @__NO_SIDE_EFFECTS__
function _toLowerCase() {
  return /* @__PURE__ */ _overwrite((input) => input.toLowerCase());
}
// @__NO_SIDE_EFFECTS__
function _toUpperCase() {
  return /* @__PURE__ */ _overwrite((input) => input.toUpperCase());
}
// @__NO_SIDE_EFFECTS__
function _slugify() {
  return /* @__PURE__ */ _overwrite((input) => slugify(input));
}
// @__NO_SIDE_EFFECTS__
function _array(Class2, element, params) {
  return new Class2({
    type: "array",
    element,
    // get element() {
    //   return element;
    // },
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _refine(Class2, fn, _params) {
  const schema = new Class2({
    type: "custom",
    check: "custom",
    fn,
    ...normalizeParams(_params)
  });
  return schema;
}
// @__NO_SIDE_EFFECTS__
function _superRefine(fn, params) {
  const ch = /* @__PURE__ */ _check((payload) => {
    payload.addIssue = (issue2) => {
      if (typeof issue2 === "string") {
        payload.issues.push(issue(issue2, payload.value, ch._zod.def));
      } else {
        const _issue = issue2;
        if (_issue.fatal)
          _issue.continue = false;
        _issue.code ?? (_issue.code = "custom");
        if (!("input" in _issue))
          _issue.input = payload.value;
        _issue.inst ?? (_issue.inst = ch);
        _issue.continue ?? (_issue.continue = !ch._zod.def.abort);
        payload.issues.push(issue(_issue));
      }
    };
    return fn(payload.value, payload);
  }, params);
  return ch;
}
// @__NO_SIDE_EFFECTS__
function _check(fn, params) {
  const ch = new $ZodCheck({
    check: "custom",
    ...normalizeParams(params)
  });
  ch._zod.check = fn;
  return ch;
}

//
function assignProps(target, ...sources) {
  for (const source of sources) {
    for (const key of Reflect.ownKeys(source)) {
      if (Object.prototype.propertyIsEnumerable.call(source, key)) {
        assignProp(target, key, source[key]);
      }
    }
  }
  return target;
}
function initializeContext(params) {
  let target = params?.target ?? "draft-2020-12";
  if (target === "draft-4")
    target = "draft-04";
  if (target === "draft-7")
    target = "draft-07";
  return {
    processors: params.processors ?? {},
    metadataRegistry: params?.metadata ?? globalRegistry,
    target,
    unrepresentable: params?.unrepresentable ?? "throw",
    override: params?.override ?? (() => {
    }),
    io: params?.io ?? "output",
    counter: 0,
    seen: /* @__PURE__ */ new Map(),
    sharedDefsExtractedFor: void 0,
    sharedEmitDoneFor: void 0,
    cycles: params?.cycles ?? "ref",
    reused: params?.reused ?? "inline",
    intersections: [],
    deferred: [],
    external: params?.external ?? void 0
  };
}
function handleUnrepresentable(schema, ctx, json, params, message) {
  const result = typeof ctx.unrepresentable === "function" ? ctx.unrepresentable({ zodSchema: schema, path: params.path, message }) : ctx.unrepresentable;
  if (result === "any")
    return false;
  if (result === void 0 || result === "throw")
    throw new Error(message);
  Object.assign(json, result);
  return true;
}
function processSchema(schema, ctx, _params = { path: [], schemaPath: [] }) {
  var _a3;
  const def = schema._zod.def;
  const seen = ctx.seen.get(schema);
  if (seen) {
    seen.count++;
    const isCycle = _params.schemaPath.includes(schema);
    if (isCycle) {
      seen.cycle = _params.path;
    }
    return seen.schema;
  }
  const result = { schema: {}, count: 1, cycle: void 0, path: _params.path };
  ctx.seen.set(schema, result);
  ctx.sharedDefsExtractedFor = void 0;
  ctx.sharedEmitDoneFor = void 0;
  const overrideSchema = schema._zod.toJSONSchema?.();
  if (overrideSchema) {
    result.schema = overrideSchema;
  } else {
    const params = {
      ..._params,
      schemaPath: [..._params.schemaPath, schema],
      path: _params.path
    };
    if (schema._zod.processJSONSchema) {
      schema._zod.processJSONSchema(ctx, result.schema, params);
    } else {
      const _json = result.schema;
      const processor = ctx.processors[def.type];
      if (!processor) {
        throw new Error(`[toJSONSchema]: Non-representable type encountered: ${def.type}`);
      }
      processor(schema, ctx, _json, params);
    }
    const parent = schema._zod.parent;
    if (parent) {
      if (!result.ref)
        result.ref = parent;
      processSchema(parent, ctx, params);
      ctx.seen.get(parent).isParent = true;
    }
  }
  const meta2 = ctx.metadataRegistry.get(schema);
  if (meta2)
    assignProps(result.schema, meta2);
  if (ctx.io === "input" && isTransforming(schema)) {
    delete result.schema.examples;
    delete result.schema.default;
  }
  if (ctx.io === "input" && "_prefault" in result.schema)
    (_a3 = result.schema).default ?? (_a3.default = result.schema._prefault);
  delete result.schema._prefault;
  const _result = ctx.seen.get(schema);
  return _result.schema;
}
function encodeJSONPointerSegment(segment) {
  return segment.replace(/~/g, "~0").replace(/\//g, "~1");
}
function extractDefs(ctx, schema) {
  const root = ctx.seen.get(schema);
  if (!root)
    throw new Error("Unprocessed schema. This is a bug in Zod.");
  if (ctx.external && ctx.sharedDefsExtractedFor === ctx.external)
    return;
  const idToSchema = /* @__PURE__ */ new Map();
  for (const entry of ctx.seen.entries()) {
    const id = ctx.metadataRegistry.get(entry[0])?.id;
    if (id) {
      const existing = idToSchema.get(id);
      if (existing && existing !== entry[0]) {
        throw new Error(`Duplicate schema id "${id}" detected during JSON Schema conversion. Two different schemas cannot share the same id when converted together.`);
      }
      idToSchema.set(id, entry[0]);
    }
  }
  const makeURI = (entry) => {
    const defsSegment = ctx.target === "draft-2020-12" ? "$defs" : "definitions";
    if (ctx.external) {
      const externalId = ctx.external.registry.get(entry[0])?.id;
      const uriGenerator = ctx.external.uri ?? ((id2) => id2);
      if (externalId) {
        return { ref: uriGenerator(externalId) };
      }
      const id = entry[1].defId ?? entry[1].schema.id ?? `schema${ctx.counter++}`;
      entry[1].defId = id;
      return { defId: id, ref: `${uriGenerator("__shared")}#/${defsSegment}/${encodeJSONPointerSegment(id)}` };
    }
    const uriPrefix = `#`;
    const defUriPrefix = `${uriPrefix}/${defsSegment}/`;
    if (entry[1] === root && !entry[1].schema.id) {
      return { ref: uriPrefix };
    }
    const defId = entry[1].schema.id ?? `__schema${ctx.counter++}`;
    return { defId, ref: defUriPrefix + encodeJSONPointerSegment(defId) };
  };
  const extractToDef = (entry) => {
    if (entry[1].schema.$ref) {
      return;
    }
    const seen = entry[1];
    const { ref, defId } = makeURI(entry);
    seen.def = { ...seen.schema };
    if (defId)
      seen.defId = defId;
    const schema2 = seen.schema;
    for (const key in schema2) {
      delete schema2[key];
    }
    schema2.$ref = ref;
  };
  if (ctx.cycles === "throw") {
    for (const entry of ctx.seen.entries()) {
      const seen = entry[1];
      if (seen.cycle) {
        throw new Error(`Cycle detected: #/${seen.cycle?.join("/")}/<root>

Set the \`cycles\` parameter to \`"ref"\` to resolve cyclical schemas with defs.`);
      }
    }
  }
  for (const entry of ctx.seen.entries()) {
    const seen = entry[1];
    if (schema === entry[0]) {
      extractToDef(entry);
      continue;
    }
    if (ctx.external) {
      const ext = ctx.external.registry.get(entry[0])?.id;
      if (schema !== entry[0] && ext) {
        extractToDef(entry);
        continue;
      }
    }
    const id = ctx.metadataRegistry.get(entry[0])?.id;
    if (id) {
      extractToDef(entry);
      continue;
    }
    if (seen.cycle) {
      extractToDef(entry);
      continue;
    }
    if (seen.count > 1) {
      if (ctx.reused === "ref") {
        extractToDef(entry);
      }
    }
  }
  if (ctx.external)
    ctx.sharedDefsExtractedFor = ctx.external;
}
function compactTypeUnion(schema) {
  const options = schema.anyOf;
  if (!Array.isArray(options) || options.length === 0 || schema.type !== void 0)
    return;
  const types = [];
  for (const option of options) {
    if (!option || typeof option !== "object")
      return;
    compactTypeUnion(option);
    const keys = Object.keys(option);
    if (keys.length !== 1 || keys[0] !== "type")
      return;
    const type = option.type;
    for (const member of Array.isArray(type) ? type : [type]) {
      if (typeof member !== "string")
        return;
      if (!types.includes(member))
        types.push(member);
    }
  }
  delete schema.anyOf;
  schema.type = types.length === 1 ? types[0] : types;
}
var FOLDABLE_KEYS = /* @__PURE__ */ new Set(["type", "properties", "required", "additionalProperties"]);
var UNION_KEYS = ["oneOf", "anyOf"];
function undeclaredConstraint(member) {
  const extra = member.additionalProperties;
  if (extra === void 0 || extra === false || typeof extra !== "object" || extra === null)
    return null;
  return Object.keys(extra).length ? extra : null;
}
function foldObjects(members2) {
  const objects = [];
  for (const member of members2) {
    if (typeof member !== "object" || member.type !== "object")
      return null;
    for (const key in member) {
      if (!FOLDABLE_KEYS.has(key))
        return null;
    }
    objects.push(member);
  }
  const properties = {};
  const required2 = /* @__PURE__ */ new Set();
  for (const object2 of objects) {
    for (const key in object2.properties) {
      if (Object.prototype.hasOwnProperty.call(properties, key))
        continue;
      const parts = [];
      for (const other of objects) {
        const part = other.properties?.[key] ?? undeclaredConstraint(other);
        if (part === null || part === void 0)
          continue;
        if (!parts.some((seen) => JSON.stringify(seen) === JSON.stringify(part)))
          parts.push(part);
      }
      const merged = parts.length === 1 ? parts[0] : foldObjects(parts) ?? { allOf: parts };
      assignProp(properties, key, merged);
    }
    for (const key of object2.required ?? [])
      required2.add(key);
  }
  const folded = { type: "object", properties };
  if (required2.size)
    folded.required = [...required2];
  if (objects.every((object2) => object2.additionalProperties === false)) {
    folded.additionalProperties = false;
  } else {
    const constraints = [];
    for (const object2 of objects) {
      const constraint = undeclaredConstraint(object2);
      if (constraint && !constraints.some((seen) => JSON.stringify(seen) === JSON.stringify(constraint)))
        constraints.push(constraint);
    }
    if (constraints.length === 1)
      folded.additionalProperties = constraints[0];
    else if (constraints.length > 1)
      folded.additionalProperties = { allOf: constraints };
  }
  return folded;
}
function foldIntersection(json) {
  const allOf = json.allOf;
  if (!Array.isArray(allOf) || allOf.length < 2)
    return;
  for (const key of FOLDABLE_KEYS)
    if (key in json)
      return;
  const unions = allOf.filter((m) => UNION_KEYS.some((k) => Array.isArray(m[k])));
  let folded = null;
  if (!unions.length) {
    folded = foldObjects(allOf);
  } else {
    const union2 = unions[0];
    const keyword = UNION_KEYS.find((k) => Array.isArray(union2[k]));
    if (Object.keys(union2).length !== 1)
      return;
    const rest = allOf.filter((m) => m !== union2);
    const branches = union2[keyword].map((branch) => foldObjects([...rest, branch]));
    if (branches.some((b) => !b))
      return;
    folded = { [keyword]: branches };
  }
  if (!folded)
    return;
  delete json.allOf;
  assignProps(json, folded);
}
function finalize(ctx, schema) {
  const root = ctx.seen.get(schema);
  if (!root)
    throw new Error("Unprocessed schema. This is a bug in Zod.");
  const flattenRef = (zodSchema) => {
    const seen = ctx.seen.get(zodSchema);
    if (seen.ref === null)
      return;
    const schema2 = seen.def ?? seen.schema;
    const _cached = { ...schema2 };
    const ref = seen.ref;
    seen.ref = null;
    if (ref) {
      flattenRef(ref);
      const refSeen = ctx.seen.get(ref);
      const refSchema = refSeen.schema;
      if (refSchema.$ref && (ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0")) {
        schema2.allOf = schema2.allOf ?? [];
        schema2.allOf.push(refSchema);
      } else {
        assignProps(schema2, refSchema);
      }
      assignProps(schema2, _cached);
      const isParentRef = zodSchema._zod.parent === ref;
      if (isParentRef) {
        for (const key in schema2) {
          if (key === "$ref" || key === "allOf")
            continue;
          if (!(key in _cached)) {
            delete schema2[key];
          }
        }
      }
      if (refSchema.$ref && refSeen.def) {
        for (const key in schema2) {
          if (key === "$ref" || key === "allOf")
            continue;
          if (key in refSeen.def && JSON.stringify(schema2[key]) === JSON.stringify(refSeen.def[key])) {
            delete schema2[key];
          }
        }
      }
    }
    const parent = zodSchema._zod.parent;
    if (parent && parent !== ref) {
      flattenRef(parent);
      const parentSeen = ctx.seen.get(parent);
      if (parentSeen?.schema.$ref) {
        schema2.$ref = parentSeen.schema.$ref;
        if (parentSeen.def) {
          for (const key in schema2) {
            if (key === "$ref" || key === "allOf")
              continue;
            if (key in parentSeen.def && JSON.stringify(schema2[key]) === JSON.stringify(parentSeen.def[key])) {
              delete schema2[key];
            }
          }
        }
      }
    }
    ctx.override({
      zodSchema,
      jsonSchema: schema2,
      path: seen.path ?? []
    });
  };
  if (!ctx.external || ctx.sharedEmitDoneFor !== ctx.external) {
    for (const entry of [...ctx.seen.entries()].reverse()) {
      flattenRef(entry[0]);
    }
    if (ctx.target !== "openapi-3.0") {
      for (const entry of ctx.seen.entries()) {
        compactTypeUnion(entry[1].def ?? entry[1].schema);
      }
    }
    for (const rewrite of ctx.deferred)
      rewrite();
    if (ctx.intersections.length) {
      const carriers = /* @__PURE__ */ new Map();
      for (const seen of ctx.seen.values()) {
        for (const json of [seen.schema, seen.def]) {
          const allOf = json?.allOf;
          if (!Array.isArray(allOf))
            continue;
          const existing = carriers.get(allOf);
          if (existing)
            existing.push(json);
          else
            carriers.set(allOf, [json]);
        }
      }
      for (const allOf of ctx.intersections) {
        for (const json of carriers.get(allOf) ?? [])
          foldIntersection(json);
      }
    }
  }
  const result = {};
  if (ctx.target === "draft-2020-12") {
    result.$schema = "https://json-schema.org/draft/2020-12/schema";
  } else if (ctx.target === "draft-07") {
    result.$schema = "http://json-schema.org/draft-07/schema#";
  } else if (ctx.target === "draft-04") {
    result.$schema = "http://json-schema.org/draft-04/schema#";
  } else if (ctx.target === "openapi-3.0") {
  } else {
  }
  if (ctx.external?.uri) {
    const id = ctx.external.registry.get(schema)?.id;
    if (!id)
      throw new Error("Schema is missing an `id` property");
    result.$id = ctx.external.uri(id);
  }
  assignProps(result, root.defId ? root.schema : root.def ?? root.schema);
  const rootMetaId = ctx.metadataRegistry.get(schema)?.id;
  if (rootMetaId !== void 0 && result.id === rootMetaId)
    delete result.id;
  const defs = ctx.external?.defs ?? {};
  if (!ctx.external || ctx.sharedEmitDoneFor !== ctx.external) {
    for (const entry of ctx.seen.entries()) {
      const seen = entry[1];
      if (seen.def && seen.defId) {
        if (seen.def.id === seen.defId)
          delete seen.def.id;
        assignProp(defs, seen.defId, seen.def);
      }
    }
  }
  if (ctx.external)
    ctx.sharedEmitDoneFor = ctx.external;
  if (ctx.external) {
  } else {
    if (Object.keys(defs).length > 0) {
      if (ctx.target === "draft-2020-12") {
        result.$defs = defs;
      } else {
        result.definitions = defs;
      }
    }
  }
  try {
    const finalized = JSON.parse(JSON.stringify(result));
    Object.defineProperty(finalized, "~standard", {
      value: {
        ...schema["~standard"],
        jsonSchema: {
          input: createStandardJSONSchemaMethod(schema, "input", ctx.processors),
          output: createStandardJSONSchemaMethod(schema, "output", ctx.processors)
        }
      },
      enumerable: false,
      writable: false
    });
    return finalized;
  } catch (_err) {
    throw new Error("Error converting schema to JSON.");
  }
}
function isTransforming(_schema, _ctx) {
  const ctx = _ctx ?? { seen: /* @__PURE__ */ new Set() };
  if (ctx.seen.has(_schema))
    return false;
  ctx.seen.add(_schema);
  const def = _schema._zod.def;
  if (def.type === "transform")
    return true;
  if (def.type === "array")
    return isTransforming(def.element, ctx);
  if (def.type === "set")
    return isTransforming(def.valueType, ctx);
  if (def.type === "lazy")
    return isTransforming(def.getter(), ctx);
  if (def.type === "promise" || def.type === "optional" || def.type === "nonoptional" || def.type === "nullable" || def.type === "readonly" || def.type === "default" || def.type === "prefault" || def.type === "catch") {
    return isTransforming(def.innerType, ctx);
  }
  if (def.type === "intersection") {
    return isTransforming(def.left, ctx) || isTransforming(def.right, ctx);
  }
  if (def.type === "record" || def.type === "map") {
    return isTransforming(def.keyType, ctx) || isTransforming(def.valueType, ctx);
  }
  if (def.type === "pipe") {
    if (_schema._zod.traits.has("$ZodCodec"))
      return true;
    return isTransforming(def.in, ctx) || isTransforming(def.out, ctx);
  }
  if (def.type === "object") {
    for (const key in def.shape) {
      if (isTransforming(def.shape[key], ctx))
        return true;
    }
    return false;
  }
  if (def.type === "union") {
    for (const option of def.options) {
      if (isTransforming(option, ctx))
        return true;
    }
    return false;
  }
  if (def.type === "tuple") {
    for (const item of def.items) {
      if (isTransforming(item, ctx))
        return true;
    }
    if (def.rest && isTransforming(def.rest, ctx))
      return true;
    return false;
  }
  return false;
}
var createToJSONSchemaMethod = (schema, processors = {}) => (params) => {
  const ctx = initializeContext({ ...params, processors });
  processSchema(schema, ctx);
  extractDefs(ctx, schema);
  return finalize(ctx, schema);
};
var createStandardJSONSchemaMethod = (schema, io, processors = {}) => (params) => {
  const { libraryOptions, target } = params ?? {};
  const ctx = initializeContext({ ...libraryOptions ?? {}, target, io, processors });
  processSchema(schema, ctx);
  extractDefs(ctx, schema);
  return finalize(ctx, schema);
};

//
var narrowMin = (agg, key, value) => {
  if (agg[key] === void 0 || value > agg[key])
    agg[key] = value;
};
var narrowMax = (agg, key, value) => {
  if (agg[key] === void 0 || value < agg[key])
    agg[key] = value;
};
var narrowBoth = (agg, value) => {
  narrowMin(agg, "minimum", value);
  narrowMax(agg, "maximum", value);
};
var addDivisor = (agg, value) => {
  agg.multipleOf ?? (agg.multipleOf = []);
  if (!agg.multipleOf.includes(value))
    agg.multipleOf.push(value);
};
var addPattern = (agg, pattern) => {
  agg.patterns ?? (agg.patterns = /* @__PURE__ */ new Set());
  agg.patterns.add(pattern);
};
var intersectMime = (agg, mime) => {
  agg.mime = agg.mime ? agg.mime.filter((m) => mime.includes(m)) : [...mime];
};
var setFormat = (agg, format) => {
  agg.format = format;
  if (format.includes("int"))
    agg.isInt = true;
};
var minContributor = (agg, def) => narrowMin(agg, "minimum", def.minimum);
var maxContributor = (agg, def) => narrowMax(agg, "maximum", def.maximum);
var formatContributor = (ranges) => (agg, def) => {
  setFormat(agg, def.format);
  const [minimum, maximum] = ranges[def.format];
  narrowMin(agg, "minimum", minimum);
  narrowMax(agg, "maximum", maximum);
};
var contributors = {
  greater_than: (agg, def) => narrowMin(agg, def.inclusive ? "minimum" : "exclusiveMinimum", def.value),
  less_than: (agg, def) => narrowMax(agg, def.inclusive ? "maximum" : "exclusiveMaximum", def.value),
  multiple_of: (agg, def) => addDivisor(agg, def.value),
  number_format: formatContributor(NUMBER_FORMAT_RANGES),
  bigint_format: formatContributor(BIGINT_FORMAT_RANGES),
  min_length: minContributor,
  max_length: maxContributor,
  length_equals: (agg, def) => narrowBoth(agg, def.length),
  min_size: minContributor,
  max_size: maxContributor,
  size_equals: (agg, def) => narrowBoth(agg, def.size),
  string_format: (agg, def) => {
    setFormat(agg, def.format);
    if (def.pattern)
      addPattern(agg, def.pattern);
    if (def.format === "base64" || def.format === "base64url")
      agg.contentEncoding = def.format;
    if (def.local || def.precision === -1)
      agg.laxFormat = true;
  },
  mime_type: (agg, def) => intersectMime(agg, def.mime)
};
function aggregateChecks(schema) {
  const agg = {};
  const def = schema._zod.def;
  const list = schema._zod.traits.has("$ZodCheck") ? [schema, ...def.checks ?? []] : def.checks ?? [];
  for (const ch of list)
    contributors[ch._zod.def.check]?.(agg, ch._zod.def);
  const bag = schema._zod.bag;
  if (bag.minimum !== void 0)
    narrowMin(agg, "minimum", bag.minimum);
  if (bag.exclusiveMinimum !== void 0)
    narrowMin(agg, "exclusiveMinimum", bag.exclusiveMinimum);
  if (bag.maximum !== void 0)
    narrowMax(agg, "maximum", bag.maximum);
  if (bag.exclusiveMaximum !== void 0)
    narrowMax(agg, "exclusiveMaximum", bag.exclusiveMaximum);
  if (bag.multipleOf !== void 0)
    addDivisor(agg, bag.multipleOf);
  if (bag.format !== void 0) {
    agg.format ?? (agg.format = bag.format);
    if (bag.format.includes("int"))
      agg.isInt = true;
  }
  if (bag.mime)
    intersectMime(agg, bag.mime);
  for (const pattern of bag.patterns ?? [])
    addPattern(agg, pattern);
  return agg;
}
var formatMap = {
  guid: "uuid",
  url: "uri",
  datetime: "date-time",
  json_string: "json-string",
  regex: ""
  // do not set
};
var exactPatterns = /* @__PURE__ */ new Map([
  [base64Charset, base64],
  [base64urlCharset, base64url]
]);
var exactPattern = (p) => exactPatterns.get(p) ?? p;
var stringProcessor = (schema, ctx, _json, _params) => {
  const json = _json;
  json.type = "string";
  const { minimum, maximum, format, patterns, contentEncoding, laxFormat } = aggregateChecks(schema);
  if (typeof minimum === "number")
    json.minLength = minimum;
  if (typeof maximum === "number")
    json.maxLength = maximum;
  if (format) {
    json.format = formatMap[format] ?? format;
    if (json.format === "")
      delete json.format;
    if (format === "time" || laxFormat) {
      delete json.format;
    }
  }
  if (contentEncoding)
    json.contentEncoding = contentEncoding;
  if (patterns && patterns.size > 0) {
    const patternList = [...patterns].map(exactPattern);
    if (patternList.length === 1)
      json.pattern = patternList[0].source;
    else if (patternList.length > 1) {
      json.allOf = [
        ...patternList.map((regex) => ({
          ...ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0" ? { type: "string" } : {},
          pattern: regex.source
        }))
      ];
    }
  }
};
var numberProcessor = (schema, ctx, _json, params) => {
  const json = _json;
  const { minimum, maximum, multipleOf, exclusiveMaximum, exclusiveMinimum, isInt } = aggregateChecks(schema);
  json.type = isInt ? "integer" : "number";
  const exMin = typeof exclusiveMinimum === "number" && exclusiveMinimum >= (minimum ?? Number.NEGATIVE_INFINITY);
  const exMax = typeof exclusiveMaximum === "number" && exclusiveMaximum <= (maximum ?? Number.POSITIVE_INFINITY);
  const legacy = ctx.target === "draft-04" || ctx.target === "openapi-3.0";
  if (exMin) {
    if (legacy) {
      json.minimum = exclusiveMinimum;
      json.exclusiveMinimum = true;
    } else {
      json.exclusiveMinimum = exclusiveMinimum;
    }
  } else if (typeof minimum === "number") {
    json.minimum = minimum;
  }
  if (exMax) {
    if (legacy) {
      json.maximum = exclusiveMaximum;
      json.exclusiveMaximum = true;
    } else {
      json.exclusiveMaximum = exclusiveMaximum;
    }
  } else if (typeof maximum === "number") {
    json.maximum = maximum;
  }
  if (multipleOf) {
    const divisors = /* @__PURE__ */ new Set();
    for (const divisor of multipleOf) {
      if (Number.isFinite(divisor) && divisor !== 0)
        divisors.add(Math.abs(divisor));
      else
        handleUnrepresentable(schema, ctx, json, params, `A multipleOf divisor of ${divisor} cannot be represented in JSON Schema`);
    }
    const [first, ...rest] = divisors;
    if (first !== void 0)
      json.multipleOf = first;
    if (rest.length)
      json.allOf = [...json.allOf ?? [], ...rest.map((m) => ({ multipleOf: m }))];
  }
};
var booleanProcessor = (_schema, _ctx, json, _params) => {
  json.type = "boolean";
};
var neverProcessor = (_schema, _ctx, json, _params) => {
  json.not = {};
};
var unknownProcessor = (_schema, _ctx, _json, _params) => {
};
var enumProcessor = (schema, _ctx, json, _params) => {
  const def = schema._zod.def;
  const values = getEnumValues(def.entries);
  if (values.length === 0) {
    json.not = {};
    return;
  }
  if (values.every((v) => typeof v === "number"))
    json.type = "number";
  if (values.every((v) => typeof v === "string"))
    json.type = "string";
  json.enum = values;
};
var literalProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  if (def.values.length === 0) {
    json.not = {};
    return;
  }
  const vals = [];
  for (const val of def.values) {
    if (val === void 0) {
      if (handleUnrepresentable(schema, ctx, json, params, "Literal `undefined` cannot be represented in JSON Schema"))
        return;
    } else if (typeof val === "bigint") {
      if (handleUnrepresentable(schema, ctx, json, params, "BigInt literals cannot be represented in JSON Schema"))
        return;
      vals.push(Number(val));
    } else {
      vals.push(val);
    }
  }
  if (vals.length === 0) {
  } else if (vals.length === 1) {
    const val = vals[0];
    json.type = val === null ? "null" : typeof val;
    if (ctx.target === "draft-04" || ctx.target === "openapi-3.0") {
      json.enum = [val];
    } else {
      json.const = val;
    }
  } else {
    if (vals.every((v) => typeof v === "number"))
      json.type = "number";
    if (vals.every((v) => typeof v === "string"))
      json.type = "string";
    if (vals.every((v) => typeof v === "boolean"))
      json.type = "boolean";
    if (vals.every((v) => v === null))
      json.type = "null";
    json.enum = vals;
  }
};
var customProcessor = (schema, ctx, json, params) => {
  handleUnrepresentable(schema, ctx, json, params, "Custom types cannot be represented in JSON Schema");
};
var transformProcessor = (schema, ctx, json, params) => {
  handleUnrepresentable(schema, ctx, json, params, "Transforms cannot be represented in JSON Schema");
};
var arrayProcessor = (schema, ctx, _json, params) => {
  const json = _json;
  const def = schema._zod.def;
  const { minimum, maximum } = aggregateChecks(schema);
  if (typeof minimum === "number")
    json.minItems = minimum;
  if (typeof maximum === "number")
    json.maxItems = maximum;
  json.type = "array";
  json.items = processSchema(def.element, ctx, {
    ...params,
    path: [...params.path, "items"]
  });
};
function inputOptin(schema) {
  const def = schema._zod.def;
  if (def.type === "pipe" && def.in._zod.traits.has("$ZodTransform")) {
    return inputOptin(def.out);
  }
  if (def.type === "catch") {
    return inputOptin(def.innerType);
  }
  return schema._zod.optin;
}
var objectProcessor = (schema, ctx, _json, params) => {
  const json = _json;
  const def = schema._zod.def;
  const shape = def.shape;
  const symbolKeys = Object.getOwnPropertySymbols(shape);
  if (symbolKeys.length && handleUnrepresentable(schema, ctx, json, params, "Symbol keys cannot be represented in JSON Schema")) {
    return;
  }
  json.type = "object";
  json.properties = {};
  for (const key in shape) {
    assignProp(json.properties, key, processSchema(shape[key], ctx, {
      ...params,
      path: [...params.path, "properties", key]
    }));
  }
  const requiredKeys = [];
  for (const key of Object.keys(shape)) {
    const field = def.shape[key];
    if (ctx.io === "input" ? inputOptin(field) === void 0 : field._zod.optout === void 0) {
      requiredKeys.push(key);
    }
  }
  if (requiredKeys.length > 0) {
    json.required = requiredKeys;
  }
  if (def.catchall?._zod.def.type === "never") {
    json.additionalProperties = false;
  } else if (!def.catchall) {
    if (ctx.io === "output")
      json.additionalProperties = false;
  } else if (def.catchall) {
    json.additionalProperties = processSchema(def.catchall, ctx, {
      ...params,
      path: [...params.path, "additionalProperties"]
    });
  }
};
var unionProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  const isExclusive = def.inclusive === false;
  const options = def.options.map((x, i) => processSchema(x, ctx, {
    ...params,
    path: [...params.path, isExclusive ? "oneOf" : "anyOf", i]
  }));
  if (isExclusive) {
    json.oneOf = options;
  } else {
    json.anyOf = options;
  }
};
var intersectionProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  const a = processSchema(def.left, ctx, {
    ...params,
    path: [...params.path, "allOf", 0]
  });
  const b = processSchema(def.right, ctx, {
    ...params,
    path: [...params.path, "allOf", 1]
  });
  const isSimpleIntersection = (val) => "allOf" in val && Object.keys(val).length === 1;
  const allOf = [
    ...isSimpleIntersection(a) ? a.allOf : [a],
    ...isSimpleIntersection(b) ? b.allOf : [b]
  ];
  json.allOf = allOf;
  ctx.intersections.push(allOf);
};
var nullableProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  const inner = processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  if (ctx.target === "openapi-3.0") {
    seen.ref = def.innerType;
    json.nullable = true;
  } else {
    json.anyOf = [inner, { type: "null" }];
  }
};
var nonoptionalProcessor = (schema, ctx, _json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
};
var UNREPRESENTABLE_DEFAULT = /* @__PURE__ */ Symbol();
function serializeDefaultValue(value, schema, ctx, json, params) {
  let unrepresentable = false;
  const serialized = JSON.stringify(value, (_, val) => {
    if (typeof val !== "bigint")
      return val;
    unrepresentable = true;
    return null;
  });
  if (!unrepresentable)
    return JSON.parse(serialized);
  handleUnrepresentable(schema, ctx, json, params, "BigInt defaults cannot be represented in JSON Schema");
  return UNREPRESENTABLE_DEFAULT;
}
var defaultProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  const value = serializeDefaultValue(def.defaultValue, schema, ctx, json, params);
  if (value !== UNREPRESENTABLE_DEFAULT)
    json.default = value;
};
var prefaultProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  if (ctx.io !== "input")
    return;
  const value = serializeDefaultValue(def.defaultValue, schema, ctx, json, params);
  if (value !== UNREPRESENTABLE_DEFAULT)
    json._prefault = value;
};
var catchProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  let catchValue;
  try {
    catchValue = def.catchValue(void 0);
  } catch {
    handleUnrepresentable(schema, ctx, json, params, "Dynamic catch values are not supported in JSON Schema");
    return;
  }
  json.default = catchValue;
};
var pipeProcessor = (schema, ctx, _json, params) => {
  const def = schema._zod.def;
  const inIsTransform = def.in._zod.traits.has("$ZodTransform");
  const innerType = ctx.io === "input" ? inIsTransform ? def.out : def.in : def.out;
  processSchema(innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = innerType;
};
var readonlyProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  json.readOnly = true;
};
var optionalProcessor = (schema, ctx, _json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
};

//
var _installedErrorProtos = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
function _lazyMethod(proto, key, make) {
  Object.defineProperty(proto, key, {
    configurable: true,
    enumerable: false,
    get() {
      const value = make(this);
      Object.defineProperty(this, key, { value, configurable: true, writable: true });
      return value;
    },
    set(value) {
      Object.defineProperty(this, key, { value, configurable: true, writable: true });
    }
  });
}
var initializer2 = (inst, issues) => {
  $ZodError.init(inst, issues);
  inst.name = "ZodError";
  const proto = Object.getPrototypeOf(inst);
  if (_installedErrorProtos.has(proto))
    return;
  _installedErrorProtos.add(proto);
  _lazyMethod(proto, "format", (self) => (mapper) => formatError(self, mapper));
  _lazyMethod(proto, "flatten", (self) => (mapper) => flattenError(self, mapper));
  _lazyMethod(proto, "addIssue", (self) => (issue2) => {
    self.issues.push(issue2);
    self.message = JSON.stringify(self.issues, jsonStringifyReplacer, 2);
  });
  _lazyMethod(proto, "addIssues", (self) => (issues2) => {
    self.issues.push(...issues2);
    self.message = JSON.stringify(self.issues, jsonStringifyReplacer, 2);
  });
  Object.defineProperty(proto, "isEmpty", {
    configurable: true,
    enumerable: false,
    get() {
      return this.issues.length === 0;
    }
  });
};
var ZodRealError = /* @__PURE__ */ $constructor("ZodError", initializer2, void 0, {
  Parent: Error
});

//
var parse2 = /* @__PURE__ */ _parse(ZodRealError);
var parseAsync = /* @__PURE__ */ _parseAsync(ZodRealError);
var safeParse = /* @__PURE__ */ _safeParse(ZodRealError);
var safeParseAsync = /* @__PURE__ */ _safeParseAsync(ZodRealError);
var encode = /* @__PURE__ */ _encode(ZodRealError);
var decode = /* @__PURE__ */ _decode(ZodRealError);
var encodeAsync = /* @__PURE__ */ _encodeAsync(ZodRealError);
var decodeAsync = /* @__PURE__ */ _decodeAsync(ZodRealError);
var safeEncode = /* @__PURE__ */ _safeEncode(ZodRealError);
var safeDecode = /* @__PURE__ */ _safeDecode(ZodRealError);
var safeEncodeAsync = /* @__PURE__ */ _safeEncodeAsync(ZodRealError);
var safeDecodeAsync = /* @__PURE__ */ _safeDecodeAsync(ZodRealError);

//
function _ensureDefaultLocale() {
  if (!globalConfig.localeError)
    config(en_default());
}
function _ensureDefaultMemoizer() {
  if (!globalConfig.memoizer)
    config({ memoizer: memoizer() });
}
var ZodType = /* @__PURE__ */ $constructor("ZodType", (inst, def) => {
  _ensureDefaultLocale();
  $ZodType.init(inst, def);
  inst.def = def;
  inst.type = def.type;
  return inst;
}, {
  check(...chks) {
    const def = this.def;
    return this.clone(util_exports.mergeDefs(def, {
      checks: [
        ...def.checks ?? [],
        ...chks.map((ch) => typeof ch === "function" ? { _zod: { check: ch, def: { check: "custom" }, onattach: [] } } : ch)
      ]
    }), { parent: true });
  },
  with(...chks) {
    return this.check(...chks);
  },
  clone(def, params) {
    return clone(this, def, params);
  },
  brand() {
    return this;
  },
  register(reg, meta2) {
    reg.add(this, meta2);
    return this;
  },
  refine(check, params) {
    return this.check(refine(check, params));
  },
  superRefine(refinement, params) {
    return this.check(superRefine(refinement, params));
  },
  overwrite(fn) {
    return this.check(_overwrite(fn));
  },
  optional() {
    return optional(this);
  },
  exactOptional() {
    return exactOptional(this);
  },
  nullable() {
    return nullable(this);
  },
  nullish() {
    return optional(nullable(this));
  },
  nonoptional(params) {
    return nonoptional(this, params);
  },
  array() {
    return array(this);
  },
  or(arg) {
    return union([this, arg]);
  },
  and(arg) {
    return intersection(this, arg);
  },
  transform(tx) {
    return pipe(this, transform(tx));
  },
  default(d) {
    return _default(this, d);
  },
  prefault(d) {
    return prefault(this, d);
  },
  catch(params) {
    return _catch(this, params);
  },
  pipe(target) {
    return pipe(this, target);
  },
  readonly() {
    return readonly(this);
  },
  describe(description) {
    const cl = this.clone();
    globalRegistry.add(cl, { description });
    return cl;
  },
  meta(...args) {
    if (args.length === 0)
      return globalRegistry.get(this);
    const cl = this.clone();
    globalRegistry.add(cl, args[0]);
    return cl;
  },
  isOptional() {
    return this.safeParse(void 0).success;
  },
  isNullable() {
    return this.safeParse(null).success;
  },
  apply(fn, ...args) {
    return args.length === 0 ? fn(this) : fn(this, ...args);
  },
  // Overrides core's `~standard` to add `jsonSchema`. Must stay a prototype entry: redefining it per instance demotes instances to dictionary mode.
  get "~standard"() {
    return util_exports.hide(this, "~standard", {
      ...standardProps(this),
      jsonSchema: {
        input: createStandardJSONSchemaMethod(this, "input"),
        output: createStandardJSONSchemaMethod(this, "output")
      }
    });
  },
  set "~standard"(value) {
    util_exports.own(this, "~standard", value);
  },
  parse: function _parse2(data, params) {
    return parse2(this, data, params, { callee: _parse2 });
  },
  parseAsync: async function _parseAsync2(data, params) {
    return await parseAsync(this, data, params, { callee: _parseAsync2 });
  },
  safeParse(data, params) {
    return safeParse(this, data, params);
  },
  async safeParseAsync(data, params) {
    return safeParseAsync(this, data, params);
  },
  // `spa` is an alias: same function object as `safeParseAsync`, as before.
  get spa() {
    return this?.safeParseAsync;
  },
  set spa(value) {
    util_exports.own(this, "spa", value);
  },
  validate(data, params) {
    return validate(this, data, params);
  },
  validateAsync(data, params) {
    return validateAsync(this, data, params);
  },
  encode: function _encode2(data, params) {
    return encode(this, data, params, { callee: _encode2 });
  },
  decode: function _decode2(data, params) {
    return decode(this, data, params, { callee: _decode2 });
  },
  encodeAsync: async function _encodeAsync2(data, params) {
    return await encodeAsync(this, data, params, { callee: _encodeAsync2 });
  },
  decodeAsync: async function _decodeAsync2(data, params) {
    return await decodeAsync(this, data, params, { callee: _decodeAsync2 });
  },
  safeEncode(data, params) {
    return safeEncode(this, data, params);
  },
  safeDecode(data, params) {
    return safeDecode(this, data, params);
  },
  async safeEncodeAsync(data, params) {
    return safeEncodeAsync(this, data, params);
  },
  async safeDecodeAsync(data, params) {
    return safeDecodeAsync(this, data, params);
  },
  toJSONSchema(params) {
    return createToJSONSchemaMethod(this, {})(params);
  },
  // Reads through to the registry on every access, so it must not cache.
  get description() {
    return globalRegistry.get(this)?.description;
  },
  // No setter: `schema._def = x` throws, as it did when `_def` was a non-writable own property.
  get _def() {
    return this._zod.def;
  }
});
var _ZodString = /* @__PURE__ */ $constructor(
  "_ZodString",
  (inst, def) => {
    $ZodString.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => stringProcessor(inst, ctx, json, params);
  },
  /* @__PURE__ */ util_exports.derived({
    format: (inst) => aggregateChecks(inst).format ?? null,
    minLength: (inst) => aggregateChecks(inst).minimum ?? null,
    maxLength: (inst) => aggregateChecks(inst).maximum ?? null
  }, {
    regex(...args) {
      return this.check(_regex(...args));
    },
    includes(...args) {
      return this.check(_includes(...args));
    },
    startsWith(...args) {
      return this.check(_startsWith(...args));
    },
    endsWith(...args) {
      return this.check(_endsWith(...args));
    },
    min(...args) {
      return this.check(_minLength(...args));
    },
    max(...args) {
      return this.check(_maxLength(...args));
    },
    length(...args) {
      return this.check(_length(...args));
    },
    nonempty(...args) {
      return this.check(_minLength(1, ...args));
    },
    lowercase(params) {
      return this.check(_lowercase(params));
    },
    uppercase(params) {
      return this.check(_uppercase(params));
    },
    trim() {
      return this.check(_trim());
    },
    normalize(...args) {
      return this.check(_normalize(...args));
    },
    toLowerCase() {
      return this.check(_toLowerCase());
    },
    toUpperCase() {
      return this.check(_toUpperCase());
    },
    slugify() {
      return this.check(_slugify());
    }
  })
);
var ZodString = /* @__PURE__ */ $constructor("ZodString", (inst, def) => {
  $ZodString.init(inst, def);
  _ZodString.init(inst, def);
}, {
  email(params) {
    return this.check(_email(ZodEmail, params));
  },
  url(params) {
    return this.check(_url(ZodURL, params));
  },
  jwt(params) {
    return this.check(_jwt(ZodJWT, params));
  },
  emoji(params) {
    return this.check(_emoji2(ZodEmoji, params));
  },
  guid(params) {
    return this.check(_guid(ZodGUID, params));
  },
  uuid(params) {
    return this.check(_uuid(ZodUUID, params));
  },
  uuidv4(params) {
    return this.check(_uuidv4(ZodUUID, params));
  },
  uuidv6(params) {
    return this.check(_uuidv6(ZodUUID, params));
  },
  uuidv7(params) {
    return this.check(_uuidv7(ZodUUID, params));
  },
  nanoid(params) {
    return this.check(_nanoid(ZodNanoID, params));
  },
  cuid(params) {
    return this.check(_cuid(ZodCUID, params));
  },
  cuid2(params) {
    return this.check(_cuid2(ZodCUID2, params));
  },
  ulid(params) {
    return this.check(_ulid(ZodULID, params));
  },
  base64(params) {
    return this.check(_base64(ZodBase64, params));
  },
  base64url(params) {
    return this.check(_base64url(ZodBase64URL, params));
  },
  xid(params) {
    return this.check(_xid(ZodXID, params));
  },
  ksuid(params) {
    return this.check(_ksuid(ZodKSUID, params));
  },
  ipv4(params) {
    return this.check(_ipv4(ZodIPv4, params));
  },
  ipv6(params) {
    return this.check(_ipv6(ZodIPv6, params));
  },
  cidrv4(params) {
    return this.check(_cidrv4(ZodCIDRv4, params));
  },
  cidrv6(params) {
    return this.check(_cidrv6(ZodCIDRv6, params));
  },
  e164(params) {
    return this.check(_e164(ZodE164, params));
  },
  datetime(params) {
    return this.check(_isoDateTime(ZodISODateTime, params));
  },
  date(params) {
    return this.check(_isoDate(ZodISODate, params));
  },
  time(params) {
    return this.check(_isoTime(ZodISOTime, params));
  },
  duration(params) {
    return this.check(_isoDuration(ZodISODuration, params));
  }
});
function string2(params) {
  return _string(ZodString, params);
}
var ZodStringFormat = /* @__PURE__ */ $constructor("ZodStringFormat", (inst, def) => {
  $ZodStringFormat.init(inst, def);
  _ZodString.init(inst, def);
});
var ZodISODateTime = /* @__PURE__ */ $constructor("ZodISODateTime", (inst, def) => {
  $ZodISODateTime.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodISODate = /* @__PURE__ */ $constructor("ZodISODate", (inst, def) => {
  $ZodISODate.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodISOTime = /* @__PURE__ */ $constructor("ZodISOTime", (inst, def) => {
  $ZodISOTime.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodISODuration = /* @__PURE__ */ $constructor("ZodISODuration", (inst, def) => {
  $ZodISODuration.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodEmail = /* @__PURE__ */ $constructor("ZodEmail", (inst, def) => {
  $ZodEmail.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodGUID = /* @__PURE__ */ $constructor("ZodGUID", (inst, def) => {
  $ZodGUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodUUID = /* @__PURE__ */ $constructor("ZodUUID", (inst, def) => {
  $ZodUUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodURL = /* @__PURE__ */ $constructor("ZodURL", (inst, def) => {
  $ZodURL.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodEmoji = /* @__PURE__ */ $constructor("ZodEmoji", (inst, def) => {
  $ZodEmoji.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodNanoID = /* @__PURE__ */ $constructor("ZodNanoID", (inst, def) => {
  $ZodNanoID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodCUID = /* @__PURE__ */ $constructor("ZodCUID", (inst, def) => {
  $ZodCUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodCUID2 = /* @__PURE__ */ $constructor("ZodCUID2", (inst, def) => {
  $ZodCUID2.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodULID = /* @__PURE__ */ $constructor("ZodULID", (inst, def) => {
  $ZodULID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodXID = /* @__PURE__ */ $constructor("ZodXID", (inst, def) => {
  $ZodXID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodKSUID = /* @__PURE__ */ $constructor("ZodKSUID", (inst, def) => {
  $ZodKSUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodIPv4 = /* @__PURE__ */ $constructor("ZodIPv4", (inst, def) => {
  $ZodIPv4.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodIPv6 = /* @__PURE__ */ $constructor("ZodIPv6", (inst, def) => {
  $ZodIPv6.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodCIDRv4 = /* @__PURE__ */ $constructor("ZodCIDRv4", (inst, def) => {
  $ZodCIDRv4.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodCIDRv6 = /* @__PURE__ */ $constructor("ZodCIDRv6", (inst, def) => {
  $ZodCIDRv6.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodBase64 = /* @__PURE__ */ $constructor("ZodBase64", (inst, def) => {
  $ZodBase64.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodBase64URL = /* @__PURE__ */ $constructor("ZodBase64URL", (inst, def) => {
  $ZodBase64URL.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodE164 = /* @__PURE__ */ $constructor("ZodE164", (inst, def) => {
  $ZodE164.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodJWT = /* @__PURE__ */ $constructor("ZodJWT", (inst, def) => {
  $ZodJWT.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodNumber = /* @__PURE__ */ $constructor(
  "ZodNumber",
  (inst, def) => {
    $ZodNumber.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => numberProcessor(inst, ctx, json, params);
    inst.isFinite = true;
  },
  /* @__PURE__ */ util_exports.derived({
    minValue: (inst) => {
      const { minimum, exclusiveMinimum } = aggregateChecks(inst);
      return Math.max(minimum ?? Number.NEGATIVE_INFINITY, exclusiveMinimum ?? Number.NEGATIVE_INFINITY);
    },
    maxValue: (inst) => {
      const { maximum, exclusiveMaximum } = aggregateChecks(inst);
      return Math.min(maximum ?? Number.POSITIVE_INFINITY, exclusiveMaximum ?? Number.POSITIVE_INFINITY);
    },
    isInt: (inst) => {
      const { isInt, multipleOf } = aggregateChecks(inst);
      return !!isInt || !!multipleOf?.some(Number.isSafeInteger);
    },
    format: (inst) => aggregateChecks(inst).format ?? null
  }, {
    gt(value, params) {
      return this.check(_gt(value, params));
    },
    gte(value, params) {
      return this.check(_gte(value, params));
    },
    min(value, params) {
      return this.check(_gte(value, params));
    },
    lt(value, params) {
      return this.check(_lt(value, params));
    },
    lte(value, params) {
      return this.check(_lte(value, params));
    },
    max(value, params) {
      return this.check(_lte(value, params));
    },
    int(params) {
      return this.check(int(params));
    },
    safe(params) {
      return this.check(int(params));
    },
    positive(params) {
      return this.check(_gt(0, params));
    },
    nonnegative(params) {
      return this.check(_gte(0, params));
    },
    negative(params) {
      return this.check(_lt(0, params));
    },
    nonpositive(params) {
      return this.check(_lte(0, params));
    },
    multipleOf(value, params) {
      return this.check(_multipleOf(value, params));
    },
    step(value, params) {
      return this.check(_multipleOf(value, params));
    },
    finite() {
      return this;
    }
  })
);
function number2(params) {
  return _number(ZodNumber, params);
}
var ZodNumberFormat = /* @__PURE__ */ $constructor("ZodNumberFormat", (inst, def) => {
  $ZodNumberFormat.init(inst, def);
  ZodNumber.init(inst, def);
});
function int(params) {
  return _int(ZodNumberFormat, params);
}
var ZodBoolean = /* @__PURE__ */ $constructor("ZodBoolean", (inst, def) => {
  $ZodBoolean.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => booleanProcessor(inst, ctx, json, params);
});
function boolean2(params) {
  return _boolean(ZodBoolean, params);
}
var ZodUnknown = /* @__PURE__ */ $constructor("ZodUnknown", (inst, def) => {
  $ZodUnknown.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => unknownProcessor(inst, ctx, json, params);
});
function unknown() {
  return _unknown(ZodUnknown);
}
var ZodNever = /* @__PURE__ */ $constructor("ZodNever", (inst, def) => {
  $ZodNever.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => neverProcessor(inst, ctx, json, params);
});
function never(params) {
  return _never(ZodNever, params);
}
var ZodArray = /* @__PURE__ */ $constructor("ZodArray", (inst, def) => {
  _ensureDefaultMemoizer();
  $ZodArray.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => arrayProcessor(inst, ctx, json, params);
  inst.element = def.element;
}, {
  min(n, params) {
    return this.check(_minLength(n, params));
  },
  nonempty(params) {
    return this.check(_minLength(1, params));
  },
  max(n, params) {
    return this.check(_maxLength(n, params));
  },
  length(n, params) {
    return this.check(_length(n, params));
  },
  unwrap() {
    return this.element;
  }
});
function array(element, params) {
  return _array(ZodArray, element, params);
}
var ZodObject = /* @__PURE__ */ $constructor("ZodObject", (inst, def) => {
  _ensureDefaultMemoizer();
  $ZodObjectJIT.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => objectProcessor(inst, ctx, json, params);
  util_exports.installLazyProp(inst, "shape", (self) => self._zod.def.shape, false);
}, {
  keyof() {
    return _enum(Object.keys(this._zod.def.shape));
  },
  catchall(catchall) {
    return this.clone(util_exports.mergeDefs(this._zod.def, { catchall }));
  },
  passthrough() {
    return this.clone(util_exports.mergeDefs(this._zod.def, { catchall: unknown() }));
  },
  loose() {
    return this.clone(util_exports.mergeDefs(this._zod.def, { catchall: unknown() }));
  },
  strict() {
    return this.clone(util_exports.mergeDefs(this._zod.def, { catchall: never() }));
  },
  strip() {
    return this.clone(util_exports.mergeDefs(this._zod.def, { catchall: void 0 }));
  },
  extend(incoming) {
    return util_exports.extend(this, incoming);
  },
  safeExtend(incoming) {
    return util_exports.safeExtend(this, incoming);
  },
  merge(other) {
    return util_exports.merge(this, other);
  },
  pick(mask) {
    return util_exports.pick(this, mask);
  },
  omit(mask) {
    return util_exports.omit(this, mask);
  },
  partial(...args) {
    return util_exports.partial(ZodOptional, this, args[0]);
  },
  exactPartial(...args) {
    return util_exports.partial(ZodExactOptional, this, args[0], "exactPartial");
  },
  required(...args) {
    return util_exports.required(ZodNonOptional, this, args[0]);
  }
});
function object(shape, params) {
  const def = {
    type: "object",
    shape: shape ?? {},
    ...util_exports.normalizeParams(params)
  };
  return new ZodObject(def);
}
function looseObject(shape, params) {
  return new ZodObject({
    type: "object",
    shape,
    catchall: unknown(),
    ...util_exports.normalizeParams(params)
  });
}
var ZodUnion = /* @__PURE__ */ $constructor("ZodUnion", (inst, def) => {
  $ZodUnion.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => unionProcessor(inst, ctx, json, params);
  inst.options = def.options;
});
function union(options, params) {
  return new ZodUnion({
    type: "union",
    options,
    ...util_exports.normalizeParams(params)
  });
}
var ZodDiscriminatedUnion = /* @__PURE__ */ $constructor("ZodDiscriminatedUnion", (inst, def) => {
  ZodUnion.init(inst, def);
  $ZodDiscriminatedUnion.init(inst, def);
});
function discriminatedUnion(discriminator, options, params) {
  return new ZodDiscriminatedUnion({
    type: "union",
    options,
    discriminator,
    ...util_exports.normalizeParams(params)
  });
}
var ZodIntersection = /* @__PURE__ */ $constructor("ZodIntersection", (inst, def) => {
  $ZodIntersection.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => intersectionProcessor(inst, ctx, json, params);
});
function intersection(left, right) {
  return new ZodIntersection({
    type: "intersection",
    left,
    right
  });
}
var ZodEnum = /* @__PURE__ */ $constructor("ZodEnum", (inst, def) => {
  $ZodEnum.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => enumProcessor(inst, ctx, json, params);
  inst.enum = def.entries;
  inst.options = [...inst._zod.values];
  const keys = new Set(Object.keys(def.entries));
  inst.extract = (values, params) => {
    const newEntries = {};
    for (const value of values) {
      if (keys.has(value)) {
        newEntries[value] = def.entries[value];
      } else
        throw new Error(`Key ${value} not found in enum`);
    }
    return new ZodEnum({
      ...def,
      checks: [],
      ...util_exports.normalizeParams(params),
      entries: newEntries
    });
  };
  inst.exclude = (values, params) => {
    const newEntries = { ...def.entries };
    for (const value of values) {
      if (keys.has(value)) {
        delete newEntries[value];
      } else
        throw new Error(`Key ${value} not found in enum`);
    }
    return new ZodEnum({
      ...def,
      checks: [],
      ...util_exports.normalizeParams(params),
      entries: newEntries
    });
  };
});
function _enum(values, params) {
  const entries = Array.isArray(values) ? Object.fromEntries(values.map((v) => [v, v])) : values;
  return new ZodEnum({
    type: "enum",
    entries,
    ...util_exports.normalizeParams(params)
  });
}
var ZodLiteral = /* @__PURE__ */ $constructor("ZodLiteral", (inst, def) => {
  $ZodLiteral.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => literalProcessor(inst, ctx, json, params);
  inst.values = new Set(def.values);
  Object.defineProperty(inst, "value", {
    get() {
      if (def.values.length > 1) {
        throw new Error("This schema contains multiple valid literal values. Use `.values` instead.");
      }
      return def.values[0];
    }
  });
});
function literal(value, params) {
  return new ZodLiteral({
    type: "literal",
    values: Array.isArray(value) ? value : [value],
    ...util_exports.normalizeParams(params)
  });
}
var ZodTransform = /* @__PURE__ */ $constructor("ZodTransform", (inst, def) => {
  _ensureDefaultMemoizer();
  $ZodTransform.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => transformProcessor(inst, ctx, json, params);
  inst._zod.parse = (payload, _ctx) => {
    if (_ctx.direction === "backward") {
      throw new $ZodEncodeError(inst.constructor.name);
    }
    payload.addIssue = (issue2) => {
      if (typeof issue2 === "string") {
        payload.issues.push(util_exports.issue(issue2, payload.value, def));
      } else {
        const _issue = issue2;
        if (_issue.fatal)
          _issue.continue = false;
        _issue.code ?? (_issue.code = "custom");
        if (!("input" in _issue))
          _issue.input = payload.value;
        _issue.inst ?? (_issue.inst = inst);
        payload.issues.push(util_exports.issue(_issue));
      }
    };
    const output = def.transform(payload.value, payload);
    if (output instanceof Promise) {
      return output.then((output2) => {
        payload.value = output2;
        return payload;
      });
    }
    payload.value = output;
    return payload;
  };
});
function transform(fn) {
  return new ZodTransform({
    type: "transform",
    transform: fn
  });
}
var ZodOptional = /* @__PURE__ */ $constructor("ZodOptional", (inst, def) => {
  $ZodOptional.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => optionalProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function optional(innerType) {
  return new ZodOptional({
    type: "optional",
    innerType
  });
}
var ZodExactOptional = /* @__PURE__ */ $constructor("ZodExactOptional", (inst, def) => {
  $ZodExactOptional.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => optionalProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function exactOptional(innerType) {
  return new ZodExactOptional({
    type: "optional",
    innerType
  });
}
var ZodNullable = /* @__PURE__ */ $constructor("ZodNullable", (inst, def) => {
  $ZodNullable.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => nullableProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function nullable(innerType) {
  return new ZodNullable({
    type: "nullable",
    innerType
  });
}
var ZodDefault = /* @__PURE__ */ $constructor("ZodDefault", (inst, def) => {
  $ZodDefault.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => defaultProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
  inst.removeDefault = inst.unwrap;
});
function _default(innerType, defaultValue) {
  return new ZodDefault({
    type: "default",
    innerType,
    get defaultValue() {
      return typeof defaultValue === "function" ? defaultValue() : util_exports.shallowClone(defaultValue);
    }
  });
}
var ZodPrefault = /* @__PURE__ */ $constructor("ZodPrefault", (inst, def) => {
  $ZodPrefault.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => prefaultProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function prefault(innerType, defaultValue) {
  return new ZodPrefault({
    type: "prefault",
    innerType,
    get defaultValue() {
      return typeof defaultValue === "function" ? defaultValue() : util_exports.shallowClone(defaultValue);
    }
  });
}
var ZodNonOptional = /* @__PURE__ */ $constructor("ZodNonOptional", (inst, def) => {
  $ZodNonOptional.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => nonoptionalProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function nonoptional(innerType, params) {
  return new ZodNonOptional({
    type: "nonoptional",
    innerType,
    ...util_exports.normalizeParams(params)
  });
}
var ZodCatch = /* @__PURE__ */ $constructor("ZodCatch", (inst, def) => {
  $ZodCatch.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => catchProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
  inst.removeCatch = inst.unwrap;
});
function _catch(innerType, catchValue) {
  return new ZodCatch({
    type: "catch",
    innerType,
    catchValue: typeof catchValue === "function" ? catchValue : util_exports.constantCatch(catchValue)
  });
}
var ZodPipe = /* @__PURE__ */ $constructor("ZodPipe", (inst, def) => {
  $ZodPipe.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => pipeProcessor(inst, ctx, json, params);
  inst.in = def.in;
  inst.out = def.out;
});
function pipe(in_, out) {
  return new ZodPipe({
    type: "pipe",
    in: in_,
    out
    // ...util.normalizeParams(params),
  });
}
var ZodReadonly = /* @__PURE__ */ $constructor("ZodReadonly", (inst, def) => {
  $ZodReadonly.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => readonlyProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function readonly(innerType) {
  return new ZodReadonly({
    type: "readonly",
    innerType
  });
}
var ZodCustom = /* @__PURE__ */ $constructor("ZodCustom", (inst, def) => {
  $ZodCustom.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => customProcessor(inst, ctx, json, params);
});
function refine(fn, _params = {}) {
  return _refine(ZodCustom, fn, _params);
}
function superRefine(fn, params) {
  return _superRefine(fn, params);
}

// trees/p66319/src/shared/schema/lazy-zod-schema.ts
var zodGlobals = globalThis;
function enableZodJitlessForBunAot() {
  const existing = zodGlobals.__zod_globalConfig;
  if (typeof existing === "object" && existing !== null) {
    existing.jitless = true;
  } else {
    zodGlobals.__zod_globalConfig = { jitless: true };
  }
}
if (typeof __ORCA_BUN_AOT__ === "boolean" && __ORCA_BUN_AOT__) {
  enableZodJitlessForBunAot();
}
function isZodGlobalRegistryLike(value) {
  return typeof value === "object" && value !== null && typeof Reflect.get(value, "get") === "function" && typeof Reflect.get(value, "add") === "function";
}
function getZodGlobalRegistry() {
  const candidate = zodGlobals.__zod_globalRegistry;
  return isZodGlobalRegistryLike(candidate) ? candidate : void 0;
}
var lazyResolvers = /* @__PURE__ */ new WeakMap();
// @__NO_SIDE_EFFECTS__
function lazyZodSchema(factory) {
  let materialized;
  let maskedInternals;
  const resolve = () => {
    if (materialized === void 0) {
      materialized = factory();
      const registry2 = getZodGlobalRegistry();
      const meta2 = registry2?.get(materialized);
      if (meta2 !== void 0) {
        registry2?.add(proxy, meta2);
      }
    }
    return materialized;
  };
  const internals = (schema) => {
    if (maskedInternals === void 0) {
      maskedInternals = new Proxy(schema._zod, {
        get(target, prop) {
          if (prop === "processJSONSchema") {
            return void 0;
          }
          return target[prop];
        },
        has(target, prop) {
          return prop === "processJSONSchema" ? false : Reflect.has(target, prop);
        }
      });
    }
    return maskedInternals;
  };
  const proxy = new Proxy(
    {},
    {
      get(_target, prop) {
        const schema = resolve();
        if (prop === "_zod") {
          return internals(schema);
        }
        const value = schema[prop];
        return typeof value === "function" ? value.bind(schema) : value;
      },
      has(_target, prop) {
        return Reflect.has(resolve(), prop);
      },
      ownKeys() {
        return Reflect.ownKeys(resolve());
      },
      getOwnPropertyDescriptor(_target, prop) {
        const descriptor = Reflect.getOwnPropertyDescriptor(resolve(), prop);
        return descriptor ? { ...descriptor, configurable: true } : void 0;
      },
      getPrototypeOf() {
        return Reflect.getPrototypeOf(resolve());
      }
    }
  );
  lazyResolvers.set(proxy, resolve);
  return proxy;
}
function unwrapLazyZodSchema(schema) {
  const resolve = lazyResolvers.get(schema);
  if (!resolve) {
    return schema;
  }
  return resolve();
}

// trees/p66319/src/shared/agent-session/journal/agent-session-journal-item-key.ts
var KEY_DELIMITER = ":";
var VERBATIM_BOUNDED_COMPONENT_TAG = "%FF";
var BOUNDED_COMPONENT_PATTERN = /^[\s\S]{0,40}~orca-oversized~(?:[1-9]\d*)~[0-9a-f]{16}$/;
var PARSED_JOURNAL_ITEM_KEY = /* @__PURE__ */ Symbol("parsedJournalItemKey");
function isBoundedComponentRepresentation(value) {
  return BOUNDED_COMPONENT_PATTERN.test(value);
}
function parseAgentJournalItemKey(key) {
  const parts = [];
  let preserveExactKey = false;
  for (const part of key.split(KEY_DELIMITER)) {
    const decoded = decodePart(part);
    if (!decoded) {
      return null;
    }
    parts.push(decoded.value);
    preserveExactKey ||= decoded.tagged || isBoundedComponentRepresentation(decoded.value);
  }
  const [provider, ...rest] = parts;
  if (provider === "codex" && rest.length === 3) {
    const ordinal = Number(rest[2]);
    return Number.isSafeInteger(ordinal) && ordinal >= 0 ? parsedIdentity(
      { provider, threadId: rest[0], turnId: rest[1], ordinal },
      key,
      preserveExactKey
    ) : null;
  }
  if (provider === "claude" && rest.length === 2) {
    return parsedIdentity(
      { provider, sessionId: rest[0], uuid: rest[1] },
      key,
      preserveExactKey
    );
  }
  if (provider === "orca" && rest.length === 1) {
    return parsedIdentity({ provider, clientMessageId: rest[0] }, key, preserveExactKey);
  }
  if (provider === "legacy" && rest.length === 3) {
    return parsedIdentity(
      {
        provider,
        agent: rest[0],
        sessionId: rest[1],
        recordId: rest[2]
      },
      key,
      preserveExactKey
    );
  }
  return null;
}
function decodePart(part) {
  const tagged = part.startsWith(VERBATIM_BOUNDED_COMPONENT_TAG);
  try {
    const value = decodeURIComponent(
      tagged ? part.slice(VERBATIM_BOUNDED_COMPONENT_TAG.length) : part
    );
    return !tagged || isBoundedComponentRepresentation(value) ? { value, tagged } : null;
  } catch {
    return null;
  }
}
function parsedIdentity(identity, key, preserveExactKey) {
  if (preserveExactKey) {
    Object.defineProperty(identity, PARSED_JOURNAL_ITEM_KEY, { value: key });
  }
  return identity;
}

// trees/p66319/src/shared/agent-session/conversation-context/agent-session-compaction.ts
var AgentJournalMessageCommandSchema = lazyZodSchema(
  () => object({
    name: string2().min(1),
    instructions: string2().min(1).optional(),
    idle: literal(true).optional()
  })
);

// trees/p66319/src/shared/validation/zod-salvage.ts
var MAX_REPORTED_SALVAGE_PATHS = 100;
var dropCollector = null;
var dropPath = [];
function reportDrop(segment) {
  if (!dropCollector) {
    return;
  }
  dropCollector.count += 1;
  if (dropCollector.paths.length < MAX_REPORTED_SALVAGE_PATHS) {
    dropCollector.paths.push([...dropPath, segment].join("."));
  }
}
function parseEntry(schema, raw) {
  try {
    const parsed = schema.safeParse(raw);
    return parsed.success ? { success: true, data: parsed.data } : { success: false };
  } catch {
    return { success: false };
  }
}
function parseEntryAt(segment, schema, raw) {
  dropPath.push(segment);
  try {
    return parseEntry(schema, raw);
  } finally {
    dropPath.pop();
  }
}
function salvaged(name, schema, fallback) {
  return unknown().transform((raw, ctx) => {
    if (raw === void 0) {
      ctx.addIssue({ code: "custom", message: "required", input: raw });
      return NEVER;
    }
    const parsed = parseEntryAt(name, schema, raw);
    if (parsed.success) {
      return parsed.data;
    }
    reportDrop(name);
    return fallback();
  });
}
function salvagedField(name, schema, fallback) {
  return salvaged(name, schema, fallback);
}
function salvagedOptional(name, schema) {
  return salvagedField(name, schema.optional(), () => void 0).optional();
}

// trees/p66319/src/shared/agent-session/conversation-naming/agent-session-conversation-name.ts
var AGENT_SESSION_CONVERSATION_NAME_MAX_LENGTH = 200;
var UNRENDERABLE_RUN = new RegExp("(?:[\\s\\p{Cc}\\p{Zl}\\p{Zp}]|(?![\\u200C\\u200D])\\p{Cf})+", "gu");
var BLANK_ONLY = /^[\s\u200C\u200D]+$/u;
var LONE_SURROGATE = /[\uD800-\uDFFF]/gu;
var TRAILING_DANGLE = /[\s\u200C\u200D]+$/u;
function normalizeAgentSessionConversationName(value) {
  if (typeof value !== "string") {
    return null;
  }
  const collapsed = value.replace(LONE_SURROGATE, "").replace(UNRENDERABLE_RUN, " ").trim();
  if (!collapsed || BLANK_ONLY.test(collapsed)) {
    return null;
  }
  if (collapsed.length <= AGENT_SESSION_CONVERSATION_NAME_MAX_LENGTH) {
    return collapsed;
  }
  const truncated = sliceAtCodeUnitLimit(
    collapsed,
    AGENT_SESSION_CONVERSATION_NAME_MAX_LENGTH
  ).replace(TRAILING_DANGLE, "");
  return truncated || null;
}

// trees/p66319/src/shared/bots/bot-item-owner.ts
var BOT_ITEM_OWNER_ID_MAX_LENGTH = 200;
var botItemOwnerSchema = lazyZodSchema(
  () => object({
    botId: string2().trim().min(1).max(BOT_ITEM_OWNER_ID_MAX_LENGTH),
    name: string2().transform(normalizeAgentSessionConversationName).pipe(string2())
  })
);

// trees/p66319/src/shared/agent-session/journal/agent-session-journal-bot-item-schemas.ts
var AutomationRef = lazyZodSchema(() => object({ id: string2().min(1), name: string2() }));
var BOT_JOURNAL_ITEM_BODIES = [
  lazyZodSchema(
    () => object({
      kind: literal("automation-saved"),
      // Open like `sentAs`: a change a newer host writes still draws as a saved automation.
      change: string2().min(1),
      automation: AutomationRef
    })
  ),
  lazyZodSchema(
    () => object({
      kind: literal("tool-added"),
      botId: string2().min(1),
      tool: object({ name: string2().min(1), detail: string2(), remote: boolean2() }),
      addedAt: number2().finite()
    })
  ),
  lazyZodSchema(
    () => object({
      kind: literal("wait-ended"),
      automation: AutomationRef,
      // Open like `change`: an ending a newer host writes still draws as a wait that ended.
      ending: object({ kind: string2().min(1), at: number2().finite() })
    })
  ),
  lazyZodSchema(
    () => object({
      kind: literal("automation-run-not-started"),
      run: object({ runId: string2().min(1), automation: AutomationRef }),
      error: string2(),
      // Read against its code where it is drawn; a newer host's refusal reads as none.
      refusal: unknown().optional(),
      text: string2(),
      at: number2().finite()
    })
  ),
  lazyZodSchema(
    () => object({
      kind: literal("bot-item-note"),
      noteId: string2().min(1),
      // Open like `change`: a newer host's author or event still draws.
      by: union([
        string2().min(1),
        object({
          kind: literal("chat"),
          chatId: string2().min(1),
          title: string2().nullable(),
          home: literal(true).optional()
        })
      ]),
      entries: array(
        object({
          uid: string2().min(1),
          question: object({ id: string2().min(1), text: string2().min(1) }).optional(),
          number: number2().int(),
          title: string2(),
          status: string2().min(1),
          event: string2().min(1)
        })
      ),
      owner: salvagedOptional("owner", botItemOwnerSchema)
    })
  )
];

// trees/p66319/src/shared/agent-session/journal/agent-session-journal-bounded-payload-schema.ts
var BoundedPayload = lazyZodSchema(
  () => object({
    head: string2(),
    byteLength: number2(),
    digest: string2(),
    truncated: boolean2()
  })
);
var ProviderFrame = lazyZodSchema(
  () => object({
    provider: string2(),
    kind: string2(),
    payload: BoundedPayload
  })
);

// trees/p66319/src/shared/agent-session/conversation-context/agent-session-context-usage.ts
var MAX_CONTEXT_MODEL_ID_CHARS = 256;
var MAX_CONTEXT_CATEGORIES = 64;
var MAX_CONTEXT_CATEGORY_NAME_CHARS = 80;
var MAX_CONTEXT_CATEGORY_ID_CHARS = 32;

// trees/p66319/src/shared/agent-session/conversation-context/agent-session-context-usage-schema.ts
var TokenCount = lazyZodSchema(() => number2().finite().nonnegative());
var WindowTokens = lazyZodSchema(() => number2().finite().positive());
var CapturedAt = lazyZodSchema(() => number2().finite());
var ModelId = lazyZodSchema(() => string2().min(1).max(MAX_CONTEXT_MODEL_ID_CHARS));
var TokenUsage = lazyZodSchema(
  () => object({
    inputTokens: TokenCount,
    cacheCreationInputTokens: TokenCount,
    cacheReadInputTokens: TokenCount,
    outputTokens: TokenCount
  })
);
var Used = lazyZodSchema(
  () => discriminatedUnion("kind", [
    object({
      kind: literal("report"),
      model: ModelId,
      usedTokens: TokenCount,
      windowTokens: WindowTokens,
      percentage: number2().finite(),
      autoCompactAtTokens: TokenCount.optional(),
      categories: array(
        object({
          id: string2().min(1).max(MAX_CONTEXT_CATEGORY_ID_CHARS).optional(),
          name: string2().min(1).max(MAX_CONTEXT_CATEGORY_NAME_CHARS),
          tokens: TokenCount,
          deferred: literal(true).optional()
        })
      ).max(MAX_CONTEXT_CATEGORIES),
      capturedAt: CapturedAt
    }),
    object({ kind: literal("estimate"), usage: TokenUsage, capturedAt: CapturedAt }),
    object({
      kind: literal("percentage"),
      percentage: number2().finite().nonnegative(),
      capturedAt: CapturedAt
    }),
    object({ kind: literal("unknown"), capturedAt: CapturedAt })
  ])
);
var AgentSessionContextUsageSchema = lazyZodSchema(
  () => object({
    window: object({ tokens: WindowTokens, capturedAt: CapturedAt }).optional(),
    used: Used.optional()
  })
);

// trees/p66319/src/shared/agent-session/journal/agent-session-journal-open-union.ts
function knownTags(union2) {
  const key = union2.def.discriminator;
  return new Set(
    union2.options.flatMap((option) => {
      const tag = option instanceof ZodObject ? option.shape[key] : void 0;
      return tag instanceof ZodLiteral ? [...tag.values].map(String) : [];
    })
  );
}
var fallbacks = /* @__PURE__ */ new WeakSet();
function openDiscriminatedUnion(known) {
  const key = known.def.discriminator;
  const tags = knownTags(known);
  const unknown2 = object({ [key]: string2().regex(/\S/) }).refine((value) => !tags.has(value[key] ?? ""), { abort: true });
  fallbacks.add(unknown2);
  return union([known, unknown2]);
}

// trees/p66319/src/shared/agent-session/journal/agent-session-journal-thread-goal-schema.ts
var ThreadGoal = lazyZodSchema(
  () => object({
    objective: string2(),
    status: string2().min(1),
    tokenBudget: number2().finite().nullable(),
    tokensUsed: number2().finite(),
    timeUsedSeconds: number2().finite(),
    createdAt: number2().finite(),
    updatedAt: number2().finite()
  })
);
var AgentJournalThreadGoalStateSchema = lazyZodSchema(
  () => openDiscriminatedUnion(
    discriminatedUnion("state", [
      object({ state: literal("set"), goal: ThreadGoal }),
      object({ state: literal("cleared") })
    ])
  )
);

// trees/p66319/src/shared/agent-session/failures/agent-session-failure-fact-schema.ts
var AgentSessionFailureFactSchema = lazyZodSchema(
  () => object({
    kind: string2().min(1),
    detail: object({ text: string2(), audience: string2().min(1) }).optional(),
    refusal: object({ code: string2().min(1), details: looseObject({}).optional() }).optional(),
    argumentProblem: object({ agent: string2(), option: string2(), problem: string2() }).optional(),
    requestTimeout: looseObject({}).optional(),
    failedMcpServer: string2().optional(),
    agentUpdate: string2().max(64).optional(),
    agentSwitch: object({ toAgent: string2(), cause: string2() }).optional(),
    predictionPermissionDenied: literal(true).optional()
  })
);

// trees/p66319/src/shared/agent-session/journal/agent-session-journal-subagent-schema.ts
var SubagentEntry = lazyZodSchema(
  () => object({
    id: string2(),
    label: string2(),
    state: string2().min(1),
    tokens: number2().optional(),
    startedAt: number2().optional(),
    settledAt: number2().optional(),
    earlierRunsMs: number2().optional(),
    agentType: string2().optional(),
    model: string2().optional(),
    effort: string2().optional(),
    operation: object({ toolName: string2(), input: string2().optional() }).optional(),
    lastMessage: string2().optional()
  })
);

// trees/p66319/src/shared/agent-session/journal/agent-session-status-row-schemas.ts
var AgentSessionChangeOriginSchema = lazyZodSchema(() => {
  const id = string2().min(1).max(256);
  return object({
    at: number2().int().min(0).max(Number.MAX_SAFE_INTEGER),
    via: _enum(["composer", "settings", "cli"]).optional(),
    by: discriminatedUnion("kind", [
      object({ kind: literal("bot"), botId: id, sessionId: id.optional() }),
      object({ kind: literal("session"), sessionId: id }),
      object({ kind: literal("device"), deviceId: id })
    ]).optional()
  });
});
var AgentJournalHarnessSwitchSchema = lazyZodSchema(() => {
  const model = string2().min(1).max(512).optional();
  return object({
    fromAgent: string2().min(1),
    toAgent: string2().min(1),
    fromModel: model,
    toModel: model,
    fromModelLabel: model,
    toModelLabel: model,
    changedBy: AgentSessionChangeOriginSchema.optional()
  });
});
var AgentJournalCompactionTokensSchema = lazyZodSchema(
  () => object({
    tokensBefore: number2().int().positive().optional(),
    tokensAfter: number2().int().positive().optional(),
    idle: literal(true).optional()
  })
);

// trees/p66319/src/shared/agent-session/journal/agent-session-journal-approval-subject-schema.ts
var KnownApprovalSubject = lazyZodSchema(
  () => discriminatedUnion("kind", [
    object({ kind: literal("plan"), text: string2().min(1), filePath: string2().optional() }),
    object({
      kind: literal("url"),
      url: string2().min(1),
      completedAt: number2().finite().optional()
    })
  ])
);
var AGENT_JOURNAL_APPROVAL_SUBJECT_KINDS = knownTags(KnownApprovalSubject);
var AgentJournalApprovalSubjectSchema = openDiscriminatedUnion(KnownApprovalSubject);
var AgentJournalApprovalMatchedAskRuleSchema = lazyZodSchema(
  () => object({
    source: string2(),
    toolName: string2(),
    ruleContent: string2().optional()
  })
);

// trees/p66319/src/shared/agent-session/journal/agent-session-journal-types.ts
var AGENT_JOURNAL_PROMPT_INTENTS = [
  "allow_once",
  "allow_always",
  "reject_once",
  "reject_always"
];

// trees/p66319/src/shared/agent-session/journal/agent-session-journal-resolution-schema.ts
var AgentJournalResolutionSchema = lazyZodSchema(
  () => object({
    state: string2().min(1),
    selectedOptionId: string2().nullable(),
    answers: array(
      object({
        questionId: string2(),
        optionIds: array(string2()),
        other: string2().optional(),
        attachments: array(string2()).optional()
      })
    ).optional(),
    feedback: string2().optional(),
    resolvedBy: string2().nullable(),
    resolvedByDevice: discriminatedUnion("kind", [
      object({ kind: literal("current") }),
      object({ kind: literal("named"), name: string2() })
    ]).optional(),
    resolvedAt: number2().nullable(),
    // Open like `state`: a cause a newer host writes must not turn the row malformed.
    cancelCause: string2().min(1).optional(),
    delivered: boolean2().optional()
  })
);

// trees/p66319/src/shared/agent-session/journal/agent-session-journal-free-text-input-schema.ts
var FreeTextInput = lazyZodSchema(
  () => object({
    allowEmpty: boolean2().optional(),
    multiline: boolean2().optional(),
    initialValue: string2().optional(),
    placeholder: string2().optional(),
    typedValue: literal(true).optional()
  })
);

// trees/p66319/src/shared/agent-session/journal/agent-session-journal-mcp-app-schema.ts
var mcpAppFields = () => ({
  server: string2().min(1),
  tool: string2().min(1),
  resourceUri: string2().min(1),
  prefersBorder: boolean2().optional()
});
var JournalMcpApp = lazyZodSchema(
  () => object({
    ...mcpAppFields(),
    snapshotPath: string2().min(1),
    documentPath: string2().min(1)
  })
);
var BlockMcpApp = lazyZodSchema(
  () => object({ ...mcpAppFields(), itemId: string2().min(1) })
);

// trees/p66319/src/shared/agent-session/journal/agent-session-journal-tool-metadata-schema.ts
var toolMetadataFields = () => ({
  mcpIdentity: object({ server: string2(), tool: string2() }).optional(),
  exitCode: number2().int().optional(),
  durationMs: number2().nonnegative().optional(),
  webSearchResults: array(object({ title: string2(), url: string2() })).optional(),
  outputImagePaths: array(string2()).optional()
});

// trees/p66319/src/shared/agent-session/journal/agent-session-journal-schemas.ts
var ProviderCallId = string2().refine((value) => value.trim().length > 0, "callId must contain a non-whitespace character");
var Block = openDiscriminatedUnion(
  discriminatedUnion("type", [
    object({
      type: literal("text"),
      text: string2(),
      presentation: string2().optional(),
      tone: string2().optional(),
      providerFrame: ProviderFrame.optional()
    }),
    // JSON.stringify drops input: undefined, so persisted canonical calls may omit it.
    object({
      type: literal("tool-call"),
      name: string2(),
      input: unknown().optional(),
      callId: ProviderCallId.optional(),
      ...toolMetadataFields(),
      mcpApp: BlockMcpApp.optional()
    }),
    object({
      type: literal("tool-result"),
      output: string2(),
      isError: boolean2().optional()
    }),
    object({
      type: literal("image-ref"),
      path: string2().optional(),
      url: string2().optional(),
      alt: string2().optional()
    }),
    object({
      type: literal("subagent-group"),
      groupId: string2(),
      agents: array(SubagentEntry)
    }),
    // `outcomeBasis` and `background` stay open for the same reason `state` does.
    SubagentEntry.extend({
      type: literal("subagent"),
      groupId: string2(),
      parentId: string2().optional(),
      run: string2().optional(),
      outcomeBasis: string2().optional(),
      background: boolean2().optional()
    }),
    // Keep kind/state open for newer vocabularies; renderers fall back on unknown values.
    object({
      type: literal("background-task"),
      taskId: string2().min(1),
      kind: string2().min(1),
      label: string2(),
      state: string2().min(1),
      parentToolUseId: string2().optional(),
      summary: string2().optional(),
      error: string2().optional(),
      outputFile: string2().optional(),
      tokens: number2().optional(),
      startedAt: number2().optional(),
      settledAt: number2().optional()
    })
  ])
);
var PromptOption = object({
  id: string2(),
  label: string2(),
  description: string2().optional(),
  preview: string2().optional(),
  intent: _enum(AGENT_JOURNAL_PROMPT_INTENTS).optional(),
  sessionOnly: literal(true).optional()
});
var Question = object({
  id: string2(),
  question: string2(),
  header: string2().optional(),
  multiSelect: boolean2(),
  options: array(PromptOption),
  freeTextQuestionId: string2().optional(),
  freeTextInput: FreeTextInput.optional(),
  skippable: literal(true).optional()
});
var Resolution = unwrapLazyZodSchema(AgentJournalResolutionSchema);
var MessageBody = object({
  kind: literal("message"),
  role: string2().min(1),
  blocks: array(Block),
  // Open like roles: a send mode a newer build writes must not turn the row malformed.
  sentAs: string2().min(1).optional(),
  command: AgentJournalMessageCommandSchema.optional(),
  skills: array(object({ name: string2().min(1), path: string2().min(1) })).optional(),
  // Open like `sentAs`: a state a newer host writes reads as completed, never malformed.
  state: string2().min(1).optional(),
  completedAt: number2().finite().optional()
});
var MessageMetadata = MessageBody.omit({ blocks: true });
var TurnLifecycleFields = {
  turnId: string2(),
  state: string2().min(1),
  // Keep newer verdicts readable; readAgentJournalTurnOutcome maps unplaceable ones to unknown.
  outcome: string2().min(1).optional(),
  userItemId: string2().min(1).optional(),
  startedAt: number2().finite().positive().optional(),
  requestedAt: number2().finite().positive().optional(),
  completedAt: number2().finite().positive().optional(),
  durationMs: number2().finite().nonnegative().optional()
};
var KnownItemBody = discriminatedUnion("kind", [
  MessageBody,
  object({
    kind: literal("agent-start"),
    dispatchId: string2().min(1),
    task: string2(),
    agent: string2().min(1).optional()
  }),
  object({
    kind: literal("agent-handoff"),
    launchId: string2().min(1),
    task: string2()
  }),
  object({
    kind: literal("tool-call"),
    ...toolMetadataFields(),
    name: string2(),
    // See the tool-call block: the key itself is lost when `input` is undefined.
    input: unknown().optional(),
    callId: ProviderCallId.optional(),
    state: string2().min(1),
    // Open like `state`: an ending a newer build writes reads as the `state` beside it.
    endedAs: string2().min(1).optional(),
    output: BoundedPayload.optional(),
    mcpApp: JournalMcpApp.optional()
  }),
  object({
    kind: literal("diff"),
    path: string2(),
    paths: array(string2()).optional(),
    patch: BoundedPayload
  }),
  object({
    kind: literal("approval"),
    title: string2(),
    displayName: string2().optional(),
    toolName: string2().optional(),
    description: string2().optional(),
    decisionReason: string2().optional(),
    blockedPath: string2().optional(),
    matchedAskRule: AgentJournalApprovalMatchedAskRuleSchema.optional(),
    subject: AgentJournalApprovalSubjectSchema.optional(),
    personOnly: literal(true).optional(),
    declineFeedback: literal(true).optional(),
    detail: string2().nullable(),
    options: array(PromptOption),
    resolution: Resolution
  }),
  object({
    kind: literal("question"),
    question: string2(),
    options: array(PromptOption),
    questions: array(Question).optional(),
    freeTextQuestionId: string2().optional(),
    freeTextInput: FreeTextInput.optional(),
    resolution: Resolution
  }),
  object({
    kind: literal("status"),
    text: string2(),
    presentation: string2().optional(),
    contextClear: object({
      operationId: string2().min(1).max(512),
      afterFence: number2().int().nonnegative(),
      clearedAt: number2().int().nonnegative()
    }).optional(),
    tone: string2().optional(),
    turnLifecycle: object(TurnLifecycleFields).optional(),
    providerFrame: ProviderFrame.optional(),
    threadGoal: AgentJournalThreadGoalStateSchema.optional(),
    failure: AgentSessionFailureFactSchema.optional(),
    orcaStop: object({ cause: string2().min(1) }).optional(),
    forkedFrom: object({
      sessionId: string2().min(1),
      sourceForked: literal(true).optional(),
      sourceMissing: literal(true).optional()
    }).optional(),
    harnessSwitch: AgentJournalHarnessSwitchSchema.optional(),
    compaction: AgentJournalCompactionTokensSchema.optional(),
    liveRetryShown: literal(true).optional(),
    ciResultAt: number2().int().nonnegative().optional()
  }),
  object({
    kind: literal("turn"),
    ...TurnLifecycleFields,
    steered: literal(true).optional(),
    contextUsage: AgentSessionContextUsageSchema.optional(),
    providerTurnId: string2().min(1).optional(),
    originTurnItemId: string2().min(1).optional()
  }),
  ...BOT_JOURNAL_ITEM_BODIES
]);
var AGENT_JOURNAL_ITEM_BODY_KINDS = knownTags(KnownItemBody);
var AgentJournalItemBodySchema = openDiscriminatedUnion(KnownItemBody);
var AgentJournalProducerLinkageFields = {
  // Empty IDs count as present and would permanently hide a parent's own row from parent-scoped readers.
  agentId: string2().min(1).optional(),
  parentAgentId: string2().min(1).optional(),
  providerParentRef: string2().min(1).optional(),
  producerKind: string2().min(1).optional(),
  attempt: number2().int().optional()
};
var AgentJournalTurnScopeSchema = object({
  kind: string2().min(1),
  turnItemId: string2().min(1).optional()
});
var AgentJournalRenderItemSchema = object({
  itemId: string2().min(1),
  revision: number2().int(),
  body: AgentJournalItemBodySchema,
  sequence: number2().int(),
  sequenceIndex: number2().int().nonnegative().optional(),
  observedAt: number2(),
  recovered: literal(true).optional(),
  recoveredAt: number2().optional(),
  turnScope: AgentJournalTurnScopeSchema.optional(),
  shortened: literal(true).optional(),
  ...AgentJournalProducerLinkageFields
});
var AgentJournalKnownSchemas = {
  blocks: Block.options[0].options,
  bodies: KnownItemBody.options,
  resolution: Resolution
};

// trees/p66319/src/shared/agent-session/failures/agent-session-usage-limit.ts
var MAX_RESET_WAIT_MS = 31 * 24 * 60 * 60 * 1e3;
var MIN_WEEKLY_WINDOW_MINUTES = 7 * 24 * 60 - 1;
var MIN_MONTHLY_WINDOW_MINUTES = 28 * 24 * 60 - 60;
var SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1e3;

// trees/p66319/src/shared/agent-session/agent-session-attachments.ts
var AGENT_SESSION_ATTACHMENT_MAX_BYTES = 50 * 1024 * 1024;
var AGENT_SESSION_MESSAGE_IMAGE_MAX_TOTAL_BYTES = 64 * 1024 * 1024;
var AGENT_SESSION_ATTACHMENT_CHUNK_BYTES = 384 * 1024;
var AGENT_SESSION_ATTACHMENT_CHUNK_BASE64_CHARS = AGENT_SESSION_ATTACHMENT_CHUNK_BYTES / 3 * 4;
var AGENT_SESSION_PASTED_IMAGE_EXTENSIONS = [
  "png",
  "jpg",
  "gif",
  "webp",
  "heic",
  "heif",
  "avif",
  "tiff",
  "bmp"
];
var AGENT_SESSION_PASTED_IMAGE_SUFFIX_SOURCE = `\\.(?:${AGENT_SESSION_PASTED_IMAGE_EXTENSIONS.join("|")})`;

// trees/p66319/src/shared/file-access/wsl-paths.ts
var SLASH_CHAR_CODE = "/".charCodeAt(0);
var BACKSLASH_CHAR_CODE = "\\".charCodeAt(0);
function isPathSeparatorCharCode(charCode) {
  return charCode === SLASH_CHAR_CODE || charCode === BACKSLASH_CHAR_CODE;
}
function startsWithTwoPathSeparators(path) {
  return isPathSeparatorCharCode(path.charCodeAt(0)) && isPathSeparatorCharCode(path.charCodeAt(1));
}
function parseWslUncPath(path) {
  if (!startsWithTwoPathSeparators(path)) {
    return null;
  }
  const normalized = path.includes("\\") ? path.replace(/\\/g, "/") : path;
  const match = normalized.match(/^\/\/(?:[?.]\/UNC\/)?(wsl\.localhost|wsl\$)\/([^/]+)(\/.*)?$/i);
  if (!match) {
    return null;
  }
  return {
    distro: match[2],
    linuxPath: match[3] ? fromWindowsWslNameChars(match[3]) : "/"
  };
}
var WINDOWS_WSL_NAME_CHAR_STAND_INS = /[\uF05C\uF03A\uF02A\uF03F\uF022\uF03C\uF03E\uF07C]/g;
function fromWindowsWslNameChars(windowsTail) {
  return windowsTail.replace(
    WINDOWS_WSL_NAME_CHAR_STAND_INS,
    (char) => String.fromCharCode(char.charCodeAt(0) - 61440)
  );
}
function toLinuxPath(windowsPath) {
  const info = process.platform === "win32" ? parseWslUncPath(windowsPath) : null;
  if (info) {
    return info.linuxPath;
  }
  return windowsDrivePathToLinux(windowsPath) ?? windowsPath;
}
function windowsDrivePathToLinux(windowsPath) {
  const driveMatch = windowsPath.match(/^([A-Za-z]):[/\\](.*)$/);
  if (!driveMatch) {
    return null;
  }
  const driveLetter = driveMatch[1].toLowerCase();
  const rest = fromWindowsWslNameChars(driveMatch[2].replace(/\\/g, "/"));
  return `/mnt/${driveLetter}/${rest}`;
}
function toWindowsWslPath(linuxPath, distro) {
  return toWindowsWslDrivePath(linuxPath) ?? toWindowsWslUncPath(linuxPath, distro);
}
function toWindowsWslUncPath(linuxPath, distro) {
  return `\\\\wsl.localhost\\${distro}${linuxPath === "/" ? "\\" : toWindowsWslNameChars(linuxPath).replace(/\//g, "\\")}`;
}
function toWindowsWslNameChars(linuxPath) {
  return linuxPath.replace(
    /[\\:*?"<>|]/g,
    (char) => String.fromCharCode(61440 + char.charCodeAt(0))
  );
}
function toWindowsWslDrivePath(linuxPath) {
  const match = linuxPath.match(/^\/mnt\/([a-z])(\/.*)?$/);
  if (!match) {
    return null;
  }
  const tail = toWindowsWslNameChars(match[2] ?? "").replace(/\//g, "\\");
  return `${match[1].toUpperCase()}:${tail || "\\"}`;
}

// trees/p66319/src/shared/file-access/cross-platform-path.ts
var SLASH_CHAR_CODE2 = "/".charCodeAt(0);
function isWindowsAbsolutePathLike(value) {
  const c0 = value.charCodeAt(0);
  const c1 = value.charCodeAt(1);
  if (c0 === 47 || c0 === 92) {
    return c1 === c0;
  }
  const c2 = value.charCodeAt(2);
  return c1 === 58 && (c2 === 47 || c2 === 92) && (c0 >= 65 && c0 <= 90 || c0 >= 97 && c0 <= 122);
}
function msysDrivePathToWindows(path) {
  const match = path.match(/^\/([A-Za-z])(?:\/(.*))?$/);
  if (!match) {
    return path;
  }
  const driveLetter = match[1].toUpperCase();
  const rest = match[2]?.replace(/\//g, "\\") ?? "";
  return rest ? `${driveLetter}:\\${rest}` : `${driveLetter}:\\`;
}

// trees/p66319/src/shared/native-chat/attachments/native-chat-image-label.ts
var PASTED_IMAGE_NAME = new RegExp(
  `^orca-paste-(?:\\d+-[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}${AGENT_SESSION_PASTED_IMAGE_SUFFIX_SOURCE}|\\d{13}\\.png)$`,
  "i"
);

// trees/p66319/src/shared/agent-launch/catalog/tui-agent-display-names.ts
var TUI_AGENT_DISPLAY_NAMES = {
  claude: "Claude",
  "claude-agent-teams": "Claude Agent Teams",
  codebuddy: "CodeBuddy",
  openclaude: "OpenClaude",
  codex: "Codex",
  devin: "Devin",
  ante: "Ante",
  trae: "Trae",
  muse: "Muse",
  dsh: "DeepSeek Harness",
  reasonix: "Reasonix",
  zcode: "ZCode",
  autohand: "Autohand Code",
  opencode: "OpenCode",
  opencode2: "OpenCode 2",
  "mimo-code": "MiMo Code",
  "minimax-code": "MiniMax Code",
  pi: "Pi",
  omp: "OMP",
  "prime-agent": "Prime Agent",
  qoder: "Qoder CLI",
  "qoder-cn": "Qoder CLI China",
  gemini: "Gemini",
  antigravity: "Antigravity",
  aider: "Aider",
  goose: "Goose",
  amp: "Amp",
  kilo: "Kilocode",
  kiro: "Kiro",
  crush: "Charm",
  aug: "Auggie",
  cline: "Cline",
  codebuff: "Codebuff",
  freebuff: "Freebuff",
  "command-code": "Command Code",
  continue: "Continue",
  cursor: "Cursor",
  droid: "Droid",
  kimi: "Kimi",
  "mistral-vibe": "Mistral Vibe",
  "qwen-code": "Qwen Code",
  rovo: "Rovo Dev",
  hermes: "Hermes",
  openclaw: "OpenClaw",
  copilot: "GitHub Copilot",
  grok: "Grok",
  jcode: "Jcode"
};
var ALL_TUI_AGENTS = Object.keys(TUI_AGENT_DISPLAY_NAMES);

// trees/p66319/src/shared/agent-session/lifecycle/rewind/agent-session-rewind.ts
var Key = lazyZodSchema(() => string2().min(1).max(4096));
var AgentSessionRewindRecordSchema = lazyZodSchema(
  () => object({
    operationId: Key,
    callerKey: Key,
    itemId: Key,
    providerItemId: Key.optional(),
    expectedEpoch: Key,
    restoreFiles: boolean2().optional(),
    filesRestored: boolean2().optional(),
    filesRollbackIncomplete: boolean2().optional(),
    contextClearOperationId: Key.optional(),
    contextClearSequence: number2().int().positive().optional(),
    phase: _enum(["prepared", "provider-succeeded", "completed", "refused"]),
    epoch: Key.optional(),
    sequence: number2().int().nonnegative().optional(),
    /** Written by older builds only, as is `retained`: rewind now derives both from the journal. */
    hydrationVerified: boolean2().optional(),
    // A provider that rewinds by forking: the session the chat continues in, copied from `sourceSessionId`
    // through `throughEntryId` (absent: nothing kept). Older records defer the copy to launch.
    providerFork: object({
      sessionId: Key,
      sourceSessionId: Key,
      throughEntryId: Key.optional(),
      materialized: boolean2().optional(),
      resumeCursor: Key.optional(),
      coverage: array(Key).optional(),
      // The chat's session when it was rewound; a later head means the fork no longer applies.
      replacesSessionId: Key
    }).optional(),
    // The chat continues in a fresh agent session handed the kept history; the old one is never resumed.
    portable: literal(true).optional(),
    providerRevert: object({
      threadId: Key,
      beforeTurnId: Key,
      keptTurnId: Key.nullable()
    }).optional(),
    reason: string2().min(1).max(512).optional(),
    retained: array(
      object({
        itemId: Key.refine((key) => parseAgentJournalItemKey(key) !== null),
        body: AgentJournalItemBodySchema,
        observedAt: number2().finite(),
        // Absent on records written before rows stated them: the rebuild then places the row by position.
        turnScope: AgentJournalTurnScopeSchema.optional(),
        // The row's execution provenance, carried into the rebuilt epoch. Absent on records written
        // before rows carried it.
        ownerFence: number2().int().nonnegative().optional(),
        // The run executing a reusable child's row, kept apart from `ownerFence`. Absent on records
        // written before rows carried it.
        executionOwner: number2().int().nonnegative().optional(),
        ...AgentJournalProducerLinkageFields
      })
    ).max(1e4).optional()
  })
);

// trees/p66319/src/shared/agent-session/lifecycle/records/agent-session-launch-args.ts
var MAX_LAUNCH_ARGS_BYTES = 16 * 1024;

// trees/p66319/src/shared/agent-session/lifecycle/provider-handles/agent-session-provider-handle.ts
var MAX_AGENT_SESSION_PROVIDER_HANDLE_LINK_ID_LENGTH = 128;
var LINK_ID_PATTERN = new RegExp(
  `^[A-Za-z0-9_-]{1,${MAX_AGENT_SESSION_PROVIDER_HANDLE_LINK_ID_LENGTH}}$`
);

// trees/p66319/src/shared/text/utf8-byte-limits.ts
var MAX_UTF8_SCRATCH_BYTES = 1024 * 1024;
var utf8Encoder = new TextEncoder();
var utf8Scratch = new Uint8Array(0);

// trees/p66319/src/shared/remote-runtime/ssh/ssh-retained-payload-limits.ts
var SSH_CONNECTION_ERROR_MAX_UTF8_BYTES = 16 * 1024;

// trees/p66319/src/shared/agent-status/presentation/agent-type-label.ts
var WELL_KNOWN_LABELS = {
  ...TUI_AGENT_DISPLAY_NAMES,
  qodercli: "Qoder CLI",
  qoderclicn: "Qoder CLI China",
  dsb: "DeepSeek Build"
};

// trees/p66319/src/shared/agent-launch/choices/agent-choice-layers.ts
function hasAgentModelOptionValues(values) {
  return values != null && Object.entries(values).some(
    ([key, value]) => key !== "permissionMode" && key !== "mode" && (typeof value === "boolean" || typeof value === "string" && value.trim().length > 0)
  );
}
function yieldAgentChoicesToArgs(agent, values, tokens) {
  if (!hasAgentModelOptionValues(values)) {
    return values;
  }
  const catalog = getAgentSessionOptionLaunchCatalog(agent);
  if (!catalog || !tokens.length) {
    return { ...values };
  }
  const owns = (apply) => {
    const settings = apply.cli?.filter((form) => form.kind === "settings");
    if (settings?.length) {
      return settings.some(
        (form) => agentChoiceSettingsOccurrences(agent, form.names, tokens).length > 0
      );
    }
    const kept = apply.removeAgentArgs?.(tokens);
    return kept !== void 0 && (kept.length !== tokens.length || kept.some((token, index) => token !== tokens[index]));
  };
  const model = typeof values.model === "string" ? values.model : void 0;
  const options = catalog.models.find((entry) => entry.id === model)?.options ?? catalog.unknownModelOptions ?? [];
  const rawModel = owns(catalog.modelApply);
  return Object.fromEntries(
    Object.entries(values).filter(([key]) => {
      if (key === "permissionMode" || key === "mode") {
        return true;
      }
      const option = options.find((option2) => option2.id === key) ?? catalog.unknownModelOptions?.find((option2) => option2.id === key);
      return !rawModel && (!option || !owns(option.apply));
    })
  );
}

// trees/p66319/src/shared/agent-launch/permissions/agent-chat-permission-mode-option-id.ts
var AGENT_CHAT_PERMISSION_MODE_OPTION_ID = "permissionMode";

// trees/p66319/src/shared/agent-session/options/selection/structured-agent-session-option-codec.ts
function decodeCatalogOptionValue(kind, value) {
  if (kind.type !== "boolean" || typeof value !== "string") {
    return value;
  }
  return value === "true" ? true : value === "false" ? false : void 0;
}

// trees/p66319/src/shared/agent-session/options/launch/agent-session-option-launch.ts
function removeOverriddenAgentSessionArgs(agent, values, tokens) {
  if (!hasAgentModelOptionValues(values)) {
    return tokens;
  }
  let result = [...tokens];
  const catalog = getAgentSessionOptionLaunchCatalog(agent);
  if (!catalog || !values) {
    return result;
  }
  const modelId = typeof values.model === "string" ? values.model : null;
  if (modelId) {
    result = catalog.modelApply.removeAgentArgs?.(result) ?? result;
  }
  for (const option of launchOptionsFor(catalog, modelId, values).options) {
    const value = values[option.id];
    if (value !== void 0 && option.apply.removeAgentArgs) {
      const settings = option.apply.cli?.find((form) => form.kind === "settings");
      const decoded = decodeCatalogOptionValue(option.kind, value);
      result = settings ? decoded === void 0 ? result : rewriteAgentChoiceSettings(agent, settings.names, result, settings.key, decoded) : option.apply.removeAgentArgs(result);
    }
  }
  return result;
}
function launchOptionsFor(catalog, modelId, values) {
  const model = (modelId ? findCatalogModel(catalog, modelId) : null) ?? null;
  const options = model?.options ?? catalog.unknownModelOptions ?? [];
  return {
    model,
    options: [
      ...options,
      ...(catalog.unknownModelOptions ?? []).filter(
        (option) => !options.some((existing) => existing.id === option.id) && (option.kind.type === "select" && option.kind.choices.length === 0 || values[option.id] !== void 0 && !option.apply.composedIntoModel && !!option.apply.cli?.length && !!option.apply.launchArgs)
      )
    ]
  };
}
function resolveAgentSessionOptionLaunch(agent, values, trailingAgentArgs = [], includeCatalogDefaults = true, permissionTrailingArgs = trailingAgentArgs, modelContext, effortContext) {
  const resolved = resolveModelOptionLaunch(
    agent,
    values,
    trailingAgentArgs,
    includeCatalogDefaults,
    permissionTrailingArgs,
    modelContext,
    effortContext
  );
  const permission = allowedAgentPermission(readLaunchPermissionChoice(values));
  if (!permission || !isTuiAgent(agent) || !agentPermissionHasTerminalChoice(agent, permission)) {
    return resolved;
  }
  const userArgs = permissionTrailingArgs.map((token) => quoteStartupArg(token, "posix")).join(" ");
  const text = agentPermissionArgsForLaunch(agent, permission, userArgs);
  if (text === null) {
    return resolved;
  }
  const parsed = tokenizeStartupCommand(text, "posix");
  const permissionArgs = parsed.ok ? parsed.tokens : [];
  return {
    args: [...resolved.args, ...permissionArgs],
    permissionArgs,
    appliedValues: { ...resolved.appliedValues, [AGENT_CHAT_PERMISSION_MODE_OPTION_ID]: permission }
  };
}
function resolveModelOptionLaunch(agent, values, trailingAgentArgs, includeCatalogDefaults, originalArgs, modelContext, effortContext) {
  if (!hasAgentModelOptionValues(values)) {
    return { args: [], appliedValues: {} };
  }
  const catalog = getAgentSessionOptionLaunchCatalog(agent);
  const requestedModelId = typeof values?.model === "string" ? values.model : null;
  const modelId = requestedModelId ?? modelContext ?? null;
  if (!catalog || !values) {
    return { args: [], appliedValues: {} };
  }
  const { model, options: modelOptions } = launchOptionsFor(catalog, modelId, values);
  const appliedValues = {};
  const args = [];
  const modelValues = yieldAgentChoicesToArgs(
    agent,
    {
      ...launchModelValues(catalog, model, modelOptions, values, includeCatalogDefaults),
      ...requestedModelId ? { model: requestedModelId } : {}
    },
    trailingAgentArgs
  );
  const modelOverridden = requestedModelId !== null && modelValues.model === void 0;
  const composedRequest = modelOptions.some(
    (option) => option.apply.composedIntoModel && modelValues[option.id] !== void 0
  );
  const appliesModel = Boolean(
    modelId && (requestedModelId || composedRequest) && catalog.modelApply.launchArgs && !modelOverridden
  );
  const compositionValues = effortContext !== void 0 && modelValues.effort === void 0 ? { ...modelValues, effort: effortContext } : modelValues;
  if (modelId && appliesModel && catalog.modelApply.launchArgs) {
    const composedModelId = catalog.composeModelValue ? catalog.composeModelValue(modelId, compositionValues) : modelId;
    args.push(...catalog.modelApply.launchArgs(composedModelId));
    appliedValues.model = modelId;
  }
  for (const option of modelOptions) {
    const value = modelValues[option.id];
    if (value === void 0 || agent === "claude" && option.id === "effort" && value === "ultracode") {
      continue;
    }
    if (option.apply.composedIntoModel) {
      if (appliesModel) {
        appliedValues[option.id] = value;
      }
      continue;
    }
    if (!option.apply.launchArgs || modelOverridden) {
      continue;
    }
    const settings = option.apply.cli?.find((form) => form.kind === "settings");
    const effective = settings && agentChoiceSettingsOccurrences(agent, settings.names, originalArgs).at(-1);
    if (effective && !readAgentChoiceSettings(effective.value)) {
      continue;
    }
    const compiled = option.apply.launchArgs(value, originalArgs);
    args.push(...compiled);
    appliedValues[option.id] = value;
  }
  return { args, appliedValues };
}
function launchAcceptsChoice(catalog, model, option, value) {
  return option.kind.type === "select" && (option.kind.choices.some((choice) => choice.value === value) || !model && option.id === "effort" && typeof value === "string" && catalog.unknownModelLaunchOnlyEfforts?.includes(value) === true);
}
function launchModelValues(catalog, model, options, values, includeCatalogDefaults) {
  return Object.fromEntries(
    options.flatMap((option) => {
      const raw = values[option.id];
      const explicitValue = decodeCatalogOptionValue(
        option.kind,
        typeof raw === "string" || typeof raw === "boolean" ? raw : void 0
      );
      if (explicitValue !== void 0) {
        if (!model && option.kind.type === "select" && option.kind.choices.length > 0 && !launchAcceptsChoice(catalog, model, option, explicitValue)) {
          return [];
        }
        return [[option.id, explicitValue]];
      }
      const launchDefault = !option.apply.cli?.some((form) => form.kind === "settings") && !(option.kind.type === "select" && option.kind.choices.length === 0);
      return model && includeCatalogDefaults && launchDefault ? [[option.id, option.kind.defaultValue]] : [];
    })
  );
}
function composeAgentLaunchModel(agent, values) {
  const modelId = typeof values.model === "string" ? values.model.trim() : "";
  const catalog = getAgentSessionOptionLaunchCatalog(agent);
  if (!modelId || !catalog?.composeModelValue) {
    return modelId || void 0;
  }
  const { model, options } = launchOptionsFor(catalog, modelId, values);
  return catalog.composeModelValue(
    modelId,
    launchModelValues(catalog, model, options, values, false)
  );
}

// trees/p66319/src/shared/agent-launch/choices/agent-choice-args.ts
function analyzeAgentChoiceArgs(agent, text, publication) {
  const strict = analyzeChoiceArgs(agent, text, PERMISSION_LAUNCH_GRAMMARS);
  if (!publication) {
    return strict;
  }
  const generated = analyzeChoiceArgs(agent, publication.generatedArgs, [publication.shell]);
  const model = composeAgentLaunchModel(agent, publication.launch.appliedValues);
  const emitted = generated.occurrences.filter((entry) => {
    const value = entry.key === "model" ? model : entry.key === "permissionMode" ? publication.permissionMode : publication.launch.appliedValues[entry.key];
    return value !== void 0 && String(value) === entry.value && typeof value === entry.valueType;
  });
  const current = analyzeChoiceArgs(agent, text, [publication.shell], emitted);
  const generatedByKey = /* @__PURE__ */ new Map();
  const counts = /* @__PURE__ */ new Map();
  const strictBySpan = new Map(
    strict.occurrences.map((entry) => [`${entry.key}:${entry.start}:${entry.end}`, entry])
  );
  for (const entry of emitted) {
    const existing = generatedByKey.get(entry.key) ?? [];
    existing.push(entry);
    generatedByKey.set(entry.key, existing);
  }
  for (const entry of current.occurrences) {
    counts.set(entry.key, (counts.get(entry.key) ?? 0) + 1);
  }
  const occurrences = current.occurrences.map((entry) => {
    const matching = generatedByKey.get(entry.key);
    const previous = strictBySpan.get(`${entry.key}:${entry.start}:${entry.end}`);
    const publicationOwned = entry.owned && counts.get(entry.key) === 1 && matching?.length === 1 && matching[0].value === entry.value && matching[0].valueType === entry.valueType && generated.cut(matching) !== null;
    return {
      ...entry,
      owned: previous?.owned ?? false,
      lift: previous?.lift ?? false,
      publicationOwned
    };
  });
  return {
    ...current,
    occurrences,
    publishedKeys: new Set(emitted.map((entry) => entry.key))
  };
}
function uniqueSourceArgValue(agent, agentArgs, key) {
  const values = analyzeAgentChoiceArgs(agent, agentArgs).occurrences.filter(
    (entry) => entry.key === key && entry.source
  );
  return values.length === 1 ? values[0].value : void 0;
}

// trees/p66319/src/shared/agent-launch/startup/agent-resume-argv.ts
function getAgentResumeLaunchModelArgs(agent, tokens) {
  if (agent !== "claude" && agent !== "antigravity") {
    return [];
  }
  const retained = [];
  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (token === "--") {
      break;
    }
    if (token.startsWith("--model=") || agent === "antigravity" && token.startsWith("-model=")) {
      retained.push(token);
      continue;
    }
    if ((token === "--model" || agent === "antigravity" && token === "-model") && index + 1 < tokens.length) {
      retained.push(token, tokens[index + 1]);
      index += 1;
      continue;
    }
    if (agent === "antigravity") {
      if (token.startsWith("--effort=") || token.startsWith("-effort=")) {
        retained.push(token);
        continue;
      }
      if ((token === "--effort" || token === "-effort") && index + 1 < tokens.length) {
        retained.push(token, tokens[index + 1]);
        index += 1;
      }
    }
  }
  return retained;
}

// trees/p66319/src/shared/agent-launch/startup/automation-extra-agent-args.ts
var MODEL_OPTION = { kind: "model", aliases: ["--model"] };
var MODEL_OR_M_OPTION = { kind: "model", aliases: ["-m", "--model"] };
var EXTRA_AGENT_ARG_OPTIONS = {
  antigravity: [
    { kind: "model", aliases: ANTIGRAVITY_MODEL_FLAGS },
    { kind: "effort", aliases: ANTIGRAVITY_EFFORT_FLAGS }
  ],
  claude: [
    MODEL_OPTION,
    { kind: "effort", aliases: ["--effort"] },
    { kind: "repeatable", aliases: ["--add-dir"] }
  ],
  codex: [
    MODEL_OR_M_OPTION,
    { kind: "effort", aliases: ["-c", "--config"], valuePrefix: "model_reasoning_effort=" }
  ],
  codebuddy: [MODEL_OPTION, { kind: "effort", aliases: ["--effort"] }],
  copilot: [
    MODEL_OPTION,
    { kind: "effort", aliases: ["--reasoning-effort"], values: COPILOT_EFFORT_LEVELS },
    { kind: "repeatable", aliases: ["--context"], values: ["default", "long_context"] }
  ],
  // Cursor composes effort into the model id, so only the model is a flag.
  cursor: [MODEL_OR_M_OPTION],
  grok: [MODEL_OR_M_OPTION, { kind: "effort", aliases: ["--effort", "--reasoning-effort"] }],
  omp: [MODEL_OPTION],
  pi: [
    { ...MODEL_OPTION, separateValue: true },
    { kind: "effort", aliases: ["--thinking"], values: PI_THINKING_LEVELS, separateValue: true }
  ]
};

// trees/p66319/src/shared/agent-launch/startup/agent-startup-update-prompt.ts
var STARTUP_UPDATE_PROMPT_SUPPRESSION_ARGS = {
  codex: ["-c", "check_for_update_on_startup=false"],
  aider: ["--no-check-update", "--no-show-release-notes"],
  cursor: ["--disable-auto-update"]
};
var STARTUP_UPDATE_PROMPT_SUPPRESSION_ENV = {
  claude: { DISABLE_AUTOUPDATER: "1" },
  "claude-agent-teams": { DISABLE_AUTOUPDATER: "1" },
  opencode: { OPENCODE_DISABLE_AUTOUPDATE: "true" },
  opencode2: { OPENCODE_DISABLE_AUTOUPDATE: "true" },
  antigravity: { AGY_CLI_DISABLE_AUTO_UPDATE: "true" },
  grok: { GROK_DISABLE_AUTOUPDATER: "1" },
  pi: { PI_SKIP_VERSION_CHECK: "1" },
  kimi: { KIMI_CODE_NO_AUTO_UPDATE: "1", KIMI_CLI_NO_AUTO_UPDATE: "1" }
};

// trees/p66319/src/shared/agent-launch/startup/antigravity-agent-view-args.ts
var ANTIGRAVITY_SETTINGS_FLAGS = ["--settings", "-settings"];
var DISABLE_AGENT_VIEW_JSON = '{"agentViewOnStart":false}';
function hasSettingsFlag(tokens) {
  const required2 = agentRequiredValueOptions("antigravity");
  return findOptionOccurrence(tokens, ANTIGRAVITY_SETTINGS_FLAGS, true, required2, 0, "required") !== null;
}
function applyAntigravityAgentViewSuppression(agent, tokens, override, shell, suppress) {
  if (agent !== "antigravity" || !suppress || shell !== "posix") {
    return tokens;
  }
  if (override) {
    const parsedOverride = tokenizeStartupCommand(override, shell);
    if (!parsedOverride.ok) {
      return tokens;
    }
    const executables = getTuiAgentDetectCommands(TUI_AGENT_CONFIG.antigravity);
    const executableIndex = findAgentExecutableIndex(
      parsedOverride.tokens,
      shell,
      (token) => isAgentExecutableToken(token, executables)
    );
    const overrideAgentTokens = executableIndex === -1 ? parsedOverride.tokens : parsedOverride.tokens.slice(executableIndex + 1);
    if (agentArgTerminatorIndex("antigravity", overrideAgentTokens) < overrideAgentTokens.length || hasSettingsFlag(overrideAgentTokens)) {
      return tokens;
    }
  }
  if (hasSettingsFlag(tokens)) {
    return tokens;
  }
  return insertBeforeAgentArgTerminator("antigravity", tokens, [
    "--settings",
    DISABLE_AGENT_VIEW_JSON
  ]);
}

// trees/p66319/src/shared/agent-launch/startup/tui-agent-launch-command.ts
function agentTerminalInputArgs(agent, platform) {
  return agent === "codex" && platform !== null && platform !== "win32" ? ["-c", "disable_paste_burst=true"] : [];
}
function isCodexExecutable(token) {
  const basename2 = token?.split(/[\\/]/).pop()?.toLowerCase();
  return basename2 !== void 0 && /^codex(?:\.(?:exe|cmd|bat|ps1))?$/.test(basename2);
}
function withAgentTerminalInputArgs(command, agent, platform, shell) {
  const inputArgs = agentTerminalInputArgs(agent, platform);
  const tokens = tokenizeStartupCommand(command, shell);
  return inputArgs.length && !/[;&|<>`$()\n]/.test(command) && tokens.ok && isCodexExecutable(tokens.tokens[0]) && !command.includes("disable_paste_burst") && !tokens.tokens.includes("--") ? `${command} ${inputArgs.map((arg) => quoteStartupArg(arg, shell)).join(" ")}` : command;
}
function resolveAgentLaunchCommand(args) {
  const override = args.cmdOverrides[args.agent];
  const command = override || getTuiAgentLaunchCommand(TUI_AGENT_CONFIG[args.agent], args.platform, {
    isRemote: args.isRemote
  });
  const suppressionArgs = args.suppressStartupUpdatePrompt ? STARTUP_UPDATE_PROMPT_SUPPRESSION_ARGS[args.agent] ?? [] : [];
  const prefixSuppressionArgs = args.agent === "aider" ? [] : suppressionArgs;
  const launchHead = withAgentTerminalInputArgs(
    prefixSuppressionArgs.length ? `${command} ${prefixSuppressionArgs.map((arg) => quoteStartupArg(arg, args.shell)).join(" ")}` : command,
    args.agent,
    args.agentHostPlatform === void 0 ? args.platform : args.agentHostPlatform,
    args.shell
  );
  const trailingTokens = args.agentArgs?.trim() ? tokenizeStartupCommand(args.agentArgs.trim(), args.shell) : { ok: true, tokens: [], spans: [] };
  if (!trailingTokens.ok) {
    return { ok: false, error: `CLI arguments are invalid: ${trailingTokens.error}` };
  }
  const modelContext = args.sessionOptions && !args.sessionOptions.model && args.agentArgs ? uniqueSourceArgValue(args.agent, args.agentArgs, "model") : void 0;
  const effortContext = args.agentArgs && isAntigravityDashLeveledModel(args.agent, args.sessionOptions?.model) ? uniqueSourceArgValue(args.agent, args.agentArgs, "effort") : void 0;
  const resolvedOptions = resolveAgentSessionOptionLaunch(
    args.agent,
    args.sessionOptions,
    args.sessionOptionsOverrideAgentArgs ? [] : trailingTokens.tokens,
    !args.sessionOptionsOverrideAgentArgs,
    trailingTokens.tokens,
    modelContext,
    effortContext
  );
  if (override && args.sessionOptionsOverrideAgentArgs) {
    const overrideTokens = tokenizeStartupCommand(override, args.shell);
    if (!overrideTokens.ok) {
      return { ok: false, error: `Agent command override is invalid: ${overrideTokens.error}` };
    }
    const commandOverrideOptions = resolveAgentSessionOptionLaunch(
      args.agent,
      args.sessionOptions,
      overrideTokens.tokens,
      false,
      overrideTokens.tokens,
      modelContext,
      effortContext
    );
    if (Object.entries(resolvedOptions.appliedValues).some(
      ([key, value]) => commandOverrideOptions.appliedValues[key] !== value
    )) {
      return {
        ok: false,
        error: "Agent command override conflicts with the requested launch preferences. Remove model, effort or permission flags from the command override."
      };
    }
  }
  const rawTokens = trailingTokens.tokens;
  const keptTokens = args.sessionOptionsOverrideAgentArgs ? removeOverriddenAgentSessionArgs(args.agent, resolvedOptions.appliedValues, rawTokens) : rawTokens;
  const render = (tokens) => tokens.map((token) => quoteStartupArg(token, args.shell)).join(" ");
  const withArgs = (suffix, head = command) => suffix ? `${head} ${suffix}` : head;
  const initialTokens = args.sessionOptionsOverrideAgentArgs ? insertBeforeAgentArgTerminator(args.agent, keptTokens, resolvedOptions.args) : [...resolvedOptions.args, ...keptTokens];
  const baseLaunchTokens = args.agent === "aider" ? insertBeforeAgentArgTerminator(args.agent, initialTokens, suppressionArgs) : initialTokens;
  const launchTokens = applyAntigravityAgentViewSuppression(
    args.agent,
    baseLaunchTokens,
    override,
    args.shell,
    args.suppressAntigravityAgentView
  );
  const resumeOptionArgs = [
    ...getAgentResumeLaunchModelArgs(args.agent, resolvedOptions.args),
    ...resolvedOptions.permissionArgs ?? []
  ];
  const resumeArgs = render(
    insertBeforeAgentArgTerminator(args.agent, keptTokens, resumeOptionArgs)
  );
  return {
    ok: true,
    command: withArgs(render(launchTokens), launchHead),
    resumeLaunch: {
      agentCommand: withArgs(resumeArgs),
      ...keptTokens.length !== rawTokens.length || keptTokens.some((token, index) => token !== rawTokens[index]) || resolvedOptions.permissionArgs || resumeOptionArgs.length > 0 ? { agentArgs: resumeArgs } : {}
    },
    appliedSessionOptions: resolvedOptions.appliedValues,
    ...args.suppressStartupUpdatePrompt && STARTUP_UPDATE_PROMPT_SUPPRESSION_ENV[args.agent] ? { startupEnv: STARTUP_UPDATE_PROMPT_SUPPRESSION_ENV[args.agent] } : {}
  };
}

// trees/p66319/src/shared/agent-launch/startup/argv-prompt-separator.ts
function agentOptionTokens(agent, launchCommand, agentArgs, shell) {
  const executables = getTuiAgentDetectCommands(TUI_AGENT_CONFIG[agent]);
  const launch = tokenizeStartupCommand(launchCommand, shell);
  if (launch.ok) {
    const index = findAgentExecutableIndex(
      launch.tokens,
      shell,
      (token) => isAgentExecutableToken(token, executables)
    );
    if (index !== -1) {
      return launch.tokens.slice(index + 1);
    }
  }
  if (agent === "claude") {
    return null;
  }
  const parsed = tokenizeStartupCommand(agentArgs?.trim() ?? "", shell);
  return parsed.ok ? parsed.tokens : [];
}
function argvPromptSeparator(agent, launchCommand, agentArgs, shell) {
  const separator = TUI_AGENT_CONFIG[agent].argvPromptSeparator;
  if (!separator) {
    return "";
  }
  const tokens = agentOptionTokens(agent, launchCommand, agentArgs, shell);
  if (!tokens || agentArgTerminatorIndex(agent, tokens) < tokens.length) {
    return "";
  }
  return ` ${quoteStartupArg(separator, shell)}`;
}

// trees/p66319/src/shared/agent-status/process/opencode-headless-command.ts
var RUN_VALUE_FLAGS = /* @__PURE__ */ new Set([
  "--log-level",
  "--completions",
  "--server",
  "--session",
  "-s",
  "--model",
  "-m",
  "--agent",
  "--format",
  "--file",
  "-f",
  "--title"
]);
var ENV_EMPTY_FLAGS = /* @__PURE__ */ new Set(["-i", "--ignore-environment", "-"]);
function envCommandPosition(tokens, offset) {
  let index = offset;
  while (index < tokens.length) {
    const token = tokens[index];
    if (token === "--") {
      index += 1;
      break;
    }
    if (ENV_EMPTY_FLAGS.has(token)) {
      index += 1;
    } else if (ENV_VALUE_FLAGS.has(token)) {
      index += 2;
    } else if (/^(?:-[uCP].+|--(?:unset|chdir)=)/.test(token)) {
      index += 1;
    } else if (token.startsWith("-")) {
      return tokens.length;
    } else {
      break;
    }
  }
  return tokens.length - extractLeadingEnvAssignments(tokens.slice(index)).rest.length;
}
function openCodeCommandPosition(tokens, shell) {
  if (shell !== "posix") {
    return startupProgramTokenIndex(tokens, shell);
  }
  let index = tokens.length - extractLeadingEnvAssignments(tokens.slice()).rest.length;
  if (getCommandTokenPathBasename(tokens[index] ?? "") === "env") {
    index = envCommandPosition(tokens, index + 1);
  }
  return index;
}
function findOpenCodeRunCommand(tokens, shell = "posix") {
  const commandPosition = openCodeCommandPosition(tokens, shell);
  if (commandPosition > 0) {
    const binary = getCommandTokenPathBasename(tokens[commandPosition] ?? "").toLowerCase().replace(/\.(?:exe|cmd)$/, "");
    if (binary !== "opencode" && binary !== "opencode2") {
      return null;
    }
  }
  for (let index = commandPosition + 1; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (!token.startsWith("-")) {
      if (token !== "run") {
        return null;
      }
      for (let argumentIndex = index + 1; argumentIndex < tokens.length; argumentIndex += 1) {
        const argument = tokens[argumentIndex];
        if (argument === "--") {
          return { runIndex: index, messageSeparatorIndex: argumentIndex };
        }
        if (RUN_VALUE_FLAGS.has(argument)) {
          argumentIndex += 1;
        }
      }
      return { runIndex: index, messageSeparatorIndex: null };
    }
    if (token === "--log-level") {
      index += 1;
    }
  }
  return null;
}
function isOpenCodeRunCommand(tokens, shell = "posix") {
  return findOpenCodeRunCommand(tokens, shell) !== null;
}

// trees/p66319/src/shared/hashing/sha256.ts
var K = new Uint32Array([
  1116352408,
  1899447441,
  3049323471,
  3921009573,
  961987163,
  1508970993,
  2453635748,
  2870763221,
  3624381080,
  310598401,
  607225278,
  1426881987,
  1925078388,
  2162078206,
  2614888103,
  3248222580,
  3835390401,
  4022224774,
  264347078,
  604807628,
  770255983,
  1249150122,
  1555081692,
  1996064986,
  2554220882,
  2821834349,
  2952996808,
  3210313671,
  3336571891,
  3584528711,
  113926993,
  338241895,
  666307205,
  773529912,
  1294757372,
  1396182291,
  1695183700,
  1986661051,
  2177026350,
  2456956037,
  2730485921,
  2820302411,
  3259730800,
  3345764771,
  3516065817,
  3600352804,
  4094571909,
  275423344,
  430227734,
  506948616,
  659060556,
  883997877,
  958139571,
  1322822218,
  1537002063,
  1747873779,
  1955562222,
  2024104815,
  2227730452,
  2361852424,
  2428436474,
  2756734187,
  3204031479,
  3329325298
]);
function rotateRight(value, bits) {
  return value >>> bits | value << 32 - bits;
}
function sha256Js(message) {
  const hash = new Uint32Array([
    1779033703,
    3144134277,
    1013904242,
    2773480762,
    1359893119,
    2600822924,
    528734635,
    1541459225
  ]);
  const bitLength = message.length * 8;
  const paddedLength = (message.length + 8 >> 6) * 64 + 64;
  const bytes = new Uint8Array(paddedLength);
  bytes.set(message);
  bytes[message.length] = 128;
  const view = new DataView(bytes.buffer);
  view.setUint32(paddedLength - 4, bitLength >>> 0, false);
  view.setUint32(paddedLength - 8, Math.floor(bitLength / 4294967296), false);
  const words2 = new Uint32Array(64);
  for (let offset = 0; offset < paddedLength; offset += 64) {
    for (let index = 0; index < 16; index += 1) {
      words2[index] = view.getUint32(offset + index * 4, false);
    }
    for (let index = 16; index < 64; index += 1) {
      const s0 = rotateRight(words2[index - 15], 7) ^ rotateRight(words2[index - 15], 18) ^ words2[index - 15] >>> 3;
      const s1 = rotateRight(words2[index - 2], 17) ^ rotateRight(words2[index - 2], 19) ^ words2[index - 2] >>> 10;
      words2[index] = words2[index - 16] + s0 + words2[index - 7] + s1 | 0;
    }
    let a = hash[0];
    let b = hash[1];
    let c = hash[2];
    let d = hash[3];
    let e = hash[4];
    let f = hash[5];
    let g = hash[6];
    let h = hash[7];
    for (let index = 0; index < 64; index += 1) {
      const sigma1 = rotateRight(e, 6) ^ rotateRight(e, 11) ^ rotateRight(e, 25);
      const choice = e & f ^ ~e & g;
      const first = h + sigma1 + choice + K[index] + words2[index] | 0;
      const sigma0 = rotateRight(a, 2) ^ rotateRight(a, 13) ^ rotateRight(a, 22);
      const majority = a & b ^ a & c ^ b & c;
      const second = sigma0 + majority | 0;
      h = g;
      g = f;
      f = e;
      e = d + first | 0;
      d = c;
      c = b;
      b = a;
      a = first + second | 0;
    }
    hash[0] = hash[0] + a | 0;
    hash[1] = hash[1] + b | 0;
    hash[2] = hash[2] + c | 0;
    hash[3] = hash[3] + d | 0;
    hash[4] = hash[4] + e | 0;
    hash[5] = hash[5] + f | 0;
    hash[6] = hash[6] + g | 0;
    hash[7] = hash[7] + h | 0;
  }
  const digest = new Uint8Array(32);
  const digestView = new DataView(digest.buffer);
  for (let index = 0; index < 8; index += 1) {
    digestView.setUint32(index * 4, hash[index], false);
  }
  return digest;
}
var sha256Digest = sha256Js;
function sha256(message) {
  return sha256Digest(message);
}

// trees/p66319/src/shared/agent-launch/startup/opencode-startup-prompt.ts
var OPENCODE_STARTUP_PROMPT_SHA256_ENV = "ORCA_OPENCODE_STARTUP_PROMPT_SHA256";
var OPENCODE_STARTUP_PROMPT_BODY_ENV = "ORCA_OPENCODE_STARTUP_PROMPT_BODY";
var OPENCODE_STARTUP_PROMPT_SHELL_ENV = "ORCA_OPENCODE_STARTUP_PROMPT_SHELL";
function openCodeStartupPromptEnv(agent, command, shell, prompt, env) {
  const parsed = tokenizeStartupCommand(command, shell);
  if (agent !== "opencode" && agent !== "opencode2" || !parsed.ok || isOpenCodeRunCommand(parsed.tokens, shell)) {
    return env ? { env: { ...env } } : {};
  }
  const digest = Array.from(
    sha256(new TextEncoder().encode(prompt)),
    (byte) => byte.toString(16).padStart(2, "0")
  ).join("");
  return {
    env: {
      ...env,
      [OPENCODE_STARTUP_PROMPT_SHA256_ENV]: digest,
      [OPENCODE_STARTUP_PROMPT_BODY_ENV]: prompt,
      [OPENCODE_STARTUP_PROMPT_SHELL_ENV]: shell
    }
  };
}

// trees/p66319/src/shared/agent-launch/startup/flag-prompt-startup.ts
function appliedSessionOptionProps(values) {
  return Object.keys(values).length > 0 ? { sessionOptions: { ...values } } : {};
}
function buildFlagPromptStartupPlan(args) {
  const parsed = tokenizeStartupCommand(args.launchCommand, args.shell);
  const openCodeRun = (args.agent === "opencode" || args.agent === "opencode2") && parsed.ok ? findOpenCodeRunCommand(parsed.tokens, args.shell) : null;
  const promptSuffix = openCodeRun ? openCodeRun.messageSeparatorIndex !== null ? ` ${args.quotedPrompt}` : ` ${quoteStartupArg("--", args.shell)} ${args.quotedPrompt}` : ` --prompt ${args.quotedPrompt}`;
  return {
    agent: args.agent,
    launchCommand: `${args.launchCommand}${promptSuffix}`,
    expectedProcess: TUI_AGENT_CONFIG[args.agent].expectedProcess,
    followupPrompt: null,
    launchConfig: args.launchConfig,
    ...appliedSessionOptionProps(args.sessionOptions),
    ...openCodeStartupPromptEnv(
      args.agent,
      args.launchCommand,
      args.shell,
      args.prompt,
      args.agentEnv
    )
  };
}

// trees/p66319/src/shared/agent-launch/startup/tui-agent-startup.ts
function buildAgentStartupPlan(args) {
  const allowed = withoutBlockedFullAccess(args, {
    agent: args.agent,
    platform: args.platform,
    shell: resolveStartupShell(args.platform, args.shell)
  });
  return withPlanPowerShellCallOperator(planAgentStartup(allowed), args.shell);
}
function planAgentStartup(args) {
  const { agent, prompt, cmdOverrides, platform, allowEmptyPromptLaunch = false } = args;
  const shell = resolveStartupShell(platform, args.shell);
  const trimmedPrompt = prompt.trim();
  const config2 = TUI_AGENT_CONFIG[agent];
  const usesQuery = config2.promptInjectionMode === "hermes-query" && Boolean(trimmedPrompt);
  const baseCommand = resolveAgentLaunchCommand({
    agent,
    cmdOverrides,
    platform,
    shell,
    agentArgs: usesQuery ? null : args.agentArgs,
    sessionOptions: args.sessionOptions,
    sessionOptionsOverrideAgentArgs: args.sessionOptionsOverrideAgentArgs,
    isRemote: args.isRemote,
    suppressStartupUpdatePrompt: args.suppressStartupUpdatePrompt,
    // Agent View on Start takes whatever Orca types or pastes after start; an argv prompt reaches the composer.
    suppressAntigravityAgentView: args.antigravityAgentViewOnStart && Boolean(args.suppressStartupUpdatePrompt || args.pastesPromptAfterStart)
  });
  if (!baseCommand.ok) {
    return null;
  }
  const launchCommand = agent === "omp" ? withFreshOmpLaunch(baseCommand.command, shell) : baseCommand.command;
  const recordedCommand = usesQuery ? resolveAgentLaunchCommand({
    agent,
    cmdOverrides,
    platform,
    shell,
    agentArgs: args.agentArgs,
    isRemote: args.isRemote
  }) : baseCommand;
  const launchConfig = buildSleepingAgentLaunchConfig({
    ...args,
    ...recordedCommand.ok ? recordedCommand.resumeLaunch : baseCommand.resumeLaunch
  });
  const agentEnv = baseCommand.startupEnv ? { ...args.agentEnv, ...baseCommand.startupEnv } : args.agentEnv;
  if (!trimmedPrompt) {
    if (!allowEmptyPromptLaunch) {
      return null;
    }
    return {
      agent,
      launchCommand,
      expectedProcess: config2.expectedProcess,
      followupPrompt: null,
      launchConfig,
      ...appliedSessionOptionProps(baseCommand.appliedSessionOptions),
      ...agentEnv ? { env: { ...agentEnv } } : {}
    };
  }
  const argvReserved = config2.argvReservedPrompts?.includes(trimmedPrompt) === true;
  const quotedPrompt = quoteStartupArg(argvReserved ? `${trimmedPrompt} ` : trimmedPrompt, shell);
  const windowsUnsafeInlinePrompt = (shell === "cmd" || shell === "powershell") && hasControlByte(quotedPrompt);
  if (config2.promptInjectionMode === "argv" && !windowsUnsafeInlinePrompt) {
    const promptSeparator = config2.argvPromptSeparatorDashPromptsOnly && !trimmedPrompt.startsWith("-") ? "" : argvPromptSeparator(agent, baseCommand.command, args.agentArgs, shell);
    return {
      agent,
      launchCommand: agent === "omp" ? withFreshOmpLaunch(baseCommand.command, shell, `${promptSeparator} ${quotedPrompt}`) : `${launchCommand}${promptSeparator} ${quotedPrompt}`,
      expectedProcess: config2.expectedProcess,
      followupPrompt: null,
      launchConfig,
      ...appliedSessionOptionProps(baseCommand.appliedSessionOptions),
      ...agent === "codex" ? { startupCommandDelivery: "shell-ready" } : {},
      ...agentEnv ? { env: { ...agentEnv } } : {}
    };
  }
  if (config2.promptInjectionMode === "flag-prompt" && !windowsUnsafeInlinePrompt) {
    return buildFlagPromptStartupPlan({
      agent,
      launchCommand,
      quotedPrompt,
      prompt: trimmedPrompt,
      shell,
      launchConfig,
      sessionOptions: baseCommand.appliedSessionOptions,
      agentEnv
    });
  }
  if (config2.promptInjectionMode === "hermes-query") {
    const queryPlan = planHermesStartupQuery({
      baseCommand: baseCommand.command,
      agentArgs: args.agentArgs,
      prompt: trimmedPrompt,
      agentEnv,
      platform,
      shell,
      isRemote: args.isRemote
    });
    if (!queryPlan) {
      return null;
    }
    return {
      agent,
      // Hermes chat --query owns readiness/submission; Orca only bounds and quotes its native invocation.
      launchCommand: queryPlan.command,
      expectedProcess: config2.expectedProcess,
      followupPrompt: null,
      launchConfig,
      ...appliedSessionOptionProps(baseCommand.appliedSessionOptions),
      ...queryPlan.env ? { env: queryPlan.env } : {}
    };
  }
  if (config2.promptInjectionMode === "flag-prompt-interactive" && !windowsUnsafeInlinePrompt) {
    return {
      agent,
      launchCommand: `${launchCommand} --prompt-interactive ${quotedPrompt}`,
      expectedProcess: config2.expectedProcess,
      followupPrompt: null,
      launchConfig,
      ...appliedSessionOptionProps(baseCommand.appliedSessionOptions),
      ...agentEnv ? { env: { ...agentEnv } } : {}
    };
  }
  if (config2.promptInjectionMode === "flag-interactive" && !windowsUnsafeInlinePrompt) {
    return {
      agent,
      launchCommand: `${launchCommand} -i ${quotedPrompt}`,
      expectedProcess: config2.expectedProcess,
      followupPrompt: null,
      launchConfig,
      ...appliedSessionOptionProps(baseCommand.appliedSessionOptions),
      ...agentEnv ? { env: { ...agentEnv } } : {}
    };
  }
  return {
    agent,
    launchCommand,
    expectedProcess: config2.expectedProcess,
    followupPrompt: trimmedPrompt,
    launchConfig,
    ...appliedSessionOptionProps(baseCommand.appliedSessionOptions),
    ...agentEnv ? { env: { ...agentEnv } } : {}
  };
}

// trees/p66319/src/shared/shell/launch/shell-argument-quoting.ts
function quotePosixShell(value) {
  return `'${value.replace(/'/g, "'\\''")}'`;
}
function quotePosixShellUnlessPlainNoAt(value) {
  return /^[A-Za-z0-9_./:-]+$/.test(value) ? value : quotePosixShell(value);
}
function quoteCmdDoubleQuoted(value) {
  return `"${value.replace(/"/g, '""')}"`;
}

// trees/p66319/src/shared/clipboard/remote-viewer-clipboard-env.ts
var REMOTE_VIEWER_CLIPBOARD_ENV = "ORCA_REMOTE_VIEWER_CLIPBOARD";
var CODEX_REMOTE_VIEWER_SSH_CONNECTION = "127.0.0.1 0 127.0.0.1 0";

// trees/p66319/src/shared/terminal/images/terminal-image-protocol.ts
var ORCA_IMAGE_PROTOCOL_ENV = "ORCA_IMAGE_PROTOCOL";
var ORCA_IMAGE_PROTOCOL_VALUE = "kitty";
var CODEX_KITTY_WINDOW_ID = "0";

// trees/p66319/src/shared/shell/launch/agents/codex-shell-function.ts
var CODEX_SHARED_SERVER_ARGS = ["agents", "queue", "--remote"];
var CODEX_NO_DAEMON_SKIP_ARGS = [...CODEX_SHARED_SERVER_ARGS, "--no-daemon"];
var argPattern = (args) => `^(${args.join("|")}|--remote=.*)$`;
var CODEX_SHARED_SERVER_ARG_PATTERN = argPattern(CODEX_SHARED_SERVER_ARGS);
var CODEX_NO_DAEMON_SKIP_ARG_PATTERN = argPattern(CODEX_NO_DAEMON_SKIP_ARGS);
var CODEX_COMMAND_IDENTITY_ENV_KEYS = [
  "ORCA_TERMINAL_HANDLE",
  "ORCA_PANE_KEY",
  "ORCA_WORKTREE_ID",
  "ORCA_WORKSPACE_ID",
  "ORCA_USER_DATA_PATH"
];
var CLEAR_SSH_MARKER_ARG = "shell_environment_policy.set.SSH_CONNECTION=''";
var identitySetArg = (key, value) => `shell_environment_policy.set.${key}='${value}'`;
function getPosixCodexShellLaunchPreflight() {
  return `# Why: a typed alias expands inside the shell, after pane launch prep.
# Why unalias inside the substitution: an alias named codex makes command -v
# report the alias text, and the subshell leaves the user's own alias intact.
# Why || : twice \u2014 zsh alone aborts inside the substitution, but every shell's
# assignment adopts its exit status, so an absent codex trips set -e in bash too.
__orca_codex_binary="$(unalias codex 2>/dev/null || :; command -v codex 2>/dev/null || :)"
# Why typeset -f: a user's own codex function wins; command -v prints its bare name, which -x tests against the cwd.
if ! typeset -f codex >/dev/null 2>&1 && [[ -n "\${__orca_codex_binary:-}" && -x "\${__orca_codex_binary}" ]]; then
  # Why the function reserved word: it suppresses alias expansion of the name,
  # which otherwise rewrites this header at parse time and aborts the whole file.
  function codex {
    # Why local: zsh's warn_create_global warns for each global a function creates.
    local __orca_codex_arg __orca_codex_isolate="\${ORCA_CODEX_ISOLATE:-1}" __orca_codex_identity="\${ORCA_CODEX_ISOLATE:-1}"
    if [[ "\${${REMOTE_VIEWER_CLIPBOARD_ENV}:-}" == 1 && -z "\${SSH_CONNECTION+x}" && -z "\${SSH_TTY+x}" ]]; then
      local -x SSH_CONNECTION='${CODEX_REMOTE_VIEWER_SSH_CONNECTION}'
    fi
    if [[ -n "\${ORCA_CODEX_LAUNCH_PREFLIGHT:-}" && -x "\${ORCA_CODEX_LAUNCH_PREFLIGHT}" ]]; then
      "\${ORCA_CODEX_LAUNCH_PREFLIGHT}" agent hooks prepare-codex >/dev/null 2>&1 || :
    fi
    for __orca_codex_arg in "$@"; do
      case "$__orca_codex_arg" in
        --no-daemon) __orca_codex_isolate=0 ;;
        ${CODEX_SHARED_SERVER_ARGS.join("|")}|--remote=*) __orca_codex_isolate=0 __orca_codex_identity=0 ;;
      esac
    done
    if [[ "$__orca_codex_identity" != 0 ]]; then
${CODEX_COMMAND_IDENTITY_ENV_KEYS.map((key) => `      [[ -z "\${${key}:-}" || "\${${key}}" == *"'"* ]] || set -- -c "${identitySetArg(key, `\${${key}}`)}" "$@"`).join("\n")}
      [[ "\${SSH_CONNECTION:-}" != '${CODEX_REMOTE_VIEWER_SSH_CONNECTION}' ]] || set -- -c "${CLEAR_SSH_MARKER_ARG}" "$@"
    fi
    # Why probe every launch: a cached answer goes stale across an upgrade, and 0.155 and older exit 2 on the flag.
    if [[ "$__orca_codex_isolate" != 0 ]]; then
      case "$(command codex --help 2>/dev/null </dev/null)" in *--no-daemon*) set -- --no-daemon "$@" ;; esac
    fi
    if [[ "\${${ORCA_IMAGE_PROTOCOL_ENV}:-}" == '${ORCA_IMAGE_PROTOCOL_VALUE}' && -z "\${KITTY_WINDOW_ID+x}" ]]; then
      local -x KITTY_WINDOW_ID='${CODEX_KITTY_WINDOW_ID}'
    fi
    command codex "$@"
  }
fi
unset __orca_codex_binary
`;
}
function getFishCodexShellLaunchPreflight() {
  return `# Preserve managed CODEX_HOME after user fish config.
test -n "$ORCA_CODEX_HOME"; and set -gx CODEX_HOME "$ORCA_CODEX_HOME"
# Why captured: an unquoted (type -t codex) expands to zero words when codex is
# absent, leaving "test = file" \u2014 fish then errors instead of failing closed.
# Quoting in place is not the fix; fish never substitutes inside double quotes.
set -l __orca_codex_type (type -t codex 2>/dev/null)
if test "$__orca_codex_type" = file
  function codex
    if test -x "$ORCA_CODEX_LAUNCH_PREFLIGHT"
      command "$ORCA_CODEX_LAUNCH_PREFLIGHT" agent hooks prepare-codex >/dev/null 2>&1; or true
    end
    if test "$ORCA_CODEX_ISOLATE" != 0; and not string match -qr -- '${CODEX_SHARED_SERVER_ARG_PATTERN}' $argv
${CODEX_COMMAND_IDENTITY_ENV_KEYS.map((key) => `      test -n "$${key}"; and not string match -q -- "*'*" "$${key}"; and set argv -c "${identitySetArg(key, `$${key}`)}" $argv`).join("\n")}
      if test "$SSH_CONNECTION" = '${CODEX_REMOTE_VIEWER_SSH_CONNECTION}'; or begin; test "$${REMOTE_VIEWER_CLIPBOARD_ENV}" = 1; and not set -q SSH_CONNECTION; and not set -q SSH_TTY; end
        set argv -c "${CLEAR_SSH_MARKER_ARG}" $argv
      end
    end
    if test "$ORCA_CODEX_ISOLATE" != 0; and not string match -qr -- '${CODEX_NO_DAEMON_SKIP_ARG_PATTERN}' $argv; and command codex --help 2>/dev/null </dev/null | string match -q -- '*--no-daemon*'
      set argv --no-daemon $argv
    end
    # A top-level and-chain keeps -l scoped to this function on fish before 3.5.
    test "$${ORCA_IMAGE_PROTOCOL_ENV}" = '${ORCA_IMAGE_PROTOCOL_VALUE}'; and not set -q KITTY_WINDOW_ID; and set -lx KITTY_WINDOW_ID '${CODEX_KITTY_WINDOW_ID}'
    if test "$${REMOTE_VIEWER_CLIPBOARD_ENV}" = 1; and not set -q SSH_CONNECTION; and not set -q SSH_TTY
      set -lx SSH_CONNECTION '${CODEX_REMOTE_VIEWER_SSH_CONNECTION}'
      command codex $argv
    else
      command codex $argv
    end
  end
end
set -e __orca_codex_type`;
}
function getPowerShellCodexShellLaunchPreflight() {
  return `$orcaCodexCommand = Get-Command codex -ErrorAction SilentlyContinue | Select-Object -First 1
if ($orcaCodexCommand -and
    $orcaCodexCommand.CommandType -in @("Application", "ExternalScript")) {
    function Global:codex {
        $exe = Get-Command codex -CommandType Application,ExternalScript -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty Source
        if (-not $exe) {
            Write-Error "codex executable not found"
            $global:LASTEXITCODE = 127
            return
        }
        $flags = @()
        # Why: execution policy can block npm's codex.ps1 shim, so run the Node entry point it wraps.
        $dir = Split-Path $exe
        $js = "$dir/node_modules/@openai/codex/bin/codex.js"
        if ($exe -like '*.ps1' -and (Test-Path -LiteralPath $js)) {
            $exe = if (Test-Path -LiteralPath "$dir/node.exe") { "$dir/node.exe" } else { 'node.exe' }
            $flags = @($js)
        }
        # Why try/catch: under the user's $ErrorActionPreference = 'Stop', a failing prep or probe must not abort the launch.
        if ($env:ORCA_CODEX_LAUNCH_PREFLIGHT) {
            try {
                & $env:ORCA_CODEX_LAUNCH_PREFLIGHT agent hooks prepare-codex *> $null
            } catch {
            }
        }
        if ($env:ORCA_CODEX_ISOLATE -ne '0' -and -not (@($args) -cmatch '${CODEX_NO_DAEMON_SKIP_ARG_PATTERN}')) {
            try {
                if ((& $exe @flags --help 2>$null) -match '--no-daemon') {
                    $flags += '--no-daemon'
                }
            } catch {
            }
        }
        $remoteClip = $env:${REMOTE_VIEWER_CLIPBOARD_ENV} -eq '1' -and -not (Test-Path Env:SSH_CONNECTION) -and -not (Test-Path Env:SSH_TTY)
        $identity = @()
        if ($env:ORCA_CODEX_ISOLATE -ne '0' -and -not (@($args) -cmatch '${CODEX_SHARED_SERVER_ARG_PATTERN}')) {
            foreach ($k in ${CODEX_COMMAND_IDENTITY_ENV_KEYS.map((key) => `'${key}'`).join(",")}) { $v = [Environment]::GetEnvironmentVariable($k); if ($v -and -not $v.Contains("'")) { $identity += '-c', "${identitySetArg("$k", "$v")}" } }
            if ($remoteClip -or $env:SSH_CONNECTION -ceq '${CODEX_REMOTE_VIEWER_SSH_CONNECTION}') { $identity += '-c', "${CLEAR_SSH_MARKER_ARG}" }
        }
        $argv = @(__OrcaEscapeNativeArgs $exe (@($identity) + @($args)))
        if ($remoteClip) { $env:SSH_CONNECTION = '${CODEX_REMOTE_VIEWER_SSH_CONNECTION}' }
        $kitty = $env:${ORCA_IMAGE_PROTOCOL_ENV} -ceq '${ORCA_IMAGE_PROTOCOL_VALUE}' -and -not (Test-Path Env:KITTY_WINDOW_ID)
        if ($kitty) { $env:KITTY_WINDOW_ID = '${CODEX_KITTY_WINDOW_ID}' }
        # Why: a native command inside a function never sees the function's pipeline input on its own.
        try {
            if ($MyInvocation.ExpectingInput) {
                $input | & $exe @flags @argv
            } else {
                & $exe @flags @argv
            }
        } finally {
            if ($remoteClip) { Remove-Item Env:SSH_CONNECTION }
            if ($kitty) { Remove-Item Env:KITTY_WINDOW_ID }
        }
        $global:LASTEXITCODE = $LASTEXITCODE
    }
}
Remove-Variable orcaCodexCommand -ErrorAction SilentlyContinue`;
}

// trees/p66319/src/shared/agent-hook-listener/providers/claude/claude-hook-plugin.ts
var CLAUDE_HOOK_PLUGIN_DIR_ENV = "ORCA_CLAUDE_HOOK_PLUGIN_DIR";
var ORCA_ENCODED_HOOK_LEAD = "JABQAHIAbwBnAHIAZQBzAHMAUAByAGUAZgBlAHIAZQBuAGMAZQA9ACcAUwBpAGwAZQBuAHQAbAB5AEMAbwBuAHQAaQBuAHUAZQAnADsA";
var CLAUDE_MANAGED_HOOK_COMMAND_PATTERN = String.raw`\.orca.{1,2}agent-hooks|orca-agent-hook\.exe|-EncodedCommand ${ORCA_ENCODED_HOOK_LEAD}`;

// trees/p66319/src/shared/shell/launch/agents/claude-shell-function.ts
function getPosixClaudeShellFunction() {
  return `__orca_claude_binary="$(unalias claude 2>/dev/null || :; command -v claude 2>/dev/null || :)"
if ! typeset -f claude >/dev/null 2>&1 && [[ -n "\${__orca_claude_binary:-}" && -x "\${__orca_claude_binary}" ]] &&
   [[ -n "\${ORCA_CLAUDE_PROFILE_POINTER:-}" || -n "\${${CLAUDE_HOOK_PLUGIN_DIR_ENV}:-}" || "\${${ORCA_IMAGE_PROTOCOL_ENV}:-}" == '${ORCA_IMAGE_PROTOCOL_VALUE}' ]]; then
  function __orca_claude_hook_plugin {
    local __orca_plugin="\${${CLAUDE_HOOK_PLUGIN_DIR_ENV}:-}" __orca_sep=':'
    __orca_claude_plugins=
    [ -n "$1" ] && [ "$1" != "\${ORCA_CLAUDE_INJECTED_CONFIG_DIR:-}" ] && [ -n "$__orca_plugin" ] || return 0
    case "$__orca_plugin" in [A-Za-z]:*) __orca_sep=';' ;; esac
    case "$__orca_sep\${CLAUDE_CODE_PLUGIN_DIRS:-}$__orca_sep" in *"$__orca_sep$__orca_plugin$__orca_sep"*) return 0 ;; esac
    [ -f "$__orca_plugin/hooks/hooks.json" ] || return 0
    ! grep -qsE '${CLAUDE_MANAGED_HOOK_COMMAND_PATTERN}' "$1/settings.json" || return 0
    __orca_claude_plugins="\${CLAUDE_CODE_PLUGIN_DIRS:+$CLAUDE_CODE_PLUGIN_DIRS$__orca_sep}$__orca_plugin"
  }
  function claude {
    local __orca_claude_home __orca_claude_pointer="\${ORCA_CLAUDE_PROFILE_POINTER:-}" __orca_claude_plugins
    if [[ "\${${ORCA_IMAGE_PROTOCOL_ENV}:-}" == '${ORCA_IMAGE_PROTOCOL_VALUE}' && -z "\${CLAUDE_CODE_FORCE_TERMINAL_IMAGES+x}" ]]; then
      local -x CLAUDE_CODE_FORCE_TERMINAL_IMAGES=1
    fi
    if [ -z "$__orca_claude_pointer" ]; then
      __orca_claude_hook_plugin "\${CLAUDE_CONFIG_DIR:-}"
      if [ -n "$__orca_claude_plugins" ]; then local -x CLAUDE_CODE_PLUGIN_DIRS="$__orca_claude_plugins"; fi
      command claude "$@"; return
    fi
    case "$__orca_claude_pointer" in '~/'*) __orca_claude_pointer="\${HOME:-}/\${__orca_claude_pointer#??}" ;; esac
    __orca_claude_home="$(cat "$__orca_claude_pointer" 2>/dev/null || :)"
    if [ -n "\${CLAUDE_CONFIG_DIR:-}" ] && [ "$CLAUDE_CONFIG_DIR" != "\${ORCA_CLAUDE_INJECTED_CONFIG_DIR:-}" ] &&
      { [ -z "\${ORCA_CLAUDE_USER_CONFIG_DIR:-}" ] || [ "\${CLAUDE_CONFIG_DIR%/}" != "\${ORCA_CLAUDE_USER_CONFIG_DIR%/}" ]; }; then
      __orca_claude_hook_plugin "$CLAUDE_CONFIG_DIR"
      if [ -n "$__orca_claude_plugins" ]; then local -x CLAUDE_CODE_PLUGIN_DIRS="$__orca_claude_plugins"; fi
      command claude "$@"; return
    fi
    if [ -z "$__orca_claude_home" ] && [ -n "\${CLAUDE_CONFIG_DIR:-}" ] && [ -n "\${ORCA_CLAUDE_USER_CONFIG_DIR:-}" ]; then
      __orca_claude_hook_plugin "$ORCA_CLAUDE_USER_CONFIG_DIR"
      ( unset ORCA_CLAUDE_INJECTED_CONFIG_DIR; export CLAUDE_CONFIG_DIR="$ORCA_CLAUDE_USER_CONFIG_DIR"
        [ -z "$__orca_claude_plugins" ] || export CLAUDE_CODE_PLUGIN_DIRS="$__orca_claude_plugins"; unset -f claude; exec claude "$@" ); return
    fi
    if [ -z "$__orca_claude_home" ]; then
      ( unset CLAUDE_CONFIG_DIR ORCA_CLAUDE_INJECTED_CONFIG_DIR; unset -f claude; exec claude "$@" ); return
    fi
    case "$__orca_claude_home" in /*|[A-Za-z]:*) ;; *) return 1 ;; esac
    [ -d "$__orca_claude_home" ] || mkdir -p -m 700 -- "$__orca_claude_home" 2>/dev/null
    ( case "\${OSTYPE:-}" in msys*|cygwin*) [ -z "\${ZSH_VERSION:-}" ] || setopt posix_builtins
        command unset CLAUDE_CODE_OAUTH_TOKEN 2>/dev/null &&
          command export CLAUDE_CONFIG_DIR="$__orca_claude_home" ORCA_CLAUDE_INJECTED_CONFIG_DIR="$__orca_claude_home" 2>/dev/null &&
          { unset -f claude; exec claude "$@"; } ;; esac
      unset -f env 2>/dev/null || :; exec env -u CLAUDE_CODE_OAUTH_TOKEN CLAUDE_CONFIG_DIR="$__orca_claude_home" ORCA_CLAUDE_INJECTED_CONFIG_DIR="$__orca_claude_home" claude "$@" )
  }
fi
unset __orca_claude_binary
`;
}
function getFishClaudeShellFunction() {
  return `
set -l __orca_claude_type (type -t claude 2>/dev/null)
if test "$__orca_claude_type" = file; and begin; test -n "$ORCA_CLAUDE_PROFILE_POINTER"; or test -n "$${CLAUDE_HOOK_PLUGIN_DIR_ENV}"; or test "$${ORCA_IMAGE_PROTOCOL_ENV}" = '${ORCA_IMAGE_PROTOCOL_VALUE}'; end
  function __orca_claude_hook_plugin
    set -l plugin "$${CLAUDE_HOOK_PLUGIN_DIR_ENV}"
    test -n "$argv[1]"; and test "$argv[1]" != "$ORCA_CLAUDE_INJECTED_CONFIG_DIR"; and test -n "$plugin"; or return 0
    set -l sep ':'
    string match -qr '^[A-Za-z]:' -- "$plugin"; and set sep ';'
    contains -- "$plugin" (string split -- $sep "$CLAUDE_CODE_PLUGIN_DIRS"); and return 0
    test -f "$plugin/hooks/hooks.json"; or return 0
    test -f "$argv[1]/settings.json"; and string match -qr -- '${CLAUDE_MANAGED_HOOK_COMMAND_PATTERN}' < "$argv[1]/settings.json"; and return 0
    if test -n "$CLAUDE_CODE_PLUGIN_DIRS"; echo "$CLAUDE_CODE_PLUGIN_DIRS$sep$plugin"; else; echo "$plugin"; end
  end
  function claude
    test "$${ORCA_IMAGE_PROTOCOL_ENV}" = '${ORCA_IMAGE_PROTOCOL_VALUE}'; and not set -q CLAUDE_CODE_FORCE_TERMINAL_IMAGES; and set -lx CLAUDE_CODE_FORCE_TERMINAL_IMAGES 1
    if test -z "$ORCA_CLAUDE_PROFILE_POINTER"
      set -l plugins (__orca_claude_hook_plugin "$CLAUDE_CONFIG_DIR")
      test -n "$plugins"; and set -lx CLAUDE_CODE_PLUGIN_DIRS "$plugins"
      command claude $argv
      return $status
    end
    set -l pointer (string replace -r '^~/' "$HOME/" -- "$ORCA_CLAUDE_PROFILE_POINTER")
    set -l profile (cat "$pointer" 2>/dev/null)
    set -l own (string trim -r -c / -- "$ORCA_CLAUDE_USER_CONFIG_DIR")
    set -l current (string trim -r -c / -- "$CLAUDE_CONFIG_DIR")
    if test -n "$CLAUDE_CONFIG_DIR"; and test "$CLAUDE_CONFIG_DIR" != "$ORCA_CLAUDE_INJECTED_CONFIG_DIR"; and begin; test -z "$own"; or test "$current" != "$own"; end
      set -l plugins (__orca_claude_hook_plugin "$CLAUDE_CONFIG_DIR")
      test -n "$plugins"; and set -lx CLAUDE_CODE_PLUGIN_DIRS "$plugins"
      command claude $argv
      return $status
    end
    if test -z "$profile"; and test -n "$CLAUDE_CONFIG_DIR"; and test -n "$ORCA_CLAUDE_USER_CONFIG_DIR"
      set -l plugins (__orca_claude_hook_plugin "$ORCA_CLAUDE_USER_CONFIG_DIR")
      test -n "$plugins"; and set -lx CLAUDE_CODE_PLUGIN_DIRS "$plugins"
      command env -u ORCA_CLAUDE_INJECTED_CONFIG_DIR CLAUDE_CONFIG_DIR="$ORCA_CLAUDE_USER_CONFIG_DIR" claude $argv
      return $status
    end
    if test -z "$profile"
      command env -u CLAUDE_CONFIG_DIR -u ORCA_CLAUDE_INJECTED_CONFIG_DIR claude $argv
      return $status
    end
    if not string match -qr '^(/|[A-Za-z]:)' -- "$profile"
      return 1
    end
    test -d "$profile"; or mkdir -p -m 700 -- "$profile" 2>/dev/null
    command env -u CLAUDE_CODE_OAUTH_TOKEN CLAUDE_CONFIG_DIR="$profile" ORCA_CLAUDE_INJECTED_CONFIG_DIR="$profile" claude $argv
  end
end
set -e __orca_claude_type
`;
}
function getPowerShellClaudeShellFunction() {
  return `$orcaClaudeCommand = Get-Command claude -ErrorAction SilentlyContinue | Select-Object -First 1
if (($env:ORCA_CLAUDE_PROFILE_POINTER -or $env:${CLAUDE_HOOK_PLUGIN_DIR_ENV} -or $env:${ORCA_IMAGE_PROTOCOL_ENV} -ceq '${ORCA_IMAGE_PROTOCOL_VALUE}') -and $orcaClaudeCommand -and
    $orcaClaudeCommand.CommandType -in @("Application", "ExternalScript")) {
function Global:claude {
    $names = @('CLAUDE_CONFIG_DIR', 'ORCA_CLAUDE_INJECTED_CONFIG_DIR', 'CLAUDE_CODE_FORCE_TERMINAL_IMAGES', 'CLAUDE_CODE_PLUGIN_DIRS', 'CLAUDE_CODE_OAUTH_TOKEN')
    $saved = @{}
    foreach ($name in $names) { $saved[$name] = [Environment]::GetEnvironmentVariable($name, 'Process') }
    try {
        if ($env:${ORCA_IMAGE_PROTOCOL_ENV} -ceq '${ORCA_IMAGE_PROTOCOL_VALUE}' -and -not (Test-Path Env:CLAUDE_CODE_FORCE_TERMINAL_IMAGES)) {
            $env:CLAUDE_CODE_FORCE_TERMINAL_IMAGES = '1'
        }
        $orcaClaudeHome = ''
        if ($env:ORCA_CLAUDE_PROFILE_POINTER -and (Test-Path -LiteralPath $env:ORCA_CLAUDE_PROFILE_POINTER -PathType Leaf)) {
            $orcaClaudeHome = [IO.File]::ReadAllText($env:ORCA_CLAUDE_PROFILE_POINTER).TrimEnd()
        }
        $own = ("$env:ORCA_CLAUDE_USER_CONFIG_DIR" -replace '/', '\\').TrimEnd('\\')
        if (-not $env:ORCA_CLAUDE_PROFILE_POINTER -or (
            $env:CLAUDE_CONFIG_DIR -and $env:CLAUDE_CONFIG_DIR -ne $env:ORCA_CLAUDE_INJECTED_CONFIG_DIR -and
            (-not $own -or ("$env:CLAUDE_CONFIG_DIR" -replace '/', '\\').TrimEnd('\\') -ne $own))) {
        } elseif (-not $orcaClaudeHome) {
            Remove-Item Env:ORCA_CLAUDE_INJECTED_CONFIG_DIR -ErrorAction SilentlyContinue
            if ($env:CLAUDE_CONFIG_DIR -and $env:ORCA_CLAUDE_USER_CONFIG_DIR) { $env:CLAUDE_CONFIG_DIR = $env:ORCA_CLAUDE_USER_CONFIG_DIR }
            else { Remove-Item Env:CLAUDE_CONFIG_DIR -ErrorAction SilentlyContinue }
        } elseif (-not [IO.Path]::IsPathRooted($orcaClaudeHome)) {
            $global:LASTEXITCODE = 1
            return
        } else {
            if (-not [IO.Directory]::Exists($orcaClaudeHome)) { $null = New-Item -ItemType Directory -Path $orcaClaudeHome -Force -ErrorAction SilentlyContinue }
            Remove-Item Env:CLAUDE_CODE_OAUTH_TOKEN -ErrorAction SilentlyContinue
            $env:CLAUDE_CONFIG_DIR = $orcaClaudeHome
            $env:ORCA_CLAUDE_INJECTED_CONFIG_DIR = $orcaClaudeHome
        }
        $orcaPlugin = $env:${CLAUDE_HOOK_PLUGIN_DIR_ENV}
        $orcaConfig = $env:CLAUDE_CONFIG_DIR
        $sep = [IO.Path]::PathSeparator
        $plugins = @("$env:CLAUDE_CODE_PLUGIN_DIRS".Split($sep) | Where-Object { $_ })
        if ($orcaPlugin -and $orcaConfig -and $orcaConfig -ne $env:ORCA_CLAUDE_INJECTED_CONFIG_DIR -and $plugins -notcontains $orcaPlugin -and
            (Test-Path -LiteralPath (Join-Path $orcaPlugin 'hooks/hooks.json') -PathType Leaf) -and
            -not (Select-String -Quiet -Pattern '${CLAUDE_MANAGED_HOOK_COMMAND_PATTERN}' -LiteralPath (Join-Path $orcaConfig 'settings.json') -ErrorAction SilentlyContinue)) {
            $env:CLAUDE_CODE_PLUGIN_DIRS = (@($plugins) + $orcaPlugin) -join $sep
        }
        $binary = Get-Command claude -CommandType Application,ExternalScript -ErrorAction Stop | Select-Object -First 1
        $claudeArgs = @(__OrcaEscapeNativeArgs $binary.Source $args)
        if ($MyInvocation.ExpectingInput) { $input | & $binary.Source @claudeArgs } else { & $binary.Source @claudeArgs }
        $global:LASTEXITCODE = $LASTEXITCODE
    } catch { $global:LASTEXITCODE = 1; Write-Error $_ -ErrorAction Continue }
    finally {
        foreach ($name in $names) {
            if ($null -eq $saved[$name]) { Remove-Item -LiteralPath "Env:$name" -ErrorAction SilentlyContinue }
            else { [Environment]::SetEnvironmentVariable($name, $saved[$name], 'Process') }
        }
    }
}
}
Remove-Variable orcaClaudeCommand -ErrorAction SilentlyContinue
`;
}

// trees/p66319/src/shared/shell/launch/agents/powershell-agent-wrappers.ts
function getPowerShellAgentWrappers() {
  return [
    getPowerShellEscapeNativeArgsFunction(),
    getPowerShellCodexShellLaunchPreflight(),
    getPowerShellClaudeShellFunction()
  ].join("\n");
}

// trees/p66319/src/shared/shell/launch/windows-cmd-runner-delayed-launch.ts
var WINDOWS_RUNNER_PATH_CMD_GUARD_PATTERN = /[%&|<>^()!,;=$`]/;
function windowsRunnerPathNeedsCmdGuard(runnerScriptPath) {
  return WINDOWS_RUNNER_PATH_CMD_GUARD_PATTERN.test(runnerScriptPath);
}
function buildWindowsCmdRunnerDelayedLaunchCommand(runnerScriptPath) {
  const script = [
    `$runner = ${quotePowerShellLiteral(runnerScriptPath)}`,
    // Why: an empty value would silently degrade to `cmd /c ""`, which exits 0 without running setup.
    "if ([string]::IsNullOrEmpty($runner)) { exit 1 }",
    "$processInfo = [System.Diagnostics.ProcessStartInfo]::new()",
    "$processInfo.FileName = $env:ComSpec",
    "if (-not $processInfo.FileName) { $processInfo.FileName = 'cmd.exe' }",
    // Why: /s strips exactly the outer quote pair, leaving "!ORCA_SETUP_RUNNER!" for /v:on to substitute verbatim.
    `$processInfo.Arguments = '/d /s /v:on /c ""!ORCA_SETUP_RUNNER!""'`,
    // Why: no redirection means stdio is inherited, so setup output still reaches the ConPTY.
    "$processInfo.UseShellExecute = $false",
    '$processInfo.EnvironmentVariables["ORCA_SETUP_RUNNER"] = $runner',
    "$process = [System.Diagnostics.Process]::Start($processInfo)",
    "$process.WaitForExit()",
    "exit $process.ExitCode"
  ].join("; ");
  return `powershell.exe -NoProfile -NonInteractive -EncodedCommand ${encodePowerShellCommand(script)}`;
}

// trees/p66319/src/shared/agent-launch/startup/setup-runner-command.ts
function resolveSetupRunnerCommand(runnerScriptPath, platform, shell) {
  if (platform === "windows") {
    if (isWslUncPath2(runnerScriptPath)) {
      const linuxPath = wslUncToLinuxPath(runnerScriptPath);
      return {
        command: `bash ${quotePosixShellUnlessPlainNoAt(linuxPath)}`,
        runnerScriptPathForShell: linuxPath,
        shell: "posix"
      };
    }
    if (runnerScriptPath.startsWith("/") && !isWindowsAbsolutePathLike(runnerScriptPath)) {
      return {
        command: `bash ${quotePosixShellUnlessPlainNoAt(runnerScriptPath)}`,
        runnerScriptPathForShell: runnerScriptPath,
        shell: "posix"
      };
    }
    const cmdRunnerFile = isWindowsCmdRunnerPath(runnerScriptPath);
    if (!cmdRunnerFile && (shell?.family === "posix" || /\.sh$/i.test(runnerScriptPath))) {
      if (isWslExecutable(shell?.executable)) {
        const wslPath = nativeWindowsPathToWslShellPath(runnerScriptPath);
        return {
          command: `bash ${quotePosixShellUnlessPlainNoAt(wslPath)}`,
          runnerScriptPathForShell: wslPath,
          shell: "posix"
        };
      }
      const posixPath = nativeWindowsPathToPosixShellPath(runnerScriptPath);
      return {
        command: `bash ${quotePosixShellUnlessPlainNoAt(posixPath)}`,
        runnerScriptPathForShell: posixPath,
        shell: "posix"
      };
    }
    if (shell?.family === "posix" && !isWslExecutable(shell.executable) && !windowsRunnerPathNeedsCmdGuard(runnerScriptPath)) {
      return {
        command: `ORCA_MSYS_RESTORE=1 ORCA_ORIG_MSYS_NO_PATHCONV="\${MSYS_NO_PATHCONV-}" ORCA_ORIG_MSYS2_ARG_CONV_EXCL="\${MSYS2_ARG_CONV_EXCL-}" MSYS_NO_PATHCONV=1 MSYS2_ARG_CONV_EXCL='*' cmd.exe /d /c ${quotePosixShell(runnerScriptPath)}`,
        runnerScriptPathForShell: runnerScriptPath,
        shell: "windows"
      };
    }
    return {
      // Guard hostile cmd path characters and WSL interop with delayed expansion through
      // PowerShell ProcessStartInfo; retain plain invocation for other cases.
      command: shell?.family === "posix" || windowsRunnerPathNeedsCmdGuard(runnerScriptPath) ? buildWindowsCmdRunnerDelayedLaunchCommand(runnerScriptPath) : `cmd.exe /c ${quoteCmdDoubleQuoted(runnerScriptPath)}`,
      runnerScriptPathForShell: runnerScriptPath,
      shell: "windows"
    };
  }
  return {
    command: `bash ${quotePosixShellUnlessPlainNoAt(runnerScriptPath)}`,
    runnerScriptPathForShell: runnerScriptPath,
    shell: "posix"
  };
}
function isWindowsCmdRunnerPath(runnerScriptPath) {
  return /\.(cmd|bat)$/i.test(runnerScriptPath);
}
function isWslUncPath2(path) {
  const normalized = path.replace(/\\/g, "/");
  return /^\/\/(wsl\.localhost|wsl\$)\//i.test(normalized);
}
function wslUncToLinuxPath(windowsPath) {
  return parseWslUncPath(windowsPath)?.linuxPath ?? "/";
}
function nativeWindowsPathToPosixShellPath(value) {
  const driveMatch = value.match(/^([A-Za-z]):[\\/](.*)$/);
  if (driveMatch) {
    return `/${driveMatch[1].toLowerCase()}/${driveMatch[2].replace(/\\/g, "/")}`;
  }
  return value.replace(/\\/g, "/");
}
function nativeWindowsPathToWslShellPath(value) {
  const driveMatch = value.match(/^([A-Za-z]):[\\/](.*)$/);
  if (driveMatch) {
    return `/mnt/${driveMatch[1].toLowerCase()}/${driveMatch[2].replace(/\\/g, "/")}`;
  }
  return value.replace(/\\/g, "/");
}
function isWslExecutable(value) {
  const basename2 = value?.trim().replaceAll("\\", "/").split("/").pop()?.toLowerCase() ?? "";
  return basename2 === "wsl.exe" || basename2 === "wsl";
}

// trees/p66319/src/shared/identifiers/non-secure-context-uuid.ts
function createNonSecureContextUuid() {
  const cryptoApi = globalThis.crypto;
  if (typeof cryptoApi?.randomUUID === "function") {
    return cryptoApi.randomUUID();
  }
  const bytes = new Uint8Array(16);
  if (typeof cryptoApi?.getRandomValues === "function") {
    cryptoApi.getRandomValues(bytes);
  } else {
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256);
    }
  }
  bytes[6] = bytes[6] & 15 | 64;
  bytes[8] = bytes[8] & 63 | 128;
  return bytesToUuid(bytes);
}
function bytesToUuid(bytes) {
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0"));
  return `${hex.slice(0, 4).join("")}-${hex.slice(4, 6).join("")}-${hex.slice(6, 8).join("")}-${hex.slice(8, 10).join("")}-${hex.slice(10, 16).join("")}`;
}

// trees/p66319/src/shared/agent-launch/startup/setup-completion-marker.ts
var SETUP_COMPLETION_PREFIX = "__ORCA_SETUP_COMPLETE__:";
function setupCompletionMarkerPrefix(completionToken) {
  return `${SETUP_COMPLETION_PREFIX}${completionToken}:`;
}

// trees/p66319/src/shared/agent-launch/startup/setup-agent-sequencing.ts
var SETUP_AGENT_WAIT_TIMEOUT_SECONDS = 2 * 60 * 60;
var SETUP_WAIT_MESSAGE = "Waiting for setup to finish before starting agent...";
var SETUP_COMPLETE_MESSAGE = "Setup finished; starting agent.";
var SETUP_FAILED_MESSAGE_PREFIX = "Setup failed (exit ";
var SETUP_WAIT_TIMEOUT_MESSAGE = "Timed out waiting for setup before starting agent.";
var SETUP_AGENT_SEQUENCE_STARTUP_COMMAND_ENV = "ORCA_SEQUENCED_STARTUP_COMMAND";
var SETUP_AGENT_SEQUENCE_STARTUP_SCRIPT_ENV = "ORCA_SEQUENCED_STARTUP_SCRIPT";
var SETUP_AGENT_SEQUENCE_SETUP_SCRIPT_ENV = "ORCA_SEQUENCED_SETUP_SCRIPT";
function createSetupAgentSequenceNonce() {
  return createNonSecureContextUuid();
}
function createSequencedSetupAgentCommands(args) {
  const nonce = args.nonce ?? createSetupAgentSequenceNonce();
  const resolution = resolveSetupRunnerCommand(args.runnerScriptPath, args.platform, args.shell);
  const posixGateForWindowsRunner = resolution.shell === "windows" && args.shell?.family === "posix";
  const markerBasePath = posixGateForWindowsRunner ? nativeWindowsPathToPosixShellPath(resolution.runnerScriptPathForShell) : resolution.runnerScriptPathForShell;
  const markerPath = `${markerBasePath}.${nonce}.done`;
  const waitTimeoutSeconds = args.waitTimeoutSeconds ?? SETUP_AGENT_WAIT_TIMEOUT_SECONDS;
  if (resolution.shell === "windows" && !posixGateForWindowsRunner) {
    return {
      setupCommand: buildWindowsSetupCommand(
        resolution.runnerScriptPathForShell,
        markerPath,
        nonce,
        args.completionToken
      ),
      startupCommand: buildWindowsStartupCommand(markerPath, nonce, waitTimeoutSeconds),
      startupEnv: {
        [SETUP_AGENT_SEQUENCE_STARTUP_COMMAND_ENV]: args.startupCommand,
        // Why env: inlined, the wrappers push the encoded gate past the pane's command-line budget.
        [SETUP_AGENT_SEQUENCE_STARTUP_SCRIPT_ENV]: getPowerShellAgentWrappers()
      }
    };
  }
  const startupScript = buildPosixStartupScript(
    args.startupCommand,
    markerPath,
    nonce,
    waitTimeoutSeconds
  );
  return {
    // Why: long worktree paths can push typed wrappers past a PTY's canonical input cap and drop their submit byte.
    // Not -l: /etc/profile reorders PATH, and the agent must see what setup installed.
    setupCommand: `bash -c 'eval "\${${SETUP_AGENT_SEQUENCE_SETUP_SCRIPT_ENV}:?missing}"'`,
    setupEnv: {
      [SETUP_AGENT_SEQUENCE_SETUP_SCRIPT_ENV]: buildPosixSetupScript(
        resolution.command,
        markerPath,
        nonce,
        args.completionToken
      )
    },
    startupCommand: `bash -c 'eval "$${SETUP_AGENT_SEQUENCE_STARTUP_SCRIPT_ENV}"'`,
    startupEnv: {
      [SETUP_AGENT_SEQUENCE_STARTUP_COMMAND_ENV]: args.startupCommand,
      [SETUP_AGENT_SEQUENCE_STARTUP_SCRIPT_ENV]: startupScript
    }
  };
}
function buildPosixSetupScript(setupCommand, markerPath, nonce, completionToken) {
  const marker = quotePosixShellUnlessPlainNoAt(markerPath);
  const tmp = quotePosixShellUnlessPlainNoAt(`${markerPath}.tmp`);
  const nonceValue = quotePosixShellUnlessPlainNoAt(nonce);
  return [
    `rm -f ${marker} ${tmp} 2>/dev/null`,
    setupCommand,
    "status=$?",
    `printf '%s:%s\\n' ${nonceValue} "$status" > ${tmp}`,
    `mv -f ${tmp} ${marker}`,
    ...completionToken ? [
      `printf '\\n%s%s\\n' ${quotePosixShellUnlessPlainNoAt(setupCompletionMarkerPrefix(completionToken))} "$status"`
    ] : [],
    'exit "$status"'
  ].join("; ");
}
function buildPosixStartupScript(startupCommand, markerPath, nonce, waitTimeoutSeconds) {
  const marker = quotePosixShellUnlessPlainNoAt(markerPath);
  const tmp = quotePosixShellUnlessPlainNoAt(`${markerPath}.tmp`);
  const nonceValue = quotePosixShellUnlessPlainNoAt(nonce);
  const timeout = Math.max(1, Math.floor(waitTimeoutSeconds));
  const startupSuccessCommand = buildPosixStartupSuccessCommand(startupCommand);
  const script = [
    `deadline=$((SECONDS + ${timeout}));`,
    `echo ${quotePosixShellUnlessPlainNoAt(SETUP_WAIT_MESSAGE)} >&2;`,
    "while :; do",
    `if [ -f ${marker} ]; then`,
    `IFS=: read -r seen status < ${marker} || true;`,
    `if [ "$seen" = ${nonceValue} ]; then`,
    `rm -f ${marker} ${tmp} 2>/dev/null;`,
    // Announce success so “Waiting for setup...” does not linger. Install launch functions only after setup
    // may have supplied codex; a fresh bash does not read Orca’s wrapper.
    `if [ "$status" = "0" ]; then echo ${quotePosixShellUnlessPlainNoAt(SETUP_COMPLETE_MESSAGE)} >&2;
${getPosixCodexShellLaunchPreflight() + getPosixClaudeShellFunction()}if [ -n "\${${SETUP_AGENT_SEQUENCE_STARTUP_COMMAND_ENV}:-}" ]; then eval "$${SETUP_AGENT_SEQUENCE_STARTUP_COMMAND_ENV}"; exit "$?"; else ${startupSuccessCommand}; fi; fi;`,
    `echo "${SETUP_FAILED_MESSAGE_PREFIX}\${status:-1}); skipping agent startup. See the Setup terminal for details." >&2;`,
    'exit "${status:-1}";',
    "fi;",
    "fi;",
    'if [ "$SECONDS" -ge "$deadline" ]; then',
    `echo ${quotePosixShellUnlessPlainNoAt(SETUP_WAIT_TIMEOUT_MESSAGE)} >&2;`,
    "exit 124;",
    "fi;",
    "sleep 1;",
    "done"
  ].join(" ");
  return script;
}
function buildPosixStartupSuccessCommand(startupCommand) {
  if (hasUnquotedPosixCommandSeparator(startupCommand) || hasLeadingPosixEnvAssignment(startupCommand)) {
    return `eval ${quotePosixShellUnlessPlainNoAt(startupCommand)}; exit "$?"`;
  }
  return `exec ${startupCommand}`;
}
function hasLeadingPosixEnvAssignment(command) {
  return /^[A-Za-z_][A-Za-z0-9_]*=/.test(command.trimStart());
}
function hasUnquotedPosixCommandSeparator(command) {
  let quote = null;
  let escaped = false;
  for (const char of command) {
    if (escaped) {
      escaped = false;
      continue;
    }
    if (char === "\\") {
      escaped = true;
      continue;
    }
    if (quote) {
      if (char === quote) {
        quote = null;
      }
      continue;
    }
    if (char === "'" || char === '"') {
      quote = char;
      continue;
    }
    if (char === ";" || char === "&" || char === "|" || char === "\n" || char === "\r") {
      return true;
    }
  }
  return false;
}
function buildWindowsSetupCommand(runnerScriptPath, markerPath, nonce, completionToken) {
  const script = [
    `$runner = ${quotePowerShellLiteral(runnerScriptPath)}`,
    `$marker = ${quotePowerShellLiteral(markerPath)}`,
    '$tmp = $marker + ".tmp"',
    `$nonce = ${quotePowerShellLiteral(nonce)}`,
    "Remove-Item -LiteralPath $marker, $tmp -Force -ErrorAction SilentlyContinue",
    "$processInfo = [System.Diagnostics.ProcessStartInfo]::new()",
    "$processInfo.FileName = $env:ComSpec",
    `$processInfo.Arguments = '/d /s /v:on /c ""!ORCA_SETUP_RUNNER!""'`,
    "$processInfo.UseShellExecute = $false",
    '$processInfo.EnvironmentVariables["ORCA_SETUP_RUNNER"] = $runner',
    "$process = [System.Diagnostics.Process]::Start($processInfo)",
    "$process.WaitForExit()",
    "$setupStatus = $process.ExitCode",
    "$utf8 = [System.Text.UTF8Encoding]::new($false)",
    '[System.IO.File]::WriteAllText($tmp, ($nonce + ":" + $setupStatus + [Environment]::NewLine), $utf8)',
    "Move-Item -LiteralPath $tmp -Destination $marker -Force",
    ...completionToken ? [
      `Write-Output (${quotePowerShellLiteral(setupCompletionMarkerPrefix(completionToken))} + $setupStatus)`
    ] : [],
    "exit $setupStatus"
  ].join("; ");
  return encodePowerShellInvocation(script);
}
function buildWindowsStartupCommand(markerPath, nonce, waitTimeoutSeconds) {
  const timeout = Math.max(1, Math.floor(waitTimeoutSeconds));
  const script = [
    // User startup may invoke policy-gated .ps1; apply relief in-payload to avoid the flagged command-line switch.
    // Silence/restore module-autoload progress so stderr stays clean. Stop routes nonterminating autoload errors
    // to a reporting catch; never rethrow and abort startup over a broken security module.
    "$orcaProgress = $ProgressPreference; $ProgressPreference = 'SilentlyContinue'",
    'try { Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force -ErrorAction Stop } catch { [Console]::Error.WriteLine("Orca: could not relax the execution policy for this " + "session (" + $_.FullyQualifiedErrorId + "). A startup command that runs a .ps1 " + "may be blocked.") }',
    "$ProgressPreference = $orcaProgress",
    `$marker = ${quotePowerShellLiteral(markerPath)}`,
    "if ([string]::IsNullOrWhiteSpace($marker)) {",
    '  [Console]::Error.WriteLine("Missing setup marker path.")',
    "  exit 1",
    "}",
    '$tmp = $marker + ".tmp"',
    `$nonce = ${quotePowerShellLiteral(nonce)}`,
    `$deadline = (Get-Date).AddSeconds(${timeout})`,
    `[Console]::Error.WriteLine(${quotePowerShellLiteral(SETUP_WAIT_MESSAGE)})`,
    "while ($true) {",
    "  if (Test-Path -LiteralPath $marker) {",
    "    $content = Get-Content -LiteralPath $marker -TotalCount 1",
    '    if ($content -match "^([0-9A-Za-z_-]+):([0-9]+)$" -and $Matches[1] -eq $nonce) {',
    "      $setupStatus = [int]$Matches[2]",
    "      Remove-Item -LiteralPath $marker, $tmp -Force -ErrorAction SilentlyContinue",
    "      if ($setupStatus -ne 0) {",
    `        [Console]::Error.WriteLine("${SETUP_FAILED_MESSAGE_PREFIX}$setupStatus); skipping agent startup. See the Setup terminal for details.")`,
    "        exit $setupStatus",
    "      }",
    `      $startup = $env:${SETUP_AGENT_SEQUENCE_STARTUP_COMMAND_ENV}`,
    "      if ([string]::IsNullOrWhiteSpace($startup)) {",
    '        [Console]::Error.WriteLine("Missing sequenced startup command.")',
    "        exit 1",
    "      }",
    `      [Console]::Error.WriteLine(${quotePowerShellLiteral(SETUP_COMPLETE_MESSAGE)})`,
    // This powershell.exe lacks the pane bootstrap's agent wrappers, so 5.1 would split prompts at embedded quotes.
    // Define them after setup, which may install the agent. No FullLanguage guard: setup already needs it.
    `      $wrappers = $env:${SETUP_AGENT_SEQUENCE_STARTUP_SCRIPT_ENV}`,
    `      if ($wrappers) { Invoke-Expression $wrappers; Remove-Item Env:${SETUP_AGENT_SEQUENCE_STARTUP_SCRIPT_ENV} }`,
    "      Invoke-Expression $startup",
    "      if ($global:LASTEXITCODE -ne $null) { exit $global:LASTEXITCODE }",
    "      if (-not $?) { exit 1 }",
    "      exit 0",
    "    }",
    "  }",
    "  if ((Get-Date) -ge $deadline) {",
    `    [Console]::Error.WriteLine(${quotePowerShellLiteral(SETUP_WAIT_TIMEOUT_MESSAGE)})`,
    "    exit 124",
    "  }",
    "  Start-Sleep -Seconds 1",
    "}"
  ].map((line) => line.trimStart()).join("; ");
  return encodePowerShellInvocation(script);
}
function encodePowerShellInvocation(script) {
  return `powershell.exe -NoProfile -NonInteractive -EncodedCommand ${encodePowerShellCommand(script)}`;
}

// trees/p66319/src/main/providers/shell-launch/windows/shell-fallback-chain.ts
var import_node_path11 = require("node:path");

// trees/p66319/src/shared/shell/launch/startup-command-staging.ts
var STAGED_STARTUP_COMMAND_STALE_MS = 60 * 60 * 1e3;
var encoder = new TextEncoder();
function stripSubmitTerminator(command) {
  return command.replace(/(\r\n|\r|\n)$/, "");
}

// trees/p66319/src/main/providers/shell-launch/windows/shell-args.ts
var import_node_path6 = require("node:path");

// trees/p66319/src/main/pty/shell-startup/git-bash-paths.ts
var import_node_path = require("node:path");
var GIT_FOR_WINDOWS_ROOT = String.raw`(?:^|\\)(?:git|portablegit|apps\\git\\(?:current|\d[^\\]*))`;
var GIT_FOR_WINDOWS_BASH_PATTERN = new RegExp(
  String.raw`${GIT_FOR_WINDOWS_ROOT}(?:\\usr)?\\bin\\bash\.exe$`
);
var GIT_FOR_WINDOWS_BASH_LAUNCHER_PATTERN = new RegExp(
  String.raw`${GIT_FOR_WINDOWS_ROOT}\\bin\\bash\.exe$`
);
function isGitForWindowsBashPath(shellPath) {
  return GIT_FOR_WINDOWS_BASH_PATTERN.test(import_node_path.win32.normalize(shellPath).toLowerCase());
}
function isWindowsGitBashShellPath(shellPath) {
  return isGitForWindowsBashPath(shellPath);
}

// trees/p66319/src/packages/process-host/src/windows-cmd-shim-parser.ts
var DP0 = String.raw`(?:%~dp0|%dp0%)\\?`;
var DP0_NODE_EXE = `"${DP0}node\\.exe"`;
var dp0Path = (group) => `"${DP0}(?<${group}>[^"\\r\\n]+)"`;
var ECHO_OFF = String.raw`@echo off\n`;
var FIND_DP0 = String.raw`GOTO start\n:find_dp0\nSET dp0=%~dp0\nEXIT /b\n:start\nSETLOCAL\nCALL :find_dp0\n`;
var NODE_PATH_BLOCK = String.raw`(?:@IF NOT DEFINED NODE_PATH \(\n@SET "NODE_PATH=(?<nodePath>[^"\r\n]*)"\n\) ELSE \(\n@SET "NODE_PATH=(?<nodePathElse>[^"\r\n]*)"\n\)\n)?`;
var PATHEXT_STRIP = String.raw`SET PATHEXT=%PATHEXT:;\.JS;=;%`;
var NPM_PROG_NODE_SHIM = new RegExp(
  String.raw`^${ECHO_OFF}${FIND_DP0}IF EXIST ${DP0_NODE_EXE} \(\nSET "_prog=${DP0}node\.exe"\n\) ELSE \(\nSET "_prog=node"\n${PATHEXT_STRIP}\n\)\nendLocal & goto #_undefined_# 2>NUL \|\| title %COMSPEC% & "%_prog%" +${dp0Path("script")} +%\*$`,
  "i"
);
var BRANCHED_NODE_SHIM = new RegExp(
  String.raw`^(?:@SETLOCAL\n)?${NODE_PATH_BLOCK}@?IF EXIST ${DP0_NODE_EXE} \(\n${DP0_NODE_EXE} +${dp0Path("script")} +%\*\n\) ELSE \(\n(?:@?SETLOCAL\n)?@?${PATHEXT_STRIP}\nnode +${dp0Path("scriptElse")} +%\*\n\)$`,
  "i"
);
var NPM_DIRECT_SHIM = new RegExp(
  String.raw`^${ECHO_OFF}(?:${FIND_DP0})?${dp0Path("target")} +%\*$`,
  "i"
);
var PNPM_DIRECT_SHIM = new RegExp(String.raw`^(?:@SETLOCAL\n)?@?${dp0Path("target")} +%\*$`, "i");

// trees/p66319/src/packages/process-host/src/windows-cmd-shim-resolution.ts
var MAX_SHIM_BYTES = 64 * 1024;

// trees/p66319/src/packages/process-host/src/native-executable-resolution.ts
var import_node_fs = require("node:fs");
var import_promises = require("node:fs/promises");
var import_node_path2 = require("node:path");
var NATIVE_LOOKUP = /* @__PURE__ */ Symbol("native lookup required");
function stamp(stats) {
  return [stats.dev, stats.ino, stats.size, stats.mtimeMs, stats.ctimeMs, stats.mode].join(":");
}
function statFailure(error2) {
  return error2 && typeof error2 === "object" && "code" in error2 && (error2.code === "ENOENT" || error2.code === "ENOTDIR") ? null : NATIVE_LOOKUP;
}
function probeSync(file) {
  let stats;
  try {
    stats = (0, import_node_fs.statSync)(file);
  } catch (error2) {
    return statFailure(error2);
  }
  if (!stats.isFile()) {
    return NATIVE_LOOKUP;
  }
  try {
    (0, import_node_fs.accessSync)(file, import_node_fs.constants.X_OK);
    return stamp(stats);
  } catch {
    return NATIVE_LOOKUP;
  }
}
async function probeAsync(file) {
  let stats;
  try {
    stats = await (0, import_promises.stat)(file);
  } catch (error2) {
    return statFailure(error2);
  }
  if (!stats.isFile()) {
    return NATIVE_LOOKUP;
  }
  try {
    await (0, import_promises.access)(file, import_node_fs.constants.X_OK);
    return stamp(stats);
  } catch {
    return NATIVE_LOOKUP;
  }
}
var NativeExecutableResolver = class {
  constructor(platform = process.platform, now = () => performance.now()) {
    this.platform = platform;
    this.now = now;
  }
  platform;
  now;
  entries = /* @__PURE__ */ new Map();
  pending = /* @__PURE__ */ new Map();
  key(program, env) {
    const path = env.PATH;
    return this.platform === "darwin" && program.length > 0 && !program.includes("/") && !program.includes("\0") && typeof path === "string" && path.length > 0 && path.split(":").every((entry) => import_node_path2.posix.isAbsolute(entry)) ? JSON.stringify([program, path]) : null;
  }
  store(key, entry) {
    if (!this.entries.has(key) && this.entries.size >= 512) {
      const oldest = this.entries.keys().next().value;
      if (oldest !== void 0) {
        this.entries.delete(oldest);
      }
    }
    this.entries.set(key, entry);
  }
  *lookup(program, path, key) {
    const native = { program, file: program };
    if (key === null) {
      return native;
    }
    let previous = this.entries.get(key);
    if (previous && previous.expiresAt <= this.now()) {
      this.entries.delete(key);
      previous = void 0;
    }
    if (previous?.file === null) {
      return native;
    }
    if (previous?.file) {
      const validated = yield previous.file;
      if (this.entries.get(key) !== previous || previous.file === null) {
        return native;
      }
      if (validated === previous.stamp) {
        return { program, file: previous.file, key, entry: previous };
      }
      this.entries.delete(key);
      previous = void 0;
    }
    for (const directory of path.split(":")) {
      const file = `${directory}/${program}`;
      const found = yield file;
      if (found === NATIVE_LOOKUP) {
        return native;
      }
      if (found !== null) {
        if (this.entries.get(key) !== previous) {
          return native;
        }
        const entry = { file, stamp: found, expiresAt: this.now() + 3e4 };
        this.store(key, entry);
        return { program, file, key, entry };
      }
    }
    if (this.entries.get(key) === previous) {
      this.entries.delete(key);
    }
    return native;
  }
  resolve(program, env = process.env) {
    const walk = this.lookup(program, env.PATH, this.key(program, env));
    let step = walk.next();
    while (!step.done) {
      step = walk.next(probeSync(step.value));
    }
    return step.value;
  }
  resolveAsync(program, env = process.env) {
    const key = this.key(program, env);
    const path = env.PATH;
    if (key !== null) {
      const pending = this.pending.get(key);
      if (pending) {
        return pending;
      }
    }
    const lookup = async () => {
      const walk = this.lookup(program, path, key);
      let step = walk.next();
      while (!step.done) {
        step = walk.next(await probeAsync(step.value));
      }
      return step.value;
    };
    const result = lookup();
    if (key !== null) {
      if (this.pending.size >= 512) {
        const oldest = this.pending.keys().next().value;
        if (oldest !== void 0) {
          this.pending.delete(oldest);
        }
      }
      this.pending.set(key, result);
      const cleanup = () => {
        if (this.pending.get(key) === result) {
          this.pending.delete(key);
        }
      };
      void result.then(cleanup, cleanup);
    }
    return result;
  }
  file(selection, env = process.env) {
    const { key, entry } = selection;
    return key && entry && (key !== JSON.stringify([selection.program, env.PATH]) || entry.expiresAt <= this.now() || this.entries.get(key) !== entry || entry.file === null) ? selection.program : selection.file;
  }
  nativeFallbackStarted(selection) {
    if (selection.key && this.entries.get(selection.key) === selection.entry && selection.entry) {
      selection.entry.file = null;
    }
  }
};
var nativeExecutableResolver = new NativeExecutableResolver();

// trees/p66319/src/packages/process-host/src/process-spec.ts
var DEFAULT_MAX_OUTPUT_BYTES = 8 * 1024 * 1024;

// trees/p66319/src/packages/process-host/src/process-tree-termination.ts
var MAX_PS_OUTPUT_BYTES = 8 * 1024 * 1024;

// trees/p66319/src/shared/shell/fish-cwd-report.ts
var FISH_CWD_REPORT_BLOCK = `function __orca_cwd_report --on-event fish_prompt
  if not set -q __orca_cwd_reported; or test "$PWD" != "$__orca_cwd_reported"
    set -g __orca_cwd_encoded (string escape --style=url -- "$PWD")
    set -g __orca_cwd_reported "$PWD"
  end
  builtin printf '\\033]7;file://localhost%s\\007' "$__orca_cwd_encoded"
end`;

// trees/p66319/src/shared/shell/wsl/wsl-shell-exit-marker.ts
function wslShellExitMarkerPrintf(statusExpression) {
  return `printf '\\033]777;orca-shell-exit:%s\\007' ${statusExpression}`;
}
var POSIX_WSL_SHELL_EXIT_FUNCTION = `  __orca_wsl_exit() {
    __orca_wsl_exit_status=$? __orca_wsl_exit_line=$BASH_COMMAND
    if [ "$#" -le 1 ] && [ "\${BASHPID:-}" = "$$" ] && [ -n "$(jobs -p)" ]; then
      unset -f exit 2>/dev/null
      case $(alias exit 2>/dev/null) in *__orca_wsl_exit*) unalias exit ;; esac
      (exit "$__orca_wsl_exit_status")
      exit "$@"
    elif [ "$#" -gt 1 ]; then
      builtin exit "$@"
    else
      [ "$#" -eq 0 ] || __orca_wsl_exit_status=$1
      if [ "\${BASHPID:-}" = "$$" ] &&
        [ "$__orca_wsl_exit_line" = '__orca_wsl_exit_status=$? __orca_wsl_exit_line=$BASH_COMMAND' ]; then
        case $__orca_wsl_exit_status in
          ''|*[!0-9]*) ;;
          *) ${wslShellExitMarkerPrintf('"$__orca_wsl_exit_status"')} ;;
        esac
      fi
      builtin exit "$__orca_wsl_exit_status"
    fi
  }`;

// trees/p66319/src/shared/shell/wsl/wsl-login-shell-command.ts
function buildWslExecArgs(distro, shellArgs, options = {}) {
  return [
    ...distro ? ["-d", distro] : [],
    ...options.user ? ["-u", options.user] : [],
    "--exec",
    ...shellArgs
  ];
}
function getWslFishInitCommand() {
  return `${getFishCodexShellLaunchPreflight()}${getFishClaudeShellFunction()}
${FISH_CWD_REPORT_BLOCK}
${WSL_FISH_SHELL_EXIT_MARKER}`;
}
var WSL_FISH_SHELL_EXIT_MARKER = `if set -q fish_pid; and not functions -q exit
    function exit
        set -l __orca_status $status
        if test (count $argv) -gt 1
            builtin exit $argv
            return
        end
        set -q argv[1]; and set __orca_status $argv[1]
        set -l __orca_handlers (functions --handlers 2>/dev/null | string replace -rf '^\\S+ (\\S+)$' '$1')
        set -l __orca_in_handler
        for __orca_frame in (status stack-trace | string replace -rf "^in function '([^']*)'.*" '$1')[2..-1]
            contains -- $__orca_frame $__orca_handlers; and set __orca_in_handler 1
        end
        if not status is-command-substitution; and not jobs -q; and not set -q __orca_in_handler[1]
            and string match -qr '^[0-9]+$' -- $__orca_status
            ${wslShellExitMarkerPrintf("$__orca_status")}
        end
        builtin exit $__orca_status
    end
end`;
var WSL_SHELL_READY_MARKER_PRINTF = 'printf "\\033]777;orca-shell-ready\\007"';
function buildWslInteractiveLoginShellCommand() {
  return [
    '_orca_wsl_shell=$(getent passwd "$(id -un)" 2>/dev/null | cut -d: -f7)',
    'if [ -z "$_orca_wsl_shell" ] || [ ! -x "$_orca_wsl_shell" ]; then',
    '  _orca_wsl_shell="${SHELL:-/bin/bash}"',
    "fi",
    'if [ -z "$_orca_wsl_shell" ] || [ ! -x "$_orca_wsl_shell" ]; then',
    "  _orca_wsl_shell=/bin/sh",
    "fi",
    '_orca_shell_ready_root=""',
    // Use the host-published content-addressed wrapper root, /p-translated by WSLENV. Retain userData fallback for older hosts.
    'if [ -n "${ORCA_SHELL_READY_ROOT:-}" ]; then',
    '  _orca_shell_ready_root="${ORCA_SHELL_READY_ROOT%/}"',
    'elif [ -n "${ORCA_USER_DATA_PATH:-}" ]; then',
    '  _orca_shell_ready_root="${ORCA_USER_DATA_PATH%/}/shell-ready"',
    "fi",
    '_orca_ready_pending=""',
    'case ",${ORCA_SHELL_FEATURES:-}," in',
    "  *,ready,*) _orca_ready_pending=1 ;;",
    "esac",
    '_orca_wsl_shell_name=$(basename "$_orca_wsl_shell" | tr "[:upper:]" "[:lower:]")',
    'case "$_orca_wsl_shell_name" in',
    "  bash)",
    '    if [ -n "${_orca_shell_ready_root:-}" ] && [ -f "${_orca_shell_ready_root}/bash/rcfile" ]; then',
    '      exec "$_orca_wsl_shell" --rcfile "${_orca_shell_ready_root}/bash/rcfile"',
    "    fi",
    "    ;;",
    // A WSL fish pane gets its agent wrappers and cwd hook here, without a shell-ready wrapper.
    // fish before 2.7 rejects -C and would fail the pane; it starts plain.
    // fish 2.x prints --version to stderr, so both streams are read.
    "  fish)",
    '    _orca_fish_version=$("$_orca_wsl_shell" --version 2>&1)',
    '    case "${_orca_fish_version##*version }" in',
    "      [01].*|2.[0-6]|2.[0-6].*) ;;",
    "      *)",
    '        _orca_fish_ready=""',
    '        if [ -n "$_orca_ready_pending" ]; then',
    `          _orca_fish_ready=${quotePosixShell(`
${WSL_SHELL_READY_MARKER_PRINTF}
`)}`,
    "          unset ORCA_SHELL_FEATURES",
    "        fi",
    `        exec "$_orca_wsl_shell" -l -C ${quotePosixShell(getWslFishInitCommand())}"$_orca_fish_ready"`,
    "        ;;",
    "    esac",
    "    ;;",
    "  zsh)",
    '    if [ -n "${_orca_shell_ready_root:-}" ] && [ -d "${_orca_shell_ready_root}/zsh" ]; then',
    '      export ZDOTDIR="${_orca_shell_ready_root}/zsh"',
    '      _orca_ready_pending=""',
    "    fi",
    "    ;;",
    // Why ENV: dash has no rcfile flag or prompt hook; an interactive sh reads $ENV after ~/.profile.
    // The shell expands ENV's value, so a root containing $, ` or \ is skipped, never mangled.
    "  sh|dash|ash)",
    '    if [ -n "${_orca_shell_ready_root:-}" ] && [ -f "${_orca_shell_ready_root}/sh/env" ]; then',
    '      case "$_orca_shell_ready_root" in',
    "        *'$'*|*'`'*|*'\\'*) ;;",
    "        *)",
    // If ~/.profile replaces ENV, nothing of ours runs after it to unset this; it then holds only the
    // user's own former ENV value.
    '          if [ -n "${ENV+x}" ]; then export ORCA_WSL_USER_ENV="$ENV"; fi',
    '          export ENV="${_orca_shell_ready_root}/sh/env"',
    "          ;;",
    "      esac",
    "    fi",
    "    ;;",
    "esac",
    'if [ -n "$_orca_ready_pending" ]; then',
    "  unset ORCA_SHELL_FEATURES",
    `  ${WSL_SHELL_READY_MARKER_PRINTF}`,
    "fi",
    'exec "$_orca_wsl_shell" -l'
  ].join("\n");
}

// trees/p66319/src/main/wsl/filesystem/unc-path-access.ts
function parseWslPath(windowsPath) {
  if (process.platform !== "win32") {
    return null;
  }
  return parseWslUncPath(windowsPath);
}

// trees/p66319/src/main/providers/shell-launch/windows/wsl-pane-cd-command.ts
var DRIVE_PATH = /^([A-Za-z]):[/\\]/;
var HOME_FALLBACK = 'cd "$HOME" 2>/dev/null || cd /';
function buildWslPaneCdCommand(cwd) {
  if (cwd === null) {
    return `{ cd /mnt/c 2>/dev/null || ${HOME_FALLBACK}; }`;
  }
  const drive = DRIVE_PATH.exec(cwd);
  if (!drive) {
    return `cd ${quotePosixShell(cwd)}`;
  }
  const letter = drive[1].toLowerCase();
  const defaultPath = toLinuxPath(cwd);
  const tail = defaultPath.slice(`/mnt/${letter}`.length) || "/";
  return `{ orca_drive=$(wslpath -u '${letter.toUpperCase()}:\\' 2>/dev/null) && case "$orca_drive" in /*) ;; *) false ;; esac && cd "\${orca_drive%/}"${quotePosixShell(tail)} 2>/dev/null || cd ${quotePosixShell(defaultPath)} 2>/dev/null || { echo "Orca could not open the project folder in this WSL distro; starting in your home folder." >&2; ${HOME_FALLBACK}; }; }`;
}

// trees/p66319/src/main/pty/shell-startup/omp-shell-wrapper.ts
var OMP_SUBCOMMANDS = [
  "__complete",
  "acp",
  "agents",
  "auth-broker",
  "auth-gateway",
  "bench",
  "commit",
  "completions",
  "config",
  "dry-balance",
  "gallery",
  "grep",
  "grievances",
  "install",
  "join",
  "models",
  "plugin",
  "read",
  "say",
  "search",
  "setup",
  "shell",
  "ssh",
  "stats",
  "tiny-models",
  "token",
  "ttsr",
  "update",
  "usage",
  "worktree",
  "q",
  "wt"
];
function getPosixOmpShellWrapper() {
  const subcommands = OMP_SUBCOMMANDS.map((value) => `'${value}'`).join("|");
  return `# Why: OMP does not auto-load Orca's managed status extension; wrap only
# interactive launch invocations so subcommands such as \`omp config\` keep
# their normal argv shape.
__orca_omp_should_skip_extension() {
  case "\${1:-}" in
    'help'|'--help'|'-h'|'--version'|'-v') return 0 ;;
    ${subcommands}) return 0 ;;
  esac
  return 1
}
__orca_omp_cwd_is_usable() {
  local __orca_physical_cwd
  [[ -x . ]] || return 1
  if [[ -n "\${PWD:-}" && -d "\${PWD:-}" ]]; then
    [[ "\${PWD}" -ef . ]]
  else
    # Why compare the path: shell builtins can print a cached path for a deleted cwd.
    __orca_physical_cwd="$(builtin pwd -P 2>/dev/null)" || return 1
    [[ -d "$__orca_physical_cwd" && "$__orca_physical_cwd" -ef . ]]
  fi
}
__orca_omp_invoke() {
  local __orca_use_extension="$1"
  shift
  if [[ $__orca_use_extension -eq 1 && -n "\${ORCA_OMP_STATUS_EXTENSION:-}" && -f "\${ORCA_OMP_STATUS_EXTENSION}" ]]; then
    if [[ "\${1:-}" == "launch" ]]; then
      shift
      command omp launch --extension "\${ORCA_OMP_STATUS_EXTENSION}" "$@"
    else
      command omp --extension "\${ORCA_OMP_STATUS_EXTENSION}" "$@"
    fi
  else
    command omp "$@"
  fi
}
__orca_omp() {
  local __orca_use_extension=1
  __orca_omp_should_skip_extension "\${1:-}" && __orca_use_extension=0
  if ! __orca_omp_cwd_is_usable; then
    local __orca_logical_cwd="\${PWD:-\${ORCA_WORKTREE_PATH:-\${ORCA_ROOT_PATH:-}}}"
    # Why: a restored shell can retain the deleted directory inode after its path is recreated.
    (
      if [[ -z "$__orca_logical_cwd" ]]; then
        printf 'Orca: OMP cannot start because no terminal working directory is available. Open a new terminal in an existing directory.\\n' >&2
        return 1
      fi
      if ! builtin cd -P -- "$__orca_logical_cwd" 2>/dev/null; then
        printf 'Orca: OMP cannot access the terminal working directory "%s". Open a new terminal in an existing directory.\\n' "$__orca_logical_cwd" >&2
        return 1
      fi
      __orca_omp_invoke "$__orca_use_extension" "$@"
    )
  else
    __orca_omp_invoke "$__orca_use_extension" "$@"
  fi
}
if [[ -n "\${ORCA_OMP_STATUS_EXTENSION:-}" ]]; then
  # Why the function reserved word: it suppresses alias expansion of the name, which
  # an \`alias omp\` otherwise rewrites at parse time, aborting the rest of the file.
  function omp { __orca_omp "$@"; }
fi
`;
}
function getPowerShellOmpShellWrapper() {
  const subcommands = OMP_SUBCOMMANDS.map((value) => `'${value}'`).join(", ");
  return `# Why: OMP does not auto-load Orca's managed status extension; wrap only
# interactive launch invocations so subcommands such as \`omp config\` keep
# their normal argv shape.
function Global:__OrcaOmpShouldSkipExtension {
    param([string]$Name)
    $skip = @("help", "--help", "-h", "--version", "-v") + @(${subcommands})
    return $skip -contains $Name
}
if ($env:ORCA_OMP_STATUS_EXTENSION) {
    function Global:omp {
        $orcaUseExtension = -not (__OrcaOmpShouldSkipExtension -Name ([string]($args[0])))
        $orcaStatus = 0
        $orcaCommand = Get-Command omp -CommandType Application,ExternalScript -ErrorAction SilentlyContinue | Select-Object -First 1
        if (-not $orcaCommand) {
            Write-Error "omp executable not found"
            $orcaStatus = 127
        } elseif ($orcaUseExtension -and $env:ORCA_OMP_STATUS_EXTENSION -and
            (Test-Path -LiteralPath $env:ORCA_OMP_STATUS_EXTENSION)) {
            if ($args.Count -gt 0 -and $args[0] -eq "launch") {
                $orcaLaunchArgs = @($args | Select-Object -Skip 1)
                & $orcaCommand.Source launch --extension $env:ORCA_OMP_STATUS_EXTENSION @orcaLaunchArgs
            } else {
                & $orcaCommand.Source --extension $env:ORCA_OMP_STATUS_EXTENSION @args
            }
            $orcaStatus = $LASTEXITCODE
        } else {
            & $orcaCommand.Source @args
            $orcaStatus = $LASTEXITCODE
        }

        $global:LASTEXITCODE = $orcaStatus
    }
}
`;
}

// trees/p66319/src/shared/shell/launch/agents/managed-data-account-shell.ts
var MANAGED_DATA_ACCOUNT_POSIX_RESTORE = `if [[ -n "\${ORCA_DATA_ACCOUNT_DATA_HOME:-}" ]]; then
  export XDG_DATA_HOME="\${ORCA_DATA_ACCOUNT_DATA_HOME}"
  export XDG_STATE_HOME="\${ORCA_DATA_ACCOUNT_STATE_HOME}"
  if [[ "\${ORCA_DATA_ACCOUNT_PROVIDER:-}" == opencode ]]; then
    export OPENCODE_AUTH_CONTENT=""
    export OPENCODE_DB="opencode.db"
  fi
fi`;
var MANAGED_DATA_ACCOUNT_POWERSHELL_RESTORE = `if ($env:ORCA_DATA_ACCOUNT_DATA_HOME) {
  $env:XDG_DATA_HOME = $env:ORCA_DATA_ACCOUNT_DATA_HOME
  $env:XDG_STATE_HOME = $env:ORCA_DATA_ACCOUNT_STATE_HOME
  if ($env:ORCA_DATA_ACCOUNT_PROVIDER -eq 'opencode') {
    $env:OPENCODE_AUTH_CONTENT = ''
    $env:OPENCODE_DB = 'opencode.db'
  }
}`;
var MANAGED_DATA_ACCOUNT_FISH_RESTORE = `        if set -q ORCA_DATA_ACCOUNT_DATA_HOME; and test -n "$ORCA_DATA_ACCOUNT_DATA_HOME"
            set -gx XDG_DATA_HOME "$ORCA_DATA_ACCOUNT_DATA_HOME"
            set -gx XDG_STATE_HOME "$ORCA_DATA_ACCOUNT_STATE_HOME"
            if test "$ORCA_DATA_ACCOUNT_PROVIDER" = opencode
                set -gx OPENCODE_AUTH_CONTENT ''
                set -gx OPENCODE_DB opencode.db
            end
        end`;

// trees/p66319/src/main/pty/shell-startup/powershell-osc133-bootstrap.ts
var POWERSHELL_OSC133_BOOTSTRAP = `# Orca OSC 133 shell integration for PowerShell.
# Profiles have already loaded normally by the time -EncodedCommand runs.
# Restore managed ownership before the shell-integration compatibility guard.
if ($env:ORCA_OPENCODE_CONFIG_DIR) { $env:OPENCODE_CONFIG_DIR = $env:ORCA_OPENCODE_CONFIG_DIR }
${MANAGED_DATA_ACCOUNT_POWERSHELL_RESTORE}
if ($env:ORCA_MIMOCODE_CONFIG_DIR) { $env:MIMOCODE_CONFIG_DIR = $env:ORCA_MIMOCODE_CONFIG_DIR }
if ($env:ORCA_CODEX_HOME) { $env:CODEX_HOME = $env:ORCA_CODEX_HOME }

if ($ExecutionContext.SessionState.LanguageMode -eq "FullLanguage" -and
    ((-not (Test-Path variable:global:__OrcaOsc133State)) -or
     $null -eq $Global:__OrcaOsc133State.OriginalPrompt)) {
    # Wrap the user's final prompt/readline state; do not source profiles here.

    # Preserve Windows CJK output by keeping ConPTY on UTF-8 without bypassing
    # profile loading or execution-policy checks.
    try {
        [Console]::OutputEncoding = [System.Text.UTF8Encoding]::new()
        [Console]::InputEncoding = [System.Text.UTF8Encoding]::new()
        $OutputEncoding = [Console]::OutputEncoding
    } catch { Write-Error $_ -ErrorAction Continue }

${getPowerShellOmpShellWrapper()}
${getPowerShellAgentWrappers()}

    $Global:__OrcaOsc133State = @{
        OriginalPrompt = $function:prompt
        OriginalReadLine = $function:PSConsoleHostReadLine
        HasSeenPrompt = $false
        HasPSReadLine = $null -ne (Get-Module -Name PSReadLine)
        Esc = [char]27
        Bel = [char]7
    }

    function Global:prompt {
        # Capture FIRST; any other expression can clobber PowerShell's success bit.
        $fakeExitCode = [int](!$global:?)
        Set-StrictMode -Off
        $result = ""

        if ($PWD.Provider.Name -eq 'FileSystem') {
            $cwdPath = $PWD.ProviderPath
            if ([System.IO.Path]::DirectorySeparatorChar -eq [char]92) {
                $cwdPath = $cwdPath.Replace([char]92, [char]47)
                $cwdPath = $cwdPath -replace '^//[?.]/UNC/', '//' -replace '^//[?.]/(?=[A-Za-z]:/)', ''
            }
            if ($cwdPath -match '^[A-Za-z]:/') { $cwdPath = '/' + $cwdPath }
            $cwdPath = ($cwdPath.Split('/') | ForEach-Object { [System.Uri]::EscapeDataString($_) }) -join '/'
            $result += "$($Global:__OrcaOsc133State.Esc)]7;file://localhost$cwdPath$($Global:__OrcaOsc133State.Bel)"
        }

        # Emit D from prompt, not readline state. Some profile setups bypass
        # PSConsoleHostReadLine; the consumer only needs completion.
        if ($Global:__OrcaOsc133State.HasSeenPrompt) {
            $result += "$($Global:__OrcaOsc133State.Esc)]133;D;$fakeExitCode$($Global:__OrcaOsc133State.Bel)"
        }
        $Global:__OrcaOsc133State.HasSeenPrompt = $true

        $result += "$($Global:__OrcaOsc133State.Esc)]133;A$($Global:__OrcaOsc133State.Bel)"
        # Preserve the previous success/failure value for prompts that inspect it.
        if ($fakeExitCode -ne 0) { Write-Error "failure" -ea ignore }
        $result += $Global:__OrcaOsc133State.OriginalPrompt.Invoke()
        $result += "$($Global:__OrcaOsc133State.Esc)]133;B$($Global:__OrcaOsc133State.Bel)"
        $result
    }

    # Local ConPTY delivers real Alt+Left/Right (#29177) and maps Shift+Enter's ESC+CR to Alt+Enter; mirror missing chords.
    if ($Global:__OrcaOsc133State.HasPSReadLine) {
        & {
            $bound = Get-PSReadLineKeyHandler -Bound -ErrorAction SilentlyContinue
            foreach ($pair in ('Alt+LeftArrow', 'Alt+b'), ('Alt+RightArrow', 'Alt+f'), ('Alt+Enter', 'Shift+Enter')) {
                $source = $bound | Where-Object Key -ceq $pair[1] | Select-Object -First 1
                if ($source -and -not ($bound | Where-Object Key -eq $pair[0])) {
                    try { Set-PSReadLineKeyHandler -Chord $pair[0] -Function $source.Function } catch {}
                }
            }
        }
    }

    if ($Global:__OrcaOsc133State.HasPSReadLine -and
        $null -ne $Global:__OrcaOsc133State.OriginalReadLine) {
        function Global:PSConsoleHostReadLine {
            $commandLine = $Global:__OrcaOsc133State.OriginalReadLine.Invoke()
            [Console]::Write("$($Global:__OrcaOsc133State.Esc)]133;C$($Global:__OrcaOsc133State.Bel)")
            return $commandLine
        }
    }
}
`;
var POWERSHELL_OSC133_BOOTSTRAP_PAYLOAD = POWERSHELL_OSC133_BOOTSTRAP.replace(
  /^[ \t]*#.*\n/gm,
  ""
).replace(/^[ \t]+/gm, "");
function getPowerShellOsc133Bootstrap() {
  return POWERSHELL_OSC133_BOOTSTRAP_PAYLOAD;
}
function getPowerShellOsc133StartupCommandMark() {
  return 'if (Test-Path variable:global:__OrcaOsc133State) { [Console]::Write("$([char]27)]133;C$([char]7)"); $Global:__OrcaOsc133State.HasSeenPrompt = $true }';
}

// trees/p66319/src/shared/shell/launch/orca-cli-shell-path.ts
var ORCA_CLI_POSIX_PATH_RESTORE = `if [ -n "\${ORCA_CLI_BIN_DIR:-}" ]; then
  case "\${PATH:-}" in
    "$ORCA_CLI_BIN_DIR"|"$ORCA_CLI_BIN_DIR":*) ;;
    *) export PATH="$ORCA_CLI_BIN_DIR\${PATH:+:$PATH}" ;;
  esac
fi
if [ -n "\${ORCA_MANAGED_AGENT_PATH:-}" ]; then
  case ":\${PATH:-}:" in
    *":$ORCA_MANAGED_AGENT_PATH:"*) ;;
    *) export PATH="\${PATH:+$PATH:}$ORCA_MANAGED_AGENT_PATH" ;;
  esac
fi`;
var ORCA_CLI_FISH_PATH_RESTORE = `if set -q ORCA_CLI_BIN_DIR; and test -n "$ORCA_CLI_BIN_DIR"
  if not set -q PATH[1]; or test "x$PATH[1]" != "x$ORCA_CLI_BIN_DIR"
    set -l _orca_path_rest
    for _orca_path_entry in $PATH
      if test "x$_orca_path_entry" != "x$ORCA_CLI_BIN_DIR"
        set -a _orca_path_rest "$_orca_path_entry"
      end
    end
    set -gx PATH "$ORCA_CLI_BIN_DIR" $_orca_path_rest
  end
end
if set -q ORCA_MANAGED_AGENT_PATH
  for _orca_agent_dir in $ORCA_MANAGED_AGENT_PATH
    if test -n "$_orca_agent_dir"; and not contains -- "$_orca_agent_dir" $PATH
      set -gx PATH $PATH "$_orca_agent_dir"
    end
  end
end`;

// trees/p66319/src/main/pty/shell-startup/fish-xdg-data-dirs-handoff.ts
var FISH_XDG_DATA_DIRS_PREFIX_ENV = "ORCA_FISH_XDG_DATA_DIRS_PREFIX";
function getFishXdgDataDir(wrapperRoot) {
  return `${wrapperRoot}/fish-xdg-data`;
}
function getFishVendorConfSnippetPath(wrapperRoot) {
  return `${getFishXdgDataDir(wrapperRoot)}/fish/vendor_conf.d/orca-shell-integration.fish`;
}
function indentBlock(text, prefix) {
  return text.split("\n").map((line) => line ? `${prefix}${line}` : line).join("\n");
}
function getFishVendorConfSnippet() {
  return `# Orca-generated. Loaded only because Orca put this directory on
# XDG_DATA_DIRS for one fish launch; the first thing it does is take it off.
function __orca_fish_xdg_handoff
    set -q ${FISH_XDG_DATA_DIRS_PREFIX_ENV}; or return 0
    set -l prefix "$${FISH_XDG_DATA_DIRS_PREFIX_ENV}"
    set -e -g ${FISH_XDG_DATA_DIRS_PREFIX_ENV}
    set -l dirs (string replace -- ":$prefix:" : ":$XDG_DATA_DIRS:")
    set dirs (string replace -r -a -- '^:|:$' '' "$dirs")
    if test -n "$dirs"
        set -gx XDG_DATA_DIRS "$dirs"
    else
        set -e -g XDG_DATA_DIRS
    end


    status is-interactive; or return 0
${FISH_CWD_REPORT_BLOCK}
    function __orca_define_codex --on-event fish_prompt
        functions -e __orca_define_codex
${indentBlock(ORCA_CLI_FISH_PATH_RESTORE, "        ")}
${MANAGED_DATA_ACCOUNT_FISH_RESTORE}
${getFishCodexShellLaunchPreflight()}${getFishClaudeShellFunction()}
    end
end
__orca_fish_xdg_handoff
functions -e __orca_fish_xdg_handoff
`;
}
function buildFishVendorConfWrapperFile(wrapperRoot) {
  return [getFishVendorConfSnippetPath(wrapperRoot), getFishVendorConfSnippet()];
}

// trees/p66319/src/main/pty/shell-startup/posix-shell-startup-command.ts
var POSIX_SHELL_STARTUP_COMMAND_ENV = "ORCA_POSIX_SHELL_STARTUP_COMMAND";
function getBashStartupCommandPromptBlock() {
  return `if [[ \${${POSIX_SHELL_STARTUP_COMMAND_ENV}+present} == present ]]; then
  __orca_remove_startup_command_prompt_hook() {
    local __orca_item
    local -a __orca_remaining=()
    if (( BASH_VERSINFO[0] > 5 || (BASH_VERSINFO[0] == 5 && BASH_VERSINFO[1] >= 1) )); then
      for __orca_item in "\${PROMPT_COMMAND[@]+"\${PROMPT_COMMAND[@]}"}"; do
        [[ "$__orca_item" == "__orca_run_startup_command" ]] || __orca_remaining+=("$__orca_item")
      done
      PROMPT_COMMAND=("\${__orca_remaining[@]+"\${__orca_remaining[@]}"}")
    else
      for __orca_item in "\${__orca_prompt_command_suffix[@]+"\${__orca_prompt_command_suffix[@]}"}"; do
        [[ "$__orca_item" == "__orca_run_startup_command" ]] || __orca_remaining+=("$__orca_item")
      done
      __orca_prompt_command_suffix=("\${__orca_remaining[@]+"\${__orca_remaining[@]}"}")
    fi
  }
  __orca_run_startup_command() {
    __orca_in_startup_command=1
    local __orca_command="$${POSIX_SHELL_STARTUP_COMMAND_ENV}" __orca_status
    unset ${POSIX_SHELL_STARTUP_COMMAND_ENV}
    __orca_remove_startup_command_prompt_hook
    unset -f __orca_remove_startup_command_prompt_hook
    builtin history -s "$__orca_command" 2>/dev/null || true
    builtin printf '%s
' "$__orca_command"
    __orca_in_command=1
    builtin printf "\\033]133;C\\007"
    eval "$__orca_command"
    __orca_status=$?
    builtin printf "\\033]133;D;%s\\007" "$__orca_status"
    unset -f __orca_run_startup_command
    # Why last: functrace runs DEBUG before every statement here, and only the flag keeps it from emitting C.
    unset __orca_in_command __orca_in_startup_command
  }
  __orca_append_prompt_command "__orca_run_startup_command"
fi`;
}

// trees/p66319/src/main/pty/shell-startup/shell-startup-features.ts
var SHELL_STARTUP_FEATURE_ENV = "ORCA_SHELL_FEATURES";

// trees/p66319/src/main/pty/shell-startup/shell-templates.ts
var ZSH_WRAPPER_DIR_MARKER_FILE = ".orca-shell-wrapper";
var ZSH_WRAPPER_DIR_MARKER_CONTENT = `# Orca-generated zsh startup wrapper directory.
# Its presence is how Orca recognises its own wrapper dir instead of treating it
# as the user's ZDOTDIR. Do not edit; the whole directory is regenerated.
`;
var ZSH_FEATURE_CHANNEL_BLOCK = `builtin typeset -ga _orca_shell_features
_orca_shell_features=(\${(s:,:)\${${SHELL_STARTUP_FEATURE_ENV}:-}})
builtin unset ${SHELL_STARTUP_FEATURE_ENV}
# Consume now: user config can drop the deferred hook, leaving exported history state to leak into children.
builtin typeset -g _orca_histfile="\${ORCA_HISTFILE:-}"
builtin unset ORCA_HISTFILE
__orca_has_feature() { (( \${_orca_shell_features[(Ie)$1]} )) }`;
var BASH_FEATURE_CHANNEL_BLOCK = `_orca_shell_features=",\${${SHELL_STARTUP_FEATURE_ENV}:-},"
builtin unset ${SHELL_STARTUP_FEATURE_ENV}
__orca_has_feature() { [[ "$_orca_shell_features" == *",$1,"* ]]; }`;
var SHELL_STARTUP_IDENTITY_MARKER_BLOCK = `__orca_has_feature identity && printf "\\033]777;orca-shell-start:%s\\007" "$$"`;
var ZSH_ZDOTDIR_HANDBACK_BLOCK = `__orca_usable_zdotdir() {
  [[ -n "\${1:-}" ]] || return 1
  [[ "$1" != */shell-ready/zsh ]] || return 1
  [[ ! -f "$1/${ZSH_WRAPPER_DIR_MARKER_FILE}" ]] || return 1
  [[ -d "$1" ]]
}
if __orca_usable_zdotdir "\${ORCA_ORIG_ZDOTDIR:-}"; then
  builtin export ZDOTDIR="$ORCA_ORIG_ZDOTDIR"
else
  builtin unset ZDOTDIR
fi
builtin unset ORCA_ORIG_ZDOTDIR ORCA_ZSHENV_SOURCE_DIR
builtin unfunction __orca_usable_zdotdir`;
var ZSH_USER_ZSHENV_SOURCE_BLOCK = `{
  builtin typeset _orca_user_zshenv="\${ZDOTDIR-$HOME}/.zshenv"
  [[ ! -r "$_orca_user_zshenv" ]] || builtin source -- "$_orca_user_zshenv"
} always {
  builtin unset _orca_user_zshenv
  if (( ! $+_orca_deferred_init_done )); then
    builtin typeset -ag precmd_functions
    (( \${precmd_functions[(Ie)__orca_deferred_init]} )) || precmd_functions+=(__orca_deferred_init)
    __orca_arm_deferred_line_init
  fi
}`;
function getZshShellReadyMarkerRegistrationBlock(escapedMarker, supportsStartupCommand = false) {
  const markerBlock = `  if [[ "\${__orca_emit_ready_marker-1}" == 1 ]]; then
    builtin typeset -g __orca_emit_ready_marker=0
    printf "${escapedMarker}"
  fi`;
  const startupCommandBlock = supportsStartupCommand ? `
  if (( \${+${POSIX_SHELL_STARTUP_COMMAND_ENV}} )); then
    BUFFER="$${POSIX_SHELL_STARTUP_COMMAND_ENV}"
    CURSOR=\${#BUFFER}
    builtin unset ${POSIX_SHELL_STARTUP_COMMAND_ENV}
    zle accept-line
  fi` : "";
  return `# Preserve the original user widget across re-sourcing; builtin/completion widgets cannot chain as plain functions.
if [[ "\${widgets[zle-line-init]:-}" == "user:__orca_prompt_mark" ]]; then
  :
elif (( \${+widgets[zle-line-init]} )) && [[ "\${widgets[zle-line-init]}" == user:* ]]; then
  __orca_prev_line_init_fn="\${widgets[zle-line-init]#user:}"
else
  __orca_prev_line_init_fn=""
fi
__orca_prompt_mark() {
${markerBlock}
  # Call as a function so $WIDGET remains zle-line-init for add-zle-hook-widget dispatchers.
  if [[ -n "\${__orca_prev_line_init_fn:-}" ]]; then
    "\${__orca_prev_line_init_fn}" "$@"
  fi${startupCommandBlock}
}
zle -N zle-line-init __orca_prompt_mark`.replace(/\n\n}\n$/, "\n}\n");
}

// trees/p66319/src/main/wsl/execution/wsl-managed-cli-path-restore.ts
var WSL_MANAGED_CLI_PATH_RESTORE = `if [ -n "\${ORCA_WSL_CLI_DIR:-}" ]; then
  if [ -x "$ORCA_WSL_CLI_DIR/\${ORCA_CLI_COMMAND:-}" ]; then
    export PATH="$ORCA_WSL_CLI_DIR\${PATH:+:$PATH}"
  else
    printf 'Orca CLI unavailable: cannot run %s. Check WSL Windows-drive mount options.\\n' "$ORCA_WSL_CLI_DIR/\${ORCA_CLI_COMMAND:-}" >&2
  fi
fi`;

// trees/p66319/src/main/pty/shell-startup/zsh-deferred-startup-line-init.ts
var ZSH_DEFERRED_LINE_INIT_BLOCK = `__orca_deferred_line_init() {
  builtin emulate -L zsh
  if [[ "\${CONTEXT-}" != start ]]; then
    (( \${+widgets[__orca_saved_line_init]} )) && zle __orca_saved_line_init "$@"
    return 0
  fi
  (( \${+functions[__orca_deferred_init]} )) || return 0
  local __orca_direct_line_init=0
  [[ "\${widgets[zle-line-init]:-}" == user:__orca_deferred_line_init ]] && __orca_direct_line_init=1
  __orca_deferred_init
  if (( __orca_direct_line_init && \${+widgets[zle-line-init]} )); then
    zle zle-line-init "$@"
  elif [[ "\${widgets[zle-line-init]:-}" == user:__orca_prompt_mark ]]; then
    local __orca_prev_line_init_fn=""
    __orca_prompt_mark "$@"
  fi
}
# Run after user prompt hooks without copying their function metadata.
__orca_deferred_sched_init() {
  local __orca_prompt_status=$?
  builtin emulate -L zsh
  (( \${+functions[__orca_deferred_init]} )) && __orca_deferred_init
  builtin unset __orca_deferred_sched_armed
  (( \${+functions[__orca_deferred_sched_init]} )) && builtin unfunction __orca_deferred_sched_init
  return $__orca_prompt_status
}
__orca_arm_deferred_line_init() {
  builtin emulate -L zsh
  if [[ "\${widgets[zle-line-init]:-}" != user:__orca_deferred_line_init ]]; then
    if (( \${+widgets[zle-line-init]} )); then
      zle -A zle-line-init __orca_saved_line_init
    fi
    zle -N zle-line-init __orca_deferred_line_init
  fi
  if (( ! $+__orca_deferred_sched_armed )) && builtin zmodload -F zsh/sched b:sched 2>/dev/null; then
    builtin sched +0 __orca_deferred_sched_init && builtin typeset -g __orca_deferred_sched_armed=1
  fi
}`;
var ZSH_DEFERRED_LINE_INIT_RETIRE_BLOCK = `  if (( \${+widgets[__orca_saved_line_init]} )); then
    if [[ "\${widgets[zle-line-init]:-}" == user:__orca_deferred_line_init ]]; then
      zle -A __orca_saved_line_init zle-line-init
    fi
    zle -D __orca_saved_line_init
  elif [[ "\${widgets[zle-line-init]:-}" == user:__orca_deferred_line_init ]]; then
    zle -D zle-line-init
  fi`;
var ZSH_DEFERRED_LINE_INIT_CLEANUP_BLOCK = `  if (( ! $+__orca_deferred_sched_armed && \${+functions[__orca_deferred_sched_init]} )); then
    builtin unfunction __orca_deferred_sched_init
  fi`;

// trees/p66319/src/main/pty/shell-startup/shell-cwd-report.ts
var BASH_CWD_REPORT_BLOCK = `__orca_osc133_cwd_report() {
  if [[ -n "\${MSYSTEM:-}" && -z "\${WSL_DISTRO_NAME:-}" ]]; then
    # Virtual MSYS mounts need a native path probe; never publish them as Windows root folders.
    case "$PWD" in /[A-Za-z]|/[A-Za-z]/*|//*) ;; *) return 0 ;; esac
  fi
  if [[ "$PWD" != "\${__orca_cwd_reported-}" ]]; then
    __orca_cwd_reported=$PWD
    local LC_ALL=C __orca_e= __orca_c __orca_i
    for (( __orca_i = 0; __orca_i < \${#PWD}; __orca_i++ )); do
      __orca_c=\${PWD:__orca_i:1}
      case $__orca_c in
        [A-Za-z0-9/._~-]) __orca_e+=$__orca_c ;;
        *) builtin printf -v __orca_c '%d' "'$__orca_c"; builtin printf -v __orca_c '%%%02X' $(( __orca_c & 255 )); __orca_e+=$__orca_c ;;
      esac
    done
    if [[ -n "\${MSYSTEM:-}" && -z "\${WSL_DISTRO_NAME:-}" && "$__orca_e" != //* ]]; then
      __orca_e="/\${__orca_e:1:1}:/\${__orca_e:3}"
    fi
    __orca_cwd_encoded=$__orca_e
  fi
  builtin printf '\\033]7;file://localhost%s\\007' "\${__orca_cwd_encoded-}"
}`;
var ZSH_CWD_REPORT_BLOCK = `__orca_cwd_report() {
  builtin emulate -L zsh
  builtin setopt no_multibyte
  if [[ $PWD != \${__orca_cwd_reported-} ]]; then
    builtin typeset -g __orca_cwd_reported=$PWD
    local __orca_e= __orca_c __orca_i
    for (( __orca_i = 1; __orca_i <= $#PWD; __orca_i++ )); do
      __orca_c=$PWD[__orca_i]
      case $__orca_c in
        ([A-Za-z0-9/._~-]) __orca_e+=$__orca_c ;;
        (*) builtin printf -v __orca_c '%d' "'$__orca_c"; builtin printf -v __orca_c '%%%02X' $(( __orca_c & 255 )); __orca_e+=$__orca_c ;;
      esac
    done
    builtin typeset -g __orca_cwd_encoded=$__orca_e
  fi
  builtin printf '\\033]7;file://localhost%s\\007' "\${__orca_cwd_encoded-}"
}`;

// trees/p66319/src/main/pty/shell-startup/zsh-wsl-shell-exit-marker.ts
var ZSH_WSL_SHELL_EXIT_MARKER_BLOCK = `__orca_wsl_exit() {
  builtin local __orca_status=$?
  if (( $# > 1 )); then
    builtin exit "$@"
    return
  fi
  (( $# )) && __orca_status=$1
  # A trap: \`trap '...' SIG\` shows in zsh_eval_context, a TRAPSIG function only in funcstack.
  if (( ! ZSH_SUBSHELL && ! \${#jobstates} && ! \${zsh_eval_context[(I)trap]} &&
    ! \${funcstack[(I)TRAP[A-Z]*]} )) &&
    [[ $__orca_status == <-> ]]; then
    builtin ${wslShellExitMarkerPrintf('"$__orca_status"')}
  fi
  builtin exit "$__orca_status"
}`;
var ZSH_WSL_SHELL_EXIT_MARKER_REGISTRATION = `  if [[ -n "\${WSL_DISTRO_NAME:-}" ]] && (( ! $+functions[exit] && ! $+aliases[exit] )) &&
    builtin zmodload zsh/parameter 2>/dev/null; then
    exit() { __orca_wsl_exit "$@" }
  else
    builtin unfunction __orca_wsl_exit
  fi`;

// trees/p66319/src/main/pty/shell-startup/zsh-startup-wrapper-builder.ts
var AGENT_TEAMS_PATH_RESTORE_BLOCK = `__orca_restore_agent_teams_path() {
  [[ -n "\${ORCA_AGENT_TEAMS_SHIM_DIR:-}" ]] || return 0
  case "$PATH" in
    "\${ORCA_AGENT_TEAMS_SHIM_DIR}"|"\${ORCA_AGENT_TEAMS_SHIM_DIR}:"*) return 0 ;;
  esac
  export PATH="\${ORCA_AGENT_TEAMS_SHIM_DIR}:$PATH"
}
__orca_restore_agent_teams_path`;
var OPENCODE_CONFIG_DIR_RESTORE = `[[ -n "\${ORCA_OPENCODE_CONFIG_DIR:-}" ]] && export OPENCODE_CONFIG_DIR="\${ORCA_OPENCODE_CONFIG_DIR}"`;
var MIMOCODE_CONFIG_DIR_RESTORE = `[[ -n "\${ORCA_MIMOCODE_CONFIG_DIR:-}" ]] && export MIMOCODE_CONFIG_DIR="\${ORCA_MIMOCODE_CONFIG_DIR}"`;
var REMOTE_CLI_BIN_DIR_RESTORE = `[[ -n "\${ORCA_REMOTE_CLI_BIN_DIR:-}" ]] && case ":$PATH:" in *:"\${ORCA_REMOTE_CLI_BIN_DIR}":*) ;; *) export PATH="\${ORCA_REMOTE_CLI_BIN_DIR}:$PATH" ;; esac`;
var CODEX_HOME_RESTORE = `# Restore the runtime CODEX_HOME after user rc files.
[[ -n "\${ORCA_CODEX_HOME:-}" ]] && export CODEX_HOME="\${ORCA_CODEX_HOME}"`;
var ZSH_OSC133_FUNCTION_BLOCK = `__orca_osc133_precmd() {
  local exit_code=$?
  __orca_cwd_report
  if [[ -n "\${__orca_in_command:-}" ]]; then
    builtin printf "\\033]133;D;%s\\007" "$exit_code"
    builtin unset __orca_in_command
  fi
  builtin printf "\\033]133;A\\007"
}
__orca_osc133_preexec() {
  builtin printf "\\033]133;C\\007"
  # Declare explicitly to avoid warn_create_global output above every command.
  builtin typeset -g __orca_in_command=1
}`;
function joinBlocks(blocks) {
  return blocks.filter((block) => block !== null).join("\n");
}
function indentBlock2(block, indent) {
  return block.split("\n").map((line) => line.length > 0 ? `${indent}${line}` : line).join("\n");
}
function featureGuard(name, body) {
  const blocks = body.filter((block) => block !== null);
  if (blocks.length === 0) {
    return null;
  }
  return `  if __orca_has_feature ${name}; then
${indentBlock2(joinBlocks(blocks).replace(/\n$/, ""), "    ")}
  fi`;
}
function getOverlayRestoreBlocks(spec) {
  return [
    spec.overlayRestoreComment,
    spec.restores.agentTeamsPath ? AGENT_TEAMS_PATH_RESTORE_BLOCK : null,
    OPENCODE_CONFIG_DIR_RESTORE,
    MANAGED_DATA_ACCOUNT_POSIX_RESTORE,
    MIMOCODE_CONFIG_DIR_RESTORE,
    spec.restores.remoteCliBinDir ? REMOTE_CLI_BIN_DIR_RESTORE : null,
    getPosixOmpShellWrapper(),
    spec.restores.codexHome ? CODEX_HOME_RESTORE : null
  ];
}
function buildDeferredInit(spec) {
  const permanentPrecmd = spec.osc133CommandMarkers ? `  if __orca_has_feature markers; then
    precmd_functions=(\${precmd_functions:/__orca_deferred_init/__orca_osc133_precmd})
    (( \${precmd_functions[(Ie)__orca_osc133_precmd]} )) || precmd_functions+=(__orca_osc133_precmd)
    preexec_functions=(__orca_osc133_preexec \${preexec_functions[@]})
  else
    precmd_functions=(\${precmd_functions:#__orca_deferred_init})
  fi` : `  precmd_functions=(\${precmd_functions:#__orca_deferred_init})`;
  const lineInitRegistration = spec.startupCommandDelivery ? `  if __orca_has_feature ready || __orca_has_feature startup; then
    __orca_emit_ready_marker=""
    __orca_has_feature ready && __orca_emit_ready_marker=1
${indentBlock2(getZshShellReadyMarkerRegistrationBlock(spec.readyMarkerEscaped, true), "    ")}
  fi` : featureGuard("ready", [
    indentBlock2(getZshShellReadyMarkerRegistrationBlock(spec.readyMarkerEscaped), "")
  ]);
  return `__orca_deferred_init() {
  # Reset user options: NO_UNSET can abort hooks and KSH_ARRAYS breaks the feature lookup.
  builtin emulate -L zsh
  # Startup files can invoke prompt hooks or nested editors before initialization ends.
  [[ ":$ZSH_EVAL_CONTEXT:" == *:file:* ]] && return 0
  (( $+_orca_deferred_init_done )) && return 0
  builtin typeset -g _orca_deferred_init_done=1
  builtin typeset -g precmd_functions
${ZSH_DEFERRED_LINE_INIT_RETIRE_BLOCK}
${permanentPrecmd}
  if ! __orca_has_feature markers; then
    precmd_functions=(__orca_cwd_report \${precmd_functions:#__orca_cwd_report})
    __orca_cwd_report
  fi
${joinBlocks([
    spec.restores.managedWslCli ? indentBlock2(WSL_MANAGED_CLI_PATH_RESTORE, "  ") : null,
    indentBlock2(ORCA_CLI_POSIX_PATH_RESTORE, "  ").replace(/\n$/, ""),
    featureGuard("overlay", getOverlayRestoreBlocks(spec)),
    // A system-default Codex home has no overlay key, but still needs the launch preflight.
    indentBlock2(getPosixCodexShellLaunchPreflight() + getPosixClaudeShellFunction(), "  ").replace(
      /\n$/,
      ""
    ),
    `  if [[ -n "\${_orca_histfile:-}" ]]; then
    HISTFILE="$_orca_histfile"
  fi`,
    lineInitRegistration,
    ZSH_WSL_SHELL_EXIT_MARKER_REGISTRATION
  ])}
${spec.osc133CommandMarkers ? `  # The permanent hook was added during this sweep; run it now so the first prompt gets its mark.
  __orca_has_feature markers && __orca_osc133_precmd
` : ""}  builtin unset _orca_shell_features _orca_histfile
${ZSH_DEFERRED_LINE_INIT_CLEANUP_BLOCK}
  builtin unfunction __orca_deferred_init __orca_has_feature __orca_arm_deferred_line_init
}`;
}
function buildZshStartupHook(spec) {
  return `${joinBlocks([
    `# ${spec.headerLabel}`,
    ZSH_ZDOTDIR_HANDBACK_BLOCK,
    ZSH_FEATURE_CHANNEL_BLOCK,
    SHELL_STARTUP_IDENTITY_MARKER_BLOCK,
    spec.osc133CommandMarkers ? ZSH_OSC133_FUNCTION_BLOCK : null,
    ZSH_CWD_REPORT_BLOCK,
    ZSH_WSL_SHELL_EXIT_MARKER_BLOCK,
    ZSH_DEFERRED_LINE_INIT_BLOCK,
    buildDeferredInit(spec),
    ZSH_USER_ZSHENV_SOURCE_BLOCK
  ])}
`;
}

// trees/p66319/src/main/pty/shell-startup/shell-wrapper-file-writer.ts
var import_node_fs2 = require("node:fs");
var import_node_path3 = require("node:path");
function writeShellWrapperFiles(files, logPrefix, consequence = "Shell will launch unwrapped") {
  try {
    for (const [path, content] of files) {
      (0, import_node_fs2.mkdirSync)((0, import_node_path3.dirname)(path), { recursive: true });
      const temporaryPath = `${path}.orca-tmp-${process.pid}`;
      try {
        (0, import_node_fs2.writeFileSync)(temporaryPath, content, "utf8");
        (0, import_node_fs2.chmodSync)(temporaryPath, 420);
        (0, import_node_fs2.renameSync)(temporaryPath, path);
      } catch (error2) {
        (0, import_node_fs2.rmSync)(temporaryPath, { force: true });
        throw error2;
      }
    }
    return true;
  } catch (error2) {
    const errorMessage = error2 instanceof Error ? `${error2.message} (${error2.code || "unknown"})` : String(error2);
    console.error(`${logPrefix} Failed to write shell wrapper files: ${errorMessage}`);
    console.error(`${logPrefix} ${consequence}`);
    return false;
  }
}

// trees/p66319/src/main/pty/shell-startup/bash-prompt-command-composition.ts
var BASH_PROMPT_COMMAND_COMPOSITION_BLOCK = `# Finish bash-preexec's deferred install now; composing PROMPT_COMMAND would strand its install string.
# Not under function tracing: there Orca's chained DEBUG trap fires preexec during prompt hooks, pairing the wrong command.
# Not for a multi-element PROMPT_COMMAND before bash 5.1: the install rewrites only element 0, so preexec reports the later elements.
if [[ -n "\${__bp_install_string:-}" && -z "\${__bp_enable_subshells:-}" && ! -o functrace && "\${PROMPT_COMMAND[*]:-}" == *"$__bp_install_string"* ]] &&
  ! shopt -q extdebug &&
  { [[ "\${!PROMPT_COMMAND[*]}" == 0 ]] || (( BASH_VERSINFO[0] > 5 || (BASH_VERSINFO[0] == 5 && BASH_VERSINFO[1] >= 1) )); }; then
  # Its recursion guards skip the install's precmd run (the first prompt runs it) and keep this rcfile out of preexec.
  __bp_inside_precmd=1 __bp_inside_preexec=1
  eval "$__bp_install_string"
  __bp_preexec_interactive_mode=""
  __bp_inside_precmd=0 __bp_inside_preexec=0
fi
__orca_normalize_prompt_command_part() {
  local __orca_value="$1" __orca_output_name="$2" __orca_character __orca_chunk
  local __orca_value_length=\${#1} __orca_suffix_length=0 __orca_backslash_length=0
  local __orca_output_length __orca_scan_start
  while (( __orca_value_length - __orca_suffix_length >= 1024 )); do
    __orca_scan_start=$(( __orca_value_length - __orca_suffix_length - 1024 ))
    __orca_chunk="\${__orca_value:__orca_scan_start:1024}"
    case "$__orca_chunk" in
      *[!$' \\t\\n;']*) break ;;
      *) __orca_suffix_length=$(( __orca_suffix_length + 1024 )) ;;
    esac
  done
  while (( __orca_suffix_length < __orca_value_length )); do
    __orca_character="\${__orca_value: -__orca_suffix_length - 1:1}"
    case "$__orca_character" in
      ' '|$'\\t'|$'\\n'|';') __orca_suffix_length=$(( __orca_suffix_length + 1 )) ;;
      *) break ;;
    esac
  done
  __orca_output_length=$(( \${#__orca_value} - __orca_suffix_length ))
  while (( __orca_output_length - __orca_backslash_length >= 1024 )); do
    __orca_scan_start=$(( __orca_output_length - __orca_backslash_length - 1024 ))
    __orca_chunk="\${__orca_value:__orca_scan_start:1024}"
    case "$__orca_chunk" in
      *[!\\\\]*) break ;;
      *) __orca_backslash_length=$(( __orca_backslash_length + 1024 )) ;;
    esac
  done
  while (( __orca_backslash_length < __orca_output_length )); do
    __orca_character="\${__orca_value:__orca_output_length - __orca_backslash_length - 1:1}"
    [[ "$__orca_character" == '\\' ]] || break
    __orca_backslash_length=$(( __orca_backslash_length + 1 ))
  done
  # Preserve the first separator when an odd backslash run escapes it.
  if (( __orca_suffix_length > 0 && __orca_backslash_length % 2 == 1 )); then
    __orca_suffix_length=$(( __orca_suffix_length - 1 ))
    __orca_backslash_length=0
  fi
  __orca_output_length=$(( \${#__orca_value} - __orca_suffix_length ))
  __orca_value="\${__orca_value:0:__orca_output_length}"
  # Bash 4.4-5.0 scalar prompt evaluation preserves an odd terminal backslash.
  if (( __orca_suffix_length == 0 && ((BASH_VERSINFO[0] == 4 && BASH_VERSINFO[1] >= 4) || (BASH_VERSINFO[0] == 5 && BASH_VERSINFO[1] == 0)) && __orca_backslash_length % 2 == 1 )); then
    __orca_value="$__orca_value\\\\"
  fi
  printf -v "$__orca_output_name" '%s' "$__orca_value"
}
__orca_restore_prompt_status() {
  return "$1"
}
__orca_update_user_debug_trap() {
  local __orca_debug_trap_spec="$1" __orca_unchanged_debug_trap_spec="$2"
  local __orca_debug_trap_command
  [[ "$__orca_debug_trap_spec" != "$__orca_unchanged_debug_trap_spec" ]] || return 0
  [[ "$__orca_debug_trap_spec" != "trap -- '__orca_osc133_preexec' DEBUG" ]] || return 0
  if [[ -z "$__orca_debug_trap_spec" ]]; then
    __orca_user_debug_trap=""
    unset __orca_chained_debug_trap
    return 0
  fi
  __orca_debug_trap_command="\${__orca_debug_trap_spec#trap -- }"
  __orca_debug_trap_command="\${__orca_debug_trap_command% DEBUG}"
  eval "__orca_user_debug_trap=$__orca_debug_trap_command"
  unset __orca_chained_debug_trap
}
__orca_run_user_debug_trap() {
  if [[ -n "\${__orca_user_debug_trap:-}" ]]; then
    eval "$__orca_user_debug_trap" || true
  fi
}
__orca_adopt_outer_debug_trap() {
  local __orca_debug_trap_spec="\${__orca_outer_debug_trap_spec:-}"
  unset __orca_outer_debug_trap_spec
  __orca_update_user_debug_trap "$__orca_debug_trap_spec" "trap -- '__orca_osc133_preexec' DEBUG"
}
__orca_run_prompt_command_array() {
  local __orca_exit_code="\${__orca_prompt_status:-$?}" __orca_prompt_part __orca_prompt_index __orca_user_count
  local __orca_suffix_part
  local __orca_final_prompt_command
  local __orca_in_prompt_dispatch=1 __orca_dispatching_user_prompt_command=""
  unset __orca_prompt_status
  __orca_adopt_outer_debug_trap
  trap '__orca_osc133_preexec' DEBUG
  for __orca_prompt_part in "\${__orca_prompt_command_prefix[@]+"\${__orca_prompt_command_prefix[@]}"}"; do
    if (( __orca_exit_code == 0 )); then
      eval "$__orca_prompt_part"
    else
      __orca_restore_prompt_status "$__orca_exit_code" || eval "$__orca_prompt_part"
    fi
  done
  __orca_user_count=0
  for __orca_prompt_part in "\${__orca_prompt_command_array[@]+"\${__orca_prompt_command_array[@]}"}"; do
    __orca_user_count=$(( __orca_user_count + 1 ))
  done
  for (( __orca_prompt_index = 0; __orca_prompt_index + 1 < __orca_user_count; __orca_prompt_index++ )); do
    __orca_prompt_part="\${__orca_prompt_command_array[__orca_prompt_index]}"
    __orca_dispatching_user_prompt_command=1
    if (( __orca_exit_code == 0 )); then
      eval "$__orca_prompt_part"
    else
      __orca_restore_prompt_status "$__orca_exit_code" || eval "$__orca_prompt_part"
    fi
    __orca_dispatching_user_prompt_command=""
  done
  if (( __orca_user_count > 0 )); then
    __orca_prompt_part="\${__orca_prompt_command_array[__orca_user_count - 1]}"
    # Why: keep the final user hook and Orca suffixes in one status-preserving eval.
    __orca_final_prompt_command='eval "$__orca_prompt_part"'
    for __orca_suffix_part in "\${__orca_prompt_command_suffix[@]+"\${__orca_prompt_command_suffix[@]}"}"; do
      __orca_final_prompt_command+=$'\\n'"$__orca_suffix_part"
    done
    __orca_dispatching_user_prompt_command=1
    if (( __orca_exit_code == 0 )); then
      eval "$__orca_final_prompt_command"
    else
      __orca_restore_prompt_status "$__orca_exit_code" || eval "$__orca_final_prompt_command"
    fi
    __orca_dispatching_user_prompt_command=""
  else
    for __orca_prompt_part in "\${__orca_prompt_command_suffix[@]+"\${__orca_prompt_command_suffix[@]}"}"; do
      if (( __orca_exit_code == 0 )); then
        eval "$__orca_prompt_part"
      else
        __orca_restore_prompt_status "$__orca_exit_code" || eval "$__orca_prompt_part"
      fi
    done
  fi
  return "$__orca_exit_code"
}
__orca_finish_legacy_prompt_dispatch() {
  local __orca_suffix_part
  if [[ -n "\${__orca_in_prompt_command:-}" ]]; then
    for __orca_suffix_part in "\${__orca_prompt_command_suffix[@]+"\${__orca_prompt_command_suffix[@]}"}"; do
      eval "$__orca_suffix_part"
    done
  fi
}
__orca_normalize_prompt_command() {
  [[ -z "\${__orca_prompt_command_normalized:-}" ]] || return 0
  local __orca_prompt_part
  local -a __orca_normalized=()
  for __orca_prompt_part in "\${PROMPT_COMMAND[@]+"\${PROMPT_COMMAND[@]}"}"; do
    __orca_normalize_prompt_command_part "$__orca_prompt_part" __orca_prompt_part
    [[ -n "$__orca_prompt_part" ]] && __orca_normalized+=("$__orca_prompt_part")
  done
  __orca_prompt_command_normalized=1
  if (( BASH_VERSINFO[0] > 5 || (BASH_VERSINFO[0] == 5 && BASH_VERSINFO[1] >= 1) )); then
    PROMPT_COMMAND=("\${__orca_normalized[@]+"\${__orca_normalized[@]}"}")
  else
    __orca_prompt_command_array=("\${__orca_normalized[@]+"\${__orca_normalized[@]}"}")
    __orca_prompt_command_prefix=()
    __orca_prompt_command_suffix=()
    unset PROMPT_COMMAND
    # Why: PID scope distinguishes legacy prompt dispatch from ordinary user command text.
    __orca_prompt_status_variable="__orca_prompt_status_$$"
    __orca_prompt_status_capture_command="$__orca_prompt_status_variable=\\$?"
    __orca_prompt_status_value="\\\${$__orca_prompt_status_variable}"
    # Why: a changed DEBUG trap misses the capture command, and bash <= 4.3 reverts traps set in functions.
    PROMPT_COMMAND="$__orca_prompt_status_capture_command; __orca_in_legacy_prompt_wrapper=1; __orca_prompt_status=$__orca_prompt_status_value"'; __orca_prompt_had_functrace=""; if [[ -o functrace ]]; then __orca_prompt_had_functrace=1; set +T; fi; __orca_outer_debug_trap_spec="$(trap -p DEBUG)"; [[ -z "$__orca_prompt_had_functrace" ]] || set -T; unset __orca_prompt_had_functrace; __orca_run_prompt_command_array; __orca_finish_legacy_prompt_dispatch; trap __orca_osc133_preexec DEBUG; unset __orca_in_legacy_prompt_wrapper'
  fi
}
__orca_prepend_prompt_command() {
  local command="$1"
  __orca_normalize_prompt_command
  if (( BASH_VERSINFO[0] > 5 || (BASH_VERSINFO[0] == 5 && BASH_VERSINFO[1] >= 1) )); then
    PROMPT_COMMAND=("$command" "\${PROMPT_COMMAND[@]+"\${PROMPT_COMMAND[@]}"}")
  else
    __orca_prompt_command_prefix=("$command" "\${__orca_prompt_command_prefix[@]+"\${__orca_prompt_command_prefix[@]}"}")
  fi
}
__orca_append_prompt_command() {
  local command="$1"
  __orca_normalize_prompt_command
  if (( BASH_VERSINFO[0] > 5 || (BASH_VERSINFO[0] == 5 && BASH_VERSINFO[1] >= 1) )); then
    PROMPT_COMMAND+=("$command")
  else
    __orca_prompt_command_suffix+=("$command")
  fi
}`;

// trees/p66319/src/main/providers/local-pty/local-pty-shell-ready-marker.ts
var SHELL_READY_MARKER_ESCAPED = "\\033]777;orca-shell-ready\\007";

// trees/p66319/src/main/providers/local-pty/local-pty-shell-ready-bash-rcfile.ts
function getBashShellReadyRcfileContent() {
  return `# Orca bash shell-ready wrapper
${BASH_FEATURE_CHANNEL_BLOCK}
${SHELL_STARTUP_IDENTITY_MARKER_BLOCK}
# Consume feature selection before startup files can inherit it into children.
__orca_ready_marker=""
__orca_has_feature ready && __orca_ready_marker=1
unset _orca_shell_features
unset -f __orca_has_feature
# WSL: a startup file that execs another shell (often zsh or fish) never reaches this wrapper's prompt
# marker, so a held startup command would wait for the host's timeout. Mark readiness just before such
# an exec, as the guest login script does for a shell without a wrapper. Redirection-only execs keep bash.
# Always returns 0: under extdebug a nonzero DEBUG return skips the command. The trap's first word is
# the function, because profile tools that chain the previous DEBUG trap often keep only that word.
__orca_exec_ready_guard() {
  # Hot path: runs for every startup-file command, so filter before any other work.
  case "$BASH_COMMAND" in exec[[:space:]]*|set[[:space:]]*|shopt[[:space:]]*|command[[:space:]]*|builtin[[:space:]]*) ;; *) return 0 ;; esac
  [[ -n "\${__orca_ready_marker:-}" ]] || return 0
  (( BASH_SUBSHELL == 0 )) || return 0
  local __orca_word __orca_name="" __orca_flags
  local -a __orca_words
  # Splits on the user's IFS; an exotic one such as IFS=: can hide an exec, which then falls back to
  # the host's bounded timeout.
  read -ra __orca_words <<<"$BASH_COMMAND"
  # command/builtin exec still replaces bash.
  while [[ "\${__orca_words[0]:-}" == command || "\${__orca_words[0]:-}" == builtin ]]; do
    __orca_words=("\${__orca_words[@]:1}")
  done
  case "\${__orca_words[0]:-}" in
    exec)
      __orca_word="\${__orca_words[1]:-}"
      # Redirection-only execs keep bash: exec 3>f, exec 200>f, exec {fd}>f, exec >log.
      case "$__orca_word" in ''|'<'*|'>'*|'&'*|'{'*) return 0 ;; esac
      local __orca_digits="\${__orca_word%%[!0-9]*}"
      if [[ -n "$__orca_digits" ]]; then
        case "\${__orca_word#"$__orca_digits"}" in '<'*|'>'*) return 0 ;; esac
      fi
      __orca_ready_marker=""
      printf "${SHELL_READY_MARKER_ESCAPED}"
      ;;
    set)
      # The user's own functrace must survive cleanup. Only option words before the first operand
      # or -- count, so set -- TERM is ignored while -eT and -o functrace are not.
      for __orca_word in "\${__orca_words[@]:1}"; do
        if [[ -n "$__orca_name" ]]; then
          [[ "$__orca_word" == functrace ]] && __orca_exec_guard_functrace=\${__orca_name#-}
          __orca_name=""
          continue
        fi
        case "$__orca_word" in
          --|-) break ;;
          -*|+*) ;;
          *) break ;;
        esac
        case "$__orca_word" in
          -*T*) __orca_exec_guard_functrace=1 ;;
          +*T*) __orca_exec_guard_functrace="" ;;
        esac
        case "$__orca_word" in
          -*o) __orca_name=1 ;;
          +*o) __orca_name=- ;;
        esac
      done
      ;;
    shopt)
      # shopt -so functrace / -uo functrace.
      __orca_flags=""
      for __orca_word in "\${__orca_words[@]:1}"; do
        case "$__orca_word" in
          -*) __orca_flags="$__orca_flags$__orca_word" ;;
          functrace)
            case "$__orca_flags" in
              *o*s*|*s*o*) __orca_exec_guard_functrace=1 ;;
              *o*u*|*u*o*) __orca_exec_guard_functrace="" ;;
            esac
            ;;
        esac
      done
      ;;
  esac
  return 0
}
# The guard costs a trap call per startup command, so arm it only when a startup file bash reads
# mentions exec (a builtin read, no fork). An exec only in a deeper file, such as one ~/.bashrc sources, is missed, and the host then
# releases the held command at its bounded timeout.
__orca_startup_file_mentions_exec() {
  local __orca_text=""
  [[ -r "$1" ]] || return 1
  IFS= read -r -d '' __orca_text <"$1"
  [[ "$__orca_text" == *exec[[:space:]]* ]]
}
__orca_exec_guard_armed=""
if [[ -n "$__orca_ready_marker" && -n "\${WSL_DISTRO_NAME:-}" ]]; then
  # /etc/profile sources /etc/profile.d/*.sh on most distros, and a login file often sources another
  # (.bash_profile sourcing .profile), so read all three. An unmatched glob stays literal and is skipped.
  for __orca_login_file in /etc/profile "$HOME/.bash_profile" "$HOME/.bash_login" "$HOME/.profile" \\
    "$HOME/.bashrc" /etc/profile.d/*.sh; do
    __orca_startup_file_mentions_exec "$__orca_login_file" && __orca_exec_guard_armed=1 && break
  done
  if [[ -n "$__orca_exec_guard_armed" ]]; then
    __orca_exec_guard_functrace=""
    [[ -o functrace ]] && __orca_exec_guard_functrace=1
    # Commands in sourced startup files reach a DEBUG trap only under functrace.
    set -T
    # Pass $_ through: bash sets $_ to the trap command's last word, so profiles using . "$_" or cd "$_"
    # keep their value.
    trap '__orca_exec_ready_guard "$_"' DEBUG
  fi
  unset __orca_login_file
fi
unset -f __orca_startup_file_mentions_exec
[[ -f /etc/profile ]] && source /etc/profile
if [[ -f "$HOME/.bash_profile" ]]; then
  source "$HOME/.bash_profile"
elif [[ -f "$HOME/.bash_login" ]]; then
  source "$HOME/.bash_login"
elif [[ -f "$HOME/.profile" ]]; then
  source "$HOME/.profile"
fi
# Drop the exec guard before the user's own DEBUG trap is adopted below; a trap the user set replaced it.
if [[ -n "$__orca_exec_guard_armed" ]]; then
  # The literal is what trap -p prints for the guard, so arming it costs no command substitution.
  [[ "$(trap -p DEBUG)" == 'trap -- '\\''__orca_exec_ready_guard "$_"'\\'' DEBUG' ]] && trap - DEBUG
  [[ -n "$__orca_exec_guard_functrace" ]] || set +T
fi
# The guard stays defined: a profile tool may have chained the trap, and it is inert once marked.
unset __orca_exec_guard_armed __orca_exec_guard_functrace
# Older readline needs explicit bracketed paste so multiline prompts do not submit each newline.
[[ $- == *i* ]] && bind 'set enable-bracketed-paste on' 2>/dev/null
# Login profiles may already source .bashrc; sourcing it again would duplicate PATH, hooks and prompt setup.
__orca_restore_agent_teams_path() {
  [[ -n "\${ORCA_AGENT_TEAMS_SHIM_DIR:-}" ]] || return 0
  case "$PATH" in
    "\${ORCA_AGENT_TEAMS_SHIM_DIR}"|"\${ORCA_AGENT_TEAMS_SHIM_DIR}:"*) return 0 ;;
  esac
  export PATH="\${ORCA_AGENT_TEAMS_SHIM_DIR}:$PATH"
}
__orca_restore_agent_teams_path
${ORCA_CLI_POSIX_PATH_RESTORE}
${WSL_MANAGED_CLI_PATH_RESTORE}
# Restore Orca-managed config after user startup files may override it.
[[ -n "\${ORCA_OPENCODE_CONFIG_DIR:-}" ]] && export OPENCODE_CONFIG_DIR="\${ORCA_OPENCODE_CONFIG_DIR}"
${MANAGED_DATA_ACCOUNT_POSIX_RESTORE}
[[ -n "\${ORCA_MIMOCODE_CONFIG_DIR:-}" ]] && export MIMOCODE_CONFIG_DIR="\${ORCA_MIMOCODE_CONFIG_DIR}"
${getPosixOmpShellWrapper()}
# Profile scripts must not replace Orca's runtime CODEX_HOME.
[[ -n "\${ORCA_CODEX_HOME:-}" ]] && export CODEX_HOME="\${ORCA_CODEX_HOME}"
${getPosixCodexShellLaunchPreflight() + getPosixClaudeShellFunction()}
${BASH_CWD_REPORT_BLOCK}
# OSC 133 C/D clears agent status after interrupted CLIs exit without sending Stop/SessionEnd hooks.
__orca_initializing_wrapper=1
__orca_osc133_precmd() {
  local exit_code=$?
  __orca_in_prompt_command=1
  __orca_osc133_cwd_report
  # An interrupt skips the startup hook's own cleanup.
  unset __orca_in_startup_command
  if [[ -n "\${__orca_in_command:-}" ]]; then
    printf "\\033]133;D;%s\\007" "$exit_code"
    unset __orca_in_command
  fi
  printf "\\033]133;A\\007"
  return "$exit_code"
}
__orca_osc133_prompt_done() {
  # functrace runs DEBUG inside the adoption helpers; keep the prompt flag set so they cannot emit C.
  __orca_adopt_outer_debug_trap
  unset __orca_in_prompt_command
  trap '__orca_osc133_preexec' DEBUG
}
__orca_osc133_preexec() {
  if [[ -n "\${__orca_prompt_status_capture_command:-}" && "$BASH_COMMAND" == "$__orca_prompt_status_capture_command" ]]; then
    unset __orca_initial_prompt
    __orca_in_legacy_prompt_wrapper=1
    return 0
  fi
  if [[ -n "\${__orca_initializing_wrapper:-}\${__orca_in_debug_capture:-}\${__orca_initial_prompt:-}\${__orca_in_prompt_dispatch:-}\${__orca_in_legacy_prompt_wrapper:-}\${__orca_in_prompt_command:-}" ]]; then
    [[ -z "\${__orca_initializing_wrapper:-}\${__orca_in_debug_capture:-}" ]] || return 0
    if [[ -n "\${__orca_initial_prompt:-}" && "$BASH_COMMAND" == "__orca_osc133_precmd" ]]; then
      unset __orca_initial_prompt; return 0
    fi
    if [[ -n "\${__orca_in_prompt_dispatch:-}" ]]; then
      [[ -n "\${__orca_dispatching_user_prompt_command:-}" ]] || return 0
      if [[ "\${FUNCNAME[1]:-}" == "__orca_run_prompt_command_array" ]]; then
        case "$BASH_COMMAND" in
          '(( __orca_exit_code == 0 ))'|'__orca_restore_prompt_status "$__orca_exit_code"'|'eval "$__orca_prompt_part"'|'eval "$__orca_final_prompt_command"'|__orca_dispatching_user_prompt_command=*|__orca_osc133_precmd|__orca_osc133_prompt_done|__orca_prompt_mark) return 0 ;;
        esac
      fi
    elif [[ "\${FUNCNAME[1]:-}" == "__orca_run_prompt_command_array" || "$BASH_COMMAND" == "__orca_run_prompt_command_array" ]]; then
      return 0
    fi
    [[ -z "\${__orca_in_legacy_prompt_wrapper:-}" || -n "\${__orca_dispatching_user_prompt_command:-}" ]] || return 0
    if [[ -n "\${__orca_in_prompt_command:-}" && "$BASH_COMMAND" == "__orca_in_debug_capture=1" ]]; then
      return 0
    fi
  fi
  case "\${FUNCNAME[1]:-}" in __orca_osc133_*|__orca_prompt_mark|__orca_restore_prompt_status) return 0 ;; esac
  case "$BASH_COMMAND" in __orca_osc133_precmd|__orca_osc133_prompt_done|__orca_prompt_mark) return 0 ;; esac
  __orca_run_user_debug_trap
  [[ -z "\${__orca_in_prompt_command:-}" ]] || return 0
  [[ -z "\${__orca_in_command:-}" ]] || return 0
  # The startup hook publishes its own command start after echoing the submitted line.
  case "$BASH_COMMAND" in __orca_run_startup_command|__orca_in_startup_command=1) return 0 ;; esac
  [[ -z "\${__orca_in_startup_command:-}" ]] || return 0
  # functrace subshells (e.g. PS0 $(...)) inherit this trap but cannot set __orca_in_command here.
  (( BASH_SUBSHELL == 0 )) || return 0
  # DEBUG runs per simple command; chained traps may reenter for the same foreground command.
  printf "\\033]133;C\\007"
  __orca_in_command=1
}
${BASH_PROMPT_COMMAND_COMPOSITION_BLOCK}
# Capture $? before the user's PROMPT_COMMAND chain mutates it.
__orca_prepend_prompt_command "__orca_osc133_precmd"
# Mark readiness after user prompt setup without rerunning startup files.
if [[ -n "$__orca_ready_marker" ]]; then
  # Once: the host strips only the first marker, so later ones would reach the terminal.
  __orca_prompt_mark() {
    [[ -n "\${__orca_ready_marker:-}" ]] || return 0
    __orca_ready_marker=""
    printf "${SHELL_READY_MARKER_ESCAPED}"
  }
  __orca_append_prompt_command "__orca_prompt_mark"
fi
__orca_append_prompt_command '__orca_in_debug_capture=1; __orca_prompt_had_functrace=""; if [[ -o functrace ]]; then __orca_prompt_had_functrace=1; set +T; fi; __orca_outer_debug_trap_spec="$(trap -p DEBUG)"; [[ -z "$__orca_prompt_had_functrace" ]] || set -T; unset __orca_prompt_had_functrace __orca_in_debug_capture'
__orca_append_prompt_command "__orca_osc133_prompt_done"
${getBashStartupCommandPromptBlock()}
# WSL: \`exit\` reports its status so the host can tell the shell's own exit from the distro
# stopping. Ctrl-D, signals and a terminate never run it. A user's own \`exit\` function or alias stays.
if [[ -n "\${WSL_DISTRO_NAME:-}" ]] && ! declare -F exit >/dev/null && ! alias exit >/dev/null 2>&1; then
${POSIX_WSL_SHELL_EXIT_FUNCTION}
  function exit { __orca_wsl_exit "$@"; }
fi
__orca_had_functrace=""
[[ -o functrace ]] && __orca_had_functrace=1
set +T
__orca_debug_trap_spec="$(trap -p DEBUG)"
[[ -z "$__orca_had_functrace" ]] || set -T
if [[ -n "$__orca_debug_trap_spec" && "$__orca_debug_trap_spec" != "trap -- '__orca_osc133_preexec' DEBUG" ]]; then
  __orca_debug_trap_command="\${__orca_debug_trap_spec#trap -- }"
  __orca_debug_trap_command="\${__orca_debug_trap_command% DEBUG}"
  eval "__orca_user_debug_trap=$__orca_debug_trap_command"
fi
unset __orca_debug_trap_spec __orca_debug_trap_command __orca_had_functrace
unset -f __orca_normalize_prompt_command_part __orca_normalize_prompt_command __orca_prepend_prompt_command __orca_append_prompt_command
unset __orca_prompt_command_normalized
# Arm DEBUG after wrapper setup to avoid fake foreground C/D events before the first prompt.
__orca_initial_prompt=1
trap '__orca_osc133_preexec' DEBUG
unset __orca_initializing_wrapper
`;
}

// trees/p66319/src/main/wsl/filesystem/wsl-shell-cwd-report.ts
var SH_WSL_ENV_FILE = `# Orca WSL bridge sh ENV: restore the user's ENV, then report the folder (OSC 7) at each prompt.
if [ -n "\${ORCA_WSL_USER_ENV:-}" ]; then
  ENV=$ORCA_WSL_USER_ENV
  unset ORCA_WSL_USER_ENV
  # The shell expands ENV's value before reading it; a here-document does the same without
  # parsing the user's quotes as shell syntax.
  eval "IFS= read -r __orca_user_env <<__ORCA_USER_ENV_EOF
$ENV
__ORCA_USER_ENV_EOF
"
  if [ -r "$__orca_user_env" ]; then
    . "$__orca_user_env"
  fi
  unset __orca_user_env
else
  unset ENV ORCA_WSL_USER_ENV
fi
if [ -n "\${WSL_DISTRO_NAME:-}" ]; then
  __orca_wsl_cwd_report() {
    LC_ALL=C
    __orca_p=$PWD
    __orca_e=
    while [ -n "$__orca_p" ]; do
      __orca_r=\${__orca_p#?}
      __orca_c=\${__orca_p%"$__orca_r"}
      __orca_p=$__orca_r
      case $__orca_c in
        [A-Za-z0-9/._~-]) __orca_e=$__orca_e$__orca_c ;;
        *) __orca_e=$__orca_e$(printf '%%%02X' $(( $(printf '%d' "'$__orca_c") & 255 ))) ;;
      esac
    done
    printf '\\033]7;file://%s\\007' "$__orca_e"
  }
  case $PS1 in
    *__orca_wsl_cwd_report*) ;;
    *)
      if [ -n "\${BASH_VERSION:-}" ] || [ -n "\${BB_ASH_VERSION:-}" ]; then
        PS1='\\[$(__orca_wsl_cwd_report)\\]'"$PS1"
      else
        PS1='$(__orca_wsl_cwd_report)'"$PS1"
      fi
      ;;
  esac
  # \`exit\` reports its status (see the bash rcfile). Only bash has $BASHPID to skip a subshell's
  # exit; as sh it is in POSIX mode, where \`exit\` can't be a function, so an alias calls it.
  if [ -n "\${BASH_VERSION:-}" ] && ! alias exit >/dev/null 2>&1; then
${POSIX_WSL_SHELL_EXIT_FUNCTION.replace(/^/gm, "  ")}
    alias exit=__orca_wsl_exit
  fi
fi
`;

// trees/p66319/src/main/providers/local-pty/local-pty-shell-ready-wrapper-fileset.ts
function getLocalShellReadyWrapperPaths(root) {
  const zshDir = `${root}/zsh`;
  return [
    `${zshDir}/.zshenv`,
    `${zshDir}/${ZSH_WRAPPER_DIR_MARKER_FILE}`,
    `${root}/bash/rcfile`,
    getFishVendorConfSnippetPath(root),
    `${root}/sh/env`
  ];
}
function getLocalZshWrapperSpec() {
  return {
    headerLabel: "Orca zsh shell-ready wrapper",
    readyMarkerEscaped: SHELL_READY_MARKER_ESCAPED,
    osc133CommandMarkers: true,
    startupCommandDelivery: true,
    overlayRestoreComment: "# Why: ~/.zshrc can export the user's default OpenCode config after spawn.",
    restores: {
      managedWslCli: true,
      agentTeamsPath: true,
      remoteCliBinDir: false,
      codexHome: true
    }
  };
}
function buildLocalShellReadyWrapperFiles(root) {
  const [zshEnvPath, zshMarkerPath, bashRcfilePath, , shEnvPath] = getLocalShellReadyWrapperPaths(root);
  return [
    [zshEnvPath, buildZshStartupHook(getLocalZshWrapperSpec())],
    [zshMarkerPath, ZSH_WRAPPER_DIR_MARKER_CONTENT],
    [bashRcfilePath, getBashShellReadyRcfileContent()],
    buildFishVendorConfWrapperFile(root),
    // Only a WSL bridge sh/dash/ash pane points ENV here.
    [shEnvPath, SH_WSL_ENV_FILE]
  ];
}

// trees/p66319/src/main/providers/local-pty/local-pty-shell-ready-wrapper-root.ts
var import_node_os = require("node:os");
var import_node_path5 = require("node:path");
var import_node_fs3 = require("node:fs");

// trees/p66319/src/main/pty/shell-startup/shell-wrapper-content-address.ts
var import_node_crypto = require("node:crypto");
var import_node_path4 = require("node:path");
var HASH_PROBE_ROOT = "/__orca_shell_wrapper_root__";
var ROOT_HASH_LENGTH = 16;
var WRAPPER_ROOT_LEAF = "shell-ready";
function resolveShellWrapperRoot(baseDir, build) {
  const digest = (0, import_node_crypto.createHash)("sha256");
  for (const [path, content] of build(HASH_PROBE_ROOT)) {
    digest.update(path.slice(HASH_PROBE_ROOT.length));
    digest.update("\0");
    digest.update(content);
    digest.update("\0");
  }
  return (0, import_node_path4.join)(baseDir, digest.digest("hex").slice(0, ROOT_HASH_LENGTH), WRAPPER_ROOT_LEAF);
}

// trees/p66319/src/main/providers/local-pty/local-pty-shell-ready-wrapper-root.ts
function getShellReadyWrapperBaseDir() {
  const userDataPath = process.env.ORCA_USER_DATA_PATH;
  return userDataPath ? (0, import_node_path5.join)(userDataPath, "shell-wrappers") : (0, import_node_path5.join)((0, import_node_os.tmpdir)(), "orca-shell-wrappers");
}
var cachedShellReadyWrapperRoot = null;
function getShellReadyWrapperRoot() {
  const baseDir = getShellReadyWrapperBaseDir();
  if (cachedShellReadyWrapperRoot?.baseDir !== baseDir) {
    cachedShellReadyWrapperRoot = {
      baseDir,
      root: resolveShellWrapperRoot(baseDir, buildLocalShellReadyWrapperFiles)
    };
  }
  return cachedShellReadyWrapperRoot.root;
}
function getRequiredShellReadyWrapperPaths(root = getShellReadyWrapperRoot()) {
  return getLocalShellReadyWrapperPaths(root);
}
function shellReadyWrappersExist(root = getShellReadyWrapperRoot()) {
  return getRequiredShellReadyWrapperPaths(root).every((path) => {
    try {
      return (0, import_node_fs3.statSync)(path).size > 0;
    } catch {
      return false;
    }
  });
}

// trees/p66319/src/main/providers/local-pty/local-pty-shell-ready-wrapper-generation.ts
function ensureShellReadyWrappersAt(root = getShellReadyWrapperRoot()) {
  if (!shellReadyWrappersExist(root)) {
    const written = writeShellWrapperFiles(buildLocalShellReadyWrapperFiles(root), "[shell-ready]");
    if (!written || !shellReadyWrappersExist(root)) {
      return false;
    }
  }
  return true;
}

// trees/p66319/src/main/providers/local-pty/local-pty-shell-ready.ts
function getBashWrapperLaunchArgs() {
  return shellReadyWrappersExist() ? ["--rcfile", `${getShellReadyWrapperRoot()}/bash/rcfile`] : null;
}

// trees/p66319/src/shared/shell/wsl/wsl-guest-root-marker.ts
var LAUNCH_WINDOW_BYTES = 64 * 1024;
function wslGuestRootMarkerCommand(procRoot = "/proc") {
  return `{ _orca_root_start() { _orca_start=\${20-}; }; _orca_start=; IFS= read -r _orca_boot < ${procRoot}/sys/kernel/random/boot_id && IFS= read -r _orca_stat < ${procRoot}/$$/stat && _orca_root_start \${_orca_stat##*") "} && [ -n "$_orca_start" ] && printf '\\033]777;orca-wsl-root:%s:%s:%s\\007' "$$" "$_orca_boot" "$_orca_start"; true; } 2>/dev/null`;
}
var WSL_GUEST_ROOT_MARKER_COMMAND = wslGuestRootMarkerCommand();

// trees/p66319/src/main/providers/shell-launch/windows/shell-args.ts
var CMD_EXE_COMMAND_LINE_MAX_CHARS = 8191;
var STARTUP_COMMAND_TEXT_MAX_CHARS = 6e3;
var POWERSHELL_ENCODED_COMMAND_ARG_MAX_CHARS = 28400;
var CMD_UTF8_SETUP_COMMAND = "chcp 65001 > nul";
var ORCA_CODEX_LAUNCH_PREFLIGHT_CMD_QUOTE_ENV = "ORCA_CODEX_LAUNCH_PREFLIGHT_CMD_QUOTE";
var CMD_CODEX_LAUNCH_PREFLIGHT = `if defined ORCA_CODEX_LAUNCH_PREFLIGHT call %${ORCA_CODEX_LAUNCH_PREFLIGHT_CMD_QUOTE_ENV}%%ORCA_CODEX_LAUNCH_PREFLIGHT%%${ORCA_CODEX_LAUNCH_PREFLIGHT_CMD_QUOTE_ENV}% agent hooks prepare-codex > nul 2>&1`;
var GIT_BASH_UTF8_LOGIN_COMMAND = 'chcp.com 65001 >/dev/null 2>&1; exec "$BASH" --login -i';
function getGitBashLaunchCommand() {
  ensureShellReadyWrappersAt();
  const wrapperArgs = getBashWrapperLaunchArgs();
  if (!wrapperArgs) {
    return GIT_BASH_UTF8_LOGIN_COMMAND;
  }
  const bashArgs = [...wrapperArgs, "-i"].map((arg) => arg.startsWith("-") ? arg : quotePosixShell(arg.replace(/\\/g, "/"))).join(" ");
  return `chcp.com 65001 >/dev/null 2>&1; exec "$BASH" ${bashArgs}`;
}
function getCmdShellArgStartupCommand(command) {
  if (!command || command.length > STARTUP_COMMAND_TEXT_MAX_CHARS) {
    return null;
  }
  if (command.includes('"') || /[\r\n]/.test(command) || command.endsWith("\\")) {
    return null;
  }
  const commandArg = `${CMD_UTF8_SETUP_COMMAND} & ${command}`;
  if (commandArg.length > CMD_EXE_COMMAND_LINE_MAX_CHARS) {
    return null;
  }
  return command;
}
function getPowerShellRestoreCwdCommand(cwd) {
  return [
    "",
    `try { Set-Location -LiteralPath ${quoteStartupArg(cwd, "powershell")} -ErrorAction Stop } catch { Write-Warning "Failed to restore working directory: $_" }`
  ].join("\n");
}
function getPowerShellEncodedCommand(cwd, startupCommand) {
  const bootstrap = `${getPowerShellOsc133Bootstrap()}${getPowerShellRestoreCwdCommand(cwd)}`;
  if (!startupCommand || startupCommand.length > STARTUP_COMMAND_TEXT_MAX_CHARS) {
    return { encodedCommand: encodePowerShellCommand(bootstrap) };
  }
  const command = `${bootstrap}
${getPowerShellOsc133StartupCommandMark()}
${startupCommand}`;
  const encodedCommand = encodePowerShellCommand(command);
  if (encodedCommand.length > POWERSHELL_ENCODED_COMMAND_ARG_MAX_CHARS) {
    return { encodedCommand: encodePowerShellCommand(bootstrap) };
  }
  return {
    encodedCommand,
    startupCommandDeliveredInShellArgs: true
  };
}
function buildWslShellArgs(cwd, distro) {
  ensureShellReadyWrappersAt();
  const setupCommand = [
    buildWslPaneCdCommand(cwd),
    'export PATH="$HOME/.local/bin:$PATH"',
    // Before any user startup file: the PTY owner binds this guest root to its live terminal.
    WSL_GUEST_ROOT_MARKER_COMMAND,
    buildWslInteractiveLoginShellCommand()
  ].join(" && ");
  return buildWslExecArgs(distro, ["sh", "-c", setupCommand]);
}
function resolveWindowsShellLaunchArgs(shellPath, cwd, defaultCwd, wslContext, startupCommand, codexLaunchPreflightCommand) {
  const shellBasename = import_node_path6.win32.basename(shellPath).toLowerCase();
  const nativeCwd = msysDrivePathToWindows(cwd);
  if (shellBasename === "cmd.exe") {
    const shellArgStartupCommand = getCmdShellArgStartupCommand(startupCommand);
    const startupCommands = [
      CMD_UTF8_SETUP_COMMAND,
      ...codexLaunchPreflightCommand ? [CMD_CODEX_LAUNCH_PREFLIGHT] : [],
      ...shellArgStartupCommand ? [shellArgStartupCommand] : []
    ];
    return {
      shellArgs: ["/K", startupCommands.join(" & ")],
      ...shellArgStartupCommand ? { startupCommandDeliveredInShellArgs: true } : {},
      effectiveCwd: nativeCwd,
      validationCwd: nativeCwd
    };
  }
  if (shellBasename === "powershell.exe" || shellBasename === "pwsh.exe") {
    const powerShellCommand = getPowerShellEncodedCommand(nativeCwd, startupCommand);
    return {
      shellArgs: ["-NoLogo", "-NoExit", "-EncodedCommand", powerShellCommand.encodedCommand],
      ...powerShellCommand.startupCommandDeliveredInShellArgs ? { startupCommandDeliveredInShellArgs: true } : {},
      effectiveCwd: nativeCwd,
      validationCwd: nativeCwd
    };
  }
  if (isWindowsGitBashShellPath(shellPath)) {
    return {
      shellArgs: ["-c", getGitBashLaunchCommand()],
      effectiveCwd: nativeCwd,
      validationCwd: nativeCwd
    };
  }
  if (shellBasename === "wsl.exe") {
    const wslInfo = parseWslPath(cwd);
    if (wslInfo) {
      return {
        shellArgs: buildWslShellArgs(wslInfo.linuxPath, wslInfo.distro),
        effectiveCwd: defaultCwd,
        validationCwd: cwd
      };
    }
    if (wslContext?.treatPosixCwdAsWsl && cwd.startsWith("/")) {
      return {
        shellArgs: buildWslShellArgs(cwd, wslContext.distro),
        effectiveCwd: defaultCwd,
        validationCwd: toWindowsWslPath(cwd, wslContext.distro)
      };
    }
    const driveMatch = nativeCwd.replace(/\\/g, "/").match(/^([A-Za-z]):\/?(.*)$/);
    return {
      shellArgs: buildWslShellArgs(
        driveMatch ? `${driveMatch[1]}:\\${driveMatch[2]}` : null,
        wslContext?.distro
      ),
      effectiveCwd: defaultCwd,
      validationCwd: nativeCwd
    };
  }
  return {
    shellArgs: [],
    effectiveCwd: nativeCwd,
    validationCwd: nativeCwd
  };
}

// trees/p66319/src/main/providers/shell-launch/windows/powershell-executable.ts
var import_node_fs4 = require("node:fs");
var import_node_path10 = require("node:path");

// trees/p66319/src/main/providers/shell-launch/windows/pwsh-install-candidates.ts
var import_node_os2 = require("node:os");
var import_node_path9 = require("node:path");

// trees/p66319/src/shared/shell/launch/windows-environment-expansion.ts
function expandWindowsEnvironmentVariables(value, env) {
  let keysByLowerName;
  const lookup = (name) => {
    const exact = env[name];
    if (typeof exact === "string") {
      return exact;
    }
    if (!keysByLowerName) {
      keysByLowerName = /* @__PURE__ */ new Map();
      for (const [key2, candidate] of Object.entries(env)) {
        const lower = key2.toLowerCase();
        if (typeof candidate === "string" && !keysByLowerName.has(lower)) {
          keysByLowerName.set(lower, key2);
        }
      }
    }
    const key = keysByLowerName.get(name.toLowerCase());
    return key ? env[key] : void 0;
  };
  let expanded = "";
  let copiedUntil = 0;
  let open2 = value.indexOf("%");
  while (open2 !== -1) {
    const close = value.indexOf("%", open2 + 1);
    if (close === -1) {
      break;
    }
    const replacement = close > open2 + 1 ? lookup(value.slice(open2 + 1, close)) : void 0;
    if (replacement === void 0) {
      open2 = close;
      continue;
    }
    expanded += value.slice(copiedUntil, open2) + replacement;
    copiedUntil = close + 1;
    open2 = value.indexOf("%", copiedUntil);
  }
  return copiedUntil === 0 ? value : expanded + value.slice(copiedUntil);
}

// trees/p66319/src/main/windows/windows-native-registry.ts
var import_node_path8 = require("node:path");

// trees/p66319/src/shared/remote-runtime/orcad-distribution/orcad-artifacts.ts
var ORCAD_WINDOWS_REGISTRY_FILENAME = "windows-registry.node";
var ORCAD_SERVER_TARGET_FILENAME = ".server-target";
var ORCAD_NODE_RUNTIME_MARKER_FILENAME = ".runtime-node";
var ORCAD_NODE_PTY_DIR = "node_modules/node-pty";
var ORCAD_CLI_ENTRY_FILENAME = "out/cli/index.js";
var ORCAD_CLI_PACKAGE_FILENAME = "out/package.json";
var ORCAD_NODE_PTY_JS_ARTIFACTS = [
  "package.json",
  "lib/conpty_console_list_agent.js",
  "lib/eventEmitter2.js",
  "lib/index.js",
  "lib/interfaces.js",
  "lib/shared/conout.js",
  "lib/terminal.js",
  "lib/types.js",
  "lib/unixTerminal.js",
  "lib/utils.js",
  "lib/windowsConoutConnection.js",
  "lib/windowsPtyAgent.js",
  "lib/windowsTerminal.js",
  "lib/worker/conoutSocketWorker.js"
].map((file) => `${ORCAD_NODE_PTY_DIR}/${file}`);
var ORCAD_PARCEL_WATCHER_ENTRY = "node_modules/@parcel/watcher/index.js";
var ORCAD_PARCEL_WATCHER_NATIVE = "node_modules/@parcel/watcher/watcher.node";
var ORCAD_EMOJI_SHORTCODE_DATASET = "node_modules/emojibase-data/en/shortcodes/emojibase.json";
var ORCAD_LAUNCHER_FILENAME = "orcad.js";
var ORCAD_SERVER_ENTRY_FILENAME = "orcad-server.js";
var ORCAD_FOREIGN_SQLITE_READER_ENTRY = "foreign-sqlite-reader-entry.js";
var ORCAD_PORT_SCAN_COMMAND_WORKER_ENTRY = "port-scan-command-worker-entry.js";
var ORCAD_SESSION_SCANNER_SERVICE_ENTRY = "session-scanner-service-entry.js";
var ORCAD_SESSION_SEARCH_WORKER_ENTRY = "session-search-worker-entry.js";
var ORCAD_COMPUTER_SIDECAR_ENTRY = "computer-sidecar.js";
var ORCAD_COMPUTER_USE_RUNTIME_ARTIFACTS = [
  "computer-use-linux/runtime.py",
  "computer-use-windows/runtime.ps1"
];
var ORCAD_RIPGREP_LICENSE_ARTIFACTS = [
  "ripgrep/licenses/JEMALLOC-COPYING",
  "ripgrep/licenses/LICENSE-MIT",
  "ripgrep/licenses/LLVM-LIBUNWIND-LICENSE.TXT",
  "ripgrep/licenses/MUSL-COPYRIGHT",
  "ripgrep/licenses/PCRE2-LICENCE.md",
  "ripgrep/licenses/README.md",
  "ripgrep/licenses/RUST-CRATE-NOTICES.txt",
  "ripgrep/licenses/SLJIT-LICENSE",
  "ripgrep/licenses/UNLICENSE"
];
var ORCAD_NATIVE_CHAT_VISUALS_ARTIFACTS = [
  "native-chat-visuals/.claude-plugin/plugin.json",
  "native-chat-visuals/skills/orca-chat-visuals/SKILL.md"
];
var ORCAD_MOBILE_WEB_DIR = "out/mobile-web";
var ORCAD_MOBILE_WEB_MANIFEST = `${ORCAD_MOBILE_WEB_DIR}/manifest.json`;
var ORCAD_ARTIFACTS = [
  { filename: ORCAD_CLI_ENTRY_FILENAME },
  { filename: ORCAD_CLI_PACKAGE_FILENAME },
  { filename: ORCAD_LAUNCHER_FILENAME },
  { filename: ORCAD_SERVER_ENTRY_FILENAME },
  // Forked so a native @parcel/watcher fault kills the child, not the server.
  { filename: "parcel-watcher-process-entry.js" },
  // Forked so PTYs outlive the runtime process; its absence makes every restart destructive.
  { filename: "daemon-entry.js" },
  { filename: "runtime-environment-store-worker-entry.js" },
  { filename: "profile-state-writer-worker-entry.js" },
  { filename: "profile-state-backup-worker-entry.js" },
  { filename: "command-path-directory-worker-entry.js" },
  // Worker thread that reads other apps' SQLite (the OpenCode binder and history) off the event loop.
  { filename: ORCAD_FOREIGN_SQLITE_READER_ENTRY },
  { filename: "journal-sql-worker-entry.js" },
  { filename: "journal-sql-reader-entry.js" },
  // Terminal agent identity SQL runs in this worker thread, off the hook server's loop.
  { filename: "agent-identity-worker-entry.js" },
  // Bot stores' SQL (items) runs in this worker thread, off the event loop.
  { filename: "bots-db-worker-entry.js" },
  // Codex launch trust grants edit configs and the ownership ledger in this worker thread.
  { filename: "codex-project-trust-worker-entry.js" },
  { filename: "codex-history-disk-usage-worker-entry.js" },
  { filename: "codex-account-copies-worker-entry.js" },
  // Routine GitHub cache saves commit in this worker thread, off the event loop.
  { filename: "github-cache-writer-worker-entry.js" },
  { filename: "codex-rollout-history-references-worker-entry.js" },
  // Orchestration read queries (connector worker activity) run in this worker thread, off the event loop.
  { filename: "orchestration-reader-entry.js" },
  { filename: ORCAD_PORT_SCAN_COMMAND_WORKER_ENTRY },
  // Forked so transcript parsing stays off the server's event loop.
  { filename: ORCAD_SESSION_SCANNER_SERVICE_ENTRY },
  // Forked so a stalled WSL UNC syscall can be killed without pinning libuv threads.
  { filename: "wsl-transcript-fs-process-entry.js" },
  // Session search queries run in a worker thread, also off the event loop.
  { filename: ORCAD_SESSION_SEARCH_WORKER_ENTRY },
  // Account worker threads keep CLI probes and Claude setup off the event loop.
  { filename: "worker-thread-child-process-entry.js" },
  { filename: "claude-profile-setup-worker-entry.js" },
  // Claude fork and rewind copy a transcript in a worker thread, off the event loop.
  { filename: "claude-conversation-fork-worker-entry.js" },
  // Stats & Usage scans this host's agent transcripts in a worker thread, off the event loop.
  { filename: "usage-scan-worker-entry.js" },
  { filename: "workspace-space-scan-worker-entry.js" },
  // Dictation loads the recognizer named by orca serve (#31174).
  { filename: "stt-worker.js" },
  // Reads a Drive PDF's text off the event loop for `orca drive read`.
  { filename: "google-pdf-text-worker-entry.js" },
  // Lists sites with cookies in a source browser profile off the event loop.
  { filename: "browser-cookie-source-sites-worker-entry.js" },
  // The forked computer sidecar finds platform runtimes beside itself (#31777).
  { filename: ORCAD_COMPUTER_SIDECAR_ENTRY },
  ...ORCAD_COMPUTER_USE_RUNTIME_ARTIFACTS.map((filename) => ({ filename })),
  // Target-specific even when the JavaScript bundle is shared across packaged slots.
  { filename: ORCAD_SERVER_TARGET_FILENAME },
  // orcad never depends on a host runtime or host-installed native module.
  { filename: ORCAD_NODE_RUNTIME_MARKER_FILENAME },
  { filename: ORCAD_PARCEL_WATCHER_ENTRY },
  { filename: ORCAD_PARCEL_WATCHER_NATIVE },
  { filename: ORCAD_EMOJI_SHORTCODE_DATASET },
  ...ORCAD_NODE_PTY_JS_ARTIFACTS.map((filename) => ({ filename })),
  ...ORCAD_RIPGREP_LICENSE_ARTIFACTS.map((filename) => ({ filename })),
  ...ORCAD_NATIVE_CHAT_VISUALS_ARTIFACTS.map((filename) => ({ filename })),
  // Missing page suppresses mobileWeb.bundle.v1, leaving paired phones without a page.
  { filename: ORCAD_MOBILE_WEB_MANIFEST }
];

// trees/p66319/src/shared/runtime/bun-compiled-executable.ts
var BUN_VIRTUAL_PATH_RE = /^(?:\/\$bunfs\/|(?:\\\\\?\\)?[A-Za-z]:[\\/](?:~BUN|\$bunfs)[\\/])/i;
function isBunVirtualPath(scriptPath) {
  return typeof scriptPath === "string" && BUN_VIRTUAL_PATH_RE.test(scriptPath);
}
function readBunMain() {
  return typeof Bun !== "undefined" && typeof Bun.main === "string" ? Bun.main : void 0;
}
function isBunCompiledExecutable(scriptPath) {
  if (!("bun" in process.versions)) {
    return false;
  }
  if (scriptPath !== void 0) {
    return isBunVirtualPath(scriptPath);
  }
  return isBunVirtualPath(process.argv[1]) || isBunVirtualPath(readBunMain());
}

// trees/p66319/src/shared/runtime/install-sibling-require.ts
var import_node_module = require("node:module");
var import_node_path7 = require("node:path");

// trees/p66319/src/shared/runtime/desktop-bun-aot-runtime.ts
var ORCA_APP_RESOURCES_PATH_ENV = "ORCA_APP_RESOURCES_PATH";

// trees/p66319/src/shared/runtime/install-sibling-require.ts
function compiledSiblingBaseDir() {
  const resourcesDir = process.env[ORCA_APP_RESOURCES_PATH_ENV]?.trim();
  if (resourcesDir && (0, import_node_path7.isAbsolute)(resourcesDir)) {
    return resourcesDir;
  }
  return (0, import_node_path7.dirname)(process.execPath);
}
function installSiblingDir(fallbackDir) {
  return isBunCompiledExecutable() ? compiledSiblingBaseDir() : fallbackDir;
}
function installSiblingRequire(fallbackFilename) {
  return (0, import_node_module.createRequire)(
    isBunCompiledExecutable() ? (0, import_node_path7.join)(compiledSiblingBaseDir(), "package.json") : fallbackFilename
  );
}

// trees/p66319/src/main/windows/windows-native-registry.ts
var WINDOWS_REG_SZ = 1;
var WINDOWS_REG_EXPAND_SZ = 2;
var requireFromMain = installSiblingRequire(__filename);
var WINDOWS_REGISTRY_CONTRACT_VERSION = 2;
var HK = { CU: 2147483649, LM: 2147483650 };
function wrapStagedWindowsRegistry(raw) {
  const getKey = raw.getKey;
  if (typeof getKey !== "function" || raw.contractVersion !== WINDOWS_REGISTRY_CONTRACT_VERSION) {
    throw Object.assign(new Error(`Stale staged ${ORCAD_WINDOWS_REGISTRY_FILENAME}: rebuild it`), {
      code: "ERR_ORCA_STALE_NATIVE_ADDON"
    });
  }
  return {
    HK,
    getRegistryKey: (root, path) => {
      const values = getKey(root, path);
      if (!values) {
        return null;
      }
      const byName = /* @__PURE__ */ Object.create(null);
      for (const value of values) {
        byName[value.name] = value;
      }
      return byName;
    }
  };
}
var staged;
function isModuleNotFound(error2) {
  return error2 instanceof Error && "code" in error2 && error2.code === "MODULE_NOT_FOUND";
}
function loadStagedWindowsRegistry() {
  if (staged === void 0) {
    try {
      const path = (0, import_node_path8.join)(installSiblingDir(__dirname), ORCAD_WINDOWS_REGISTRY_FILENAME);
      staged = { registry: wrapStagedWindowsRegistry(requireFromMain(path)) };
    } catch (error2) {
      staged = isModuleNotFound(error2) ? { registry: null } : { error: error2 };
    }
  }
  if ("error" in staged) {
    throw staged.error;
  }
  return staged.registry;
}
function windowsRegistryAppRoots(moduleDir, resourcesPath) {
  const parts = moduleDir.split(/[\\/]/);
  const at = Math.max(parts.lastIndexOf("out"), parts.lastIndexOf("src"));
  const root = at > 0 ? parts.slice(0, at).join(import_node_path8.sep) || import_node_path8.sep : null;
  const asar = root !== null && /^app\.asar(?:\.unpacked)?$/.test((0, import_node_path8.basename)(root));
  return [
    ...resourcesPath ? [resourcesPath] : [],
    ...root ? [root] : [],
    ...root && asar ? [(0, import_node_path8.dirname)(root)] : []
  ];
}
function appResourcesPathFromEnv() {
  const resources = process.env[ORCA_APP_RESOURCES_PATH_ENV]?.trim();
  return resources && (0, import_node_path8.isAbsolute)(resources) ? resources : void 0;
}
function appRoots() {
  const resources = "resourcesPath" in process && typeof process.resourcesPath === "string" ? process.resourcesPath : appResourcesPathFromEnv();
  return windowsRegistryAppRoots(__dirname, resources);
}
function trustedWindowsRegistryPackagePath(resolved, roots) {
  for (const root of roots) {
    const fromRoot = (0, import_node_path8.relative)(root, resolved);
    if (fromRoot !== "" && !fromRoot.startsWith("..") && !(0, import_node_path8.isAbsolute)(fromRoot)) {
      return resolved;
    }
  }
  throw new Error(`refusing @orca/windows-registry outside the app: ${resolved}`);
}
var packaged;
function loadWindowsNativeRegistry() {
  const registry2 = loadStagedWindowsRegistry();
  if (registry2) {
    return registry2;
  }
  if (process.env.ORCA_ORCAD_SLOT_BUNDLE === "1" || isBunCompiledExecutable() && !appResourcesPathFromEnv()) {
    throw new Error(`This orcad slot is missing ${ORCAD_WINDOWS_REGISTRY_FILENAME}; reinstall it`);
  }
  if (!packaged) {
    const path = trustedWindowsRegistryPackagePath(
      requireFromMain.resolve("@orca/windows-registry"),
      appRoots()
    );
    packaged = requireFromMain(path);
  }
  return packaged;
}

// trees/p66319/src/main/providers/shell-launch/windows/pwsh-install-candidates.ts
var VERSION_DIRECTORY = /^(\d+)(-preview)?$/i;
var STORE_PACKAGE_DIRECTORY = /^Microsoft\.PowerShell(Preview)?_/i;
var PREVIEW_PATH = /[\\/]\d+-preview[\\/]|[\\/]Microsoft\.PowerShellPreview_|[\\/]pwsh-preview\.exe$/i;
function isPreviewPwshPath(candidate) {
  return PREVIEW_PATH.test(candidate);
}
function isWindowsAppExecutionAliasPath(candidate) {
  return /[\\/]Microsoft[\\/]WindowsApps[\\/]/i.test(import_node_path9.win32.normalize(candidate));
}
function readWindowsEnv(envs, names) {
  for (const env of envs) {
    for (const name of names) {
      const value = env[name];
      if (value) {
        return value;
      }
    }
  }
  return void 0;
}
function readWindowsPathValue(env) {
  return Object.keys(env).filter((name) => name.toLowerCase() === "path").map((name) => env[name]).filter((value) => Boolean(value)).join(import_node_path9.win32.delimiter);
}
function getPathExecutableCandidates(envs, executable) {
  const candidates = [];
  for (const env of envs) {
    for (const rawPart of readWindowsPathValue(env).split(import_node_path9.win32.delimiter)) {
      const dir = rawPart.trim().replace(/^"|"$/g, "");
      if (import_node_path9.win32.isAbsolute(dir)) {
        candidates.push(import_node_path9.win32.join(dir, executable));
      }
    }
  }
  return candidates;
}
function getPwshInstallRoots(envs) {
  const programFiles = [
    ["ProgramW6432", "PROGRAMW6432"],
    ["ProgramFiles", "PROGRAMFILES"],
    ["ProgramFiles(x86)", "PROGRAMFILES(X86)"]
  ].flatMap((names) => {
    const root = readWindowsEnv(envs, names);
    return root ? [import_node_path9.win32.join(root, "PowerShell")] : [];
  });
  const localAppData = readWindowsEnv(envs, ["LOCALAPPDATA", "LocalAppData"]);
  return {
    programFiles: [...new Set(programFiles)],
    perUser: localAppData ? import_node_path9.win32.join(localAppData, "Microsoft", "PowerShell") : void 0,
    windowsApps: localAppData ? import_node_path9.win32.join(localAppData, "Microsoft", "WindowsApps") : void 0
  };
}
function versionedCandidates(roots, listDirectory) {
  const installs = roots.flatMap(
    (root) => listDirectory(root).flatMap((name) => {
      const match = VERSION_DIRECTORY.exec(name);
      return match ? [{ major: Number(match[1]), path: import_node_path9.win32.join(root, name, "pwsh.exe") }] : [];
    })
  );
  installs.sort((a, b) => b.major - a.major);
  return installs.map((install) => install.path);
}
function storeCandidates(windowsApps, listDirectory) {
  if (!windowsApps) {
    return [];
  }
  const packageDirs = listDirectory(windowsApps).filter(
    (name) => STORE_PACKAGE_DIRECTORY.test(name)
  );
  return [
    import_node_path9.win32.join(windowsApps, "pwsh.exe"),
    ...packageDirs.flatMap((name) => [
      import_node_path9.win32.join(windowsApps, name, "pwsh.exe"),
      import_node_path9.win32.join(windowsApps, name, "pwsh-preview.exe")
    ])
  ];
}
function orderPwshCandidates(args) {
  const { envs, roots, listDirectory } = args;
  const home = readWindowsEnv(envs, ["USERPROFILE", "UserProfile"]) ?? (0, import_node_os2.homedir)();
  const expansionEnv = Object.assign({}, ...envs.toReversed());
  const appPaths = args.appPaths.map((value) => expandWindowsEnvironmentVariables(value.trim(), expansionEnv)).map((value) => value.replace(/^"|"$/g, "")).filter((value) => import_node_path9.win32.isAbsolute(value));
  const ordered = [
    ...versionedCandidates(roots.programFiles, listDirectory),
    ...versionedCandidates(roots.perUser ? [roots.perUser] : [], listDirectory),
    ...getPathExecutableCandidates(envs, "pwsh.exe"),
    ...appPaths,
    ...storeCandidates(roots.windowsApps, listDirectory),
    import_node_path9.win32.join(home, ".dotnet", "tools", "pwsh.exe"),
    import_node_path9.win32.join(home, "scoop", "apps", "pwsh", "current", "pwsh.exe")
  ];
  const seen = /* @__PURE__ */ new Set();
  const unique = ordered.map((candidate) => import_node_path9.win32.normalize(candidate)).filter((candidate) => {
    const key = candidate.toLowerCase();
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
  return [
    ...unique.filter((candidate) => !PREVIEW_PATH.test(candidate)),
    ...unique.filter((candidate) => PREVIEW_PATH.test(candidate))
  ];
}
var APP_PATHS_PWSH_KEY = "SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths\\pwsh.exe";
function readAppPathValues() {
  let registry2;
  try {
    registry2 = loadWindowsNativeRegistry();
  } catch {
    return [];
  }
  const values = [];
  for (const root of [registry2.HK.LM, registry2.HK.CU]) {
    try {
      const entry = registry2.getRegistryKey(root, APP_PATHS_PWSH_KEY)?.[""];
      if (entry && (entry.type === WINDOWS_REG_SZ || entry.type === WINDOWS_REG_EXPAND_SZ) && typeof entry.value === "string") {
        values.push(entry.value);
      }
    } catch {
    }
  }
  return values;
}
function getPwshSearchEnvs(options) {
  const env = options.env ?? process.env;
  return env === process.env ? [env] : [env, process.env];
}
function isLaunchablePwshTarget(candidate, target) {
  if (!target) {
    return false;
  }
  return target === candidate || import_node_path9.win32.isAbsolute(target) && import_node_path9.win32.basename(target).toLowerCase() === "pwsh.exe" && !isWindowsAppExecutionAliasPath(target);
}
function getWindowsPowerShellPath(env) {
  const systemRoot = readWindowsEnv([env], ["SystemRoot", "WINDIR", "windir"]) || "C:\\Windows";
  return import_node_path9.win32.join(systemRoot, "System32", "WindowsPowerShell", "v1.0", "powershell.exe");
}
function powerShellFamilyOf(shell) {
  const basename2 = import_node_path9.win32.basename(shell?.trim() ?? "").toLowerCase();
  if (basename2 === "pwsh" || basename2 === "pwsh.exe") {
    return "pwsh.exe";
  }
  return basename2 === "powershell" || basename2 === "powershell.exe" ? "powershell.exe" : null;
}
function prefersPwsh(family, implementation) {
  return family === "pwsh.exe" || implementation !== "powershell.exe";
}

// trees/p66319/src/main/providers/shell-launch/windows/powershell-executable.ts
function defaultIsRealExecutable(candidate) {
  if (isWindowsAppExecutionAliasPath(candidate)) {
    return false;
  }
  try {
    const info = (0, import_node_fs4.statSync)(candidate);
    return info.isFile() && info.size > 0;
  } catch {
    return false;
  }
}
function defaultResolveAppExecutionAlias(candidate) {
  try {
    return import_node_path10.win32.resolve(import_node_path10.win32.dirname(candidate), (0, import_node_fs4.readlinkSync)(candidate));
  } catch {
    return null;
  }
}
function defaultListDirectory(dir) {
  try {
    return (0, import_node_fs4.readdirSync)(dir);
  } catch {
    return [];
  }
}
function findPwsh(options) {
  const isRealExecutable = options.isRealExecutable ?? defaultIsRealExecutable;
  const resolveAlias = options.resolveAppExecutionAlias ?? defaultResolveAppExecutionAlias;
  const envs = getPwshSearchEnvs(options);
  const candidates = orderPwshCandidates({
    envs,
    roots: getPwshInstallRoots(envs),
    listDirectory: options.listDirectory ?? defaultListDirectory,
    appPaths: (options.readAppPaths ?? readAppPathValues)()
  });
  let firstPreview = null;
  for (const candidate of candidates) {
    const target = isWindowsAppExecutionAliasPath(candidate) ? resolveAlias(candidate) : candidate;
    if (isLaunchablePwshTarget(candidate, target) && isRealExecutable(target)) {
      const found = import_node_path10.win32.normalize(target);
      if (!isPreviewPwshPath(found)) {
        return found;
      }
      firstPreview ??= found;
    }
  }
  return firstPreview;
}
function getWindowsCmdPath(env = process.env) {
  const comspec = readWindowsEnv([env], ["ComSpec", "COMSPEC"]);
  if (comspec) {
    return comspec;
  }
  const systemRoot = readWindowsEnv([env], ["SystemRoot", "WINDIR", "windir"]) || "C:\\Windows";
  return import_node_path10.win32.join(systemRoot, "System32", "cmd.exe");
}
function resolveWindowsPowerShellExecutablePath(family, options = {}) {
  if ((options.platform ?? process.platform) !== "win32") {
    return null;
  }
  if (family === "pwsh.exe") {
    return findPwsh(options);
  }
  const inbox = getWindowsPowerShellPath(options.env ?? process.env);
  return (options.isRealExecutable ?? defaultIsRealExecutable)(inbox) ? inbox : null;
}
function resolveWindowsPowerShellLaunch(shell, implementation, options = {}) {
  const family = powerShellFamilyOf(shell);
  if ((options.platform ?? process.platform) !== "win32" || !family || !shell) {
    return null;
  }
  const trimmed = shell.trim();
  const given = import_node_path10.win32.isAbsolute(trimmed) && (options.isRealExecutable ?? defaultIsRealExecutable)(trimmed) ? import_node_path10.win32.normalize(trimmed) : null;
  if (family === "pwsh.exe" && given) {
    return given;
  }
  const pwsh = prefersPwsh(family, implementation) ? resolveWindowsPowerShellExecutablePath("pwsh.exe", options) : null;
  return pwsh ?? given ?? resolveWindowsPowerShellExecutablePath("powershell.exe", options);
}
function resolveWindowsPowerShellSpawnChain(requestedShell, options = {}) {
  const env = options.env ?? process.env;
  const chain = [];
  const seen = /* @__PURE__ */ new Set();
  const add = (candidate) => {
    if (!candidate) {
      return;
    }
    const normalized = import_node_path10.win32.normalize(candidate);
    const key = normalized.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      chain.push(normalized);
    }
  };
  const family = powerShellFamilyOf(requestedShell);
  if (family) {
    add(resolveWindowsPowerShellLaunch(requestedShell, family, options));
  }
  add(resolveWindowsPowerShellExecutablePath("powershell.exe", options));
  add(getWindowsCmdPath(env));
  return chain;
}

// trees/p66319/src/main/providers/shell-launch/windows/shell-fallback-chain.ts
var POWERSHELL_PLAIN_WORD = new RegExp(
  `^[^'"\`$@,${POWERSHELL_TYPOGRAPHIC_SINGLE_QUOTES}\u201C\u201D\u201E]+$`
);
var POWERSHELL_PLAIN_DOUBLE_QUOTED = /^[^"`$\u201C\u201D\u201E]+$/;
var CMD_BARE_WORD = /^[^\s"%^&|<>()]+$/;
function convertPowerShellStartupCommandToCmd(command) {
  if (command.length > CMD_EXE_COMMAND_LINE_MAX_CHARS || /[\r\n]/.test(stripSubmitTerminator(command))) {
    return null;
  }
  const callOperator = POWERSHELL_PROGRAM_CALL_OPERATOR.exec(command)?.[0] ?? "";
  const line = command.slice(callOperator.length);
  const tokenized = tokenizeStartupCommand(line, "powershell");
  if (!tokenized.ok || tokenized.tokens.length === 0) {
    return null;
  }
  const words2 = [];
  for (const [index, token] of tokenized.tokens.entries()) {
    const span = tokenized.spans[index];
    const raw = line.slice(span.start, span.end);
    const bare = raw === token && POWERSHELL_PLAIN_WORD.test(raw) && raw !== "--%";
    const literal2 = raw.startsWith("'") && raw === quotePowerShellLiteral(token);
    const doubleQuoted = callOperator !== "" && raw === `"${token}"` && POWERSHELL_PLAIN_DOUBLE_QUOTED.test(token);
    if (span.divergesFromShell || !(bare || doubleQuoted || literal2 && (index > 0 || callOperator))) {
      return null;
    }
    words2.push(CMD_BARE_WORD.test(token) ? token : quoteStartupArg(token, "cmd"));
  }
  const converted = words2.join(" ");
  return converted.length > CMD_EXE_COMMAND_LINE_MAX_CHARS ? null : converted;
}
function toAttempt(shellPath, cwd, defaultCwd, wslContext, startupCommand) {
  const resolved = resolveWindowsShellLaunchArgs(
    shellPath,
    cwd,
    defaultCwd,
    wslContext,
    startupCommand
  );
  return {
    shellPath,
    shellArgs: resolved.shellArgs,
    effectiveCwd: resolved.effectiveCwd,
    validationCwd: resolved.validationCwd,
    startupCommandDeliveredInShellArgs: resolved.startupCommandDeliveredInShellArgs === true
  };
}
function buildWindowsPowerShellSpawnAttempts(args) {
  const basename2 = import_node_path11.win32.basename(args.shellPath).toLowerCase();
  if (basename2 !== "pwsh.exe" && basename2 !== "powershell.exe") {
    return [];
  }
  const chain = resolveWindowsPowerShellSpawnChain(args.shellPath, args.resolveOptions);
  return chain.map((candidate) => {
    const cmdStartupCommand = args.startupCommand && import_node_path11.win32.basename(candidate).toLowerCase() === "cmd.exe" ? convertPowerShellStartupCommandToCmd(args.startupCommand) : null;
    const attempt = toAttempt(
      candidate,
      args.cwd,
      args.defaultCwd,
      args.wslContext,
      cmdStartupCommand ?? args.startupCommand
    );
    return cmdStartupCommand ? { ...attempt, startupCommand: cmdStartupCommand } : attempt;
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  buildAgentStartupPlan,
  buildWindowsPowerShellSpawnAttempts,
  createSequencedSetupAgentCommands,
  quotePowerShellLiteral,
  tokenizeStartupCommand
});
/*! Bundled license information:

smol-toml/dist/error.js:
smol-toml/dist/primitive.js:
smol-toml/dist/date.js:
smol-toml/dist/extract.js:
smol-toml/dist/util.js:
smol-toml/dist/struct.js:
smol-toml/dist/parse.js:
smol-toml/dist/stringify.js:
smol-toml/dist/index.js:
  (*!
   * Copyright (c) Squirrel Chat et al., All rights reserved.
   * SPDX-License-Identifier: BSD-3-Clause
   *
   * Redistribution and use in source and binary forms, with or without
   * modification, are permitted provided that the following conditions are met:
   *
   * 1. Redistributions of source code must retain the above copyright notice, this
   *    list of conditions and the following disclaimer.
   * 2. Redistributions in binary form must reproduce the above copyright notice,
   *    this list of conditions and the following disclaimer in the
   *    documentation and/or other materials provided with the distribution.
   * 3. Neither the name of the copyright holder nor the names of its contributors
   *    may be used to endorse or promote products derived from this software without
   *    specific prior written permission.
   *
   * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND
   * ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
   * WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
   * DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
   * FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
   * DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
   * SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
   * CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
   * OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
   * OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
   *)
*/
