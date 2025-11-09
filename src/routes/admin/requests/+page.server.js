import { createClient } from '@supabase/supabase-js';
import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY } from '$env/static/public';
import { requireRole } from '$lib/services/auth';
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

		// Create authenticated Supabase client with user's access token
		const supabaseWithAuth = createClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY, {
			global: {
				headers: {
					Authorization: `Bearer ${accessToken}`
				}
			}
		});

		// Get request and approve
		const { data: req } = await supabaseWithAuth
			.from('property_requests')
			.select('*')
			.eq('id', requestId)
			.single();

		if (!req) {
			return fail(404, { message: 'Request not found' });
		}

		// Update status
		await supabaseWithAuth
			.from('property_requests')
			.update({ status: 'approved', reviewed_at: new Date().toISOString() })
			.eq('id', requestId);

		// Insert into properties with image_urls array
		await supabaseWithAuth.from('properties').insert({
			title: req.title,
			description: req.description,
			price: req.price,
			location: req.location,
			image_urls: req.image_urls || [],
			created_by: req.agent_id
		});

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

		// Create authenticated Supabase client with user's access token
		const supabaseWithAuth = createClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY, {
			global: {
				headers: {
					Authorization: `Bearer ${accessToken}`
				}
			}
		});

		await supabaseWithAuth
			.from('property_requests')
			.update({
				status: 'declined',
				admin_comment,
				reviewed_at: new Date().toISOString()
			})
			.eq('id', requestId);

		return { success: true };
	}
};
