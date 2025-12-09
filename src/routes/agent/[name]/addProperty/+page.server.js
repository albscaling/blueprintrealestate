import { BLOB_READ_WRITE_TOKEN } from '$env/static/private';
import { requireRole } from '$lib/services/auth';
import { supabaseAdmin } from '$lib/supabaseAdmin';
import { fail } from '@sveltejs/kit';
import { put } from '@vercel/blob';

export const actions = {
	default: async ({ request }) => {
		const form = await request.formData();
		const accessToken = form.get('access_token')?.toString();

		const { user, error: authError } = await requireRole(accessToken, 'agent');
		if (authError) {
			return fail(401, { message: authError });
		}

		const title = form.get('title')?.toString().trim();
		const description = form.get('description')?.toString().trim();
		const priceRaw = form.get('price')?.toString().trim();
		const location = form.get('location')?.toString().trim();
		const property_type_id = form.get('property_type_id')?.toString();
		const listing_type_raw = form.get('listing_type')?.toString().toLowerCase();
		const rooms = form.get('rooms')?.toString();
		const bedrooms = form.get('bedrooms')?.toString();
		const bathrooms = form.get('bathrooms')?.toString();
		const m2_living = form.get('m2_living')?.toString();
		const m2_neto = form.get('m2_neto')?.toString();
		const m2_bruto = form.get('m2_bruto')?.toString();
		const year_built = form.get('year_built')?.toString();
		const month_built = form.get('month_built')?.toString();
		const floors = form.get('floors')?.toString();
		const latitude = form.get('latitude')?.toString();
		const longitude = form.get('longitude')?.toString();
		const agent_phone = form.get('agent_phone')?.toString();
		const agent_email = form.get('agent_email')?.toString();
		
		// Boolean amenities
		const parking = form.get('parking') === 'true' || form.get('parking') === 'on';
		const garden = form.get('garden') === 'true' || form.get('garden') === 'on';
		const pool = form.get('pool') === 'true' || form.get('pool') === 'on';
		const balcony = form.get('balcony') === 'true' || form.get('balcony') === 'on';
		const elevator = form.get('elevator') === 'true' || form.get('elevator') === 'on';
		const furnished = form.get('furnished') === 'true' || form.get('furnished') === 'on';

		if (!title || !priceRaw || !property_type_id || !location) {
			return fail(400, { message: 'Title, price, property type, and location are required' });
		}

		const listing_type = listing_type_raw === 'rent' ? 'rent' : 'sale';

		const price = Number(priceRaw);
		if (Number.isNaN(price) || price < 0) {
			return fail(400, { message: 'Price must be a positive number' });
		}


		// Handle multiple media uploads (images and videos combined)
		const mediaFiles = form.getAll('media');
		const mediaUrls = [];
		for (const file of mediaFiles) {
			if (file && typeof file === 'object' && file.size > 0 && file.name) {
				try {
					const timestamp = Date.now();
					const randomSuffix = Math.random().toString(36).substring(2, 8);
					const isVideo = file.type.startsWith('video/');
					const folder = isVideo ? 'videos' : 'images';
					const fileName = `BlueprintRealEstate/${folder}/${timestamp}_${randomSuffix}_${file.name}`;
					const { url } = await put(fileName, file, {
						access: 'public',
						token: BLOB_READ_WRITE_TOKEN
					});
					mediaUrls.push(url);
				} catch (err) {
					console.error('Media upload error:', err);
					return fail(500, { message: `Failed to upload ${file.type.startsWith('video/') ? 'video' : 'image'}: ${err.message}` });
				}
			}
		}

		// Handle PDF document uploads
		const documentFiles = form.getAll('documents');
		const documentUrls = [];
		for (const file of documentFiles) {
			if (file && typeof file === 'object' && file.size > 0 && file.name && file.type === 'application/pdf') {
				try {
					const timestamp = Date.now();
					const randomSuffix = Math.random().toString(36).substring(2, 8);
					const fileName = `BlueprintRealEstate/documents/${timestamp}_${randomSuffix}_${file.name}`;
					const { url } = await put(fileName, file, {
						access: 'public',
						token: BLOB_READ_WRITE_TOKEN
					});
					documentUrls.push(url);
				} catch (err) {
					console.error('Document upload error:', err);
					return fail(500, { message: `Failed to upload document: ${err.message}` });
				}
			}
		}


		// Build property request object (using supabaseAdmin since role is already verified)
		const propertyData = {
			title,
			description,
			price,
			location,
			media_urls: mediaUrls,
			document_urls: documentUrls,
			property_type_id,
			listing_type,
			agent_id: user.id,
			status: 'pending',
			created_at: new Date().toISOString(),
			parking,
			garden,
			pool,
			balcony,
			elevator,
			furnished
		};

	// Add optional fields if provided
	if (agent_phone) propertyData.agent_phone = agent_phone;
	if (agent_email) propertyData.agent_email = agent_email;
	if (rooms) propertyData.rooms = parseInt(rooms);
	if (bedrooms) propertyData.bedrooms = parseInt(bedrooms);
	if (bathrooms) propertyData.bathrooms = parseInt(bathrooms);
	if (m2_living) propertyData.m2_living = parseFloat(m2_living);
	if (m2_neto) propertyData.m2_neto = parseFloat(m2_neto);
	if (m2_bruto) propertyData.m2_bruto = parseFloat(m2_bruto);
	if (year_built) propertyData.year_built = parseInt(year_built);
	if (month_built) propertyData.month_built = parseInt(month_built);
	if (floors) propertyData.floors = parseInt(floors);
	if (latitude) propertyData.latitude = parseFloat(latitude);
	if (longitude) propertyData.longitude = parseFloat(longitude);		// Create a property request
		const { error } = await supabaseAdmin.from('property_requests').insert(propertyData);

		if (error) {
			console.error('Database insert error:', JSON.stringify(error, null, 2));
			console.error('Property data being inserted:', JSON.stringify(propertyData, null, 2));
			return fail(500, { message: `Database error: ${error.message || error.code || 'Unknown error'}` });
		}

		return { success: true };
	}
};
