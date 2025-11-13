/**
 * Property Data Service
 * Handles fetching and querying approved properties from the database
 * Separated business logic for easy maintenance
 */

import { supabase } from '$lib/supabaseClient';
import { supabaseAdmin } from '$lib/supabaseAdmin';

/**
 * Get all approved properties with property type
 * @param {Object} options - Query options
 * @param {number} options.limit - Max number of results
 * @param {boolean} options.orderDesc - Order by created_at descending
 * @returns {Promise<{data: Array, error: any}>}
 */
export async function getApprovedProperties({ limit = null, orderDesc = true } = {}) {
	try {
		let query = supabase
			.from('properties')
			.select(`
				*,
				property_type:property_type_id (id, name, slug, icon)
			`)
			.order('created_at', { ascending: !orderDesc });

		if (limit) {
			query = query.limit(limit);
		}

		const { data, error } = await query;

		if (error) {
			console.error('Error fetching approved properties:', error);
			return { data: [], error };
		}

		return { data: data || [], error: null };
	} catch (err) {
		console.error('Exception in getApprovedProperties:', err);
		return { data: [], error: err };
	}
}

/**
 * Get properties by agent ID
 * @param {string} agentId - Agent's user ID
 * @param {number} limit - Max number of results
 * @returns {Promise<{data: Array, error: any}>}
 */
export async function getPropertiesByAgent(agentId, limit = null) {
	try {
		let query = supabase
			.from('properties')
			.select(`
				*,
				property_type:property_type_id (id, name, slug, icon)
			`)
			.eq('created_by', agentId)
			.order('created_at', { ascending: false });

		if (limit) {
			query = query.limit(limit);
		}

		const { data, error } = await query;

		if (error) {
			console.error('Error fetching agent properties:', error);
			return { data: [], error };
		}

		return { data: data || [], error: null };
	} catch (err) {
		console.error('Exception in getPropertiesByAgent:', err);
		return { data: [], error: err };
	}
}

/**
 * Get property by ID with all details
 * @param {string} propertyId - Property ID
 * @returns {Promise<{data: object|null, error: any}>}
 */
export async function getPropertyById(propertyId) {
	try {
		const { data, error } = await supabase
			.from('properties')
			.select(`
				*,
				property_type:property_type_id (id, name, slug, icon)
			`)
			.eq('id', propertyId)
			.single();

		if (error) {
			console.error('Error fetching property by ID:', error);
			return { data: null, error };
		}

		return { data, error: null };
	} catch (err) {
		console.error('Exception in getPropertyById:', err);
		return { data: null, error: err };
	}
}

/**
 * Get similar properties by type and price range
 * @param {string} propertyTypeId - Property type ID
 * @param {number} price - Base price
 * @param {string} excludeId - Property ID to exclude
 * @param {number} limit - Max results
 * @returns {Promise<{data: Array, error: any}>}
 */
export async function getSimilarProperties(propertyTypeId, price, excludeId, limit = 6) {
	try {
		// Return empty if no valid property type
		if (!propertyTypeId || propertyTypeId === 'null') {
			return { data: [], error: null };
		}

		const minPrice = price * 0.8;
		const maxPrice = price * 1.2;

		const { data, error } = await supabase
			.from('properties')
			.select(`
				*,
				property_type:property_type_id (id, name, slug, icon)
			`)
			.eq('property_type_id', propertyTypeId)
			.neq('id', excludeId)
			.gte('price', minPrice)
			.lte('price', maxPrice)
			.order('created_at', { ascending: false })
			.limit(limit);

		if (error) {
			console.error('Error fetching similar properties:', error);
			return { data: [], error };
		}

		return { data: data || [], error: null };
	} catch (err) {
		console.error('Exception in getSimilarProperties:', err);
		return { data: [], error: err };
	}
}

/**
 * Get property count by agent
 * @param {string} agentId - Agent's user ID
 * @returns {Promise<{count: number, error: any}>}
 */
export async function getPropertyCountByAgent(agentId) {
	try {
		const { count, error } = await supabase
			.from('properties')
			.select('*', { count: 'exact', head: true })
			.eq('created_by', agentId);

		if (error) {
			console.error('Error counting agent properties:', error);
			return { count: 0, error };
		}

		return { count: count || 0, error: null };
	} catch (err) {
		console.error('Exception in getPropertyCountByAgent:', err);
		return { count: 0, error: err };
	}
}

/**
 * Get total property count
 * @returns {Promise<{count: number, error: any}>}
 */
export async function getTotalPropertyCount() {
	try {
		const { count, error } = await supabase
			.from('properties')
			.select('*', { count: 'exact', head: true });

		if (error) {
			console.error('Error counting total properties:', error);
			return { count: 0, error };
		}

		return { count: count || 0, error: null };
	} catch (err) {
		console.error('Exception in getTotalPropertyCount:', err);
		return { count: 0, error: err };
	}
}

/**
 * Search properties with filters
 * @param {Object} filters - Search filters
 * @returns {Promise<{data: Array, error: any}>}
 */
export async function searchProperties(filters = {}) {
	try {
		let query = supabase
			.from('properties')
			.select(`
				*,
				property_type:property_type_id (id, name, slug, icon)
			`);

		if (filters.propertyType) {
			query = query.eq('property_type_id', filters.propertyType);
		}

		if (filters.minPrice) {
			query = query.gte('price', filters.minPrice);
		}

		if (filters.maxPrice) {
			query = query.lte('price', filters.maxPrice);
		}

		if (filters.location) {
			query = query.ilike('location', `%${filters.location}%`);
		}

		if (filters.minRooms) {
			query = query.gte('rooms', filters.minRooms);
		}

		query = query.order('created_at', { ascending: false });

		const { data, error } = await query;

		if (error) {
			console.error('Error searching properties:', error);
			return { data: [], error };
		}

		return { data: data || [], error: null };
	} catch (err) {
		console.error('Exception in searchProperties:', err);
		return { data: [], error: err };
	}
}
