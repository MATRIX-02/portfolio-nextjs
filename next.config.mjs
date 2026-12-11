/** @type {import('next').NextConfig} */
const nextConfig = {
	// Static export for GitHub Pages; the Pages action injects basePath.
	output: "export",
	images: { unoptimized: true },
};

export default nextConfig;
