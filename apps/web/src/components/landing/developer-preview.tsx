"use client";

import { Tabs } from "@base-ui/react/tabs";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { sourceUrl } from "./demo-data";
import styles from "./landing.module.css";

const examples = [
	{
		name: "REST API",
		href: "/docs/rest-api",
		code: [
			"curl --fail-with-body \\",
			"  https://roadwiseapp.com/api/v1/apps \\",
			'  -H "Authorization: Bearer $ROADWISE_API_KEY"',
		].join("\n"),
	},
	{
		name: "TypeScript",
		href: `${sourceUrl}/tree/main/packages/sdk`,
		code: `import { Roadwise } from "@roadwise/sdk";

const apiKey = process.env.ROADWISE_API_KEY;
if (!apiKey) throw new Error("Missing API key");
const client = new Roadwise({ apiKey });
const { data } = await client.apps.list();`,
	},
	{
		name: "CLI",
		href: "/docs/cli",
		code: `bun run apps/cli/src/index.ts auth login
bun run apps/cli/src/index.ts apps ls`,
	},
];

export default function DeveloperPreview() {
	const [copied, setCopied] = useState(false);

	async function copy(code: string) {
		try {
			await navigator.clipboard.writeText(code);
			setCopied(true);
		} catch {
			toast.error(
				"Couldn’t copy the example. Select the code to copy it manually.",
			);
		}
	}

	return (
		<Tabs.Root
			defaultValue={examples[0].name}
			onValueChange={() => setCopied(false)}
			className={styles.code}
		>
			<Tabs.List aria-label="Developer examples" activateOnFocus>
				{examples.map(({ name }) => (
					<Tabs.Tab value={name} key={name}>
						{name}
					</Tabs.Tab>
				))}
			</Tabs.List>
			{examples.map(({ name, code, href }) => (
				<Tabs.Panel value={name} key={name}>
					<pre>
						<code>{code}</code>
					</pre>
					<div>
						<Link href={href}>
							{name === "TypeScript" ? "SDK source" : `${name} guide`}{" "}
							<ArrowUpRight aria-hidden="true" />
						</Link>
						<button type="button" onClick={() => copy(code)}>
							{copied ? (
								<Check aria-hidden="true" />
							) : (
								<Copy aria-hidden="true" />
							)}
							<span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
						</button>
					</div>
				</Tabs.Panel>
			))}
		</Tabs.Root>
	);
}
