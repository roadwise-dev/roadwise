import Link from "next/link";

export default function DocsNotFound() {
	return (
		<main className="docs-message" id="docs-content">
			<h1>Page not found</h1>
			<p>
				This documentation page doesn’t exist. Search the docs or start from the
				introduction.
			</p>
			<Link href="/docs">Back to documentation</Link>
		</main>
	);
}
