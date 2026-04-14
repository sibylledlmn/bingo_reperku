<template>
  <div class="app">
    <!-- Toast refus -->
    <div v-if="rejectionToast" class="rejection-toast" @click="rejectionToast = null">
      {{ rejectionToast }}
    </div>

    <!-- Splash screen -->
    <SplashScreen v-if="!splashDone" @finish="splashDone = true" />

    <!-- Login -->
    <Login v-else-if="!currentUser" @login="handleLogin" />

    <!-- App principale -->
    <template v-else>
      <header class="app-header">
        <h1>BINGO REPERKU</h1>
        <div v-if="currentUser.isPureAdmin" class="header-info">
          <span class="user-name">👑</span>
        </div>
      </header>

      <main>
        <!-- Admin -->
        <AdminPanel v-if="currentUser.isPureAdmin" :user="currentUser" />

        <!-- Jeu pas encore lancé -->
        <div v-else-if="!gameStarted" style="text-align: center; padding: 60px 20px">
          <div style="font-size: 64px">🎪</div>
          <h2 style="margin: 16px 0 8px">Le festival n'a pas encore commencé !</h2>
          <p style="color: #666">Ta grille sera révélée au lancement du jeu.<br />Patience…</p>
        </div>

        <!-- Exclu -->
        <div v-else-if="excluded" style="text-align: center; padding: 60px 20px">
          <div style="font-size: 64px">🚫</div>
          <h2 style="color: #f44336; margin: 16px 0 8px">Tu es exclu(e)</h2>
          <p style="color: #666">Tu as atteint le nombre maximum de pénalités.<br />Pauline peut annuler ça si c'est une erreur.</p>
        </div>

        <!-- Jeu normal -->
        <template v-else>
          <BingoGrid :user="currentUser" @cell-click="handleCellClick" />

          <div class="lookalike-banner">
            <div class="lookalike-info">
              <span class="lookalike-icon">🦄</span>
              <div>
                <div class="lookalike-title">Trouve un sosie — 3 pts</div>
                <div class="lookalike-sub">
                  {{ lookalikeSubmitted
                    ? '✅ Soumis ! Pauline va valider.'
                    : "Tu as trouvé le sosie de quelqu'un du groupe ? Une seule tentative !" }}
                </div>
              </div>
            </div>
            <button v-if="!lookalikeSubmitted" class="btn-lookalike" @click="showLookalikeModal = true">
              Soumettre
            </button>
          </div>

          <div v-if="currentUser.name === 'Arnaud'" style="text-align: center; margin-top: 24px">
            <a href="tel:+33781922173" :style="{
              textDecoration: 'none',
              padding: '9px 18px',
              background: '#ff69b430',
              color: '#ff69b4',
              border: '2px solid #ff69b4',
              borderRadius: '10px',
              fontFamily: '\'Space Grotesk\', sans-serif',
              fontWeight: 700,
              fontSize: '14px',
              cursor: 'pointer',
              boxShadow: '0 0 14px #ff69b488',
            }">
              Appelle une femme mûre de ta région
            </a>
          </div>

          <Leaderboard :currentUser="currentUser" />
        </template>
      </main>

      <!-- Modals -->
      <ValidationModal
        v-if="showModal && selectedProp"
        :proposition="selectedProp"
        :submitting="submitting"
        @close="handleModalClose"
        @submit="handleValidationSubmit"
      />

      <LookalikeModal
        v-if="showLookalikeModal"
        :submitting="submitting"
        @close="!submitting && (showLookalikeModal = false)"
        @submit="handleLookalikeSubmit"
      />
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import Login from './components/Login.vue';
import BingoGrid from './components/BingoGrid.vue';
import Leaderboard from './components/Leaderboard.vue';
import AdminPanel from './components/AdminPanel.vue';
import ValidationModal from './components/ValidationModal.vue';
import LookalikeModal from './components/LookalikeModal.vue';
import SplashScreen from './components/SplashScreen.vue';
import { initPlayer, submitValidation, submitLookalike, onPlayerDoc, onGameStarted, onUserSubmissions } from './firebase/firestore';
import './App.css';

function getStoredUser() {
  try {
    const saved = localStorage.getItem('bingoUser');
    return saved ? JSON.parse(saved) : null;
  } catch (e) { return null; }
}
const currentUser = ref(getStoredUser());

const showModal          = ref(false);
const selectedProp       = ref(null);
const validationCallback = ref(null);
const showLookalikeModal = ref(false);
const lookalikeSubmitted = ref(false);
const splashDone         = ref(false);
const submitting         = ref(false);
const excluded           = ref(false);
const gameStarted        = ref(false);
const rejectionToast     = ref(null);

let prevPending = {};
let unsubPlayer, unsubSubmissions, unsubGame;

async function handleLogin(user) {
  localStorage.setItem('bingoUser', JSON.stringify(user));
  currentUser.value = user;
  if (!user.isPureAdmin) {
    initPlayer(user.name).catch(e => console.error('initPlayer:', e));
    subscribePlayer(user.name);
  }
}

function subscribePlayer(name) {
  unsubPlayer?.();
  unsubPlayer = onPlayerDoc(name, data => {
    lookalikeSubmitted.value = data.lookalikeSubmitted ?? false;
    excluded.value = data.excluded ?? false;
  });

  let firstSnapshot = true;
  unsubSubmissions?.();
  unsubSubmissions = onUserSubmissions(name, subs => {
    if (firstSnapshot) {
      subs.forEach(s => { prevPending[s.id] = s.status; });
      firstSnapshot = false;
      return;
    }
    subs.forEach(s => {
      if (prevPending[s.id] === 'pending' && s.status === 'rejected') {
        rejectionToast.value = `❌ Refusé : "${s.propText}"`;
        setTimeout(() => { rejectionToast.value = null; }, 5000);
      }
      prevPending[s.id] = s.status;
    });
  });
}

function handleCellClick(prop, callback) {
  selectedProp.value = prop;
  validationCallback.value = callback;
  showModal.value = true;
}

async function handleValidationSubmit(photoFile) {
  submitting.value = true;
  try {
    await submitValidation({
      userName: currentUser.value.name,
      propId: selectedProp.value.id,
      propText: selectedProp.value.text,
      difficulty: selectedProp.value.difficulty,
      requiresPhoto: selectedProp.value.requiresPhoto,
      photoFile,
    });
    if (validationCallback.value) validationCallback.value(true);
  } catch (e) {
    alert("Erreur lors de l'envoi. Réessaie !");
    console.error(e);
  } finally {
    submitting.value = false;
    showModal.value = false;
    selectedProp.value = null;
    validationCallback.value = null;
  }
}

function handleModalClose() {
  if (submitting.value) return;
  showModal.value = false;
  selectedProp.value = null;
  validationCallback.value = null;
}

async function handleLookalikeSubmit(photoFile, lookalikeName) {
  submitting.value = true;
  try {
    await submitLookalike({ submitterName: currentUser.value.name, lookalikeName, photoFile });
  } catch (e) {
    alert("Erreur lors de l'envoi. Réessaie !");
    console.error(e);
  } finally {
    submitting.value = false;
    showLookalikeModal.value = false;
  }
}

onMounted(() => {
  unsubGame = onGameStarted(val => { gameStarted.value = val; });
  if (currentUser.value && !currentUser.value.isPureAdmin) {
    subscribePlayer(currentUser.value.name);
  }
});

onUnmounted(() => {
  unsubPlayer?.();
  unsubSubmissions?.();
  unsubGame?.();
});
</script>
