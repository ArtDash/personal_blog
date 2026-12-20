import { spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import {
  appendFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { parse, stringify } from "yaml"

const root = fileURLToPath(new URL("../", import.meta.url))
const runtime = path.join(root, ".quartz-runtime")
const runtimeConfig = path.join(runtime, "quartz.config.yaml")
const {
  config: { quartzVersion },
} = JSON.parse(readFileSync(path.join(root, "package.json")))
const engine = path.join(root, ".quartz-engine", quartzVersion)
const content = path.join(root, "content")

function run(command, args, cwd, env = {}) {
  const result = spawnSync(command, args, {
    cwd,
    stdio: "inherit",
    env: {
      ...process.env,
      PATH: `${path.dirname(process.execPath)}${path.delimiter}${process.env.PATH}`,
      ...env,
    },
  })
  if (result.error) throw result.error
  if (result.status !== 0)
    throw new Error(`${command} ${args.join(" ")} failed (${result.status ?? result.signal})`)
}

function installDependencies(directory, options = []) {
  const lockfile = path.join(directory, "package-lock.json")
  const marker = path.join(directory, "node_modules", ".blog-install")
  const checksum = createHash("sha256")
    .update(readFileSync(lockfile))
    .update(process.version)
    .digest("hex")

  if (existsSync(marker) && readFileSync(marker, "utf8") === checksum) return
  run("npm", ["ci", "--no-audit", "--no-fund", ...options], directory)
  writeFileSync(marker, checksum)
}

function copySiteFiles(destination) {
  for (const relative of ["quartz/styles/custom.scss", "quartz/static"]) {
    const source = path.join(root, relative)
    if (!existsSync(source)) continue
    const target = path.join(destination, relative)
    mkdirSync(path.dirname(target), { recursive: true })
    cpSync(source, target, { recursive: true })
  }
}

function isLocalSource(source) {
  return typeof source === "string" && (source.startsWith("./") || source.startsWith("../"))
}

function prepare() {
  const config = parse(readFileSync(path.join(root, "quartz.config.yaml"), "utf8"))
  mkdirSync(runtime, { recursive: true })

  // Quartz resolves local plugin sources from its own working directory. Resolve
  // the site's relative paths before passing the config to either build runner.
  const localPins = {}
  const plugins = []
  for (const entry of config.plugins ?? []) {
    if (!isLocalSource(entry.source)) {
      plugins.push(entry)
      continue
    }
    if (entry.enabled === false) continue
    const source = path.resolve(root, entry.source)
    installDependencies(source)
    run("npm", ["run", "build"], source)
    plugins.push({ ...entry, source })
    const name = path.basename(source)
    localPins[name] = { source, resolved: source, commit: "local" }
  }
  config.plugins = plugins

  if (config.extends) {
    const resolvePreset = (preset) => (isLocalSource(preset) ? path.resolve(root, preset) : preset)
    config.extends = Array.isArray(config.extends)
      ? config.extends.map(resolvePreset)
      : resolvePreset(config.extends)
  }
  writeFileSync(runtimeConfig, stringify(config))

  // Never share machine-specific paths to linked plugins between computers.
  // An optional site lockfile can still pin Git/npm plugins. The runtime copy
  // contains the current checkout's local paths and is regenerated every run.
  const siteLock = path.join(root, "quartz.lock.json")
  const runtimeLock = path.join(runtime, "quartz.lock.json")
  if (existsSync(siteLock)) {
    const lock = JSON.parse(readFileSync(siteLock, "utf8"))
    const remotePins = Object.fromEntries(
      Object.entries(lock.plugins ?? {}).filter(([, entry]) => entry.commit !== "local"),
    )
    lock.plugins = { ...remotePins, ...localPins }
    writeFileSync(runtimeLock, JSON.stringify(lock, null, 2) + "\n")
  } else {
    rmSync(runtimeLock, { force: true })
  }

  rmSync(path.join(runtime, "quartz"), { recursive: true, force: true })
  copySiteFiles(runtime)
}

function ensureEngine() {
  if (!existsSync(path.join(engine, "package.json"))) {
    const engineRoot = path.dirname(engine)
    mkdirSync(engineRoot, { recursive: true })
    const checkout = mkdtempSync(path.join(engineRoot, "download-"))
    try {
      run(
        "git",
        [
          "clone",
          "--depth",
          "1",
          "--branch",
          `v${quartzVersion}`,
          "https://github.com/jackyzha0/quartz.git",
          checkout,
        ],
        root,
      )
      renameSync(checkout, engine)
    } finally {
      rmSync(checkout, { recursive: true, force: true })
    }
  }

  // The release tooling in Quartz's devDependencies requires an even-numbered
  // Node version. The generator itself also runs on supported newer Node versions.
  const oddNode = Number(process.versions.node.split(".")[0]) % 2 !== 0
  installDependencies(engine, oddNode ? ["--engine-strict=false"] : [])
  copySiteFiles(engine)
}

const mode = process.argv[2]
if (!["prepare", "dev", "build"].includes(mode)) {
  throw new Error("Usage: npm run dev, npm run build, or npm run quartz:prepare")
}

try {
  prepare()
  if (mode === "prepare") {
    if (process.env.GITHUB_OUTPUT) {
      appendFileSync(
        process.env.GITHUB_OUTPUT,
        `version=${quartzVersion}\nconfig=${path.relative(root, runtimeConfig)}\n`,
      )
    }
  } else {
    ensureEngine()
    const cli = path.join(engine, "quartz/bootstrap-cli.mjs")
    run(
      process.execPath,
      [cli, "plugin", "install", "--from-config", "--config", runtimeConfig],
      engine,
    )
    run(
      process.execPath,
      [
        cli,
        "build",
        "--config",
        runtimeConfig,
        "--directory",
        content,
        "--output",
        path.join(root, "public"),
        ...(mode === "dev" ? ["--serve"] : []),
        ...process.argv.slice(3),
      ],
      engine,
      mode === "build" ? { CI: "true" } : {},
    )
  }
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
