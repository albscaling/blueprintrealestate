// Admin management functions
import { supabase } from '$lib/supabaseClient';

/**
 * Get dashboard statistics
 */
export async function getDashboardStats() {
	try {
		// Get total properties
		const { count: totalProperties } = await supabase
			.from('properties')
			.select('*', { count: 'exact', head: true });

		// Get pending requests
		const { count: pendingRequests } = await supabase
			.from('property_requests')
			.select('*', { count: 'exact', head: true })
			.eq('status', 'pending');

		// Get total agents
		const { count: totalAgents } = await supabase
			.from('agent_profiles')
			.select('*', { count: 'exact', head: true });

		// Get recent properties (last 30 days)
		const thirtyDaysAgo = new Date();
		thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
		const { count: recentProperties } = await supabase
			.from('properties')
			.select('*', { count: 'exact', head: true })
			.gte('created_at', thirtyDaysAgo.toISOString());

		return {
			data: {
				totalProperties: totalProperties || 0,
				pendingRequests: pendingRequests || 0,
				totalAgents: totalAgents || 0,
				recentProperties: recentProperties || 0
			},
			error: null
		};
	} catch (err) {
		return { data: null, error: err.message };
	}
}

/**
 * Get all agents for management
 */
export async function getAllAgentsForManagement(accessToken) {
	const authenticatedSupabase = supabase;
	if (accessToken) {
		authenticatedSupabase.auth.setSession({ access_token: accessToken });
	}

	const { data, error } = await authenticatedSupabase
		.from('agent_profiles')
		.select('*, user:id(email, user_metadata)')
		.order('created_at', { ascending: false });

	return { data: data || [], error };
}

/**
 * Delete an agent
 */
export async function deleteAgent(agentId, accessToken) {
	const authenticatedSupabase = supabase;
	if (accessToken) {
		authenticatedSupabase.auth.setSession({ access_token: accessToken });
	}

	// Delete agent profile
	const { error: profileError } = await authenticatedSupabase
		.from('agent_profiles')
		.delete()
		.eq('id', agentId);

	if (profileError) return { success: false, error: profileError.message };

	// Note: You may want to also handle deleting the auth user
	// This requires Supabase Admin API which needs proper permissions

	return { success: true, error: null };
}

/**
 * Get agent details for editing
 */
export async function getAgentForEdit(agentId, accessToken) {
	const authenticatedSupabase = supabase;
	if (accessToken) {
		authenticatedSupabase.auth.setSession({ access_token: accessToken });
	}

	const { data, error } = await authenticatedSupabase
		.from('agent_profiles')
		.select('*, user:id(email, user_metadata)')
		.eq('id', agentId)
		.single();

	return { data, error };
}

/**
 * Update agent profile (admin action)
 */
export async function updateAgentAsAdmin(agentId, profileData, accessToken) {
	const authenticatedSupabase = supabase;
	if (accessToken) {
		authenticatedSupabase.auth.setSession({ access_token: accessToken });
	}

	const { data, error } = await authenticatedSupabase
		.from('agent_profiles')
		.update({
			...profileData,
			updated_at: new Date().toISOString()
		})
		.eq('id', agentId)
		.select()
		.single();

	return { data, error };
}
