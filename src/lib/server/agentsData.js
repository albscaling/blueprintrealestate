import { supabaseAdmin } from '$lib/supabaseAdmin';

/**
 * Server-side helper to get all agents with auth user data
 */
export async function getAllAgentsWithAuth() {
	const { data: profiles, error } = await supabaseAdmin
		.from('agent_profiles')
		.select('*')
		.order('created_at', { ascending: false });

	if (error) return { data: [], error: error.message };

	// Enrich with auth user data
	const enrichedAgents = await Promise.all(
		(profiles || []).map(async (profile) => {
			const { data: { user }, error: userError } = await supabaseAdmin.auth.admin.getUserById(profile.id);
			return {
				...profile,
				email: user?.email || null,
				first_name: user?.user_metadata?.first_name || null,
				last_name: user?.user_metadata?.last_name || null,
				full_name: user?.user_metadata?.first_name && user?.user_metadata?.last_name
					? `${user.user_metadata.first_name} ${user.user_metadata.last_name}`
					: null,
				slug: user?.user_metadata?.slug || null
			};
		})
	);

	return { data: enrichedAgents, error: null };
}
