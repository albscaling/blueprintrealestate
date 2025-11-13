import { fail } from '@sveltejs/kit';
import { updateAgentProfileServer } from '$lib/server/agentProfile';

export const actions = {
	default: async ({ request }) => {
		const result = await updateAgentProfileServer({ request });
		if (!result.success) {
			const code = result.message?.includes('authorized') ? 401 : 400;
			return fail(code, { message: result.message || 'Failed to update profile' });
		}
		return { success: true };
	}
};
