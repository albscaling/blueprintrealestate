<script>
	let { media = [], title = '' } = $props();

	let currentIndex = $state(0);
	let isFullscreen = $state(false);
	
	// Detect media type from URL
	const mediaItems = $derived(media.map(url => {
		// Check if URL contains video extensions or video folder
		const isVideo = url.includes('/videos/') || 
			/\.(mp4|webm|ogg|mov|avi|mkv)(\?|$)/i.test(url);
		return { 
			type: isVideo ? 'video' : 'image', 
			url 
		};
	}));
	
	const currentItem = $derived(mediaItems[currentIndex]);

	function nextMedia() {
		currentIndex = (currentIndex + 1) % mediaItems.length;
	}

	function prevMedia() {
		currentIndex = (currentIndex - 1 + mediaItems.length) % mediaItems.length;
	}

	function goToMedia(index) {
		currentIndex = index;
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
		if (event.key === 'ArrowLeft') prevMedia();
		if (event.key === 'ArrowRight') nextMedia();
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if mediaItems.length > 0}
	<!-- Media Gallery -->
	<div class="space-y-4">
		<!-- Main Media Display -->
		<div class="relative aspect-video overflow-hidden rounded-lg bg-slate-100">
			{#if currentItem.type === 'image'}
				<!-- svelte-ignore a11y_no_noninteractive_element_to_interactive_role -->
				<img
					src={currentItem.url}
					alt="{title} - Image {currentIndex + 1}"
					class="h-full w-full object-cover cursor-pointer"
					onclick={openFullscreen}
					role="button"
					tabindex="0"
					onkeydown={(e) => e.key === 'Enter' && openFullscreen()}
				/>
			{:else}
				<video
					src={currentItem.url}
					controls
					class="h-full w-full object-cover"
					preload="metadata"
				>
					<track kind="captions" />
				</video>
			{/if}

			<!-- Navigation Arrows (if multiple media items) -->
			{#if mediaItems.length > 1}
				<button
					type="button"
					onclick={prevMedia}
					class="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white hover:bg-black/70"
					aria-label="Previous media"
				>
					<svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
					</svg>
				</button>
				<button
					type="button"
					onclick={nextMedia}
					class="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white hover:bg-black/70"
					aria-label="Next media"
				>
					<svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
					</svg>
				</button>
			{/if}

			<!-- Media Counter -->
			<div class="absolute bottom-4 right-4 rounded-full bg-black/50 px-3 py-1 text-sm text-white">
				{currentIndex + 1} / {mediaItems.length}
			</div>

			<!-- Fullscreen Button -->
			<button
				type="button"
				onclick={openFullscreen}
				class="absolute bottom-4 left-4 rounded-full bg-black/50 p-2 text-white hover:bg-black/70"
				aria-label="View fullscreen"
			>
				<svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
				</svg>
			</button>
		</div>

		<!-- Thumbnail Grid -->
		{#if mediaItems.length > 1}
			<div class="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
				{#each mediaItems as item, idx}
					<button
						type="button"
						onclick={() => goToMedia(idx)}
						class="relative aspect-square overflow-hidden rounded-lg border-2 transition-all {currentIndex === idx
							? 'border-blue-600 ring-2 ring-blue-600 ring-offset-2'
							: 'border-slate-200 hover:border-slate-400'}"
					>
						{#if item.type === 'image'}
							<img
								src={item.url}
								alt="{title} thumbnail {idx + 1}"
								class="h-full w-full object-cover"
							/>
						{:else}
							<video
								src={item.url}
								class="h-full w-full object-cover pointer-events-none"
								preload="metadata"
							>
								<track kind="captions" />
							</video>
							<div class="absolute inset-0 flex items-center justify-center bg-black/30">
								<svg class="h-8 w-8 text-white" fill="currentColor" viewBox="0 0 20 20">
									<path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
								</svg>
							</div>
						{/if}
					</button>
				{/each}
			</div>
		{/if}
	</div>

	<!-- Fullscreen Modal (for both images and videos) -->
	{#if isFullscreen}
		<div
			class="fixed inset-0 z-50 flex items-center justify-center bg-black/95"
			onclick={closeFullscreen}
			onkeydown={(e) => e.key === 'Enter' && closeFullscreen()}
			role="dialog"
			aria-modal="true"
			tabindex="-1"
		>
			<button
				type="button"
				onclick={closeFullscreen}
				class="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 z-10"
				aria-label="Close fullscreen"
			>
				<svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
				</svg>
			</button>

			{#if currentItem.type === 'image'}
				<img
					src={currentItem.url}
					alt="{title} - Full size"
					class="max-h-[90vh] max-w-[90vw] object-contain"
					onclick={(e) => e.stopPropagation()}
					role="presentation"
				/>
			{:else}
				<video
					src={currentItem.url}
					controls
					class="max-h-[90vh] max-w-[90vw]"
					onclick={(e) => e.stopPropagation()}
					preload="metadata"
				>
					<track kind="captions" />
				</video>
			{/if}

			{#if mediaItems.length > 1}
				<button
					type="button"
					onclick={(e) => {
						e.stopPropagation();
						prevMedia();
					}}
					class="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white hover:bg-white/20"
					aria-label="Previous media"
				>
					<svg class="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
					</svg>
				</button>
				<button
					type="button"
					onclick={(e) => {
						e.stopPropagation();
						nextMedia();
					}}
					class="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white hover:bg-white/20"
					aria-label="Next media"
				>
					<svg class="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
					</svg>
				</button>
			{/if}
		</div>
	{/if}
{/if}
