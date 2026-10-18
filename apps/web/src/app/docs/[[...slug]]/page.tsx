import {
	DocsBody,
	DocsDescription,
	DocsPage,
	DocsTitle,
} from "fumadocs-ui/layouts/docs/page";
import docsComponents from "fumadocs-ui/mdx";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { docsSource } from "@/lib/docs-source";

export const dynamic = "error";
export const dynamicParams = false;

type PageProps = { params: Promise<{ slug?: string[] }> };

export function generateStaticParams() {
	return docsSource.generateParams();
}

export async function generateMetadata({
	params,
}: PageProps): Promise<Metadata> {
	const page = docsSource.getPage((await params).slug);
	if (!page) notFound();
	return { title: page.data.title, description: page.data.description };
}

export default async function DocumentationPage({ params }: PageProps) {
	const page = docsSource.getPage((await params).slug);
	if (!page) notFound();
	const Content = page.data.body;
	return (
		<DocsPage toc={page.data.toc} id="docs-content" className="docs-article">
			<DocsTitle>{page.data.title}</DocsTitle>
			<DocsDescription>{page.data.description}</DocsDescription>
			<DocsBody>
				<Content components={docsComponents} />
			</DocsBody>
		</DocsPage>
	);
}
