<script>
  import Icon from '../components/Icon.svelte'
  import { db, exportAll, importAll } from '../lib/store.svelte.js'
  import { back } from '../lib/router.svelte.js'
  import { recipes, hasImage } from '../lib/catalog.svelte.js'
  import data from '../data/cocktails.json'
  import Sheet from '../components/Sheet.svelte'
  import ShareBox from '../components/ShareBox.svelte'
  import { sync, setupSync, joinSync, stopSync, syncNow, syncLink } from '../lib/sync.svelte.js'

  let codeOpen = $state(false)
  let joinOpen = $state(false)
  let joinCode = $state('')
  let syncMsg = $state('')
  const lastText = $derived(sync.last ? new Date(sync.last).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '')
  const statusText = $derived(
    sync.status === 'busy' ? 'Wird abgeglichen …' :
    sync.status === 'error' ? sync.error :
    sync.status === 'offline' ? 'Offline, wird später abgeglichen' :
    lastText ? 'Zuletzt abgeglichen: ' + lastText : ''
  )
  async function join() {
    syncMsg = ''
    try {
      await joinSync(joinCode)
      joinOpen = false
      joinCode = ''
    } catch (e) {
      syncMsg = e?.code === 'permission-denied' ? 'Zugriff verweigert' : e.message || 'Fehlgeschlagen'
    }
  }
  function stop() {
    if (confirm('Abgleich auf diesem Gerät beenden? Die Daten bleiben hier gespeichert.')) stopSync()
  }

  let msg = $state('')
  let busy = $state(false)
  const withImg = recipes.all.filter((r) => hasImage(r.id))

  function download() {
    const blob = new Blob([exportAll()], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `cocktails-sicherung-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }
  async function upload(e) {
    const file = e.currentTarget.files?.[0]
    if (!file) return
    try {
      importAll(await file.text())
      msg = 'Sicherung wiederhergestellt'
    } catch {
      msg = 'Datei konnte nicht gelesen werden'
    }
  }
  async function cacheImages() {
    busy = true
    const urls = withImg.flatMap((r) => [`img/${r.id}-400.webp`, `img/${r.id}-900.webp`])
    let ok = 0
    for (const u of urls) {
      try { await fetch(u); ok++ } catch { /* offline */ }
      msg = `Bilder werden gespeichert: ${ok} von ${urls.length}`
    }
    db.imagesOffline = true
    msg = `${ok} Bilddateien offline gespeichert`
    busy = false
  }
</script>

<main class="page">
  <div class="row top">
    <button class="icon-btn" aria-label="Zurück" onclick={() => back('/')}><Icon name="back" /></button>
    <h1 class="title">Einstellungen</h1>
    <span class="icon-btn"></span>
  </div>

  <section class="stack">
    <span class="section-label">Darstellung</span>
    <div class="chips">
      {#each [['dark', 'Dunkel'], ['light', 'Hell'], ['system', 'Wie Gerät']] as [v, l]}
        <button class="chip" class:on={db.theme === v} onclick={() => (db.theme = v)}>{l}</button>
      {/each}
    </div>
  </section>

  <section class="stack">
    <span class="section-label">Geräte abgleichen</span>
    {#if sync.code}
      <p class="muted">Bestand, Favoriten, Bewertungen, eigene Cocktails und Party-Auswahl werden automatisch mit allen Geräten abgeglichen, die diesen Code nutzen.</p>
      {#if statusText}<p class="status" class:err={sync.status === 'error'} role="status">{statusText}</p>{/if}
      <button class="btn solid block" onclick={() => (codeOpen = true)}>Weiteres Gerät verbinden</button>
      <div class="row">
        <button class="btn spacer" disabled={sync.status === 'busy'} onclick={syncNow}>Jetzt abgleichen</button>
        <button class="btn spacer" onclick={stop}>Beenden</button>
      </div>
    {:else}
      <p class="muted">Gleiche deine Daten zwischen mehreren Geräten ab, z. B. Handy und Tablet. Kein Konto nötig, nur ein Code.</p>
      <button class="btn solid block" onclick={setupSync}>Abgleich einrichten</button>
      <button class="btn block" onclick={() => (joinOpen = true)}>Ich habe schon einen Code</button>
      {#if sync.status === 'error'}<p class="status err" role="status">{sync.error}</p>{/if}
    {/if}
  </section>

  <section class="stack">
    <span class="section-label">Bilder offline</span>
    <p class="muted">Angesehene Bilder werden automatisch gespeichert. Hier kannst du alle {withImg.length} vorhandenen Bilder auf einmal laden.</p>
    <button class="btn block" disabled={busy || !withImg.length} onclick={cacheImages}>Alle Bilder speichern</button>
  </section>

  <section class="stack">
    <span class="section-label">Sicherung</span>
    <p class="muted">Bestand, Favoriten und eigene Cocktails liegen nur auf diesem Gerät. Eine Sicherung schützt vor Datenverlust und hilft beim Gerätewechsel.</p>
    <button class="btn block" onclick={download}>Sicherung herunterladen</button>
    <label class="btn block">Sicherung laden<input class="sr" type="file" accept="application/json,.json" onchange={upload} /></label>
  </section>

  {#if msg}<p class="muted" role="status">{msg}</p>{/if}

  <p class="muted small">Rezeptsammlung Version {data.version} · {recipes.all.length} Cocktails</p>
</main>

{#if sync.code}
  <Sheet bind:open={codeOpen} title="Gerät verbinden">
    <ShareBox url={syncLink()} title="Cocktails abgleichen" hint="Auf dem anderen Gerät den Code scannen oder den Link öffnen. Der Code ist wie ein Schlüssel: nur mit Geräten teilen, die du selbst nutzt." />
    <p class="code">{sync.code}</p>
  </Sheet>
{/if}

<Sheet bind:open={joinOpen} title="Code eingeben">
  <div class="stack">
    <p class="muted">Die abgeglichenen Daten ersetzen die Daten auf diesem Gerät.</p>
    <input class="field" placeholder="xxxx-xxxx-xxxx-xxxx-xxxx-xxxx" autocapitalize="off" autocomplete="off" spellcheck="false" bind:value={joinCode} />
    {#if syncMsg}<p class="status err" role="alert">{syncMsg}</p>{/if}
    <button class="btn solid block" onclick={join}>Verbinden</button>
  </div>
</Sheet>

<style>
  .status { font-size: 13px; color: var(--gold); }
  .status.err { color: var(--warn); }
  .code { text-align: center; font-family: ui-monospace, monospace; font-size: 13px; color: var(--muted); margin: 0; word-break: break-all; }
  .top { justify-content: space-between; margin: 4px -10px 10px; }
  .title { font-size: 24px; }
  section { margin-top: 28px; }
  p { margin: 0; line-height: 1.5; }
  .small { font-size: 12px; text-align: center; margin-top: 36px; }
  .btn:disabled { opacity: .4; }
</style>
