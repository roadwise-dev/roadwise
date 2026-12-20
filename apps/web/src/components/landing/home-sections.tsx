import { ArrowUpRight, Cloud, Plus, Server } from "lucide-react";
import Link from "next/link";
import { filtersRequest, sourceUrl } from "./demo-data";
import DeveloperPreview from "./developer-preview";
import GitHub from "./github";
import styles from "./landing.module.css";
import { Avatar, ReleaseCover, RequestStatusLabel } from "./product-previews";
import StartButton from "./start-button";

export function Workflow() {
	return (
		<figure
			className={`${styles.wrap} ${styles.workflow}`}
			id="workflow"
			aria-labelledby="workflow-title"
		>
			<figcaption>
				<h2 id="workflow-title">From request to release.</h2>
				<p>
					Keep your <Link href="/docs/guides/boards">public roadmap</Link> and{" "}
					<Link href="/docs/guides/news">release notes</Link> on the same board
					where people share ideas.
				</p>
			</figcaption>
			<div className={styles.journey}>
				<section className={styles.request} aria-label="Request and roadmap">
					<div className={styles.requestAuthor}>
						<Avatar name={filtersRequest.author} />
						{filtersRequest.author}
						<span>Sample request</span>
					</div>
					<blockquote>“{filtersRequest.description}”</blockquote>
					<div className={styles.progress}>
						<RequestStatusLabel status="Planned" />
						<RequestStatusLabel status="In progress" />
					</div>
				</section>
				<section aria-label="Sample release note">
					<ReleaseCover />
				</section>
			</div>
		</figure>
	);
}

export function Ecosystem() {
	return (
		<section
			className={styles.ecosystem}
			id="ecosystem"
			aria-labelledby="ecosystem-title"
		>
			<div className={`${styles.wrap} ${styles.split}`}>
				<div>
					<h2 id="ecosystem-title">Built for developers.</h2>
					<p>
						Look up your account and list your apps with the REST API,
						TypeScript SDK, or CLI.
					</p>
					<p>
						Feedback endpoints, a Raycast extension, and MCP support are
						planned.
					</p>
					<Link href="/docs" className={styles.textLink}>
						Read the docs <ArrowUpRight aria-hidden="true" />
					</Link>
				</div>
				<DeveloperPreview />
			</div>
		</section>
	);
}

export function Hosting() {
	return (
		<section
			className={`${styles.wrap} ${styles.hosting} ${styles.split}`}
			id="pricing"
			aria-labelledby="hosting-title"
		>
			<div id="hosting">
				<h2 id="hosting-title">
					Free and
					<br />
					open source.
				</h2>
				<p>
					Use Roadwise Cloud for free or run the same code on your own
					infrastructure.
				</p>
				<a className={styles.textLink} href={sourceUrl}>
					<GitHub /> View on GitHub
				</a>
			</div>
			<div className={styles.options}>
				<article>
					<Cloud aria-hidden="true" />
					<div>
						<h3>Roadwise Cloud</h3>
						<p>We host your feedback boards, roadmaps, and product news.</p>
						<StartButton compact />
					</div>
				</article>
				<article>
					<Server aria-hidden="true" />
					<div>
						<h3>Self-hosted</h3>
						<p>
							The MIT license lets you use and modify Roadwise. You cover
							hosting and maintenance.
						</p>
						<a className={styles.textLink} href={sourceUrl}>
							Get the source code <ArrowUpRight aria-hidden="true" />
						</a>
					</div>
				</article>
			</div>
		</section>
	);
}

const questions = [
	{
		question: "How do I collect my first request?",
		answer: (
			<>
				Create an app, choose a URL, and share its public page. Visitors can
				open Feature Requests, suggest an idea, vote, or join a discussion.{" "}
				<Link href="/docs/quickstart">Read the quickstart</Link>.
			</>
		),
	},
	{
		question: "Can I use Roadwise for multiple products?",
		answer:
			"Yes. Each app has its own public page, requests, roadmap, and news. You can manage all your apps from one dashboard.",
	},
	{
		question: "Can I match the board to my brand?",
		answer:
			"Yes. Set your app’s name, description, logo, and theme in the dashboard. Try the appearance controls in the demo above.",
	},
	{
		question: "How do new requests reach the roadmap?",
		answer:
			"New requests appear in Feature Requests and in your dashboard as unassigned. You can rename and reorder roadmap columns, but you can’t assign a request to one yet.",
	},
	{
		question: "Do subscribers get release emails?",
		answer:
			"Not yet. New posts appear on your public news page. You can see who subscribed in your dashboard, but publishing a post doesn’t send email.",
	},
];

export function Questions() {
	return (
		<section
			className={`${styles.wrap} ${styles.questions} ${styles.split}`}
			aria-labelledby="questions-title"
		>
			<h2 id="questions-title">Common questions</h2>
			<div>
				{questions.map(({ question, answer }) => (
					<details key={question}>
						<summary>
							{question} <Plus aria-hidden="true" />
						</summary>
						<p>{answer}</p>
					</details>
				))}
			</div>
		</section>
	);
}

export function Closing() {
	return (
		<section className={styles.closing} aria-labelledby="closing-title">
			<div className={styles.wrap}>
				<h2 id="closing-title">Start your feedback board.</h2>
				<StartButton />
			</div>
		</section>
	);
}
