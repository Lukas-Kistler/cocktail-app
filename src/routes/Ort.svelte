<script>
  // Live-Karte für einen Ort: zeigt immer, was mit dem Bestand gerade mixbar ist.
  // Fester Link, z. B. als QR-Code ausgedruckt oder auf einem NFC-Sticker.
  import { untrack } from 'svelte'
  import { doc, getDoc } from 'firebase/firestore/lite'
  import Emblem from '../components/Emblem.svelte'
  import MenuList from '../components/MenuList.svelte'
  import { fs } from '../lib/firebase.js'
  import { recipes, status } from '../lib/catalog.svelte.js'

  let { id } = $props()
  const CACHE = 'cocktail-ort-' + id
  let card = $state(JSON.parse(localStorage.getItem(CACHE) ?? 'null'))
  let state = $state('busy')
  let alkfrei = $state(false)

  async function load() {
    if (!navigator.onLine) { state = 'offline'; return }
    try {
      const s = await getDoc(doc(fs(), 'cards', id))
      if (s.exists()) {
        card = s.data()
        localStorage.setItem(CACHE, JSON.stringify(card))
        state = 'ok'
      } else state = 'missing'
    } catch (e) {
      console.error(e)
      state = 'error'
    }
  }
  $effect(() => {
    untrack(load)
    const onVis = () => document.visibilityState === 'visible' && load()
    document.addEventListener('visibilitychange', onVis)
    const t = setInterval(onVis, 60000)
    return () => { document.removeEventListener('visibilitychange', onVis); clearInterval(t) }
  })

  const have = $derived(new Set(card?.items ?? []))
  const all = $derived(card ? recipes.all.filter((r) => !r.eigen && status(r, have).mixbar) : [])
  const list = $derived(all.filter((r) => !alkfrei || !r.alkoholisch))
</script>

<main class="page karte">
  <header>
    <Emblem width={130} />
    <h1 class="title">Cocktails</h1>
    {#if card?.name}<span class="tags event">{card.name}</span>{/if}
    {#if card}<span class="eyebrow">{all.length} heute mixbar</span>{/if}
  </header>

  {#if !card}
    <p class="empty">{state === 'busy' ? 'Karte wird geladen …' : state === 'offline' ? 'Keine Internetverbindung.' : 'Diese Karte gibt es nicht.'}</p>
  {:else}
    <div class="chips bar">
      <button class="chip" class:on={!alkfrei} onclick={() => (alkfrei = false)}>Alle</button>
      <button class="chip" class:on={alkfrei} onclick={() => (alkfrei = true)}>Alkoholfrei</button>
    </div>
    {#if list.length}
      <MenuList {list} href={(r) => `#/gast/${r.id}?o=${id}`} />
      <p class="muted hint">Tippe auf einen Cocktail, um ihn zu bewerten.</p>
    {:else}
      <p class="empty">Gerade nichts {alkfrei ? 'Alkoholfreies ' : ''}mixbar.</p>
    {/if}
    {#if state === 'offline'}<p class="muted hint">Offline: Stand vom letzten Laden.</p>{/if}
  {/if}
  <a class="home muted" href="#/">Zur App</a>
</main>

<style>
  .karte { padding-bottom: calc(40px + var(--safe-b)); }
  header { display: flex; flex-direction: column; align-items: center; gap: 4px; margin: 24px 0 22px; }
  .event { font-size: 18px; }
  .bar { justify-content: center; margin-bottom: 24px; }
  .hint { text-align: center; font-size: 12px; margin-top: 30px; }
  .home { display: block; text-align: center; margin-top: 16px; font-size: 12px; text-decoration: underline; }
</style>
