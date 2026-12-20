<script lang="ts">
  let { form } = $props();
</script>

<h1>Sign up</h1>
{#if form?.sent}
  <p>Check your email. We sent a confirmation link to {form.sent}.</p>
{:else}
  <form method="POST">
    {#if form?.error}<p role="alert">{form.error}</p>{/if}
    <p><label>Name <input name="name" value={form?.name ?? ''} required autocomplete="name" /></label></p>
    <p><label>Email <input name="email" type="email" value={form?.email ?? ''} required autocomplete="email" /></label></p>
    <p><label>Password <input name="password" type="password" required minlength="8" autocomplete="new-password" /></label></p>
    <button>Sign up</button>
  </form>
{/if}
<p><a href="/sign-in">Sign in</a></p>
