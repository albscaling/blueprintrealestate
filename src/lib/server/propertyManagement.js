/**
 * Property Management Server Helper
 * Centralized business logic for property operations with validation and RLS checks
 */

import { supabase } from '$lib/supabaseClient';
import { supabaseAdmin } from '$lib/supabaseAdmin';

/**
 * Validate property data
 */
function validatePropertyData(formData) {
	const errors = [];
	
	const title = formData.get('title')?.toString().trim();
	const description = formData.get('description')?.toString().trim();
	const price = parseFloat(formData.get('price')?.toString() || '0');
	const location = formData.get('location')?.toString().trim();
	
	if (!title || title.length < 3) {
		errors.push('Title must be at least 3 characters long');
	}
	if (!description || description.length < 10) {
		errors.push('Description must be at least 10 characters long');
	}
	if (!price || price <= 0) {
		errors.push('Price must be greater than 0');
	}
	if (!location || location.length < 2) {
		errors.push('Location is required');
	}
	
	return { valid: errors.length === 0, errors };
}

/**
 * Extract property data from FormData
 */
export function extractPropertyData(formData) {
	return {
		title: formData.get('title')?.toString().trim() || '',
		description: formData.get('description')?.toString().trim() || '',
		price: parseFloat(formData.get('price')?.toString() || '0'),
		location: formData.get('location')?.toString().trim() || '',
		// property_type_id is UUID in DB
		property_type_id: formData.get('property_type_id')?.toString().trim() || null,
		// optional: sale vs rent
		listing_type: (() => {
			const lt = formData.get('listing_type')?.toString().trim().toLowerCase();
			return lt === 'rent' ? 'rent' : lt === 'sale' ? 'sale' : null;
		})(),
		rooms: parseInt(formData.get('rooms')?.toString() || '0') || null,
		bedrooms: parseInt(formData.get('bedrooms')?.toString() || '0') || null,
		bathrooms: parseInt(formData.get('bathrooms')?.toString() || '0') || null,
		m2_living: parseFloat(formData.get('m2_living')?.toString() || '0') || null,
		m2_neto: parseFloat(formData.get('m2_neto')?.toString() || '0') || null,
		m2_bruto: parseFloat(formData.get('m2_bruto')?.toString() || '0') || null,
		year_built: parseInt(formData.get('year_built')?.toString() || '0') || null,
		floors: parseInt(formData.get('floors')?.toString() || '0') || null,
		latitude: parseFloat(formData.get('latitude')?.toString() || '0') || null,
		longitude: parseFloat(formData.get('longitude')?.toString() || '0') || null,
		// Amenities (boolean)
		parking: formData.get('parking') === 'on' || formData.get('parking') === 'true',
		garden: formData.get('garden') === 'on' || formData.get('garden') === 'true',
		pool: formData.get('pool') === 'on' || formData.get('pool') === 'true',
		balcony: formData.get('balcony') === 'on' || formData.get('balcony') === 'true',
		elevator: formData.get('elevator') === 'on' || formData.get('elevator') === 'true',
		furnished: formData.get('furnished') === 'on' || formData.get('furnished') === 'true'
	};
}

/**
 * Update property with validation and RLS checks
 * @param {string} propertyId - Property ID to update
 * @param {FormData} formData - Form data with property fields
 * @param {string} userId - User ID performing the update
 * @param {string} userRole - User role ('admin' or 'agent')
 * @returns {Promise<{success: boolean, error?: string, data?: object}>}
 */
export async function updateProperty(propertyId, formData, userId, userRole) {
	try {
		// 1. Validate input
		const validation = validatePropertyData(formData);
		if (!validation.valid) {
			return { success: false, error: validation.errors.join(', ') };
		}

		// 2. Check property exists and get current data
		const { data: existingProperty, error: fetchError } = await supabase
			.from('properties')
			.select('*')
			.eq('id', propertyId)
			.single();

		if (fetchError || !existingProperty) {
			return { success: false, error: 'Property not found' };
		}

		// 3. RLS check: agent can only edit their own properties
		if (userRole === 'agent' && existingProperty.created_by !== userId) {
			return { success: false, error: 'Unauthorized: You can only edit your own properties' };
		}


		// 4. Build update object carefully to avoid nulling absent optional fields
		//    and avoid updating columns that don't exist in schema
		const propertyData = {};
		const hasCol = (key) => Object.prototype.hasOwnProperty.call(existingProperty, key);

		// Required/basic fields (always update)
		propertyData.title = formData.get('title')?.toString().trim() || '';
		propertyData.description = formData.get('description')?.toString().trim() || '';
		propertyData.price = parseFloat(formData.get('price')?.toString() || '0');
		propertyData.location = formData.get('location')?.toString().trim() || '';
		if (hasCol('property_type_id')) {
			// property_type_id is a UUID, not an integer
			propertyData.property_type_id = formData.get('property_type_id')?.toString().trim() || null;
		}

		// Listing type (sale/rent)
		if (hasCol('listing_type') && formData.has('listing_type')) {
			const lt = formData.get('listing_type')?.toString().trim().toLowerCase();
			if (lt === 'sale' || lt === 'rent') {
				propertyData.listing_type = lt;
			}
		}

		// Optional numeric fields: only update if present in formData to avoid wiping existing values
		if (formData.has('rooms') && hasCol('rooms')) propertyData.rooms = parseInt(formData.get('rooms')?.toString() || '0') || null;
		if (formData.has('bedrooms') && hasCol('bedrooms')) propertyData.bedrooms = parseInt(formData.get('bedrooms')?.toString() || '0') || null;
		if (formData.has('bathrooms') && hasCol('bathrooms')) propertyData.bathrooms = parseInt(formData.get('bathrooms')?.toString() || '0') || null;
		if (formData.has('m2_living') && hasCol('m2_living')) propertyData.m2_living = parseFloat(formData.get('m2_living')?.toString() || '0') || null;
		if (formData.has('m2_neto') && hasCol('m2_neto')) propertyData.m2_neto = parseFloat(formData.get('m2_neto')?.toString() || '0') || null;
		if (formData.has('m2_bruto') && hasCol('m2_bruto')) propertyData.m2_bruto = parseFloat(formData.get('m2_bruto')?.toString() || '0') || null;
		if (formData.has('year_built') && hasCol('year_built')) propertyData.year_built = parseInt(formData.get('year_built')?.toString() || '0') || null;
		if (formData.has('floors') && hasCol('floors')) propertyData.floors = parseInt(formData.get('floors')?.toString() || '0') || null;

		// Geo: only update if provided, otherwise keep existing
		if (formData.has('latitude') && hasCol('latitude')) {
			const lat = parseFloat(formData.get('latitude')?.toString() || '');
			propertyData.latitude = Number.isFinite(lat) ? lat : null;
		}
		if (formData.has('longitude') && hasCol('longitude')) {
			const lng = parseFloat(formData.get('longitude')?.toString() || '');
			propertyData.longitude = Number.isFinite(lng) ? lng : null;
		}

		// Amenities: only include if column exists in schema (existingProperty),
		// include boolean to persist unchecking
		if (hasCol('parking')) propertyData.parking = formData.get('parking') === 'on' || formData.get('parking') === 'true';
		if (hasCol('garden')) propertyData.garden = formData.get('garden') === 'on' || formData.get('garden') === 'true';
		if (hasCol('pool')) propertyData.pool = formData.get('pool') === 'on' || formData.get('pool') === 'true';
		if (hasCol('balcony')) propertyData.balcony = formData.get('balcony') === 'on' || formData.get('balcony') === 'true';
		if (hasCol('elevator')) propertyData.elevator = formData.get('elevator') === 'on' || formData.get('elevator') === 'true';
		if (hasCol('furnished')) propertyData.furnished = formData.get('furnished') === 'on' || formData.get('furnished') === 'true';

		// 5. Handle media_urls: merge existing (not deleted) with newly uploaded
		let mediaUrls = existingProperty.media_urls || [];
		
		// Remove media marked for deletion
		const mediaToDelete = formData.getAll('mediaToDelete');
		if (mediaToDelete.length > 0) {
			mediaUrls = mediaUrls.filter(url => !mediaToDelete.includes(url));
		}
		
		// Add new media uploads (if any)
		const newMediaFiles = formData.getAll('media');
		for (const file of newMediaFiles) {
			if (file && typeof file === 'object' && file.size > 0 && file.name) {
				try {
					const { put } = await import('@vercel/blob');
					const timestamp = Date.now();
					const randomSuffix = Math.random().toString(36).substring(2, 8);
					const isVideo = file.type.startsWith('video/');
					const folder = isVideo ? 'videos' : 'images';
					const fileName = `BlueprintRealEstate/${folder}/${timestamp}_${randomSuffix}_${file.name}`;

					const { url } = await put(fileName, file, {
						access: 'public',
						token: process.env.BLOB_READ_WRITE_TOKEN
					});

					mediaUrls.push(url);
				} catch (uploadErr) {
					console.error('Media upload error during update:', uploadErr);
					// Continue with other uploads instead of failing completely
				}
			}
		}
		
		if (hasCol('media_urls')) {
			propertyData.media_urls = mediaUrls;
		}

	// 6. Update property (use supabaseAdmin for both admin and agent since we've verified ownership)
	const { data, error: updateError } = await supabaseAdmin
		.from('properties')
		.update(propertyData)
		.eq('id', propertyId)
		.select()
		.single();		if (updateError) {
			console.error('Property update error:', updateError);
			return { success: false, error: updateError.message };
		}

		return { success: true, data };
	} catch (err) {
		console.error('updateProperty error:', err);
		return { success: false, error: 'An unexpected error occurred' };
	}
}

/**
 * Delete property with RLS checks
 * @param {string} propertyId - Property ID to delete
 * @param {string} userId - User ID performing the delete
 * @param {string} userRole - User role ('admin' or 'agent')
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export async function deleteProperty(propertyId, userId, userRole) {
	try {
		// 1. Check property exists and get ownership
		const { data: existingProperty, error: fetchError } = await supabase
			.from('properties')
			.select('created_by')
			.eq('id', propertyId)
			.single();

		if (fetchError || !existingProperty) {
			return { success: false, error: 'Property not found' };
		}

		// 2. RLS check: agent can only delete their own properties
		if (userRole === 'agent' && existingProperty.created_by !== userId) {
			return { success: false, error: 'Unauthorized: You can only delete your own properties' };
		}

	// 3. Delete property (use supabaseAdmin for both admin and agent since we've verified ownership)
	const { error: deleteError } = await supabaseAdmin
		.from('properties')
		.delete()
		.eq('id', propertyId);		if (deleteError) {
			console.error('Property delete error:', deleteError);
			return { success: false, error: deleteError.message };
		}

		return { success: true };
	} catch (err) {
		console.error('deleteProperty error:', err);
		return { success: false, error: 'An unexpected error occurred' };
	}
}

/**
 * Get property by ID with ownership check
 * @param {string} propertyId - Property ID
 * @param {string|null} userId - User ID (for RLS check)
 * @param {string|null} userRole - User role
 * @returns {Promise<{success: boolean, error?: string, data?: object}>}
 */
export async function getPropertyById(propertyId, userId = null, userRole = null) {
	try {
		const { data, error } = await supabase
			.from('properties')
			.select(
				`
				*,
				property_type:property_types(id, name, slug)
			`
			)
			.eq('id', propertyId)
			.single();

		if (error || !data) {
			return { success: false, error: 'Property not found' };
		}

		// RLS check for agent role
		if (userRole === 'agent' && userId && data.created_by !== userId) {
			return { success: false, error: 'Unauthorized: You can only view your own properties' };
		}

		return { success: true, data };
	} catch (err) {
		console.error('getPropertyById error:', err);
		return { success: false, error: 'An unexpected error occurred' };
	}
}
