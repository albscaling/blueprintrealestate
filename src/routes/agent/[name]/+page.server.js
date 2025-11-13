import { error } from '@sveltejs/kit';
import { getAgentBySlug } from '$lib/services/agentData';
import { getPropertiesByAgent } from '$lib/services/propertyData';

export async function load({ params }) {
	const { name: agentSlug } = params;

	if (!agentSlug) {
		throw error(404, 'Agent not found');
	}

	try {
		// 1. Fetch agent profile by slug with auth enrichment
		const { data: agent, error: agentError } = await getAgentBySlug(agentSlug);

		if (agentError || !agent) {
			console.error('Agent not found:', agentError);
			throw error(404, 'Agent not found');
		}

		// 2. Fetch properties for this agent
		const { data: properties, error: propsError } = await getPropertiesByAgent(
			agent.id,
			12
		);

		if (propsError) {
			console.error('Failed to fetch agent properties:', propsError);
		}

		return {
			agent,
			properties: properties || []
		};
	} catch (err) {
		console.error('Agent dashboard load error:', err);
		throw error(500, 'Failed to load agent dashboard');
	}
}
