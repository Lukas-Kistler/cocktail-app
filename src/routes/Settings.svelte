<script>
  import Icon from '../components/Icon.svelte'
  import { db, exportAll, importAll } from '../lib/store.svelte.js'
  import { back } from '../lib/router.svelte.js'
  import { recipes, hasImage } from '../lib/catalog.svelte.js'
  import data from '../data/cocktails.json'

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

<style>
  .top { justify-content: space-between; margin: 4px -10px 10px; }
  .title { font-size: 24px; }
  section { margin-top: 28px; }
  p { margin: 0; line-height: 1.5; }
  .small { font-size: 12px; text-align: center; margin-top: 36px; }
  .btn:disabled { opacity: .4; }
</style>
