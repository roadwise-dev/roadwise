"use client";

import { Dialog } from "@base-ui/react/dialog";
import {
	ArrowUp,
	ChevronRight,
	ChevronUp,
	Circle,
	CircleCheck,
	CircleDashed,
	Contrast,
	MessageSquare,
} from "lucide-react";
import { useState } from "react";
import styles from "./demo.module.css";
import {
	type DemoRequest,
	filtersRequest,
	type RequestStatus,
} from "./demo-data";

const statusIcons = {
	Unassigned: CircleDashed,
	Planned: Circle,
	"In progress": Contrast,
	Shipped: CircleCheck,
};

export function RequestStatusLabel({ status }: { status: RequestStatus }) {
	const Icon = statusIcons[status];
	return (
		<span className={styles.status} data-status={status}>
			<Icon aria-hidden="true" />
			{status}
		</span>
	);
}

interface RequestProps {
	request: DemoRequest;
	onVote: (id: number) => void;
}

function VoteButton({ request, onVote }: RequestProps) {
	const otherVotes = request.votes - (request.voted ? 1 : 0);
	return (
		<button
			type="button"
			className={styles.vote}
			aria-label={`${request.voted ? "Remove vote from" : "Vote for"} ${request.title}`}
			aria-description={`${request.votes} ${request.votes === 1 ? "vote" : "votes"}`}
			aria-pressed={request.voted}
			onClick={() => onVote(request.id)}
		>
			<ChevronUp aria-hidden="true" />
			<span className={styles.voteCount} aria-hidden="true">
				<span>{otherVotes}</span>
				<span>{otherVotes + 1}</span>
			</span>
		</button>
	);
}

export function RequestRow({
	request,
	onVote,
	onOpen,
	current,
	onRoadmap = false,
}: RequestProps & {
	onOpen: (id: number) => void;
	current?: boolean;
	onRoadmap?: boolean;
}) {
	const lastReply = onRoadmap && request.comments.at(-1);
	return (
		<article className={styles.requestRow}>
			<VoteButton request={request} onVote={onVote} />
			<button
				type="button"
				className={styles.requestTitle}
				aria-current={current}
				aria-haspopup={onRoadmap ? "dialog" : undefined}
				onClick={() => onOpen(request.id)}
			>
				{request.title}
				{!onRoadmap && (
					<ChevronRight className={styles.openIcon} aria-hidden="true" />
				)}
			</button>
			{onRoadmap && <p className={styles.summary}>{request.description}</p>}
			<div className={styles.requestMeta}>
				{onRoadmap ? (
					<span>
						<Avatar name={request.author} />
						{request.author}
					</span>
				) : (
					<RequestStatusLabel status={request.status} />
				)}
				<span>
					<MessageSquare aria-hidden="true" />
					{request.comments.length}{" "}
					<span className="sr-only">
						{request.comments.length === 1 ? "comment" : "comments"}
					</span>
				</span>
			</div>
			{lastReply && (
				<div className={styles.lastReply}>
					<Avatar name={lastReply.author} />
					<div>
						<strong>{lastReply.author}</strong>
						<p>{lastReply.text}</p>
					</div>
				</div>
			)}
		</article>
	);
}

export function Avatar({ name }: { name: string }) {
	return (
		<span className={styles.avatar} data-person={name} aria-hidden="true">
			{name
				.split(" ")
				.map((word) => word[0])
				.join("")}
		</span>
	);
}

export function Discussion({
	request,
	onVote,
	onComment,
	inDialog = false,
}: RequestProps & {
	onComment: (id: number, text: string) => void;
	inDialog?: boolean;
}) {
	const [comment, setComment] = useState("");
	const Title = inDialog ? Dialog.Title : "h3";
	const Description = inDialog ? Dialog.Description : "p";
	return (
		<div className={styles.discussion}>
			<div className={styles.discussionTitle}>
				<Title>{request.title}</Title>
				{inDialog && <VoteButton request={request} onVote={onVote} />}
			</div>
			<div className={styles.byline}>
				<Avatar name={request.author} />
				{request.author}
				<RequestStatusLabel status={request.status} />
			</div>
			<Description className={styles.description}>
				{request.description || "What would make this feature useful to you?"}
			</Description>
			<div className={styles.thread}>
				<h4>
					Discussion <span>{request.comments.length}</span>
				</h4>
				{request.comments.length === 0 && <p>Be the first to comment.</p>}
				{request.comments.map((item) => (
					<div key={item.id} className={styles.comment}>
						<Avatar name={item.author} />
						<div>
							<strong>{item.author}</strong>
							{item.role === "Maintainer" && <span>Maintainer</span>}
							<p>{item.text}</p>
						</div>
					</div>
				))}
			</div>
			<form
				className={styles.reply}
				onSubmit={(event) => {
					event.preventDefault();
					if (!comment.trim()) return;
					onComment(request.id, comment.trim());
					setComment("");
				}}
			>
				<textarea
					aria-label="Your comment"
					placeholder="Add a comment…"
					rows={1}
					required
					maxLength={1000}
					value={comment}
					onChange={(event) => setComment(event.target.value)}
				/>
				<button
					type="submit"
					disabled={!comment.trim()}
					aria-label="Post comment"
				>
					<ArrowUp aria-hidden="true" />
				</button>
			</form>
		</div>
	);
}

export function ReleaseCover() {
	return (
		<div className={styles.releaseCover}>
			<RequestStatusLabel status={filtersRequest.status} />
			<strong>Saved filters</strong>
		</div>
	);
}

export function ChangelogPreview({ boardName }: { boardName: string }) {
	return (
		<article className={styles.change}>
			<ReleaseCover />
			<h3>Your board, right where you left it.</h3>
			<p>
				When you reopen {boardName}, your last filters are already in place.
			</p>
			<div className={styles.byline}>
				<Avatar name="Jamie Lee" /> Jamie Lee
			</div>
		</article>
	);
}
