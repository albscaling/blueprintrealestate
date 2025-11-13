import { supabaseAdmin } from '$lib/supabaseAdmin';
import { generateAgentSlug } from '$lib/services/auth';
import {
	validateEmail,
	validatePassword,
	validateRequiredText
} from './validation';

export async function createAgentWithProfile({ email, password, firstName, lastName }) {
	// Validate all inputs
	const emailValidation = validateEmail(email);
	if (!emailValidation.valid) {
		return { user: null, profile: null, error: emailValidation.error };
	}

	const passwordValidation = validatePassword(password);
	if (!passwordValidation.valid) {
		return { user: null, profile: null, error: passwordValidation.error };
	}

	const firstNameValidation = validateRequiredText(firstName, 'First name', 2, 50);
	if (!firstNameValidation.valid) {
		return { user: null, profile: null, error: firstNameValidation.error };
	}

	const lastNameValidation = validateRequiredText(lastName, 'Last name', 2, 50);
	if (!lastNameValidation.valid) {
		return { user: null, profile: null, error: lastNameValidation.error };
	}

	const trimmedFirst = firstNameValidation.value;
	const trimmedLast = lastNameValidation.value;
	const validEmail = emailValidation.value;

	// Create auth user with role metadata
	const slug = generateAgentSlug(trimmedFirst, trimmedLast);
	const { data, error } = await supabaseAdmin.auth.admin.createUser({
		email: validEmail,
		password: passwordValidation.value,
		email_confirm: true,
		app_metadata: { role: 'agent' },
		user_metadata: {
			first_name: trimmedFirst,
			last_name: trimmedLast,
			slug
		}
	});

	if (error) {
		return { user: null, profile: null, error: error.message };
	}

	const user = data.user;

	// Insert agent profile with basic info
	// Only insert id and email - other fields can be edited by agent later
	// The full name is stored in user_metadata in auth.users
	const insertPayload = {
		id: user.id,
		email: user.email,
		created_at: new Date().toISOString()
	};

	const { data: profile, error: profileError } = await supabaseAdmin
		.from('agent_profiles')
		.insert(insertPayload)
		.select()
		.single();

	if (profileError) {
		// Best-effort rollback of created auth user if profile insert fails
		try {
			await supabaseAdmin.auth.admin.deleteUser(user.id);
		} catch (e) {
			// log-only; don't override original error
		}
		return { user: null, profile: null, error: profileError.message };
	}

	return { user, profile, error: null };
}
