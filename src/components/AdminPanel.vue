<template>
  <div v-if="user.isPureAdmin" class="admin-panel">
    <h2>👑 Panel Admin — Pauline</h2>

    <div style="text-align: center; margin-bottom: 16px">
      <button
        @click="toggleGame"
        :style="{
          padding: '10px 24px',
          fontSize: '15px',
          fontWeight: 'bold',
          borderRadius: '8px',
          border: 'none',
          cursor: 'pointer',
          background: gameStarted ? '#e74c3c' : '#2ecc71',
          color: '#fff',
        }"
      >
        {{ gameStarted ? '🔒 Cacher les grilles' : '🚀 Lancer le jeu' }}
      </button>
      <div style="font-size: 12px; color: #888; margin-top: 6px">
        {{ gameStarted ? 'Les grilles sont visibles pour tous les joueurs' : 'Les grilles sont cachées — joueurs en attente' }}
      </div>
    </div>

    <div class="admin-tabs">
      <button :class="['tab-btn', { active: activeTab === 'validations' }]" @click="activeTab = 'validations'">
        Demandes <span v-if="pending.length > 0" class="badge">{{ pending.length }}</span>
      </button>
      <button :class="['tab-btn', { active: activeTab === 'toutes' }]" @click="activeTab = 'toutes'">
        Toutes les props
      </button>
      <button :class="['tab-btn', { active: activeTab === 'penalites' }]" @click="activeTab = 'penalites'">
        Pénalités
      </button>
      <button :class="['tab-btn', { active: activeTab === 'sosie' }]" @click="activeTab = 'sosie'">
        Sosie <span v-if="lookalikes.length > 0" class="badge">{{ lookalikes.length }}</span>
      </button>
      <button :class="['tab-btn', { active: activeTab === 'classement' }]" @click="activeTab = 'classement'">
        Classement
      </button>
    </div>

    <!-- Demandes joueurs -->
    <div v-if="activeTab === 'validations'" class="admin-section">
      <h3>Demandes joueurs — ordre chronologique</h3>
      <p v-if="pending.length === 0" class="no-items">Aucune demande en attente ✅</p>
      <div v-for="req in pending" :key="req.id" class="validation-card">
        <div class="val-header">
          <span class="val-player">{{ req.userName }}</span>
          <span :class="['val-diff', `diff-${req.difficulty}`]">{{ DIFF_LABEL[req.difficulty] }} ({{ req.difficulty }} pt{{ req.difficulty > 1 ? 's' : '' }})</span>
          <span class="val-time">{{ formatTime(req.submittedAt) }}</span>
        </div>
        <div class="val-prop">« {{ req.propText }} »</div>
        <img v-if="req.photoUrl" :src="req.photoUrl" alt="Preuve" class="val-photo" />
        <p v-if="!req.requiresPhoto" class="val-no-photo">Pas de photo requise</p>
        <div class="val-buttons">
          <button class="btn-approve" @click="handleValidation(req, true)">✅ Valider pour tous</button>
          <button class="btn-reject" @click="handleValidation(req, false)">❌ Refuser</button>
        </div>
      </div>
    </div>

    <!-- Toutes les propositions -->
    <div v-if="activeTab === 'toutes'" class="admin-section">
      <h3>Valider une proposition directement</h3>
      <div class="filter-bar">
        <button
          v-for="d in [0, 1, 2, 3]"
          :key="d"
          :class="['filter-btn', { active: filterDiff === d }]"
          @click="filterDiff = d"
        >
          {{ d === 0 ? 'Toutes' : `${DIFF_LABEL[d]} ${DIFF_BY_LEVEL[d]}` }}
        </button>
      </div>
      <div class="all-props-list">
        <div
          v-for="prop in filteredProps"
          :key="prop.id"
          :class="['prop-row', { 'prop-validated': validatedProps[prop.id] }]"
        >
          <div class="prop-info">
            <span :class="['val-diff', `diff-${prop.difficulty}`]">{{ DIFF_LABEL[prop.difficulty] }}</span>
            <span class="prop-text">{{ prop.text }}</span>
            <span v-if="prop.requiresPhoto" class="photo-badge-small">📷</span>
          </div>
          <button
            :class="validatedProps[prop.id] ? 'btn-unvalidate' : 'btn-direct-validate'"
            @click="validatedProps[prop.id] ? handleDirectUnvalidate(prop.id) : handleDirectValidate(prop)"
          >
            {{ validatedProps[prop.id] ? '↩ Annuler' : '✅ Valider' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Pénalités -->
    <div v-if="activeTab === 'penalites'" class="admin-section">
      <h3>Donner une pénalité ({{ GAME_RULES.penaltyPoints }} pt • exclu à {{ GAME_RULES.maxPenalties }} pénalités)</h3>
      <p v-if="penaltyPlayers.length === 0" class="no-items">Aucun joueur connecté pour l'instant.</p>
      <div
        v-for="p in penaltyPlayers"
        :key="p.name"
        :class="['penalty-row', { excluded: p.excluded }]"
      >
        <div class="pen-info">
          <span class="pen-name">{{ p.name }}</span>
          <span class="pen-points">{{ p.points }} pts</span>
          <span class="pen-penalties">
            <span
              v-for="i in GAME_RULES.maxPenalties"
              :key="i"
              :class="['pen-dot', { filled: i <= p.penalties }]"
            >●</span>
          </span>
          <span v-if="p.excluded" class="excluded-label">EXCLU</span>
        </div>
        <div style="display: flex; gap: 8px">
          <button class="btn-penalty" :disabled="p.penalties === 0" @click="handleRemovePenalty(p.name)">−</button>
          <button class="btn-penalty" :disabled="p.excluded" @click="handlePenalty(p.name)">+ ⚠️</button>
        </div>
      </div>
    </div>

    <!-- Classement -->
    <div v-if="activeTab === 'classement'" class="admin-section">
      <h3>Classement en direct</h3>
      <p v-if="gamePlayers.length === 0" class="no-items">Aucun joueur connecté pour l'instant.</p>
      <div
        v-for="(p, i) in sortedPlayers"
        :key="p.name"
        :class="['penalty-row', { excluded: p.excluded }]"
      >
        <div class="pen-info">
          <span style="width: 24px; font-weight: bold">
            {{ i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.` }}
          </span>
          <span class="pen-name">{{ p.name }}</span>
          <span class="pen-points">{{ p.points }} pts</span>
          <span v-if="p.penalties > 0" style="color: #f39c12; font-size: 13px">⚠️ ×{{ p.penalties }}</span>
          <span v-if="p.excluded" class="excluded-label">EXCLU</span>
        </div>
      </div>
    </div>

    <!-- Sosie -->
    <div v-if="activeTab === 'sosie'" class="admin-section">
      <h3>Défi Sosie (3 pts)</h3>
      <p v-if="lookalikes.length === 0" class="no-items">Aucune demande sosie en attente ✅</p>
      <div v-for="l in lookalikes" :key="l.id" class="validation-card">
        <div class="val-header">
          <span class="val-player">{{ l.submitterName }}</span>
          <span class="val-time">{{ formatTime(l.submittedAt) }}</span>
        </div>
        <div class="val-prop">Sosie de : <strong>{{ l.lookalikeName }}</strong></div>
        <img :src="l.photoUrl" alt="Sosie" class="val-photo" />
        <div class="val-buttons">
          <button class="btn-approve" @click="handleLookalike(l, true)">✅ Valider (+3 pts)</button>
          <button class="btn-reject" @click="handleLookalike(l, false)">❌ Refuser</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { GAME_RULES, propositions, participants } from '../firebase/data';
import {
  onPendingSubmissions, onPlayers, onPendingLookalike, onValidatedProps,
  approveSubmission, rejectSubmission,
  directValidateProp, directUnvalidateProp,
  givePenalty, removePenalty, approveLookalike, rejectLookalike,
  onGameStarted, setGameStarted,
} from '../firebase/firestore';
import './AdminPanel.css';

const props = defineProps({
  user: { type: Object, required: true },
});

const DIFF_LABEL    = { 1: '★', 2: '★★', 3: '★★★' };
const DIFF_BY_LEVEL = { 1: 'Facile', 2: 'Moyen', 3: 'Difficile' };

const pending        = ref([]);
const players        = ref([]);
const lookalikes     = ref([]);
const validatedProps = ref({});
const activeTab      = ref('validations');
const filterDiff     = ref(0);
const gameStarted    = ref(false);

const filteredProps = computed(() =>
  filterDiff.value === 0 ? propositions : propositions.filter(p => p.difficulty === filterDiff.value)
);

const noPenaltyNames = new Set(participants.filter(p => p.noPenalty).map(p => p.name));
const gamePlayers    = computed(() => players.value.filter(p => !p.isPureAdmin));
const penaltyPlayers = computed(() => gamePlayers.value.filter(p => !noPenaltyNames.has(p.name)));
const sortedPlayers  = computed(() =>
  [...gamePlayers.value].sort((a, b) => (b.points - a.points) || (a.lastScoredAt - b.lastScoredAt))
);

function formatTime(date) {
  if (!date) return '';
  const diffMin = Math.round((Date.now() - date) / 60000);
  if (diffMin < 1)  return 'à l\'instant';
  if (diffMin < 60) return `il y a ${diffMin} min`;
  return `il y a ${Math.round(diffMin / 60)}h`;
}

async function handleValidation(req, approved) {
  if (approved) await approveSubmission(req);
  else          await rejectSubmission(req.id);
}

async function handleDirectValidate(prop) {
  await directValidateProp(prop.id, prop.difficulty);
}

async function handleDirectUnvalidate(propId) {
  await directUnvalidateProp(propId);
}

async function handlePenalty(playerName) {
  await givePenalty(playerName, GAME_RULES.maxPenalties);
}

async function handleRemovePenalty(playerName) {
  await removePenalty(playerName);
}

async function handleLookalike(submission, approved) {
  if (approved) await approveLookalike(submission);
  else          await rejectLookalike(submission.id);
}

async function toggleGame() {
  await setGameStarted(!gameStarted.value);
}

let unsubs = [];

onMounted(() => {
  if (!props.user.isPureAdmin) return;
  unsubs = [
    onPendingSubmissions(data => { pending.value = data; }),
    onPlayers(data => { players.value = data; }),
    onPendingLookalike(data => { lookalikes.value = data; }),
    onValidatedProps(data => { validatedProps.value = data; }),
    onGameStarted(val => { gameStarted.value = val; }),
  ];
});

onUnmounted(() => {
  unsubs.forEach(u => u?.());
});
</script>