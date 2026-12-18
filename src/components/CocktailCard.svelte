<script>
  import Thumb from './Thumb.svelte'
  import Icon from './Icon.svelte'
  import { db, toggleFav } from '../lib/store.svelte.js'
  import { bestand, recipes, zutatName } from '../lib/catalog.svelte.js'

  let { r } = $props()
  const fav = $derived(db.favs.includes(r.id))
  const st = $derived(bestand.status(r.id))
  const nVar = $derived(recipes.variantsOf(r.id).length)
  const base = $derived(r.variante_von ? recipes.get(r.variante_von) : null)
</script>

<div class="card c">
  <a class="link" href="#/c/{r.id}" aria-label={r.name}></a>
  <div class="img"><Thumb id={r.id} /></div>
  <div class="body">
    <div class="top">
      <span class="name">{r.name}</span>
      <button class="fav" class:on={fav} aria-label={fav ? 'Aus Favoriten entfernen' : 'Zu Favoriten'} aria-pressed={fav} onclick={() => toggleFav(r.id)}>
        <Icon name="heart" size={19} fill={fav} />
      </button>
    </div>
    <span class="meta">
      {r.alkoholisch ? r.basis : 'Alkoholfrei'}
      <span class="dots" aria-label="Aufwand {r.schwierigkeit} von 3">
        {#each [1, 2, 3] as i}<span class:on={i <= r.schwierigkeit}></span>{/each}
      </span>
      {#if r.eigen}<span class="own">Eigene</span>{/if}
    </span>
    <span class="tags">{r.geschmack?.join(' · ')}</span>
    <span class="foot">
      {#if !bestand.empty && st}
        {#if st.mixbar}<span class="ok">mixbar</span>
        {:else if st.missing.length === 1}<span class="warn">fehlt: {zutatName(st.missing[0])}</span>
        {:else}<span class="muted">{st.missing.length} Zutaten fehlen</span>{/if}
      {/if}
      {#if nVar}<span class="gold">{nVar} {nVar === 1 ? 'Variante' : 'Varianten'}</span>
      {:else if base}<span class="muted">Variante von {base.name}</span>{/if}
    </span>
  </div>
</div>

<style>
  .c { position: relative; display: flex; gap: 14px; padding: 10px; }
  .link { position: absolute; inset: 0; border-radius: 20px; z-index: 0; }
  .img { width: 104px; height: 140px; flex-shrink: 0; }
  .body { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 7px; padding: 6px 2px 4px 0; pointer-events: none; }
  .top { display: flex; justify-content: space-between; gap: 6px; align-items: flex-start; }
  .name { font-size: 15px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; line-height: 1.25; }
  .fav { pointer-events: auto; position: relative; z-index: 1; color: var(--gold); width: 40px; height: 40px; margin: -10px -8px 0 0; display: flex; align-items: center; justify-content: center; }
  .meta { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--muted); }
  .dots { display: inline-flex; gap: 3px; }
  .dots span { width: 6px; height: 6px; border-radius: 3px; background: var(--line); }
  .dots span.on { background: var(--gold); }
  .own { border: 1px solid var(--gold); color: var(--gold); border-radius: 6px; padding: 1px 6px; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: .08em; }
  .tags { font-size: 14px; line-height: 1.4; }
  .foot { margin-top: auto; display: flex; flex-wrap: wrap; gap: 4px 12px; font-size: 12px; font-weight: 600; }
  .ok, .gold { color: var(--gold); }
  .warn { color: var(--warn); }
</style>
