import { createClient } from '@supabase/supabase-js';
import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY } from '$env/static/public';
import { BLOB_READ_WRITE_TOKEN } from '$env/static/private';
import { requireRole } from '$lib/services/auth';
import { put } from '@vercel/blob';
import {
	validateOptionalText,
	validatePhone,
	validateLatitude,
	validateLongitude,
	sanitizeHtml
} from './validation';

export async function updateAgentProfileServer({ request }) {
	const form = await request.formData();
	const accessToken = form.get('access_token')?.toString();

	const { user, error: authError } = await requireRole(accessToken, 'agent');
	if (authError) {
		return { success: false, message: authError };
	}

	// Get current profile data first to preserve existing values
	const supabaseWithAuth = createClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY, {
		global: {
			headers: {
				Authorization: `Bearer ${accessToken}`
			}
		}
	});

	const { data: currentProfile } = await supabaseWithAuth
		.from('agent_profiles')
		.select('*')
		.eq('id', user.id)
		.single();

	// Validate form inputs
	const bioValidation = validateOptionalText(form.get('bio')?.toString(), 'Bio', 2000);
	if (!bioValidation.valid) {
		return { success: false, message: bioValidation.error };
	}

	const phoneValidation = validatePhone(form.get('phone')?.toString());
	if (!phoneValidation.valid) {
		return { success: false, message: phoneValidation.error };
	}

	const cityValidation = validateOptionalText(form.get('city')?.toString(), 'City', 100);
	if (!cityValidation.valid) {
		return { success: false, message: cityValidation.error };
	}

	const addressValidation = validateOptionalText(form.get('address')?.toString(), 'Address', 200);
	if (!addressValidation.valid) {
		return { success: false, message: addressValidation.error };
	}

	const latitudeValidation = validateLatitude(form.get('latitude')?.toString());
	if (!latitudeValidation.valid) {
		return { success: false, message: latitudeValidation.error };
	}

	const longitudeValidation = validateLongitude(form.get('longitude')?.toString());
	if (!longitudeValidation.valid) {
		return { success: false, message: longitudeValidation.error };
	}

	const profileImageFile = form.get('profile_image');

	// Build update object, preserving existing values
	const profileData = { 
		id: user.id,
		updated_at: new Date().toISOString()
	};
	
	// Only update fields that were actually provided (not empty)
	if (bioValidation.value !== undefined) {
		profileData.bio = sanitizeHtml(bioValidation.value);
	} else if (currentProfile?.bio) {
		profileData.bio = currentProfile.bio;
	}
	
	if (phoneValidation.value !== undefined) {
		profileData.phone = phoneValidation.value;
	} else if (currentProfile?.phone) {
		profileData.phone = currentProfile.phone;
	}
	
	if (cityValidation.value !== undefined) {
		profileData.city = cityValidation.value;
	} else if (currentProfile?.city) {
		profileData.city = currentProfile.city;
	}
	
	if (addressValidation.value !== undefined) {
		profileData.address = addressValidation.value;
	} else if (currentProfile?.address) {
		profileData.address = currentProfile.address;
	}
	
	if (latitudeValidation.value !== undefined) {
		profileData.latitude = latitudeValidation.value;
	} else if (currentProfile?.latitude) {
		profileData.latitude = currentProfile.latitude;
	}
	
	if (longitudeValidation.value !== undefined) {
		profileData.longitude = longitudeValidation.value;
	} else if (currentProfile?.longitude) {
		profileData.longitude = currentProfile.longitude;
	}

	// Optional image upload
	if (profileImageFile && profileImageFile.size > 0) {
		// Validate file size (max 5MB)
		if (profileImageFile.size > 5 * 1024 * 1024) {
			return { success: false, message: 'Image file must be less than 5MB' };
		}

		// Validate file type
		const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
		if (!allowedTypes.includes(profileImageFile.type)) {
			return { success: false, message: 'Image must be JPEG, PNG, or WebP format' };
		}

		try {
			const timestamp = Date.now();
			const randomSuffix = Math.random().toString(36).substring(2, 8);
			const fileName = `BlueprintRealEstate/profiles/${timestamp}_${randomSuffix}_${profileImageFile.name}`;

			const { url } = await put(fileName, profileImageFile, {
				access: 'public',
				token: BLOB_READ_WRITE_TOKEN
			});

			profileData.profile_image_url = url;
		} catch (err) {
			return { success: false, message: `Failed to upload image: ${err.message}` };
		}
	} else if (currentProfile?.profile_image_url) {
		profileData.profile_image_url = currentProfile.profile_image_url;
	}

	const { error } = await supabaseWithAuth
		.from('agent_profiles')
		.upsert(profileData, { onConflict: 'id' });

	if (error) {
		return { success: false, message: error.message };
	}

	return { success: true };
}
