"use client";

import { useAuth } from "@clerk/nextjs";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Logo from "@/components/svg/logo";
import { landingLinks, publicDemoUrl, sourceUrl } from "./demo-data";
import GitHub from "./github";
import styles from "./landing.module.css";
import StartButton from "./start-button";

export default function Navbar() {
	const { isSignedIn } = useAuth();
	const [open, setOpen] = useState(false);
	const headerRef = useRef<HTMLElement>(null);
	const toggleRef = useRef<HTMLButtonElement>(null);

	useEffect(() => {
		if (!open) return;
		function dismiss(event: Event) {
			if (
				event.target instanceof Node &&
				!headerRef.current?.contains(event.target)
			) {
				setOpen(false);
			}
		}
		function handleEscape(event: KeyboardEvent) {
			if (event.key === "Escape") {
				setOpen(false);
				toggleRef.current?.focus();
			}
		}
		document.addEventListener("pointerdown", dismiss);
		document.addEventListener("focusin", dismiss);
		document.addEventListener("keydown", handleEscape);
		return () => {
			document.removeEventListener("pointerdown", dismiss);
			document.removeEventListener("focusin", dismiss);
			document.removeEventListener("keydown", handleEscape);
		};
	}, [open]);

	return (
		<>
			<a className={styles.skip} href="#main">
				Skip to content
			</a>
			<header ref={headerRef} className={styles.header}>
				<div className={`${styles.wrap} ${styles.navWrap}`}>
					<Link
						href="/"
						className={styles.brand}
						aria-label="Roadwise home"
						onClick={() => setOpen(false)}
					>
						<Logo size={28} variant="whiteOnBlack" />
						Roadwise
					</Link>
					<nav className={styles.desktopNav} aria-label="Main navigation">
						{landingLinks.map((link) => (
							<Link key={link.href} href={link.href}>
								{link.label}
							</Link>
						))}
					</nav>
					<div className={styles.navActions}>
						<a
							href={sourceUrl}
							className={styles.github}
							aria-label="Roadwise on GitHub"
						>
							<GitHub />
						</a>
						{!isSignedIn && (
							<Link href="/login" className={styles.login}>
								Log in
							</Link>
						)}
						<StartButton compact />
						<button
							ref={toggleRef}
							type="button"
							className={styles.menuToggle}
							aria-label={open ? "Close navigation" : "Open navigation"}
							aria-expanded={open}
							aria-controls="mobile-navigation"
							onClick={() => setOpen((value) => !value)}
						>
							{open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
						</button>
					</div>
				</div>
				<nav
					className={styles.mobileMenu}
					id="mobile-navigation"
					hidden={!open}
					aria-label="Mobile navigation"
				>
					{landingLinks.map((link) => (
						<Link
							key={link.href}
							href={link.href}
							onClick={() => setOpen(false)}
						>
							{link.label}
						</Link>
					))}
					<a href={publicDemoUrl}>Roadwise feedback board</a>
					<a href={sourceUrl}>GitHub</a>
					{!isSignedIn && (
						<Link className={styles.mobileLogin} href="/login">
							Log in
						</Link>
					)}
				</nav>
			</header>
		</>
	);
}
