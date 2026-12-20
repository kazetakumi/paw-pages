<script lang="ts">
  import '../app.css';
  import { page } from '$app/state';

  let { data, children } = $props();
</script>

<header class="pp-top">
  <a class="pp-mark" href="/">Paw Pages</a>
  {#if data.signedIn}
    <div class="pp-actions">
      {#if page.url.pathname === '/'}<a class="pp-btn pp-desk-only" href="/pets/new">Add pet</a>{/if}
      <form method="POST" action="/?/signOut"><button class="pp-btn">Sign out</button></form>
    </div>
  {/if}
</header>
{@render children()}
