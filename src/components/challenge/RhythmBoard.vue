<!-- src\components\challenge\RhythmBoard.vue -->
<template>
  <div
    class="rhythm-board relative flex flex-col justify-around py-3"
    :style="{ width: boardWidth }"
  >
    <!-- 判定线 -->
    <div
      class="absolute top-0 bottom-0 w-[3px] rounded-full z-20 pointer-events-none"
      :style="{
        left: judgeLineX + 'px',
        background:
          'linear-gradient(to bottom, transparent, #FFD700, #FFA500, #FFD700, transparent)',
      }"
    >
      <!-- 判定线发光效果 -->
      <div class="absolute inset-0 blur-sm bg-yellow-400 opacity-60" />
    </div>

    <!-- 七根弦轨道 -->
    <div
      v-for="stringIndex in 7"
      :key="stringIndex"
      class="relative flex items-center"
      :style="{ height: trackHeight + 'px' }"
    >
      <!-- 轨道背景线 -->
      <div
        class="absolute left-0 right-0 rounded-full pointer-events-none"
        :style="{
          height: `${stringIndex * 0.35 + 0.8}px`,
          background: 'rgba(200, 136, 58, 0.15)',
        }"
      />

      <!-- 判定区点击热区 -->
      <div
        class="absolute z-10 cursor-pointer rounded-lg transition-all duration-100"
        :style="{
          left: `${judgeLineX - 28}px`,
          width: '56px',
          height: `${trackHeight - 4}px`,
        }"
        :class="
          hitFeedback[stringIndex] === 'perfect'
            ? 'bg-yellow-300/40'
            : hitFeedback[stringIndex] === 'good'
              ? 'bg-emerald-300/40'
              : hitFeedback[stringIndex] === 'miss'
                ? 'bg-red-300/20'
                : 'bg-white/0 hover:bg-white/10'
        "
        @pointerdown="onHit(stringIndex)"
      />

      <!-- 弦号 + 音名标注（判定线右侧） -->
      <div
        class="absolute z-10 flex flex-col items-center pointer-events-none"
        :style="{ left: `${judgeLineX + 18}px` }"
      >
        <span class="text-[11px] font-black text-[#C8883A] leading-none">
          {{ STRING_CONFIG[stringIndex].name }}
        </span>
        <span class="text-[9px] text-[#C8B090] font-mono leading-none mt-0.5">
          {{ stringIndex }}弦
        </span>
      </div>

      <!-- 弦被击中时的涟漪动画 -->
      <transition name="ripple">
        <div
          v-if="hitFeedback[stringIndex]"
          :key="hitFeedback[stringIndex] + hitTimestamp[stringIndex]"
          class="absolute z-30 rounded-full pointer-events-none"
          :style="{
            left: `${judgeLineX - 20}px`,
            width: '40px',
            height: '40px',
            top: '50%',
            transform: 'translateY(-50%)',
            border: `3px solid ${hitFeedback[stringIndex] === 'perfect' ? '#FFD700' : hitFeedback[stringIndex] === 'good' ? '#34D399' : '#F87171'}`,
          }"
        />
      </transition>
    </div>

    <!-- 右侧古琴琴体装饰 -->
    <div
      class="absolute top-0 bottom-0 right-0 rounded-tl-[40px] rounded-bl-[40px] overflow-hidden pointer-events-none"
      :style="{ width: `${guqinBodyWidth}px` }"
    >
      <!-- 木色渐变琴体 -->
      <div
        class="absolute inset-0 bg-gradient-to-l from-[#8B5E2A] via-[#C8883A] to-[#F5D79B] opacity-90"
      />
      <!-- 木纹 -->
      <div
        class="absolute inset-0 opacity-10"
        style="
          background: repeating-linear-gradient(
            0deg,
            transparent,
            transparent 12px,
            rgba(255, 255, 255, 0.4) 13px
          );
        "
      />
      <!-- 七根弦延伸到琴体上 -->
      <div class="absolute inset-0 flex flex-col justify-around py-3">
        <div
          v-for="stringIndex in 7"
          :key="stringIndex"
          class="relative flex items-center"
          :style="{ height: trackHeight + 'px' }"
        >
          <div
            class="w-full rounded-r-full"
            :style="{
              height: `${stringIndex * 0.35 + 0.8}px`,
              background: activeStrings[stringIndex]
                ? 'rgba(255, 248, 200, 1)'
                : 'rgba(255, 255, 255, 0.6)',
              boxShadow: activeStrings[stringIndex]
                ? '0 0 8px 2px rgba(255, 230, 100, 0.8)'
                : 'none',
            }"
            :class="{ 'string-vibrate': activeStrings[stringIndex] }"
          />
        </div>
      </div>
      <!-- 十三徽 -->
      <div
        class="absolute right-3 top-0 bottom-0 flex flex-col justify-around py-6 opacity-50"
      >
        <div
          v-for="i in 7"
          :key="i"
          class="w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_4px_rgba(255,255,255,0.8)]"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, computed } from "vue";
import { useAudio } from "@/composables/useAudio.js";

const { playString } = useAudio();

// ── Props ──
const props = defineProps({
  // 整个 RhythmBoard 的宽度
  boardWidth: {
    type: String,
    default: "220px",
  },
  // 判定线距左侧的距离
  judgeLineX: {
    type: Number,
    default: 40,
  },
  // 每条轨道高度
  trackHeight: {
    type: Number,
    default: 48,
  },
  // 右侧琴体宽度
  guqinBodyWidth: {
    type: Number,
    default: 140,
  },
});

// ── Emits ──
const emit = defineEmits(["hit"]);

// ── 弦配置 ──
const STRING_CONFIG = {
  1: { name: "宫", note: "C3", freq: 130.8 },
  2: { name: "商", note: "D3", freq: 146.8 },
  3: { name: "角", note: "E3", freq: 164.8 },
  4: { name: "徵", note: "G3", freq: 196.0 },
  5: { name: "羽", note: "A3", freq: 220.0 },
  6: { name: "宫", note: "C4", freq: 261.6 },
  7: { name: "商", note: "D4", freq: 293.7 },
};

// ── 状态 ──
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

// ── 玩家点击判定区 ──
const onHit = (stringIndex) => {
  // 播放音效
  playString(stringIndex, 1.5);

  // 弦振动动画
  activeStrings[stringIndex] = true;
  setTimeout(() => {
    activeStrings[stringIndex] = false;
  }, 400);

  // 向父组件上报击打事件（父组件判断 Perfect/Good/Miss）
  emit("hit", { stringIndex, time: performance.now() });
};

// ── 由父组件调用：展示判定结果反馈 ──
const showFeedback = (stringIndex, type) => {
  hitFeedback[stringIndex] = type;
  hitTimestamp[stringIndex] = Date.now();
  setTimeout(() => {
    hitFeedback[stringIndex] = null;
  }, 400);
};

const triggerVibration = (stringIndex) => {
  // 播放音效
  playString(stringIndex, 1.5);
  // 弦振动动画
  activeStrings[stringIndex] = true;
  setTimeout(() => {
    activeStrings[stringIndex] = false;
  }, 400);
};

// 暴露给父组件调用
defineExpose({ showFeedback, triggerVibration });
</script>

<style scoped>
.string-vibrate {
  animation: string-vibrate 0.4s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
}
@keyframes string-vibrate {
  0% {
    transform: translateY(0);
  }
  15% {
    transform: translateY(-3px);
  }
  30% {
    transform: translateY(3px);
  }
  45% {
    transform: translateY(-1.5px);
  }
  60% {
    transform: translateY(1.5px);
  }
  100% {
    transform: translateY(0);
  }
}

.ripple-enter-active {
  animation: ripple-out 0.4s ease-out forwards;
}
@keyframes ripple-out {
  0% {
    transform: translateY(-50%) scale(0.5);
    opacity: 1;
  }
  100% {
    transform: translateY(-50%) scale(2);
    opacity: 0;
  }
}
</style>
