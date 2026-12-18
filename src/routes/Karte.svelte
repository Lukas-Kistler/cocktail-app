<script>
  // Party-Karte für Gäste: ansehen, antippen, bewerten. Keine Mengen, keine Bestellung.
  import Emblem from '../components/Emblem.svelte'
  import MenuList from '../components/MenuList.svelte'
  import { route } from '../lib/router.svelte.js'
  import { recipes } from '../lib/catalog.svelte.js'
  import { unpack } from '../lib/share.js'

  const k = $derived(route.query.get('k') ?? '')
  const data = $derived(unpack(k) ?? { t: '', c: [] })
  const list = $derived((data.c ?? []).map((id) => recipes.get(id)).filter(Boolean))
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
    <MenuList {list} href={(r) => `#/gast/${r.id}?k=${k}`} />
    <p class="muted hint">Tippe auf einen Cocktail, um ihn zu bewerten.</p>
  {/if}
  <a class="home muted" href="#/">Zur App</a>
</main>

<style>
  .karte { padding-bottom: calc(40px + var(--safe-b)); }
  header { display: flex; flex-direction: column; align-items: center; gap: 4px; margin: 24px 0 30px; }
  .event { font-size: 18px; }
  .hint { text-align: center; font-size: 12px; margin-top: 30px; }
  .home { display: block; text-align: center; margin-top: 16px; font-size: 12px; text-decoration: underline; }
</style>
