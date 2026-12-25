import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			compilerOptions: {
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter(),
			paths: {
				// GitHub Pages liefert Projektseiten unter /<repo-name> aus.
				// Die Action setzt BASE_PATH; lokal und mit eigener Domain bleibt er leer.
				base: (process.env.BASE_PATH ?? '') as '' | `/${string}`
			}
		})
	]
});
