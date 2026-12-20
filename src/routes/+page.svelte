<script lang="ts">
  let { data } = $props();
</script>

<h1>Paw Pages</h1>
<p>Signed in as {data.name}.</p>
<form method="POST" action="?/signOut"><button>Sign out</button></form>
