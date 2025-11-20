<script>
	import { page } from '$app/stores';
	import { resolve } from '$app/paths';
	import { supabase } from '$lib/supabaseClient';
	import { onMount } from 'svelte';
	import { extractRole } from '$lib/services/auth';
	import { goto } from '$app/navigation';

	export let variant = 'public'; // 'public' | 'admin'

	let user = null;
	let role = null;
	let mobileMenuOpen = false;

	async function loadUser() {
		const { data } = await supabase.auth.getUser();
		user = data?.user || null;
		role = extractRole(user);
	}

	async function handleLogout() {
		await supabase.auth.signOut();
		goto(resolve('/login'));
	}

	onMount(loadUser);

	$: isActive = (path) => $page.url.pathname === path;
</script>

{#if variant === 'admin'}
	<!-- Admin/Agent Navigation -->
	<nav class="border-b border-slate-200 bg-white">
		<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
			<div class="flex h-16 items-center justify-between">
				<!-- Logo -->
				<a href={resolve(role === 'admin' ? '/admin' : `/agent/${user?.user_metadata?.slug || 'dashboard'}`)} class="flex items-center gap-3">
					<img src="/src/lib/assets/logo.jpg" alt="Blueprint Real Estate Logo" class="h-10 w-10 rounded-lg object-cover" />
					<span class="text-xl font-bold text-slate-900">Blueprint RE</span>
					<span class="rounded bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">
						{role === 'admin' ? 'Admin' : 'Agent'}
					</span>
				</a>

				<!-- Desktop Navigation -->
				<div class="hidden items-center gap-6 md:flex">
					{#if role === 'admin'}
						<a
							href={resolve('/')}
							class="text-sm font-medium transition text-slate-600 hover:text-slate-800"
						>
							Homepage
						</a>
						<a
							href={resolve('/admin')}
							class="text-sm font-medium transition {isActive('/admin')
								? 'text-slate-800'
								: 'text-slate-600 hover:text-slate-800'}"
						>
							Dashboard
						</a>
						<a
							href={resolve('/admin/manageAgents')}
							class="text-sm font-medium transition {isActive('/admin/manageAgents')
								? 'text-slate-800'
								: 'text-slate-600 hover:text-slate-800'}"
						>
							Manage Agents
						</a>
						<a
							href={resolve('/admin/createAgent')}
							class="text-sm font-medium transition {isActive('/admin/createAgent')
								? 'text-slate-800'
								: 'text-slate-600 hover:text-slate-800'}"
						>
							Create Agent
						</a>
						<a
							href={resolve('/admin/addProperty')}
							class="text-sm font-medium transition {isActive('/admin/addProperty')
								? 'text-slate-800'
								: 'text-slate-600 hover:text-slate-800'}"
						>
							Add Property
						</a>
						<a
							href={resolve('/admin/requests')}
							class="text-sm font-medium transition {isActive('/admin/requests')
								? 'text-slate-800'
								: 'text-slate-600 hover:text-slate-800'}"
						>
							Requests
						</a>
					{:else if role === 'agent'}
						<a
							href={resolve('/')}
							class="text-sm font-medium transition text-slate-600 hover:text-slate-800"
						>
							Homepage
						</a>
						<a
							href={resolve(`/agent/${user?.user_metadata?.slug || 'dashboard'}`)}
							class="text-sm font-medium transition {isActive(`/agent/${user?.user_metadata?.slug}`)
								? 'text-slate-800'
								: 'text-slate-600 hover:text-slate-900'}"
						>
							Dashboard
						</a>
						<a
							href={resolve(`/agent/${user?.user_metadata?.slug || 'dashboard'}/addProperty`)}
							class="text-sm font-medium transition {$page.url.pathname.includes('/addProperty')
								? 'text-slate-800'
								: 'text-slate-600 hover:text-slate-900'}"
						>
							Add Property
						</a>
						<a
							href={resolve(`/agent/${user?.user_metadata?.slug || 'dashboard'}/requests`)}
							class="text-sm font-medium transition {$page.url.pathname.includes('/requests')
								? 'text-slate-800'
								: 'text-slate-600 hover:text-slate-900'}"
						>
							My Requests
						</a>
						<a
							href={resolve(`/agent/${user?.user_metadata?.slug || 'dashboard'}/edit`)}
							class="text-sm font-medium transition {$page.url.pathname.includes('/edit')
								? 'text-slate-800'
								: 'text-slate-600 hover:text-slate-900'}"
						>
							Edit Profile
						</a>
					{/if}

					<button
						on:click={handleLogout}
						class="text-sm font-medium text-red-600 hover:text-red-700"
					>
						Logout
					</button>
				</div>

				<!-- Mobile menu button -->
				<button
					type="button"
					on:click={() => (mobileMenuOpen = !mobileMenuOpen)}
					class="md:hidden"
					aria-label="Toggle mobile menu"
				>
					<svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M4 6h16M4 12h16M4 18h16"
						/>
					</svg>
				</button>
			</div>
		</div>

		<!-- Mobile menu -->
		{#if mobileMenuOpen}
			<div class="border-t border-slate-200 md:hidden">
				<div class="space-y-1 px-4 py-3">
					{#if role === 'admin'}
						<a
							href={resolve('/')}
							class="block rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
						>
							Homepage
						</a>
						<a
							href={resolve('/admin')}
							class="block rounded-lg px-3 py-2 text-sm font-medium {isActive('/admin')
								? 'bg-slate-100 text-slate-800'
								: 'text-slate-600 hover:bg-slate-50'}"
						>
							Dashboard
						</a>
						<a
							href={resolve('/admin/manageAgents')}
							class="block rounded-lg px-3 py-2 text-sm font-medium {isActive('/admin/manageAgents')
								? 'bg-slate-100 text-slate-800'
								: 'text-slate-600 hover:bg-slate-50'}"
						>
							Manage Agents
						</a>
						<a
							href={resolve('/admin/createAgent')}
							class="block rounded-lg px-3 py-2 text-sm font-medium {isActive('/admin/createAgent')
								? 'bg-slate-100 text-slate-800'
								: 'text-slate-600 hover:bg-slate-50'}"
						>
							Create Agent
						</a>
						<a
							href={resolve('/admin/addProperty')}
							class="block rounded-lg px-3 py-2 text-sm font-medium {isActive('/admin/addProperty')
								? 'bg-slate-100 text-slate-800'
								: 'text-slate-600 hover:bg-slate-50'}"
						>
							Add Property
						</a>
						<a
							href={resolve('/admin/requests')}
							class="block rounded-lg px-3 py-2 text-sm font-medium {isActive('/admin/requests')
								? 'bg-slate-100 text-slate-800'
								: 'text-slate-600 hover:bg-slate-50'}"
						>
							Requests
						</a>
					{:else if role === 'agent'}
						<a
							href={resolve('/')}
							class="block rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
						>
							Homepage
						</a>
						<a
							href={resolve(`/agent/${user?.user_metadata?.slug || 'dashboard'}`)}
							class="block rounded-lg px-3 py-2 text-sm font-medium {isActive(`/agent/${user?.user_metadata?.slug}`)
								? 'bg-slate-100 text-slate-800'
								: 'text-slate-600 hover:bg-slate-50'}"
						>
							Dashboard
						</a>
						<a
							href={resolve(`/agent/${user?.user_metadata?.slug || 'dashboard'}/addProperty`)}
							class="block rounded-lg px-3 py-2 text-sm font-medium {$page.url.pathname.includes('/addProperty')
								? 'bg-slate-100 text-slate-800'
								: 'text-slate-600 hover:bg-slate-50'}"
						>
							Add Property
						</a>
						<a
							href={resolve(`/agent/${user?.user_metadata?.slug || 'dashboard'}/requests`)}
							class="block rounded-lg px-3 py-2 text-sm font-medium {$page.url.pathname.includes('/requests')
								? 'bg-slate-100 text-slate-800'
								: 'text-slate-600 hover:bg-slate-50'}"
						>
							My Requests
						</a>
						<a
							href={resolve(`/agent/${user?.user_metadata?.slug || 'dashboard'}/edit`)}
							class="block rounded-lg px-3 py-2 text-sm font-medium {$page.url.pathname.includes('/edit')
								? 'bg-slate-100 text-slate-800'
								: 'text-slate-600 hover:bg-slate-50'}"
						>
							Edit Profile
						</a>
					{/if}
					<button
						on:click={handleLogout}
						class="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
					>
						Logout
					</button>
				</div>
			</div>
		{/if}
	</nav>
{:else}
	<!-- Public Navigation -->
	<nav class="border-b border-slate-200 bg-white">
		<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
			<div class="flex h-16 items-center justify-between">
				<!-- Logo -->
				<a href={resolve('/')} class="flex items-center gap-3">
					<img src="/src/lib/assets/logo.jpg" alt="Blueprint Real Estate Logo" class="h-10 w-10 rounded-lg object-cover" />
					<span class="text-xl font-bold text-slate-900">Blueprint Real Estate</span>
				</a>

				<!-- Desktop Navigation -->
				<div class="hidden items-center gap-6 md:flex">
					<a
						href={resolve('/')}
						class="text-sm font-medium transition {isActive('/')
							? 'text-slate-800'
							: 'text-slate-600 hover:text-slate-900'}"
					>
						Home
					</a>
					<a
						href={resolve('/listings')}
						class="text-sm font-medium transition {$page.url.pathname.startsWith('/listings')
							? 'text-slate-800'
							: 'text-slate-600 hover:text-slate-900'}"
					>
						Listings
					</a>
					<a
						href={resolve('/agents')}
						class="text-sm font-medium transition {$page.url.pathname.startsWith('/agents')
							? 'text-slate-800'
							: 'text-slate-600 hover:text-slate-900'}"
					>
						Agents
					</a>
					<a
						href={resolve('/about')}
						class="text-sm font-medium transition {isActive('/about')
							? 'text-slate-800'
							: 'text-slate-600 hover:text-slate-900'}"
					>
						About
					</a>

					{#if user}
						<a
							href={resolve(role === 'admin' ? '/admin' : `/agent/${user?.user_metadata?.slug || 'dashboard'}`)}
							class="rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
						>
							Dashboard
						</a>
					{:else}
						<a
							href={resolve('/login')}
							class="rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
						>
							Login
						</a>
					{/if}
				</div>

				<!-- Mobile menu button -->
				<button
					type="button"
					on:click={() => (mobileMenuOpen = !mobileMenuOpen)}
					class="md:hidden"
					aria-label="Toggle mobile menu"
				>
					<svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M4 6h16M4 12h16M4 18h16"
						/>
					</svg>
				</button>
			</div>
		</div>

		<!-- Mobile menu -->
		{#if mobileMenuOpen}
			<div class="border-t border-slate-200 md:hidden">
				<div class="space-y-1 px-4 py-3">
					<a
						href={resolve('/')}
						class="block rounded-lg px-3 py-2 text-sm font-medium {isActive('/')
							? 'bg-slate-100 text-slate-800'
							: 'text-slate-600 hover:bg-slate-50'}"
					>
						Home
					</a>
					<a
						href={resolve('/listings')}
						class="block rounded-lg px-3 py-2 text-sm font-medium {$page.url.pathname.startsWith('/listings')
							? 'bg-slate-100 text-slate-800'
							: 'text-slate-600 hover:bg-slate-50'}"
					>
						Listings
					</a>
					<a
						href={resolve('/agents')}
						class="block rounded-lg px-3 py-2 text-sm font-medium {$page.url.pathname.startsWith('/agents')
							? 'bg-slate-100 text-slate-800'
							: 'text-slate-600 hover:bg-slate-50'}"
					>
						Agents
					</a>
					<a
						href={resolve('/about')}
						class="block rounded-lg px-3 py-2 text-sm font-medium {isActive('/about')
							? 'bg-slate-100 text-slate-800'
							: 'text-slate-600 hover:bg-slate-50'}"
					>
						About
					</a>
					{#if user}
						<a
							href={resolve(role === 'admin' ? '/admin' : `/agent/${user?.user_metadata?.slug || 'dashboard'}`)}
							class="block rounded-lg bg-slate-800 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-700"
						>
							Dashboard
						</a>
					{:else}
						<a
							href={resolve('/login')}
							class="block rounded-lg bg-slate-800 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-700"
						>
							Login
						</a>
					{/if}
				</div>
			</div>
		{/if}
	</nav>
{/if}
