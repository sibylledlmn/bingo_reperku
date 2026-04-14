<template>
  <div class="modal-overlay" @click="$emit('close')">
    <div class="modal-content" @click.stop>

      <div class="modal-header">
        <span class="modal-diff" style="color: #ff6644">🦄 Défi Sosie — 3 pts</span>
        <button class="modal-close" @click="$emit('close')">✕</button>
      </div>

      <h3 class="modal-title">Tu as trouvé le sosie de quelqu'un au festival ?</h3>

      <p class="modal-info">
        Prends une photo du sosie, indique à qui il ressemble, et Pauline décide.<br />
        <strong>Une seule tentative possible pour tout le festival !</strong>
      </p>

      <div class="photo-section">
        <label class="photo-label">
          📷 Photo du sosie
          <input type="file" accept="image/*" @change="handlePhotoChange" hidden />
          <span class="photo-btn">{{ photoFile ? '✅ Photo choisie' : 'Prendre / choisir une photo' }}</span>
        </label>
        <img v-if="photoPreview" :src="photoPreview" alt="Aperçu sosie" class="photo-preview" />
      </div>

      <div class="lookalike-name-section">
        <label class="lookalike-name-label">C'est le sosie de qui ?</label>
        <input
          type="text"
          class="lookalike-name-input"
          v-model="lookalikeName"
          maxlength="60"
        />
      </div>

      <div class="modal-buttons">
        <button class="btn-cancel" @click="$emit('close')">Annuler</button>
        <button
          class="btn-submit"
          @click="handleSubmit"
          :disabled="!photoFile || !lookalikeName.trim() || submitting"
        >
          {{ submitting ? 'Envoi en cours...' : 'Envoyer à Pauline ⚡' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import './LookalikeModal.css';

defineProps({
  submitting: { type: Boolean, default: false },
});
const emit = defineEmits(['close', 'submit']);

const photoFile = ref(null);
const photoPreview = ref(null);
const lookalikeName = ref('');

function handlePhotoChange(e) {
  const file = e.target.files[0];
  if (file) {
    photoFile.value = file;
    photoPreview.value = URL.createObjectURL(file);
  }
}

function handleSubmit() {
  if (!photoFile.value) {
    alert('📷 Une photo est obligatoire !');
    return;
  }
  if (!lookalikeName.value.trim()) {
    alert('Indique le nom du sosie !');
    return;
  }
  emit('submit', photoFile.value, lookalikeName.value.trim());
}
</script>