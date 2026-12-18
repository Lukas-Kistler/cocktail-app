<script>
  import { hasImage } from '../lib/catalog.svelte.js'
  let { id, size = 400, radius = 14, alt = '' } = $props()
  let failed = $state(false)
  const show = $derived(hasImage(id) && !failed)
</script>

<div class="thumb" style:border-radius="{radius}px">
  {#if show}
    <img src="img/{id}-{size}.webp" {alt} loading="lazy" decoding="async" onerror={() => (failed = true)} />
  {:else}
    <svg class="ph" viewBox="0 0 120 60" role="img" aria-label="Noch kein Bild" fill="none" stroke="var(--gold)" stroke-linecap="round" stroke-opacity=".75">
      <path d="M44 18 H76 Q72 34 60 36 Q48 34 44 18 Z" stroke-width="1.3" />
      <path d="M47 22 H73" stroke-width=".7" />
      <path d="M60 36 V50 M51 52 H69" stroke-width="1.3" />
      <circle cx="70" cy="15" r="3.2" stroke-width="1.1" />
      <path d="M70 15 L76 6" stroke-width="1" />
    </svg>
  {/if}
</div>

<style>
  .thumb {
    width: 100%; height: 100%; overflow: hidden; position: relative;
    background: radial-gradient(ellipse at 50% 38%, var(--ph-a) 0%, var(--ph-b) 60%, var(--ph-c) 100%);
    display: flex; align-items: center; justify-content: center;
  }
  img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .ph { width: 70%; max-width: 160px; }
</style>
