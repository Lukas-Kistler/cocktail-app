<script>
  import { untrack } from 'svelte'
  import Icon from './Icon.svelte'
  import { db } from '../lib/store.svelte.js'
  import { reviews, loadReviews, saveReview } from '../lib/reviews.svelte.js'

  let { id } = $props()
  const rating = $derived(db.ratings[id] ?? 0)
  const rv = $derived(reviews[id])
  let commentDraft = $state(untrack(() => db.comments[id] ?? ''))
  let nameDraft = $state(db.reviewName ?? '')
  let saved = $state('')
  $effect(() => { const cid = id; untrack(() => loadReviews(cid)) })

  function rate(v) {
    db.ratings[id] = rating === v ? 0 : v
    saveReview(id)
  }
  async function sendComment() {
    db.comments[id] = commentDraft.trim()
    db.reviewName = nameDraft.trim()
    const ok = await saveReview(id)
    saved = ok ? 'Gespeichert' : 'Wird gesendet, sobald du online bist'
  }
  const datum = (t) => new Date(t).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit' })
</script>

<section class="box plain">
  <div class="row">
    <span class="section-label">Bewertungen</span>
    <span class="spacer"></span>
    {#if rv?.n}<span class="avg"><Icon name="star" size={15} fill={true} /> {rv.avg.toFixed(1).replace('.', ',')} <span class="muted">· {rv.n}</span></span>{/if}
  </div>
  <span class="muted small">Deine Bewertung</span>
  <div class="stars" role="group" aria-label="Deine Bewertung">
    {#each [1, 2, 3, 4, 5] as v}
      <button aria-label="{v} von 5 Sternen" aria-pressed={rating >= v} onclick={() => rate(v)}>
        <Icon name="star" size={26} fill={rating >= v} stroke={1.2} />
      </button>
    {/each}
  </div>
  <label class="fld">
    <span class="muted small">Kommentar (für alle sichtbar)</span>
    <textarea class="field" rows="2" maxlength="500" bind:value={commentDraft}></textarea>
  </label>
  <div class="row">
    <input class="field" placeholder="Dein Vorname" maxlength="30" aria-label="Dein Vorname" bind:value={nameDraft} />
    <button class="btn solid" onclick={sendComment}>Senden</button>
  </div>
  {#if saved}<span class="muted small" role="status">{saved}</span>{/if}

  {#if rv?.comments?.length}
    <div class="comments">
      {#each rv.comments as c}
        <div class="comment">
          <div class="row">
            <span class="cname">{c.name}{c.own ? ' (du)' : ''}</span>
            {#if c.stars}<span class="gold small">{'★'.repeat(c.stars)}</span>{/if}
            <span class="spacer"></span>
            <span class="muted small">{datum(c.t)}</span>
          </div>
          <p>{c.text}</p>
        </div>
      {/each}
    </div>
  {:else if rv?.state === 'offline'}
    <span class="muted small">Kommentare werden geladen, sobald du online bist.</span>
  {/if}
</section>

<style>
  .box.plain { padding: 4px 0; display: flex; flex-direction: column; gap: 10px; }
  .small { font-size: 12px; }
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
</style>
