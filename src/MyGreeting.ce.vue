<template>
  <section class="card">
    <p class="eyebrow">
      Vue 3 + TypeScript
    </p>
    <h1>你好，{{ props.name }}</h1>
    <div class="user-card">
      <p
        v-if="loginMessage && !userLoading && !userError"
        class="desc"
      >
        {{ loginMessage }}
      </p>
      <template v-if="userLoading">
        <p class="desc">
          {{ loadingText }}
        </p>
      </template>
      <template v-else-if="userError">
        <p class="desc error">
          {{ userError }}
        </p>
      </template>
      <template v-else-if="userInfo">
        <div class="user-profile">
          <img
            class="avatar"
            :src="userInfo.avatar"
            :alt="userInfo.nickname"
          >
          <div class="user-meta">
            <strong>{{ userInfo.nickname }}</strong>
            <span>@{{ userInfo.username }}</span>
            <span>角色：{{ userInfo.roles.join(', ') }}</span>
            <span>权限数：{{ userInfo.permissions.length }}</span>
          </div>
        </div>
      </template>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { request } from './utils'

interface UserInfoResponse {
  code: number
  data: {
    avatar: string
    id: number
    nickname: string
    permissions: string[]
    roles: string[]
    username: string
  }
  message: string
  success: boolean
}

interface LoginResponse {
  code: number
  data: {
    expiresIn: number
    token: string
    userId: number
    username: string
  }
  message: string
  success: boolean
}

const props = withDefaults(
  defineProps<{
    name?: string
  }>(),
  {
    name: 'Web Component'
  }
)

const userInfo = ref<UserInfoResponse['data'] | null>(null)
const loginMessage = ref('')
const loadingText = ref('正在登录...')
const userLoading = ref(false)
const userError = ref('')

async function login() {
  loadingText.value = '正在登录...'

  const response = await request.post<LoginResponse>('/login', {
    body: {
      password: '123456',
      username: 'admin'
    }
  })

  loginMessage.value = `${response.message}，账号：${response.data.username}`
}

async function loadUserInfo() {
  loadingText.value = '正在加载用户信息...'

  const response = await request.get<UserInfoResponse>('/user/info')
  userInfo.value = response.data
}

async function loginAndLoadUserInfo() {
  userLoading.value = true
  userError.value = ''
  userInfo.value = null
  loginMessage.value = ''

  try {
    await login()
    await loadUserInfo()
  } catch (error) {
    userError.value =
      error instanceof Error ? error.message : '登录或用户信息加载失败'
  } finally {
    userLoading.value = false
  }
}

onMounted(() => {
  void loginAndLoadUserInfo()
})
</script>

<style lang="scss">
:host {
  box-sizing: border-box;
  display: inline-block;
  font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI',
    sans-serif;
}

*,
*:before,
*:after {
  box-sizing: inherit;
}

.card {
  min-width: 280px;
  padding: 20px;
  border-radius: $radius-card;
  border: 1px solid $color-border;
  background: linear-gradient(180deg, #ffffff 0%, #f7faff 100%);
  box-shadow: $shadow-card;
}

.user-card {
  margin-bottom: 16px;
  padding: 12px;
  border-radius: 12px;
  background: rgba(37, 99, 235, 0.06);
}

.user-profile {
  display: flex;
  gap: 12px;
  align-items: center;
}

.user-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
  color: $color-text-muted;

  strong {
    color: $color-text-main;
    font-size: 16px;
  }

  span {
    font-size: 13px;
  }
}

.avatar {
  width: 52px;
  height: 52px;
  border: 2px solid rgba(37, 99, 235, 0.12);
  border-radius: 50%;
  object-fit: cover;
}

.eyebrow {
  margin: 0 0 8px;
  color: $color-accent;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

h1 {
  margin: 0 0 8px;
  color: $color-text-main;
  font-size: 24px;
}

.desc {
  margin: 0 0 16px;
  color: $color-text-muted;
}

.error {
  color: #dc2626;
}

</style>
