"use client";

export default function DocsError({ reset }: { reset: () => void }) {
	return (
		<main className="docs-message" id="docs-content">
			<h1>Couldn’t load this page</h1>
			<p>Try opening the page again.</p>
			<button type="button" onClick={reset}>
				Try again
			</button>
		</main>
	);
}
