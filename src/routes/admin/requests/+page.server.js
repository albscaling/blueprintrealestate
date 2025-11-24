import { requireRole } from '$lib/services/auth';
import { supabaseAdmin } from '$lib/supabaseAdmin';
import { fail } from '@sveltejs/kit';

// Remove load function - data will be fetched client-side

export const actions = {
	approve: async ({ request }) => {
		const form = await request.formData();
		const accessToken = form.get('access_token')?.toString();
		const requestId = form.get('requestId')?.toString();

		const { error: authError } = await requireRole(accessToken, 'admin');
		if (authError) {
			return fail(401, { message: authError });
		}

		// Get request and approve (using supabaseAdmin since role is verified)
		const { data: req } = await supabaseAdmin
			.from('property_requests')
			.select('*')
			.eq('id', requestId)
			.single();

		if (!req) {
			return fail(404, { message: 'Request not found' });
		}

		// Update status
		await supabaseAdmin
			.from('property_requests')
			.update({ status: 'approved', reviewed_at: new Date().toISOString() })
			.eq('id', requestId);

		// Insert into properties with all fields from the request
		const propertyData = {
			title: req.title,
			description: req.description,
			price: req.price,
			location: req.location,
			media_urls: req.media_urls || [],
			created_by: req.agent_id,
			property_type_id: req.property_type_id,
			listing_type: req.listing_type || 'sale',
			parking: req.parking || false,
			garden: req.garden || false,
			pool: req.pool || false,
			balcony: req.balcony || false,
			elevator: req.elevator || false,
			furnished: req.furnished || false
		};

		// Add optional fields if they exist
		if (req.rooms) propertyData.rooms = req.rooms;
		if (req.bedrooms) propertyData.bedrooms = req.bedrooms;
		if (req.bathrooms) propertyData.bathrooms = req.bathrooms;
		if (req.m2_living) propertyData.m2_living = req.m2_living;
		if (req.m2_neto) propertyData.m2_neto = req.m2_neto;
		if (req.m2_bruto) propertyData.m2_bruto = req.m2_bruto;
		if (req.year_built) propertyData.year_built = req.year_built;
		if (req.month_built) propertyData.month_built = req.month_built;
		if (req.floors) propertyData.floors = req.floors;
		if (req.latitude) propertyData.latitude = req.latitude;
		if (req.longitude) propertyData.longitude = req.longitude;
		if (req.agent_phone) propertyData.agent_phone = req.agent_phone;
		if (req.agent_email) propertyData.agent_email = req.agent_email;

		const { error: insertError } = await supabaseAdmin.from('properties').insert(propertyData);
		
		if (insertError) {
			console.error('Property insert error:', insertError);
			return fail(500, { message: `Failed to create property: ${insertError.message}` });
		}

		return { success: true };
	},

	decline: async ({ request }) => {
		const form = await request.formData();
		const accessToken = form.get('access_token')?.toString();
		const requestId = form.get('requestId')?.toString();
		const admin_comment = form.get('admin_comment')?.toString().trim();

		const { error: authError } = await requireRole(accessToken, 'admin');
		if (authError) {
			return fail(401, { message: authError });
		}

		// Decline request (using supabaseAdmin since role is verified)
		const { error: updateError } = await supabaseAdmin
			.from('property_requests')
			.update({
				status: 'declined',
				admin_comment,
				reviewed_at: new Date().toISOString()
			})
			.eq('id', requestId);
		
		if (updateError) {
			console.error('Decline error:', updateError);
			return fail(500, { message: `Failed to decline request: ${updateError.message}` });
		}

		return { success: true };
	}
};
