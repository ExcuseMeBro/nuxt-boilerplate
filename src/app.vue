<script setup lang="ts">
const { t } = useI18n()
const head = useLocaleHead()

useSeoMeta({
  title: () => t('meta.title'),
  description: () => t('meta.description'),
  ogTitle: () => t('meta.title'),
  ogDescription: () => t('meta.description')
})
</script>

<template>
  <div class="app">
    <Html :lang="head.htmlAttrs?.lang" :dir="head.htmlAttrs?.dir">
      <Head>
        <Link v-for="link in head.link" :key="link.id" v-bind="link" />
        <Meta v-for="meta in head.meta" :key="meta.id" v-bind="meta" />
      </Head>
      <Body>
        <NuxtLayout>
          <NuxtPage />
        </NuxtLayout>
      </Body>
    </Html>
  </div>
</template>
