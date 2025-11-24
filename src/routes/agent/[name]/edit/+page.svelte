<script>
	import { onMount } from 'svelte';
	import { supabase } from '$lib/supabaseClient';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { enhance } from '$app/forms';
	import { extractRole } from '$lib/services/auth';
	import { getAgentProfile } from '$lib/services/agents';
	import { page } from '$app/stores';
	import Navigation from '$lib/components/Navigation.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import AgentProfileForm from '$lib/components/agent/AgentProfileForm.svelte';

	let { form } = $props();

	let user = $state(null);
	let accessToken = $state('');
	let profile = $state(null);
	let loading = $state(true);

	async function checkAuth() {
		const { data } = await supabase.auth.getUser();
		user = data?.user || null;
		const role = extractRole(user);
		if (!user || role !== 'agent') {
			goto(resolve('/login'));
			return;
		}
		const sess = await supabase.auth.getSession();
		accessToken = sess.data.session?.access_token || '';

		const { data: profileData } = await getAgentProfile(user.id);
		if (profileData) profile = profileData;
		loading = false;
	}

	onMount(checkAuth);
</script>

<svelte:head>
	<title>Edit Profile | Blueprint Real Estate</title>
</svelte:head>

<div class="min-h-screen bg-slate-50">
	<Navigation variant="admin" />

	<div class="mx-auto max-w-7xl px-4 pt-28 pb-8 sm:px-6 lg:px-8">
		<div class="mb-8">
			<a href={resolve(`/agent/${$page.params.name}`)} class="text-sm text-slate-700 hover:text-slate-900 font-medium">← Back to Dashboard</a>
			<h1 class="mt-4 text-3xl font-bold tracking-tight text-slate-900">Edit Profile</h1>
			<p class="mt-2 text-slate-600">Update your agent profile information</p>
		</div>

		{#if form?.success}
			<div class="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700 mb-6">Profile updated successfully!</div>
		{:else if form?.message}
			<div class="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 mb-6">{form.message}</div>
		{/if}

		{#if loading}
			<div class="flex items-center justify-center py-12">
				<div class="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-800"></div>
			</div>
		{:else}
		<AgentProfileForm {accessToken} {profile} />
	{/if}
	</div>

	<Footer />
</div>
