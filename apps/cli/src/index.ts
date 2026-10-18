#!/usr/bin/env bun
import { BunServices } from "@effect/platform-bun";
import { Console, Effect } from "effect";
import { CliError, Command } from "effect/cli";
import { version } from "../package.json";
import { rootCommand } from "./commands";

// Command.runWith passes process.argv into Effect
const program = Command.runWith(rootCommand, {
	version,
})(process.argv.slice(2)).pipe(
	Effect.provide(BunServices.layer),
	Effect.catchTags({
		UnauthorizedError: (err) =>
			Console.error(
				`Authentication error: ${err.error}. Run 'roadwise auth login' to update your credentials.`,
			),
		AuthenticationUnavailableError: (err) =>
			Console.error(`Server error: ${err.error}`),
		NotLoggedInError: (err) => Console.error(`Error: ${err.message}`),
	}),
	Effect.catch((err: unknown) => {
		if (CliError.isCliError(err)) {
			return Effect.void;
		}
		const message =
			err instanceof Error
				? err.message
				: typeof err === "string"
					? err
					: JSON.stringify(err);
		return Console.error(`Error: ${message}`);
	}),
);

// Run with Bun
Effect.runPromise(program);
