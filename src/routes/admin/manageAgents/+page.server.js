import { getAllAgentsWithAuth } from '$lib/server/agentsData';

export async function load() {
	const { data: agents, error } = await getAllAgentsWithAuth();
	
	return {
		agents: agents || [],
		error
	};
}
