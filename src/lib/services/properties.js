import { supabase } from '$lib/supabaseClient';

export const REQUEST_STATUS = {
	PENDING: 'pending',
	APPROVED: 'approved',
	DECLINED: 'declined'
};

export async function createPropertyRequest(propertyData, agentId) {
	const { data, error } = await supabase
		.from('property_requests')
		.insert({
			...propertyData,
			agent_id: agentId,
			status: REQUEST_STATUS.PENDING,
			created_at: new Date().toISOString()
		})
		.select()
		.single();

	return { data, error };
}

export async function updateRequestStatus(requestId, status, adminComment = null) {
	const updateData = {
		status,
		reviewed_at: new Date().toISOString()
	};

	if (adminComment) {
		updateData.admin_comment = adminComment;
	}

	const { data, error } = await supabase
		.from('property_requests')
		.update(updateData)
		.eq('id', requestId)
		.select()
		.single();

	return { data, error };
}

export async function getRequestsByAgent(agentId) {
	const { data, error } = await supabase
		.from('property_requests')
		.select('*')
		.eq('agent_id', agentId)
		.order('created_at', { ascending: false });

	return { data: data || [], error };
}

export async function getAllRequests() {
	const { data, error } = await supabase
		.from('property_requests')
		.select('*, agent:agent_id(email, user_metadata)')
		.order('created_at', { ascending: false });

	return { data: data || [], error };
}

export async function approveRequest(requestId) {
	// Get the request
	const { data: request, error: fetchError } = await supabase
		.from('property_requests')
		.select('*')
		.eq('id', requestId)
		.single();

	if (fetchError || !request) {
		return { error: fetchError || 'Request not found' };
	}

	// Update status to approved
	const { error: updateError } = await updateRequestStatus(requestId, REQUEST_STATUS.APPROVED);
	if (updateError) {
		return { error: updateError };
	}

	// Insert into properties table with all new fields
	const { error: insertError } = await supabase.from('properties').insert({
		title: request.title,
		description: request.description,
		price: request.price,
		location: request.location,
		image_url: request.image_url,
		media_urls: request.media_urls || request.image_urls,
		property_type_id: request.property_type_id,
		rooms: request.rooms,
		m2_living: request.m2_living,
		m2_neto: request.m2_neto,
		year_built: request.year_built,
		month_built: request.month_built,
		latitude: request.latitude,
		longitude: request.longitude,
		agent_phone: request.agent_phone,
		agent_email: request.agent_email,
		created_by: request.agent_id
	});

	if (insertError) {
		return { error: insertError };
	}

	return { success: true };
}

export function groupRequestsByAgent(requests) {
	return requests.reduce((groups, request) => {
		const agentId = request.agent_id;
		if (!groups[agentId]) {
			groups[agentId] = {
				agent: request.agent,
				requests: []
			};
		}
		groups[agentId].requests.push(request);
		return groups;
	}, {});
}

/**
 * Update a property request
 */
export async function updatePropertyRequest(requestId, propertyData) {
	const { data, error } = await supabase
		.from('property_requests')
		.update({
			...propertyData,
			updated_at: new Date().toISOString()
		})
		.eq('id', requestId)
		.select()
		.single();

	return { data, error };
}

/**
 * Decline property request (admin)
 */
export async function declinePropertyRequest(requestId, reason = null) {
	const { data, error } = await supabase
		.from('property_requests')
		.update({
			status: 'declined',
			decline_reason: reason,
			updated_at: new Date().toISOString()
		})
		.eq('id', requestId)
		.select()
		.single();

	return { data, error };
}

/**
 * Delete property
 */
export async function deleteProperty(propertyId) {
	const { error } = await supabase.from('properties').delete().eq('id', propertyId);

	return { error };
}

/**
 * Validate property data
 */
export function validatePropertyData(data) {
	const errors = {};

	if (!data.title || data.title.trim().length < 5) {
		errors.title = 'Title must be at least 5 characters';
	}

	if (!data.location || data.location.trim().length < 3) {
		errors.location = 'Location is required';
	}

	if (!data.price || isNaN(data.price) || parseFloat(data.price) <= 0) {
		errors.price = 'Valid price is required';
	}

	if (!data.property_type_id) {
		errors.property_type_id = 'Property type is required';
	}

	if (data.rooms && (isNaN(data.rooms) || parseInt(data.rooms) < 0)) {
		errors.rooms = 'Rooms must be a positive number';
	}

	if (data.m2_living && (isNaN(data.m2_living) || parseFloat(data.m2_living) <= 0)) {
		errors.m2_living = 'Living area must be positive';
	}

	if (data.m2_neto && (isNaN(data.m2_neto) || parseFloat(data.m2_neto) <= 0)) {
		errors.m2_neto = 'Net area must be positive';
	}

	if (data.year_built) {
		const year = parseInt(data.year_built);
		const currentYear = new Date().getFullYear();
		if (isNaN(year) || year < 1800 || year > currentYear + 5) {
			errors.year_built = `Year must be between 1800 and ${currentYear + 5}`;
		}
	}

	if (data.month_built && (isNaN(data.month_built) || parseInt(data.month_built) < 1 || parseInt(data.month_built) > 12)) {
		errors.month_built = 'Month must be between 1 and 12';
	}

	if (data.latitude && (isNaN(data.latitude) || parseFloat(data.latitude) < -90 || parseFloat(data.latitude) > 90)) {
		errors.latitude = 'Invalid latitude';
	}

	if (data.longitude && (isNaN(data.longitude) || parseFloat(data.longitude) < -180 || parseFloat(data.longitude) > 180)) {
		errors.longitude = 'Invalid longitude';
	}

	return {
		isValid: Object.keys(errors).length === 0,
		errors
	};
}
