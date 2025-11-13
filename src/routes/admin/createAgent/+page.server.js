import { requireRole } from '$lib/services/auth';
import { createAgentWithProfile } from '$lib/server/adminAgents';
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

		const { user, profile, error } = await createAgentWithProfile({
			email,
			password,
			firstName,
			lastName
		});

		if (error) {
			return fail(400, { message: error });
		}

		return { success: true, agentId: user.id, profile };
	}
};
