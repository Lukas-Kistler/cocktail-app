<script>
  import Thumb from '../components/Thumb.svelte'
  import Icon from '../components/Icon.svelte'
  import Sheet from '../components/Sheet.svelte'
  import ShareBox from '../components/ShareBox.svelte'
  import { db, toggleFav, markMixed } from '../lib/store.svelte.js'
  import { back, go } from '../lib/router.svelte.js'
  import { recipes, bestand, lineStatus, ersatzText, zutatName, ausstattung } from '../lib/catalog.svelte.js'
  import { menge, schritte, EIS } from '../lib/format.js'
  import { recipeLink } from '../lib/share.js'
  import Reviews from '../components/Reviews.svelte'

  let { id } = $props()
  const r = $derived(recipes.get(id))
  let n = $state(1)
  let mixed = $state(false)
  let shareOpen = $state(false)

  const fav = $derived(db.favs.includes(id))
  const zutatenLines = $derived(r ? r.zutaten.filter((l) => l.rolle === 'zutat' && l.wesentlich) : [])
  const extraLines = $derived(r ? r.zutaten.filter((l) => !(l.rolle === 'zutat' && l.wesentlich)) : [])
  const base = $derived(r?.variante_von ? recipes.get(r.variante_von) : null)
  const family = $derived(r ? (base ? [base, ...recipes.variantsOf(base.id)] : recipes.variantsOf(r.id)).filter((x) => x.id !== r.id) : [])
  const rating = $derived(db.ratings[id] ?? 0)

  function lineInfo(l) {
    if (bestand.empty || !l.wesentlich) return null
    const s = lineStatus(l, bestand.have)
    if (s.via) return { kind: 'sub', text: 'Ersatz vorhanden: ' + zutatName(s.via) }
    if (!s.ok) {
      const e = ersatzText(l)
      return { kind: 'miss', text: 'fehlt' + (e.length ? ' · Ersatz: ' + e.join(', ') : '') }
    }
    return null
  }
  function mix() {
    markMixed(id)
    mixed = true
  }
  function remove() {
    if (!confirm(`„${r.name}“ löschen?`)) return
    db.own = db.own.filter((x) => x.id !== id)
    db.favs = db.favs.filter((x) => x !== id)
    go('/')
  }
</script>

{#if !r}
  <main class="page"><p class="empty">Diesen Cocktail gibt es nicht.<br /><a class="btn" href="#/">Zur Liste</a></p></main>
{:else}
  <main class="detail">
    <div class="hero">
      <Thumb id={r.id} size={900} radius={0} alt={r.name} />
      <button class="round left" aria-label="Zurück" onclick={() => back('/')}><Icon name="back" /></button>
      <button class="round right" class:on={fav} aria-label={fav ? 'Aus Favoriten entfernen' : 'Zu Favoriten'} aria-pressed={fav} onclick={() => toggleFav(r.id)}>
        <Icon name="heart" fill={fav} />
      </button>
    </div>

    <div class="content">
      <div class="intro">
        <span class="eyebrow">{r.alkoholisch ? r.basis : 'Alkoholfrei'} · {ausstattung(r)} · {r.glas}</span>
        <h1>{r.name}</h1>
        {#if r.alias?.length}<span class="muted alias">auch: {r.alias.join(', ')}</span>{/if}
        <span class="tags big">{r.geschmack?.join(' · ')}</span>
      </div>

      <section class="card box">
        <div class="row">
          <span class="section-label">Zutaten</span>
          <span class="spacer"></span>
          <div class="stepper" role="group" aria-label="Anzahl Gläser">
            <button aria-label="Weniger" disabled={n <= 1} onclick={() => n--}><Icon name="minus" size={16} /></button>
            <span>{n} {n === 1 ? 'Glas' : 'Gläser'}</span>
            <button aria-label="Mehr" disabled={n >= 20} onclick={() => n++}><Icon name="plus" size={16} /></button>
          </div>
        </div>
        {#each zutatenLines as l}
          {@const info = lineInfo(l)}
          <div class="line">
            <span class="amt">{menge(l, n)}</span>
            <span class="what">
              {zutatName(l.zutat)}{l.notiz ? ', ' + l.notiz : ''}{l.auffuellen ? ', zum Auffüllen' : ''}
              {#if info}<span class="info" class:miss={info.kind === 'miss'}>{info.text}</span>{/if}
            </span>
          </div>
        {/each}
      </section>

      <section class="card box">
        <div class="row"><span class="section-label">Deko &amp; Extras</span><span class="spacer"></span><span class="muted small">optional</span></div>
        {#each extraLines as l}
          <div class="line soft">
            <span class="amt">{menge(l, n)}</span>
            <span class="what">{zutatName(l.zutat)}{l.notiz ? ', ' + l.notiz : ''}{l.rolle === 'rand' ? ' (Glasrand)' : ''}</span>
          </div>
        {/each}
        <div class="line soft"><span class="amt">Eis</span><span class="what">{EIS[r.eis] ?? r.eis}</span></div>
      </section>

      <section class="box plain">
        <span class="section-label">Zubereitung</span>
        <ol>
          {#each schritte(r.zubereitung) as s, i}
            <li><span class="num">{i + 1}</span><span>{s}</span></li>
          {/each}
        </ol>
      </section>

      <button class="btn block" class:solid={!mixed} onclick={mix} disabled={mixed}>
        {#if mixed}<Icon name="check" size={16} /> Gemixt{:else}Gemixt{/if}
      </button>

      {#if family.length}
        <section class="box plain">
          <span class="section-label">{base ? 'Verwandte Cocktails' : 'Varianten'} · {family.length}</span>
          <div class="vars">
            {#each family as v (v.id)}
              {@const s = bestand.status(v.id)}
              <a class="var" href="#/c/{v.id}">
                <div class="vimg"><Thumb id={v.id} /></div>
                <span class="vname">{v.name}</span>
                {#if v.id === base?.id}<span class="muted small">Original</span>
                {:else if !bestand.empty && s}<span class="small" class:gold={s.mixbar} class:muted={!s.mixbar}>{s.mixbar ? 'mixbar' : s.missing.length === 1 ? '1 Zutat fehlt' : s.missing.length + ' fehlen'}</span>{/if}
              </a>
            {/each}
          </div>
        </section>
      {/if}

      <Reviews {id} />

      <section class="box plain">
        <span class="section-label">Meine Notiz</span>
        <textarea class="field" rows="2" placeholder="Nur auf diesem Gerät sichtbar, z. B. „etwas weniger Zucker“" bind:value={() => db.notes[id] ?? '', (v) => (db.notes[id] = v)}></textarea>
      </section>

      <div class="row actions">
        <a class="btn" href="#/neu?von={r.id}">Eigene Variante</a>
        {#if r.eigen}
          <a class="btn" href="#/bearbeiten/{r.id}" aria-label="Bearbeiten"><Icon name="edit" size={16} /></a>
          <button class="btn" onclick={() => (shareOpen = true)} aria-label="Teilen"><Icon name="share" size={16} /></button>
          <button class="btn" onclick={remove} aria-label="Löschen"><Icon name="trash" size={16} /></button>
        {/if}
      </div>
    </div>
  </main>

  {#if r.eigen}
    <Sheet bind:open={shareOpen} title="Rezept teilen">
      <ShareBox url={recipeLink(r)} title={r.name} hint="Wer den Link öffnet, kann das Rezept in die eigene App übernehmen." />
    </Sheet>
  {/if}
{/if}

<style>
  .detail { max-width: 560px; margin: 0 auto; padding-bottom: calc(40px + var(--safe-b)); }
  .hero { position: relative; height: min(62vh, 520px); }
  .hero :global(.thumb) { border-radius: 0 0 28px 28px !important; }
  .round {
    position: absolute; top: calc(14px + var(--safe-t)); width: 44px; height: 44px; border-radius: 22px;
    background: rgba(22, 22, 22, .55); backdrop-filter: blur(8px); color: #f3eee4;
    display: flex; align-items: center; justify-content: center;
  }
  .round.left { left: 16px; }
  .round.right { right: 16px; color: #d4a64a; }
  .content { padding: 0 20px; display: flex; flex-direction: column; gap: 16px; }
  .intro { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 6px; margin-top: 20px; }
  h1 { font-family: var(--serif); font-size: 34px; font-weight: 500; letter-spacing: .04em; line-height: 1.15; }
  .alias { font-size: 12px; }
  .big { font-size: 16px; }
  .box { padding: 16px; display: flex; flex-direction: column; gap: 2px; }
  .box.plain { padding: 4px 0; gap: 10px; }
  .line { display: flex; gap: 14px; padding: 10px 0; border-top: 1px solid var(--line); line-height: 1.4; }
  .row + .line { margin-top: 10px; }
  .amt { width: 84px; flex-shrink: 0; color: var(--gold); font-weight: 600; }
  .soft .amt { color: var(--muted); }
  .soft .what { color: var(--muted); }
  .what { flex: 1; }
  .info { display: block; font-size: 12px; color: var(--gold); margin-top: 2px; }
  .info.miss { color: var(--warn); }
  .small { font-size: 12px; }
  .stepper { display: flex; align-items: center; gap: 4px; font-weight: 600; font-size: 13px; }
  .stepper button { width: 36px; height: 36px; border-radius: 18px; border: 1px solid var(--line); display: flex; align-items: center; justify-content: center; }
  .stepper button:disabled { opacity: .35; }
  .stepper span { min-width: 64px; text-align: center; }
  ol { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 12px; }
  li { display: flex; gap: 14px; line-height: 1.5; }
  .num { width: 26px; height: 26px; border-radius: 13px; border: 1px solid var(--gold); color: var(--gold); font-size: 12px; font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .vars { display: flex; gap: 12px; overflow-x: auto; padding-bottom: 6px; scrollbar-width: none; }
  .var { width: 112px; flex-shrink: 0; display: flex; flex-direction: column; gap: 6px; }
  .vimg { width: 112px; height: 140px; }
  .vname { font-size: 12px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; line-height: 1.3; }
  .gold { color: var(--gold); }
  .stars { display: flex; gap: 4px; color: var(--gold); }
  .stars button { width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; }
  .fld { display: flex; flex-direction: column; gap: 6px; }
  .avg { display: inline-flex; align-items: center; gap: 5px; color: var(--gold); font-weight: 700; }
  .comments { display: flex; flex-direction: column; margin-top: 6px; }
  .comment { padding: 12px 0; border-top: 1px solid var(--line); }
  .comment p { margin: 6px 0 0; line-height: 1.5; }
  .cname { font-weight: 700; font-size: 13px; }
  textarea.field { resize: vertical; line-height: 1.5; }
  .actions { flex-wrap: wrap; justify-content: center; }
  .btn:disabled { opacity: .8; }
</style>
