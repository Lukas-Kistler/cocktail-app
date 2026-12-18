<script>
  import { qrSvg, shareOrCopy } from '../lib/share.js'
  let { url, title, hint = '' } = $props()
  let msg = $state('')
  const svg = $derived(qrSvg(url))
  async function share() {
    const r = await shareOrCopy(url, title)
    msg = r === 'kopiert' ? 'Link kopiert' : ''
  }
</script>

<div class="stack">
  <div class="qr">{@html svg}</div>
  {#if hint}<p class="muted hint">{hint}</p>{/if}
  <button class="btn solid block" onclick={share}>Link teilen</button>
  {#if msg}<p class="muted hint" role="status">{msg}</p>{/if}
</div>

<style>
  .qr { background: #fff; border-radius: 16px; padding: 14px; width: min(260px, 80%); margin: 0 auto; }
  .qr :global(svg) { display: block; width: 100%; height: auto; }
  .hint { text-align: center; margin: 0; line-height: 1.5; }
</style>
