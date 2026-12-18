<template>
  <div class="app-shell">
    <header class="app-header">
      <NuxtLink to="/" class="app-brand">Dictionary</NuxtLink>
      <div class="app-header-end">
        <p class="streak-stub" aria-label="Daily streak">Streak: —</p>
        <NuxtLink to="/settings" class="settings-link">Settings</NuxtLink>
      </div>
    </header>
    <main class="app-main">
      <slot />
    </main>
  </div>
</template>
