"use client";

import { useAuth } from "@clerk/nextjs";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import styles from "./landing.module.css";

export default function StartButton({
	compact = false,
}: {
	compact?: boolean;
}) {
	const { isSignedIn } = useAuth();
	return (
		<Link
			href={isSignedIn ? "/dashboard" : "/signup"}
			className={cn(styles.actionButton, compact && styles.compactButton)}
		>
			{isSignedIn ? "Dashboard" : "Start for free"}
			{!compact && <ArrowRight aria-hidden="true" />}
		</Link>
	);
}
