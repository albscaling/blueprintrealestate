import { error } from '@sveltejs/kit';
import { getPropertyById, getSimilarProperties } from '$lib/services/propertyData';
import { getAgentById } from '$lib/services/agentData';

export async function load({ params }) {
	const { id, type } = params;

	// Fetch property with property_type join
	const { data: property, error: propertyError } = await getPropertyById(id);

	if (propertyError || !property) {
		throw error(404, 'Property not found');
	}

	// Get agent profile for this property
	let agent = null;
	if (property.created_by) {
		const { data: agentData } = await getAgentById(property.created_by);
		if (agentData) {
			agent = agentData;
		}
	}

	// Get similar properties (same type, ±20% price range)
	const { data: similarProperties } = await getSimilarProperties(
		property.property_type_id,
		property.price,
		id,
		6
	);

	return {
		property,
		agent,
		similarProperties: similarProperties || []
	};
}
