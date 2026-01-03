<script>
	import Navigation from '$lib/components/Navigation.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import img9 from '$lib/assets/content/images/img9.jpeg';
	import img10 from '$lib/assets/content/images/img10.jpeg';
	import img11 from '$lib/assets/content/images/img11.jpeg';
</script>

<svelte:head>
	<title>About Us | Blueprint Real Estate</title>
</svelte:head>

<div class="min-h-screen bg-slate-50">
	<Navigation variant="public" />

	<!-- Page Header -->
	<div class="bg-white border-b border-slate-200 pt-20">
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
			<h1 class="text-4xl font-bold text-slate-900">About Blueprint Real Estate</h1>
			<p class="mt-2 text-slate-600">
				Your trusted partner in real estate
			</p>
		</div>
	</div>

	<!-- Content Section -->
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
		<div class="grid grid-cols-1 lg:grid-cols-2 gap-12">
			<!-- Text Content -->
			<div class="space-y-6">
			<div class="bg-white rounded-xl shadow-sm p-8">
				<h2 class="text-2xl font-bold text-slate-900 mb-4">Who We Are</h2>
				<p class="text-slate-600 leading-relaxed">
					Blueprint Real Estate is a leading real estate platform dedicated to connecting people with their ideal properties. With years of experience in the Albanian real estate market, we provide comprehensive services for buyers, sellers, and renters.
				</p>
			</div>			<div class="bg-white rounded-xl shadow-sm p-8">
				<h2 class="text-2xl font-bold text-slate-900 mb-4">Our Mission</h2>
				<p class="text-slate-600 leading-relaxed">
					We strive to make real estate transactions simple, transparent, and accessible to everyone. Our platform combines modern technology with professional expertise to deliver exceptional results.
				</p>
			</div>				<div class="bg-white rounded-xl shadow-sm p-8">
					<h2 class="text-2xl font-bold text-slate-900 mb-4">Why Choose Us</h2>
					<ul class="space-y-3 text-slate-600">
						<li class="flex items-start gap-3">
							<svg class="w-6 h-6 text-green-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
							</svg>
							<span>Professional and experienced real estate agents</span>
						</li>
						<li class="flex items-start gap-3">
							<svg class="w-6 h-6 text-green-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
							</svg>
							<span>Comprehensive property listings across Albania</span>
						</li>
						<li class="flex items-start gap-3">
							<svg class="w-6 h-6 text-green-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
							</svg>
							<span>Modern search and filtering tools</span>
						</li>
						<li class="flex items-start gap-3">
							<svg class="w-6 h-6 text-green-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
							</svg>
							<span>Transparent pricing and honest service</span>
						</li>
					</ul>
				</div>
			</div>

			<!-- Image Grid -->
			<div class="space-y-4">
				<div class="bg-white rounded-xl shadow-sm overflow-hidden">
					<img src={img9} alt="About us" class="w-full h-64 object-cover" />
				</div>
				<div class="grid grid-cols-2 gap-4">
					<div class="bg-white rounded-xl shadow-sm overflow-hidden">
						<img src={img10} alt="Our service" class="w-full h-48 object-cover" />
					</div>
					<div class="bg-white rounded-xl shadow-sm overflow-hidden">
						<img src={img11} alt="Our properties" class="w-full h-48 object-cover" />
					</div>
				</div>
			</div>
		</div>

		<!-- Stats Section -->
		<div class="mt-16 bg-white rounded-xl shadow-sm p-12">
			<div class="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
				<div>
					<div class="text-4xl font-bold text-slate-900">500+</div>
					<div class="mt-2 text-slate-600">Listed Properties</div>
				</div>
				<div>
					<div class="text-4xl font-bold text-slate-900">100+</div>
					<div class="mt-2 text-slate-600">Satisfied Clients</div>
				</div>
				<div>
					<div class="text-4xl font-bold text-slate-900">15+</div>
					<div class="mt-2 text-slate-600">Professional Agents</div>
				</div>
				<div>
					<div class="text-4xl font-bold text-slate-900">10+</div>
					<div class="mt-2 text-slate-600">Cities Covered</div>
				</div>
			</div>
		</div>
	</div>

	<Footer />
</div>
