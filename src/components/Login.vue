<template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-logo">⚡</div>
      <h1>BINGO REPERKU</h1>

      <form @submit.prevent="handleSubmit">
        <select v-model="selectedName" required @change="error = ''; pin = ''">
          <option value="">— Sélectionne ton prénom —</option>
          <option v-for="p in participants" :key="p.id" :value="p.name">
            {{ p.name }}{{ p.isPureAdmin ? ' 👑' : '' }}
          </option>
        </select>

        <input
          v-if="selectedName"
          type="text"
          placeholder="Code à 4 chiffres"
          v-model="pin"
          maxlength="4"
          inputmode="numeric"
          autofocus
          style="margin-top: 12px"
          @input="error = ''"
        />

        <p v-if="error" style="color: #f44336; font-size: 14px; margin: 8px 0 0">{{ error }}</p>

        <button type="submit" :disabled="!selectedName || pin.length !== 4">
          C'EST PARTI ⚡
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { participants } from '../firebase/data';
import './Login.css';

const emit = defineEmits(['login']);

const selectedName = ref('');
const pin = ref('');
const error = ref('');

function handleSubmit() {
  if (!selectedName.value) return;
  const user = participants.find(p => p.name === selectedName.value);
  if (!user) return;
  if (user.pin !== pin.value) {
    error.value = 'Code incorrect, réessaie !';
    pin.value = '';
    return;
  }
  emit('login', user);
}
</script>