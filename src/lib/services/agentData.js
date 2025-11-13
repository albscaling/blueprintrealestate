/**
 * Agent Data Service
 * Handles agent profile queries with auth enrichment
 * Separated business logic for easy maintenance
 */

import { supabase } from '$lib/supabaseClient';
import { supabaseAdmin } from '$lib/supabaseAdmin';

/**
 * Get agent profile by ID with auth enrichment
 * @param {string} agentId - Agent's user ID
 * @returns {Promise<{data: object|null, error: any}>}
 */
export async function getAgentById(agentId) {
	try {
		// Fetch agent profile (id is the agent's user ID)
		const { data: profile, error: profileError } = await supabase
			.from('agent_profiles')
			.select('*')
			.eq('id', agentId)
			.maybeSingle(); // Use maybeSingle() instead of single() to handle 0 rows gracefully

		// If no profile exists, try to create one from auth data
		if (!profile || profileError?.code === 'PGRST116') {
			try {
				const { data: authData, error: authError } = await supabaseAdmin.auth.admin.getUserById(
					agentId
				);

				if (authData?.user) {
					// Return a basic profile structure from auth data
					return {
						data: {
							id: authData.user.id,
							email: authData.user.email,
							full_name: 
								authData.user.user_metadata?.full_name ||
								`${authData.user.user_metadata?.first_name || ''} ${authData.user.user_metadata?.last_name || ''}`.trim() ||
								authData.user.email?.split('@')[0] ||
								'Agent',
							bio: null,
							phone: null,
							profile_image_url: null,
							city: null,
							address: null,
							latitude: null,
							longitude: null,
							created_at: authData.user.created_at
						},
						error: null
					};
				}
			} catch (authErr) {
				console.error('Failed to fetch auth data for missing profile:', authErr);
			}
			
			return { data: null, error: profileError || 'Agent not found' };
		}

		if (profileError) {
			console.error('Error fetching agent profile:', profileError);
			return { data: null, error: profileError };
		}

		// Enrich with auth data
		try {
			const { data: authData, error: authError } = await supabaseAdmin.auth.admin.getUserById(
				agentId
			);

			if (authData?.user) {
				profile.email = profile.email || authData.user.email;
				profile.full_name =
					profile.full_name ||
					authData.user.user_metadata?.full_name ||
					`${authData.user.user_metadata?.first_name || ''} ${authData.user.user_metadata?.last_name || ''}`.trim() ||
					authData.user.user_metadata?.name ||
					'Agent';
			}
		} catch (authErr) {
			console.error('Failed to enrich agent with auth data:', authErr);
			// Continue without auth enrichment
		}

		return { data: profile, error: null };
	} catch (err) {
		console.error('Exception in getAgentById:', err);
		return { data: null, error: err };
	}
}

/**
 * Get agent profile by slug with auth enrichment
 * @param {string} slug - Agent's slug (from user_metadata)
 * @returns {Promise<{data: object|null, error: any}>}
 */
export async function getAgentBySlug(slug) {
	try {
		// Fetch all agent profiles
		const { data: profiles, error: profileError } = await supabase
			.from('agent_profiles')
			.select('*');

		if (profileError) {
			console.error('Error fetching agent profiles:', profileError);
			return { data: null, error: profileError };
		}

		// Find the agent with matching slug in auth metadata
		let matchedProfile = null;
		for (const profile of profiles || []) {
			try {
				const { data: authData } = await supabaseAdmin.auth.admin.getUserById(profile.id);
				if (authData?.user?.user_metadata?.slug === slug) {
					matchedProfile = profile;
					// Enrich with auth data
					matchedProfile.email = authData.user.email;
					matchedProfile.full_name =
						authData.user.user_metadata?.full_name ||
						authData.user.user_metadata?.name ||
						'Agent';
					matchedProfile.slug = slug;
					break;
				}
			} catch (authErr) {
				console.error(`Failed to check agent ${profile.id}:`, authErr);
				continue;
			}
		}

		if (!matchedProfile) {
			return { data: null, error: 'Agent not found' };
		}

		return { data: matchedProfile, error: null };
	} catch (err) {
		console.error('Exception in getAgentBySlug:', err);
		return { data: null, error: err };
	}
}

/**
 * Get all agents with auth enrichment
 * @returns {Promise<{data: Array, error: any}>}
 */
export async function getAllAgents() {
	try {
		const { data: profiles, error: profileError } = await supabase
			.from('agent_profiles')
			.select('*')
			.order('created_at', { ascending: false });

		if (profileError) {
			console.error('Error fetching agent profiles:', profileError);
			return { data: [], error: profileError };
		}

		// Enrich each agent with auth data
		const enrichedProfiles = [];
		for (const profile of profiles || []) {
			try {
				const { data: authData } = await supabaseAdmin.auth.admin.getUserById(profile.id);
				if (authData?.user) {
					profile.email = authData.user.email;
					profile.full_name =
						authData.user.user_metadata?.full_name ||
						authData.user.user_metadata?.name ||
						'Agent';
				}
			} catch (authErr) {
				console.error(`Failed to enrich agent ${profile.id}:`, authErr);
			}
			enrichedProfiles.push(profile);
		}

		return { data: enrichedProfiles, error: null };
	} catch (err) {
		console.error('Exception in getAllAgents:', err);
		return { data: [], error: err };
	}
}

/**
 * Get agent stats (property count, pending requests)
 * @param {string} agentId - Agent's user ID
 * @returns {Promise<{data: object, error: any}>}
 */
export async function getAgentStats(agentId) {
	try {
		// Count properties
		const { count: propertyCount } = await supabase
			.from('properties')
			.select('*', { count: 'exact', head: true })
			.eq('created_by', agentId);

		// Count pending requests (property_requests table uses agent_id)
		const { count: pendingCount } = await supabase
			.from('property_requests')
			.select('*', { count: 'exact', head: true })
			.eq('agent_id', agentId)
			.eq('status', 'pending');

		return {
			data: {
				propertyCount: propertyCount || 0,
				pendingCount: pendingCount || 0
			},
			error: null
		};
	} catch (err) {
		console.error('Exception in getAgentStats:', err);
		return {
			data: { propertyCount: 0, pendingCount: 0 },
			error: err
		};
	}
}
