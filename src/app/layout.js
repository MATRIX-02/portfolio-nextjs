import localFont from "next/font/local";
import "./globals.css";

const grotesque = localFont({
	src: "./fonts/DarkerGrotesque.woff2",
	variable: "--font",
	weight: "300 900",
	display: "swap",
});

const title = "Mayank, software engineer";
const description =
	"I needed it, so I built it. Mayank is a software engineer at EaseworkAI who builds React and Next.js interfaces, Python services and desktop apps in Rust.";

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

/*
 * Before first paint, when motion is welcome: hide what the guide cursor is about to build.
 * If the guide has not started within 4 seconds, show everything.
 */
const arm = `(function(){var d=document.documentElement;if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;d.dataset.anim="";setTimeout(function(){if(!d.dataset.guide)delete d.dataset.anim},4000)})()`;

export default function RootLayout({ children }) {
	return (
		<html lang="en" className={grotesque.variable} suppressHydrationWarning>
			<head>
				<script dangerouslySetInnerHTML={{ __html: arm }} />
			</head>
			<body>{children}</body>
		</html>
	);
}
