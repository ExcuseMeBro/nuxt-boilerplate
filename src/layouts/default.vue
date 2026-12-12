<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()
</script>

<template>
  <header>
    <nav aria-label="Main navigation">
      <NuxtLink :to="localePath('/')">
        {{ t('nav.home') }}
      </NuxtLink>
      <NuxtLink :to="localePath('/users')">
        {{ t('nav.users') }}
      </NuxtLink>
      <NuxtLink :to="localePath('/login')">
        {{ t('nav.login') }}
      </NuxtLink>
      <LocaleSwitch />
    </nav>
  </header>
  <main>
    <slot />
  </main>
  <footer>
    {{ t('footer') }}
  </footer>
</template>
