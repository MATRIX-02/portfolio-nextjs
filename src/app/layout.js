import localFont from "next/font/local";
import { Unbounded } from "next/font/google";
import "./globals.css";

const geist = localFont({
	src: "./fonts/GeistVF.woff",
	variable: "--font-body",
	weight: "100 900",
	display: "swap",
});

const display = Unbounded({
	subsets: ["latin"],
	weight: ["200", "300"],
	variable: "--font-display",
	display: "swap",
});

const description =
	"Mayank Singh is a software engineer at EaseworkAI building React and Next.js interfaces, Python FastAPI backends and LLM prompts.";

export const metadata = {
	title: "Mayank Singh — Software Engineer",
	description,
	openGraph: {
		title: "Mayank Singh — Software Engineer",
		description,
		url: "https://mayank--dev.me/Portfolio/",
		type: "website",
	},
	twitter: { card: "summary_large_image" },
};

export const viewport = {
	themeColor: "#100d10",
};

/* Before first paint: on a first visit only (desktop, motion allowed), blank the page for the swarm to rebuild. */
const swarmBoot = `(function(){try{var d=document.documentElement;if(matchMedia("(hover:hover) and (pointer:fine)").matches&&innerWidth>700&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&!localStorage.getItem("swarm-visited")){localStorage.setItem("swarm-visited","1");d.dataset.swarmOk="1";d.dataset.swarmFirst="1";d.classList.add("swarm-build");setTimeout(function(){if(!d.dataset.swarm)d.classList.remove("swarm-build")},5000)}}catch(e){}})()`;

export default function RootLayout({ children }) {
	return (
		<html lang="en" className={`${geist.variable} ${display.variable}`} suppressHydrationWarning>
			<head>
				<script dangerouslySetInnerHTML={{ __html: swarmBoot }} />
			</head>
			<body>{children}</body>
		</html>
	);
}
