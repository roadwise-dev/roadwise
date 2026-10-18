import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { DocsProvider } from "@/components/docs/provider";
import Logo from "@/components/svg/logo";
import { docsSource } from "@/lib/docs-source";
import "./docs.css";

export const metadata: Metadata = {
	title: { default: "Documentation", template: "%s | Roadwise Docs" },
	description:
		"Learn Roadwise, connect to the REST API, and work from your terminal.",
};

export default function DocumentationLayout({
	children,
}: {
	children: ReactNode;
}) {
	return (
		<DocsProvider>
			<a href="#docs-content" className="docs-skip">
				Skip to content
			</a>
			<DocsLayout
				tree={docsSource.getPageTree()}
				tabs={false}
				containerProps={{ className: "roadwise-docs" }}
				nav={{
					url: "/docs",
					title: (
						<>
							<Logo size={25} variant="blackOnWhite" />
							<span className="docs-wordmark">Roadwise</span>
							<span className="docs-label">Docs</span>
						</>
					),
				}}
				links={[
					{
						text: "API reference",
						url: "/docs/api",
						external: true,
						icon: <ArrowUpRight />,
					},
				]}
				githubUrl="https://github.com/jakmaz/roadwise"
				sidebar={{
					collapsible: false,
					defaultOpenLevel: 2,
					footer: (
						<Link href="/" className="docs-home">
							<ArrowLeft aria-hidden="true" size={14} />
							Back to website
						</Link>
					),
				}}
			>
				{children}
			</DocsLayout>
		</DocsProvider>
	);
}
