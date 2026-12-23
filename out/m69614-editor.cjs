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

// entries/editor.ts
var editor_exports = {};
__export(editor_exports, {
  EXTERNAL_EDITOR_CLI_COMMAND: () => EXTERNAL_EDITOR_CLI_COMMAND,
  launchExternalEditor: () => launchExternalEditor,
  resolveExternalEditorExecutable: () => resolveExternalEditorExecutable,
  resolveExternalEditorLaunchSpec: () => resolveExternalEditorLaunchSpec
});
module.exports = __toCommonJS(editor_exports);

// trees/m69614/src/shared/shell/launch/shell-argument-quoting.ts
function quotePosixShell(value) {
  return `'${value.replace(/'/g, "'\\''")}'`;
}
function isPlainShellWord(value) {
  return /^[a-zA-Z0-9_./@:-]+$/.test(value);
}
function quotePosixShellUnlessPlain(value) {
  return isPlainShellWord(value) ? value : quotePosixShell(value);
}

// trees/m69614/src/main/external-editors/external-editor-launch.ts
var import_node_child_process2 = require("node:child_process");

// trees/m69614/src/packages/process-host/src/windows-command-line.ts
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

// trees/m69614/src/packages/process-host/src/windows-cmd-shim-resolution.ts
var import_node_fs = require("node:fs");
var import_node_path2 = require("node:path");

// trees/m69614/src/packages/process-host/src/windows-cmd-shim-parser.ts
var import_node_path = require("node:path");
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
  return !UNSAFE_SHIM_PATH.test(spelled) && !import_node_path.win32.isAbsolute(spelled);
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

// trees/m69614/src/packages/process-host/src/windows-cmd-shim-resolution.ts
var DISABLE_FLAG = "ORCA_DISABLE_CMD_SHIM_RESOLUTION";
var MAX_SHIM_BYTES = 64 * 1024;
var DIRECT_TARGET_EXTENSIONS = [".exe", ".com"];
var parseCache = /* @__PURE__ */ new Map();
var PARSE_CACHE_LIMIT = 256;
var nodeCache = /* @__PURE__ */ new Map();
var NODE_CACHE_LIMIT = 256;
function statFile(path) {
  try {
    const stats = (0, import_node_fs.statSync)(path);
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
    contents = (0, import_node_fs.readFileSync)(program, "utf8");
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
    if (trimmed && import_node_path2.win32.isAbsolute(trimmed)) {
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
  const sibling = import_node_path2.win32.join(directory, "node.exe");
  if (statFile(sibling)) {
    return sibling;
  }
  const extensions = parsePathextExtensions(pathExtValue);
  for (const entry of absoluteWindowsPathEntries(pathValue)) {
    for (const extension of extensions) {
      const candidate = import_node_path2.win32.join(entry, `node${extension}`);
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
  if (isShimResolutionDisabled(env) || !import_node_path2.win32.isAbsolute(program)) {
    return null;
  }
  const parsed = readParsedShim(program);
  if (!parsed) {
    return null;
  }
  const directory = import_node_path2.win32.dirname(program);
  if (parsed.kind === "direct") {
    const target = import_node_path2.win32.resolve(directory, parsed.target);
    if (!hasDirectTargetExtension(target)) {
      return null;
    }
    return statFile(target) ? { program: target, prefixArgs: [] } : null;
  }
  const script = import_node_path2.win32.resolve(directory, parsed.script);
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

// trees/m69614/src/packages/process-host/src/native-executable-resolution.ts
var import_node_fs2 = require("node:fs");
var import_promises = require("node:fs/promises");
var import_node_path3 = require("node:path");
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
    stats = (0, import_node_fs2.statSync)(file);
  } catch (error) {
    return statFailure(error);
  }
  if (!stats.isFile()) {
    return NATIVE_LOOKUP;
  }
  try {
    (0, import_node_fs2.accessSync)(file, import_node_fs2.constants.X_OK);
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
    await (0, import_promises.access)(file, import_node_fs2.constants.X_OK);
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
    return this.platform === "darwin" && program.length > 0 && !program.includes("/") && !program.includes("\0") && typeof path === "string" && path.length > 0 && path.split(":").every((entry) => import_node_path3.posix.isAbsolute(entry)) ? JSON.stringify([program, path]) : null;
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

// trees/m69614/src/packages/process-host/src/windows-path-executable.ts
var import_node_fs3 = require("node:fs");
var import_node_path6 = require("node:path");

// trees/m69614/src/packages/process-host/src/windows-path-probe-async.ts
var import_node_path5 = require("node:path");

// trees/m69614/src/packages/process-host/src/windows-system-binary.ts
var import_node_path4 = require("node:path");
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
  return import_node_path4.win32.join(windowsSystemRoot(env, fallbackEnv), "System32", "cmd.exe");
}
function windowsSystem32Binary(fileName, env = process.env) {
  return import_node_path4.win32.join(windowsSystemRoot(env), "System32", fileName);
}

// trees/m69614/src/packages/process-host/src/windows-path-probe-async.ts
function normalizeWindowsDirKey(dir) {
  const normalized = import_node_path5.win32.normalize(dir).replace(/[\\/]+$/, "").toLowerCase();
  return normalized || dir.toLowerCase();
}
function searchWindowsPathDirectories(pathValue, env) {
  const dirs = [];
  const seen = /* @__PURE__ */ new Set();
  for (const rawEntry of pathValue.split(";")) {
    const trimmed = rawEntry.trim().replace(/^"(.*)"$/, "$1");
    if (!trimmed || !import_node_path5.win32.isAbsolute(trimmed)) {
      continue;
    }
    const key = normalizeWindowsDirKey(trimmed);
    if (!seen.has(key)) {
      seen.add(key);
      dirs.push(trimmed);
    }
  }
  const system32Dir = import_node_path5.win32.join(windowsSystemRoot(env), "System32");
  if (!seen.has(normalizeWindowsDirKey(system32Dir))) {
    dirs.push(system32Dir);
  }
  return dirs;
}

// trees/m69614/src/packages/process-host/src/windows-path-executable.ts
var LIBUV_WINDOWS_EXTENSIONS = [".com", ".exe"];
var CMD_SHIM_EXTENSIONS = [".cmd", ".bat"];
var CACHE_LIMIT = 256;
var POSITIVE_CACHE_TTL_MS = 5e3;
var NEGATIVE_CACHE_TTL_MS = 5e3;
var executableCache = /* @__PURE__ */ new Map();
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
    return (0, import_node_fs3.statSync)(filePath).isFile();
  } catch (error) {
    const code = error instanceof Error && "code" in error ? error.code : void 0;
    if (code === "ENOENT" || code === "ENOTDIR") {
      return false;
    }
    try {
      return !(0, import_node_fs3.lstatSync)(filePath).isDirectory();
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
      const candidate = import_node_path6.win32.join(dir, name);
      if (isFile(candidate)) {
        return candidate;
      }
    }
  }
  return null;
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

// trees/m69614/src/packages/process-host/src/wsl-distro-allowlist.ts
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

// trees/m69614/src/packages/process-host/src/wsl-not-installed-latch.ts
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

// trees/m69614/src/packages/process-host/src/spawn-resolution.ts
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

// trees/m69614/src/packages/process-host/src/spawn-observer.ts
var import_node_fs4 = require("node:fs");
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
      (0, import_node_fs4.appendFileSync)(log, `${JSON.stringify({ file: command, args, at: Date.now(), stack })}
`);
    } catch {
    }
  }
}
function hasSpawnObserver() {
  return observer !== null || e2eSpawnLog() !== void 0;
}

// trees/m69614/src/packages/process-host/src/native-process-spawn.ts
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

// trees/m69614/src/packages/process-host/src/process-spec.ts
var DEFAULT_MAX_OUTPUT_BYTES = 8 * 1024 * 1024;

// trees/m69614/src/packages/process-host/src/spawn-process.ts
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

// trees/m69614/src/packages/process-host/src/process-tree-termination.ts
var MAX_PS_OUTPUT_BYTES = 8 * 1024 * 1024;

// trees/m69614/src/main/external-editors/external-editor-launch.ts
var import_node_fs7 = require("node:fs");
var import_node_path19 = require("node:path");

// trees/m69614/src/shared/file-access/wsl-paths.ts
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

// trees/m69614/src/shared/editor/launch/remote-ssh-editor-launcher.ts
var VSCODE_LAUNCHER_NAMES = /* @__PURE__ */ new Set(["code", "code-insiders", "code - insiders"]);
var CURSOR_LAUNCHER_NAMES = /* @__PURE__ */ new Set(["cursor", "grok-build"]);
var CURSOR_MAC_BUNDLE_CODE_CLI = /\/(?:Cursor|Grok Build)\.app\/Contents\/Resources\/app\/bin\/code$/i;
function stripMatchingQuotes(value) {
  const trimmed = value.trim();
  const quote = trimmed[0];
  if ((quote === '"' || quote === "'") && trimmed.endsWith(quote)) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}
function getLauncherName(command) {
  const segments = stripMatchingQuotes(command).split(/[\\/]/);
  const fileName = segments.at(-1) ?? "";
  return fileName.replace(/\.(?:cmd|exe|bat)$/i, "").toLowerCase();
}
function isVsCodeLauncherExecutable(command) {
  return VSCODE_LAUNCHER_NAMES.has(getLauncherName(command));
}
function isCursorLauncherExecutable(command) {
  return CURSOR_LAUNCHER_NAMES.has(getLauncherName(command)) || CURSOR_MAC_BUNDLE_CODE_CLI.test(stripMatchingQuotes(command));
}

// trees/m69614/src/shared/shell/command-resolution/node-cli-command-resolution.ts
var import_node_os4 = require("node:os");
var import_node_path13 = require("node:path");

// trees/m69614/src/shared/shell/launch/cli-runtime-pairing-inputs.ts
var import_node_fs5 = require("node:fs");
var NATIVE_EXECUTABLE_MAGIC = [
  [127, 69, 76, 70],
  // ELF
  [207, 250, 237, 254],
  // Mach-O 64-bit
  [206, 250, 237, 254],
  // Mach-O 32-bit
  [202, 254, 186, 190],
  // Mach-O universal
  [77, 90]
  // Windows PE
];
var NATIVE_EXECUTABLE_HEAD_BYTES = 4;
function hasNativeExecutableMagic(head) {
  return NATIVE_EXECUTABLE_MAGIC.some(
    (magic) => head.length >= magic.length && magic.every((byte, index) => head[index] === byte)
  );
}
function isNativeExecutable(commandPath) {
  let fd = null;
  try {
    fd = (0, import_node_fs5.openSync)(commandPath, "r");
    const head = Buffer.alloc(NATIVE_EXECUTABLE_HEAD_BYTES);
    return hasNativeExecutableMagic(head.subarray(0, (0, import_node_fs5.readSync)(fd, head, 0, head.length, 0)));
  } catch {
    return false;
  } finally {
    if (fd !== null) {
      try {
        (0, import_node_fs5.closeSync)(fd);
      } catch {
      }
    }
  }
}

// trees/m69614/src/shared/shell/command-resolution/fnm-default-alias-dirs.ts
var import_node_path7 = require("node:path");
function getFnmPathSeedDirectories(platform, homePath) {
  if (platform !== "win32") {
    return [(0, import_node_path7.join)(homePath, ".fnm", "aliases", "default", "bin")];
  }
  const fnmDir = process.env.FNM_DIR;
  const appData = process.env.APPDATA || (0, import_node_path7.join)(homePath, "AppData", "Roaming");
  const baseDirs = fnmDir ? [fnmDir] : [(0, import_node_path7.join)(appData, "fnm"), (0, import_node_path7.join)(homePath, ".fnm")];
  return baseDirs.map((baseDir) => (0, import_node_path7.join)(baseDir, "aliases", "default"));
}
function absoluteEnvDir(name) {
  const value = process.env[name];
  return value && import_node_path7.posix.isAbsolute(value) ? value : void 0;
}
function* fnmDefaultAliasDirectories(platform, homePath) {
  if (platform === "win32") {
    return getFnmPathSeedDirectories(platform, homePath);
  }
  const dataHome = absoluteEnvDir("XDG_DATA_HOME") ?? (0, import_node_path7.join)(homePath, ".local", "share");
  const fnmDir = absoluteEnvDir("FNM_DIR");
  const baseDirs = [...fnmDir ? [fnmDir] : [], (0, import_node_path7.join)(dataHome, "fnm"), (0, import_node_path7.join)(homePath, ".fnm")];
  if (platform === "darwin") {
    baseDirs.push((0, import_node_path7.join)(homePath, "Library", "Application Support", "fnm"));
  }
  const directories = [];
  for (const baseDir of new Set(baseDirs)) {
    if ((yield { kind: "dirs", path: baseDir }) !== null) {
      directories.push((0, import_node_path7.join)(baseDir, "aliases", "default", "bin"));
    }
  }
  return directories;
}

// trees/m69614/src/shared/shell/command-resolution/nvm-version-directories.ts
var import_node_path10 = require("node:path");

// trees/m69614/src/shared/shell/command-resolution/cli-fs-reads.ts
var import_node_fs6 = require("node:fs");

// trees/m69614/src/shared/shell/command-resolution/codex-app-launcher.ts
var import_node_os3 = require("node:os");
var import_node_path9 = require("node:path");

// trees/m69614/src/shared/shell/command-resolution/windows-codex-app-dirs.ts
var import_node_os2 = require("node:os");

// trees/m69614/src/shared/shell/command-resolution/windows-codex-msix-parsing.ts
var import_node_path8 = require("node:path");

// trees/m69614/src/shared/concurrency/promise-settlement-waiters.ts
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
    return new Promise((resolve2, reject) => {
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
        resolve: resolve2,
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
    (resolve2, reject) => settleWaiter(settlement, { resolve: resolve2, reject, onFulfilled })
  );
}
function createDefaultAbortError() {
  const error = new Error("Promise settlement wait aborted");
  error.name = "AbortError";
  return error;
}

// trees/m69614/src/shared/shell/command-resolution/windows-codex-msix-parsing.ts
var WINDOWS_DRIVE_PATH_PATTERN = /^[A-Za-z]:[\\/]/;
var CACHE_TTL_MS = 3e4;
var CACHE_LIMIT2 = 8;
var joinPackageSubpath = (root, ...segments) => process.platform === "win32" || WINDOWS_DRIVE_PATH_PATTERN.test(root) || root.startsWith("\\\\") ? import_node_path8.win32.join(root, ...segments) : (0, import_node_path8.join)(root, ...segments);
function createBoundedAsyncCache() {
  const entries = /* @__PURE__ */ new Map();
  const inFlight = /* @__PURE__ */ new Map();
  const writeEntry = (key, value, at) => {
    if (!entries.has(key) && entries.size >= CACHE_LIMIT2) {
      entries.delete(entries.keys().next().value);
    }
    entries.set(key, { at, value });
  };
  return {
    peekLastKnown: (key) => entries.get(key)?.value,
    peekFresh: (key) => {
      const hit = entries.get(key);
      return hit && Date.now() - hit.at < CACHE_TTL_MS ? hit.value : void 0;
    },
    remember: (key, value) => {
      writeEntry(key, value, Date.now());
    },
    async getOrLoad(key, load, signal) {
      const abort = () => signal?.reason ?? new DOMException("The operation was aborted.", "AbortError");
      if (signal?.aborted) {
        throw abort();
      }
      const hit = entries.get(key);
      if (hit && Date.now() - hit.at < CACHE_TTL_MS) {
        return hit.value;
      }
      let waiters = inFlight.get(key);
      if (!waiters) {
        const created = new PromiseSettlementWaiters(
          load().then((value) => {
            writeEntry(key, value, Date.now());
            return value;
          }).finally(() => {
            if (inFlight.get(key) === created) {
              inFlight.delete(key);
            }
          })
        );
        waiters = created;
        inFlight.set(key, created);
      }
      return waiters.wait({ signal, createAbortError: abort });
    },
    clear: () => {
      entries.clear();
      inFlight.clear();
    }
  };
}

// trees/m69614/src/shared/shell/command-resolution/windows-codex-app-dirs.ts
var windowsDirCache = createBoundedAsyncCache();
function lookupContext(homePath, env) {
  const readEnv = (names) => names.map((n) => env[n]?.trim()).find(Boolean);
  const localAppData = readEnv(["LOCALAPPDATA", "LocalAppData"]) ?? joinPackageSubpath(homePath, "AppData", "Local");
  const raw = [
    readEnv(["ProgramW6432", "PROGRAMW6432"]),
    readEnv(["ProgramFiles", "PROGRAMFILES"])
  ].filter((r) => Boolean(r));
  const programFilesRoots = [
    ...new Map((raw.length ? raw : ["C:\\Program Files"]).map((r) => [r.toLowerCase(), r])).values()
  ];
  const key = JSON.stringify(
    [homePath, localAppData, ...programFilesRoots].map((s) => s.toLowerCase())
  );
  return { key, localAppData, programFilesRoots };
}
var peekWindowsCodexAppBinDirectoriesCached = (homePath = (0, import_node_os2.homedir)(), env = process.env) => {
  const cached = windowsDirCache.peekLastKnown(lookupContext(homePath, env).key);
  return cached ? [...cached] : void 0;
};
var readWindowsCodexAppBinDirectoriesCached = (homePath = (0, import_node_os2.homedir)(), env = process.env) => peekWindowsCodexAppBinDirectoriesCached(homePath, env) ?? [];

// trees/m69614/src/shared/shell/command-resolution/codex-app-launcher.ts
var MACOS_APPS = ["ChatGPT.app", "Codex.app"];
var MACOS_SUBDIRS = ["Contents/Resources/codex-cli/bin", "Contents/Resources"];
var foundBinCache = createBoundedAsyncCache();
var foundBinCacheKey = (platform, homePath) => `${platform}\0${normalizePathDir(homePath, platform)}`;
var macosAppDirs = (homePath) => {
  const roots = [import_node_path9.posix.join(homePath, "Applications"), "/Applications"];
  return MACOS_SUBDIRS.flatMap(
    (sub) => roots.flatMap((root) => MACOS_APPS.map((app) => import_node_path9.posix.join(root, app, sub)))
  );
};
var normalizePathDir = (entry, platform) => {
  const s = entry.trim();
  return platform === "win32" ? import_node_path9.win32.normalize(s.replace(/^"(.*)"$/, "$1").trim()).replace(/[\\/]+$/, "").toLowerCase() : import_node_path9.posix.normalize(s).replace(/\/+$/, "");
};
var readCodexAppBinDirectoriesSync = (platform = process.platform, home = (0, import_node_os3.homedir)(), env = process.env) => platform === "darwin" ? macosAppDirs(home) : platform === "win32" ? readWindowsCodexAppBinDirectoriesCached(home, env) : [];
function* firstCodexAppFallback(commandName, platform, homePath, executableNames, installDirAllowed) {
  if (commandName !== "codex") {
    return null;
  }
  const canUseCache = !installDirAllowed && (platform === "darwin" || platform === "win32");
  const cacheKey = canUseCache ? foundBinCacheKey(platform, homePath) : null;
  if (cacheKey) {
    const cached = foundBinCache.peekFresh(cacheKey);
    if (cached !== void 0) {
      return cached;
    }
  }
  const dirs = yield { kind: "codex-app-dirs", platform, homePath };
  if (!Array.isArray(dirs)) {
    return null;
  }
  for (const dir of installDirAllowed ? dirs.filter(installDirAllowed) : dirs) {
    for (const name of executableNames) {
      const candidate = joinPackageSubpath(dir, name);
      if ((yield { kind: "runnable", platform, path: candidate }) === true) {
        if (cacheKey) {
          foundBinCache.remember(cacheKey, candidate);
        }
        return candidate;
      }
    }
  }
  if (cacheKey && platform === "darwin") {
    foundBinCache.remember(cacheKey, null);
  }
  return null;
}

// trees/m69614/src/shared/shell/command-resolution/cli-fs-reads.ts
function isRunnableCommand(platform, candidate) {
  try {
    if (!(0, import_node_fs6.statSync)(candidate).isFile()) {
      return false;
    }
    if (platform === "win32") {
      return true;
    }
    (0, import_node_fs6.accessSync)(candidate, import_node_fs6.constants.X_OK);
    return true;
  } catch {
    return false;
  }
}
function readSync2(read) {
  try {
    switch (read.kind) {
      case "runnable":
        return isRunnableCommand(read.platform, read.path);
      case "file":
        return (0, import_node_fs6.statSync)(read.path).isFile() ? (0, import_node_fs6.readFileSync)(read.path, "utf8") : null;
      case "dirs":
        return (0, import_node_fs6.readdirSync)(read.path, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name);
      case "native":
        return isNativeExecutable(read.path);
      case "codex-app-dirs":
        return readCodexAppBinDirectoriesSync(read.platform, read.homePath);
    }
  } catch {
    return null;
  }
}
function runCliFsReadsSync(reads) {
  let step = reads.next();
  while (!step.done) {
    step = reads.next(readSync2(step.value));
  }
  return step.value;
}

// trees/m69614/src/shared/shell/command-resolution/nvm-version-directories.ts
function parseVersionSegment(raw) {
  return raw.replace(/^v/i, "").split(".").map((segment) => Number.parseInt(segment, 10)).map((segment) => Number.isFinite(segment) ? segment : 0);
}
function compareVersionDesc(left, right) {
  const leftParts = parseVersionSegment(left);
  const rightParts = parseVersionSegment(right);
  const length = Math.max(leftParts.length, rightParts.length);
  for (let index = 0; index < length; index += 1) {
    const delta = (rightParts[index] ?? 0) - (leftParts[index] ?? 0);
    if (delta !== 0) {
      return delta;
    }
  }
  return right.localeCompare(left);
}
var NVM_ALIAS_CHAIN_LIMIT = 10;
function* resolveNvmDefaultVersion(nvmVersionsDir, installed) {
  const aliasDir = (0, import_node_path10.join)(nvmVersionsDir, "..", "..", "alias");
  let token = yield* readNvmAlias((0, import_node_path10.join)(aliasDir, "default"));
  const seen = /* @__PURE__ */ new Set();
  for (let hop = 0; token && hop < NVM_ALIAS_CHAIN_LIMIT; hop += 1) {
    if (seen.has(token)) {
      return null;
    }
    seen.add(token);
    const next = yield* readNvmAlias((0, import_node_path10.join)(aliasDir, token));
    if (!next) {
      break;
    }
    token = next;
  }
  if (!token) {
    return null;
  }
  if (token === "system" || token === "node" || token === "stable") {
    return null;
  }
  return matchNvmVersion(token, installed);
}
function* readNvmAlias(aliasPath) {
  if (aliasPath.includes("..")) {
    return null;
  }
  const contents = yield { kind: "file", path: aliasPath };
  const value = typeof contents === "string" ? contents.trim() : "";
  return value.length > 0 ? value : null;
}
function matchNvmVersion(token, installed) {
  if (!/^v?(0|[1-9]\d*)(\.(0|[1-9]\d*))*$/.test(token)) {
    return null;
  }
  const wanted = parseVersionSegment(token);
  const matches = installed.filter((entry) => {
    const parts = parseVersionSegment(entry);
    return wanted.every((segment, index) => parts[index] === segment);
  });
  return matches.sort(compareVersionDesc)[0] ?? null;
}
function* nvmVersionDirectories(homePath) {
  const nvmVersionsDir = (0, import_node_path10.join)(homePath, ".nvm", "versions", "node");
  const entries = yield { kind: "dirs", path: nvmVersionsDir };
  if (!Array.isArray(entries)) {
    return [];
  }
  const installed = entries.sort(compareVersionDesc);
  const preferred = yield* resolveNvmDefaultVersion(nvmVersionsDir, installed);
  const ordered = preferred ? [preferred, ...installed.filter((entry) => entry !== preferred)] : installed;
  return ordered.map((entry) => (0, import_node_path10.join)(nvmVersionsDir, entry, "bin"));
}

// trees/m69614/src/shared/shell/command-resolution/system-cli-install-dirs.ts
var import_node_path12 = require("node:path");

// trees/m69614/src/shared/shell/command-resolution/windows-append-only-seed-dirs.ts
var import_node_path11 = require("node:path");
function getWindowsPackageManagerBinDirectories(homePath) {
  return [
    (0, import_node_path11.join)(homePath, "AppData", "Roaming", "npm"),
    (0, import_node_path11.join)(homePath, "AppData", "Local", "pnpm"),
    (0, import_node_path11.join)(homePath, "AppData", "Local", "Yarn", "bin")
  ];
}

// trees/m69614/src/shared/shell/command-resolution/system-cli-install-dirs.ts
function getBaseVersionManagerDirectories(platform, homePath, fnmDirectories) {
  const dirs = [
    (0, import_node_path12.join)(homePath, ".volta", "bin"),
    (0, import_node_path12.join)(homePath, ".asdf", "shims"),
    ...fnmDirectories,
    (0, import_node_path12.join)(homePath, ".local", "share", "mise", "shims"),
    (0, import_node_path12.join)(homePath, ".local", "bin")
  ];
  if (platform === "win32") {
    dirs.push(
      (0, import_node_path12.join)(homePath, "AppData", "Local", "Programs", "OpenAI", "Codex", "bin"),
      (0, import_node_path12.join)(homePath, "AppData", "Local", "agy", "bin"),
      (0, import_node_path12.join)(homePath, "AppData", "Local", "qwen-code", "bin"),
      ...getWindowsPackageManagerBinDirectories(homePath)
    );
  } else {
    dirs.push(
      platform === "darwin" ? (0, import_node_path12.join)(homePath, "Library", "pnpm") : (0, import_node_path12.join)(homePath, ".local", "share", "pnpm"),
      (0, import_node_path12.join)(homePath, ".yarn", "bin")
    );
  }
  dirs.push((0, import_node_path12.join)(homePath, ".bun", "bin"));
  return dirs;
}
function getSystemCliInstallDirectories(platform, homePath) {
  if (platform === "win32") {
    return [];
  }
  const directories = [];
  if (platform === "darwin") {
    directories.push("/opt/homebrew/bin");
  }
  directories.push("/usr/local/bin");
  if (platform === "linux") {
    directories.push("/snap/bin", "/home/linuxbrew/.linuxbrew/bin");
  }
  directories.push(
    "/nix/var/nix/profiles/default/bin",
    (0, import_node_path12.join)(homePath, ".nix-profile", "bin"),
    (0, import_node_path12.join)(homePath, ".opencode", "bin"),
    (0, import_node_path12.join)(homePath, ".vite-plus", "bin"),
    (0, import_node_path12.join)(homePath, ".grok", "bin"),
    (0, import_node_path12.join)(homePath, ".minimax-code", "bin")
  );
  if (platform === "darwin") {
    directories.push("/opt/local/bin");
  }
  return directories;
}

// trees/m69614/src/shared/shell/command-resolution/executable-names.ts
function getExecutableNames(platform, commandName) {
  if (platform === "win32") {
    return [`${commandName}.cmd`, `${commandName}.exe`, `${commandName}.bat`, commandName];
  }
  return [commandName];
}

// trees/m69614/src/shared/shell/command-resolution/node-cli-command-resolution.ts
var stripWindowsPathQuotes = (entry) => entry.replace(/^"(.*)"$/, "$1");
function normalizePathEntry(platform, entry) {
  return platform === "win32" ? stripWindowsPathQuotes(entry.trim()).trim() : entry;
}
function splitPath(pathEnv, platform, pathDelimiter = platform === "win32" ? ";" : ":") {
  if (!pathEnv) {
    return [];
  }
  return pathEnv.split(pathDelimiter).map((entry) => normalizePathEntry(platform, entry.trim())).filter(Boolean);
}
function* firstRunnable(platform, directories, executableNames) {
  for (const directory of directories) {
    for (const executableName of executableNames) {
      const path = (0, import_node_path13.join)(directory, executableName);
      if ((yield { kind: "runnable", platform, path }) === true) {
        return path;
      }
    }
  }
  return null;
}
function* cliInstallDirectories(platform, homePath) {
  const fnmDirectories = yield* fnmDefaultAliasDirectories(platform, homePath);
  return [
    ...yield* nvmVersionDirectories(homePath),
    ...getBaseVersionManagerDirectories(platform, homePath, fnmDirectories),
    ...getSystemCliInstallDirectories(platform, homePath)
  ];
}
function* cliCommandLookup(commandName, options = {}) {
  const platform = options.platform ?? process.platform;
  const names = getExecutableNames(platform, commandName);
  const pathEnv = options.pathEnv ?? process.env.PATH ?? process.env.Path ?? null;
  const home = options.homePath ?? (0, import_node_os4.homedir)();
  const allow = options.installDirAllowed;
  return (yield* firstRunnable(platform, splitPath(pathEnv, platform), names)) ?? (yield* firstRunnable(
    platform,
    (yield* cliInstallDirectories(platform, home)).filter(allow ?? (() => true)),
    names
  )) ?? (yield* firstCodexAppFallback(commandName, platform, home, names, allow)) ?? commandName;
}
function resolveCliCommand(commandName, options = {}) {
  return runCliFsReadsSync(cliCommandLookup(commandName, options));
}
function expandLeadingHome(command, platform, homePath) {
  return command.startsWith("~/") || command.startsWith("~\\") ? (platform === "win32" ? import_node_path13.win32 : import_node_path13.posix).join(homePath ?? (0, import_node_os4.homedir)(), command.slice(2)) : command;
}

// trees/m69614/src/main/pty/shell-startup/appimage-terminal-env.ts
var import_node_path14 = require("node:path");
var APPIMAGE_RUNTIME_ENV_KEYS = [
  "APPIMAGE",
  "APPDIR",
  "ARGV0",
  "OWD",
  "APPIMAGE_LIBRARY_PATH"
];
var APPDIR_PATH_LIST_ENV_KEYS = [
  "PATH",
  "LD_LIBRARY_PATH",
  "XDG_DATA_DIRS",
  "GSETTINGS_SCHEMA_DIR"
];
var APPRUN_XDG_DATA_DIRS_SUFFIX = ":/usr/share/gnome:/usr/local/share/:/usr/share/";
function normalizeAppDir(value) {
  const trimmed = value?.trim().replace(/\/+$/, "") ?? "";
  return trimmed.startsWith("/") ? trimmed : null;
}
function isInsideAppDir(entry, appDir) {
  const normalized = entry.replace(/\/+$/, "");
  return normalized === appDir || normalized.startsWith(`${appDir}/`);
}
function removeAppDirPathEntries(value, appDir) {
  if (value === void 0) {
    return void 0;
  }
  const cleaned = value.split(import_node_path14.delimiter).filter((entry) => !isInsideAppDir(entry, appDir)).join(import_node_path14.delimiter);
  return cleaned.length > 0 ? cleaned : void 0;
}
function envWithoutAppImageRuntime(env) {
  const copy = {};
  for (const [key, value] of Object.entries(env)) {
    if (value !== void 0) {
      copy[key] = value;
    }
  }
  removeAppImageRuntimeEnv(copy);
  return copy;
}
function removeAppImageRuntimeEnv(env) {
  if (process.platform !== "linux" || !env.APPIMAGE && !env.APPDIR && !env.ARGV0) {
    return;
  }
  const appDir = normalizeAppDir(env.APPDIR);
  if (appDir) {
    const xdgDataDirs = env.XDG_DATA_DIRS;
    if (xdgDataDirs?.startsWith(`${appDir}/`) && xdgDataDirs.endsWith(APPRUN_XDG_DATA_DIRS_SUFFIX)) {
      env.XDG_DATA_DIRS = xdgDataDirs.slice(0, -APPRUN_XDG_DATA_DIRS_SUFFIX.length);
    }
    for (const key of APPDIR_PATH_LIST_ENV_KEYS) {
      const cleaned = removeAppDirPathEntries(env[key], appDir);
      if (cleaned === void 0) {
        delete env[key];
      } else {
        env[key] = cleaned;
      }
    }
  }
  for (const key of APPIMAGE_RUNTIME_ENV_KEYS) {
    delete env[key];
  }
}

// trees/m69614/src/main/external-editors/editor-launcher-name.ts
var import_node_path15 = require("node:path");
function stripMatchingQuotes2(value) {
  const trimmed = value.trim();
  const quote = trimmed[0];
  if ((quote === '"' || quote === "'") && trimmed.endsWith(quote)) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}
function hasMatchingOuterQuotes(value) {
  const trimmed = value.trim();
  const quote = trimmed[0];
  return (quote === '"' || quote === "'") && trimmed.endsWith(quote);
}
function getLeadingShellCommandToken(command) {
  const trimmed = command.trim();
  const quote = trimmed[0];
  if (quote === '"' || quote === "'") {
    const closingIndex = trimmed.indexOf(quote, 1);
    if (closingIndex > 0) {
      return trimmed.slice(1, closingIndex);
    }
  }
  return trimmed.split(/\s+/, 1)[0] ?? "";
}
function getLauncherBaseName(command, options = {}) {
  const normalized = options.shellCommand ? getLeadingShellCommandToken(command) : stripMatchingQuotes2(command);
  const name = normalized.includes("\\") ? import_node_path15.win32.basename(normalized) : (0, import_node_path15.basename)(normalized);
  return name.replace(/\.(?:cmd|exe|bat)$/i, "").toLowerCase();
}
function isWindowsBatchLauncher(command) {
  return /\.(?:cmd|bat)$/i.test(stripMatchingQuotes2(command));
}

// trees/m69614/src/main/external-editors/jetbrains-windows-gui-launchers.ts
var import_node_path16 = require("node:path");
var JETBRAINS_WINDOWS_CONSOLE_TO_GUI = {
  idea: "idea64",
  webstorm: "webstorm64",
  pycharm: "pycharm64",
  phpstorm: "phpstorm64",
  goland: "goland64",
  rider: "rider64",
  clion: "clion64",
  rubymine: "rubymine64",
  datagrip: "datagrip64",
  rustrover: "rustrover64",
  studio: "studio64"
};
var JETBRAINS_WINDOWS_GUI_NAMES = new Set(Object.values(JETBRAINS_WINDOWS_CONSOLE_TO_GUI));
function getGuiExecutableName(launcherBaseName) {
  if (JETBRAINS_WINDOWS_GUI_NAMES.has(launcherBaseName)) {
    return launcherBaseName;
  }
  return JETBRAINS_WINDOWS_CONSOLE_TO_GUI[launcherBaseName] ?? null;
}
function resolveColocatedJetBrainsGuiExecutable(resolvedCommand, fileExists) {
  const unquoted = stripMatchingQuotes2(resolvedCommand);
  const baseName = getLauncherBaseName(unquoted);
  const isBatch = /\.(?:cmd|bat)$/i.test(unquoted);
  const isExe = /\.exe$/i.test(unquoted);
  if (!isBatch && !isExe) {
    return null;
  }
  if (isExe) {
    const guiName2 = JETBRAINS_WINDOWS_CONSOLE_TO_GUI[baseName];
    if (!guiName2) {
      return null;
    }
    const candidate2 = import_node_path16.win32.join(import_node_path16.win32.dirname(unquoted), `${guiName2}.exe`);
    return fileExists(candidate2) ? candidate2 : null;
  }
  const guiName = getGuiExecutableName(baseName);
  if (!guiName) {
    return null;
  }
  const candidate = import_node_path16.win32.join(import_node_path16.win32.dirname(unquoted), `${guiName}.exe`);
  return fileExists(candidate) ? candidate : null;
}
function isJetBrainsConsoleShim(command, platform) {
  return platform === "win32" && isWindowsBatchLauncher(command) && getGuiExecutableName(getLauncherBaseName(command)) !== null;
}

// trees/m69614/src/main/external-editors/editor-bundled-cli-paths.ts
var import_node_os5 = require("node:os");
var import_node_path17 = require("node:path");
function listMacApplicationsPaths(bundleRelativePath) {
  return [
    import_node_path17.posix.join("/Applications", bundleRelativePath),
    import_node_path17.posix.join((0, import_node_os5.homedir)(), "Applications", bundleRelativePath)
  ];
}
function listVsCodeCliInstallPaths(command, platform) {
  if (command !== "code" && command !== "code-insiders") {
    return [];
  }
  const insiders = command === "code-insiders";
  if (platform === "darwin") {
    return listMacApplicationsPaths(
      import_node_path17.posix.join(
        insiders ? "Visual Studio Code - Insiders.app" : "Visual Studio Code.app",
        "Contents/Resources/app/bin/code"
      )
    );
  }
  if (platform === "win32") {
    const cli = import_node_path17.win32.join(
      insiders ? "Microsoft VS Code Insiders" : "Microsoft VS Code",
      "bin",
      `${command}.cmd`
    );
    const { LOCALAPPDATA, ProgramFiles } = process.env;
    return [
      ...LOCALAPPDATA ? [import_node_path17.win32.join(LOCALAPPDATA, "Programs", cli)] : [],
      ...ProgramFiles ? [import_node_path17.win32.join(ProgramFiles, cli)] : []
    ];
  }
  return [];
}
function listZedCliInstallPaths(command, platform) {
  if (command !== "zed" || platform !== "darwin") {
    return [];
  }
  return ["Zed.app", "Zed Preview.app", "Zed Nightly.app"].flatMap(
    (app) => listMacApplicationsPaths(import_node_path17.posix.join(app, "Contents/MacOS/cli"))
  );
}
function macAppShims(app, names) {
  return names.flatMap(
    (name) => listMacApplicationsPaths(import_node_path17.posix.join(app, "Contents/Resources/app/bin", name))
  );
}
function listCursorCliInstallPaths(command, platform) {
  if (command !== "cursor" && command !== "grok-build" || platform !== "darwin") {
    return [];
  }
  return command === "grok-build" ? macAppShims("Grok Build.app", ["grok-build", "cursor", "code"]) : [
    ...macAppShims("Cursor.app", ["cursor", "code"]),
    ...macAppShims("Grok Build.app", ["cursor", "grok-build", "code"])
  ];
}
function findBundledEditorCli(command, platform, fileExists) {
  return [
    ...listVsCodeCliInstallPaths(command, platform),
    ...listZedCliInstallPaths(command, platform),
    ...listCursorCliInstallPaths(command, platform)
  ].find((path) => fileExists(path)) ?? null;
}

// trees/m69614/src/main/external-editors/windows-gui-executable.ts
var import_promises2 = require("node:fs/promises");
var import_node_path18 = require("node:path");
var IMAGE_SUBSYSTEM_WINDOWS_GUI = 2;
var HEADER_READ_BYTES = 4096;
async function isWindowsGuiExecutable(path) {
  if (!/\.exe$/i.test(path)) {
    return false;
  }
  try {
    const file = await (0, import_promises2.open)(path, "r");
    try {
      const head = Buffer.alloc(HEADER_READ_BYTES);
      const { bytesRead } = await file.read(head, 0, HEADER_READ_BYTES, 0);
      if (bytesRead < 64 || head.readUInt16LE(0) !== 23117) {
        return false;
      }
      const peOffset = head.readUInt32LE(60);
      const subsystemOffset = peOffset + 24 + 68;
      if (subsystemOffset + 2 > bytesRead || head.readUInt32LE(peOffset) !== 17744) {
        return false;
      }
      return head.readUInt16LE(subsystemOffset) === IMAGE_SUBSYSTEM_WINDOWS_GUI;
    } finally {
      await file.close();
    }
  } catch {
    return false;
  }
}
async function showWindowsGuiExecutableWindow(launchSpec, platform = process.platform) {
  if (platform !== "win32" || launchSpec.kind !== "executable" || !launchSpec.hideWindowsConsole || // Why: plain spawn would run an unresolved bare name from Orca's current folder.
  !import_node_path18.win32.isAbsolute(launchSpec.spawnCmd) || !await isWindowsGuiExecutable(launchSpec.spawnCmd)) {
    return launchSpec;
  }
  return { ...launchSpec, hideWindowsConsole: false };
}

// trees/m69614/src/main/external-editors/external-editor-start.ts
var POSIX_SHELL_REFUSAL_GRACE_MS = 1500;
function waitForEditorStart(child, throughPosixShell) {
  return new Promise((resolvePromise, rejectPromise) => {
    let settled = false;
    let graceTimer;
    function cleanup() {
      clearTimeout(graceTimer);
      child.off("error", onError);
      child.off("spawn", onSpawn);
      child.off("exit", onExit);
    }
    function settle(callback) {
      if (settled) {
        return;
      }
      settled = true;
      cleanup();
      callback();
    }
    function onError(error) {
      settle(() => rejectPromise(error));
    }
    function onExit(code) {
      if (code !== 127 && code !== 126) {
        settle(resolvePromise);
        return;
      }
      const error = Object.assign(new Error(`${child.spawnfile} exited with code ${code}`), {
        code: code === 127 ? "ENOENT" : "EACCES"
      });
      settle(() => rejectPromise(error));
    }
    function onSpawn() {
      child.unref();
      if (!throughPosixShell) {
        settle(resolvePromise);
        return;
      }
      child.once("exit", onExit);
      graceTimer = setTimeout(() => settle(resolvePromise), POSIX_SHELL_REFUSAL_GRACE_MS);
    }
    child.once("error", onError);
    child.once("spawn", onSpawn);
  });
}

// trees/m69614/src/shared/shell/launch/windows-batch-spawn.ts
function getCmdExePath() {
  return windowsComSpec(process.env);
}
function isWindowsBatchScript(commandPath) {
  return process.platform === "win32" && /\.(cmd|bat)$/i.test(commandPath);
}
var WINDOWS_BATCH_UNSAFE_ARGUMENTS_ERROR = "UNSAFE_WINDOWS_BATCH_ARGUMENTS";
var UnsafeWindowsBatchArgumentsError = class extends Error {
  constructor() {
    super(WINDOWS_BATCH_UNSAFE_ARGUMENTS_ERROR);
    this.name = "UnsafeWindowsBatchArgumentsError";
  }
};
var WINDOWS_BATCH_UNSAFE_CHARACTERS = ["&", "|", "<", ">", "^", '"', "%", "!"];
var WINDOWS_BATCH_UNSAFE_CHARACTERS_LABEL = WINDOWS_BATCH_UNSAFE_CHARACTERS.join(" ");
var UNSAFE_WINDOWS_BATCH_SYNTAX = new RegExp(
  `[${WINDOWS_BATCH_UNSAFE_CHARACTERS.map((character) => character.replace(/[\\^\]-]/, "\\$&")).join("")}\\r\\n]`
);
function hasUnsafeWindowsBatchSyntax(value) {
  return UNSAFE_WINDOWS_BATCH_SYNTAX.test(value);
}
function assertWindowsCmdSafeTokens(values) {
  if (values.some(hasUnsafeWindowsBatchSyntax)) {
    throw new UnsafeWindowsBatchArgumentsError();
  }
}
function getSpawnArgsForWindows(command, args, options = {}) {
  if (isWindowsBatchScript(command)) {
    assertWindowsCmdSafeTokens([command, ...args]);
    const batchInvocation = ["@", command, ...args];
    if (options.detachedGui) {
      const cmdExePath = getCmdExePath();
      return {
        spawnCmd: cmdExePath,
        spawnArgs: ["/d", "/c", "start", "", "/B", cmdExePath, "/d", "/c", ...batchInvocation]
      };
    }
    return { spawnCmd: getCmdExePath(), spawnArgs: ["/d", "/c", ...batchInvocation] };
  }
  return { spawnCmd: command, spawnArgs: args };
}

// trees/m69614/src/main/external-editors/external-editor-launch.ts
var EXTERNAL_EDITOR_CLI_COMMAND = "code";
var WINDOWS_CONSOLE_EDITORS = /* @__PURE__ */ new Set(["nvim", "vim"]);
function escapeWindowsPathForShell(pathValue) {
  return /^[a-zA-Z0-9_./@:\\-]+$/.test(pathValue) ? pathValue : quoteWindowsCmdArgument(pathValue);
}
function escapePathForShell(pathValue, platform) {
  return platform === "win32" ? escapeWindowsPathForShell(pathValue) : quotePosixShellUnlessPlain(pathValue);
}
function isWindowsExecutablePath(command) {
  return import_node_path19.win32.isAbsolute(command) && /\.(?:cmd|exe|bat|com)$/i.test(command);
}
function isDirectExecutablePath(command, platform, fileExists) {
  const unquoted = stripMatchingQuotes2(command);
  if (!/[\\/]/.test(unquoted)) {
    return false;
  }
  const isAbsolutePath = platform === "win32" ? import_node_path19.win32.isAbsolute(unquoted) : import_node_path19.posix.isAbsolute(unquoted);
  if (!isAbsolutePath) {
    return false;
  }
  if (!/\s/.test(unquoted) || hasMatchingOuterQuotes(command)) {
    return true;
  }
  return platform === "win32" ? isWindowsExecutablePath(unquoted) : fileExists(unquoted);
}
function shouldShowWindowsConsole(command, platform, options = {}) {
  return platform === "win32" && WINDOWS_CONSOLE_EDITORS.has(getLauncherBaseName(command, options));
}
function buildExecutableArgs(editorCommand, pathValue, platform) {
  const isCursor = isCursorLauncherExecutable(editorCommand);
  const targetArgs = buildWslRemoteTargetArgs(editorCommand, pathValue, platform, isCursor);
  return isCursor ? ["--new-window", ...targetArgs] : targetArgs;
}
function buildWslRemoteTargetArgs(editorCommand, pathValue, platform, isCursor) {
  if (platform !== "win32" || !(isCursor || isVsCodeLauncherExecutable(editorCommand))) {
    return [pathValue];
  }
  const wslPath = parseWslUncPath(pathValue);
  return wslPath ? ["--remote", `wsl+${wslPath.distro}`, wslPath.linuxPath] : [pathValue];
}
function isCompoundShellCommand(command) {
  return /\s/.test(command);
}
function preferJetBrainsGuiExecutable(editorCommand, platform, fileExists) {
  if (platform !== "win32") {
    return editorCommand;
  }
  return resolveColocatedJetBrainsGuiExecutable(editorCommand, fileExists) ?? editorCommand;
}
function resolveEditorCliCommand(command, platform, fileExists) {
  const expanded = expandLeadingHome(command, platform);
  if (expanded !== command) {
    return expanded;
  }
  const resolved = resolveCliCommand(command, { platform });
  return resolved === command ? findBundledEditorCli(command, platform, fileExists) ?? command : resolved;
}
function resolveSimpleEditorCommand(command, platform, fileExists) {
  return preferJetBrainsGuiExecutable(
    resolveEditorCliCommand(command, platform, fileExists),
    platform,
    fileExists
  );
}
function buildExecutableLaunchSpec(editorCommand, pathValue, platform) {
  const spec = {
    kind: "executable",
    hideWindowsConsole: !shouldShowWindowsConsole(editorCommand, platform),
    spawnCmd: editorCommand,
    spawnArgs: buildExecutableArgs(editorCommand, pathValue, platform)
  };
  if (spec.hideWindowsConsole && isJetBrainsConsoleShim(editorCommand, platform)) {
    spec.detachedGui = true;
  }
  return spec;
}
function buildShellLaunchSpec(command, pathValue, platform) {
  const shellCommand = `${command} ${escapePathForShell(pathValue, platform)}`;
  if (platform === "win32") {
    return {
      kind: "shell",
      hideWindowsConsole: !shouldShowWindowsConsole(command, platform, { shellCommand: true }),
      spawnCmd: getCmdExePath(),
      // cmd does not understand Node's backslash quote escaping; /v:off disables delayed !VAR! expansion and /s strips only these outer quotes.
      spawnArgs: ["/d", "/v:off", "/s", "/c", `"${shellCommand}"`],
      windowsVerbatimArguments: true
    };
  }
  return {
    kind: "shell",
    hideWindowsConsole: true,
    spawnCmd: "/bin/sh",
    spawnArgs: ["-c", shellCommand]
  };
}
function resolveExternalEditorLaunchSpec(command, pathValue, options = {}) {
  const platform = options.platform ?? process.platform;
  const fileExists = options.fileExists ?? import_node_fs7.existsSync;
  const trimmed = command?.trim() || EXTERNAL_EDITOR_CLI_COMMAND;
  if (isDirectExecutablePath(trimmed, platform, fileExists)) {
    return buildExecutableLaunchSpec(
      preferJetBrainsGuiExecutable(stripMatchingQuotes2(trimmed), platform, fileExists),
      pathValue,
      platform
    );
  }
  if (isCompoundShellCommand(trimmed)) {
    return buildShellLaunchSpec(trimmed, pathValue, platform);
  }
  return buildExecutableLaunchSpec(
    resolveSimpleEditorCommand(trimmed, platform, fileExists),
    pathValue,
    platform
  );
}
function resolveExternalEditorExecutable(command, options = {}) {
  const platform = options.platform ?? process.platform;
  const fileExists = options.fileExists ?? import_node_fs7.existsSync;
  const trimmed = command?.trim() || EXTERNAL_EDITOR_CLI_COMMAND;
  if (isDirectExecutablePath(trimmed, platform, fileExists)) {
    return stripMatchingQuotes2(trimmed);
  }
  return isCompoundShellCommand(trimmed) ? null : resolveEditorCliCommand(trimmed, platform, fileExists);
}
function startExternalEditorProcess(launchSpec) {
  const detachedOptions = {
    detached: true,
    stdio: "ignore",
    // AppImage exports ARGV0, APPDIR, and mount PATH entries that editor shells must not inherit.
    env: process.platform === "linux" ? envWithoutAppImageRuntime(process.env) : void 0
  };
  if (launchSpec.kind === "shell") {
    const { spawnCmd: spawnCmd2, spawnArgs: spawnArgs2, hideWindowsConsole, windowsVerbatimArguments } = launchSpec;
    return hideWindowsConsole ? spawnProcess({
      program: spawnCmd2,
      args: spawnArgs2,
      windowsVerbatimArguments,
      ...detachedOptions
    }) : (0, import_node_child_process2.spawn)(spawnCmd2, spawnArgs2, {
      ...detachedOptions,
      windowsHide: false,
      windowsVerbatimArguments
    });
  }
  if (launchSpec.hideWindowsConsole && !launchSpec.detachedGui) {
    return spawnProcess({
      program: launchSpec.spawnCmd,
      args: launchSpec.spawnArgs,
      ...detachedOptions
    });
  }
  const { spawnCmd, spawnArgs } = getSpawnArgsForWindows(
    launchSpec.spawnCmd,
    launchSpec.spawnArgs,
    {
      detachedGui: launchSpec.detachedGui === true
    }
  );
  if (!launchSpec.hideWindowsConsole) {
    return (0, import_node_child_process2.spawn)(spawnCmd, spawnArgs, { ...detachedOptions, windowsHide: false });
  }
  return spawnProcess({ program: spawnCmd, args: spawnArgs, ...detachedOptions });
}
async function launchExternalEditor(launchSpec) {
  const child = startExternalEditorProcess(await showWindowsGuiExecutableWindow(launchSpec));
  await waitForEditorStart(child, launchSpec.kind === "shell" && process.platform !== "win32");
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  EXTERNAL_EDITOR_CLI_COMMAND,
  launchExternalEditor,
  resolveExternalEditorExecutable,
  resolveExternalEditorLaunchSpec
});
