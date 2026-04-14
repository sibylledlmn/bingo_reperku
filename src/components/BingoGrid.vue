<template>
  <div class="bingo-container">
    <div v-if="loading">
      <p style="text-align: center">Chargement de ta grille...</p>
    </div>
    <template v-else>
      <h2>Ta grille, {{ user.name }} !</h2>
      <div class="bingo-grid">
        <div
          v-for="(prop, idx) in grid"
          :key="prop.id"
          :class="['bingo-cell', cellStatus(prop), `diff-${prop.difficulty}`, { 'bingo-line': bingoIndices.has(idx) }]"
          :title="DIFFICULTY_COLORS[prop.difficulty].title"
          @click="handleCellClick(prop)"
        >
          <span :class="['difficulty-badge', `diff-${prop.difficulty}`]">
            {{ DIFFICULTY_COLORS[prop.difficulty].label }}
          </span>
          <div class="cell-content">{{ prop.text }}</div>
          <span v-if="prop.requiresPhoto" class="photo-badge">📷</span>
          <div v-if="cellStatus(prop) === 'pending'" class="status-overlay pending-overlay">⏳ En attente</div>
          <div v-if="cellStatus(prop) === 'validated'" class="status-overlay validated-overlay">✔</div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { propositions, GAME_RULES, participants } from '../firebase/data';
import { loadGrid, saveGrid, onValidatedProps, onUserSubmissions, BINGO_LINES } from '../firebase/firestore';
import './BingoGrid.css';

const props = defineProps({
  user: { type: Object, required: true },
});
const emit = defineEmits(['cell-click']);

const DIFFICULTY_COLORS = {
  1: { label: '★',   class: 'diff-1', title: 'Facile — 1 pt' },
  2: { label: '★★',  class: 'diff-2', title: 'Moyen — 2 pts' },
  3: { label: '★★★', class: 'diff-3', title: 'Difficile — 3 pts' },
};

const PROP_MAP = Object.fromEntries(propositions.map(p => [p.id, p]));

function buildGrid(userName) {
  const available = propositions.filter(p => !p.mentions.includes(userName));
  const byLevel = { 1: [], 2: [], 3: [] };
  available.forEach(p => byLevel[p.difficulty].push(p));
  Object.values(byLevel).forEach(arr => arr.sort(() => Math.random() - 0.5));
  const { gridComposition } = GAME_RULES;
  const selected = [
    ...byLevel[3].slice(0, gridComposition[3]),
    ...byLevel[2].slice(0, gridComposition[2]),
    ...byLevel[1].slice(0, gridComposition[1]),
  ];
  return selected.sort(() => Math.random() - 0.5);
}

const grid = ref([]);
const loading = ref(true);
const pendingCells = ref({});
const validatedCells = ref({});

const bingoIndices = computed(() => {
  const set = new Set();
  if (grid.value.length === 16) {
    BINGO_LINES.forEach(line => {
      if (line.every(idx => grid.value[idx] && validatedCells.value[grid.value[idx].id])) {
        line.forEach(idx => set.add(idx));
      }
    });
  }
  return set;
});

function cellStatus(prop) {
  if (validatedCells.value[prop.id]) return 'validated';
  if (pendingCells.value[prop.id]) return 'pending';
  return '';
}

function handleCellClick(prop) {
  if (validatedCells.value[prop.id] || pendingCells.value[prop.id]) return;
  emit('cell-click', prop, (validated) => {
    if (validated) pendingCells.value = { ...pendingCells.value, [prop.id]: true };
  });
}

let unsubValidated, unsubSubmissions;

onMounted(async () => {
  loading.value = true;
  try {
    const participant = participants.find(p => p.name === props.user.name);
    if (participant?.presetGridIds) {
      grid.value = participant.presetGridIds.map(id => PROP_MAP[id]).filter(Boolean);
      saveGrid(props.user.name, participant.presetGridIds).catch(e => console.error('saveGrid:', e));
    } else {
      const savedIds = await loadGrid(props.user.name);
      if (savedIds) {
        grid.value = savedIds.map(id => PROP_MAP[id]).filter(Boolean);
      } else {
        const newGrid = buildGrid(props.user.name);
        grid.value = newGrid;
        saveGrid(props.user.name, newGrid.map(p => p.id)).catch(e => console.error('saveGrid:', e));
      }
    }
  } catch (e) {
    console.error('loadGrid:', e);
    grid.value = buildGrid(props.user.name);
  } finally {
    loading.value = false;
  }

  unsubValidated = onValidatedProps(data => { validatedCells.value = data; });
  unsubSubmissions = onUserSubmissions(props.user.name, subs => {
    const pending = {};
    subs.forEach(s => { if (s.status === 'pending') pending[s.propId] = true; });
    pendingCells.value = pending;
  });
});

onUnmounted(() => {
  unsubValidated?.();
  unsubSubmissions?.();
});
</script>
