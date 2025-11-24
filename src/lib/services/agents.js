// Agent profile management
import { supabase } from '$lib/supabaseClient';

/**
 * Get agent profile by ID
 */
export async function getAgentProfile(agentId) {
	const { data, error } = await supabase
		.from('agent_profiles')
		.select('*')
		.eq('id', agentId)
		.maybeSingle(); // Use maybeSingle() to handle 0 rows gracefully

	// If no profile exists, create a basic one from auth.users
	if (!data && error?.code === 'PGRST116') {
		try {
			const { data: { user } } = await supabase.auth.getUser();
			if (user && user.id === agentId) {
				return {
					data: {
						id: user.id,
						email: user.email,
						full_name: 
							user.user_metadata?.full_name ||
							`${user.user_metadata?.first_name || ''} ${user.user_metadata?.last_name || ''}`.trim() ||
							user.email?.split('@')[0] ||
							'Agent',
						bio: null,
						phone: null,
						profile_image_url: null,
						city: null,
						address: null,
						latitude: null,
						longitude: null
					},
					error: null
				};
			}
		} catch (authErr) {
			console.error('Failed to fetch user from auth:', authErr);
		}
	}

	return { data, error };
}

/**
 * Get all agents (public)
 */
export async function getAllAgents(limit = 50) {
	const { data, error } = await supabase
		.from('agent_profiles')
		.select('*')
		.limit(limit)
		.order('created_at', { ascending: false });

	if (error) return { data: [], error };

	// Enrich profiles with auth user data
	const enrichedAgents = await Promise.all(
		(data || []).map(async (profile) => {
			const { data: { user } } = await supabase.auth.admin.getUserById(profile.id);
			return {
				...profile,
				user: {
					email: user?.email,
					user_metadata: user?.user_metadata || {}
				}
			};
		})
	);

	return { data: enrichedAgents, error: null };
}

/**
 * Get current logged-in user's contact info
 */
export async function getCurrentUserContact() {
	const { data: { user } } = await supabase.auth.getUser();
	
	if (!user) {
		return { data: null, error: 'Not authenticated' };
	}

	// Try to get from agent_profiles first
	const { data: profile } = await supabase
		.from('agent_profiles')
		.select('phone, city, address')
		.eq('id', user.id)
		.single();

	return {
		data: {
			email: user.email,
			phone: profile?.phone || null,
			city: profile?.city || null,
			address: profile?.address || null
		},
		error: null
	};
}

/**
 * Update agent profile
 */
export async function updateAgentProfile(agentId, profileData) {
	const { data, error } = await supabase
		.from('agent_profiles')
		.upsert({
			id: agentId,
			...profileData,
			updated_at: new Date().toISOString()
		})
		.select()
		.single();

	return { data, error };
}

/**
 * Get agent statistics (property count, etc.)
 */
export async function getAgentStats(agentId) {
	// Get approved property count (where agent is the creator)
	const { count: propertyCount } = await supabase
		.from('properties')
		.select('*', { count: 'exact', head: true })
		.eq('created_by', agentId);

	// Get pending requests count
	const { count: pendingCount } = await supabase
		.from('property_requests')
		.select('*', { count: 'exact', head: true })
		.eq('agent_id', agentId)
		.eq('status', 'pending');

	// Get approved requests count (these are in property_requests but approved)
	const { count: approvedCount } = await supabase
		.from('property_requests')
		.select('*', { count: 'exact', head: true })
		.eq('agent_id', agentId)
		.eq('status', 'approved');

	return {
		data: {
			propertyCount: propertyCount || 0,
			pendingCount: pendingCount || 0,
			approvedCount: approvedCount || 0
		}
	};
}
