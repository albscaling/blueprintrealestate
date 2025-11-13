/**
 * Validation utilities for backend
 */

/**
 * Validate email format
 */
export function validateEmail(email) {
	if (!email || typeof email !== 'string') {
		return { valid: false, error: 'Email is required' };
	}
	const trimmed = email.trim();
	const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
	if (!emailRegex.test(trimmed)) {
		return { valid: false, error: 'Invalid email format' };
	}
	return { valid: true, value: trimmed };
}

/**
 * Validate password strength
 */
export function validatePassword(password) {
	if (!password || typeof password !== 'string') {
		return { valid: false, error: 'Password is required' };
	}
	if (password.length < 6) {
		return { valid: false, error: 'Password must be at least 6 characters' };
	}
	if (password.length > 128) {
		return { valid: false, error: 'Password is too long' };
	}
	return { valid: true, value: password };
}

/**
 * Validate required text field
 */
export function validateRequiredText(value, fieldName, minLength = 1, maxLength = 500) {
	if (!value || typeof value !== 'string') {
		return { valid: false, error: `${fieldName} is required` };
	}
	const trimmed = value.trim();
	if (trimmed.length < minLength) {
		return { valid: false, error: `${fieldName} must be at least ${minLength} characters` };
	}
	if (trimmed.length > maxLength) {
		return { valid: false, error: `${fieldName} must not exceed ${maxLength} characters` };
	}
	return { valid: true, value: trimmed };
}

/**
 * Validate optional text field
 */
export function validateOptionalText(value, fieldName, maxLength = 500) {
	if (!value || value === '') {
		return { valid: true, value: undefined };
	}
	if (typeof value !== 'string') {
		return { valid: false, error: `${fieldName} must be text` };
	}
	const trimmed = value.trim();
	if (trimmed === '') {
		return { valid: true, value: undefined };
	}
	if (trimmed.length > maxLength) {
		return { valid: false, error: `${fieldName} must not exceed ${maxLength} characters` };
	}
	return { valid: true, value: trimmed };
}

/**
 * Validate number (required)
 */
export function validateNumber(value, fieldName, min = null, max = null) {
	if (value === undefined || value === null || value === '') {
		return { valid: false, error: `${fieldName} is required` };
	}
	const num = Number(value);
	if (!Number.isFinite(num)) {
		return { valid: false, error: `${fieldName} must be a valid number` };
	}
	if (min !== null && num < min) {
		return { valid: false, error: `${fieldName} must be at least ${min}` };
	}
	if (max !== null && num > max) {
		return { valid: false, error: `${fieldName} must not exceed ${max}` };
	}
	return { valid: true, value: num };
}

/**
 * Validate optional number
 */
export function validateOptionalNumber(value, fieldName, min = null, max = null) {
	if (value === undefined || value === null || value === '') {
		return { valid: true, value: undefined };
	}
	const num = Number(value);
	if (!Number.isFinite(num)) {
		return { valid: false, error: `${fieldName} must be a valid number` };
	}
	if (min !== null && num < min) {
		return { valid: false, error: `${fieldName} must be at least ${min}` };
	}
	if (max !== null && num > max) {
		return { valid: false, error: `${fieldName} must not exceed ${max}` };
	}
	return { valid: true, value: num };
}

/**
 * Validate latitude
 */
export function validateLatitude(value) {
	if (value === undefined || value === null || value === '') {
		return { valid: true, value: undefined };
	}
	const num = Number(value);
	if (!Number.isFinite(num)) {
		return { valid: false, error: 'Latitude must be a valid number' };
	}
	if (num < -90 || num > 90) {
		return { valid: false, error: 'Latitude must be between -90 and 90' };
	}
	return { valid: true, value: num };
}

/**
 * Validate longitude
 */
export function validateLongitude(value) {
	if (value === undefined || value === null || value === '') {
		return { valid: true, value: undefined };
	}
	const num = Number(value);
	if (!Number.isFinite(num)) {
		return { valid: false, error: 'Longitude must be a valid number' };
	}
	if (num < -180 || num > 180) {
		return { valid: false, error: 'Longitude must be between -180 and 180' };
	}
	return { valid: true, value: num };
}

/**
 * Validate phone number (basic validation)
 */
export function validatePhone(value) {
	if (!value || value === '') {
		return { valid: true, value: undefined };
	}
	if (typeof value !== 'string') {
		return { valid: false, error: 'Phone number must be text' };
	}
	const trimmed = value.trim();
	// Basic phone validation - allow digits, spaces, dashes, parentheses, plus
	const phoneRegex = /^[\d\s\-\(\)\+]+$/;
	if (!phoneRegex.test(trimmed)) {
		return { valid: false, error: 'Invalid phone number format' };
	}
	if (trimmed.length < 7 || trimmed.length > 20) {
		return { valid: false, error: 'Phone number must be between 7 and 20 characters' };
	}
	return { valid: true, value: trimmed };
}

/**
 * Validate URL
 */
export function validateUrl(value, fieldName) {
	if (!value || value === '') {
		return { valid: true, value: undefined };
	}
	if (typeof value !== 'string') {
		return { valid: false, error: `${fieldName} must be text` };
	}
	try {
		new URL(value);
		return { valid: true, value: value };
	} catch {
		return { valid: false, error: `${fieldName} must be a valid URL` };
	}
}

/**
 * Validate year
 */
export function validateYear(value) {
	if (value === undefined || value === null || value === '') {
		return { valid: true, value: undefined };
	}
	const num = Number(value);
	if (!Number.isFinite(num)) {
		return { valid: false, error: 'Year must be a valid number' };
	}
	const currentYear = new Date().getFullYear();
	if (num < 1800 || num > currentYear + 10) {
		return { valid: false, error: `Year must be between 1800 and ${currentYear + 10}` };
	}
	return { valid: true, value: Math.floor(num) };
}

/**
 * Validate month
 */
export function validateMonth(value) {
	if (value === undefined || value === null || value === '') {
		return { valid: true, value: undefined };
	}
	const num = Number(value);
	if (!Number.isFinite(num)) {
		return { valid: false, error: 'Month must be a valid number' };
	}
	if (num < 1 || num > 12) {
		return { valid: false, error: 'Month must be between 1 and 12' };
	}
	return { valid: true, value: Math.floor(num) };
}

/**
 * Sanitize HTML to prevent XSS (basic)
 */
export function sanitizeHtml(value) {
	if (!value || typeof value !== 'string') {
		return '';
	}
	// Remove any HTML tags
	return value.replace(/<[^>]*>/g, '').trim();
}
