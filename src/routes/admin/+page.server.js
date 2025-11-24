import { error } from '@sveltejs/kit';
import { supabase } from '$lib/supabaseClient';
import { extractRole } from '$lib/services/auth';

export async function load({ request }) {
	try {
		// Get the session to identify the admin user
		const sessionCookie = request.headers.get('cookie');
		if (!sessionCookie) {
			return { properties: [] };
		}

		// Parse the session - we'll get user from client-side instead
		// For now, return empty since we'll load admin's properties client-side 
		return {
			properties: []
		};
	} catch (err) {
		console.error('Error in admin +page.server load', err);
		throw error(500, 'Server error');
	}
}
