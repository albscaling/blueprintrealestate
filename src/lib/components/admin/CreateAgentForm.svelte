<script>
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';

	export let accessToken = '';
	export let form;
</script>

<section class="mx-auto max-w-2xl space-y-6">
	{#if form?.success}
		<div class="rounded-md border border-green-200 bg-green-50 p-4 text-sm text-green-700">
			Agent created successfully! They can now log in with their credentials.
		</div>
	{:else if form?.message}
		<div class="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
			{form.message}
		</div>
	{/if}

	<form method="post" use:enhance class="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
		{#if accessToken}
			<input type="hidden" name="access_token" value={accessToken} />
		{/if}

		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
			<div>
				<label class="block text-sm font-medium text-slate-700" for="firstName">First Name</label>
				<input
					id="firstName"
					name="firstName"
					required
					minlength="2"
					class="mt-1 w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
				/>
			</div>
			<div>
				<label class="block text-sm font-medium text-slate-700" for="lastName">Last Name</label>
				<input
					id="lastName"
					name="lastName"
					required
					minlength="2"
					class="mt-1 w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
				/>
			</div>
		</div>

		<div>
			<label class="block text-sm font-medium text-slate-700" for="email">Email</label>
			<input
				id="email"
				name="email"
				type="email"
				required
				class="mt-1 w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
			/>
		</div>

		<div>
			<label class="block text-sm font-medium text-slate-700" for="password">Password</label>
			<input
				id="password"
				name="password"
				type="password"
				required
				minlength="6"
				class="mt-1 w-full rounded-md border-slate-300 focus:border-slate-600 focus:ring-slate-600"
			/>
			<p class="mt-1 text-xs text-slate-500">Minimum 6 characters</p>
		</div>

		<div class="flex justify-end gap-3">
			<a href={resolve('/admin')} class="rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">
				Cancel
			</a>
			<button type="submit" class="rounded-lg bg-slate-800 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-700">
				Create Agent
			</button>
		</div>
	</form>
</section>
