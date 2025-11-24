import { error, redirect, fail } from '@sveltejs/kit';
import { supabase } from '$lib/supabaseClient';
import { supabaseAdmin } from '$lib/supabaseAdmin';
import { getPropertyById, updateProperty, deleteProperty } from '$lib/server/propertyManagement';
import { requireRole } from '$lib/services/auth';

export async function load({ params }) {
	const { id } = params;

	// Use supabaseAdmin to fetch property (will verify ownership in actions)
	const result = await getPropertyById(id, null, null);
	if (!result.success) {
		throw error(404, result.error || 'Property not found');
	}

	// Fetch property types for dropdown
	const { data: propertyTypes } = await supabaseAdmin.from('property_types').select('*').order('name');

	return {
		property: result.data,
		propertyTypes: propertyTypes || []
	};
}

export const actions = {
	update: async ({ request, params }) => {
		const { id } = params;
		const formData = await request.formData();
		const accessToken = formData.get('access_token')?.toString();

		// Verify user is an agent
		const { user, error: authError } = await requireRole(accessToken, 'agent');
		if (authError) {
			return fail(401, { error: 'Unauthorized' });
		}

		const result = await updateProperty(id, formData, user.id, 'agent');

		if (!result.success) {
			return fail(400, { error: result.error });
		}

		return { success: true, message: 'Property updated successfully' };
	},

	delete: async ({ request, params }) => {
		const { id } = params;
		const formData = await request.formData();
		const accessToken = formData.get('access_token')?.toString();

		// Verify user is an agent
		const { user, error: authError } = await requireRole(accessToken, 'agent');
		if (authError) {
			return fail(401, { error: 'Unauthorized' });
		}

		const result = await deleteProperty(id, user.id, 'agent');

		if (!result.success) {
			return fail(400, { error: result.error });
		}

		// Redirect to agent dashboard
		throw redirect(303, `/agent/${params.name}`);
	}
};
