import type { Metadata } from "next";
import Hero from "@/components/landing/hero";
import {
	Closing,
	Ecosystem,
	Hosting,
	Questions,
	Workflow,
} from "@/components/landing/home-sections";
import styles from "@/components/landing/landing.module.css";
import ProductDemo from "@/components/landing/product-demo";

export const metadata: Metadata = {
	title: { absolute: "Roadwise | Open-source product feedback" },
	description:
		"Collect feature requests, see what users vote for, and publish updates on your public feedback board. Use Roadwise Cloud for free or host it yourself.",
};

export default function HomePage() {
	return (
		<div className={styles.home}>
			<Hero />
			<div className={styles.showcase}>
				<ProductDemo />
			</div>
			<Workflow />
			<Ecosystem />
			<Hosting />
			<Questions />
			<Closing />
		</div>
	);
}
