import Link from "next/link";
import Logo from "@/components/svg/logo";
import { publicDemoUrl, sourceUrl } from "./demo-data";
import styles from "./landing.module.css";

export default function Footer() {
	return (
		<footer className={styles.footer}>
			<div className={`${styles.wrap} ${styles.footerMain}`}>
				<div>
					<Link href="/" className={styles.brand} aria-label="Roadwise home">
						<Logo size={28} variant="whiteOnBlack" />
						Roadwise
					</Link>
					<p>© {new Date().getFullYear()} Roadwise</p>
				</div>
				<nav aria-label="Product links">
					<strong>Product</strong>
					<Link href="/#product">Demo</Link>
					<Link href="/#pricing">Pricing</Link>
					<Link href="/#hosting">Self-hosting</Link>
					<a href={publicDemoUrl}>Feedback board</a>
				</nav>
				<nav aria-label="Resources">
					<strong>Developers</strong>
					<Link href="/docs">Documentation</Link>
					<Link href="/docs/api">API reference</Link>
					<a href={sourceUrl}>GitHub</a>
				</nav>
				<nav aria-label="Legal">
					<strong>Legal</strong>
					<Link href="/privacy-policy">Privacy</Link>
					<Link href="/terms-of-service">Terms</Link>
				</nav>
			</div>
		</footer>
	);
}
