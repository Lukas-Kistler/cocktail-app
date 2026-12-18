<script>
  import { registerSW } from 'virtual:pwa-register'
  import { route } from './lib/router.svelte.js'
  import { db } from './lib/store.svelte.js'
  import './lib/sync.svelte.js'
  import TabBar from './components/TabBar.svelte'
  import List from './routes/List.svelte'
  import Detail from './routes/Detail.svelte'
  import Bestand from './routes/Bestand.svelte'
  import Party from './routes/Party.svelte'
  import Karte from './routes/Karte.svelte'
  import Favoriten from './routes/Favoriten.svelte'
  import Import from './routes/Import.svelte'
  import Settings from './routes/Settings.svelte'
  import Editor from './routes/Editor.svelte'
  import Ort from './routes/Ort.svelte'
  import Gast from './routes/Gast.svelte'

  // Dark Mode: folgt dem Gerät, außer es ist fest eingestellt
  const mq = matchMedia('(prefers-color-scheme: light)')
  let sysLight = $state(mq.matches)
  mq.addEventListener('change', (e) => (sysLight = e.matches))
  const light = $derived(db.theme === 'light' || (db.theme === 'system' && sysLight))
  $effect(() => {
    document.documentElement.classList.toggle('light', light)
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', light ? '#f7f3ec' : '#161616')
  })

  let updateReady = $state(false)
  const updateSW = registerSW({ onNeedRefresh: () => (updateReady = true) })

  const p = $derived(route.parts)
  const tab = $derived(
    p[0] === 'bestand' ? 'bestand' : p[0] === 'party' ? 'party' : p[0] === 'favoriten' ? 'favoriten' : p[0] === undefined ? 'cocktails' : null
  )
</script>

{#if p[0] === 'c' && p[1]}
  {#key p[1]}<Detail id={p[1]} />{/key}
{:else if p[0] === 'bestand'}
  <Bestand />
{:else if p[0] === 'party'}
  <Party />
{:else if p[0] === 'karte'}
  <Karte />
{:else if p[0] === 'ort' && p[1]}
  {#key p[1]}<Ort id={p[1]} />{/key}
{:else if p[0] === 'gast' && p[1]}
  {#key p[1]}<Gast id={p[1]} />{/key}
{:else if p[0] === 'favoriten'}
  <Favoriten />
{:else if p[0] === 'import'}
  <Import />
{:else if p[0] === 'einstellungen'}
  <Settings />
{:else if p[0] === 'neu' || p[0] === 'bearbeiten'}
  {#key p.join('/')}<Editor id={p[1]} basis={route.query.get('von') ?? undefined} />{/key}
{:else}
  <List />
{/if}

{#if tab}<TabBar current={tab} />{/if}

{#if updateReady}
  <div class="update" role="status">
    <span>Neue Version verfügbar</span>
    <button class="btn solid" onclick={() => updateSW(true)}>Neu laden</button>
  </div>
{/if}

<style>
  .update {
    position: fixed; left: 12px; right: 12px; bottom: calc(86px + var(--safe-b)); z-index: 20;
    max-width: 520px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 12px;
    padding: 10px 10px 10px 16px; border-radius: 16px; background: var(--card); border: 1px solid var(--gold);
  }
</style>
