import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

const STORAGE_KEY = 'easychat_user'

export const useUserStore = defineStore('user', () => {
  const userInfo = ref(null)
  const isLoggedIn = computed(() => !!userInfo.value)

  function loadFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) userInfo.value = JSON.parse(raw)
    } catch {
      userInfo.value = null
    }
  }

  function setUser(info) {
    userInfo.value = info
    localStorage.setItem(STORAGE_KEY, JSON.stringify(info))
  }

  function logout() {
    userInfo.value = null
    localStorage.removeItem(STORAGE_KEY)
  }

  loadFromStorage()

  return { userInfo, isLoggedIn, setUser, logout }
})
