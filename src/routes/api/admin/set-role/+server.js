import { supabaseAdmin } from '$lib/supabaseAdmin';
import { json } from '@sveltejs/kit';

/**
 * Server endpoint to assign admin role to a user.
 * POST /api/admin/set-role
 * Body: { userId: string, role: string }
 *
 * SECURITY: In production, protect this endpoint with authentication
 * and ensure only authorized users can call it.
 */
export async function POST({ request }) {
	try {
		const { userId, role } = await request.json();

		if (!userId || !role) {
			return json({ error: 'userId and role are required' }, { status: 400 });
		}

		// Update user metadata with admin role
		const { data, error } = await supabaseAdmin.auth.admin.updateUserById(userId, {
			app_metadata: { role }
		});

		if (error) {
			console.error('Error updating user role:', error);
			return json({ error: error.message }, { status: 500 });
		}

		return json({
			success: true,
			message: `User ${userId} role set to ${role}`,
			user: data.user
		});
	} catch (err) {
		console.error('Unexpected error:', err);
		return json({ error: 'Internal server error' }, { status: 500 });
	}
}
