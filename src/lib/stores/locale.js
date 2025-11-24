import { writable } from 'svelte/store';
import { browser } from '$app/environment';

// Get initial locale from localStorage or default to 'sq'
const getInitialLocale = () => {
	if (browser) {
		const stored = localStorage.getItem('locale');
		return stored || 'sq';
	}
	return 'sq';
};

// Create the locale store
export const locale = writable(getInitialLocale());

// Subscribe to locale changes and save to localStorage
if (browser) {
	locale.subscribe(value => {
		localStorage.setItem('locale', value);
	});
}
