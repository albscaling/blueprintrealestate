<script>
	import { onMount } from 'svelte';
	import { supabase } from '$lib/supabaseClient';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { extractRole } from '$lib/services/auth';
	import Navigation from '$lib/components/Navigation.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import CreateAgentForm from '$lib/components/admin/CreateAgentForm.svelte';

	let { form } = $props();

	let user = $state(null);
	let accessToken = $state('');

	async function checkAuth() {
		const { data } = await supabase.auth.getUser();
		user = data?.user || null;
		const role = extractRole(user);
		if (!user || role !== 'admin') {
			goto(resolve('/login'));
			return;
		}
		const sess = await supabase.auth.getSession();
		accessToken = sess.data.session?.access_token || '';
	}

	onMount(checkAuth);
</script>

<svelte:head>
	<title>Create Agent | Blueprint Real Estate</title>
</svelte:head>

<div class="min-h-screen bg-slate-50">
	<Navigation variant="admin" />

	<div class="mx-auto max-w-7xl px-4 pt-24 sm:pt-28 pb-8 sm:px-6 lg:px-8">
		<div class="mb-6 sm:mb-8">
			<a href={resolve('/admin')} class="text-xs sm:text-sm text-slate-700 hover:text-slate-900 font-medium"
				>← Back to Dashboard</a
			>
			<h1 class="mt-4 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">Create Agent</h1>
			<p class="mt-2 text-sm sm:text-base text-slate-600">Add a new agent account to the system</p>
		</div>

		<CreateAgentForm {accessToken} {form} />
	</div>

	<Footer />
</div>
