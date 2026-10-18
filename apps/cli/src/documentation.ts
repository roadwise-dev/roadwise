import { BunServices } from "@effect/platform-bun";
import { Console, Effect, Option } from "effect";
import { CliOutput, Command, type HelpDoc } from "effect/cli";
import { version } from "../package.json";
import { rootCommand } from "./commands";

function getCommandPaths(
	command: Command.Command.Any,
	parent: string[] = [],
): string[][] {
	if (command.unlisted) return [];
	const path = [...parent, command.name];
	return [
		path,
		...command.subcommands.flatMap((group) =>
			group.commands.flatMap((child) => getCommandPaths(child, path)),
		),
	];
}

function escapeCell(value: string): string {
	return value.replaceAll("|", "\\|").replaceAll("\n", " ");
}

function renderFlags(flags: readonly HelpDoc.FlagDoc[]): string {
	return [
		"| Flag | Type | Required | Description |",
		"| --- | --- | --- | --- |",
		...flags.map(
			(flag) =>
				`| ${[...new Set([`--${flag.name}`, ...flag.aliases])].map((name) => `\`${name}\``).join(", ")} | \`${escapeCell(flag.type)}\` | ${flag.required ? "Yes" : "No"} | ${escapeCell(Option.getOrElse(flag.description, () => ""))} |`,
		),
	].join("\n");
}

/** Render the public command tree using the same structured help as --help. */
export async function generateCommandReference(): Promise<string> {
	const sections = [
		"---",
		"title: Command reference",
		"description: Every public Roadwise CLI command, argument, and flag.",
		"---",
		"",
		`Reference for Roadwise CLI ${version}. Generated from the command definitions.`,
		"",
		"The examples use the `roadwise` executable name. From a source checkout, replace `roadwise` with `bun run apps/cli/src/index.ts`. See [Getting started](/docs/cli) for setup.",
	];
	const defaultFormatter = CliOutput.defaultFormatter({ colors: false });
	const silentConsole: Console.Console = { ...console, log: () => {} };
	for (const path of getCommandPaths(rootCommand)) {
		let help: HelpDoc.HelpDoc | undefined;
		const formatter: CliOutput.Formatter = {
			...defaultFormatter,
			formatHelpDoc(doc) {
				help = doc;
				return "";
			},
		};
		await Effect.runPromise(
			Command.runWith(rootCommand, { version })([
				...path.slice(1),
				"--help",
			]).pipe(
				Effect.catchTag("ShowHelp", (error) =>
					error.errors.length === 0 ? Effect.void : Effect.fail(error),
				),
				Effect.provide(BunServices.layer),
				Effect.provide(CliOutput.layer(formatter)),
				Effect.provideService(Console.Console, silentConsole),
			),
		);
		if (!help) throw new Error(`No help generated for ${path.join(" ")}`);
		if (path.length === 1) {
			sections.push(
				"",
				"## Global flags",
				"",
				renderFlags(help.globalFlags ?? []),
			);
			continue;
		}
		const heading = path.length === 2 ? "##" : "###";
		sections.push(
			"",
			`${heading} ${path.join(" ")}`,
			"",
			help.description,
			"",
			"```sh",
			help.usage,
			"```",
		);
		if (help.args?.length) {
			sections.push(
				"",
				"**Arguments**",
				"",
				"| Argument | Type | Required | Description |",
				"| --- | --- | --- | --- |",
			);
			for (const arg of help.args) {
				sections.push(
					`| \`${arg.name}\` | \`${escapeCell(arg.type)}\` | ${arg.required ? "Yes" : "No"} | ${escapeCell(Option.getOrElse(arg.description, () => ""))} |`,
				);
			}
		}
		if (help.flags.length)
			sections.push("", "**Flags**", "", renderFlags(help.flags));
		for (const example of help.examples ?? []) {
			sections.push(
				"",
				...(example.description ? [example.description, ""] : []),
				"```sh",
				example.command,
				"```",
			);
		}
	}
	return `${sections.join("\n")}\n`;
}
