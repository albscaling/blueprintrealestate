import { error } from '@sveltejs/kit';
import { getAgentById } from '$lib/services/agentData';
import { getPropertiesByAgent } from '$lib/services/propertyData';

export async function load({ params }) {
	const agentId = params.id;

	// Get agent profile with auth enrichment
	const { data: agent, error: agentError } = await getAgentById(agentId);

	if (agentError || !agent) {
		throw error(404, 'Agent not found');
	}

	// Get properties for this agent
	const { data: properties, error: propsError } = await getPropertiesByAgent(agentId);

	if (propsError) {
		console.error('Failed to load agent properties:', propsError);
	}

	return {
		agent,
		properties: properties || [],
		stats: {
			propertyCount: properties?.length || 0
		}
	};
}
