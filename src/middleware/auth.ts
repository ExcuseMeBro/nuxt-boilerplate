export default defineNuxtRouteMiddleware(async (to) => {
  const auth = useAuthStore()
  const localePath = useLocalePath()

  if (auth.isAuthenticated) {
    return
  }

  if (auth.canRefresh && (await auth.refreshSession())) {
    return
  }

  return navigateTo({
    path: localePath('/login'),
    query: {
      redirect: to.fullPath
    }
  })
})
