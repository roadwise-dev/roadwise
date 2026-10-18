import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
	cp,
	mkdir,
	mkdtemp,
	readFile,
	rm,
	symlink,
	writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { it } from "node:test";
import { fileURLToPath } from "node:url";

const repository = fileURLToPath(new URL("../../..", import.meta.url));

it("generates the CLI reference and MDX index without cached files", async () => {
	const checkout = await mkdtemp(join(tmpdir(), "roadwise-docs-"));
	try {
		// Reuse installed dependencies, but copy only the sources needed to generate docs.
		for (const path of [
			"apps/cli/package.json",
			"apps/cli/src",
			"apps/cli/scripts",
			"apps/web/package.json",
			"apps/web/next.config.mjs",
			"apps/web/source.config.ts",
			"apps/web/content/docs",
		]) {
			const destination = join(checkout, path);
			await mkdir(dirname(destination), { recursive: true });
			await cp(join(repository, path), destination, {
				recursive: true,
				filter: (source) => !source.endsWith("/cli/reference.mdx"),
			});
		}
		for (const workspace of ["", "apps/cli", "apps/web"]) {
			await symlink(
				join(repository, workspace, "node_modules"),
				join(checkout, workspace, "node_modules"),
				"dir",
			);
		}
		const web = join(checkout, "apps/web");
		const reference = join(web, "content/docs/cli/reference.mdx");
		const generate = () =>
			execFileSync(process.execPath, ["run", "docs:generate"], {
				cwd: web,
				timeout: 30_000,
				env: {
					NODE_ENV: "test",
					PATH: process.env.PATH,
					HOME: checkout,
					XDG_CONFIG_HOME: join(checkout, ".config"),
					ROADWISE_URL: "http://127.0.0.1:1",
				},
				stdio: "pipe",
			});

		generate();
		const markdown = await readFile(reference, "utf8");
		for (const command of [
			"auth",
			"auth login",
			"auth status",
			"auth logout",
			"config",
			"config set",
			"config get",
			"config list",
			"apps",
			"apps ls",
		]) {
			assert.ok(markdown.includes(` roadwise ${command}\n`), command);
		}
		for (const flag of ["--url", "--dev", "--help", "--version"]) {
			assert.ok(markdown.includes(`\`${flag}\``), flag);
		}
		assert.ok(markdown.includes("| `key` |"));
		assert.ok(markdown.includes("| `value` |"));
		assert.match(
			await readFile(join(web, ".source/server.ts"), "utf8"),
			/cli\/reference\.mdx/,
		);

		await writeFile(reference, "stale reference");
		generate();
		assert.equal(await readFile(reference, "utf8"), markdown);
	} finally {
		await rm(checkout, { recursive: true, force: true });
	}
});
