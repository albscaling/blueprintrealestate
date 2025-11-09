<script>
	import { onMount } from 'svelte';
	import { supabase } from '$lib/supabaseClient';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { enhance } from '$app/forms';
	import { extractRole } from '$lib/services/auth';
	import { page } from '$app/stores';

	export let form;

	let user = null;
	let accessToken = '';
	let selectedFiles = [];
	let uploading = false;

	function handleFileSelect(event) {
		const files = Array.from(event.target.files || []);
		selectedFiles = files;
	}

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
	}

	onMount(checkAuth);
</script>

<section class="mx-auto max-w-2xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
	<div>
		<a
			href={resolve(`/agent/${$page.params.name}`)}
			class="text-sm text-blue-600 hover:text-blue-700">← Back to Dashboard</a
		>
		<h1 class="mt-4 text-3xl font-bold tracking-tight text-slate-900">Add Property</h1>
		<p class="mt-2 text-slate-600">Submit a property for admin review and approval</p>
	</div>

	{#if form?.success}
		<div class="rounded-md border border-green-200 bg-green-50 p-4 text-sm text-green-700">
			Property submitted! It will appear in your requests pending admin approval.
		</div>
	{:else if form?.message}
		<div class="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
			{form.message}
		</div>
	{/if}

	<form
		method="post"
		enctype="multipart/form-data"
		use:enhance={() => {
			uploading = true;
			return async ({ update }) => {
				await update();
				uploading = false;
			};
		}}
		class="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
	>
		{#if accessToken}
			<input type="hidden" name="access_token" value={accessToken} />
		{/if}

		<div>
			<label class="block text-sm font-medium text-slate-700" for="title">Title</label>
			<input
				id="title"
				name="title"
				required
				class="mt-1 w-full rounded-md border-slate-300 focus:border-blue-600 focus:ring-blue-600"
			/>
		</div>

		<div>
			<label class="block text-sm font-medium text-slate-700" for="description">Description</label>
			<textarea
				id="description"
				name="description"
				rows="4"
				class="mt-1 w-full rounded-md border-slate-300 focus:border-blue-600 focus:ring-blue-600"
			></textarea>
		</div>

		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
			<div>
				<label class="block text-sm font-medium text-slate-700" for="price">Price</label>
				<input
					id="price"
					name="price"
					type="number"
					min="0"
					step="0.01"
					required
					class="mt-1 w-full rounded-md border-slate-300 focus:border-blue-600 focus:ring-blue-600"
				/>
			</div>
			<div>
				<label class="block text-sm font-medium text-slate-700" for="location">Location</label>
				<input
					id="location"
					name="location"
					class="mt-1 w-full rounded-md border-slate-300 focus:border-blue-600 focus:ring-blue-600"
				/>
			</div>
		</div>

		<div>
			<label class="block text-sm font-medium text-slate-700" for="images">
				Property Images (Multiple)
			</label>
			<input
				id="images"
				name="images"
				type="file"
				accept="image/*"
				multiple
				onchange={handleFileSelect}
				class="mt-1 w-full rounded-md border-slate-300 focus:border-blue-600 focus:ring-blue-600"
			/>
			{#if selectedFiles.length > 0}
				<p class="mt-2 text-sm text-slate-600">
					{selectedFiles.length} file{selectedFiles.length > 1 ? 's' : ''} selected
				</p>
			{/if}
		</div>

		<div class="flex justify-end gap-3">
			<a
				href={resolve(`/agent/${$page.params.name}`)}
				class="rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
			>
				Cancel
			</a>
			<button
				type="submit"
				disabled={uploading}
				class="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-400"
			>
				{uploading ? 'Uploading...' : 'Submit for Review'}
			</button>
		</div>
	</form>
</section>
