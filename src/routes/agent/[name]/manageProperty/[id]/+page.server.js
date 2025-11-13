import { error, redirect } from '@sveltejs/kit';
import { supabase } from '$lib/supabaseClient';
import { getPropertyById, updateProperty, deleteProperty } from '$lib/server/propertyManagement';

export async function load({ params, locals }) {
	const { id } = params;

	// In a real implementation, get userId from session/locals
	// For now, we'll fetch it during auth check
	const userId = locals?.user?.id || null;

	// Get property data with RLS check
	const result = await getPropertyById(id, userId, 'agent');
	if (!result.success) {
		throw error(404, result.error || 'Property not found');
	}

	// Fetch property types for dropdown
	const { data: propertyTypes } = await supabase.from('property_types').select('*').order('name');

	return {
		property: result.data,
		propertyTypes: propertyTypes || []
	};
}

export const actions = {
	update: async ({ request, params, locals }) => {
		const { id } = params;
		const formData = await request.formData();

		// Get user ID from session/locals (agent role)
		const userId = locals?.user?.id || null;
		const userRole = 'agent';

		if (!userId) {
			return { success: false, error: 'Unauthorized' };
		}

		const result = await updateProperty(id, formData, userId, userRole);

		if (!result.success) {
			return { success: false, error: result.error };
		}

		return { success: true, message: 'Property updated successfully' };
	},

	delete: async ({ params, locals }) => {
		const { id } = params;

		// Get user ID from session/locals (agent role)
		const userId = locals?.user?.id || null;
		const userRole = 'agent';

		if (!userId) {
			return { success: false, error: 'Unauthorized' };
		}

		const result = await deleteProperty(id, userId, userRole);

		if (!result.success) {
			return { success: false, error: result.error };
		}

		// Redirect to agent dashboard
		const agentSlug = locals?.user?.slug || 'dashboard';
		throw redirect(303, `/agent/${agentSlug}`);
	}
};
