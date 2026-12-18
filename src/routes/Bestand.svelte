<script>
  import Icon from '../components/Icon.svelte'
  import Sheet from '../components/Sheet.svelte'
  import ShareBox from '../components/ShareBox.svelte'
  import { db, activeProfile, newId } from '../lib/store.svelte.js'
  import { zutaten, KATEGORIEN, recipes, bestand, einkaufstipps } from '../lib/catalog.svelte.js'
  import { profileLink } from '../lib/share.js'
  import { status, startSync, stopSync, syncCode, syncLink, liveCardLink } from '../lib/sync.svelte.js'

  let copyMode = $state(false)
  let liveUrl = $state('')
  let liveErr = $state('')
  async function showLive() {
    liveErr = ''
    try { liveUrl = await liveCardLink(p) } catch { liveErr = 'Live-Karte konnte nicht erstellt werden (Internet?)' }
  }
  const st = $derived(p.sync ? status[p.sync] : null)
  const stText = $derived(
    !st ? '' :
    st.state === 'busy' ? 'Wird abgeglichen …' :
    st.state === 'error' ? st.error :
    st.state === 'offline' ? 'Offline, wird später abgeglichen' :
    st.last ? 'Abgeglichen um ' + new Date(st.last).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) : ''
  )
  function endSync() {
    if (confirm('Abgleich für dieses Profil auf diesem Gerät beenden? Die Zutaten bleiben hier gespeichert.')) stopSync(p)
  }

  let view = $state('zutaten')
  let q = $state('')
  let shareOpen = $state(false)
  let editOpen = $state(false)
  let editName = $state('')
  let openTip = $state(null)

  const p = $derived(activeProfile())
  const items = $derived(new Set(p.items))
  const groups = $derived(
    KATEGORIEN.map((k) => ({
      k,
      list: zutaten
        .filter((z) => z.kategorie === k && (!q || z.name.toLowerCase().includes(q.toLowerCase())))
        .sort((a, b) => a.name.localeCompare(b.name, 'de'))
    })).filter((g) => g.list.length)
  )
  const tips = $derived(einkaufstipps(recipes.all.filter((r) => !db.filters.alkfrei || !r.alkoholisch)))

  function toggle(id) {
    const i = p.items.indexOf(id)
    if (i >= 0) p.items.splice(i, 1)
    else p.items.push(id)
  }
  function addProfile() {
    const prof = { id: newId('p'), name: 'Neues Profil', items: [] }
    db.profiles.push(prof)
    db.active = prof.id
    editName = prof.name
    editOpen = true
  }
  function openEdit() {
    editName = p.name
    editOpen = true
  }
  function saveName() {
    p.name = editName.trim() || p.name
    editOpen = false
  }
  function removeProfile() {
    if (db.profiles.length <= 1) return
    if (!confirm(`Profil „${p.name}“ löschen?`)) return
    db.profiles = db.profiles.filter((x) => x.id !== p.id)
    db.active = db.profiles[0].id
    editOpen = false
  }
</script>

<main class="page">
  <header class="row">
    <div>
      <span class="eyebrow">{p.items.length} Zutaten · {bestand.mixbarCount} mixbar</span>
      <h1 class="title left">Bestand</h1>
    </div>
    <span class="spacer"></span>
    <button class="chip" onclick={() => { copyMode = false; liveUrl = ''; shareOpen = true }}><Icon name="share" size={14} /> Teilen</button>
  </header>

  <div class="chips">
    {#each db.profiles as prof (prof.id)}
      <button class="chip" class:on={prof.id === db.active} onclick={() => (prof.id === db.active ? openEdit() : (db.active = prof.id))}>
        {prof.name}{#if prof.sync}<Icon name="sync" size={12} />{/if}{#if prof.id === db.active}<Icon name="edit" size={12} />{/if}
      </button>
    {/each}
    <button class="chip" aria-label="Neues Profil" onclick={addProfile}><Icon name="plus" size={14} /></button>
  </div>

  <div class="seg" role="tablist">
    <button role="tab" aria-selected={view === 'zutaten'} class:on={view === 'zutaten'} onclick={() => (view = 'zutaten')}>Meine Zutaten</button>
    <button role="tab" aria-selected={view === 'tipps'} class:on={view === 'tipps'} onclick={() => (view = 'tipps')}>Einkaufstipps</button>
  </div>

  {#if view === 'zutaten'}
    <label class="search">
      <Icon name="search" size={17} />
      <span class="sr">Zutat suchen</span>
      <input type="search" placeholder="Zutat suchen" bind:value={q} />
    </label>
    {#each groups as g (g.k)}
      <section>
        <span class="section-label">{g.k}</span>
        <div class="grid">
          {#each g.list as z (z.id)}
            <button class="item" class:on={items.has(z.id)} aria-pressed={items.has(z.id)} onclick={() => toggle(z.id)}>
              <span class="box">{#if items.has(z.id)}<Icon name="check" size={14} stroke={2.4} />{/if}</span>
              <span>{z.name}</span>
            </button>
          {/each}
        </div>
      </section>
    {/each}
  {:else}
    {#if bestand.empty}
      <p class="empty">Hake zuerst unter „Meine Zutaten“ an, was du da hast.</p>
    {:else if !tips.length}
      <p class="empty">Keine Tipps: Für jeden weiteren Cocktail fehlen mindestens zwei Zutaten.</p>
    {:else}
      <p class="muted intro">Mit einer dieser Zutaten werden neue Cocktails mixbar:</p>
      <div class="stack">
        {#each tips as t (t.id)}
          <div class="card tip">
            <button class="tiphead" aria-expanded={openTip === t.id} onclick={() => (openTip = openTip === t.id ? null : t.id)}>
              <span class="tname">{t.name}</span>
              <span class="spacer"></span>
              <span class="gain">+{t.recipes.length}</span>
            </button>
            {#if openTip === t.id}
              <div class="tlist">
                {#each t.recipes as r (r.id)}<a href="#/c/{r.id}">{r.name}</a>{/each}
              </div>
              <button class="btn block" onclick={() => toggle(t.id)}>Als vorhanden markieren</button>
            {:else}
              <span class="tags small">{t.recipes.slice(0, 3).map((r) => r.name).join(' · ')}{t.recipes.length > 3 ? ' …' : ''}</span>
            {/if}
          </div>
        {/each}
      </div>
    {/if}
  {/if}
</main>

<Sheet bind:open={shareOpen} title="Bestand „{p.name}“ teilen">
  {#if liveUrl}
    <ShareBox url={liveUrl} title="Cocktail-Karte {p.name}" hint="Live-Karte für „{p.name}“: zeigt Gästen immer, was mit diesem Bestand gerade mixbar ist. Der Link bleibt gleich, du kannst den Code also ausdrucken oder den Link auf einen NFC-Sticker schreiben. Gäste können den Bestand darüber nicht ändern." />
    <a class="btn block" href={liveUrl.slice(liveUrl.indexOf('#'))}>Karte ansehen</a>
    <button class="link muted" onclick={() => (liveUrl = '')}>Zurück</button>
  {:else if copyMode}
    <ShareBox url={profileLink(p)} title="Bestand {p.name}" hint="Einmalige Kopie: Wer den Link öffnet, bekommt den aktuellen Stand als eigenes Profil. Spätere Änderungen werden nicht übertragen." />
    <button class="link muted" onclick={() => (copyMode = false)}>Zurück zum gemeinsamen Bestand</button>
  {:else if p.sync}
    <ShareBox url={syncLink(p)} title="Bestand {p.name}" hint="Auf einem anderen Gerät den Code scannen oder den Link öffnen. Danach sind die Zutaten dieses Profils auf allen verbundenen Geräten gleich." />
    {#if stText}<p class="status" class:err={st?.state === 'error'} role="status">{stText}</p>{/if}
    <div class="row">
      <button class="btn spacer" disabled={st?.state === 'busy'} onclick={() => syncCode(p.sync)}>Jetzt abgleichen</button>
      <button class="btn spacer" onclick={endSync}>Beenden</button>
    </div>
    <button class="btn block" onclick={showLive}>Live-Karte für Gäste</button>
    {#if liveErr}<p class="status err">{liveErr}</p>{/if}
  {:else}
    <div class="stack">
      <p class="muted">Gemeinsamer Bestand: Alle verbundenen Geräte sehen dieselben Zutaten in diesem Profil, Änderungen werden automatisch übertragen. Favoriten und alles andere bleiben pro Gerät.</p>
      <button class="btn solid block" onclick={() => startSync(p)}>Gemeinsam nutzen</button>
      <button class="btn block" onclick={() => (copyMode = true)}>Nur eine Kopie verschicken</button>
      <button class="btn block" onclick={showLive}>Live-Karte für Gäste</button>
      {#if liveErr}<p class="status err">{liveErr}</p>{/if}
    </div>
  {/if}
</Sheet>

<Sheet bind:open={editOpen} title="Profil">
  <div class="stack">
    <label class="stack tight"><span class="eyebrow">Name</span><input class="field" bind:value={editName} /></label>
    <button class="btn solid block" onclick={saveName}>Speichern</button>
    {#if db.profiles.length > 1}<button class="btn block" onclick={removeProfile}>Profil löschen</button>{/if}
  </div>
</Sheet>

<style>
  header { margin: 12px 0 16px; align-items: flex-end; }
  .title.left { text-align: left; }
  .seg { display: flex; border: 1px solid var(--line); border-radius: 14px; padding: 4px; margin: 16px 0; }
  .seg button { flex: 1; min-height: 40px; border-radius: 10px; font-size: 12px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); }
  .seg button.on { background: var(--card); color: var(--gold); }
  section { margin-top: 22px; display: flex; flex-direction: column; gap: 10px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(150px, 40vw), 1fr)); gap: 8px; }
  .item { display: flex; align-items: center; gap: 10px; text-align: left; min-height: 46px; padding: 8px 12px; border-radius: 14px; border: 1px solid var(--line); background: var(--card); line-height: 1.25; min-width: 0; overflow-wrap: anywhere; hyphens: auto; }
  .item.on { border-color: var(--gold); }
  .box { width: 22px; height: 22px; border-radius: 7px; border: 1.5px solid var(--line); display: flex; align-items: center; justify-content: center; flex-shrink: 0; color: var(--on-gold); }
  .item.on .box { background: var(--gold); border-color: var(--gold); }
  .intro { margin: 0 0 12px; }
  .tip { padding: 14px 16px; display: flex; flex-direction: column; gap: 8px; }
  .tiphead { display: flex; align-items: center; gap: 10px; min-height: 32px; text-align: left; }
  .tname { font-weight: 700; letter-spacing: .06em; text-transform: uppercase; }
  .gain { color: var(--gold); font-family: var(--serif); font-size: 22px; }
  .small { font-size: 13px; }
  .tlist { display: flex; flex-wrap: wrap; gap: 6px 14px; }
  .tlist a { color: var(--gold); text-decoration: underline; text-underline-offset: 3px; min-height: 28px; }
  .tight { gap: 6px; }
  .status { font-size: 13px; color: var(--gold); text-align: center; margin: 0; }
  .status.err { color: var(--warn); }
  .link { align-self: center; font-size: 12px; text-decoration: underline; min-height: 32px; }
</style>
