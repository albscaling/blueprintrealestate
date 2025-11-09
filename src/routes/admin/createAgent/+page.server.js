import { supabaseAdmin } from '$lib/supabaseAdmin';
import { requireRole, generateAgentSlug } from '$lib/services/auth';
import { fail } from '@sveltejs/kit';

export const actions = {
	default: async ({ request }) => {
		const form = await request.formData();
		const accessToken = form.get('access_token')?.toString();

		const { error: authError } = await requireRole(accessToken, 'admin');
		if (authError) {
			return fail(401, { message: authError });
		}

		const email = form.get('email')?.toString().trim();
		const password = form.get('password')?.toString();
		const firstName = form.get('firstName')?.toString().trim();
		const lastName = form.get('lastName')?.toString().trim();

		if (!email || !password || !firstName || !lastName) {
			return fail(400, { message: 'All fields are required' });
		}

		// Create user with agent role
		const { data, error } = await supabaseAdmin.auth.admin.createUser({
			email,
			password,
			email_confirm: true,
			app_metadata: { role: 'agent' },
			user_metadata: {
				first_name: firstName,
				last_name: lastName,
				slug: generateAgentSlug(firstName, lastName)
			}
		});

		if (error) {
			return fail(500, { message: error.message });
		}

		return { success: true, agentId: data.user.id };
	}
};
