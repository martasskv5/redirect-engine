/**
 * Welcome to Cloudflare Workers! This is your first worker.
 *
 * - Run `npm run dev` in your terminal to start a development server
 * - Open a browser tab at http://localhost:8787/ to see your worker in action
 * - Run `npm run deploy` to publish your worker
 *
 * Learn more at https://developers.cloudflare.com/workers/
 */

import redirectsText from './redirects.js';

async function handleRequest(request, env, ctx) {
	const url = new URL(request.url);
	const path = url.pathname;
	try {
		// Use the pre-bundled redirects text (generated at build time).
		console.log(redirectsText);

		if (!path.startsWith('/r/')) {
			return new Response('Not Found', { status: 404 });
		}

		const targetPath = path.slice(2); // remove leading /r

		const redirect = redirectsText.find((r) => r.from === targetPath);
		if (redirect) {
			return Response.redirect(redirect.to, 301);
		} else {
			return new Response('Not Found', { status: 404 });
		}
	} catch (error) {
		console.error('Error reading redirects module:', error);
		return new Response(`Internal Server Error: ${error.message}`, { status: 500 });
	}
}

export default {
	// Cloudflare Workers runtime expects an exported `fetch` entrypoint.
	// Keep this export named `fetch` (the runtime looks for it) and delegate
	// to your internally-named handler (`handleRequest`). This lets you
	// freely name your own function while keeping the required runtime API.
	async fetch(request, env, ctx) {
		return handleRequest(request, env, ctx);
	},
};
