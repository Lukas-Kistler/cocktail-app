<script>
  import Icon from './Icon.svelte'
  let { open = $bindable(false), title, children } = $props()
  let dlg = $state()
  $effect(() => {
    if (!dlg) return
    if (open && !dlg.open) dlg.showModal()
    if (!open && dlg.open) dlg.close()
  })
</script>

<dialog bind:this={dlg} onclose={() => (open = false)} onclick={(e) => e.target === dlg && (open = false)} aria-label={title}>
  <div class="inner">
    <div class="head">
      <span class="section-label">{title}</span>
      <button class="icon-btn" aria-label="Schließen" onclick={() => (open = false)}><Icon name="close" /></button>
    </div>
    {#if open}{@render children()}{/if}
  </div>
</dialog>

<style>
  dialog {
    border: 1px solid var(--line); border-radius: 22px 22px 0 0; padding: 0;
    width: 100%; max-width: 560px; margin: auto auto 0; max-height: 88vh;
    background: var(--bg); color: var(--text);
  }
  dialog::backdrop { background: rgba(0, 0, 0, .6); }
  .inner { padding: 10px 20px calc(24px + var(--safe-b)); display: flex; flex-direction: column; gap: 16px; }
  .head { display: flex; align-items: center; justify-content: space-between; margin-right: -10px; }
  @media (min-width: 600px) { dialog { border-radius: 22px; margin: auto; } }
</style>
