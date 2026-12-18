<script>
  // Cocktail-Ansicht für Gäste (von der Karte aus): ohne Mengen, mit Bewertung und Kommentar.
  import Thumb from '../components/Thumb.svelte'
  import Icon from '../components/Icon.svelte'
  import Reviews from '../components/Reviews.svelte'
  import { route } from '../lib/router.svelte.js'
  import { recipes, zutatName } from '../lib/catalog.svelte.js'

  let { id } = $props()
  const r = $derived(recipes.get(id))
  const backHref = $derived(route.query.get('o') ? '#/ort/' + route.query.get('o') : '#/karte?k=' + (route.query.get('k') ?? ''))
  const zutaten = $derived(r ? r.zutaten.filter((l) => l.rolle === 'zutat' && l.wesentlich).map((l) => zutatName(l.zutat)) : [])
  const deko = $derived(r ? r.zutaten.filter((l) => l.rolle !== 'zutat').map((l) => zutatName(l.zutat)) : [])
</script>

{#if !r}
  <main class="page"><p class="empty">Diesen Cocktail gibt es nicht.<br /><a class="btn" href={backHref}>Zur Karte</a></p></main>
{:else}
  <main class="detail">
    <div class="hero">
      <Thumb id={r.id} size={900} radius={0} alt={r.name} />
      <a class="round" href={backHref} aria-label="Zurück zur Karte"><Icon name="back" /></a>
    </div>
    <div class="content">
      <div class="intro">
        <span class="eyebrow">{r.alkoholisch ? r.basis : 'Alkoholfrei'} · {r.glas}</span>
        <h1>{r.name}</h1>
        <span class="tags big">{r.geschmack?.join(' · ')}</span>
      </div>
      <section class="card box">
        <span class="section-label">Zutaten</span>
        <p>{zutaten.join(', ')}</p>
        {#if deko.length}<p class="muted small">Deko: {deko.join(', ')}</p>{/if}
      </section>
      <Reviews {id} />
      <a class="btn block" href={backHref}>Zurück zur Karte</a>
    </div>
  </main>
{/if}

<style>
  .detail { max-width: 560px; margin: 0 auto; padding-bottom: calc(40px + var(--safe-b)); }
  .hero { position: relative; height: min(56vh, 480px); }
  .hero :global(.thumb) { border-radius: 0 0 28px 28px !important; }
  .round {
    position: absolute; top: calc(14px + var(--safe-t)); left: 16px; width: 44px; height: 44px; border-radius: 22px;
    background: rgba(22, 22, 22, .55); backdrop-filter: blur(8px); color: #f3eee4;
    display: flex; align-items: center; justify-content: center;
  }
  .content { padding: 0 20px; display: flex; flex-direction: column; gap: 16px; }
  .intro { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 6px; margin-top: 20px; }
  h1 { font-family: var(--serif); font-size: 34px; font-weight: 500; letter-spacing: .04em; line-height: 1.15; }
  .big { font-size: 16px; }
  .box { padding: 16px; display: flex; flex-direction: column; gap: 8px; }
  p { margin: 0; line-height: 1.5; }
  .small { font-size: 12px; }
</style>
