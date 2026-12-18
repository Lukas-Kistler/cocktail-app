<script>
  // Party-Karte für Gäste: nur ansehen, keine Mengen, keine Bestellung.
  import Emblem from '../components/Emblem.svelte'
  import Thumb from '../components/Thumb.svelte'
  import { route } from '../lib/router.svelte.js'
  import { recipes, zutatName } from '../lib/catalog.svelte.js'
  import { unpack } from '../lib/share.js'

  const data = $derived(unpack(route.query.get('k') ?? '') ?? { t: '', c: [] })
  const list = $derived((data.c ?? []).map((id) => recipes.get(id)).filter(Boolean))
  const kurz = (r) => r.zutaten.filter((l) => l.rolle === 'zutat' && l.wesentlich).map((l) => zutatName(l.zutat)).join(', ')
</script>

<main class="page karte">
  <header>
    <Emblem width={130} />
    <h1 class="title">Cocktails</h1>
    {#if data.t}<span class="tags event">{data.t}</span>{/if}
  </header>

  {#if !list.length}
    <p class="empty">Diese Karte ist leer oder der Link ist unvollständig.</p>
  {:else}
    <div class="items">
      {#each list as r (r.id)}
        <article>
          <div class="img"><Thumb id={r.id} radius={16} alt={r.name} /></div>
          <div class="txt">
            <h2>{r.name}</h2>
            <span class="tags">{r.geschmack?.join(' · ')}</span>
            <span class="ing">{kurz(r)}</span>
            {#if !r.alkoholisch}<span class="af">alkoholfrei</span>{/if}
          </div>
        </article>
      {/each}
    </div>
  {/if}
  <a class="home muted" href="#/">Zur App</a>
</main>

<style>
  .karte { padding-bottom: calc(40px + var(--safe-b)); }
  header { display: flex; flex-direction: column; align-items: center; gap: 4px; margin: 24px 0 30px; }
  .event { font-size: 18px; }
  .items { display: flex; flex-direction: column; gap: 22px; }
  article { display: flex; gap: 16px; align-items: center; }
  .img { width: 92px; height: 120px; flex-shrink: 0; }
  .txt { display: flex; flex-direction: column; gap: 5px; }
  h2 { font-family: var(--serif); font-size: 21px; letter-spacing: .04em; }
  .tags { font-size: 14px; }
  .ing { font-size: 12px; color: var(--muted); line-height: 1.5; }
  .af { align-self: flex-start; font-size: 10px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: var(--gold); border: 1px solid var(--gold); border-radius: 6px; padding: 2px 7px; }
  .home { display: block; text-align: center; margin-top: 40px; font-size: 12px; text-decoration: underline; }
</style>
