import { createClient } from '@supabase/supabase-js';
import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY } from '$env/static/public';
import { BLOB_READ_WRITE_TOKEN } from '$env/static/private';
import { requireRole } from '$lib/services/auth';
import { fail } from '@sveltejs/kit';
import { put } from '@vercel/blob';

export const actions = {
	default: async ({ request }) => {
		const form = await request.formData();
		const accessToken = form.get('access_token')?.toString();

		const { user, error: authError } = await requireRole(accessToken, 'admin');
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
		const m2_living = form.get('m2_living')?.toString();
		const m2_neto = form.get('m2_neto')?.toString();
		const year_built = form.get('year_built')?.toString();
		const month_built = form.get('month_built')?.toString();
		const latitude = form.get('latitude')?.toString();
		const longitude = form.get('longitude')?.toString();
		const agent_phone = form.get('agent_phone')?.toString().trim();
		const agent_email = form.get('agent_email')?.toString().trim();

		if (!title || !priceRaw || !property_type_id || !location) {
			return fail(400, { message: 'Title, price, property type, and location are required' });
		}

		const listing_type = listing_type_raw === 'rent' ? 'rent' : 'sale';

		const price = Number(priceRaw);
		if (Number.isNaN(price) || price < 0) {
			return fail(400, { message: 'Price must be a positive number' });
		}

		// Handle multiple image uploads
		const imageFiles = form.getAll('images');
		const imageUrls = [];

		for (const file of imageFiles) {
			if (file && file.size > 0) {
				try {
					// Generate unique filename with timestamp
					const timestamp = Date.now();
					const randomSuffix = Math.random().toString(36).substring(2, 8);
					const fileName = `BlueprintRealEstate/${timestamp}_${randomSuffix}_${file.name}`;

					// Upload to Vercel Blob
					const { url } = await put(fileName, file, {
						access: 'public',
						token: BLOB_READ_WRITE_TOKEN
					});

					imageUrls.push(url);
				} catch (err) {
					console.error('Image upload error:', err);
					return fail(500, { message: `Failed to upload image: ${err.message}` });
				}
			}
		}

		// Create authenticated Supabase client with user's access token
		const supabaseWithAuth = createClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY, {
			global: {
				headers: {
					Authorization: `Bearer ${accessToken}`
				}
			}
		});

		// Build property object
		const propertyData = {
			title,
			description,
			price,
			location,
			image_urls: imageUrls,
			property_type_id,
			listing_type,
			created_by: user.id
		};

		// Add optional fields if provided
		if (rooms) propertyData.rooms = parseInt(rooms);
		if (m2_living) propertyData.m2_living = parseFloat(m2_living);
		if (m2_neto) propertyData.m2_neto = parseFloat(m2_neto);
		if (year_built) propertyData.year_built = parseInt(year_built);
		if (month_built) propertyData.month_built = parseInt(month_built);
		if (latitude) propertyData.latitude = parseFloat(latitude);
		if (longitude) propertyData.longitude = parseFloat(longitude);
		if (agent_phone) propertyData.agent_phone = agent_phone;
		if (agent_email) propertyData.agent_email = agent_email;

		const { error } = await supabaseWithAuth.from('properties').insert(propertyData);

		if (error) {
			return fail(500, { message: error.message });
		}

		return { success: true };
	}
};
