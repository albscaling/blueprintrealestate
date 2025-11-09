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

	// Insert into properties table
	const { error: insertError } = await supabase.from('properties').insert({
		title: request.title,
		description: request.description,
		price: request.price,
		location: request.location,
		image_url: request.image_url,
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
