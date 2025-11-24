<script>
	import { loadLocale } from 'wuchale/load-utils';
	import { locale } from '$lib/stores/locale';
	import { browser } from '$app/environment';
	import '../app.css';
	import favicon from '$lib/assets/favicon.ico';

	let { children, data } = $props();
	
	// Initialize and sync locale
	if (browser) {
		// Get stored locale or use default
		const storedLocale = localStorage.getItem('locale') || 'sq';
		
		// Set the store value
		locale.set(storedLocale);
		
		// Load the locale immediately
		loadLocale(storedLocale);
	}
	
	// Watch for locale changes and reload
	$effect(() => {
		if (browser) {
			const unsubscribe = locale.subscribe(value => {
				loadLocale(value);
			});
			return unsubscribe;
		}
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{@render children()}
