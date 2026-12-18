<script>
  import Icon from '../components/Icon.svelte'
  import Thumb from '../components/Thumb.svelte'
  import Sheet from '../components/Sheet.svelte'
  import ShareBox from '../components/ShareBox.svelte'
  import { db } from '../lib/store.svelte.js'
  import { recipes, bestand, matchesSearch } from '../lib/catalog.svelte.js'
  import { partyLink, pack } from '../lib/share.js'

  let q = $state('')
  let onlyMixbar = $state(false)
  let shareOpen = $state(false)
  const party = db.party

  const chosen = $derived(party.ids.map((id) => recipes.get(id)).filter(Boolean))
  const list = $derived(
    recipes.all.filter((r) => matchesSearch(r, q) && (!onlyMixbar || bestand.empty || bestand.status(r.id)?.mixbar))
  )
  function toggle(id) {
    const i = party.ids.indexOf(id)
    if (i >= 0) party.ids.splice(i, 1)
    else party.ids.push(id)
  }
</script>

<main class="page">
  <header>
    <span class="eyebrow">{chosen.length} ausgewählt</span>
    <h1 class="title">Party</h1>
  </header>

  <div class="stack">
    <label class="stack tight">
      <span class="eyebrow">Titel der Karte (optional)</span>
      <input class="field" placeholder="z. B. Silvester" bind:value={party.title} />
    </label>
    <div class="row">
      <a class="btn spacer" class:off={!chosen.length} href={chosen.length ? '#/karte?k=' + pack({ t: party.title, c: party.ids }) : undefined}>Karte ansehen</a>
      <button class="btn solid spacer" disabled={!chosen.length} onclick={() => (shareOpen = true)}><Icon name="share" size={14} /> Teilen</button>
    </div>
    {#if chosen.length}
      <button class="link muted" onclick={() => (party.ids.length = 0)}>Auswahl leeren</button>
    {/if}
  </div>

  <h2 class="section-label sub">Cocktails auswählen</h2>
  <label class="search">
    <Icon name="search" size={17} />
    <span class="sr">Suche</span>
    <input type="search" placeholder="Cocktail oder Zutat suchen" bind:value={q} />
  </label>
  {#if !bestand.empty}
    <div class="chips bar"><button class="chip" class:on={onlyMixbar} aria-pressed={onlyMixbar} onclick={() => (onlyMixbar = !onlyMixbar)}>Nur mixbar</button></div>
  {/if}

  <div class="list">
    {#each list as r (r.id)}
      {@const on = party.ids.includes(r.id)}
      <button class="pick" class:on aria-pressed={on} onclick={() => toggle(r.id)}>
        <span class="img"><Thumb id={r.id} radius={10} /></span>
        <span class="txt">
          <span class="name">{r.name}</span>
          <span class="tags">{r.geschmack?.join(' · ')}</span>
        </span>
        <span class="box">{#if on}<Icon name="check" size={14} stroke={2.4} />{/if}</span>
      </button>
    {/each}
  </div>
</main>

<Sheet bind:open={shareOpen} title="Karte teilen">
  <ShareBox url={partyLink(party)} title={party.title || 'Cocktail-Karte'} hint="Gäste scannen den Code und sehen die Karte, ohne etwas zu installieren." />
</Sheet>

<style>
  header { display: flex; flex-direction: column; align-items: center; margin: 12px 0 18px; }
  .tight { gap: 6px; }
  .off { opacity: .4; pointer-events: none; }
  .btn:disabled { opacity: .4; }
  .link { align-self: center; font-size: 12px; text-decoration: underline; min-height: 32px; }
  .sub { display: block; margin: 28px 0 12px; }
  .bar { margin-top: 12px; }
  .list { display: flex; flex-direction: column; gap: 8px; margin-top: 12px; }
  .pick { display: flex; align-items: center; gap: 12px; padding: 8px 14px 8px 8px; text-align: left; border-radius: 16px; border: 1px solid var(--line); background: var(--card); }
  .pick.on { border-color: var(--gold); }
  .img { width: 48px; height: 60px; flex-shrink: 0; }
  .txt { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
  .name { font-weight: 700; letter-spacing: .08em; text-transform: uppercase; font-size: 13px; }
  .tags { font-size: 13px; }
  .box { width: 24px; height: 24px; border-radius: 8px; border: 1.5px solid var(--line); display: flex; align-items: center; justify-content: center; color: var(--on-gold); flex-shrink: 0; }
  .pick.on .box { background: var(--gold); border-color: var(--gold); }
</style>
