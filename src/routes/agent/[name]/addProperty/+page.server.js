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

		const { user, error: authError } = await requireRole(accessToken, 'agent');
		if (authError) {
			return fail(401, { message: authError });
		}

		const title = form.get('title')?.toString().trim();
		const description = form.get('description')?.toString().trim();
		const priceRaw = form.get('price')?.toString().trim();
		const location = form.get('location')?.toString().trim();

		if (!title || !priceRaw) {
			return fail(400, { message: 'Title and price are required' });
		}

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

		// Create a property request with image_urls array
		const { error } = await supabaseWithAuth.from('property_requests').insert({
			title,
			description,
			price,
			location,
			image_urls: imageUrls,
			agent_id: user.id,
			status: 'pending',
			created_at: new Date().toISOString()
		});

		if (error) {
			return fail(500, { message: error.message });
		}

		return { success: true };
	}
};
