import localFont from "next/font/local";
import "./globals.css";

const grotesque = localFont({
	src: "./fonts/DarkerGrotesque.woff2",
	variable: "--font",
	weight: "300 900",
	display: "swap",
});

const title = "Mayank Singh, software engineer";
const description =
	"I needed it, so I built it. Mayank Singh is a software engineer at EaseworkAI who builds React and Next.js interfaces, Python services and desktop apps in Rust.";

export const metadata = {
	// the address GitHub Pages serves this repository from
	metadataBase: new URL("https://matrix-02.github.io/portfolio-nextjs/"),
	title,
	description,
	openGraph: { title, description, url: "./", type: "website" },
	twitter: { card: "summary_large_image" },
};

export const viewport = {
	themeColor: "#c8db3c",
};

export default function RootLayout({ children }) {
	return (
		<html lang="en" className={grotesque.variable} suppressHydrationWarning>
			<body>{children}</body>
		</html>
	);
}
