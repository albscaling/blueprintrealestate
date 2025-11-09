import { supabase } from '$lib/supabaseClient';

export function extractRole(user) {
	return user?.app_metadata?.role || user?.user_metadata?.role;
}

export async function getAuthenticatedUser(accessToken) {
	if (!accessToken) {
		return { user: null, error: 'No access token provided' };
	}

	const { data, error } = await supabase.auth.getUser(accessToken);
	if (error || !data?.user) {
		return { user: null, error: error?.message || 'Invalid session' };
	}

	return { user: data.user, error: null };
}

export async function requireRole(accessToken, requiredRole) {
	const { user, error } = await getAuthenticatedUser(accessToken);
	if (error) {
		return { user: null, error };
	}

	const role = extractRole(user);
	if (role !== requiredRole) {
		return { user: null, error: `${requiredRole} role required` };
	}

	return { user, error: null };
}

export function getFullName(user) {
	const firstName = user?.user_metadata?.first_name || user?.user_metadata?.firstName || '';
	const lastName = user?.user_metadata?.last_name || user?.user_metadata?.lastName || '';
	return `${firstName} ${lastName}`.trim() || user?.email?.split('@')[0] || 'Unknown';
}

export function generateAgentSlug(firstName, lastName) {
	return `${firstName}-${lastName}`.toLowerCase().replace(/[^a-z0-9-]/g, '');
}
