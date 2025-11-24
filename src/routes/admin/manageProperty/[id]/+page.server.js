import { error, redirect, fail } from '@sveltejs/kit';
import { supabase } from '$lib/supabaseClient';
import { getPropertyById, updateProperty, deleteProperty } from '$lib/server/propertyManagement';

export async function load({ params, locals }) {
	const { id } = params;

	// Get property data
	const result = await getPropertyById(id);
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

		// Admin role check (would typically come from session/locals)
		const userRole = 'admin';
		const userId = locals?.user?.id || null;

		const result = await updateProperty(id, formData, userId, userRole);

		if (!result.success) {
			return fail(400, { success: false, error: result.error || 'Update failed' });
		}

		return { success: true, message: 'Property updated successfully' };
	},

	delete: async ({ params, locals }) => {
		const { id } = params;

		// Admin role check
		const userRole = 'admin';
		const userId = locals?.user?.id || null;

		const result = await deleteProperty(id, userId, userRole);

		if (!result.success) {
			return { success: false, error: result.error };
		}

		throw redirect(303, '/admin');
	}
};
