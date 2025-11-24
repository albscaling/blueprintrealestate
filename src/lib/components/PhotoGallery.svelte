<script>
	let { images = [], title = '' } = $props();

	let currentIndex = $state(0);
	let isFullscreen = $state(false);

	function nextImage() {
		currentIndex = (currentIndex + 1) % images.length;
	}

	function prevImage() {
		currentIndex = (currentIndex - 1 + images.length) % images.length;
	}

	function openFullscreen() {
		isFullscreen = true;
	}

	function closeFullscreen() {
		isFullscreen = false;
	}

	function handleKeydown(event) {
		if (!isFullscreen) return;
		if (event.key === 'Escape') closeFullscreen();
		if (event.key === 'ArrowLeft') prevImage();
		if (event.key === 'ArrowRight') nextImage();
	}
</script>

<svelte:window on:keydown={handleKeydown} />

{#if images.length > 0}
	<!-- Thumbnail Grid -->
	<div class="space-y-4">
		<!-- Main Image -->
		<div class="relative aspect-video overflow-hidden rounded-lg bg-slate-100">
			<img
				src={images[currentIndex]}
				alt="{title} - Image {currentIndex + 1}"
				class="h-full w-full object-cover"
			/>

			<!-- Navigation Arrows (if multiple images) -->
			{#if images.length > 1}
				<button
					type="button"
					onclick={prevImage}
					class="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white hover:bg-black/70"
					aria-label="Previous image"
				>
					<svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M15 19l-7-7 7-7"
						/>
					</svg>
				</button>
				<button
					type="button"
					onclick={nextImage}
					class="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white hover:bg-black/70"
					aria-label="Next image"
				>
					<svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
					</svg>
				</button>
			{/if}

			<!-- Fullscreen Button -->
			<button
				type="button"
				onclick={openFullscreen}
				class="absolute bottom-4 right-4 rounded-lg bg-black/50 px-4 py-2 text-sm font-semibold text-white hover:bg-black/70"
			>
				🖼️ Open Gallery
			</button>

			<!-- Image Counter -->
			{#if images.length > 1}
				<div class="absolute bottom-4 left-4 rounded-lg bg-black/50 px-3 py-1 text-sm text-white">
					{currentIndex + 1} / {images.length}
				</div>
			{/if}
		</div>

		<!-- Thumbnail Strip -->
		{#if images.length > 1}
			<div class="flex gap-2 overflow-x-auto pb-2">
				{#each images as image, idx}
					<button
						type="button"
						onclick={() => (currentIndex = idx)}
						class="shrink-0 overflow-hidden rounded-lg border-2 transition {currentIndex === idx
							? 'border-blue-600'
							: 'border-transparent hover:border-slate-300'}"
					>
						<img src={image} alt="Thumbnail {idx + 1}" class="h-20 w-32 object-cover" />
					</button>
				{/each}
			</div>
		{/if}
	</div>

	<!-- Fullscreen Modal -->
	{#if isFullscreen}
		<div
			class="fixed inset-0 z-50 flex items-center justify-center bg-black"
			onclick={closeFullscreen}
			onkeydown={(e) => e.key === 'Escape' && closeFullscreen()}
			role="button"
			tabindex="0"
			aria-label="Fullscreen gallery overlay"
		>
			<!-- Close Button -->
			<button
				type="button"
				onclick={closeFullscreen}
				class="absolute right-4 top-4 z-10 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
				aria-label="Close fullscreen"
			>
				<svg class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
				</svg>
			</button>

			<!-- Image Container -->
			<button
				type="button"
				onclick={(e) => e.stopPropagation()}
				class="max-h-screen max-w-screen"
				aria-label="Current image"
			>
				<img
					src={images[currentIndex]}
					alt="{title} - Image {currentIndex + 1}"
					class="max-h-screen max-w-screen object-contain"
				/>
			</button>

			<!-- Navigation -->
			{#if images.length > 1}
				<button
					type="button"
					onclick={(e) => {
						e.stopPropagation();
						prevImage();
					}}
					class="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white hover:bg-white/20"
					aria-label="Previous image"
				>
					<svg class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M15 19l-7-7 7-7"
						/>
					</svg>
				</button>
				<button
					type="button"
					onclick={(e) => {
						e.stopPropagation();
						nextImage();
					}}
					class="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white hover:bg-white/20"
					aria-label="Next image"
				>
					<svg class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
					</svg>
				</button>

				<!-- Counter -->
				<div
					class="absolute bottom-8 left-1/2 -translate-x-1/2 rounded-lg bg-white/10 px-4 py-2 text-white backdrop-blur-sm"
				>
					{currentIndex + 1} / {images.length}
				</div>
			{/if}
		</div>
	{/if}
{:else}
	<div class="flex aspect-video items-center justify-center rounded-lg bg-slate-100 text-slate-400">
		<span>No images available</span>
	</div>
{/if}
