import { exec } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { promisify } from "node:util"

const run = promisify(exec)
const dirname = import.meta.dirname
const root = path.resolve(dirname, "../..")
const lockfileDir = path.join(dirname, "lockfiles")

const readJSON = (file) => JSON.parse(fs.readFileSync(file, "utf8"))

const { components } = readJSON(path.join(dirname, "compatibility.json"))

const versions = new Map()

for (const group of ["packages", "packages/modules", "apps"]) {
	for (const name of fs.readdirSync(path.join(root, group))) {
		const file = path.join(root, group, name, "package.json")
		if (!fs.existsSync(file)) continue
		const manifest = readJSON(file)
		versions.set(manifest.name, manifest.version)
	}
}

// Same manifest as the published template: package managers outside the
// monorepo cannot resolve the "workspace:" protocol.
const manifest = readJSON(path.join(dirname, "package.json"))

for (const section of [
	"dependencies",
	"devDependencies",
	"optionalDependencies",
	"peerDependencies",
]) {
	for (const [name, range] of Object.entries(manifest[section] ?? {})) {
		if (!range.startsWith("workspace:")) continue
		if (!versions.has(name)) throw new Error(`Unknown workspace ${name}`)
		manifest[section][name] = versions.get(name)
	}
}

const only = process.argv.slice(2)

const generate = async (packageManager, lockfile) => {
	const startedAt = Date.now()
	const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "lockfile-gen-"))

	try {
		fs.writeFileSync(
			path.join(tempDir, "package.json"),
			`${JSON.stringify(manifest, null, 2)}\n`,
		)
		if (packageManager === "pnpm")
			fs.copyFileSync(
				path.join(dirname, "pnpm-workspace.yaml"),
				path.join(tempDir, "pnpm-workspace.yaml"),
			)
		// Deno ignores versions published less than 24 hours ago, which would
		// exclude the bot.ts packages right after a release.
		if (packageManager === "deno")
			fs.writeFileSync(
				path.join(tempDir, "deno.json"),
				JSON.stringify({
					minimumDependencyAge: {
						age: "P1D",
						exclude: [...versions.keys()].map((name) => `npm:${name}`),
					},
				}),
			)

		await run(components.install[packageManager], {
			cwd: tempDir,
			maxBuffer: 64 * 1024 * 1024,
		})

		fs.copyFileSync(
			path.join(tempDir, lockfile),
			path.join(lockfileDir, lockfile),
		)

		const seconds = Math.round((Date.now() - startedAt) / 1000)
		console.log(`✅ ${lockfile} generated in ${seconds} seconds`)
	} catch (error) {
		process.exitCode = 1
		console.error(`❌ ${lockfile}: ${error.stderr || error.message}`)
	} finally {
		fs.rmSync(tempDir, { recursive: true, force: true })
	}
}

fs.mkdirSync(lockfileDir, { recursive: true })

await Promise.all(
	Object.entries(components.lockfile)
		.filter(
			([packageManager]) => !only.length || only.includes(packageManager),
		)
		.map(([packageManager, lockfile]) => generate(packageManager, lockfile)),
)
