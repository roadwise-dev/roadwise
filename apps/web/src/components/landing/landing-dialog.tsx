"use client";

import { Dialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import styles from "./demo.module.css";
import landing from "./landing.module.css";

export default function LandingDialog({
	open,
	onClose,
	surface,
	children,
}: {
	open: boolean;
	onClose: () => void;
	surface?: string;
	children: ReactNode;
}) {
	return (
		<Dialog.Root
			open={open}
			onOpenChange={(value) => {
				if (!value) onClose();
			}}
		>
			<Dialog.Portal>
				<Dialog.Backdrop className={styles.backdrop} />
				<Dialog.Popup
					className={`${landing.landing} ${styles.board} ${styles.dialog}`}
					data-surface={surface}
				>
					{children}
					<Dialog.Close className={styles.close} aria-label="Close dialog">
						<X aria-hidden="true" />
					</Dialog.Close>
				</Dialog.Popup>
			</Dialog.Portal>
		</Dialog.Root>
	);
}
