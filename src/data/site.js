/*
 * Everything the site and the resume say. Both /, /resume and the PDF read
 * from here, so a fact only ever needs changing once.
 */
import practiceDesk from "@/assets/shots/practice-desk.webp";

export const PROFILE = {
	name: "Mayank Singh",
	role: "Software Engineer",
	company: "EaseworkAI",
	companyUrl: "https://easeworkai.com/",
	email: "mayanksingh122001@gmail.com",
	linkedin: "https://www.linkedin.com/in/mayank--dev",
	github: "https://github.com/MATRIX-02",
	resumeFile: "Mayank-Singh-Resume.pdf",
};

export const SUMMARY =
	"Full-stack software engineer. I build React and Next.js interfaces, the Python and FastAPI services behind them, LLM features, and native desktop tools in Rust.";

/*
 * `dots` names the shape the dot field makes beside the project
 * (see src/components/dots/shapes.js). `shot` is optional: import a real
 * screenshot above and it appears under the text.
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
		guide: "it transcribes offline",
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
		guide: "one .exe, no installer needed",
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
		shot: practiceDesk,
		shotAlt:
			"Practice Desk's Quests page: Day 8, three daily quests as painted gates, and an anime hunter with glowing blue eyes in front of orange fire",
		shotNote: "The real screen, in demo mode with sample progress.",
		shotGuide: "his eyes follow your mouse",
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
			"LifeSync is a phone app for the everyday: habits with reminders that fit around you, spending and split bills, workouts, short reads and a quiet corner to breathe. It all saves to your account, so a new phone picks up where the old one stopped.",
		facts: [
			["Runs on", "Android"],
			["Built with", "React Native, Expo, TypeScript, Supabase"],
			["Now at", "3.1.0"],
		],
		links: [
			{ label: "Get the Android app", href: "https://github.com/MATRIX-02/LifeSync/releases/latest" },
			{ label: "Source", href: "https://github.com/MATRIX-02/LifeSync" },
		],
		guide: "the lotus is the + button",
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
