<script lang="ts">
  let { form } = $props();
</script>

<h1>Reset password</h1>
{#if form?.sent}
  <p>If that email has an account, we sent a reset link to it.</p>
{:else}
  <form method="POST">
    {#if form?.error}<p role="alert">{form.error}</p>{/if}
    <p><label>Email <input name="email" type="email" value={form?.email ?? ''} required autocomplete="email" /></label></p>
    <button>Send reset link</button>
  </form>
{/if}
<p><a href="/sign-in">Sign in</a> · <a href="/sign-up">Sign up</a></p>
