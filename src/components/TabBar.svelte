<script>
  import Icon from './Icon.svelte'
  let { current } = $props()
  const tabs = [
    { id: 'cocktails', href: '#/', icon: 'glass', label: 'Cocktails' },
    { id: 'bestand', href: '#/bestand', icon: 'box', label: 'Bestand' },
    { id: 'party', href: '#/party', icon: 'menu', label: 'Party' },
    { id: 'favoriten', href: '#/favoriten', icon: 'heart', label: 'Favoriten' }
  ]
</script>

<nav aria-label="Hauptnavigation">
  {#each tabs as t}
    <a href={t.href} class:on={current === t.id} aria-current={current === t.id ? 'page' : undefined}>
      <Icon name={t.icon} size={21} stroke={1.4} />
      <span>{t.label}</span>
    </a>
  {/each}
</nav>

<style>
  nav {
    position: fixed; left: 0; right: 0; bottom: 0; z-index: 10; width: 100%; transform: translateZ(0);
    display: flex; justify-content: center;
    border-top: 1px solid var(--line); background: var(--bg);
    padding-bottom: max(10px, var(--safe-b));
  }
  a {
    flex: 1; max-width: 140px; display: flex; flex-direction: column; align-items: center; gap: 5px;
    padding: 12px 0 4px; color: var(--muted);
    font-size: 10px; font-weight: 600; letter-spacing: .12em; text-transform: uppercase;
  }
  a.on { color: var(--gold); }
</style>
