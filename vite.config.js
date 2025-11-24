import tailwindcss from '@tailwindcss/vite';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import { wuchale } from '@wuchale/vite-plugin'

export default defineConfig({
	plugins: [tailwindcss(), wuchale(), sveltekit()]
});
