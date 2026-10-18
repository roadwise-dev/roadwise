import { makeEffectClient } from "@roadwise/sdk";
import { Console, Effect } from "effect";
import { Argument, Command, Flag } from "effect/cli";
import {
	DEFAULT_URL,
	readConfig,
	resolveServerUrl,
	saveConfig,
} from "./config";
import { NotLoggedInError } from "./errors";

const urlFlag = Flag.String("url").pipe(
	Flag.optional,
	Flag.withDescription("Override the Roadwise server URL for this command"),
);

const devFlag = Flag.Boolean("dev").pipe(
	Flag.withDefault(false),
	Flag.withDescription(
		"Connect to local development server (http://localhost:3000)",
	),
);

// --- 1. roadwise auth login ---
const authLoginCommand = Command.make(
	"login",
	{ url: urlFlag, dev: devFlag },
	({ url, dev }) =>
		Effect.gen(function* () {
			yield* Console.log("Roadwise CLI Login");

			const input = prompt("Enter your API key (rw_...): ");
			const token = input?.trim();

			// Stage 1: Local format validation
			if (!token) {
				yield* Console.error("Error: API key cannot be empty.");
				return;
			}

			if (!token.startsWith("rw_") || token.length < 20) {
				yield* Console.error(
					"Error: Invalid token format. Roadwise API keys must start with 'rw_'.",
				);
				return;
			}

			const fromDisk = yield* Effect.promise(() => readConfig());
			const serverUrl = resolveServerUrl({
				url,
				dev,
				configUrl: fromDisk.url,
			});

			yield* Console.log(`Connecting to ${serverUrl}...`);

			// Stage 2: Server verification before saving
			const testClient = yield* makeEffectClient({
				apiKey: token,
				url: serverUrl,
			});
			const me = yield* testClient.auth.me({});

			yield* Effect.promise(() =>
				saveConfig({
					...fromDisk,
					token,
					url: serverUrl,
				}),
			);

			const userDisplay = me.name ? `${me.name} (${me.email})` : me.email;
			yield* Console.log(
				`Token verified. Logged in as: ${userDisplay}. Config saved to ~/.config/roadwise/config.json`,
			);
		}),
).pipe(
	Command.withDescription(
		"Verify an API key and save it with the selected server URL. The key is entered interactively.",
	),
	Command.withExamples([
		{
			command: "roadwise auth login",
			description: "Sign in to Roadwise Cloud",
		},
		{
			command: "roadwise auth login --dev",
			description: "Sign in to a local server",
		},
	]),
);

// --- 2. roadwise auth status ---
const authStatusCommand = Command.make(
	"status",
	{ url: urlFlag, dev: devFlag },
	({ url, dev }) =>
		Effect.gen(function* () {
			const fromDisk = yield* Effect.promise(() => readConfig());
			const token = fromDisk.token ?? process.env.ROADWISE_API_KEY;
			const serverUrl = resolveServerUrl({
				url,
				dev,
				configUrl: fromDisk.url,
			});

			if (!token) {
				yield* Console.log("You are not logged in to Roadwise.");
				yield* Console.log("Run 'roadwise auth login' to authenticate.");
				return;
			}

			const masked = `${token.slice(0, 7)}........${token.slice(-4)}`;
			yield* Console.log("Roadwise Authentication Status:");
			yield* Console.log(`  Server:  ${serverUrl}`);
			yield* Console.log(`  Token:   ${masked}`);
			yield* Console.log("  Status:  Verifying with server...");

			const client = yield* makeEffectClient({ apiKey: token, url: serverUrl });
			const me = yield* client.auth.me({});

			const userDisplay = me.name ? `${me.name} (${me.email})` : me.email;
			yield* Console.log(`  User:    ${userDisplay}`);
			yield* Console.log("  Status:  Valid (authenticated)");
		}),
).pipe(
	Command.withDescription(
		"Show the selected server and verify your current API key.",
	),
	Command.withExamples([{ command: "roadwise auth status" }]),
);

// --- 3. roadwise auth logout ---
const authLogoutCommand = Command.make("logout", {}, () =>
	Effect.gen(function* () {
		const fromDisk = yield* Effect.promise(() => readConfig());
		yield* Effect.promise(() =>
			saveConfig({
				...fromDisk,
				token: undefined,
			}),
		);
		yield* Console.log(
			"Successfully logged out. Token removed from ~/.config/roadwise/config.json",
		);
	}),
).pipe(
	Command.withDescription(
		"Remove the saved API key from this computer. This does not revoke the key or clear ROADWISE_API_KEY.",
	),
	Command.withExamples([{ command: "roadwise auth logout" }]),
);

// Group: roadwise auth <login | status | logout>
export const authCommand = Command.make("auth").pipe(
	Command.withDescription("Manage API-key authentication."),
	Command.withSubcommands([
		authLoginCommand,
		authStatusCommand,
		authLogoutCommand,
	]),
);

// --- 4. roadwise config set <key> <value> ---
const configKeyArg = Argument.String("key").pipe(
	Argument.withDescription(
		"Configuration key: url (or the compatibility alias baseUrl)",
	),
);
const configValueArg = Argument.String("value").pipe(
	Argument.withDescription("The Roadwise server URL to save"),
);

const configSetCommand = Command.make(
	"set",
	{ key: configKeyArg, value: configValueArg },
	({ key, value }) =>
		Effect.gen(function* () {
			const fromDisk = yield* Effect.promise(() => readConfig());
			if (key === "url" || key === "baseUrl") {
				const normalized = value.trim().replace(/\/+$/, "");
				yield* Effect.promise(() =>
					saveConfig({ ...fromDisk, url: normalized }),
				);
				yield* Console.log(`Updated 'url' to: ${normalized}`);
			} else {
				yield* Console.error(
					`Error: Unknown configuration key '${key}'. Supported keys: url (or baseUrl)`,
				);
			}
		}),
).pipe(
	Command.withDescription("Save the default Roadwise server URL."),
	Command.withExamples([
		{ command: "roadwise config set url https://roadwiseapp.com" },
	]),
);

// --- 5. roadwise config get <key> ---
const configGetCommand = Command.make("get", { key: configKeyArg }, ({ key }) =>
	Effect.gen(function* () {
		const fromDisk = yield* Effect.promise(() => readConfig());
		if (key === "url" || key === "baseUrl") {
			yield* Console.log(fromDisk.url ?? DEFAULT_URL);
		} else {
			yield* Console.error(
				`Error: Unknown configuration key '${key}'. Supported keys: url (or baseUrl)`,
			);
		}
	}),
).pipe(
	Command.withDescription(
		"Print the saved server URL, or the cloud default when none is saved. Environment overrides are not included.",
	),
	Command.withExamples([{ command: "roadwise config get url" }]),
);

// --- 6. roadwise config list ---
const configListCommand = Command.make("list", {}, () =>
	Effect.gen(function* () {
		const fromDisk = yield* Effect.promise(() => readConfig());
		const url = fromDisk.url ?? DEFAULT_URL;
		const token = fromDisk.token
			? `${fromDisk.token.slice(0, 7)}........${fromDisk.token.slice(-4)}`
			: "(not set)";

		yield* Console.log("Roadwise CLI Configuration:");
		yield* Console.log(`  url:   ${url}`);
		yield* Console.log(`  token: ${token}`);
	}),
).pipe(
	Command.withDescription(
		"Show the saved server URL and a masked saved API key.",
	),
	Command.withExamples([{ command: "roadwise config list" }]),
);

// Group: roadwise config <set | get | list>
export const configCommand = Command.make("config").pipe(
	Command.withDescription("Read and update local CLI configuration."),
	Command.withSubcommands([
		configSetCommand,
		configGetCommand,
		configListCommand,
	]),
);

// --- 7. roadwise apps ls ---
const appsListCommand = Command.make(
	"ls",
	{ url: urlFlag, dev: devFlag },
	({ url, dev }) =>
		Effect.gen(function* () {
			const fromDisk = yield* Effect.promise(() => readConfig());
			const token = fromDisk.token ?? process.env.ROADWISE_API_KEY;

			if (!token) {
				return yield* Effect.fail(
					new NotLoggedInError({
						message: "You are not logged in. Run 'roadwise auth login' first.",
					}),
				);
			}

			const serverUrl = resolveServerUrl({
				url,
				dev,
				configUrl: fromDisk.url,
			});

			yield* Effect.logDebug(`Connecting to ${serverUrl}...`);

			const client = yield* makeEffectClient({
				apiKey: token,
				url: serverUrl,
			});

			const response = yield* client.apps.list({});

			yield* Effect.logDebug(
				`Received ${response.data.length} app(s) from API`,
			);

			if (response.data.length === 0) {
				yield* Console.log("No apps found on your account.");
				return;
			}

			yield* Console.log(`Found ${response.data.length} app(s):\n`);
			for (const app of response.data) {
				yield* Console.log(`- ${app.name} (${app.slug}) - ${app.domain}`);
			}
		}),
).pipe(
	Command.withDescription("List the apps owned by your authenticated account."),
	Command.withExamples([
		{ command: "roadwise apps ls" },
		{ command: "roadwise apps ls --url http://localhost:3000" },
	]),
);

// Group: roadwise apps <ls>
export const appsCommand = Command.make("apps").pipe(
	Command.withDescription("Look up your Roadwise apps."),
	Command.withSubcommands([appsListCommand]),
);

export const rootCommand = Command.make("roadwise").pipe(
	Command.withDescription("Access Roadwise from your terminal."),
	Command.withSubcommands([authCommand, configCommand, appsCommand]),
);
