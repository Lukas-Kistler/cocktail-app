<script>
  // Eigene Kreationen anlegen und bearbeiten (gleiches Format wie die feste Sammlung)
  import Icon from '../components/Icon.svelte'
  import { db, newId } from '../lib/store.svelte.js'
  import { back, go } from '../lib/router.svelte.js'
  import { recipes, zutaten, KATEGORIEN, BASEN, SCHWIERIGKEIT } from '../lib/catalog.svelte.js'

  let { id = undefined, basis = undefined } = $props()

  const EINHEITEN = ['cl', 'TL', 'EL', 'Stück', 'Scheibe', 'Spalte', 'Spritzer', 'Blätter', 'Zweig', 'Prise', 'Zeste', '']
  const ROLLEN = [['zutat', 'Zutat'], ['optional', 'Optional'], ['deko', 'Deko'], ['rand', 'Glasrand']]
  const TECHNIK = [['bauen', 'Im Glas bauen'], ['schuetteln', 'Shaken'], ['ruehren', 'Rühren'], ['muddeln', 'Muddeln'], ['mixer', 'Mixer'], ['schichten', 'Schichten']]
  const GLAESER = [...new Set(recipes.all.map((r) => r.glas))].sort()
  const sortedZ = KATEGORIEN.map((k) => ({ k, list: zutaten.filter((z) => z.kategorie === k).sort((a, b) => a.name.localeCompare(b.name, 'de')) }))

  const existing = id ? db.own.find((r) => r.id === id) : null
  const src = existing ?? (basis ? recipes.get(basis) : null)

  const toForm = (l) => ({ zutat: l.zutat, menge: l.menge ?? '', einheit: l.einheit ?? '', rolle: l.rolle === 'zutat' && !l.wesentlich ? 'optional' : l.rolle, notiz: l.notiz ?? '' })
  let f = $state({
    name: existing ? existing.name : src ? src.name + ' (eigene)' : '',
    alkoholisch: src?.alkoholisch ?? true,
    basis: src?.basis && src.basis !== 'alkoholfrei' ? src.basis : BASEN[0],
    glas: src?.glas ?? 'Longdrinkglas',
    technik: src?.technik ?? 'bauen',
    schwierigkeit: src?.schwierigkeit ?? 1,
    eis: src?.eis ?? 'Würfel',
    zubereitung: src?.zubereitung ?? '',
    geschmack: src?.geschmack?.join(', ') ?? '',
    zutaten: src ? src.zutaten.map(toForm) : [{ zutat: '', menge: 4, einheit: 'cl', rolle: 'zutat', notiz: '' }]
  })
  let error = $state('')

  function addLine() {
    f.zutaten.push({ zutat: '', menge: '', einheit: 'cl', rolle: 'zutat', notiz: '' })
  }
  function save() {
    const lines = f.zutaten.filter((l) => l.zutat)
    if (!f.name.trim()) return (error = 'Bitte einen Namen eingeben.')
    if (!lines.length) return (error = 'Bitte mindestens eine Zutat wählen.')
    const r = {
      id: existing?.id ?? newId('eigen_'),
      eigen: true,
      name: f.name.trim(),
      alias: [],
      variante_von: existing ? existing.variante_von : basis ? (recipes.get(basis)?.variante_von ?? basis) : null,
      alkoholisch: f.alkoholisch,
      basis: f.alkoholisch ? f.basis : 'alkoholfrei',
      technik: f.technik,
      schwierigkeit: Number(f.schwierigkeit),
      extra_ausstattung: [],
      glas: f.glas,
      eis: f.eis,
      zutaten: lines.map((l) => {
        const out = {
          zutat: l.zutat,
          menge: l.menge === '' || l.menge == null ? null : Number(String(l.menge).replace(',', '.')),
          einheit: l.einheit || null,
          wesentlich: l.rolle === 'zutat',
          rolle: l.rolle === 'optional' ? 'zutat' : l.rolle
        }
        if (l.notiz) out.notiz = l.notiz
        return out
      }),
      zubereitung: f.zubereitung.trim(),
      geschmack: f.geschmack.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 3),
      varianten: []
    }
    if (existing) Object.assign(existing, r)
    else db.own.push(r)
    go('/c/' + r.id)
  }
</script>

<main class="page">
  <div class="row top">
    <button class="icon-btn" aria-label="Zurück" onclick={() => back('/')}><Icon name="back" /></button>
    <h1 class="title">{existing ? 'Bearbeiten' : 'Eigener Cocktail'}</h1>
    <span class="icon-btn"></span>
  </div>

  <div class="stack">
    <label class="fld"><span class="eyebrow">Name</span><input class="field" bind:value={f.name} /></label>

    <div class="chips">
      <button class="chip" class:on={f.alkoholisch} onclick={() => (f.alkoholisch = true)}>Mit Alkohol</button>
      <button class="chip" class:on={!f.alkoholisch} onclick={() => (f.alkoholisch = false)}>Alkoholfrei</button>
    </div>

    <div class="two">
      {#if f.alkoholisch}
        <label class="fld"><span class="eyebrow">Basis</span>
          <select class="field" bind:value={f.basis}>{#each BASEN as b}<option>{b}</option>{/each}</select></label>
      {/if}
      <label class="fld"><span class="eyebrow">Glas</span>
        <select class="field" bind:value={f.glas}>{#each GLAESER as g}<option>{g}</option>{/each}</select></label>
      <label class="fld"><span class="eyebrow">Technik</span>
        <select class="field" bind:value={f.technik}>{#each TECHNIK as [v, l]}<option value={v}>{l}</option>{/each}</select></label>
      <label class="fld"><span class="eyebrow">Ausstattung</span>
        <select class="field" bind:value={f.schwierigkeit}>{#each [1, 2, 3] as s}<option value={s}>{SCHWIERIGKEIT[s]}</option>{/each}</select></label>
      <label class="fld"><span class="eyebrow">Eis</span>
        <select class="field" bind:value={f.eis}><option value="Würfel">Eiswürfel</option><option value="Crushed">Crushed Ice</option><option value="ohne">Nur zum Mixen</option></select></label>
    </div>

    <span class="section-label">Zutaten</span>
    {#each f.zutaten as l, i}
      <div class="card zl">
        <div class="row">
          <select class="field" bind:value={l.zutat} aria-label="Zutat">
            <option value="">Zutat wählen</option>
            {#each sortedZ as g}<optgroup label={g.k}>{#each g.list as z}<option value={z.id}>{z.name}</option>{/each}</optgroup>{/each}
          </select>
          <button class="icon-btn" aria-label="Zeile entfernen" onclick={() => f.zutaten.splice(i, 1)}><Icon name="trash" size={18} /></button>
        </div>
        <div class="row">
          <input class="field num" inputmode="decimal" placeholder="Menge" aria-label="Menge" bind:value={l.menge} />
          <select class="field" bind:value={l.einheit} aria-label="Einheit">{#each EINHEITEN as e}<option value={e}>{e || '–'}</option>{/each}</select>
          <select class="field" bind:value={l.rolle} aria-label="Art">{#each ROLLEN as [v, t]}<option value={v}>{t}</option>{/each}</select>
        </div>
        <input class="field" placeholder="Notiz (optional), z. B. zum Auffüllen" aria-label="Notiz" bind:value={l.notiz} />
      </div>
    {/each}
    <button class="btn block" onclick={addLine}><Icon name="plus" size={16} /> Zutat hinzufügen</button>

    <label class="fld"><span class="eyebrow">Zubereitung</span><textarea class="field" rows="4" bind:value={f.zubereitung}></textarea></label>
    <label class="fld"><span class="eyebrow">Geschmack (bis zu 3, mit Komma)</span><input class="field" placeholder="z. B. fruchtig, frisch, herb" bind:value={f.geschmack} /></label>

    {#if error}<p class="err" role="alert">{error}</p>{/if}
    <button class="btn solid block" onclick={save}>Speichern</button>
  </div>
</main>

<style>
  .top { justify-content: space-between; margin: 4px -10px 16px; }
  .title { font-size: 22px; }
  .fld { display: flex; flex-direction: column; gap: 6px; }
  .two { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .zl { padding: 10px; display: flex; flex-direction: column; gap: 8px; }
  .zl .row { gap: 8px; }
  .zl select:first-child { flex: 1; }
  .num { width: 90px; flex-shrink: 0; }
  textarea { resize: vertical; line-height: 1.5; }
  .small { font-size: 12px; margin: 0; }
  .err { color: var(--warn); margin: 0; }
</style>
