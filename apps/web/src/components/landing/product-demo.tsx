"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Tabs } from "@base-ui/react/tabs";
import {
	ArrowUpRight,
	Check,
	ChevronDown,
	FileText,
	Kanban,
	Layers,
	MessagesSquare,
	Plus,
	Search,
	SlidersHorizontal,
} from "lucide-react";
import { useTheme } from "next-themes";
import { type FormEvent, useState } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import styles from "./demo.module.css";
import { demoRequests, publicDemoUrl, roadmapStages } from "./demo-data";
import LandingDialog from "./landing-dialog";
import {
	ChangelogPreview,
	Discussion,
	RequestRow,
	RequestStatusLabel,
} from "./product-previews";

const demoTabs = [
	{ id: "feedback", label: "Feedback", icon: MessagesSquare },
	{ id: "roadmap", label: "Roadmap", icon: Kanban },
	{ id: "changelog", label: "Changelog", icon: FileText },
	{ id: "appearance", label: "Appearance", icon: SlidersHorizontal },
] as const;
type DemoTab = (typeof demoTabs)[number]["id"];
type Surface = "light" | "graphite";

export default function ProductDemo() {
	const mobile = useIsMobile();
	const [requests, setRequests] = useState(demoRequests);
	const [activeTab, setActiveTab] = useState<DemoTab>("feedback");
	const [query, setQuery] = useState("");
	const [sort, setSort] = useState("votes");
	const [dialog, setDialog] = useState<"new" | "detail" | null>(null);
	const [selectedId, setSelectedId] = useState(demoRequests[0].id);
	const [boardName, setBoardName] = useState("Forma");
	const [surface, setSurface] = useState<Surface>();
	const [announcement, setAnnouncement] = useState("");

	const search = query.trim().toLowerCase();
	const filtered = requests
		.filter((request) =>
			`${request.title} ${request.description}`.toLowerCase().includes(search),
		)
		.sort((a, b) => (sort === "newest" ? b.id - a.id : b.votes - a.votes));
	const selected =
		(activeTab === "feedback" ? filtered : requests).find(
			(request) => request.id === selectedId,
		) ?? filtered[0];

	function vote(id: number) {
		setRequests((current) =>
			current.map((request) =>
				request.id === id
					? {
							...request,
							voted: !request.voted,
							votes: request.votes + (request.voted ? -1 : 1),
						}
					: request,
			),
		);
	}

	function showRequest(id: number) {
		setSelectedId(id);
		if (mobile || activeTab === "roadmap") setDialog("detail");
	}

	function addRequest(title: string, description: string) {
		const id = Math.max(...requests.map((request) => request.id)) + 1;
		setRequests((current) => [
			{
				id,
				title,
				description,
				author: "You",
				status: "Unassigned",
				votes: 1,
				voted: true,
				comments: [],
			},
			...current,
		]);
		setQuery("");
		setSort("newest");
		setSelectedId(id);
		setActiveTab("feedback");
		setDialog(null);
		setAnnouncement("Your request was added to this sample board.");
	}

	function addComment(id: number, text: string) {
		const comment = {
			id: crypto.randomUUID(),
			author: "You",
			role: "Community" as const,
			text,
		};
		setRequests((current) =>
			current.map((request) =>
				request.id === id
					? { ...request, comments: [...request.comments, comment] }
					: request,
			),
		);
		setAnnouncement("Your comment was added to this sample request.");
	}

	return (
		<section
			className={styles.demo}
			id="product"
			aria-label="Interactive product demo"
		>
			<div className={styles.frame}>
				<Tabs.Root
					value={activeTab}
					onValueChange={(value) => {
						const tab = demoTabs.find((tab) => tab.id === value);
						if (tab) setActiveTab(tab.id);
					}}
					className={styles.board}
					data-surface={surface}
				>
					<div className={styles.navigation}>
						<div className={styles.identity}>
							<Layers aria-hidden="true" />
							<h2>{boardName}</h2>
							<span>Demo</span>
						</div>
						<Tabs.List
							className={styles.tabs}
							aria-label="Product demo views"
							activateOnFocus
						>
							{demoTabs.map((tab) => (
								<Tabs.Tab
									key={tab.id}
									value={tab.id}
									aria-label={tab.label}
									title={tab.label}
								>
									<tab.icon aria-hidden="true" />
									<span>{tab.label}</span>
								</Tabs.Tab>
							))}
						</Tabs.List>
						<button
							type="button"
							className={styles.primary}
							onClick={() => setDialog("new")}
						>
							<Plus aria-hidden="true" /> New request
						</button>
					</div>
					<Tabs.Panel value="feedback" className={styles.feedback}>
						<div className={styles.inbox}>
							<div className={styles.tools}>
								<label className={styles.search}>
									<Search aria-hidden="true" />
									<input
										type="search"
										value={query}
										onChange={(event) => setQuery(event.target.value)}
										placeholder="Search requests"
										aria-label="Search requests"
									/>
								</label>
								<label className={styles.sort}>
									<select
										aria-label="Sort requests"
										value={sort}
										onChange={(event) => setSort(event.target.value)}
									>
										<option value="votes">Most voted</option>
										<option value="newest">Newest first</option>
									</select>
									<ChevronDown aria-hidden="true" />
								</label>
							</div>
							{filtered.map((request) => (
								<RequestRow
									key={request.id}
									request={request}
									onVote={vote}
									onOpen={showRequest}
									current={!mobile && request.id === selected?.id}
								/>
							))}
							{!filtered.length && (
								<div className={styles.empty} role="status">
									<p>No requests found.</p>
									<button type="button" onClick={() => setQuery("")}>
										Clear search
									</button>
								</div>
							)}
						</div>
						{!mobile && selected && (
							<Discussion
								key={selected.id}
								request={selected}
								onVote={vote}
								onComment={addComment}
							/>
						)}
						{!selected && (
							<div className={styles.noSelection}>
								Try a different title or description.
							</div>
						)}
					</Tabs.Panel>
					<Tabs.Panel value="roadmap" className={styles.roadmap}>
						{roadmapStages.map((stage) => {
							const items = requests.filter(
								(request) => request.status === stage,
							);
							return (
								<div key={stage}>
									<h3>
										<RequestStatusLabel status={stage} /> {items.length}
									</h3>
									{items.map((request) => (
										<RequestRow
											key={request.id}
											request={request}
											onOpen={showRequest}
											onVote={vote}
											onRoadmap
										/>
									))}
								</div>
							);
						})}
					</Tabs.Panel>
					<Tabs.Panel value="changelog">
						<ChangelogPreview boardName={boardName} />
					</Tabs.Panel>
					<Tabs.Panel value="appearance">
						<Appearance
							name={boardName}
							surface={surface}
							onSave={(name, theme) => {
								setBoardName(name);
								setSurface(theme);
							}}
						/>
					</Tabs.Panel>
				</Tabs.Root>
			</div>
			<div className={styles.caption}>
				<span>Try a vote or add a request. Changes stay in this demo.</span>
				<a href={publicDemoUrl}>
					Roadwise’s own board <ArrowUpRight aria-hidden="true" />
				</a>
			</div>
			<span className="sr-only" role="status">
				{announcement}
			</span>

			<LandingDialog
				open={dialog !== null}
				onClose={() => setDialog(null)}
				surface={surface}
			>
				{dialog === "new" && <NewRequest onSubmit={addRequest} />}
				{dialog === "detail" && selected && (
					<>
						<Discussion
							request={selected}
							onComment={addComment}
							onVote={vote}
							inDialog
						/>
						<p className={styles.note}>Votes and comments stay in this demo.</p>
					</>
				)}
			</LandingDialog>
		</section>
	);
}

function NewRequest({
	onSubmit,
}: {
	onSubmit: (title: string, description: string) => void;
}) {
	const [error, setError] = useState("");
	function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const data = new FormData(event.currentTarget);
		const title = String(data.get("title")).trim();
		if (!title) {
			setError("Enter a title for your request.");
			return;
		}
		onSubmit(title, String(data.get("description")).trim());
	}
	return (
		<form onSubmit={submit} className={styles.form}>
			<Dialog.Title>Suggest a feature</Dialog.Title>
			<Dialog.Description>Changes stay in this demo.</Dialog.Description>
			<label htmlFor="demo-request-title">Title</label>
			<input
				id="demo-request-title"
				name="title"
				maxLength={100}
				required
				aria-invalid={!!error}
				aria-describedby={error ? "demo-request-error" : undefined}
				onChange={() => setError("")}
				placeholder="What would you like to see?"
			/>
			{error && (
				<p id="demo-request-error" role="alert">
					{error}
				</p>
			)}
			<label htmlFor="demo-request-description">Description (optional)</label>
			<textarea
				id="demo-request-description"
				name="description"
				rows={4}
				maxLength={1000}
				placeholder="How would this help you?"
			/>
			<button type="submit" className={styles.primary}>
				Submit request
			</button>
		</form>
	);
}

function Appearance({
	name,
	surface,
	onSave,
}: {
	name: string;
	surface?: Surface;
	onSave: (name: string, theme: Surface) => void;
}) {
	const { resolvedTheme } = useTheme();
	const [theme, setTheme] = useState<Surface>(
		surface ?? (resolvedTheme === "dark" ? "graphite" : "light"),
	);
	const [saved, setSaved] = useState(false);
	return (
		<form
			className={styles.form}
			onSubmit={(event) => {
				event.preventDefault();
				const data = new FormData(event.currentTarget);
				onSave(String(data.get("name")).trim(), theme);
				setSaved(true);
			}}
		>
			<h3>Board appearance</h3>
			<p>Customize this sample board.</p>
			<label htmlFor="demo-board-name">Board name</label>
			<input
				id="demo-board-name"
				name="name"
				defaultValue={name}
				pattern=".*\S.*"
				title="Enter a board name."
				maxLength={24}
				required
				onChange={() => setSaved(false)}
			/>
			<fieldset className={styles.themeOptions}>
				<legend className="sr-only">Board theme</legend>
				{(["light", "graphite"] as const).map((option) => (
					<button
						key={option}
						type="button"
						aria-pressed={theme === option}
						onClick={() => {
							setTheme(option);
							setSaved(false);
						}}
					>
						<span
							className={styles.swatch}
							data-surface={option}
							aria-hidden="true"
						/>
						{option === "light" ? "Light" : "Graphite"}
						{theme === option && <Check aria-hidden="true" />}
					</button>
				))}
			</fieldset>
			<button type="submit" className={styles.primary}>
				Save appearance
			</button>
			<p role="status">{saved && "Appearance saved for this sample board."}</p>
		</form>
	);
}
