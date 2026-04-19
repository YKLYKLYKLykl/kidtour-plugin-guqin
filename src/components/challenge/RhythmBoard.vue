<!-- src/components/challenge/RhythmBoard.vue -->
<template>
  <div
    class="rhythm-board relative flex flex-col justify-around py-4 bg-[#DF9D5B] rounded-l-[40px] overflow-hidden"
    :style="{ width: boardWidth }"
  >
    <!-- 木纹质感与光影 -->
    <div
      class="absolute inset-0 bg-gradient-to-r from-amber-600/40 to-transparent pointer-events-none"
    ></div>
    <div
      class="absolute inset-0 opacity-15 pointer-events-none"
      style="
        background: repeating-linear-gradient(
          0deg,
          transparent,
          transparent 15px,
          rgba(255, 255, 255, 0.4) 16px
        );
      "
    ></div>

    <!-- 发光判定线 -->
    <div
      class="absolute top-0 bottom-0 w-[4px] rounded-full z-20 pointer-events-none"
      :style="{
        left: judgeLineX + 'px',
        background:
          'linear-gradient(to bottom, rgba(255,215,0,0), #FFD700, #FFA500, #FFD700, rgba(255,215,0,0))',
      }"
    >
      <div class="absolute inset-0 blur-[4px] bg-yellow-400 opacity-80" />
    </div>

    <!-- 七根弦轨道 -->
    <div
      v-for="stringIndex in 7"
      :key="stringIndex"
      class="relative flex items-center"
      :style="{ height: trackHeight + 'px' }"
    >
      <!-- 判定区点击热区 -->
      <div
        class="absolute z-10 cursor-pointer rounded-2xl transition-all duration-100"
        :style="{
          left: `${judgeLineX - 30}px`,
          width: '60px',
          height: `${trackHeight - 4}px`,
        }"
        :class="
          hitFeedback[stringIndex] === 'perfect'
            ? 'bg-yellow-300/50'
            : hitFeedback[stringIndex] === 'good'
              ? 'bg-emerald-300/50'
              : hitFeedback[stringIndex] === 'miss'
                ? 'bg-red-300/30'
                : 'bg-white/0 hover:bg-white/20'
        "
        @pointerdown="onHit(stringIndex)"
      />

      <!-- 弦体 (贯穿木板) -->
      <div
        class="absolute left-0 w-full bg-white/90 rounded-full transition-all duration-150 origin-left z-0"
        :style="{ height: `${stringIndex * 0.4 + 1.2}px` }"
        :class="{
          'scale-y-150 bg-white shadow-[0_0_12px_rgba(255,255,255,0.8)]':
            activeStrings[stringIndex],
        }"
      />

      <!-- 弦号 + 音名标注 -->
      <div
        class="absolute z-10 flex flex-col items-center pointer-events-none"
        :style="{ left: `${judgeLineX + 30}px` }"
      >
        <span class="text-xs font-black text-amber-900 leading-none">{{
          STRING_CONFIG[stringIndex].name
        }}</span>
        <span
          class="text-[10px] text-amber-800 font-bold bg-white/40 px-1.5 rounded-full mt-1"
          >{{ stringIndex }} 弦</span
        >
      </div>

      <!-- 绑弦的结 (岳山细节) -->
      <div
        class="absolute right-6 w-5 h-5 rounded-full bg-white/90 shadow-md flex items-center justify-center z-10"
      >
        <div class="w-2 h-2 rounded-full bg-amber-700"></div>
      </div>

      <!-- 弦被击中时的涟漪动画 -->
      <transition name="ripple">
        <div
          v-if="hitFeedback[stringIndex]"
          :key="hitFeedback[stringIndex] + hitTimestamp[stringIndex]"
          class="absolute z-30 rounded-full pointer-events-none"
          :style="{
            left: `${judgeLineX}px`,
            width: '48px',
            height: '48px',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            border: `4px solid ${hitFeedback[stringIndex] === 'perfect' ? '#FFD700' : hitFeedback[stringIndex] === 'good' ? '#34D399' : '#F87171'}`,
          }"
        />
      </transition>
    </div>
  </div>
</template>

<script setup>
import { reactive } from "vue";
import { useAudio } from "@/composables/useAudio.js";

const { playString } = useAudio();

const props = defineProps({
  boardWidth: { type: String, default: "280px" },
  judgeLineX: { type: Number, default: 60 },
  trackHeight: { type: Number, default: 48 },
  guqinBodyWidth: { type: Number, default: 180 }, // 这个属性在这个新布局里不再需要控制div，仅作保留
});

const emit = defineEmits(["hit"]);

const STRING_CONFIG = {
  1: { name: "宫" },
  2: { name: "商" },
  3: { name: "角" },
  4: { name: "徵" },
  5: { name: "羽" },
  6: { name: "宫" },
  7: { name: "商" },
};

const activeStrings = reactive({
  1: false,
  2: false,
  3: false,
  4: false,
  5: false,
  6: false,
  7: false,
});
const hitFeedback = reactive({
  1: null,
  2: null,
  3: null,
  4: null,
  5: null,
  6: null,
  7: null,
});
const hitTimestamp = reactive({ 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0 });

const onHit = (stringIndex) => {
  playString(stringIndex, 1.5);
  triggerVibration(stringIndex);
  emit("hit", { stringIndex, time: performance.now() });
};

const showFeedback = (stringIndex, type) => {
  if (type === "miss") return;
  hitFeedback[stringIndex] = type;
  hitTimestamp[stringIndex] = Date.now();
  setTimeout(() => {
    hitFeedback[stringIndex] = null;
  }, 300);
};

const triggerVibration = (stringIndex) => {
  activeStrings[stringIndex] = true;
  setTimeout(() => {
    activeStrings[stringIndex] = false;
  }, 150); // 缩短动画，更干脆
};

defineExpose({ showFeedback, triggerVibration });
</script>

<style scoped>
.ripple-enter-active {
  animation: ripple-out 0.3s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
}
@keyframes ripple-out {
  0% {
    transform: translate(-50%, -50%) scale(0.3);
    opacity: 1;
  }
  100% {
    transform: translate(-50%, -50%) scale(1.8);
    opacity: 0;
  }
}
</style>
