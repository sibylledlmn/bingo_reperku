<template>
  <div :class="['splash', { 'splash-fadeout': fadeOut }]">
    <div class="splash-content">
      <div :class="['splash-title', { visible: textVisible }]">
        BINGO<br />REPERKU
      </div>
      <div :class="['splash-sub', { visible: subVisible }]">
        REPERKUSOUND 2026
      </div>

      <div class="splash-bar-container">
        <div class="splash-bar-fill" :style="{ width: `${progress}%` }" />
        <div class="splash-bar-glow" :style="{ left: `${progress}%` }" />
      </div>

      <div class="splash-percent">{{ Math.round(progress) }}%</div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import './SplashScreen.css';

const emit = defineEmits(['finish']);

const progress = ref(0);
const textVisible = ref(false);
const subVisible = ref(false);
const fadeOut = ref(false);

let t1, t2, interval;

onMounted(() => {
  t1 = setTimeout(() => { textVisible.value = true; }, 200);
  t2 = setTimeout(() => { subVisible.value = true; }, 700);

  let current = 0;
  interval = setInterval(() => {
    current += Math.random() * 8 + 3;
    if (current >= 100) {
      current = 100;
      clearInterval(interval);
      setTimeout(() => { fadeOut.value = true; }, 300);
      setTimeout(() => emit('finish'), 800);
    }
    progress.value = Math.min(current, 100);
  }, 60);
});

onUnmounted(() => {
  clearTimeout(t1);
  clearTimeout(t2);
  clearInterval(interval);
});
</script>