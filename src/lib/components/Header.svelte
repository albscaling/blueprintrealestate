<script>
	import logo from '$lib/assets/logo.jpg';
</script>

<header class="w-full bg-white border-b border-gray-200/70 shadow-sm">
	<div class="max-w-[1400px] h-[90px] mx-auto px-8 flex items-center justify-between">

		<!-- Logo -->
		<a href="/" class="flex items-center group">
			<img 
				src={logo} 
				alt="Blueprint Real Estate" 
				class="h-[65px] object-contain transition-all duration-300 group-hover:scale-[1.03]"
			/>
		</a>

		<!-- Navigation links -->
		<nav class="hidden md:flex gap-6">

			<!-- Navigation Item -->
			<a href="/" 
				class="px-4 py-2 text-[1.18rem] font-medium text-[#14223B] tracking-wide rounded-xl 
					   transition-all duration-300
					   hover:bg-[#1B3F75] hover:text-white hover:shadow-md"
			>
				Kryesore
			</a>

			<a href="/galeria" 
				class="px-4 py-2 text-[1.18rem] font-medium text-[#14223B] tracking-wide rounded-xl 
					   transition-all duration-300
					   hover:bg-[#1B3F75] hover:text-white hover:shadow-md"
			>
				Galeria
			</a>

			<a href="/kontakt" 
				class="px-4 py-2 text-[1.18rem] font-medium text-[#14223B] tracking-wide rounded-xl 
					   transition-all duration-300
					   hover:bg-[#1B3F75] hover:text-white hover:shadow-md"
			>
				Kontakti
			</a>

		</nav>

		<!-- Language Switch -->
		<div class="flex items-center gap-4 text-[1.1rem]">

			<button 
				class="px-4 py-1.5 rounded-xl font-semibold bg-[#14223B] text-white shadow-sm 
					   hover:bg-[#1B3F75] transition-all duration-300 hover:shadow-md"
			>
				SQ
			</button>

			<div class="w-px h-6 bg-gray-300"></div>

			<button 
				class="px-4 py-1.5 rounded-xl font-medium text-[#14223B] border border-[#14223B]/40 
					   hover:bg-[#14223B] hover:text-white transition-all duration-300 hover:shadow-md"
			>
				EN
			</button>

		</div>

	</div>
</header>