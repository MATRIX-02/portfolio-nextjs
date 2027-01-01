/*
 * Everything the site and the resume say. Both /, /resume and the PDF read
 * from here, so a fact only ever needs changing once.
 */
import boloRecord from "@/assets/shots/bolo-record.webp";
import boloTranscript from "@/assets/shots/bolo-transcript.webp";
import boloAsk from "@/assets/shots/bolo-ask.webp";
import boloLibrary from "@/assets/shots/bolo-library.webp";
import ternSessions from "@/assets/shots/tern-sessions.webp";
import ternPorts from "@/assets/shots/tern-ports.webp";
import ternEnvs from "@/assets/shots/tern-envs.webp";
import ternPrompt from "@/assets/shots/tern-prompt.webp";
import deskQuests from "@/assets/shots/desk-quests.webp";
import deskSession from "@/assets/shots/desk-session.webp";
import deskCode from "@/assets/shots/desk-code.webp";
import deskJournal from "@/assets/shots/desk-journal.webp";
import lifeHabits from "@/assets/shots/life-habits.webp";
import lifeMoney from "@/assets/shots/life-money.webp";
import lifeFitness from "@/assets/shots/life-fitness.webp";
import lifeYou from "@/assets/shots/life-you.webp";
import lifeRead from "@/assets/shots/life-read.webp";

export const PROFILE = {
	name: "Mayank",
	role: "Software Engineer",
	company: "EaseworkAI",
	companyUrl: "https://easeworkai.com/",
	email: "mayanksingh122001@gmail.com",
	linkedin: "https://www.linkedin.com/in/mayank--dev",
	github: "https://github.com/MATRIX-02",
	resumeFile: "Mayank-Resume.pdf",
};

export const SUMMARY =
	"Full-stack software engineer. I build React and Next.js interfaces, the Python and FastAPI services behind them, LLM features, and native desktop tools in Rust.";

/*
 * `dots` names the shape the dot field makes beside the project (see
 * src/components/dots/shapes.js). `screens` are real pictures of the app
 * running on invented sample data; `phones` lays them out as a row of phones.
 * `guide` is what Mayank's cursor says beside the first
 * link, and `screensGuide` beside the screens.
 */
export const PROJECTS = [
	{
		id: "bolo",
		name: "Bolo",
		sheet: "gold",
		dots: "bolo",
		need: "I needed to know who said what.",
		about:
			"Bolo records any call, lesson or video on your computer and turns it into a transcript with a name on every line. Whisper runs on your own machine. Afterwards you can search every recording, ask questions across all of them, or turn a lecture into flashcards.",
		facts: [
			["Runs on", "Windows and Linux, or macOS from source"],
			["Built with", "Rust, Tauri, Python, Whisper, C"],
			["Now at", "2.4.1, open source"],
		],
		links: [
			{ label: "Download Bolo", href: "https://github.com/MATRIX-02/bolo-transcriber/releases/latest" },
			{ label: "Source", href: "https://github.com/MATRIX-02/bolo-transcriber" },
		],
		guide: "It transcribes offline",
		screensGuide: "Press it to see it full size",
		screens: [
			{ name: "Record", image: boloRecord, text: "Recording a call, while the transcript writes itself beside it." },
			{ name: "Transcript", image: boloTranscript, text: "Every line has a name and a time. Click a time and the video jumps there." },
			{ name: "Ask AI", image: boloAsk, text: "Ask what was decided and get the answer, with the moment it was said." },
			{ name: "Library", image: boloLibrary, text: "Everything you have recorded, searchable by any word that was spoken." },
		],
		resume: {
			stack: "Rust, Tauri, Python, Whisper, C, JavaScript",
			points: [
				"Desktop app that records any call or video and writes a speaker-labelled transcript, with Whisper running on the user's own machine.",
				"Search and AI questions across every recording, with links to the exact moment; exports to Markdown, Word, PDF and Anki.",
				"Ships signed in-app updates and packages for Windows, Debian, Fedora and Arch from GitHub Actions.",
			],
		},
	},
	{
		id: "tern",
		name: "Tern",
		sheet: "ice",
		dots: "tern",
		need: "I needed my whole setup in one click.",
		about:
			"Tern is a control center for PowerShell. It opens a project's terminals together, shows which servers are really up, switches encrypted env sets across a whole session, and lets you drag your prompt into shape. Then it writes the shell profile, so you never edit it by hand.",
		facts: [
			["Runs on", "Windows, as one portable file"],
			["Built with", "Rust, egui"],
			["Now at", "0.5.0, updates itself"],
		],
		links: [
			{ label: "Download Tern", href: "https://github.com/MATRIX-02/tern/releases/latest" },
			{ label: "Source", href: "https://github.com/MATRIX-02/tern" },
		],
		guide: "One .exe, no installer needed",
		screensGuide: "Every green dot is a live server",
		screens: [
			{ name: "Sessions", image: ternSessions, text: "Start a project's servers together. A green dot means that server is really running." },
			{ name: "Ports", image: ternPorts, text: "See what holds each port and which project it belongs to, then free it." },
			{ name: "Envs", image: ternEnvs, text: "Move a whole session between local and staging. Values stay encrypted." },
			{ name: "Prompt", image: ternPrompt, text: "Drag your prompt into shape, with the real one above it." },
		],
		resume: {
			stack: "Rust, egui",
			points: [
				"Native Windows app that launches multi-terminal dev sessions, tracks live ports and generates the PowerShell profile from one config.",
				"Encrypts each project's environment variables with Windows DPAPI and switches a whole session between env sets at once.",
				"Password-protected backups (Argon2id, XChaCha20-Poly1305) and checksum-verified self-updates.",
			],
		},
	},
	{
		id: "practice-desk",
		name: "Practice Desk",
		sheet: "lavender",
		dots: "hunter",
		need: "I needed a study plan that felt like a game.",
		about:
			"Every week is a floor of a tower, every task is a gate, and finished work levels up your hunter. Under the paint is a 40-week software engineering plan that reschedules itself around what you miss, a code editor that commits to GitHub, and a journal of what needs another try.",
		facts: [
			["Runs on", "The web, desktop and phone"],
			["Built with", "React, TypeScript, Firebase, Tailwind CSS"],
		],
		links: [
			{ label: "Open Practice Desk", href: "https://matrix-02.github.io/practice-desk/" },
			{ label: "Source", href: "https://github.com/MATRIX-02/practice-desk" },
		],
		guide: "It runs in your browser",
		screensGuide: "His eyes follow your mouse in the app too",
		screens: [
			{ name: "Quests", image: deskQuests, text: "Today's three gates, with the exact problem, video and build step behind each." },
			{ name: "Session", image: deskSession, text: "One task at a time, with notes and an honest record of how it went." },
			{ name: "Code", image: deskCode, text: "A draft beside the exercise. It commits straight to GitHub." },
			{ name: "Journal", image: deskJournal, text: "What you did each day, and what still needs another try." },
		],
		resume: {
			stack: "React, TypeScript, Firebase, Tailwind CSS, CodeMirror",
			points: [
				"Study workspace built as a tower-climbing game around a 40-week engineering curriculum.",
				"Adaptive scheduler that re-plans around missed and extra work, and gives the reason for every recommendation.",
				"In-browser code workspace that previews diffs and commits straight to GitHub.",
			],
		},
	},
	{
		id: "lifesync",
		name: "LifeSync",
		sheet: "mint",
		dots: "lotus",
		need: "I needed habits, money and workouts in one place.",
		about:
			"LifeSync is a phone app for everyday life. Habits grow into painted scenes, money shows what is left to spend today, and workouts light up the muscles you trained. Every good day levels up your character, and it all saves to your account.",
		facts: [
			["Runs on", "Android"],
			["Built with", "React Native, Expo, TypeScript, Supabase"],
			["Now at", "3.1.0"],
		],
		links: [
			{ label: "Get the Android app", href: "https://github.com/MATRIX-02/LifeSync/releases/latest" },
			{ label: "Source", href: "https://github.com/MATRIX-02/LifeSync" },
		],
		guide: "The lotus is the + button",
		phones: true,
		screens: [
			{ name: "Habits", image: lifeHabits, text: "Each habit is a scene" },
			{ name: "Money", image: lifeMoney, text: "What is left to spend" },
			{ name: "Fitness", image: lifeFitness, text: "What you trained lately" },
			{ name: "You", image: lifeYou, text: "Good days level you up" },
			{ name: "Read", image: lifeRead, text: "One idea in two minutes" },
		],
		resume: {
			stack: "React Native, Expo, TypeScript, Zustand, Supabase",
			points: [
				"Android app for habits, finance and workouts, with home-screen widgets, lock-screen actions and cloud sync.",
				"Group expenses with conflict-safe updates, and account balances kept consistent by database triggers.",
			],
		},
	},
];

export const EXPERIENCE = [
	{
		company: "EaseworkAI",
		href: "https://easeworkai.com/",
		role: "Software Engineer",
		when: "June 2024 to now",
		points: [
			"Build product features end to end: React and Next.js interfaces, and the Python and FastAPI services behind them.",
			"Write and refine the prompts behind LLM-powered workflows.",
			"Work with design and backend teammates to take interfaces from idea to production.",
		],
	},
	{
		company: "MotionCut",
		href: null,
		role: "Web Developer Intern",
		when: "February to April 2024",
		points: ["Built four responsive front-end projects."],
	},
];

export const EDUCATION = {
	school: "Galgotias University",
	degree: "Bachelor's in Computer Science & Engineering",
	when: "2020 to 2024",
};

export const ALSO = ["Top 10 of 300+ teams at Dextrix 3.0", "NCC 'C' Certificate"];

export const SKILLS = [
	["Interfaces", "React, Next.js, TypeScript, React Native, Tailwind CSS, Redux"],
	["Services", "Python, FastAPI, Node.js, Express, MongoDB, Firebase, Supabase"],
	["Desktop", "Rust, Tauri, egui"],
	["AI", "Whisper, prompt engineering, LLM features"],
];
