<script lang="ts">
  import '../app.css';
  import { page } from '$app/state';

  let { data, children } = $props();
</script>

<header class="pp-top">
  <a class="pp-mark" href="/">Paw Pages</a>
  {#if data.signedIn}
    <div class="pp-actions">
      <form method="POST" action="/?/signOut"><button class="pp-btn">Sign out</button></form>
      {#if page.url.pathname === '/'}
        <a class="pp-btn pp-desk-only" href="/pets/new">Add pet</a>
        {#if page.data.pets?.length}<a class="pp-btn pp-btn-primary pp-desk-only" href="/log">Log a record</a>{/if}
      {/if}
    </div>
  {/if}
</header>
{@render children()}
