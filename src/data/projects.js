import scriptquiz from "@/assets/projects/scriptquiz.png";
import nomnomfoods from "@/assets/projects/nomnomfoods.gif";
import gameradar from "@/assets/projects/gameradar.gif";
import justChill from "@/assets/projects/just-chill.gif";
import hotstar from "@/assets/projects/hotstar-clone.gif";

export const PROFILE = {
	name: "Mayank Singh",
	role: "Software Engineer",
	company: "EaseworkAI",
	companyUrl: "https://easeworkai.com/",
	email: "mayanksingh122001@gmail.com",
	linkedin: "https://www.linkedin.com/in/mayank--dev",
	github: "https://github.com/MATRIX-02",
};

/* The three layers of the hero stack, top to bottom. */
export const LAYERS = [
	{ id: "interface", name: "Interface", tools: "React, Next.js, TypeScript, Tailwind CSS" },
	{ id: "api", name: "API", tools: "Python, FastAPI, Node.js, Express, MongoDB" },
	{ id: "model", name: "Model", tools: "Prompt engineering, LLM-powered features" },
];

export const ABOUT = [
	"I'm Mayank, a software engineer at EaseworkAI. I work across the whole stack: interfaces in React and Next.js, backends in Python with FastAPI, and the prompts that sit between people and language models.",
	"I started with Java in 2017 and taught myself to code from there. I still like building things end to end, automating the tedious parts, and spending spare time on open source and competitive programming.",
];

export const EXPERIENCE = [
	{
		when: "Now",
		role: "Software Engineer",
		company: "EaseworkAI",
		href: "https://easeworkai.com/",
		summary:
			"Builds product features end to end: React and Next.js interfaces, Python FastAPI services, and prompt engineering for LLM-powered workflows.",
		tags: ["React", "Next.js", "Python", "FastAPI", "Prompt engineering"],
	},
];

export const FEATURED = {
	name: "ScriptQuiz",
	year: "2024",
	category: "Education",
	image: scriptquiz,
	alt: "ScriptQuiz sign-in screen: a violet gradient panel beside a dark login form",
	description:
		"An interactive quiz platform for learning and practising JavaScript and frontend interview questions.",
	tags: ["React", "Firebase", "Tailwind CSS", "shadcn/ui"],
	live: "https://mayank--dev.me/ScriptQuiz",
	source: "https://github.com/MATRIX-02/ScriptQuiz",
};

export const PLATES = [
	{
		name: "NomNomFoods",
		year: "2023",
		category: "Food delivery",
		image: nomnomfoods,
		alt: "NomNomFoods home screen: a row of cuisine shortcuts above restaurant cards",
		description:
			"An online food delivery platform with a wide range of cuisines, built on the Swiggy API with Redux state and Jest tests.",
		tags: ["React", "Redux", "Jest", "Swiggy API"],
		live: "https://matrix-02.github.io/NomNomFoods/",
		source: "https://github.com/MATRIX-02/NomNomFoods",
	},
	{
		name: "GameRadar Hub",
		year: "2023",
		category: "Game directory",
		image: gameradar,
		alt: "GameRadar Hub: a search bar above a grid of upcoming game covers",
		description:
			"A game discovery hub powered by the RAWG API: search any title, or browse what is coming next.",
		tags: ["React", "Redux", "RAWG API", "Framer Motion"],
		live: "https://matrix-02.github.io/GameRadar-Hub/",
		source: "https://github.com/MATRIX-02/GameRadar-Hub",
	},
	{
		name: "Just Chill",
		year: "2023",
		category: "Lo-fi player",
		image: justChill,
		alt: "Just Chill: a dark lo-fi player with a track library beside album art and playback controls",
		description:
			"A lo-fi music player with a minimalist design, made for a calm, uninterrupted listening session.",
		tags: ["React", "JavaScript", "Tailwind CSS"],
		live: "https://matrix-02.github.io/JustChill/",
		source: "https://github.com/MATRIX-02/JustChill",
	},
	{
		name: "Hotstar Clone",
		year: null,
		category: "Streaming",
		image: hotstar,
		alt: "Disney+ Hotstar clone landing screen: the Disney+ logo over a wall of film posters",
		description:
			"A clone of the Disney+ Hotstar streaming service, with user authentication.",
		tags: ["React", "Redux", "Firebase"],
		live: "https://disneyplus-hotstar-clone-2fdee.web.app/",
		source: null,
	},
];
