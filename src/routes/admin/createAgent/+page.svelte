<script>
	import { onMount } from 'svelte';
	import { supabase } from '$lib/supabaseClient';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { extractRole } from '$lib/services/auth';
	import CreateAgentForm from '$lib/components/admin/CreateAgentForm.svelte';

	export let form;

	let user = null;
	let accessToken = '';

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

<section class="mx-auto max-w-2xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
	<div>
		<a href={resolve('/admin')} class="text-sm text-blue-600 hover:text-blue-700"
			>← Back to Dashboard</a
		>
		<h1 class="mt-4 text-3xl font-bold tracking-tight text-slate-900">Create Agent</h1>
		<p class="mt-2 text-slate-600">Add a new agent account to the system</p>
	</div>

	<CreateAgentForm {accessToken} {form} />
</section>
