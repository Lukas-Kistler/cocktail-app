<script>
  // Cocktail-Karte für Gäste: Bild, Name, Geschmack, Hauptzutaten
  import Thumb from './Thumb.svelte'
  import { zutatName } from '../lib/catalog.svelte.js'
  let { list, href } = $props()
  const kurz = (r) => r.zutaten.filter((l) => l.rolle === 'zutat' && l.wesentlich).map((l) => zutatName(l.zutat)).join(', ')
</script>

<div class="items">
  {#each list as r (r.id)}
    <a href={href(r)}>
      <div class="img"><Thumb id={r.id} radius={16} alt={r.name} /></div>
      <div class="txt">
        <h2>{r.name}</h2>
        <span class="tags">{r.geschmack?.join(' · ')}</span>
        <span class="ing">{kurz(r)}</span>
        {#if !r.alkoholisch}<span class="af">alkoholfrei</span>{/if}
      </div>
    </a>
  {/each}
</div>

<style>
  .items { display: flex; flex-direction: column; gap: 22px; }
  a { display: flex; gap: 16px; align-items: center; }
  .img { width: 92px; height: 120px; flex-shrink: 0; }
  .txt { display: flex; flex-direction: column; gap: 5px; }
  h2 { font-family: var(--serif); font-size: 21px; letter-spacing: .04em; }
  .tags { font-size: 14px; }
  .ing { font-size: 12px; color: var(--muted); line-height: 1.5; }
  .af { align-self: flex-start; font-size: 10px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: var(--gold); border: 1px solid var(--gold); border-radius: 6px; padding: 2px 7px; }
</style>
