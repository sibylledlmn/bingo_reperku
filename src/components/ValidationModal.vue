<template>
  <div class="modal-overlay" @click="$emit('close')">
    <div class="modal-content" @click.stop>

      <div class="modal-header">
        <span class="modal-diff" :style="{ color: diff.color }">
          {{ diff.label }} — {{ diff.pts }}
        </span>
        <button class="modal-close" @click="$emit('close')">✕</button>
      </div>

      <h3 class="modal-title">« {{ proposition.text }} »</h3>

      <p class="modal-info">
        Ta demande sera envoyée à Pauline qui la validera pour tout le monde.
        <template v-if="proposition.difficulty > 1">
          Le premier à soumettre gagne <strong>+1 pt bonus</strong> en plus !
        </template>
      </p>

      <div v-if="proposition.requiresPhoto" class="photo-section">
        <label class="photo-label">
          📷 Photo obligatoire
          <input type="file" accept="image/*" @change="handlePhotoChange" hidden />
          <span class="photo-btn">{{ photoFile ? '✅ Photo choisie' : 'Choisir une photo' }}</span>
        </label>
        <img v-if="photoPreview" :src="photoPreview" alt="Aperçu" class="photo-preview" />
      </div>
      <div v-else class="no-photo-section">
        <p>✅ Pas de photo requise — Pauline validera sur ta parole</p>
      </div>

      <div class="modal-buttons">
        <button class="btn-cancel" @click="$emit('close')">Annuler</button>
        <button
          class="btn-submit"
          @click="handleSubmit"
          :disabled="(proposition.requiresPhoto && !photoFile) || submitting"
        >
          {{ submitting ? 'Envoi en cours...' : 'Envoyer à Pauline ⚡' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import './ValidationModal.css';

const props = defineProps({
  proposition: { type: Object, required: true },
  submitting: { type: Boolean, default: false },
});
const emit = defineEmits(['close', 'submit']);

const DIFF_INFO = {
  1: { label: '★ Facile',   color: '#aaa',    pts: '1 pt' },
  2: { label: '★★ Moyen',  color: '#00aaff', pts: '2 pts' },
  3: { label: '★★★ Dur',   color: '#ff6644', pts: '3 pts' },
};

const diff = computed(() => DIFF_INFO[props.proposition.difficulty] || DIFF_INFO[1]);

const photoFile = ref(null);
const photoPreview = ref(null);

function handlePhotoChange(e) {
  const file = e.target.files[0];
  if (file) {
    photoFile.value = file;
    photoPreview.value = URL.createObjectURL(file);
  }
}

function handleSubmit() {
  if (props.proposition.requiresPhoto && !photoFile.value) {
    alert('📷 Une photo est obligatoire pour cette proposition !');
    return;
  }
  emit('submit', photoFile.value);
}
</script>