"use client";

import { RootProvider } from "fumadocs-ui/provider/next";
import { lazy, type ReactNode } from "react";

const SearchDialog = lazy(() => import("./search"));

export function DocsProvider({ children }: { children: ReactNode }) {
	return (
		<RootProvider
			theme={{ enabled: false }}
			search={{ SearchDialog, preload: false }}
		>
			{children}
		</RootProvider>
	);
}
