<template>
  <div v-if="scores.length > 0" class="leaderboard-container">
    <h2>CLASSEMENT</h2>
    <div class="leaderboard">
      <div
        v-for="(score, i) in scores"
        :key="score.name"
        :class="['lb-row', { 'current-user': score.name === currentUser?.name, 'last-place': i === scores.length - 1 }]"
      >
        <div class="lb-rank">{{ rankIcon(i) }}</div>
        <div class="lb-name">{{ score.name }}</div>
        <div class="lb-points">{{ score.points }} pts</div>
        <div v-if="score.penalties > 0" class="lb-penalties" title="Pénalités">⚠️ ×{{ score.penalties }}</div>
      </div>
    </div>
    <div class="lb-bingo-status">
      <div v-for="{ key, label, icon } in bingoCategories" :key="key" class="lb-bingo-row">
        <span class="lb-bingo-icon">{{ icon }}</span>
        <span class="lb-bingo-label">Bingo {{ label }}</span>
        <span :class="['lb-bingo-winner', bingos[key] ? 'claimed' : 'unclaimed']">
          {{ bingos[key] ? bingos[key] : '—' }}
        </span>
      </div>
    </div>
    <div class="lb-legend">
      <span>★ Facile = 1pt</span>
      <span>★★ Moyen = 2pts</span>
      <span>★★★ Difficile = 3pts</span>
      <span>🎯 Bingo = +5pts (unique)</span>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { onPlayers, onBingoClaimed } from '../firebase/firestore';
import './Leaderboard.css';

defineProps({
  currentUser: { type: Object, default: null },
});

const scores = ref([]);
const bingos = ref({});

const bingoCategories = [
  { key: 'ligne',     label: 'Ligne',     icon: '➡️' },
  { key: 'colonne',   label: 'Colonne',   icon: '⬇️' },
  { key: 'diagonale', label: 'Diagonale', icon: '↘️' },
];

function rankIcon(i) {
  if (i === 0) return '🥇';
  if (i === 1) return '🥈';
  if (i === 2) return '🥉';
  if (i === scores.value.length - 1) return '💩';
  return `${i + 1}.`;
}

let unsubPlayers, unsubBingos;

onMounted(() => {
  unsubPlayers = onPlayers(players => {
    scores.value = players
      .filter(p => !p.excluded && !p.isPureAdmin)
      .sort((a, b) => (b.points - a.points) || (a.lastScoredAt - b.lastScoredAt));
  });
  unsubBingos = onBingoClaimed(data => { bingos.value = data; });
});

onUnmounted(() => {
  unsubPlayers?.();
  unsubBingos?.();
});
</script>
