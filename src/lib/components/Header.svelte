<script>
	import { resolve } from '$app/paths';
	import logo from '$lib/assets/logo.jpg';
	import LanguageSelector from './LanguageSelector.svelte';
</script>

<nav class="bg-white shadow">
	<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
		<div class="flex h-20 items-center justify-between">
			
			<!-- Logo -->
			<a href="/" class="flex items-center gap-3">
				<img src={logo} alt="Logo" class="h-12 w-auto rounded-md" />
			</a>

		<!-- Navigation -->
		<div class="hidden md:flex gap-10 text-gray-700 font-medium">
			<a href="/" class="hover:text-blue-600 hover:bg-blue-100 px-4 py-2 rounded-xl transition">Home</a>
			<a href="/properties" class="hover:text-blue-600 hover:bg-blue-100 px-4 py-2 rounded-xl transition">Properties</a>
			<a href="/about" class="hover:text-blue-600 hover:bg-blue-100 px-4 py-2 rounded-xl transition">About Us</a>
			<a href="/contact" class="hover:text-blue-600 hover:bg-blue-100 px-4 py-2 rounded-xl transition">Contact</a>
		</div>
		
		<!-- Language Selector & Admin -->
		<div class="flex items-center gap-4">
			<LanguageSelector />
			<a
				href="/admin"
				class="hidden md:block rounded-xl bg-blue-600 px-5 py-2.5 text-white font-semibold hover:bg-blue-700 transition">
				Admin
			</a>
		</div>
		</div>
	</div>
</nav>