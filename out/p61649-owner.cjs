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

// entries/owner.ts
var owner_exports = {};
__export(owner_exports, {
  acquireProfileStateMaintenance: () => acquireProfileStateMaintenance,
  currentLinuxBootStartedAtMs: () => currentLinuxBootStartedAtMs,
  parseDarwinPlatformUuid: () => parseDarwinPlatformUuid,
  peekProfileStateAccessMachineIdentity: () => peekProfileStateAccessMachineIdentity,
  profileStateAccessBootIdentity: () => profileStateAccessBootIdentity,
  profileStateAccessMachineIdentity: () => profileStateAccessMachineIdentity,
  profileStateAccessProcessIdentity: () => profileStateAccessProcessIdentity,
  profileStateAccessWrittenThisBoot: () => profileStateAccessWrittenThisBoot,
  seedProfileStateAccessMachineIdentity: () => seedProfileStateAccessMachineIdentity
});
module.exports = __toCommonJS(owner_exports);

// trees/p61649/src/main/persistence/profile-state/access/profile-state-access.ts
var import_node_fs10 = require("node:fs");
var import_node_path11 = require("node:path");

// trees/p61649/src/main/persistence/profile-state/access/profile-state-access-owner.ts
var import_node_crypto = require("node:crypto");
var import_node_fs9 = require("node:fs");
var import_node_os3 = require("node:os");
var import_node_path10 = require("node:path");

// trees/p61649/src/main/persistence/profile-state/access/profile-state-access-error.ts
var ProfileStateAccessError = class extends Error {
  code = "profile-state-access-refused";
  constructor(message) {
    super(message);
    this.name = "ProfileStateAccessError";
  }
};

// trees/p61649/src/shared/secure-storage/secure-file.ts
var import_node_fs2 = require("node:fs");

// trees/p61649/src/shared/file-write/windows-retry-file-operations.ts
var import_node_fs = require("node:fs");
var DEFAULT_ATTEMPTS = 6;
function renameFileWithWindowsRetry(source, target, isCurrent = () => true, attempts = DEFAULT_ATTEMPTS) {
  for (let attempt = 1; ; attempt++) {
    if (!isCurrent()) {
      return false;
    }
    try {
      (0, import_node_fs.renameSync)(source, target);
      return true;
    } catch (error) {
      if (!shouldRetryFileOperation(error, attempt, attempts)) {
        throw error;
      }
      sleepSync(attempt * 50);
    }
  }
}
function shouldRetryFileOperation(error, attempt, attempts = DEFAULT_ATTEMPTS) {
  return process.platform === "win32" && attempt < attempts && error instanceof Error && "code" in error && (error.code === "EPERM" || error.code === "EACCES" || error.code === "EBUSY");
}
var sleepBuffer = new Int32Array(new SharedArrayBuffer(4));
function sleepSync(ms) {
  Atomics.wait(sleepBuffer, 0, 0, ms);
}

// trees/p61649/src/shared/secure-storage/secure-path-hardening-cache.ts
var SECURE_PATH_HARDENING_CACHE_MAX_ENTRIES = 1024;
var SECURE_PATH_HARDENING_CACHE_KEY_MAX_BYTES = 64 * 1024;
var SECURE_PATH_HARDENING_CACHE_KEYS_MAX_BYTES = 512 * 1024;
var DEFAULT_HARDENING_CACHE_BOUNDS = {
  maxEntries: SECURE_PATH_HARDENING_CACHE_MAX_ENTRIES,
  maxKeyBytes: SECURE_PATH_HARDENING_CACHE_KEY_MAX_BYTES,
  maxTotalKeyBytes: SECURE_PATH_HARDENING_CACHE_KEYS_MAX_BYTES
};
var SecurePathHardeningCache = class {
  constructor(bounds) {
    this.bounds = bounds;
  }
  bounds;
  entries = /* @__PURE__ */ new Map();
  retainedKeyBytes = 0;
  get(path) {
    const retained = this.entries.get(path);
    if (!retained) {
      return void 0;
    }
    this.entries.delete(path);
    this.entries.set(path, retained);
    return retained.value;
  }
  set(path, value) {
    const keyBytes = Buffer.byteLength(path, "utf8");
    this.delete(path);
    if (keyBytes > this.bounds.maxKeyBytes || keyBytes > this.bounds.maxTotalKeyBytes || this.bounds.maxEntries <= 0) {
      return false;
    }
    while (this.entries.size >= this.bounds.maxEntries || this.retainedKeyBytes + keyBytes > this.bounds.maxTotalKeyBytes) {
      const oldest = this.entries.keys().next().value;
      if (oldest === void 0) {
        return false;
      }
      this.delete(oldest);
    }
    this.entries.set(path, { value, keyBytes });
    this.retainedKeyBytes += keyBytes;
    return true;
  }
  delete(path) {
    const retained = this.entries.get(path);
    if (!retained) {
      return;
    }
    this.entries.delete(path);
    this.retainedKeyBytes -= retained.keyBytes;
  }
  clear() {
    this.entries.clear();
    this.retainedKeyBytes = 0;
  }
  state() {
    return {
      entries: this.entries.size,
      keyBytes: this.retainedKeyBytes,
      paths: [...this.entries.keys()]
    };
  }
};

// trees/p61649/src/shared/secure-storage/secure-path-hardening-retry-budget.ts
var HARDENING_RETRY_CEILING_MS = 30 * 6e4;

// trees/p61649/src/shared/secure-storage/windows-security-addon.ts
var import_node_module2 = require("node:module");
var import_node_path2 = require("node:path");
var import_node_url = require("node:url");

// trees/p61649/src/shared/remote-runtime/orcad-distribution/orcad-artifacts.ts
var ORCAD_WINDOWS_PROCESS_TREE_FILENAME = "windows-process-tree.node";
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

// trees/p61649/src/shared/runtime/bun-compiled-executable.ts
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

// trees/p61649/src/shared/runtime/install-sibling-require.ts
var import_node_module = require("node:module");
var import_node_path = require("node:path");

// trees/p61649/src/shared/runtime/desktop-bun-aot-runtime.ts
var ORCA_APP_RESOURCES_PATH_ENV = "ORCA_APP_RESOURCES_PATH";

// trees/p61649/src/shared/runtime/install-sibling-require.ts
function compiledSiblingBaseDir() {
  const resourcesDir = process.env[ORCA_APP_RESOURCES_PATH_ENV]?.trim();
  if (resourcesDir && (0, import_node_path.isAbsolute)(resourcesDir)) {
    return resourcesDir;
  }
  return (0, import_node_path.dirname)(process.execPath);
}
function installSiblingDir(fallbackDir) {
  return isBunCompiledExecutable() ? compiledSiblingBaseDir() : fallbackDir;
}
function installSiblingRequire(fallbackFilename) {
  return (0, import_node_module.createRequire)(
    isBunCompiledExecutable() ? (0, import_node_path.join)(compiledSiblingBaseDir(), "package.json") : fallbackFilename
  );
}

// trees/p61649/src/shared/secure-storage/windows-security-addon.ts
var compiledExecutable = isBunCompiledExecutable();
var nativeLookupDirectory = compiledExecutable ? installSiblingDir((0, import_node_path2.dirname)(process.execPath)) : (0, import_node_path2.basename)(__dirname) === "secure-storage" && ((0, import_node_path2.basename)(__filename) === "windows-security-addon.ts" || (0, import_node_path2.basename)(__filename) === "windows-security-addon.js") ? (0, import_node_path2.join)(__dirname, "..") : __dirname;
var requireFromHere = (0, import_node_module2.createRequire)(
  compiledExecutable ? (0, import_node_path2.join)(nativeLookupDirectory, "package.json") : nativeLookupDirectory === __dirname ? __filename : new URL(`../${(0, import_node_path2.basename)(__filename)}`, (0, import_node_url.pathToFileURL)(__filename))
);

// trees/p61649/src/shared/secure-storage/secure-file.ts
var UNSUPPORTED_FSYNC_CODES = /* @__PURE__ */ new Set(["EINVAL", "ENOTSUP", "EOPNOTSUPP"]);
function isUnsupportedFsyncError(error) {
  const code = error instanceof Error && "code" in error ? error.code : void 0;
  return typeof code === "string" && UNSUPPORTED_FSYNC_CODES.has(code);
}
var hardenedPathsThisProcess = new SecurePathHardeningCache(
  DEFAULT_HARDENING_CACHE_BOUNDS
);
var hardenedDirectoryPathsThisProcess = new SecurePathHardeningCache(
  DEFAULT_HARDENING_CACHE_BOUNDS
);
function fsyncPathSync(path, flags, allowUnsupported = false) {
  const descriptor = (0, import_node_fs2.openSync)(path, flags);
  try {
    try {
      (0, import_node_fs2.fsyncSync)(descriptor);
    } catch (error) {
      if (allowUnsupported && isUnsupportedFsyncError(error)) {
        console.warn(
          `[secure-file] File sync unsupported for ${path}; continuing without flush:`,
          error
        );
        return;
      }
      throw error;
    }
  } finally {
    (0, import_node_fs2.closeSync)(descriptor);
  }
}
function fsyncFileSync(path, options = {}) {
  fsyncPathSync(path, process.platform === "win32" ? "r+" : "r", options.allowUnsupported);
}
function bestEffortFsyncDirectorySync(directory, options = {}) {
  if (process.platform === "win32") {
    return;
  }
  try {
    fsyncPathSync(directory, "r");
  } catch (error) {
    if (isUnsupportedFsyncError(error)) {
      return;
    }
    if (options.diagnoseOnly) {
      console.warn(`[secure-file] Directory sync failed after publishing to ${directory}:`, error);
      return;
    }
    throw error;
  }
}

// trees/p61649/src/main/filesystem/file-content-observation.ts
var import_node_async_hooks2 = require("node:async_hooks");

// trees/p61649/src/main/filesystem/concurrent-file-edit-guard.ts
var import_node_async_hooks = require("node:async_hooks");
var guards = new import_node_async_hooks.AsyncLocalStorage();

// trees/p61649/src/main/filesystem/file-content-observation.ts
var observations = new import_node_async_hooks2.AsyncLocalStorage();

// trees/p61649/src/shared/file-content/node-file-content-equality.ts
var NODE_FILE_CONTENT_COMPARE_CHUNK_BYTES = 64 * 1024;
var syncCompareProbe = Buffer.allocUnsafe(1);

// trees/p61649/src/main/daemon/endpoint/identity/daemon-process-inspection.ts
var import_node_child_process5 = require("node:child_process");
var import_node_util = require("node:util");

// trees/p61649/src/shared/process-observation/tables/ps-locale-environment.ts
function psLocaleEnvironment() {
  return process.platform === "darwin" ? { ...process.env, LC_ALL: "en_US.UTF-8" } : void 0;
}

// trees/p61649/src/shared/file-listing/directory-listing-budget.ts
var DIRECTORY_LISTING_MAX_RETAINED_BYTES = 8 * 1024 * 1024;

// trees/p61649/src/shared/process-observation/tables/process-table-snapshot.ts
var HOST_IS_DARWIN = typeof process !== "undefined" && process.platform === "darwin";
var PS_MAX_BUFFER_BYTES = 32 * 1024 * 1024;
var PROCESS_TABLE_SNAPSHOT_MAX_STALENESS_MS = 500;
var ProcessTableCaptureError = class extends Error {
  constructor(reason) {
    super(`process table unreadable: ${reason}`);
    this.reason = reason;
    this.name = "ProcessTableCaptureError";
  }
  reason;
  code = "process_table_unreadable";
};

// trees/p61649/src/shared/concurrency/deadline-settle-notifier.ts
function monotonicNow() {
  return performance.now();
}
var DEADLINE_PASSED = /* @__PURE__ */ Symbol("deadline");
function createSettleNotifier(promise) {
  const waiters = /* @__PURE__ */ new Set();
  let result;
  const settle = (settled) => {
    result = settled;
    for (const waiter of waiters) {
      waiter(settled);
    }
    waiters.clear();
  };
  promise.then(
    (value) => settle({ ok: true, value }),
    (error) => settle({ ok: false, error })
  );
  return (deadline) => result ? Promise.resolve(result) : new Promise((resolve) => {
    const waiter = (settled) => {
      clearTimeout(timer);
      resolve(settled);
    };
    waiters.add(waiter);
    const timer = setTimeout(
      () => {
        waiters.delete(waiter);
        resolve(DEADLINE_PASSED);
      },
      Math.max(0, deadline - monotonicNow())
    );
  });
}

// trees/p61649/src/shared/process-observation/darwin/darwin-terminal-names.ts
var VERIFIED_PTY_NAME_TTL_MS = 5 * 6e4;
var TDEV_COLUMN = /^([^\S\r\n]*\d+[^\S\r\n]+\d+[^\S\r\n]+-?\d+[^\S\r\n]+-?\d+[^\S\r\n]+\S+[^\S\r\n]+)(\S+)(?=[^\S\r\n]+\S)/;
var TDEV_COLUMNS = new RegExp(TDEV_COLUMN.source, "gm");

// trees/p61649/src/shared/process-observation/darwin/process-query-protocol.ts
var MAX_REQ_PAYLOAD = 64 * 1024;
var MAX_RESP_PAYLOAD = 32 * 1024 * 1024;

// trees/p61649/src/packages/process-host/src/windows-command-line.ts
function quoteWindows(value, escapePercent) {
  if (!(escapePercent ? /[\\"%]/ : /[\\"]/).test(value)) {
    return `"${value}"`;
  }
  let quoted = '"';
  let backslashes = 0;
  for (const char of value) {
    if (char === "\\") {
      backslashes += 1;
      continue;
    }
    if (char === '"') {
      quoted += `${"\\".repeat(backslashes * 2)}""`;
      backslashes = 0;
      continue;
    }
    if (escapePercent && char === "%") {
      quoted += `${"\\".repeat(backslashes * 2)}"^%"`;
      backslashes = 0;
      continue;
    }
    quoted += `${"\\".repeat(backslashes)}${char}`;
    backslashes = 0;
  }
  return `${quoted}${"\\".repeat(backslashes * 2)}"`;
}
function quoteWindowsArgumentLikeLibuv(value) {
  if (value === "") {
    return '""';
  }
  if (!/[ \t"]/.test(value)) {
    return value;
  }
  if (!/["\\]/.test(value)) {
    return `"${value}"`;
  }
  let quoted = '"';
  let backslashes = 0;
  for (const char of value) {
    if (char === "\\") {
      backslashes += 1;
      continue;
    }
    quoted += char === '"' ? `${"\\".repeat(backslashes * 2 + 1)}"` : `${"\\".repeat(backslashes)}${char}`;
    backslashes = 0;
  }
  return `${quoted}${"\\".repeat(backslashes * 2)}"`;
}
var CMD_ACTIVE_OR_NON_ASCII = /[^!-~]|[&|<>^%!(),;=]/;
function quoteWindowsCmdArgument(value) {
  const quotes = value.split('"').length - 1;
  if (quotes > 0 && quotes % 2 === 0 && !CMD_ACTIVE_OR_NON_ASCII.test(value)) {
    return quoteWindowsArgumentLikeLibuv(value);
  }
  return quoteWindows(value, true);
}
var WindowsCmdLineBreakError = class extends Error {
  constructor() {
    super("cmd.exe cannot receive an argument containing a line break");
    this.name = "WindowsCmdLineBreakError";
  }
};
function validateWindowsCmdArguments(values) {
  for (const value of values) {
    if (/[\r\n]/.test(value)) {
      throw new WindowsCmdLineBreakError();
    }
  }
}
function buildWindowsCmdShimCommandLine(program, args) {
  validateWindowsCmdArguments([program, ...args]);
  const inner = [program, ...args].map(quoteWindowsCmdArgument).join(" ");
  return `/d /v:off /s /c "${inner}"`;
}
var CMD_INTERPRETED_EXTENSIONS = [".cmd", ".bat"];
function isCmdInterpretedProgram(program) {
  const lower = program.toLowerCase();
  return CMD_INTERPRETED_EXTENSIONS.some((extension) => lower.endsWith(extension));
}

// trees/p61649/src/packages/process-host/src/windows-cmd-shim-resolution.ts
var import_node_fs3 = require("node:fs");
var import_node_path4 = require("node:path");

// trees/p61649/src/packages/process-host/src/windows-cmd-shim-parser.ts
var import_node_path3 = require("node:path");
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
var UNSAFE_SHIM_PATH = /[%^&|<>":\r\n]/;
function isPlainRelativePath(spelled) {
  return !UNSAFE_SHIM_PATH.test(spelled) && !import_node_path3.win32.isAbsolute(spelled);
}
function canonicalize(contents) {
  return contents.replace(/^\uFEFF/, "").split(/\r?\n/).map((line) => line.trim()).filter((line) => line.length > 0).join("\n");
}
function parseWindowsCmdShim(contents) {
  const canonical = canonicalize(contents);
  const prog = NPM_PROG_NODE_SHIM.exec(canonical)?.groups;
  if (prog?.script) {
    return isPlainRelativePath(prog.script) ? { kind: "node", script: prog.script } : null;
  }
  const branched = BRANCHED_NODE_SHIM.exec(canonical)?.groups;
  if (branched?.script) {
    if (branched.script !== branched.scriptElse || !isPlainRelativePath(branched.script)) {
      return null;
    }
    const nodePath = branched.nodePath;
    if (nodePath === void 0) {
      return { kind: "node", script: branched.script };
    }
    if (nodePath.includes("%") || branched.nodePathElse !== `${nodePath};%NODE_PATH%`) {
      return null;
    }
    return { kind: "node", script: branched.script, nodePathPrefix: nodePath };
  }
  for (const pattern of [NPM_DIRECT_SHIM, PNPM_DIRECT_SHIM]) {
    const target = pattern.exec(canonical)?.groups?.target;
    if (target) {
      return isPlainRelativePath(target) ? { kind: "direct", target } : null;
    }
  }
  return null;
}

// trees/p61649/src/packages/process-host/src/windows-cmd-shim-resolution.ts
var DISABLE_FLAG = "ORCA_DISABLE_CMD_SHIM_RESOLUTION";
var MAX_SHIM_BYTES = 64 * 1024;
var DIRECT_TARGET_EXTENSIONS = [".exe", ".com"];
var parseCache = /* @__PURE__ */ new Map();
var PARSE_CACHE_LIMIT = 256;
var nodeCache = /* @__PURE__ */ new Map();
var NODE_CACHE_LIMIT = 256;
function statFile(path) {
  try {
    const stats = (0, import_node_fs3.statSync)(path);
    return stats.isFile() ? stats : null;
  } catch {
    return null;
  }
}
function storeParsedShim(program, stats, parsed) {
  if (parseCache.size >= PARSE_CACHE_LIMIT) {
    parseCache.clear();
  }
  parseCache.set(program, { mtimeMs: stats.mtimeMs, size: stats.size, parsed });
  return parsed;
}
function readParsedShim(program) {
  const stats = statFile(program);
  if (!stats || stats.size > MAX_SHIM_BYTES) {
    return null;
  }
  const cached = parseCache.get(program);
  if (cached && cached.mtimeMs === stats.mtimeMs && cached.size === stats.size) {
    return cached.parsed;
  }
  let contents;
  try {
    contents = (0, import_node_fs3.readFileSync)(program, "utf8");
  } catch {
    return null;
  }
  return storeParsedShim(program, stats, parseWindowsCmdShim(contents));
}
function firstEnvKey(env, name) {
  const lower = name.toLowerCase();
  let winner;
  for (const key of Object.keys(env)) {
    if (key.toLowerCase() === lower && env[key] !== void 0) {
      if (winner === void 0 || key < winner) {
        winner = key;
      }
    }
  }
  return winner;
}
var DEFAULT_PATHEXT = ".COM;.EXE;.BAT;.CMD;.VBS;.VBE;.JS;.JSE;.WSF;.WSH;.MSC";
function shimNodeLookupInputs(directory, env) {
  const pathKey = firstEnvKey(env, "PATH");
  const pathValue = (pathKey ? env[pathKey] : void 0) ?? "";
  const pathExtKey = firstEnvKey(env, "PATHEXT");
  const pathExtValue = (pathExtKey ? env[pathExtKey] : void 0) || DEFAULT_PATHEXT;
  return { pathValue, pathExtValue, key: `${directory}
${pathValue}
${pathExtValue}` };
}
function parsePathextExtensions(pathExtValue) {
  return pathExtValue.split(";").map((extension) => extension.trim().toLowerCase()).filter((extension) => extension.startsWith("."));
}
function absoluteWindowsPathEntries(pathValue) {
  const entries = [];
  for (const entry of pathValue.split(";")) {
    const trimmed = entry.trim().replace(/^"(.*)"$/, "$1");
    if (trimmed && import_node_path4.win32.isAbsolute(trimmed)) {
      entries.push(trimmed);
    }
  }
  return entries;
}
function storeNodeCache(key, resolved) {
  if (nodeCache.size >= NODE_CACHE_LIMIT) {
    nodeCache.clear();
  }
  nodeCache.set(key, resolved);
  return resolved;
}
function resolveShimNode(directory, env) {
  const { pathValue, pathExtValue, key } = shimNodeLookupInputs(directory, env);
  const cached = nodeCache.get(key);
  if (cached !== void 0 && (cached === null || statFile(cached))) {
    return cached;
  }
  return storeNodeCache(key, probeShimNode(directory, pathValue, pathExtValue));
}
function probeShimNode(directory, pathValue, pathExtValue) {
  const sibling = import_node_path4.win32.join(directory, "node.exe");
  if (statFile(sibling)) {
    return sibling;
  }
  const extensions = parsePathextExtensions(pathExtValue);
  for (const entry of absoluteWindowsPathEntries(pathValue)) {
    for (const extension of extensions) {
      const candidate = import_node_path4.win32.join(entry, `node${extension}`);
      if (!statFile(candidate)) {
        continue;
      }
      return extension === ".exe" ? candidate : null;
    }
  }
  return null;
}
function withNodePath(env, prefix) {
  const key = firstEnvKey(env, "NODE_PATH") ?? "NODE_PATH";
  const existing = env[key];
  return { ...env, [key]: existing ? `${prefix};${existing}` : prefix };
}
function isShimResolutionDisabled(env) {
  const disableKey = firstEnvKey(env, DISABLE_FLAG);
  return Boolean(disableKey && env[disableKey]);
}
function hasDirectTargetExtension(target) {
  const lower = target.toLowerCase();
  return DIRECT_TARGET_EXTENSIONS.some((extension) => lower.endsWith(extension));
}
function resolveWindowsCmdShim(program, env) {
  if (isShimResolutionDisabled(env) || !import_node_path4.win32.isAbsolute(program)) {
    return null;
  }
  const parsed = readParsedShim(program);
  if (!parsed) {
    return null;
  }
  const directory = import_node_path4.win32.dirname(program);
  if (parsed.kind === "direct") {
    const target = import_node_path4.win32.resolve(directory, parsed.target);
    if (!hasDirectTargetExtension(target)) {
      return null;
    }
    return statFile(target) ? { program: target, prefixArgs: [] } : null;
  }
  const script = import_node_path4.win32.resolve(directory, parsed.script);
  if (!statFile(script)) {
    return null;
  }
  const node = resolveShimNode(directory, env);
  if (!node) {
    return null;
  }
  return {
    program: node,
    prefixArgs: [script],
    ...parsed.nodePathPrefix ? { env: withNodePath(env, parsed.nodePathPrefix) } : {}
  };
}

// trees/p61649/src/packages/process-host/src/native-executable-resolution.ts
var import_node_fs4 = require("node:fs");
var import_promises = require("node:fs/promises");
var import_node_path5 = require("node:path");
var NATIVE_LOOKUP = /* @__PURE__ */ Symbol("native lookup required");
function stamp(stats) {
  return [stats.dev, stats.ino, stats.size, stats.mtimeMs, stats.ctimeMs, stats.mode].join(":");
}
function statFailure(error) {
  return error && typeof error === "object" && "code" in error && (error.code === "ENOENT" || error.code === "ENOTDIR") ? null : NATIVE_LOOKUP;
}
function probeSync(file) {
  let stats;
  try {
    stats = (0, import_node_fs4.statSync)(file);
  } catch (error) {
    return statFailure(error);
  }
  if (!stats.isFile()) {
    return NATIVE_LOOKUP;
  }
  try {
    (0, import_node_fs4.accessSync)(file, import_node_fs4.constants.X_OK);
    return stamp(stats);
  } catch {
    return NATIVE_LOOKUP;
  }
}
async function probeAsync(file) {
  let stats;
  try {
    stats = await (0, import_promises.stat)(file);
  } catch (error) {
    return statFailure(error);
  }
  if (!stats.isFile()) {
    return NATIVE_LOOKUP;
  }
  try {
    await (0, import_promises.access)(file, import_node_fs4.constants.X_OK);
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
    return this.platform === "darwin" && program.length > 0 && !program.includes("/") && !program.includes("\0") && typeof path === "string" && path.length > 0 && path.split(":").every((entry) => import_node_path5.posix.isAbsolute(entry)) ? JSON.stringify([program, path]) : null;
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

// trees/p61649/src/packages/process-host/src/windows-path-executable.ts
var import_node_fs5 = require("node:fs");
var import_node_path8 = require("node:path");

// trees/p61649/src/packages/process-host/src/windows-path-probe-async.ts
var import_promises2 = require("node:fs/promises");
var import_node_path7 = require("node:path");

// trees/p61649/src/packages/process-host/src/windows-system-binary.ts
var import_node_path6 = require("node:path");
var WINDOWS_DRIVE_PREFIX = /^[a-z]:[\\/]/i;
function readCaseInsensitiveEnv(env, lowerKey) {
  if (!env) {
    return void 0;
  }
  for (const [key, value] of Object.entries(env)) {
    if (key.toLowerCase() === lowerKey && typeof value === "string") {
      const trimmed = value.trim();
      if (trimmed) {
        return trimmed;
      }
    }
  }
  return void 0;
}
function driveRootedOrUndefined(value) {
  const trimmed = value?.trim();
  return trimmed && WINDOWS_DRIVE_PREFIX.test(trimmed) ? trimmed : void 0;
}
function windowsSystemRoot(env = process.env, fallbackEnv) {
  return driveRootedOrUndefined(readCaseInsensitiveEnv(env, "systemroot")) ?? driveRootedOrUndefined(readCaseInsensitiveEnv(env, "windir")) ?? driveRootedOrUndefined(readCaseInsensitiveEnv(fallbackEnv, "systemroot")) ?? driveRootedOrUndefined(readCaseInsensitiveEnv(fallbackEnv, "windir")) ?? "C:\\Windows";
}
function windowsComSpec(env = process.env, fallbackEnv) {
  const candidate = readCaseInsensitiveEnv(env, "comspec") ?? readCaseInsensitiveEnv(fallbackEnv, "comspec");
  if (candidate && WINDOWS_DRIVE_PREFIX.test(candidate)) {
    return candidate;
  }
  return import_node_path6.win32.join(windowsSystemRoot(env, fallbackEnv), "System32", "cmd.exe");
}
function windowsPowerShellPath(env = process.env) {
  return import_node_path6.win32.join(
    windowsSystemRoot(env),
    "System32",
    "WindowsPowerShell",
    "v1.0",
    "powershell.exe"
  );
}
function windowsSystem32Binary(fileName, env = process.env) {
  return import_node_path6.win32.join(windowsSystemRoot(env), "System32", fileName);
}

// trees/p61649/src/packages/process-host/src/windows-path-probe-async.ts
var MAX_STALLED_DIRECTORY_PROBES = 2;
function normalizeWindowsDirKey(dir) {
  const normalized = import_node_path7.win32.normalize(dir).replace(/[\\/]+$/, "").toLowerCase();
  return normalized || dir.toLowerCase();
}
function searchWindowsPathDirectories(pathValue, env) {
  const dirs = [];
  const seen = /* @__PURE__ */ new Set();
  for (const rawEntry of pathValue.split(";")) {
    const trimmed = rawEntry.trim().replace(/^"(.*)"$/, "$1");
    if (!trimmed || !import_node_path7.win32.isAbsolute(trimmed)) {
      continue;
    }
    const key = normalizeWindowsDirKey(trimmed);
    if (!seen.has(key)) {
      seen.add(key);
      dirs.push(trimmed);
    }
  }
  const system32Dir = import_node_path7.win32.join(windowsSystemRoot(env), "System32");
  if (!seen.has(normalizeWindowsDirKey(system32Dir))) {
    dirs.push(system32Dir);
  }
  return dirs;
}
var stalledDirectories = /* @__PURE__ */ new Set();
var activeDirectoryProbes = /* @__PURE__ */ new Map();
var slotWaiters = [];
async function defaultIsFileAsync(filePath) {
  try {
    return (await (0, import_promises2.stat)(filePath)).isFile();
  } catch (error) {
    const code = error instanceof Error && "code" in error ? error.code : void 0;
    if (code === "ENOENT" || code === "ENOTDIR") {
      return false;
    }
    try {
      return !(await (0, import_promises2.lstat)(filePath)).isDirectory();
    } catch {
      return false;
    }
  }
}
async function probeCandidateAsync(filePath, dirKey, isFile, probeTimeoutMs) {
  while (true) {
    if (stalledDirectories.has(dirKey)) {
      return "timeout";
    }
    const active = activeDirectoryProbes.get(dirKey);
    if (active) {
      await active;
      continue;
    }
    if (stalledDirectories.size >= MAX_STALLED_DIRECTORY_PROBES) {
      return "timeout";
    }
    if (activeDirectoryProbes.size + stalledDirectories.size >= MAX_STALLED_DIRECTORY_PROBES) {
      await new Promise((resolve) => {
        slotWaiters.push(resolve);
      });
      if (activeDirectoryProbes.has(dirKey) || stalledDirectories.has(dirKey) || stalledDirectories.size >= MAX_STALLED_DIRECTORY_PROBES) {
        slotWaiters.shift()?.();
      }
      continue;
    }
    break;
  }
  let releaseGate;
  const gate2 = new Promise((resolve) => {
    releaseGate = resolve;
  });
  activeDirectoryProbes.set(dirKey, gate2);
  let timer;
  try {
    let probePromise;
    try {
      probePromise = Promise.resolve(isFile(filePath));
    } catch {
      return "missing";
    }
    return await new Promise((resolve) => {
      let settled = false;
      const finish = (outcome) => {
        if (settled) {
          return;
        }
        settled = true;
        clearTimeout(timer);
        resolve(outcome);
      };
      timer = setTimeout(() => {
        stalledDirectories.add(dirKey);
        const clearStalled = () => {
          stalledDirectories.delete(dirKey);
          slotWaiters.shift()?.();
        };
        void probePromise.then(clearStalled, clearStalled);
        finish("timeout");
      }, probeTimeoutMs);
      timer.unref?.();
      probePromise.then(
        (exists) => finish(exists ? "found" : "missing"),
        () => finish("missing")
      );
    });
  } finally {
    clearTimeout(timer);
    activeDirectoryProbes.delete(dirKey);
    releaseGate();
    slotWaiters.shift()?.();
  }
}

// trees/p61649/src/packages/process-host/src/windows-path-executable.ts
var LIBUV_WINDOWS_EXTENSIONS = [".com", ".exe"];
var CMD_SHIM_EXTENSIONS = [".cmd", ".bat"];
var CACHE_LIMIT = 256;
var POSITIVE_CACHE_TTL_MS = 5e3;
var NEGATIVE_CACHE_TTL_MS = 5e3;
var DEFAULT_PROBE_TIMEOUT_MS = 3e3;
var executableCache = /* @__PURE__ */ new Map();
var inFlightAsync = /* @__PURE__ */ new Map();
var cacheGeneration = 0;
function pruneExecutableCache(now) {
  for (const [key, entry] of executableCache) {
    if (now >= entry.expiresAt) {
      executableCache.delete(key);
    }
  }
  if (executableCache.size >= CACHE_LIMIT) {
    executableCache.clear();
  }
}
function firstEnvKey2(env, name) {
  const lower = name.toLowerCase();
  return Object.keys(env).find((key) => key.toLowerCase() === lower && env[key] !== void 0);
}
function resolveEffectivePathValue(env) {
  const pathKey = firstEnvKey2(env, "PATH");
  const fallbackPathKey = pathKey ? void 0 : firstEnvKey2(process.env, "PATH");
  return (pathKey ? env[pathKey] : fallbackPathKey ? process.env[fallbackPathKey] : void 0) ?? "";
}
function storeExecutableCache(cacheKey, resolved, now) {
  if (executableCache.size >= CACHE_LIMIT) {
    pruneExecutableCache(now);
  }
  executableCache.set(cacheKey, {
    resolved,
    expiresAt: now + (resolved !== null ? POSITIVE_CACHE_TTL_MS : NEGATIVE_CACHE_TTL_MS)
  });
}
function defaultIsFile(filePath) {
  try {
    return (0, import_node_fs5.statSync)(filePath).isFile();
  } catch (error) {
    const code = error instanceof Error && "code" in error ? error.code : void 0;
    if (code === "ENOENT" || code === "ENOTDIR") {
      return false;
    }
    try {
      return !(0, import_node_fs5.lstatSync)(filePath).isDirectory();
    } catch {
      return false;
    }
  }
}
function isBareWindowsExecutable(program) {
  return program.length > 0 && !program.includes("/") && !program.includes("\\") && !program.includes(":") && !program.includes("\0");
}
function candidateNames(program) {
  const lower = program.toLowerCase();
  if ([...LIBUV_WINDOWS_EXTENSIONS, ...CMD_SHIM_EXTENSIONS].some((ext) => lower.endsWith(ext))) {
    return [program];
  }
  return LIBUV_WINDOWS_EXTENSIONS.map((ext) => `${program}${ext}`);
}
function probeWindowsPath(program, pathValue, env, isFile) {
  const names = candidateNames(program);
  for (const dir of searchWindowsPathDirectories(pathValue, env)) {
    for (const name of names) {
      const candidate = import_node_path8.win32.join(dir, name);
      if (isFile(candidate)) {
        return candidate;
      }
    }
  }
  return null;
}
async function probeWindowsPathAsync(program, pathValue, env, isFile, probeTimeoutMs) {
  const names = candidateNames(program);
  let timedOut = false;
  for (const dir of searchWindowsPathDirectories(pathValue, env)) {
    const dirKey = normalizeWindowsDirKey(dir);
    for (const name of names) {
      const candidate = import_node_path8.win32.join(dir, name);
      const outcome = await probeCandidateAsync(candidate, dirKey, isFile, probeTimeoutMs);
      if (outcome === "found") {
        return { resolved: candidate, timedOut };
      }
      if (outcome === "timeout") {
        timedOut = true;
        break;
      }
    }
  }
  return { resolved: null, timedOut };
}
function resolveWindowsPathExecutableIfPresent(program, env = process.env, platform = process.platform, isFile = defaultIsFile, options) {
  if (platform !== "win32" || !isBareWindowsExecutable(program)) {
    return program;
  }
  const pathValue = resolveEffectivePathValue(env);
  const systemRootValue = windowsSystemRoot(env);
  const useCache = options?.cache ?? isFile === defaultIsFile;
  const now = useCache ? options?.now ? options.now() : Date.now() : 0;
  const cacheKey = useCache ? `${program}\0${pathValue}\0${systemRootValue}` : "";
  if (useCache) {
    const cached = executableCache.get(cacheKey);
    if (cached !== void 0) {
      if (now < cached.expiresAt) {
        if (cached.resolved === null) {
          return null;
        }
        if (isFile(cached.resolved)) {
          return cached.resolved;
        }
      }
      executableCache.delete(cacheKey);
    }
  }
  const resolved = probeWindowsPath(program, pathValue, env, isFile);
  if (useCache) {
    cacheGeneration += 1;
    storeExecutableCache(cacheKey, resolved, now);
  }
  return resolved;
}
function resolveWindowsPathExecutable(program, env = process.env, platform = process.platform, isFile = defaultIsFile, options) {
  const resolved = resolveWindowsPathExecutableIfPresent(program, env, platform, isFile, options);
  return resolved ?? windowsSystem32Binary(program, env);
}
async function resolveWindowsPathExecutableDetailedAsync(program, env = process.env, platform = process.platform, isFile = defaultIsFileAsync, options) {
  if (platform !== "win32" || !isBareWindowsExecutable(program)) {
    return { resolved: program, timedOut: false };
  }
  const pathValue = resolveEffectivePathValue(env);
  const systemRootValue = windowsSystemRoot(env);
  const useCache = options?.cache ?? isFile === defaultIsFileAsync;
  const now = useCache ? options?.now ? options.now() : Date.now() : 0;
  const cacheKey = useCache ? `${program}\0${pathValue}\0${systemRootValue}` : "";
  const probeTimeoutMs = options?.probeTimeoutMs ?? DEFAULT_PROBE_TIMEOUT_MS;
  if (useCache) {
    const pending = inFlightAsync.get(cacheKey);
    if (pending) {
      return pending;
    }
  }
  const startGeneration = cacheGeneration;
  const run = async () => {
    if (useCache) {
      const cached = executableCache.get(cacheKey);
      if (cached !== void 0) {
        if (now < cached.expiresAt) {
          if (cached.resolved === null) {
            return { resolved: null, timedOut: false };
          }
          const cachedDirKey = normalizeWindowsDirKey(import_node_path8.win32.dirname(cached.resolved));
          const outcome = await probeCandidateAsync(
            cached.resolved,
            cachedDirKey,
            isFile,
            probeTimeoutMs
          );
          if (outcome === "found") {
            return { resolved: cached.resolved, timedOut: false };
          }
          if (outcome === "timeout") {
            return { resolved: cached.resolved, timedOut: true };
          }
        }
        if (cacheGeneration === startGeneration && executableCache.get(cacheKey) === cached) {
          executableCache.delete(cacheKey);
        }
      }
    }
    const result = await probeWindowsPathAsync(program, pathValue, env, isFile, probeTimeoutMs);
    if (useCache && !result.timedOut && cacheGeneration === startGeneration) {
      storeExecutableCache(cacheKey, result.resolved, now);
    }
    return result;
  };
  const promise = run();
  if (useCache) {
    inFlightAsync.set(cacheKey, promise);
    const cleanup = () => {
      if (inFlightAsync.get(cacheKey) === promise) {
        inFlightAsync.delete(cacheKey);
      }
    };
    void promise.then(cleanup, cleanup);
  }
  return promise;
}
async function resolveWindowsPathExecutableIfPresentAsync(...args) {
  return (await resolveWindowsPathExecutableDetailedAsync(...args)).resolved;
}
async function resolveWindowsPathExecutableAsync(...args) {
  return await resolveWindowsPathExecutableIfPresentAsync(...args) ?? windowsSystem32Binary(args[0], args[1]);
}

// trees/p61649/src/packages/process-host/src/wsl-distro-allowlist.ts
var WSL_DISTRO_ALLOWLIST_ENV = "ORCA_INTERNAL_WSL_DISTRO_ALLOWLIST";
var WSL_DISTRO_NOT_ALLOWLISTED_CODE = "ORCA_WSL_DISTRO_NOT_ALLOWLISTED";
var EXEMPT_FLAGS = /* @__PURE__ */ new Set([
  "-l",
  "--list",
  "-v",
  "--verbose",
  "-q",
  "--quiet",
  "--running",
  "--all",
  "-o",
  "--online",
  "--status",
  "--version",
  "--help"
]);
var DISTRO_FLAGS = /* @__PURE__ */ new Set([
  "-d",
  "--distribution",
  "--distribution-id",
  "-t",
  "--terminate",
  "--unregister"
]);
var VALUE_FLAGS = /* @__PURE__ */ new Set(["-u", "--user", "--cd", "--shell-type"]);
var COMMAND_START = /* @__PURE__ */ new Set(["--exec", "-e", "--"]);
var DISTRO_NAME = /^[A-Za-z0-9._-]+$/;
var parsedFor;
var parsedAllowlist = null;
var warnedMalformed = false;
function parseWslDistroAllowlist(value) {
  const names = value.split(",").map((name) => name.trim());
  if (names.some((name) => !DISTRO_NAME.test(name))) {
    return null;
  }
  return new Set(names.map((name) => name.toLowerCase()));
}
function isWslProgram(program) {
  const base = program.slice(Math.max(program.lastIndexOf("/"), program.lastIndexOf("\\")) + 1);
  const lower = base.toLowerCase();
  return lower === "wsl" || lower === "wsl.exe";
}
function refusalReason(args, allowlist) {
  const targets = [];
  let exemptOnly = true;
  for (let index = 0; index < args.length; index++) {
    const arg = args[index];
    if (COMMAND_START.has(arg) || !arg.startsWith("-")) {
      exemptOnly = false;
      break;
    }
    if (DISTRO_FLAGS.has(arg)) {
      exemptOnly = false;
      const name = args[index + 1];
      targets.push(arg === "--distribution-id" ? "" : name ?? "");
      index++;
      continue;
    }
    if (arg === "--shutdown") {
      return "wsl --shutdown stops every distro";
    }
    if (VALUE_FLAGS.has(arg)) {
      index++;
    }
    if (!EXEMPT_FLAGS.has(arg)) {
      exemptOnly = false;
    }
  }
  if (exemptOnly) {
    return null;
  }
  if (allowlist === null) {
    return `${WSL_DISTRO_ALLOWLIST_ENV} is malformed, so no distro is allowed`;
  }
  if (targets.length === 0) {
    return "the call does not name a distro";
  }
  const refused = targets.find((name) => !allowlist.has(name.toLowerCase()));
  return refused === void 0 ? null : `distro "${refused}" is not on the allowlist`;
}
function readAllowlist(value) {
  if (parsedFor !== value) {
    parsedFor = value;
    parsedAllowlist = parseWslDistroAllowlist(value);
    if (parsedAllowlist === null && !warnedMalformed) {
      warnedMalformed = true;
      console.warn(
        `[process-host] ${WSL_DISTRO_ALLOWLIST_ENV} is malformed; refusing every WSL distro exec`
      );
    }
  }
  return parsedAllowlist;
}
function assertWslDistroAllowed(program, args) {
  const value = process.env[WSL_DISTRO_ALLOWLIST_ENV];
  if (value === void 0) {
    return;
  }
  if (!isWslProgram(program)) {
    return;
  }
  const argv = typeof args === "string" ? args.split(/\s+/).filter(Boolean) : args;
  const reason = refusalReason(argv, readAllowlist(value));
  if (reason !== null) {
    throw Object.assign(new Error(`WSL exec refused: ${reason}`), {
      code: WSL_DISTRO_NOT_ALLOWLISTED_CODE
    });
  }
}

// trees/p61649/src/packages/process-host/src/wsl-not-installed-latch.ts
var WSL_NOT_INSTALLED_CODE = "ENOENT";
var wslNotInstalled = false;
function isWslProgram2(program) {
  const base = program.slice(Math.max(program.lastIndexOf("/"), program.lastIndexOf("\\")) + 1);
  const lower = base.toLowerCase();
  return lower === "wsl" || lower === "wsl.exe";
}
function assertWslNotLatchedAbsent(program) {
  if (wslNotInstalled && isWslProgram2(program)) {
    throw Object.assign(new Error("wsl.exe not spawned: WSL is not installed"), {
      code: WSL_NOT_INSTALLED_CODE
    });
  }
}

// trees/p61649/src/packages/process-host/src/spawn-resolution.ts
function resolveSpawn(spec, platform) {
  const args = spec.args ?? [];
  assertWslNotLatchedAbsent(spec.program);
  assertWslDistroAllowed(spec.program, args);
  const base = {
    cwd: spec.cwd,
    env: spec.env,
    stdio: spec.stdio ?? ["pipe", "pipe", "pipe"],
    serialization: spec.serialization,
    // GUI-subsystem parents otherwise spawn visible consoles that steal foreground input.
    windowsHide: true,
    detached: spec.detached,
    windowsVerbatimArguments: spec.windowsVerbatimArguments,
    // shell:true loses argument escaping and disables windowsHide.
    shell: false,
    ...spec.terminationBarrier && platform !== "win32" ? { detached: true } : {}
  };
  const program = resolveWindowsPathExecutable(spec.program, spec.env ?? process.env, platform);
  if (platform !== "win32" || !isCmdInterpretedProgram(program)) {
    return { file: program, args, options: base };
  }
  const shim = resolveWindowsCmdShim(program, spec.env ?? process.env);
  if (shim) {
    return {
      file: shim.program,
      args: [...shim.prefixArgs, ...args],
      options: {
        ...base,
        ...shim.env ? { env: shim.env } : {},
        // Node must quote argv normally after replacing the caller-owned cmd line.
        windowsVerbatimArguments: void 0
      }
    };
  }
  const comSpec = windowsComSpec(spec.env ?? process.env, process.env);
  return {
    file: comSpec,
    args: [buildWindowsCmdShimCommandLine(program, args)],
    options: { ...base, windowsVerbatimArguments: true }
  };
}

// trees/p61649/src/packages/process-host/src/spawn-observer.ts
var import_node_fs6 = require("node:fs");
var syncSpawnBoundary;
var observer = null;
var E2E_SPAWN_LOG_ENV = "ORCA_E2E_SPAWN_LOG";
var E2E_USER_DATA_DIR_ENV = "ORCA_E2E_USER_DATA_DIR";
function e2eSpawnLog() {
  return process.env[E2E_USER_DATA_DIR_ENV] && process.env[E2E_SPAWN_LOG_ENV] || void 0;
}
function notifySpawnObserver(command, args, blockMs) {
  observer?.(command, args, blockMs);
  const log = e2eSpawnLog();
  if (log) {
    try {
      const limit = Error.stackTraceLimit;
      Error.stackTraceLimit = 60;
      const raw = new Error("spawn-log caller").stack ?? "";
      Error.stackTraceLimit = limit;
      const stack = raw.split("\n").slice(2).map((line) => line.trim()).filter((line) => !/\((node:|<anonymous>)|^at (new Promise|process\.)/.test(line)).slice(0, 30);
      (0, import_node_fs6.appendFileSync)(log, `${JSON.stringify({ file: command, args, at: Date.now(), stack })}
`);
    } catch {
    }
  }
}
function hasSpawnObserver() {
  return observer !== null || e2eSpawnLog() !== void 0;
}

// trees/p61649/src/packages/process-host/src/native-process-spawn.ts
var import_node_child_process = require("node:child_process");
var import_node_os = require("node:os");
function eligible(options) {
  const stdio = options.stdio;
  return !options.shell && options.uid === void 0 && options.gid === void 0 && (stdio === void 0 || typeof stdio === "string" || stdio.every(
    (value) => value == null || typeof value === "number" || value === "pipe" || value === "ignore" || value === "inherit" || value === "overlapped"
  ));
}
function spawnFailure(error) {
  return error instanceof Error && "syscall" in error && typeof error.syscall === "string" && /^spawn(?:Sync)?(?: |$)/.test(error.syscall);
}
var CHROMIUM_UI_THREAD_NICE = -8;
function dropInheritedNiceBoost(pid) {
  if (process.platform !== "linux" || !pid) {
    return;
  }
  try {
    if ((0, import_node_os.getPriority)(pid) === CHROMIUM_UI_THREAD_NICE) {
      (0, import_node_os.setPriority)(pid, import_node_os.constants.priority.PRIORITY_NORMAL);
    }
  } catch {
  }
}
function spawnNativeProcess(program, args, options, selection, observe) {
  let startedAt = performance.now();
  const safeProgram = options.shell ? program : resolveWindowsPathExecutable(program, options.env);
  const selected = eligible(options) && options.timeout === void 0 && options.signal === void 0 ? selection ?? nativeExecutableResolver.resolve(safeProgram, options.env) : { program: safeProgram, file: safeProgram };
  const file = nativeExecutableResolver.file(selected, options.env);
  const launch = (binary) => {
    const boundary = syncSpawnBoundary;
    const start = boundary?.enter("child_process.spawn", options.shell ? "<shell>" : binary);
    try {
      const child2 = (0, import_node_child_process.spawn)(binary, [...args], {
        ...options,
        ...binary !== safeProgram ? { argv0: options.argv0 || safeProgram } : {}
      });
      dropInheritedNiceBoost(child2.pid);
      return child2;
    } finally {
      if (start !== void 0) {
        boundary?.exit(start, "child_process.spawn", options.shell ? "<shell>" : binary);
      }
      observe?.(binary, args, performance.now() - startedAt);
      startedAt = performance.now();
    }
  };
  let child;
  try {
    child = launch(file);
  } catch (error) {
    if (file === safeProgram || !spawnFailure(error)) {
      throw error;
    }
    const fallback2 = launch(safeProgram);
    if (fallback2.pid && fallback2.pid > 0) {
      nativeExecutableResolver.nativeFallbackStarted(selected);
    }
    return fallback2;
  }
  if (file === safeProgram || child.pid && child.pid > 0) {
    return child;
  }
  child.on("error", () => {
  });
  const fallback = launch(safeProgram);
  if (fallback.pid && fallback.pid > 0) {
    nativeExecutableResolver.nativeFallbackStarted(selected);
  }
  return fallback;
}
function noChildSyncFailure(result) {
  if (result === null || typeof result !== "object") {
    return false;
  }
  const value = result;
  return value.pid === 0 && value.status === null && value.signal === null && spawnFailure(value.error ?? result);
}
function logicalError(error, file, program) {
  if (!(error instanceof Error) || file === program) {
    return;
  }
  for (const prefix of ["Command failed: ", "spawnSync ", "spawn "]) {
    if (error.message.startsWith(`${prefix}${file}`)) {
      error.message = `${prefix}${program}${error.message.slice(prefix.length + file.length)}`;
      break;
    }
  }
}
function runNativeSync(source, program, args, options, run, started, observe) {
  let startedAt = performance.now();
  const safeProgram = options.shell ? program : resolveWindowsPathExecutable(program, options.env);
  const deadline = options.timeout && options.timeout > 0 ? startedAt + options.timeout : null;
  const selected = eligible(options) ? nativeExecutableResolver.resolve(safeProgram, options.env) : { program: safeProgram, file: safeProgram };
  const file = nativeExecutableResolver.file(selected, options.env);
  const launch = (binary) => {
    const boundary = syncSpawnBoundary;
    const start = boundary?.enter(source, options.shell ? "<shell>" : binary);
    try {
      return run(binary, {
        ...options,
        ...binary !== safeProgram ? { argv0: options.argv0 || safeProgram } : {},
        ...deadline ? { timeout: Math.max(1, Math.ceil(deadline - performance.now())) } : {}
      });
    } catch (error) {
      logicalError(error, binary, program);
      throw error;
    } finally {
      if (start !== void 0) {
        boundary?.exit(start, source, options.shell ? "<shell>" : binary);
      }
      observe?.(binary, args, performance.now() - startedAt);
      startedAt = performance.now();
    }
  };
  let result;
  try {
    result = launch(file);
  } catch (error) {
    if (file === safeProgram || !noChildSyncFailure(error) || deadline && performance.now() >= deadline) {
      throw error;
    }
    try {
      const fallback = launch(safeProgram);
      if (started(fallback)) {
        nativeExecutableResolver.nativeFallbackStarted(selected);
      }
      return fallback;
    } catch (fallbackError) {
      if (fallbackError && typeof fallbackError === "object" && "pid" in fallbackError && typeof fallbackError.pid === "number" && fallbackError.pid > 0) {
        nativeExecutableResolver.nativeFallbackStarted(selected);
      }
      throw fallbackError;
    }
  }
  if (file !== safeProgram && noChildSyncFailure(result) && (!deadline || performance.now() < deadline)) {
    result = launch(safeProgram);
    if (started(result)) {
      nativeExecutableResolver.nativeFallbackStarted(selected);
    }
  }
  if (result && typeof result === "object" && "error" in result) {
    logicalError(result.error, file, program);
  }
  return result;
}
function spawnNativeProcessSync(program, args, options, observe) {
  return runNativeSync(
    "child_process.spawnSync",
    program,
    args,
    options,
    (file, opts) => (0, import_node_child_process.spawnSync)(file, [...args], { ...opts, encoding: null }),
    (result) => result.pid > 0,
    observe
  );
}

// trees/p61649/src/packages/process-host/src/process-spec.ts
var DEFAULT_PROCESS_TIMEOUT_MS = 3e4;
var DEFAULT_MAX_OUTPUT_BYTES = 8 * 1024 * 1024;

// trees/p61649/src/packages/process-host/src/spawn-process.ts
function spawnProcess(spec, selection) {
  const resolved = resolveSpawn(spec, process.platform);
  return spawnNativeProcess(
    resolved.file,
    resolved.args,
    resolved.options,
    selection?.program === resolved.file ? selection : void 0,
    hasSpawnObserver() ? notifySpawnObserver : void 0
  );
}
var defaultLauncher = null;
function launchWithDefaultProcessLauncher(spec, outputCapture = "head") {
  return spec.launch ? spec.launch(spec, outputCapture) : defaultLauncher?.(spec, outputCapture) ?? null;
}
var directSpawnSpecs = /* @__PURE__ */ new WeakSet();
function awaitPendingWindowsSpec(spec, pending, reportTerminated, runDirect) {
  const budgetMs = spec.timeoutMs === null ? null : spec.timeoutMs ?? DEFAULT_PROCESS_TIMEOUT_MS;
  const deadline = budgetMs === null ? null : Date.now() + budgetMs;
  return new Promise((resolve, reject) => {
    let settled = false;
    let timer;
    const done = (act) => {
      if (settled) {
        return;
      }
      settled = true;
      clearTimeout(timer);
      spec.signal?.removeEventListener("abort", onAbort);
      act();
    };
    const finishEarly = (timedOut) => done(() => {
      reportTerminated();
      resolve({ code: null, signal: null, stdout: "", stderr: "", timedOut });
    });
    const onAbort = () => finishEarly(false);
    spec.signal?.addEventListener("abort", onAbort, { once: true });
    if (spec.signal?.aborted) {
      return onAbort();
    }
    if (budgetMs !== null) {
      timer = setTimeout(() => finishEarly(true), budgetMs);
      timer.unref?.();
    }
    pending.then(
      (next) => {
        const remaining = deadline === null ? null : deadline - Date.now();
        if (remaining !== null && remaining <= 0) {
          return finishEarly(true);
        }
        done(() => {
          const directSpec = { ...next, timeoutMs: remaining };
          directSpawnSpecs.add(directSpec);
          resolve(runDirect(directSpec));
        });
      },
      (error) => done(() => {
        reportTerminated();
        reject(error);
      })
    );
  });
}
function launchOrSpawnProcess(spec, outputCapture = "head") {
  if (directSpawnSpecs.delete(spec)) {
    return { launched: null, child: spawnProcess(spec) };
  }
  const launched = launchWithDefaultProcessLauncher(spec, outputCapture);
  if (!launched && process.platform === "win32" && isBareWindowsExecutable(spec.program)) {
    assertWslNotLatchedAbsent(spec.program);
    assertWslDistroAllowed(spec.program, spec.args ?? []);
    const lookup = resolveWindowsPathExecutableAsync(spec.program, spec.env ?? process.env).then(
      (program) => ({ ...spec, program })
    );
    return {
      launched: null,
      pending: (reportTerminated, runDirect) => awaitPendingWindowsSpec(spec, lookup, reportTerminated, runDirect)
    };
  }
  return { launched, child: launched?.child ?? spawnProcess(spec) };
}
function terminateChild(child, signal) {
  try {
    child.kill(signal);
  } catch {
  }
}

// trees/p61649/src/packages/process-host/src/posix-group-termination.ts
var import_promises3 = require("node:timers/promises");

// trees/p61649/src/packages/process-host/src/process-tree-termination.ts
var import_node_child_process3 = require("node:child_process");

// trees/p61649/src/packages/process-host/src/process-tree-kill-gate.ts
var gate = null;
function admitProcessTreeKill(kill) {
  try {
    return gate?.(kill) ?? true;
  } catch {
    return true;
  }
}

// trees/p61649/src/packages/process-host/src/windows-tree-kill.ts
var import_node_child_process2 = require("node:child_process");
var import_node_os2 = require("node:os");
var WINDOWS_TASKKILL_WAIT_MS = 5e3;
var WINDOWS_TASKKILL_DEADLINE_MS = 3e4;
var WINDOWS_TASKKILL_AFTER_ROOT_EXIT_MS = 2e3;
var launchSystemTaskkill = (rootPid) => (0, import_node_child_process2.spawn)(windowsSystem32Binary("taskkill.exe"), ["/pid", String(rootPid), "/t", "/f"], {
  stdio: "ignore",
  windowsHide: true,
  shell: false
});
var launchTaskkill = launchSystemTaskkill;
var treeKills = /* @__PURE__ */ new WeakMap();
function trackedWindowsTreeKill(child) {
  const kill = treeKills.get(child);
  return kill && kill.verdict() !== "unverifiable" ? kill : void 0;
}
function inFlightWindowsTreeKill(child) {
  const kill = treeKills.get(child);
  return kill?.verdict() === "live" ? kill.settled : void 0;
}
function startWindowsTreeKill(child, rootPid, killRoot2) {
  const existing = trackedWindowsTreeKill(child);
  if (existing) {
    return existing;
  }
  let verdict = "live";
  let resolveSettled = () => {
  };
  const settled = new Promise((resolve) => {
    resolveSettled = resolve;
  });
  const kill = { verdict: () => verdict, settled };
  treeKills.set(child, kill);
  let killer;
  let deadline;
  let afterRootExit;
  const abandon = () => {
    try {
      killer?.kill();
    } catch {
    }
    finish("unverifiable");
  };
  const onRootExit = () => {
    killer?.cancelPendingSpawn?.();
    afterRootExit ??= setTimeout(abandon, WINDOWS_TASKKILL_AFTER_ROOT_EXIT_MS);
    afterRootExit.unref?.();
  };
  function finish(next) {
    if (verdict !== "live") {
      return;
    }
    verdict = next;
    clearTimeout(deadline);
    clearTimeout(afterRootExit);
    child.off("exit", onRootExit);
    if (next === "unverifiable") {
      if (killer?.fallback) {
        killer.fallback();
      } else {
        killRoot2();
      }
    }
    resolveSettled(next);
  }
  try {
    killer = launchTaskkill(rootPid, child);
  } catch {
    finish("unverifiable");
    return kill;
  }
  const prioritize = () => {
    if (process.platform !== "win32" || killer?.pid === void 0) {
      return;
    }
    try {
      if ((0, import_node_os2.getPriority)(killer.pid) > import_node_os2.constants.priority.PRIORITY_NORMAL) {
        (0, import_node_os2.setPriority)(killer.pid, import_node_os2.constants.priority.PRIORITY_NORMAL);
      }
    } catch {
    }
  };
  const watch = (walk) => {
    killer = walk;
    if (walk.pid === void 0) {
      walk.once("spawn", prioritize);
    } else {
      prioritize();
    }
    const onClose = (code) => finish(code === 0 ? "exited" : "unverifiable");
    walk.once("close", onClose);
    walk.once("error", (error) => {
      walk.off("close", onClose);
      if (verdict !== "live" || !walk.recover) {
        finish("unverifiable");
        return;
      }
      void walk.recover(error).then((retry) => {
        const replacement = verdict === "live" ? retry?.() : void 0;
        if (replacement) {
          watch(replacement);
        } else {
          finish("unverifiable");
        }
      }).catch(() => finish("unverifiable"));
    });
  };
  watch(killer);
  deadline = setTimeout(abandon, WINDOWS_TASKKILL_DEADLINE_MS);
  deadline.unref?.();
  child.once("exit", onRootExit);
  if (childProcessExited(child)) {
    onRootExit();
  }
  return kill;
}
function waitForWindowsTreeKill(kill, waitMs = WINDOWS_TASKKILL_WAIT_MS) {
  if (kill.verdict() !== "live") {
    return Promise.resolve(kill.verdict() === "exited");
  }
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(false), waitMs);
    timer.unref?.();
    void kill.settled.then((verdict) => {
      clearTimeout(timer);
      resolve(verdict === "exited");
    });
  });
}
function childProcessExited(child) {
  return (child.exitCode ?? null) !== null || (child.signalCode ?? null) !== null;
}

// trees/p61649/src/packages/process-host/src/process-tree-termination.ts
var PROBE_INTERVAL_MS = 25;
var SUBPROCESS_TIMEOUT_MS = 2e3;
var MAX_PS_OUTPUT_BYTES = 8 * 1024 * 1024;
var GROUP_PS_ARGS = ["-axo", "pgid=,state="];
var processTableReader = null;
function signalProcessTree(child, signal) {
  if (!child.pid) {
    killRoot(child, signal);
    return Promise.resolve(true);
  }
  if (process.platform === "win32") {
    const tracked = trackedWindowsTreeKill(child);
    if (tracked) {
      return waitForWindowsTreeKill(tracked);
    }
    if (childProcessHasExited(child)) {
      killRoot(child, signal);
      return Promise.resolve(false);
    }
    return taskkillTree(child, child.pid, signal);
  }
  if (!admitProcessTreeKill({
    pid: child.pid,
    site: "run-process-tree",
    scope: "posix-process-group"
  })) {
    killRoot(child, signal);
    return Promise.resolve(false);
  }
  try {
    process.kill(-child.pid, signal);
    return Promise.resolve(true);
  } catch {
    return Promise.resolve(!processGroupExists(child.pid));
  }
}
async function forceTerminateProcessTree(child) {
  const signaled = await signalProcessTree(child, "SIGKILL");
  if (!signaled) {
    return false;
  }
  if (process.platform !== "win32" && child.pid) {
    return waitForPosixProcessGroupQuiescence(child.pid);
  }
  return true;
}
function childProcessHasExited(child) {
  return (child.exitCode ?? null) !== null || (child.signalCode ?? null) !== null;
}
function taskkillTree(child, rootPid, signal) {
  if (!admitProcessTreeKill({ pid: rootPid, site: "run-process-tree", scope: "win-taskkill-tree" })) {
    killRoot(child, signal);
    return Promise.resolve(false);
  }
  return waitForWindowsTreeKill(startWindowsTreeKill(child, rootPid, () => killRoot(child, signal)));
}
async function posixProcessGroupQuiet(processGroupId) {
  if (!processGroupExists(processGroupId)) {
    return true;
  }
  const states = await readPosixProcessGroupStates(processGroupId);
  return states !== null && states.every((state) => state.startsWith("Z"));
}
async function waitForPosixProcessGroupQuiescence(processGroupId) {
  const deadline = Date.now() + SUBPROCESS_TIMEOUT_MS;
  while (true) {
    if (!processGroupExists(processGroupId)) {
      return true;
    }
    const states = await readPosixProcessGroupStates(processGroupId);
    if (states ? states.every((state) => state.startsWith("Z")) : !processGroupExists(processGroupId)) {
      return true;
    }
    if (Date.now() >= deadline) {
      return false;
    }
    await new Promise((resolve) => setTimeout(resolve, PROBE_INTERVAL_MS));
  }
}
var runningTableRead;
var queuedTableRead;
function indexGroupStates(output) {
  if (output === null) {
    return null;
  }
  const groups = /* @__PURE__ */ new Map();
  for (const line of output.split("\n")) {
    const row = line.trim();
    if (!row) {
      continue;
    }
    const match = row.match(/^(\d+)\s+(\S+)$/);
    if (!match) {
      return null;
    }
    const id = Number(match[1]);
    const states = groups.get(id);
    if (states) {
      states.push(match[2]);
    } else {
      groups.set(id, [match[2]]);
    }
  }
  return groups.size ? groups : null;
}
function startTableRead() {
  runningTableRead = readPosixProcessTable().then(indexGroupStates).finally(() => {
    runningTableRead = void 0;
  });
  return runningTableRead;
}
function readTableAfterNow() {
  if (!runningTableRead) {
    return startTableRead();
  }
  queuedTableRead ??= runningTableRead.then(() => {
    queuedTableRead = void 0;
    return startTableRead();
  });
  return queuedTableRead;
}
function readPosixProcessGroupStates(processGroupId) {
  return readTableAfterNow().then((groups) => groups ? groups.get(processGroupId) ?? [] : null);
}
async function readPosixProcessTable() {
  if (processTableReader) {
    try {
      return await processTableReader(GROUP_PS_ARGS, SUBPROCESS_TIMEOUT_MS, MAX_PS_OUTPUT_BYTES);
    } catch {
      return null;
    }
  }
  return new Promise((resolve) => {
    let probe;
    try {
      probe = (0, import_node_child_process3.spawn)("ps", GROUP_PS_ARGS, {
        stdio: ["ignore", "pipe", "ignore"],
        windowsHide: true,
        shell: false
      });
    } catch {
      resolve(null);
      return;
    }
    let output = "";
    let truncated = false;
    let settled = false;
    const finish = (table) => {
      if (settled) {
        return;
      }
      settled = true;
      clearTimeout(timer);
      resolve(table);
    };
    probe.stdout?.on("data", (chunk) => {
      const text = chunk.toString();
      if (output.length + text.length > MAX_PS_OUTPUT_BYTES) {
        truncated = true;
        return;
      }
      output += text;
    });
    probe.stdout?.on("error", () => {
    });
    probe.once("error", () => finish(null));
    probe.once("close", (code) => {
      if (code !== 0 || truncated) {
        finish(null);
        return;
      }
      finish(output);
    });
    const timer = setTimeout(() => {
      probe.kill();
      finish(null);
    }, SUBPROCESS_TIMEOUT_MS);
    timer.unref?.();
  });
}
function processGroupExists(processGroupId) {
  try {
    process.kill(-processGroupId, 0);
    return true;
  } catch (error) {
    return !(typeof error === "object" && error !== null && "code" in error && error.code === "ESRCH");
  }
}
function killRoot(child, signal) {
  try {
    child.kill(signal);
  } catch {
  }
}

// trees/p61649/src/packages/process-host/src/posix-group-termination.ts
var PROCESS_EXIT_GRACE_MS = 2e3;
function createPosixGroupTermination(child, onTerminated, waitForGroup = false) {
  let stopping = false;
  let reported = false;
  let attempt;
  let grace;
  let resolveAttempt;
  const report = () => {
    if (reported) {
      return;
    }
    reported = true;
    clearTimeout(grace);
    onTerminated();
    resolveAttempt?.(true);
  };
  const absent = () => !child.pid || !processGroupExists(child.pid);
  return {
    stop() {
      if (attempt) {
        return attempt;
      }
      stopping = true;
      attempt = new Promise((resolve) => {
        resolveAttempt = resolve;
      });
      if (reported || absent()) {
        report();
        resolveAttempt?.(true);
        return attempt;
      }
      void signalProcessTree(child).catch(() => false);
      if (absent()) {
        report();
        return attempt;
      }
      grace = setTimeout(() => {
        void forceTerminateProcessTree(child).catch(() => false).then(async (verified) => {
          if (verified) {
            report();
          } else {
            try {
              child.kill("SIGKILL");
            } catch {
            }
            if (waitForGroup && child.pid) {
              while (!reported && !await posixProcessGroupQuiet(child.pid)) {
                await (0, import_promises3.setTimeout)(1e3);
              }
              report();
            }
          }
          resolveAttempt?.(verified);
        });
      }, PROCESS_EXIT_GRACE_MS);
      if (!waitForGroup) {
        grace.unref?.();
      }
      return attempt;
    },
    close() {
      if (!stopping || absent()) {
        report();
      }
    }
  };
}

// trees/p61649/src/packages/process-host/src/bounded-output-sink.ts
var import_node_buffer = require("node:buffer");

// trees/p61649/src/packages/process-host/src/growing-byte-buffer.ts
var GrowingByteBuffer = class {
  storage = Buffer.alloc(0);
  // Live bytes are storage[start, start + length); the head offset keeps prefix discards O(1).
  start = 0;
  length = 0;
  get byteLength() {
    return this.length;
  }
  append(bytes) {
    if (bytes.byteLength === 0) {
      return;
    }
    const required = this.length + bytes.byteLength;
    if (this.start + required > this.storage.byteLength) {
      this.reclaimHeadRoom(required);
    }
    const source = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    source.copy(this.storage, this.start + this.length);
    this.length = required;
  }
  appendRetainedSuffix(bytes, maxBytes) {
    if (!Number.isSafeInteger(maxBytes) || maxBytes < 0) {
      throw new RangeError("Retained suffix limit must be a non-negative safe integer");
    }
    if (maxBytes === 0) {
      this.clear();
      return;
    }
    const source = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    if (source.byteLength >= maxBytes) {
      this.storage = Buffer.from(source.subarray(source.byteLength - maxBytes));
      this.start = 0;
      this.length = maxBytes;
      return;
    }
    this.retainSuffix(maxBytes - source.byteLength);
    this.append(source);
  }
  indexOfByte(value, byteOffset = 0) {
    return this.storage.subarray(this.start, this.start + this.length).indexOf(value, byteOffset);
  }
  takePrefixString(byteLength, encoding = "utf8") {
    if (!Number.isSafeInteger(byteLength) || byteLength < 0 || byteLength > this.length) {
      throw new RangeError("Prefix length exceeds retained bytes");
    }
    const value = this.storage.toString(encoding, this.start, this.start + byteLength);
    this.discardPrefix(byteLength);
    return value;
  }
  discardPrefix(byteLength) {
    if (!Number.isSafeInteger(byteLength) || byteLength < 0 || byteLength > this.length) {
      throw new RangeError("Prefix length exceeds retained bytes");
    }
    this.start += byteLength;
    this.length -= byteLength;
    if (this.length === 0) {
      this.start = 0;
    }
  }
  retainSuffix(maxBytes) {
    if (!Number.isSafeInteger(maxBytes) || maxBytes < 0) {
      throw new RangeError("Suffix limit must be a non-negative safe integer");
    }
    if (this.length <= maxBytes) {
      return;
    }
    this.start += this.length - maxBytes;
    this.length = maxBytes;
    if (this.length === 0) {
      this.start = 0;
    }
  }
  toString(encoding = "utf8") {
    return this.storage.toString(encoding, this.start, this.start + this.length);
  }
  toBuffer() {
    return Buffer.from(this.storage.subarray(this.start, this.start + this.length));
  }
  takeString(encoding = "utf8") {
    const value = this.toString(encoding);
    this.clear();
    return value;
  }
  // Returns a view over the released storage, not a copy; the buffer never writes to it again.
  takeBuffer() {
    const value = this.storage.subarray(this.start, this.start + this.length);
    this.clear();
    return value;
  }
  clear() {
    this.storage = Buffer.alloc(0);
    this.start = 0;
    this.length = 0;
  }
  reclaimHeadRoom(required) {
    if (required * 2 <= this.storage.byteLength) {
      this.storage.copy(this.storage, 0, this.start, this.start + this.length);
    } else {
      const capacity = Math.max(required, Math.max(256, this.storage.byteLength * 2));
      const next = Buffer.allocUnsafe(capacity);
      this.storage.copy(next, 0, this.start, this.start + this.length);
      this.storage = next;
    }
    this.start = 0;
  }
};

// trees/p61649/src/packages/process-host/src/bounded-output-sink.ts
function createOutputSink(maxBytes, outputCapture = "head") {
  const chunks = [];
  const tail = outputCapture === "tail" ? new GrowingByteBuffer() : void 0;
  let bytes = 0;
  const buffer = () => tail ? tail.toBuffer() : chunks.length === 0 ? import_node_buffer.Buffer.alloc(0) : chunks.length === 1 ? chunks[0] : import_node_buffer.Buffer.concat(chunks);
  return {
    buffer,
    write(raw) {
      const chunk = import_node_buffer.Buffer.isBuffer(raw) ? raw : import_node_buffer.Buffer.from(raw);
      const remaining = maxBytes - bytes;
      bytes += chunk.length;
      if (tail) {
        tail.appendRetainedSuffix(chunk, maxBytes);
        return;
      }
      if (remaining <= 0) {
        return;
      }
      chunks.push(chunk.length > remaining ? chunk.subarray(0, remaining) : chunk);
    },
    text: () => tail?.toString() ?? buffer().toString("utf8"),
    // Truncated JSONL can still parse as a valid, incomplete result.
    truncated: () => bytes > maxBytes
  };
}

// trees/p61649/src/packages/process-host/src/child-termination-reporter.ts
function createChildTerminationReporter(callback, secondary) {
  let reported = false;
  const report = () => {
    if (reported) {
      return;
    }
    reported = true;
    callback?.();
    secondary?.();
  };
  return { report, reportIf: (confirmed) => confirmed ? report() : void 0 };
}

// trees/p61649/src/packages/process-host/src/run-process-sync.ts
function runProcessSync(spec) {
  const resolved = resolveSpawn(spec, process.platform);
  return runResolvedProcessSync(spec, resolved);
}
function runResolvedProcessSync(spec, resolved) {
  const result = spawnNativeProcessSync(
    resolved.file,
    resolved.args,
    {
      ...resolved.options,
      input: spec.input,
      timeout: spec.timeoutMs === null ? void 0 : spec.timeoutMs ?? DEFAULT_PROCESS_TIMEOUT_MS,
      // Synchronous waits cannot escalate later when a child ignores SIGTERM.
      killSignal: "SIGKILL",
      maxBuffer: spec.maxOutputBytes ?? DEFAULT_MAX_OUTPUT_BYTES,
      // Keep raw output without applying the nonexistent 'buffer' encoding to string stdin.
      encoding: null
    },
    hasSpawnObserver() ? notifySpawnObserver : void 0
  );
  const timedOut = result.error ? "code" in result.error && result.error.code === "ETIMEDOUT" : false;
  if (result.error && !timedOut) {
    throw result.error;
  }
  return {
    code: result.status,
    signal: result.signal,
    stdout: spec.captureStdoutAsBytes ? "" : result.stdout?.toString("utf8") ?? "",
    ...spec.captureStdoutAsBytes ? { stdoutBytes: result.stdout ?? Buffer.alloc(0) } : {},
    stderr: spec.captureStderrAsBytes ? "" : result.stderr?.toString("utf8") ?? "",
    ...spec.captureStderrAsBytes ? { stderrBytes: result.stderr ?? Buffer.alloc(0) } : {},
    // ENOBUFS is rethrown above, so truncated output never reaches this result.
    outputTruncated: false,
    // SIGTERM can be deliberate; only ETIMEDOUT proves a timeout.
    timedOut
  };
}

// trees/p61649/src/packages/process-host/src/run-process.ts
var BARRIER_UNVERIFIED_EXIT_GRACE_MS = 1e4;
function runProcess(spec, outputCapture = "head") {
  if (spec.signal?.aborted) {
    spec.onChildTerminated?.();
    spec.onTreeTerminationVerified?.();
    return Promise.resolve({ code: null, signal: null, stdout: "", stderr: "", timedOut: false });
  }
  const waitForPosixGroup = spec.terminationBarrier === "wait-for-posix-group";
  const maxOutputBytes = spec.maxOutputBytes ?? DEFAULT_MAX_OUTPUT_BYTES;
  return new Promise((resolve, reject) => {
    const terminationReporter = createChildTerminationReporter(spec.onChildTerminated);
    const treeTerminationReporter = createChildTerminationReporter(
      spec.onTreeTerminationVerified,
      terminationReporter.report
    );
    let started;
    try {
      started = launchOrSpawnProcess(spec, outputCapture);
    } catch (error) {
      treeTerminationReporter.report();
      return reject(error);
    }
    if (started.pending) {
      return resolve(
        started.pending(treeTerminationReporter.report, (next) => runProcess(next, outputCapture))
      );
    }
    const { child, launched } = started;
    const stdout = createOutputSink(maxOutputBytes, outputCapture);
    const stderr = createOutputSink(maxOutputBytes, outputCapture);
    let timedOut = false;
    let settled = false;
    let barrierStopping = false;
    let barrierAttemptComplete = false;
    let barrierTerminationVerified = false;
    let initialBarrierTermination;
    let deferredExit = null;
    let deferredClose = null;
    let deferredError = null;
    let rootExitedBeforeBarrier = false;
    const onGroupTerminated = () => {
      treeTerminationReporter.report();
      if (barrierStopping) {
        markBarrierTerminationVerified();
      }
    };
    launched?.ownedGroup?.onTerminated(onGroupTerminated);
    const nativeGroupTermination = launched?.ownedGroup ?? ((spec.terminationBarrier === true || waitForPosixGroup) && process.platform !== "win32" ? createPosixGroupTermination(child, onGroupTerminated, waitForPosixGroup) : void 0);
    const settle = (act) => {
      if (settled) {
        return;
      }
      settled = true;
      clearTimeout(timer);
      clearTimeout(graceTimer);
      clearTimeout(barrierDeadlineTimer);
      spec.signal?.removeEventListener("abort", onAbort);
      act();
    };
    child.stdout?.on("data", (chunk) => {
      stdout.write(chunk);
      if (spec.killOnOutputLimit && stdout.truncated()) {
        stopAndSettle();
      }
    });
    child.stderr?.on("data", (chunk) => {
      stderr.write(chunk);
      spec.onStderr?.(chunk);
      if (spec.killOnOutputLimit && stderr.truncated()) {
        stopAndSettle();
      }
      if (typeof spec.terminationBarrier === "object") {
        spec.terminationBarrier.observeStderr?.(chunk);
      }
    });
    for (const stream of [child.stdin, child.stdout, child.stderr]) {
      stream?.on("error", () => {
      });
    }
    let graceTimer;
    let barrierDeadlineTimer;
    const signalBarrierTree = (signal) => (typeof spec.terminationBarrier === "object" ? spec.terminationBarrier.signal(child, signal) : signalProcessTree(child, signal)).catch(() => false);
    const forceBarrierTree = () => (typeof spec.terminationBarrier === "object" ? spec.terminationBarrier.force(child) : forceTerminateProcessTree(child)).catch(() => false);
    const resolveFromClose = (code, signal) => settle(
      () => resolve({
        code,
        signal,
        stdout: spec.captureStdoutAsBytes ? "" : stdout.text(),
        ...spec.captureStdoutAsBytes ? { stdoutBytes: stdout.buffer() } : {},
        stderr: spec.captureStderrAsBytes ? "" : stderr.text(),
        ...spec.captureStderrAsBytes ? { stderrBytes: stderr.buffer() } : {},
        timedOut,
        outputTruncated: stdout.truncated() || stderr.truncated(),
        stdoutTruncated: stdout.truncated(),
        stderrTruncated: stderr.truncated()
      })
    );
    const settleBarrierOutcome = () => {
      const rootExit = deferredClose ?? deferredExit;
      if (deferredError) {
        return settle(() => reject(deferredError));
      }
      resolveFromClose(rootExit?.code ?? null, rootExit?.signal ?? null);
    };
    const markBarrierTerminationVerified = () => {
      barrierAttemptComplete = true;
      barrierTerminationVerified = true;
      treeTerminationReporter.report();
      resolveBarrierIfSafe();
    };
    const killRootUnlessTreeKillInFlight = () => {
      if (!inFlightWindowsTreeKill(child)) {
        terminateChild(child, "SIGKILL");
      }
    };
    const resolveBarrierIfSafe = () => {
      const rootExit = deferredClose ?? deferredExit;
      if (barrierTerminationVerified || !nativeGroupTermination && rootExitedBeforeBarrier && rootExit) {
        return settleBarrierOutcome();
      }
      if (!barrierAttemptComplete) {
        return;
      }
      barrierDeadlineTimer ??= setTimeout(settleBarrierOutcome, BARRIER_UNVERIFIED_EXIT_GRACE_MS);
      barrierDeadlineTimer.unref?.();
    };
    const stopAndSettle = () => {
      if (nativeGroupTermination) {
        if (barrierStopping) {
          return;
        }
        barrierStopping = true;
        void nativeGroupTermination.stop().then((verified) => {
          barrierAttemptComplete = true;
          barrierTerminationVerified = verified;
          resolveBarrierIfSafe();
        });
        return;
      }
      if (spec.terminationBarrier) {
        barrierStopping = true;
        initialBarrierTermination ??= signalBarrierTree();
        if (process.platform === "win32") {
          void inFlightWindowsTreeKill(child)?.then(
            (verdict) => verdict === "exited" && markBarrierTerminationVerified()
          );
          void initialBarrierTermination.then(
            (terminated) => terminated && markBarrierTerminationVerified()
          );
        }
      } else {
        terminateChild(child);
      }
      graceTimer ??= setTimeout(() => {
        if (spec.terminationBarrier) {
          const initialTermination = initialBarrierTermination ?? Promise.resolve(false);
          if (process.platform === "win32") {
            if (typeof spec.terminationBarrier === "object") {
              void Promise.all([initialTermination, forceBarrierTree()]).then(
                ([initialTerminated, forceTerminated]) => {
                  barrierAttemptComplete = true;
                  barrierTerminationVerified = initialTerminated || forceTerminated;
                  treeTerminationReporter.reportIf(barrierTerminationVerified);
                  if (!barrierTerminationVerified) {
                    killRootUnlessTreeKillInFlight();
                  }
                  resolveBarrierIfSafe();
                }
              );
              return;
            }
            void initialTermination.then((terminated) => {
              if (!terminated) {
                killRootUnlessTreeKillInFlight();
              }
              barrierAttemptComplete = true;
              barrierTerminationVerified = terminated;
              treeTerminationReporter.reportIf(barrierTerminationVerified);
              resolveBarrierIfSafe();
            });
            return;
          }
          void Promise.all([initialTermination, forceBarrierTree()]).then(
            ([_initialTerminated, forceTerminated]) => {
              barrierAttemptComplete = true;
              barrierTerminationVerified = forceTerminated;
              treeTerminationReporter.reportIf(barrierTerminationVerified);
              if (!barrierTerminationVerified) {
                terminateChild(child, "SIGKILL");
              }
              resolveBarrierIfSafe();
            }
          );
          return;
        }
        terminateChild(child, "SIGKILL");
        resolveFromClose(null, null);
      }, PROCESS_EXIT_GRACE_MS);
      graceTimer.unref?.();
    };
    let awaitingPid = launched !== null && child.pid === void 0;
    let stopDeferred = false;
    const requestStop = () => {
      if (!awaitingPid) {
        stopAndSettle();
        return;
      }
      if (stopDeferred) {
        return;
      }
      stopDeferred = true;
      launched?.withdrawPendingLaunch();
      graceTimer ??= setTimeout(() => resolveFromClose(null, null), PROCESS_EXIT_GRACE_MS);
      graceTimer.unref?.();
    };
    if (awaitingPid) {
      child.once("spawn", () => {
        awaitingPid = false;
        if (stopDeferred) {
          clearTimeout(graceTimer);
          graceTimer = void 0;
          stopAndSettle();
        }
      });
    }
    const timer = spec.timeoutMs === null ? void 0 : setTimeout(() => {
      timedOut = true;
      requestStop();
    }, spec.timeoutMs ?? DEFAULT_PROCESS_TIMEOUT_MS);
    timer?.unref?.();
    const onAbort = () => requestStop();
    spec.signal?.addEventListener("abort", onAbort, { once: true });
    if (spec.signal?.aborted) {
      onAbort();
    }
    child.once("error", (error) => {
      treeTerminationReporter.reportIf(!child.pid);
      if (barrierStopping) {
        deferredError = error;
        resolveBarrierIfSafe();
        return;
      }
      settle(() => reject(error));
    });
    child.once("exit", (code, signal) => {
      if (!barrierStopping) {
        rootExitedBeforeBarrier = true;
      }
      deferredExit = { code, signal };
      if (barrierStopping) {
        resolveBarrierIfSafe();
      }
    });
    child.once("close", (code, signal) => {
      deferredClose = { code, signal };
      if (nativeGroupTermination) {
        nativeGroupTermination.close();
      } else {
        ;
        (barrierStopping ? terminationReporter : treeTerminationReporter).report();
      }
      if (!barrierStopping) {
        rootExitedBeforeBarrier = true;
        return resolveFromClose(code, signal);
      }
      resolveBarrierIfSafe();
    });
    child.stdin?.end(spec.input);
  });
}

// trees/p61649/src/shared/process-observation/darwin/libproc-addon.ts
var requireFromHere2 = installSiblingRequire(__filename);

// trees/p61649/src/shared/process-observation/darwin/libproc-native-reads.ts
var unhealthyUntil = Number.NEGATIVE_INFINITY;

// trees/p61649/src/shared/process-observation/darwin/libproc-ps-fallback.ts
var TIMED_OUT = {
  code: null,
  signal: "SIGTERM",
  stdout: "",
  stderr: "",
  timedOut: true,
  outputTruncated: false
};
var FLIGHT_LIMIT = 64;
var MAX_LIVE_FALLBACK_PS = 4;
var nextSequence = 0;
var liveFallbackPs = 0;
function flightKey(spec) {
  const shape = ["LC_ALL", "LC_CTYPE", "LC_TIME", "LANG", "TZ", "COLUMNS"].map(
    (name) => spec.env[name] ?? null
  );
  return JSON.stringify([spec.args, shape, spec.maxOutputBytes ?? null]);
}
function createPsForkBudget(burst, refillMs) {
  const flights = /* @__PURE__ */ new Map();
  const queues = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()];
  const queued = () => queues[0].size + queues[1].size;
  let tokens = burst;
  let refilledAtMs = Number.NEGATIVE_INFINITY;
  let grantTimer;
  const refill = (now) => {
    tokens = Math.min(burst, tokens + Math.max(0, now - refilledAtMs) / refillMs);
    refilledAtMs = now;
  };
  const submit = (key, spec, timeoutMs) => {
    const submission = { submitted: false };
    const pending = new Promise((resolve, reject) => {
      queueMicrotask(() => {
        submission.submitted = true;
        if (liveFallbackPs >= MAX_LIVE_FALLBACK_PS) {
          resolve(TIMED_OUT);
          return;
        }
        liveFallbackPs += 1;
        let released = false;
        const releaseSlot = () => {
          if (!released) {
            released = true;
            liveFallbackPs -= 1;
          }
        };
        const spawnedAtMs = monotonicNow();
        runProcess({
          program: "/bin/ps",
          args: [...spec.args],
          env: spec.env,
          timeoutMs,
          onChildTerminated: releaseSlot,
          ...spec.maxOutputBytes === void 0 ? {} : { maxOutputBytes: spec.maxOutputBytes }
        }).then(
          (result) => {
            if (!result.timedOut) {
              releaseSlot();
            }
            resolve({ ...result, spawnedAtMs });
          },
          (error) => {
            releaseSlot();
            reject(error);
          }
        );
      });
    });
    flights.delete(key);
    for (const oldest of flights.keys()) {
      if (flights.size < FLIGHT_LIMIT) {
        break;
      }
      flights.delete(oldest);
    }
    flights.set(key, {
      sequence: nextSequence++,
      get submitted() {
        return submission.submitted;
      },
      wait: createSettleNotifier(pending)
    });
  };
  const grant = () => {
    grantTimer = void 0;
    const now = monotonicNow();
    refill(now);
    for (const queue of queues) {
      for (const [key, entry] of queue) {
        if (tokens < 1) {
          break;
        }
        queue.delete(key);
        const latest = Math.max(...entry.waiters.values());
        if (entry.waiters.size === 0 || latest <= now) {
          continue;
        }
        tokens -= 1;
        submit(key, entry.spec, Math.floor(latest - now));
        for (const wake of entry.waiters.keys()) {
          wake();
        }
      }
    }
    if (queued() > 0) {
      grantTimer = setTimeout(grant, Math.ceil((1 - tokens) * refillMs));
    }
  };
  const run = async (spec, registeredSequence, deadline, background) => {
    const key = flightKey(spec);
    const ahead = () => background ? queued() : queues[0].size;
    for (; ; ) {
      const flight = flights.get(key);
      if (flight && (!flight.submitted || flight.sequence >= registeredSequence)) {
        const settled = await flight.wait(deadline);
        if (settled === DEADLINE_PASSED) {
          return TIMED_OUT;
        }
        if (!settled.ok) {
          throw settled.error;
        }
        return settled.value;
      }
      const now = monotonicNow();
      if (deadline <= now) {
        return TIMED_OUT;
      }
      refill(now);
      if (ahead() === 0 && tokens >= 1) {
        tokens -= 1;
        submit(key, spec, Math.floor(deadline - now));
        continue;
      }
      const served = await new Promise((resolve) => {
        const [interactive, polls] = queues;
        const entry = interactive.get(key) ?? polls.get(key) ?? { spec, waiters: /* @__PURE__ */ new Map() };
        if (!background) {
          polls.delete(key);
          interactive.set(key, entry);
        } else if (!interactive.has(key)) {
          polls.set(key, entry);
        }
        const timer = setTimeout(
          () => {
            entry.waiters.delete(wake);
            resolve(false);
          },
          Math.max(0, deadline - now)
        );
        const wake = () => {
          clearTimeout(timer);
          resolve(true);
        };
        entry.waiters.set(wake, deadline);
        grantTimer ??= setTimeout(grant, Math.ceil((1 - tokens) * refillMs));
      });
      if (!served) {
        return TIMED_OUT;
      }
    }
  };
  return {
    run,
    reset: () => {
      clearTimeout(grantTimer);
      grantTimer = void 0;
      flights.clear();
      queues.forEach((queue) => queue.clear());
      tokens = burst;
      refilledAtMs = Number.NEGATIVE_INFINITY;
    }
  };
}
var fallbackBudget = createPsForkBudget(4, 1e3);
var argvRecoveryBudget = createPsForkBudget(2, 2e3);

// trees/p61649/src/shared/process-observation/process-output-field-scanner.ts
var PROCESS_OUTPUT_FIELD_SCAN_MAX_CHARS = 4096;
function* iterateProcessOutputLines(output) {
  let lineStart = 0;
  for (let index = 0; index < output.length; index += 1) {
    const code = output.charCodeAt(index);
    if (code !== 10 && code !== 13) {
      continue;
    }
    yield output.slice(lineStart, index);
    if (code === 13 && output.charCodeAt(index + 1) === 10) {
      index += 1;
    }
    lineStart = index + 1;
  }
  if (lineStart < output.length) {
    yield output.slice(lineStart);
  }
}
function getProcessOutputFields(line, maxFields) {
  if (maxFields <= 0) {
    return [];
  }
  const fields = [];
  const scanLimit = Math.min(line.length, PROCESS_OUTPUT_FIELD_SCAN_MAX_CHARS);
  let tokenStart = -1;
  for (let index = 0; index <= scanLimit; index += 1) {
    const isEnd = index === scanLimit;
    if (!isEnd && !isProcessOutputWhitespace(line.charCodeAt(index))) {
      if (tokenStart === -1) {
        tokenStart = index;
      }
      continue;
    }
    if (tokenStart === -1) {
      continue;
    }
    fields.push(line.slice(tokenStart, index));
    tokenStart = -1;
    if (fields.length >= maxFields) {
      break;
    }
  }
  return fields;
}
function isProcessOutputWhitespace(code) {
  return code === 32 || code >= 9 && code <= 13 || code === 160 || code === 5760 || code >= 8192 && code <= 8202 || code === 8232 || code === 8233 || code === 8239 || code === 8287 || code === 12288 || code === 65279;
}

// trees/p61649/src/main/daemon/endpoint/identity/daemon-process-identity-query.ts
var import_node_child_process4 = require("node:child_process");
function parsePsProcessIdentity(output, utc = false) {
  const startedAtMs = Date.parse(output.slice(0, 24) + (utc ? " UTC" : ""));
  return {
    commandLine: output.slice(24).trim(),
    startedAtMs: Number.isFinite(startedAtMs) ? startedAtMs : null
  };
}
function getPsProcessIdentity(pid, options) {
  try {
    const output = (0, import_node_child_process4.execFileSync)("ps", ["-p", String(pid), "-o", "lstart=", "-o", "command="], {
      encoding: "utf8",
      timeout: 2e3,
      env: options?.utc ? { ...process.env, TZ: "UTC", LC_ALL: "C" } : psLocaleEnvironment()
    });
    return parsePsProcessIdentity(output, options?.utc);
  } catch {
    return null;
  }
}

// trees/p61649/src/main/daemon/endpoint/identity/daemon-process-start-time.ts
var START_TIME_TOLERANCE_MS = 1500;
function parseLinuxProcStartTicks(stat3) {
  const commandEndIndex = stat3.lastIndexOf(")");
  if (commandEndIndex === -1) {
    return Number.NaN;
  }
  const fields = getProcessOutputFields(stat3.slice(commandEndIndex + 1), 20);
  return Number(fields[19]);
}
function parseLinuxBootTimeSeconds(procStat) {
  for (const line of iterateProcessOutputLines(procStat)) {
    if (!line.startsWith("btime ")) {
      continue;
    }
    return Number(getProcessOutputFields(line, 2)[1]);
  }
  return Number.NaN;
}
function startTimesWithinTolerance(actualStartedAtMs, expectedStartedAtMs, toleranceMs, requireStart = false) {
  if (expectedStartedAtMs === null || actualStartedAtMs === null) {
    return !requireStart;
  }
  return Math.abs(actualStartedAtMs - expectedStartedAtMs) <= toleranceMs;
}

// trees/p61649/src/main/windows/windows-process-table.ts
var import_node_fs7 = require("node:fs");

// trees/p61649/src/shared/concurrency/promise-settlement-waiters.ts
var PromiseSettlementWaiters = class {
  constructor(promise, onSettled) {
    this.promise = promise;
    void this.promise.then(
      (value) => this.settle({ status: "fulfilled", value }, onSettled),
      (error) => this.settle({ status: "rejected", error }, onSettled)
    );
  }
  promise;
  waiters = /* @__PURE__ */ new Set();
  settlement = null;
  get waiterCount() {
    return this.waiters.size;
  }
  wait(options = {}) {
    if (options.signal?.aborted) {
      options.onAbandon?.("abort");
      return Promise.reject(options.createAbortError?.() ?? createDefaultAbortError());
    }
    if (this.settlement && !options.deferSettled) {
      return settleWaiterImmediately(this.settlement, options.onFulfilled);
    }
    return new Promise((resolve, reject) => {
      let waiter;
      const abandon = (reason, error) => {
        if (!this.waiters.delete(waiter)) {
          return;
        }
        cleanupWaiter(waiter);
        options.onAbandon?.(reason);
        reject(error);
      };
      const onAbort = () => {
        const error = options.createAbortError?.() ?? createDefaultAbortError();
        if (options.abortInMicrotask) {
          queueMicrotask(() => abandon("abort", error));
        } else {
          abandon("abort", error);
        }
      };
      waiter = {
        ready: !options.deferSettled,
        resolve,
        reject,
        onFulfilled: options.onFulfilled,
        signal: options.signal,
        onAbort
      };
      if (options.timeoutMs !== void 0) {
        waiter.timer = setTimeout(
          () => abandon(
            "timeout",
            options.createTimeoutError?.() ?? new Error("Promise settlement wait timed out")
          ),
          Math.max(1, options.timeoutMs)
        );
        const timer = waiter.timer;
        if (typeof timer === "object" && timer !== null && "unref" in timer && typeof timer.unref === "function") {
          timer.unref();
        }
      }
      this.waiters.add(waiter);
      options.signal?.addEventListener("abort", onAbort, { once: true });
      if (options.signal?.aborted) {
        onAbort();
      }
      if (options.deferSettled) {
        queueMicrotask(() => {
          waiter.ready = true;
          const settlement = this.settlement;
          if (settlement && this.waiters.delete(waiter)) {
            cleanupWaiter(waiter);
            settleWaiter(settlement, waiter);
          }
        });
      }
    });
  }
  settle(settlement, onSettled) {
    if (this.settlement) {
      return;
    }
    this.settlement = settlement;
    for (const waiter of this.waiters) {
      if (!waiter.ready) {
        continue;
      }
      this.waiters.delete(waiter);
      cleanupWaiter(waiter);
      settleWaiter(settlement, waiter);
    }
    onSettled?.();
  }
};
var sharedWaiters = /* @__PURE__ */ new WeakMap();
function sharedPromiseSettlementWaiters(promise) {
  let waiters = sharedWaiters.get(promise);
  if (!waiters) {
    waiters = new PromiseSettlementWaiters(promise);
    sharedWaiters.set(promise, waiters);
  }
  return waiters;
}
function cleanupWaiter(waiter) {
  if (waiter.timer) {
    clearTimeout(waiter.timer);
  }
  waiter.signal?.removeEventListener("abort", waiter.onAbort);
}
function settleWaiter(settlement, waiter) {
  if (settlement.status === "rejected") {
    waiter.reject(settlement.error);
    return;
  }
  try {
    waiter.onFulfilled?.(settlement.value);
    waiter.resolve(settlement.value);
  } catch (error) {
    waiter.reject(error);
  }
}
function settleWaiterImmediately(settlement, onFulfilled) {
  return new Promise(
    (resolve, reject) => settleWaiter(settlement, { resolve, reject, onFulfilled })
  );
}
function createDefaultAbortError() {
  const error = new Error("Promise settlement wait aborted");
  error.name = "AbortError";
  return error;
}

// trees/p61649/src/shared/concurrency/abort-signal-reason.ts
var normalizedAbortReasons = /* @__PURE__ */ new WeakMap();
function abortSignalReason(signal) {
  if (signal.reason instanceof Error) {
    return signal.reason;
  }
  let reason = normalizedAbortReasons.get(signal);
  if (!reason) {
    reason = Object.assign(new Error("The operation was aborted."), { name: "AbortError" });
    normalizedAbortReasons.set(signal, reason);
  }
  return reason;
}
function throwIfSignalAborted(signal) {
  if (signal?.aborted) {
    throw abortSignalReason(signal);
  }
}
function waitForPromiseWithSignal(promise, signal) {
  if (!signal) {
    return promise;
  }
  return sharedPromiseSettlementWaiters(promise).wait({
    signal,
    deferSettled: true,
    createAbortError: () => abortSignalReason(signal)
  });
}

// trees/p61649/src/shared/process-observation/tables/process-snapshot-cache.ts
var snapshotValue = (snapshot) => snapshot.value;
function createProcessTableSnapshotReader(deps) {
  const ttlMs = deps.ttlMs ?? PROCESS_TABLE_SNAPSHOT_MAX_STALENESS_MS;
  let cached = null;
  let expiryTimer = null;
  let lastUsedMs = 0;
  let inFlight = null;
  let inFlightCapturedAtMs = 0;
  let inFlightMode = null;
  let sequence = 0;
  let freshQueued = null;
  function armExpiry(next, delayMs) {
    expiryTimer = setTimeout(() => {
      expiryTimer = null;
      if (cached !== next) {
        return;
      }
      const remainingMs = ttlMs - (deps.now() - lastUsedMs);
      if (lastUsedMs > next.completedAtMs && remainingMs > 0 && remainingMs <= ttlMs) {
        armExpiry(next, remainingMs);
      } else {
        cached = null;
      }
    }, delayMs);
    expiryTimer.unref?.();
  }
  async function runSnapshot(mode = "poll") {
    let capturedAtMs = deps.now();
    inFlightCapturedAtMs = capturedAtMs;
    inFlightMode = mode;
    const promise = deps.runPs(mode, (atMs) => {
      capturedAtMs = Math.min(capturedAtMs, atMs);
      inFlightCapturedAtMs = capturedAtMs;
    }).then((value) => ({ value, capturedAtMs, completedAtMs: deps.now() }));
    inFlight = promise;
    try {
      const next = await promise;
      cached = next;
      lastUsedMs = next.completedAtMs;
      clearTimeout(expiryTimer ?? void 0);
      expiryTimer = null;
      if (ttlMs > 0 && Number.isFinite(ttlMs)) {
        armExpiry(next, ttlMs);
      }
      return next;
    } finally {
      if (inFlight === promise) {
        inFlight = null;
        inFlightMode = null;
      }
    }
  }
  async function getSnapshotEntry() {
    if (cached && deps.now() - cached.completedAtMs < ttlMs) {
      return cached;
    }
    if (inFlight) {
      return inFlight;
    }
    if (freshQueued) {
      return freshQueued.promise;
    }
    return runSnapshot();
  }
  async function getSnapshot() {
    return (await getSnapshotEntry()).value;
  }
  async function getSnapshotWithAge(afterMs, signal) {
    throwIfSignalAborted(signal);
    const { value, capturedAtMs } = await (afterMs === void 0 ? waitForPromiseWithSignal(getSnapshotEntry(), signal) : captureAfter(afterMs, signal));
    if (afterMs !== void 0 && capturedAtMs < afterMs) {
      throw new ProcessTableCaptureError("capture_before_request");
    }
    return { value, capturedAgeMs: Math.max(0, Math.ceil(deps.now() - capturedAtMs)) };
  }
  async function captureAfter(afterMs, signal) {
    signal?.throwIfAborted();
    if (cached && cached.capturedAtMs >= afterMs) {
      lastUsedMs = deps.now();
      return cached;
    }
    if (inFlight && inFlightMode === "after-boundary" && inFlightCapturedAtMs >= afterMs) {
      return waitForPromiseWithSignal(inFlight, signal);
    }
    const prior = inFlight ?? freshQueued?.promise;
    if (prior) {
      await waitForPromiseWithSignal(prior, signal).catch(() => void 0);
      return captureAfter(afterMs, signal);
    }
    return waitForPromiseWithSignal(runSnapshot("after-boundary"), signal);
  }
  function getFreshSnapshot() {
    const requestSequence = ++sequence;
    if (freshQueued?.startSequence === null) {
      return freshQueued.promise.then(snapshotValue);
    }
    const priorFresh = freshQueued?.promise ?? null;
    const priorScan = inFlight;
    const entry = {
      promise: Promise.resolve(void 0),
      startSequence: null
    };
    entry.promise = Promise.resolve().then(async () => {
      for (const prior of [priorFresh, priorScan]) {
        if (!prior) {
          continue;
        }
        try {
          await prior;
        } catch {
        }
      }
      entry.startSequence = ++sequence;
      if (entry.startSequence <= requestSequence) {
        throw new Error("fresh process snapshot did not start after request");
      }
      return runSnapshot("fresh");
    });
    freshQueued = entry;
    const clearQueued = () => {
      if (freshQueued === entry) {
        freshQueued = null;
      }
    };
    void entry.promise.then(clearQueued, clearQueued);
    return entry.promise.then(snapshotValue);
  }
  function peekSnapshot() {
    if (cached && deps.now() - cached.completedAtMs < ttlMs) {
      return Promise.resolve(cached.value);
    }
    return (inFlight ?? freshQueued?.promise)?.then(snapshotValue) ?? null;
  }
  return {
    getSnapshot,
    getSnapshotWithAge,
    getFreshSnapshot,
    peekSnapshot,
    reset: () => {
      clearTimeout(expiryTimer ?? void 0);
      expiryTimer = null;
      cached = null;
      inFlight = null;
      sequence = 0;
      freshQueued = null;
    }
  };
}

// trees/p61649/src/main/windows/windows-command-line-recovery-health.ts
var warned = false;
function reportWindowsCommandLineRecoveryHealth(rows) {
  if (warned) {
    return;
  }
  const self = rows.find((row) => row.pid === process.pid);
  if (!self || (self.commandLine ?? "") !== "") {
    return;
  }
  warned = true;
  const recovered = rows.filter((row) => (row.commandLine ?? "") !== "").length;
  console.warn(
    "[windows-process-table] command-line recovery is refused on this host: the querying process has no command line of its own, so NtQueryInformationProcess(ProcessCommandLineInformation) is failing for every process. Agent identity matching falls back to image names. A hooked ntdll that does not know class 60 is the usual cause.",
    { processes: rows.length, withCommandLine: recovered }
  );
}

// trees/p61649/src/main/windows/windows-process-table-cim-scan.ts
var WINDOWS_CIM_QUERY_TIMEOUT_MS = 3e3;
var WINDOWS_CIM_MAX_OUTPUT_BYTES = 8 * 1024 * 1024;
var WITHHELD_COMMAND_LINE_IMAGE = "lsass.exe";
var POWERSHELL_PROCESS_QUERY = `[Console]::OutputEncoding = [System.Text.Encoding]::UTF8; & { Get-CimInstance -ClassName Win32_Process -Property CommandLine,Name,ParentProcessId,ProcessId -Filter "Name <> '${WITHHELD_COMMAND_LINE_IMAGE}'"; Get-CimInstance -ClassName Win32_Process -Property Name,ParentProcessId,ProcessId -Filter "Name = '${WITHHELD_COMMAND_LINE_IMAGE}'" } | Select-Object CommandLine,Name,ParentProcessId,ProcessId | ConvertTo-Json -Compress`;
function fieldAsString(value) {
  if (typeof value === "string") {
    return value;
  }
  return value === null || value === void 0 ? "" : String(value);
}
function fieldAsNumber(value) {
  if (typeof value === "number") {
    return value;
  }
  return typeof value === "string" ? Number.parseInt(value, 10) : Number.NaN;
}
function parseWindowsCimProcessRows(stdout) {
  const trimmed = stdout.trim();
  if (!trimmed) {
    return [];
  }
  let parsed;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return null;
  }
  const items = Array.isArray(parsed) ? parsed : [parsed];
  return items.flatMap((item) => {
    if (!item || typeof item !== "object") {
      return [];
    }
    const row = item;
    const pid = fieldAsNumber(row.ProcessId);
    const ppid = fieldAsNumber(row.ParentProcessId);
    if (!Number.isFinite(pid) || !Number.isFinite(ppid)) {
      return [];
    }
    const name = fieldAsString(row.Name);
    const commandLine = fieldAsString(row.CommandLine);
    return [
      {
        pid,
        ppid,
        name,
        command: commandLine || name,
        ...commandLine.trim().length === 0 ? { commandLineUnavailable: true } : {}
      }
    ];
  });
}
async function readWindowsProcessRowsWithCim() {
  const result = await runProcess({
    program: windowsPowerShellPath(),
    args: ["-NoProfile", "-NonInteractive", "-Command", POWERSHELL_PROCESS_QUERY],
    timeoutMs: WINDOWS_CIM_QUERY_TIMEOUT_MS,
    maxOutputBytes: WINDOWS_CIM_MAX_OUTPUT_BYTES
  });
  if (result.timedOut || result.code !== 0) {
    throw new Error(
      `windows process table CIM scan failed (code=${result.code} timedOut=${result.timedOut})`
    );
  }
  const rows = parseWindowsCimProcessRows(result.stdout);
  if (!rows || rows.length === 0) {
    throw new Error("windows process table CIM scan returned no rows");
  }
  return rows;
}

// trees/p61649/src/main/windows/windows-process-table-timeout-error.ts
var WindowsProcessTableTimeoutError = class extends Error {
  constructor(message) {
    super(message);
    this.name = "WindowsProcessTableTimeoutError";
  }
};

// trees/p61649/src/main/windows/windows-process-identity-rows.ts
function toIdentityRow(row) {
  return {
    pid: row.pid,
    ppid: row.ppid,
    name: row.name,
    ...typeof row.creationTimeMs === "number" ? { creationTimeMs: row.creationTimeMs } : {}
  };
}

// trees/p61649/src/main/windows/windows-process-table.ts
var requireFromMain = installSiblingRequire(__filename);
var requireNative = requireFromMain;
var PROCESS_DATA_FLAG = { None: 0, Memory: 1, CommandLine: 2, CreationTime: 4 };
var RELAY_ADDON_FILENAME = `./${ORCAD_WINDOWS_PROCESS_TREE_FILENAME}`;
var FLAGGED_ADDON_IMPORT = "ReadProcessMemory";
function stagedRelayAddonIsUnpatched() {
  const addonPath = requireNative.resolve?.(RELAY_ADDON_FILENAME);
  if (!addonPath) {
    return false;
  }
  try {
    return (0, import_node_fs7.readFileSync)(addonPath).includes(FLAGGED_ADDON_IMPORT);
  } catch {
    return false;
  }
}
var warnedAboutCimFallback = false;
var cachedModule;
var moduleLoader = loadWindowsProcessTree;
var cimScan = readWindowsProcessRowsWithCim;
function adaptAddon(addon) {
  return {
    // The addon's other exports (its job functions) stay reachable through the adapter.
    ...addon,
    ProcessDataFlag: PROCESS_DATA_FLAG,
    supportedProcessDataFlags: addon.supportedProcessDataFlags,
    getProcessCreationTime: addon.getProcessCreationTime,
    getAllProcesses: (callback, flags) => addon.getProcessList(callback, flags ?? 0)
  };
}
function loadWindowsProcessTree() {
  if (cachedModule !== void 0) {
    return cachedModule;
  }
  if (process.platform !== "win32") {
    cachedModule = null;
    return cachedModule;
  }
  try {
    cachedModule = requireNative("@vscode/windows-process-tree");
    return cachedModule;
  } catch {
  }
  try {
    const addon = requireNative(RELAY_ADDON_FILENAME);
    if (typeof addon?.getProcessList !== "function") {
      cachedModule = null;
      return cachedModule;
    }
    if (stagedRelayAddonIsUnpatched()) {
      console.warn(
        `[windows-process-table] the addon staged beside the relay bundle still imports ${FLAGGED_ADDON_IMPORT}, so it was built from unpatched source and reads every process address space. Refusing it and falling back to the CIM scan; redeploy the relay so the staged addon is rebuilt.`
      );
      cachedModule = null;
      return cachedModule;
    }
    cachedModule = adaptAddon(addon);
  } catch {
    cachedModule = null;
  }
  return cachedModule;
}
var WINDOWS_PROCESS_QUERY_TIMEOUT_MS = 3e3;
var unreturnedReads = /* @__PURE__ */ new Set();
var readSequence = 0;
var nativeReaderEpoch = 0;
var nativeReadGate = Promise.resolve();
var IDENTITY_PROJECTION = {
  flags: (native) => native.ProcessDataFlag.None | (native.ProcessDataFlag.CreationTime ?? 0),
  fromNative: toIdentityRow
};
var DETAILED_PROJECTION = {
  flags: (native) => IDENTITY_PROJECTION.flags(native) | native.ProcessDataFlag.CommandLine,
  fromNative: (row) => ({ ...toIdentityRow(row), command: row.commandLine ?? "" }),
  cimFallback: readCimRows
};
function ignoreSettlement() {
}
function readNativeRows(projection) {
  const attempt = nativeReadGate.then(() => readOneSnapshot(projection));
  nativeReadGate = attempt.then(ignoreSettlement, ignoreSettlement);
  return attempt;
}
function readOneSnapshot(projection) {
  const native = moduleLoader();
  if (!native) {
    if (process.platform === "win32" && projection.cimFallback) {
      if (!warnedAboutCimFallback) {
        warnedAboutCimFallback = true;
        console.warn(
          "[windows-process-table] no native binding; falling back to a powershell.exe CIM scan at each caller poll. See docs/reference/windows-process-enumeration.md."
        );
      }
      return projection.cimFallback();
    }
    return Promise.reject(new Error("windows process table unavailable"));
  }
  if (unreturnedReads.size > 0) {
    return Promise.reject(
      new WindowsProcessTableTimeoutError(
        "windows process table is wedged: an earlier read has not returned"
      )
    );
  }
  const readId = ++readSequence;
  const readerEpoch = nativeReaderEpoch;
  const flags = projection.flags(native);
  return new Promise((resolve, reject) => {
    let deadline;
    try {
      deadline = setTimeout(() => {
        if (readerEpoch === nativeReaderEpoch) {
          unreturnedReads.add(readId);
        }
        reject(new WindowsProcessTableTimeoutError("windows process table timed out"));
      }, WINDOWS_PROCESS_QUERY_TIMEOUT_MS);
      deadline.unref?.();
      native.getAllProcesses((processes) => {
        clearTimeout(deadline);
        unreturnedReads.delete(readId);
        if (!Array.isArray(processes)) {
          reject(new Error("windows process table returned no snapshot"));
          return;
        }
        if (!processes.some((row) => row.pid === process.pid)) {
          reject(new Error("windows process table is unreadable"));
          return;
        }
        if ((flags & native.ProcessDataFlag.CommandLine) !== 0) {
          reportWindowsCommandLineRecoveryHealth(processes);
        }
        resolve(processes.map(projection.fromNative));
      }, flags);
    } catch (error) {
      clearTimeout(deadline);
      reject(error instanceof Error ? error : new Error(String(error)));
    }
  });
}
async function readCimRows() {
  const rows = await cimScan();
  if (!rows.some((row) => row.pid === process.pid)) {
    throw new Error("windows process table is unreadable");
  }
  return rows;
}
var identityReader = createProcessTableSnapshotReader({
  runPs: () => readNativeRows(IDENTITY_PROJECTION),
  now: () => Date.now()
});
var detailedReader = createProcessTableSnapshotReader({
  runPs: () => readNativeRows(DETAILED_PROJECTION),
  now: () => Date.now()
});
var readWindowsProcessTable = detailedReader.getSnapshot;
var readWindowsProcessTableFresh = detailedReader.getFreshSnapshot;
function readWindowsProcessCreationTimeAnyOwner(pid) {
  if (process.platform !== "win32" || !Number.isSafeInteger(pid) || pid <= 0 || pid > 4294967295) {
    return null;
  }
  try {
    const native = moduleLoader();
    const value = native?.getProcessCreationTime?.(pid) ?? native?.getSnapshotProcessCreationTime?.(pid);
    return typeof value === "number" && Number.isSafeInteger(value) && value > 0 ? value : null;
  } catch {
    return null;
  }
}

// trees/p61649/src/main/daemon/endpoint/identity/daemon-process-inspection.ts
var execFileAsync = (0, import_node_util.promisify)(import_node_child_process5.execFile);
function inspectProcessSignal(pid) {
  try {
    process.kill(pid, 0);
    return "occupied";
  } catch (error) {
    if (hasErrorCode(error, "ESRCH")) {
      return "missing";
    }
    if (hasErrorCode(error, "EPERM")) {
      return "permission_denied";
    }
    return "unavailable";
  }
}
function hasErrorCode(error, code) {
  return typeof error === "object" && error !== null && "code" in error && error.code === code;
}

// trees/p61649/src/main/persistence/profile-state/access/profile-state-access-identity.ts
var import_node_fs8 = require("node:fs");

// trees/p61649/src/main/windows/windows-native-registry.ts
var import_node_path9 = require("node:path");
var WINDOWS_REG_SZ = 1;
var requireFromMain2 = installSiblingRequire(__filename);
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
function isModuleNotFound(error) {
  return error instanceof Error && "code" in error && error.code === "MODULE_NOT_FOUND";
}
function loadStagedWindowsRegistry() {
  if (staged === void 0) {
    try {
      const path = (0, import_node_path9.join)(installSiblingDir(__dirname), ORCAD_WINDOWS_REGISTRY_FILENAME);
      staged = { registry: wrapStagedWindowsRegistry(requireFromMain2(path)) };
    } catch (error) {
      staged = isModuleNotFound(error) ? { registry: null } : { error };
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
  const root = at > 0 ? parts.slice(0, at).join(import_node_path9.sep) || import_node_path9.sep : null;
  const asar = root !== null && /^app\.asar(?:\.unpacked)?$/.test((0, import_node_path9.basename)(root));
  return [
    ...resourcesPath ? [resourcesPath] : [],
    ...root ? [root] : [],
    ...root && asar ? [(0, import_node_path9.dirname)(root)] : []
  ];
}
function appResourcesPathFromEnv() {
  const resources = process.env[ORCA_APP_RESOURCES_PATH_ENV]?.trim();
  return resources && (0, import_node_path9.isAbsolute)(resources) ? resources : void 0;
}
function appRoots() {
  const resources = "resourcesPath" in process && typeof process.resourcesPath === "string" ? process.resourcesPath : appResourcesPathFromEnv();
  return windowsRegistryAppRoots(__dirname, resources);
}
function trustedWindowsRegistryPackagePath(resolved, roots) {
  for (const root of roots) {
    const fromRoot = (0, import_node_path9.relative)(root, resolved);
    if (fromRoot !== "" && !fromRoot.startsWith("..") && !(0, import_node_path9.isAbsolute)(fromRoot)) {
      return resolved;
    }
  }
  throw new Error(`refusing @orca/windows-registry outside the app: ${resolved}`);
}
var packaged;
function loadWindowsNativeRegistry() {
  const registry = loadStagedWindowsRegistry();
  if (registry) {
    return registry;
  }
  if (process.env.ORCA_ORCAD_SLOT_BUNDLE === "1" || isBunCompiledExecutable() && !appResourcesPathFromEnv()) {
    throw new Error(`This orcad slot is missing ${ORCAD_WINDOWS_REGISTRY_FILENAME}; reinstall it`);
  }
  if (!packaged) {
    const path = trustedWindowsRegistryPackagePath(
      requireFromMain2.resolve("@orca/windows-registry"),
      appRoots()
    );
    packaged = requireFromMain2(path);
  }
  return packaged;
}

// trees/p61649/src/main/persistence/profile-state/access/profile-state-access-identity.ts
var bootIdentity;
var machineIdentity;
var ownProcessIdentity;
function seedProfileStateAccessMachineIdentity(value) {
  if (value) {
    machineIdentity = value;
  }
}
function peekProfileStateAccessMachineIdentity() {
  return machineIdentity;
}
function profileStateAccessMachineIdentity() {
  if (machineIdentity !== void 0) {
    return machineIdentity;
  }
  machineIdentity = null;
  try {
    if (process.platform === "linux") {
      const value = (0, import_node_fs8.readFileSync)("/etc/machine-id", "utf8").trim();
      machineIdentity = /^[a-f0-9]{32}$/.test(value) && !/^0+$/.test(value) ? value : null;
    } else if (process.platform === "win32") {
      const registry = loadWindowsNativeRegistry();
      const values = registry.getRegistryKey(registry.HK.LM, "SOFTWARE\\Microsoft\\Cryptography");
      const entry = Object.entries(values ?? {}).find(
        ([name]) => name.toLowerCase() === "machineguid"
      )?.[1];
      const value = entry?.type === WINDOWS_REG_SZ && typeof entry.value === "string" ? entry.value.trim().toLowerCase() : "";
      machineIdentity = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(value) && value !== "00000000-0000-0000-0000-000000000000" ? `win32-machine-guid:${value}` : null;
    } else if (process.platform === "darwin") {
      const result = runProcessSync({
        program: "/usr/sbin/ioreg",
        args: ["-rd1", "-c", "IOPlatformExpertDevice"],
        timeoutMs: 1e3,
        maxOutputBytes: 64 * 1024
      });
      machineIdentity = result.code === 0 ? parseDarwinPlatformUuid(result.stdout) : null;
    }
  } catch {
  }
  return machineIdentity;
}
function parseDarwinPlatformUuid(ioregOutput) {
  const value = /"IOPlatformUUID"\s*=\s*"([^"]*)"/u.exec(ioregOutput)?.[1]?.toLowerCase();
  return value && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/u.test(value) && !/^[0-]+$/u.test(value) ? value : null;
}
function profileStateAccessBootIdentity() {
  if (bootIdentity !== void 0) {
    return bootIdentity;
  }
  bootIdentity = null;
  try {
    if (process.platform === "linux") {
      bootIdentity = (0, import_node_fs8.readFileSync)("/proc/sys/kernel/random/boot_id", "utf8").trim() || null;
    } else if (process.platform === "darwin") {
      const result = runProcessSync({
        program: "/usr/sbin/sysctl",
        args: ["-n", "kern.bootsessionuuid"],
        timeoutMs: 1e3,
        maxOutputBytes: 1024
      });
      bootIdentity = result.code === 0 ? result.stdout.trim() || null : null;
    }
  } catch {
  }
  return bootIdentity;
}
function profileStateAccessProcessIdentity(pid) {
  if (pid !== process.pid) {
    return readProcessIdentity(pid);
  }
  if (ownProcessIdentity === void 0) {
    ownProcessIdentity = readProcessIdentity(pid);
  }
  return ownProcessIdentity;
}
function readProcessIdentity(pid) {
  if (process.platform === "win32") {
    const startedAtMs2 = readWindowsProcessCreationTimeAnyOwner(pid);
    return startedAtMs2 === null ? null : `win32-creation-ms:${startedAtMs2}`;
  }
  if (process.platform === "linux") {
    try {
      const ticks = parseLinuxProcStartTicks((0, import_node_fs8.readFileSync)(`/proc/${pid}/stat`, "utf8"));
      return Number.isSafeInteger(ticks) && ticks >= 0 ? `linux-start-ticks:${ticks}` : null;
    } catch {
      return null;
    }
  }
  if (process.platform !== "darwin") {
    return null;
  }
  const startedAtMs = getPsProcessIdentity(pid, { utc: true })?.startedAtMs;
  return startedAtMs == null ? null : `darwin-utc-start-ms:${startedAtMs}`;
}
function currentLinuxBootStartedAtMs() {
  try {
    const seconds = parseLinuxBootTimeSeconds((0, import_node_fs8.readFileSync)("/proc/stat", "utf8"));
    return Number.isFinite(seconds) && seconds > 0 ? seconds * 1e3 : null;
  } catch {
    return null;
  }
}
function profileStateAccessWrittenThisBoot(path) {
  const bootStartedAtMs = currentLinuxBootStartedAtMs();
  try {
    return bootStartedAtMs !== null && (0, import_node_fs8.statSync)(path).mtimeMs > bootStartedAtMs;
  } catch {
    return false;
  }
}

// trees/p61649/src/main/persistence/profile-state/access/profile-state-access-owner.ts
function profileStateAccessPaths(userDataPath) {
  (0, import_node_fs9.mkdirSync)(userDataPath, { recursive: true, mode: 448 });
  const root = (0, import_node_path10.join)((0, import_node_fs9.realpathSync)(userDataPath), ".profile-state-access");
  const paths = {
    root,
    participants: (0, import_node_path10.join)(root, "participants"),
    candidates: (0, import_node_path10.join)(root, "candidates"),
    maintenance: (0, import_node_path10.join)(root, "maintenance")
  };
  for (const path of [root, paths.participants, paths.candidates]) {
    (0, import_node_fs9.mkdirSync)(path, { recursive: true, mode: 448 });
  }
  return paths;
}
var PROFILE_STATE_ACCESS_TOKEN = /^[a-f0-9-]{36}$/;
function profileStateAccessPidNamespace() {
  if (process.platform !== "linux") {
    return null;
  }
  try {
    return (0, import_node_fs9.readlinkSync)("/proc/self/ns/pid");
  } catch {
    return null;
  }
}
function readOwner(path) {
  try {
    if (!(0, import_node_fs9.lstatSync)(path).isFile()) {
      throw new ProfileStateAccessError(`Profile state owner is not a regular file: ${path}`);
    }
    const owner = JSON.parse((0, import_node_fs9.readFileSync)(path, "utf8"));
    if (typeof owner === "object" && owner !== null && "token" in owner && typeof owner.token === "string" && PROFILE_STATE_ACCESS_TOKEN.test(owner.token) && "pid" in owner && typeof owner.pid === "number" && Number.isSafeInteger(owner.pid) && owner.pid > 0 && "host" in owner && typeof owner.host === "string" && owner.host.length > 0 && "platform" in owner && typeof owner.platform === "string" && "pidNamespace" in owner && (owner.pidNamespace === null || typeof owner.pidNamespace === "string")) {
      return {
        token: owner.token,
        pid: owner.pid,
        host: owner.host,
        platform: owner.platform,
        pidNamespace: owner.pidNamespace,
        bootIdentity: "bootIdentity" in owner && typeof owner.bootIdentity === "string" ? owner.bootIdentity : null,
        machineIdentity: "machineIdentity" in owner && typeof owner.machineIdentity === "string" ? owner.machineIdentity : null,
        processStartIdentity: "processStartIdentity" in owner && typeof owner.processStartIdentity === "string" && /^(?:(?:linux-start-ticks|darwin-utc-start-ms|wall-time-ms):\d+|win32-creation-ms:[1-9]\d*)$/.test(
          owner.processStartIdentity
        ) && Number.isSafeInteger(Number(owner.processStartIdentity.split(":")[1])) ? owner.processStartIdentity : null
      };
    }
  } catch (error) {
    if (hasCode(error, "ENOENT")) {
      return void 0;
    }
    throw new ProfileStateAccessError(`Profile state ownership is unverifiable: ${path}`);
  }
  throw new ProfileStateAccessError(`Profile state ownership is malformed: ${path}`);
}
function ownerExited(owner, path) {
  const currentBoot = profileStateAccessBootIdentity();
  const currentMachine = profileStateAccessMachineIdentity();
  const sameBoot = Boolean(owner.bootIdentity && owner.bootIdentity === currentBoot);
  const sameMachine = Boolean(owner.machineIdentity && owner.machineIdentity === currentMachine);
  const win325 = process.platform === "win32";
  const host = (0, import_node_os3.hostname)();
  const sameHost = win325 ? owner.host.toLowerCase() === host.toLowerCase() : owner.host === host;
  if (!sameHost && (win325 || !sameBoot) || owner.platform !== process.platform || !sameBoot && owner.machineIdentity && currentMachine && !sameMachine) {
    return false;
  }
  if (sameHost && sameMachine && owner.bootIdentity && currentBoot && !sameBoot) {
    return !profileStateAccessWrittenThisBoot(path);
  }
  if (process.platform === "linux" && (owner.pidNamespace === null || owner.pidNamespace !== profileStateAccessPidNamespace())) {
    return false;
  }
  const signal = inspectProcessSignal(owner.pid);
  if (signal !== "occupied" && signal !== "permission_denied") {
    return signal === "missing";
  }
  const recordedStart = owner.processStartIdentity;
  const canCompareStart = sameBoot || win325 && sameHost && (sameMachine || owner.machineIdentity == null);
  const actualStart = !canCompareStart || recordedStart == null ? null : profileStateAccessProcessIdentity(owner.pid);
  return actualStart !== null && recordedStart != null && actualStart.split(":")[0] === recordedStart.split(":")[0] && (actualStart.startsWith("darwin-utc-start-ms:") ? !startTimesWithinTolerance(
    Number(actualStart.split(":")[1]),
    Number(recordedStart.split(":")[1]),
    START_TIME_TOLERANCE_MS
  ) : actualStart !== recordedStart);
}
function hasCode(error, code) {
  return typeof error === "object" && error !== null && "code" in error && error.code === code;
}
function removeOwnerEntry(path) {
  try {
    (0, import_node_fs9.unlinkSync)(path);
  } catch (error) {
    if (!hasCode(error, "ENOENT")) {
      throw error;
    }
  }
}
function removeEmptyOwnerDirectory(path) {
  try {
    (0, import_node_fs9.rmdirSync)(path);
  } catch (error) {
    if (!["ENOENT", "ENOTEMPTY", "EEXIST", "EBUSY"].some((code) => hasCode(error, code))) {
      throw error;
    }
  }
}
function reclaimExitedOwner(path) {
  let entries;
  try {
    if (!(0, import_node_fs9.lstatSync)(path).isDirectory()) {
      throw new ProfileStateAccessError(`Profile state owner is not a directory: ${path}`);
    }
    entries = (0, import_node_fs9.readdirSync)(path);
  } catch (error) {
    if (hasCode(error, "ENOENT")) {
      return;
    }
    throw error;
  }
  for (const entry of entries) {
    const token = entry.endsWith(".owner") ? entry.slice(0, -6) : "";
    if (!PROFILE_STATE_ACCESS_TOKEN.test(token)) {
      throw new ProfileStateAccessError(`Profile state ownership is unverifiable: ${path}`);
    }
    const owner = readOwner((0, import_node_path10.join)(path, entry));
    if (owner === void 0) {
      continue;
    }
    if (owner.token !== token || !ownerExited(owner, (0, import_node_path10.join)(path, entry))) {
      throw new ProfileStateAccessError(
        `Profile state is in use or its owner is unverifiable: ${path}. Stop Orca and orcad on every host using this profile, then retry. If this remains, verify PID ${owner.pid} on ${owner.host} has exited before removing its owner entry ${(0, import_node_path10.join)(path, entry)}.`
      );
    }
    removeOwnerEntry((0, import_node_path10.join)(path, entry));
  }
  removeEmptyOwnerDirectory(path);
}
function publishAccessOwner(paths, exclusive) {
  const token = (0, import_node_crypto.randomUUID)();
  const candidate = (0, import_node_path10.join)(paths.candidates, token);
  const target = exclusive ? paths.maintenance : (0, import_node_path10.join)(paths.participants, token);
  const entry = `${token}.owner`;
  (0, import_node_fs9.mkdirSync)(candidate, { mode: 448 });
  let published = false;
  try {
    (0, import_node_fs9.writeFileSync)(
      (0, import_node_path10.join)(candidate, entry),
      JSON.stringify({
        token,
        pid: process.pid,
        host: (0, import_node_os3.hostname)(),
        platform: process.platform,
        pidNamespace: profileStateAccessPidNamespace(),
        bootIdentity: profileStateAccessBootIdentity(),
        machineIdentity: profileStateAccessMachineIdentity(),
        processStartIdentity: profileStateAccessProcessIdentity(process.pid)
      }),
      {
        flag: "wx",
        mode: 384
      }
    );
    fsyncFileSync((0, import_node_path10.join)(candidate, entry));
    bestEffortFsyncDirectorySync(candidate);
    for (let attempt = 0; ; attempt += 1) {
      try {
        renameFileWithWindowsRetry(candidate, target);
        published = true;
        break;
      } catch (error) {
        if (!exclusive || attempt >= 2) {
          throw error;
        }
        reclaimExitedOwner(target);
      }
    }
    bestEffortFsyncDirectorySync((0, import_node_path10.dirname)(target));
    bestEffortFsyncDirectorySync(paths.candidates);
  } catch (error) {
    if (published) {
      removeOwnerEntry((0, import_node_path10.join)(target, entry));
      removeEmptyOwnerDirectory(target);
    }
    throw error;
  } finally {
    if (!published) {
      removeOwnerEntry((0, import_node_path10.join)(candidate, entry));
      removeEmptyOwnerDirectory(candidate);
    }
  }
  let released = false;
  return {
    token,
    assertActive() {
      if (released || readOwner((0, import_node_path10.join)(target, entry))?.token !== token) {
        throw new ProfileStateAccessError("Profile state access has already been released");
      }
    },
    release() {
      if (released) {
        return;
      }
      removeOwnerEntry((0, import_node_path10.join)(target, entry));
      removeEmptyOwnerDirectory(target);
      released = true;
    }
  };
}

// trees/p61649/src/main/persistence/profile-state/access/profile-state-access.ts
var maintenanceRoots = /* @__PURE__ */ new WeakMap();
function assertProfileStateMaintenance(maintenance, profile) {
  const root = maintenanceRoots.get(maintenance);
  if (root === void 0 || !/^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/.test(profile.profileId)) {
    throw new ProfileStateAccessError(
      "Profile state recovery requires an acquired maintenance owner"
    );
  }
  maintenance.assertActive();
  const expectedDirectory = (0, import_node_path11.join)(root, "profiles", profile.profileId);
  for (const [path, expectedName] of [
    [profile.dataFile, "orca-data.json"],
    [profile.databasePath, "profile-state.db"]
  ]) {
    if (!samePath((0, import_node_fs10.realpathSync)((0, import_node_path11.dirname)(path)), expectedDirectory) || !samePath((0, import_node_path11.basename)(path), expectedName)) {
      throw new ProfileStateAccessError(
        "Profile state recovery paths do not belong to the maintenance root"
      );
    }
    try {
      if ((0, import_node_fs10.lstatSync)(path).isSymbolicLink()) {
        throw new ProfileStateAccessError("Profile state recovery cannot replace a symbolic link");
      }
    } catch (error) {
      if (!hasCode(error, "ENOENT")) {
        throw error;
      }
    }
  }
}
function samePath(left, right) {
  return process.platform === "win32" ? left.toLowerCase() === right.toLowerCase() : left === right;
}
function acquireProfileStateMaintenance(userDataPath) {
  const paths = profileStateAccessPaths(userDataPath);
  const owner = publishAccessOwner(paths, true);
  try {
    for (const entry of (0, import_node_fs10.readdirSync)(paths.participants)) {
      reclaimExitedOwner((0, import_node_path11.join)(paths.participants, entry));
    }
    const maintenance = {
      ...owner,
      assertProfile(profileId, dataFile, databasePath) {
        assertProfileStateMaintenance(maintenance, { profileId, dataFile, databasePath });
      }
    };
    maintenanceRoots.set(maintenance, (0, import_node_path11.dirname)(paths.root));
    return maintenance;
  } catch (error) {
    owner.release();
    throw error;
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  acquireProfileStateMaintenance,
  currentLinuxBootStartedAtMs,
  parseDarwinPlatformUuid,
  peekProfileStateAccessMachineIdentity,
  profileStateAccessBootIdentity,
  profileStateAccessMachineIdentity,
  profileStateAccessProcessIdentity,
  profileStateAccessWrittenThisBoot,
  seedProfileStateAccessMachineIdentity
});
