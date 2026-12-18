<script>
  let { width = 96, ornaments = true } = $props()
</script>

<svg {width} height={width / 2} viewBox="0 0 120 60" aria-hidden="true" fill="none" stroke="var(--gold)" stroke-linecap="round">
  <path d="M44 18 H76 Q72 34 60 36 Q48 34 44 18 Z" stroke-width="1.3" />
  <path d="M47 22 H73" stroke-width=".7" />
  <path d="M60 36 V50 M51 52 H69" stroke-width="1.3" />
  <circle cx="70" cy="15" r="3.2" stroke-width="1.1" />
  <path d="M70 15 L76 6" stroke-width="1" />
  {#if ornaments}
    <path d="M8 34 H36 M14 38 H36 M84 34 H112 M84 38 H106" stroke-width=".8" />
    <path d="M36 34 l3 2 -3 2 M84 34 l-3 2 3 2" stroke-width=".8" />
    <path d="M30 14 v6 M27 17 h6 M92 10 v6 M89 13 h6" stroke-width=".9" />
    <circle cx="38" cy="8" r=".9" fill="var(--gold)" />
    <circle cx="85" cy="24" r=".9" fill="var(--gold)" />
  {/if}
</svg>
