<script>
  // Geteilte Links übernehmen: Bestand-Profil (?p=) oder eigenes Rezept (?r=)
  import Emblem from '../components/Emblem.svelte'
  import { db, newId } from '../lib/store.svelte.js'
  import { route, go } from '../lib/router.svelte.js'
  import { zutat, zutatName } from '../lib/catalog.svelte.js'
  import { unpack } from '../lib/share.js'
  import { joinSync, normalizeCode } from '../lib/sync.svelte.js'

  const syncCode = $derived(normalizeCode(route.query.get('s')))
  let syncErr = $state('')
  async function takeSync() {
    syncErr = ''
    try {
      await joinSync(syncCode)
      go('/bestand')
    } catch (e) {
      syncErr = e?.code === 'permission-denied' ? 'Zugriff verweigert' : e.message || 'Fehlgeschlagen'
    }
  }

  const prof = $derived(route.query.get('p') ? unpack(route.query.get('p')) : null)
  const rec = $derived(route.query.get('r') ? unpack(route.query.get('r')) : null)
  const validItems = $derived((prof?.i ?? []).filter((id) => zutat[id]))

  function takeProfile() {
    const p = { id: newId('p'), name: prof.n || 'Geteiltes Profil', items: validItems }
    db.profiles.push(p)
    db.active = p.id
    go('/bestand')
  }
  function takeRecipe() {
    const r = { ...rec, id: newId('eigen_'), eigen: true }
    db.own.push(r)
    go('/c/' + r.id)
  }
</script>

<main class="page">
  <header><Emblem /></header>
  {#if syncCode}
    <div class="card box stack">
      <span class="section-label">Gemeinsamer Bestand</span>
      {#if db.profiles.some((x) => x.sync === syncCode)}
        <p class="muted">Dieser Bestand ist auf diesem Gerät schon verbunden.</p>
        <a class="btn block" href="#/bestand">Zum Bestand</a>
      {:else}
        <h1>Bestand verbinden</h1>
        <p class="muted">Der Bestand wird als eigenes Profil angelegt und bleibt mit den anderen Geräten abgeglichen: Änderungen an den Zutaten erscheinen überall.</p>
        {#if syncErr}<p class="err" role="alert">{syncErr}</p>{/if}
        <button class="btn solid block" onclick={takeSync}>Verbinden</button>
        <a class="btn block" href="#/">Abbrechen</a>
      {/if}
    </div>
  {:else if prof}
    <div class="card box stack">
      <span class="section-label">Bestand übernehmen</span>
      <h1>{prof.n}</h1>
      <p class="muted">{validItems.length} Zutaten: {validItems.slice(0, 12).map(zutatName).join(', ')}{validItems.length > 12 ? ' …' : ''}</p>
      <button class="btn solid block" onclick={takeProfile}>Als neues Profil speichern</button>
      <a class="btn block" href="#/">Abbrechen</a>
    </div>
  {:else if rec?.name}
    <div class="card box stack">
      <span class="section-label">Rezept übernehmen</span>
      <h1>{rec.name}</h1>
      <p class="muted">{(rec.zutaten ?? []).filter((l) => l.rolle === 'zutat').map((l) => zutatName(l.zutat)).join(', ')}</p>
      <button class="btn solid block" onclick={takeRecipe}>Zu meinen Cocktails</button>
      <a class="btn block" href="#/">Abbrechen</a>
    </div>
  {:else}
    <p class="empty">Dieser Link ist unvollständig.<br /><a class="btn" href="#/">Zur App</a></p>
  {/if}
</main>

<style>
  header { display: flex; justify-content: center; margin: 20px 0; }
  .box { padding: 20px; }
  h1 { font-family: var(--serif); font-size: 28px; }
  p { margin: 0; line-height: 1.5; }
  .err { color: var(--warn); }
</style>
