<script lang="ts">
  let { form } = $props();
</script>

<h1>Sign in</h1>
<form method="POST">
  {#if form?.error}<p role="alert">{form.error}</p>{/if}
  <p><label>Email <input name="email" type="email" value={form?.email ?? ''} required autocomplete="email" /></label></p>
  <p><label>Password <input name="password" type="password" required autocomplete="current-password" /></label></p>
  <button>Sign in</button>
</form>
<p><a href="/sign-up">Sign up</a> · <a href="/reset-password">Forgot password?</a></p>
