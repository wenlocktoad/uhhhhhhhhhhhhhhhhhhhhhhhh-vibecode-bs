<script setup>
import { ref, nextTick } from 'vue'
import { askTactician } from '../api/chat.js'

const props = defineProps({ gameState: { type: Object, default: null } })

const MAX_HISTORY = 20
const messages = ref([])
const draft = ref('')
const loading = ref(false)
const error = ref('')
const log = ref(null)

async function send() {
  const text = draft.value.trim()
  if (!text || loading.value) return
  messages.value.push({ role: 'user', content: text })
  draft.value = ''
  error.value = ''
  loading.value = true
  try {
    const reply = await askTactician(messages.value.slice(-MAX_HISTORY), props.gameState)
    messages.value.push({ role: 'assistant', content: reply })
  } catch (e) {
    messages.value.pop()
    draft.value = text
    error.value = e.message
  } finally {
    loading.value = false
    await nextTick()
    log.value?.scrollTo({ top: log.value.scrollHeight })
  }
}
</script>

<template>
  <aside class="chat" aria-labelledby="chat-title">
    <h2 id="chat-title">Tactician</h2>
    <ol ref="log" class="log" aria-live="polite">
      <li v-if="!messages.length" class="hint">Ask me what to build, where to place it, or how to beat the next wave.</li>
      <li v-for="(m, i) in messages" :key="i" :class="m.role">{{ m.content }}</li>
      <li v-if="loading" class="assistant">Thinking…</li>
    </ol>
    <p v-if="error" role="alert" class="error">{{ error }}</p>
    <form @submit.prevent="send">
      <label for="chat-input">Message the Tactician</label>
      <input id="chat-input" v-model="draft" maxlength="1000" autocomplete="off" :disabled="loading" />
      <button type="submit" :disabled="loading || !draft.trim()">Send</button>
    </form>
  </aside>
</template>

<style scoped>
.chat { display: flex; flex-direction: column; gap: 0.5rem; width: 20rem; max-height: 32rem; padding: 1rem; border: 1px solid var(--color-border, #2a3242); border-radius: 0.5rem; }
h2 { margin: 0; font-size: 1.1rem; }
.log { list-style: none; margin: 0; padding: 0; overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 0.5rem; }
.log li { padding: 0.5rem 0.75rem; border-radius: 0.5rem; white-space: pre-wrap; }
.user { align-self: flex-end; background: var(--color-primary, #2d5bd7); }
.assistant { align-self: flex-start; background: var(--color-surface, #1c2230); }
.hint { opacity: 0.8; }
.error { margin: 0; color: var(--color-danger, #ff8080); }
form { display: flex; flex-wrap: wrap; gap: 0.5rem; }
label { width: 100%; font-size: 0.85rem; }
input { flex: 1; padding: 0.5rem; }
</style>
