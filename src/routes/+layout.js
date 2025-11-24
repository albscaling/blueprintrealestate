import { locales } from '../locales/data.js'
import { browser } from '$app/environment'
import { loadLocale } from 'wuchale/load-utils'
// so that the loaders are registered, only here, not required in nested ones (below)
import '../locales/main.loader.svelte.js'
import '../locales/js.loader.js'

/** @type {import('./$types').LayoutLoad} */
export const load = async ({url}) => {
    // Get locale from URL param, localStorage (in browser), or default to 'sq'
    let locale = url.searchParams.get('locale')
    if (!locale && typeof window !== 'undefined') {
        locale = localStorage.getItem('locale')
    }
    locale = locale ?? 'sq'
    
    if (locales.includes(locale)) {
        await loadLocale(locale)
    }
    return { locale }
}