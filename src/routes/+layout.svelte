<script lang="ts">
  import '../app.css';
  import { page } from '$app/state';

  let { data, children } = $props();
</script>

<header class="pp-top">
  <a class="pp-mark" href="/">Paw Pages</a>
  {#if data.signedIn}
    <div class="pp-actions">
      {#if page.url.pathname === '/'}
        <a class="pp-btn" href="/calendar" aria-label="Calendar"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg><span class="pp-cal-label">Calendar</span></a>
      {/if}
      <form method="POST" action="/?/signOut"><button class="pp-btn">Sign out</button></form>
      {#if page.url.pathname === '/'}
        <a class="pp-btn pp-desk-only" href="/pets/new">Add pet</a>
        {#if page.data.pets?.length}<a class="pp-btn pp-btn-primary pp-desk-only" href="/log">Log a record</a>{/if}
      {/if}
    </div>
  {/if}
</header>
{@render children()}
