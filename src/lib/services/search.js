// Property search and filtering helpers
import { supabase } from '$lib/supabaseClient';

/**
 * Search properties with filters
 */
export async function searchProperties({
	query = '',
	propertyTypeId = null,
	listingType = null,
	rooms = null,
	priceMin = null,
	priceMax = null,
	city = null,
	neighborhoods = null,
	sortBy = 'created_at',
	sortOrder = 'desc',
	limit = 50,
	offset = 0
} = {}) {
	// First, get all properties (or apply non-text filters)
	let queryBuilder = supabase
		.from('properties')
		.select('*, property_type:property_type_id(id, name, slug, icon)', { count: 'exact' });

	// Property type filter
	if (propertyTypeId) {
		queryBuilder = queryBuilder.eq('property_type_id', propertyTypeId);
	}

	// Listing type filter (sale/rent)
	if (listingType) {
		queryBuilder = queryBuilder.eq('listing_type', listingType);
	}

	// Rooms filter (minimum rooms)
	if (rooms) {
		queryBuilder = queryBuilder.gte('rooms', parseInt(rooms));
	}

	// Price range filter
	if (priceMin) {
		queryBuilder = queryBuilder.gte('price', parseFloat(priceMin));
	}
	if (priceMax) {
		queryBuilder = queryBuilder.lte('price', parseFloat(priceMax));
	}

	// Sorting
	queryBuilder = queryBuilder.order(sortBy, { ascending: sortOrder === 'asc' });

	// Get all matching properties
	const { data: allProperties, error, count: totalCount } = await queryBuilder;

	if (error || !allProperties) {
		return { data: [], error, count: 0 };
	}

	// Now filter by text search on the client side
	let filteredProperties = allProperties;

	// Helper function to normalize text (remove accents and convert to lowercase)
	const normalize = (text) => {
		return text
			.normalize('NFD')
			.replace(/[\u0300-\u036f]/g, '')
			.toLowerCase();
	};

	// Define city-neighborhood mappings
	const cityNeighborhoods = {
		'shkoder': ['gjuhadol', 'parruce', 'rus', 'dobrac', 'kiras'],
		'shkodër': ['gjuhadol', 'parrucë', 'rus', 'dobraç', 'kiras'],
		'velipoje': ['velipoje beach'],
		'velipojë': ['velipojë beach'],
		'tirana': ['blloku', 'tirana e re', 'don bosko', 'ali demi', 'kombinat', 'laprake', 'selite'],
		'tiranë': ['blloku', 'tirana e re', 'don bosko', 'ali demi', 'kombinat', 'laprakë', 'selitë'],
		'shengjin': ['rana e hedhun', 'shengjin beach'],
		'shëngjin': ['rana e hedhun', 'shëngjin beach']
	};

	// Collect all text search terms
	const textSearchTerms = [];
	
	if (query && query.trim()) {
		textSearchTerms.push(normalize(query.trim()));
	}
	
	// If city is selected, add both the city and all its neighborhoods for search
	if (city) {
		const cityList = Array.isArray(city) 
			? city 
			: city.split(',').map(c => c.trim()).filter(Boolean);
		
		cityList.forEach(c => {
			const normalizedCity = normalize(c);
			textSearchTerms.push(normalizedCity);
			
			// Add all neighborhoods for this city
			const neighborhoods = cityNeighborhoods[normalizedCity] || [];
			textSearchTerms.push(...neighborhoods);
		});
	}
	// If only neighborhoods are selected (without city), search by neighborhoods
	else if (neighborhoods) {
		const neighborhoodList = Array.isArray(neighborhoods) 
			? neighborhoods 
			: neighborhoods.split(',').map(n => n.trim()).filter(Boolean);
		textSearchTerms.push(...neighborhoodList.map(n => normalize(n)));
	}

	// Apply text search filter on client side
	if (textSearchTerms.length > 0) {
		filteredProperties = allProperties.filter(property => {
			// Normalize all property fields
			const location = normalize(property.location || '');
			const title = normalize(property.title || '');
			const description = normalize(property.description || '');
			const address = normalize(property.address || '');
			const details = normalize(property.details || '');
			
			// Combine all searchable fields into one string
			const searchableText = `${location} ${title} ${description} ${address} ${details}`;
			
			// Check if any search term is found in the combined text
			return textSearchTerms.some(term => searchableText.includes(term));
		});
	}

	// Apply pagination to filtered results
	const paginatedProperties = filteredProperties.slice(offset, offset + limit);

	return { 
		data: paginatedProperties, 
		error: null, 
		count: filteredProperties.length 
	};
}

/**
 * Get properties by category/type
 */
export async function getPropertiesByType(propertyTypeSlug, limit = 12) {
	// First resolve the type id by slug to avoid nested filter issues
	const { data: types } = await supabase
		.from('property_types')
		.select('id, slug')
		.eq('slug', propertyTypeSlug)
		.limit(1);

	const typeId = types?.[0]?.id;
	if (!typeId) return { data: [], error: null };

	const { data, error } = await supabase
		.from('properties')
		.select('*, property_type:property_type_id(id, name, slug, icon)')
		.eq('property_type_id', typeId)
		.limit(limit)
		.order('created_at', { ascending: false });

	return { data: data || [], error };
}

/**
 * Get featured/selected properties
 */
export async function getFeaturedProperties(limit = 8) {
	// For now, get recent high-value properties
	const { data, error } = await supabase
		.from('properties')
		.select('*, property_type:property_type_id(id, name, slug, icon)')
		.order('price', { ascending: false })
		.limit(limit);

	return { data: data || [], error };
}

/**
 * Get recently listed properties
 */
export async function getRecentProperties(limit = 12) {
	const { data, error } = await supabase
		.from('properties')
		.select('*, property_type:property_type_id(id, name, slug, icon)')
		.order('created_at', { ascending: false })
		.limit(limit);

	return { data: data || [], error };
}

/**
 * Get property by ID
 */
export async function getPropertyById(id) {
	const { data, error } = await supabase
		.from('properties')
		.select('*, property_type:property_type_id(id, name, slug, icon)')
		.eq('id', id)
		.single();

	return { data, error };
}

/**
 * Get properties by agent
 */
export async function getPropertiesByAgent(agentId, limit = 50) {
	const { data, error } = await supabase
		.from('properties')
		.select('*, property_type:property_type_id(id, name, slug, icon)')
		.eq('created_by', agentId)
		.order('created_at', { ascending: false })
		.limit(limit);

	return { data: data || [], error };
}

/**
 * Get all property types
 */
export async function getPropertyTypes() {
	const { data, error } = await supabase
		.from('property_types')
		.select('*')
		.order('name', { ascending: true });

	return { data: data || [], error };
}

/**
 * Sort options for listings
 */
export const SORT_OPTIONS = [
	{ value: 'created_at_desc', label: 'Latest', labelSq: 'Më të rejat', field: 'created_at', order: 'desc' },
	{ value: 'price_asc', label: 'Price: Low to High', labelSq: 'Çmimi: E ulët në të lartë', field: 'price', order: 'asc' },
	{ value: 'price_desc', label: 'Price: High to Low', labelSq: 'Çmimi: E lartë në të ulët', field: 'price', order: 'desc' },
	{ value: 'm2_living_asc', label: 'Living Space: Small to Large', labelSq: 'Hapësira: E vogël në të madhe', field: 'm2_living', order: 'asc' },
	{ value: 'm2_living_desc', label: 'Living Space: Large to Small', labelSq: 'Hapësira: E madhe në të vogël', field: 'm2_living', order: 'desc' }
];
