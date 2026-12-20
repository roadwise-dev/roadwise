export type RequestStatus =
	| "Unassigned"
	| "Planned"
	| "In progress"
	| "Shipped";

export interface DemoComment {
	id: string;
	author: string;
	role: "Community" | "Maintainer";
	text: string;
}

export interface DemoRequest {
	id: number;
	title: string;
	description: string;
	author: string;
	votes: number;
	status: RequestStatus;
	voted: boolean;
	comments: DemoComment[];
}

export const filtersRequest: DemoRequest = {
	id: 24,
	title: "Remember board filters",
	description: "Could the board remember my filters when I come back?",
	author: "Jo Kim",
	votes: 16,
	status: "Shipped",
	voted: false,
	comments: [
		{
			id: "jo",
			author: "Jo Kim",
			role: "Community",
			text: "Thanks for shipping this. My filters are there when I come back.",
		},
	],
};

export const demoRequests: DemoRequest[] = [
	{
		id: 42,
		title: "Keyboard shortcuts",
		description:
			"Could we get shortcuts to switch boards, search, and create requests without reaching for the mouse?",
		author: "Alex Morgan",
		votes: 42,
		status: "In progress",
		voted: false,
		comments: [
			{
				id: "jamie",
				author: "Jamie Lee",
				role: "Maintainer",
				text: "We’re starting with search and board switching. Which would you use most?",
			},
			{
				id: "sam",
				author: "Sam Rivera",
				role: "Community",
				text: "I’d use quick search every day.",
			},
		],
	},
	{
		id: 31,
		title: "Custom domains",
		description:
			"We’d like to use feedback.example.com for our public board so people know it’s part of our product.",
		author: "Noah Davis",
		votes: 36,
		status: "Planned",
		voted: false,
		comments: [
			{
				id: "sam",
				author: "Sam Rivera",
				role: "Community",
				text: "That would make the link much easier to remember.",
			},
		],
	},
	{
		id: 38,
		title: "Export feedback as CSV",
		description:
			"Could we export requests and vote counts to a spreadsheet for our weekly planning meeting?",
		author: "Sam Rivera",
		votes: 28,
		status: "Unassigned",
		voted: false,
		comments: [
			{
				id: "alex",
				author: "Alex Morgan",
				role: "Community",
				text: "Please include the original request date too.",
			},
		],
	},
	filtersRequest,
];

export const roadmapStages = ["Planned", "In progress", "Shipped"] as const;
export const sourceUrl = "https://github.com/jakmaz/roadwise";
export const publicDemoUrl = "https://www.roadwiseapp.com/app/roadwise";
export const landingLinks = [
	{ href: "/#product", label: "Product" },
	{ href: "/#ecosystem", label: "Developers" },
	{ href: "/#pricing", label: "Pricing" },
	{ href: "/docs", label: "Docs" },
];
