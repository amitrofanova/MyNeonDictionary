<script setup lang="ts">
const { streak, progressError, streakCelebrating } = await useProgress()
</script>

<template>
  <div class="app-shell">
    <header class="app-header">
      <NuxtLink to="/" class="app-brand">Dictionary</NuxtLink>
      <div class="app-header-end">
        <ClientOnly>
          <StreakBadge
            :streak="streak"
            :error="Boolean(progressError)"
            :celebrating="streakCelebrating"
          />
          <template #fallback>
            <p class="streak-badge" aria-label="Daily streak">Streak: —</p>
          </template>
        </ClientOnly>
        <NuxtLink to="/settings" class="settings-link">Settings</NuxtLink>
      </div>
    </header>
    <main class="app-main">
      <slot />
    </main>
  </div>
</template>
