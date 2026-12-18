<script>
  import Emblem from '../components/Emblem.svelte'
  import Icon from '../components/Icon.svelte'
  import CocktailCard from '../components/CocktailCard.svelte'
  import Sheet from '../components/Sheet.svelte'
  import { db } from '../lib/store.svelte.js'
  import { go } from '../lib/router.svelte.js'
  import { recipes, bestand, passesFilters, matchesSearch, BASEN, SCHWIERIGKEIT } from '../lib/catalog.svelte.js'

  let q = $state('')
  let filterOpen = $state(false)
  const f = db.filters

  const list = $derived(recipes.all.filter((r) => passesFilters(r, f) && matchesSearch(r, q)))
  const activeCount = $derived((f.alkfrei ? 1 : 0) + (f.maxSchw < 3 ? 1 : 0) + f.ohne.length)

  function toggleOhne(b) {
    const i = f.ohne.indexOf(b)
    if (i >= 0) f.ohne.splice(i, 1)
    else f.ohne.push(b)
  }
  function surprise() {
    if (!list.length) return
    go('/c/' + list[Math.floor(Math.random() * list.length)].id)
  }
</script>

<main class="page">
  <header>
    <a class="icon-btn corner" href="#/einstellungen" aria-label="Einstellungen"><Icon name="gear" /></a>
    <Emblem />
    <h1 class="title">Cocktails</h1>
    <span class="eyebrow">
      {#if bestand.empty}{recipes.all.length} Rezepte{:else}{bestand.mixbarCount} von {recipes.all.length} mixbar{/if}
    </span>
  </header>

  <label class="search">
    <Icon name="search" size={17} />
    <span class="sr">Suche</span>
    <input type="search" placeholder="Cocktail oder Zutat suchen" bind:value={q} />
  </label>

  <div class="chips bar">
    {#if !bestand.empty}
      <button class="chip" class:on={f.nurMixbar} aria-pressed={f.nurMixbar} onclick={() => (f.nurMixbar = !f.nurMixbar)}>Nur mixbar</button>
    {/if}
    <button class="chip" class:on={activeCount > 0} onclick={() => (filterOpen = true)}>
      <Icon name="filter" size={14} /> Filter{activeCount ? ` · ${activeCount}` : ''}
    </button>
    <button class="chip" class:on={f.alkfrei} aria-pressed={f.alkfrei} onclick={() => (f.alkfrei = !f.alkfrei)}>Alkoholfrei</button>
    {#each f.ohne as b}
      <button class="chip" onclick={() => toggleOhne(b)} aria-label="Filter ohne {b} entfernen">Ohne {b} ×</button>
    {/each}
    <button class="chip" onclick={surprise}><Icon name="shuffle" size={14} /> Überrasch mich</button>
  </div>

  <div class="stack">
    {#each list as r (r.id)}
      <CocktailCard {r} />
    {:else}
      <p class="empty">Keine Cocktails gefunden.<br />Suche oder Filter anpassen.</p>
    {/each}
    <a class="btn block" href="#/neu">Eigenen Cocktail anlegen</a>
  </div>
</main>

<Sheet bind:open={filterOpen} title="Filter">
  <div class="stack">
    <span class="eyebrow">Ausstattung</span>
    <div class="chips wrap">
      {#each [1, 2, 3] as s}
        <button class="chip" class:on={f.maxSchw === s} onclick={() => (f.maxSchw = s)}>
          {s === 3 ? 'Alles' : 'Bis ' + SCHWIERIGKEIT[s]}
        </button>
      {/each}
    </div>
    <span class="eyebrow">Alkohol</span>
    <div class="chips wrap">
      <button class="chip" class:on={!f.alkfrei} onclick={() => (f.alkfrei = false)}>Alle</button>
      <button class="chip" class:on={f.alkfrei} onclick={() => (f.alkfrei = true)}>Nur alkoholfrei</button>
    </div>
    <span class="eyebrow">Ohne</span>
    <div class="chips wrap">
      {#each BASEN as b}
        <button class="chip" class:on={f.ohne.includes(b)} aria-pressed={f.ohne.includes(b)} onclick={() => toggleOhne(b)}>{b}</button>
      {/each}
    </div>
    <div class="row">
      <button class="btn" onclick={() => { f.alkfrei = false; f.maxSchw = 3; f.ohne.length = 0 }}>Zurücksetzen</button>
      <button class="btn solid spacer" onclick={() => (filterOpen = false)}>{list.length} anzeigen</button>
    </div>
  </div>
</Sheet>

<style>
  header { position: relative; display: flex; flex-direction: column; align-items: center; gap: 2px; margin: 12px 0 18px; }
  .corner { position: absolute; right: -10px; top: -14px; color: var(--muted); }
  .bar { margin: 14px 0; }
  .wrap { flex-wrap: wrap; overflow: visible; }
</style>
