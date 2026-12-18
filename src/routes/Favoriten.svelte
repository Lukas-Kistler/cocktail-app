<script>
  import CocktailCard from '../components/CocktailCard.svelte'
  import Thumb from '../components/Thumb.svelte'
  import { db } from '../lib/store.svelte.js'
  import { recipes } from '../lib/catalog.svelte.js'

  const favs = $derived(db.favs.map((id) => recipes.get(id)).filter(Boolean))
  const recent = $derived(db.recent.map((x) => ({ ...x, r: recipes.get(x.id) })).filter((x) => x.r).slice(0, 10))
  const when = (t) => {
    const d = Math.floor((Date.now() - t) / 86400000)
    return d === 0 ? 'heute' : d === 1 ? 'gestern' : `vor ${d} Tagen`
  }
</script>

<main class="page">
  <header>
    <span class="eyebrow">{favs.length} gespeichert</span>
    <h1 class="title">Favoriten</h1>
  </header>

  {#if recent.length}
    <h2 class="section-label">Zuletzt gemixt</h2>
    <div class="recent">
      {#each recent as x (x.id)}
        <a href="#/c/{x.id}">
          <span class="img"><Thumb id={x.id} /></span>
          <span class="name">{x.r.name}</span>
          <span class="muted small">{when(x.t)}</span>
        </a>
      {/each}
    </div>
  {/if}

  <h2 class="section-label">Favoriten</h2>
  <div class="stack">
    {#each favs as r (r.id)}
      <CocktailCard {r} />
    {:else}
      <p class="empty">Noch keine Favoriten.<br />Tippe auf das Herz bei einem Cocktail.</p>
    {/each}
  </div>
</main>

<style>
  header { display: flex; flex-direction: column; align-items: center; margin: 12px 0 22px; }
  h2 { display: block; margin: 8px 0 12px; }
  .recent { display: flex; gap: 12px; overflow-x: auto; padding-bottom: 10px; margin-bottom: 20px; scrollbar-width: none; }
  .recent a { width: 96px; flex-shrink: 0; display: flex; flex-direction: column; gap: 5px; }
  .img { width: 96px; height: 120px; }
  .name { font-size: 12px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; line-height: 1.3; }
  .small { font-size: 11px; }
</style>
