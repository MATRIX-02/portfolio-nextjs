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

export default function RootLayout({ children }) {
	return (
		<html lang="en" className={`${geist.variable} ${display.variable}`}>
			<body>{children}</body>
		</html>
	);
}
