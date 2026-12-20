import { MousePointer2 } from "lucide-react";
import styles from "./landing.module.css";
import StartButton from "./start-button";

export default function Hero() {
	return (
		<section className={`${styles.wrap} ${styles.hero}`}>
			<h1>Know what to build next.</h1>
			<p>
				Roadwise is an open-source feedback board where users suggest features,
				vote on ideas, and follow what you ship.
			</p>
			<div className={styles.actions}>
				<StartButton />
				<a
					href="#product"
					className={`${styles.actionButton} ${styles.outlineButton}`}
				>
					<MousePointer2 aria-hidden="true" /> Try the demo
				</a>
			</div>
		</section>
	);
}
