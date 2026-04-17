<!-- src\components\GuqinBoard.vue -->
<template>
  <div class="guqin-board select-none" :style="{ height: boardHeight }">
    <!-- 琴体容器 -->
    <div
      class="relative w-full h-full bg-gradient-to-b from-[#F5D79B] to-[#C8883A] rounded-t-[36px] overflow-hidden border-t-4 border-white/30 shadow-[0_-8px_32px_rgba(180,120,40,0.3)]"
      @pointermove="onPointerMove"
      @pointerdown="onPointerDown"
      @pointerup="onPointerUp"
      @pointerleave="onPointerUp"
    >
      <!-- 木纹纹理 -->
      <div
        class="absolute inset-0 opacity-[0.07] pointer-events-none"
        style="
          background: repeating-linear-gradient(
            90deg,
            transparent,
            transparent 38px,
            rgba(255, 255, 255, 0.6) 39px
          );
        "
      />

      <!-- 左侧岳山 -->
      <div
        class="absolute left-0 top-0 h-full w-8 bg-gradient-to-r from-[#7A4A10] to-[#C8883A] rounded-tl-[36px] z-10"
      />
      <!-- 右侧龙龈 -->
      <div
        class="absolute right-0 top-0 h-full w-8 bg-gradient-to-l from-[#7A4A10] to-[#C8883A] rounded-tr-[36px] z-10"
      />

      <!-- 七根琴弦 -->
      <div
        class="absolute inset-0 flex flex-col justify-evenly px-12 py-2 z-20"
      >
        <div
          v-for="stringIndex in 7"
          :key="stringIndex"
          class="relative flex items-center w-full"
          :class="`string-row-${stringIndex}`"
        >
          <!-- 弦线 -->
          <div
            class="w-full rounded-full transition-colors duration-100 pointer-events-none"
            :style="{
              height: `${stringIndex * 0.35 + 0.8}px`,
              background: activeStrings[stringIndex]
                ? 'rgba(255, 248, 200, 1)'
                : 'rgba(255, 255, 255, 0.55)',
              boxShadow: activeStrings[stringIndex]
                ? '0 0 10px 3px rgba(255, 230, 100, 0.85)'
                : 'none',
            }"
            :class="{ 'string-vibrate': activeStrings[stringIndex] }"
          />

          <!-- 系统演奏高亮圈（挑战模式用） -->
          <div
            v-if="highlightedString === stringIndex"
            class="absolute left-1/2 -translate-x-1/2 w-10 h-10 rounded-full pointer-events-none"
            style="
              border: 3px solid #ffd700;
              animation: hint-ping 0.8s ease-out infinite;
            "
          />

          <!-- 音名标注（左侧，岳山旁） -->
          <div
            v-if="showLabels"
            class="absolute left-[-36px] text-[11px] font-bold text-[#7A4A10] w-8 text-center z-30 pointer-events-none"
          >
            {{ STRING_CONFIG[stringIndex].name }}
          </div>

          <!-- 弦号标注（右侧） -->
          <div
            v-if="showLabels"
            class="absolute right-[-32px] text-[11px] text-[#7A4A10]/70 w-6 text-center z-30 pointer-events-none"
          >
            {{ stringIndex }}
          </div>
        </div>
      </div>

      <!-- 底部十三徽 -->
      <div
        class="absolute bottom-2 left-12 right-12 flex justify-between items-center z-10 pointer-events-none"
      >
        <div
          v-for="i in 13"
          :key="i"
          class="w-1.5 h-1.5 rounded-full bg-white/80 shadow-[0_0_5px_rgba(255,255,255,0.7)]"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from "vue";
import { useAudio } from "@/composables/useAudio.js";

const { playString } = useAudio();

// ── Props ──
const props = defineProps({
  showLabels: {
    type: Boolean,
    default: true,
  },
  highlightedString: {
    type: Number,
    default: null,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  boardHeight: {
    type: String,
    default: "160px",
  },
});

// ── Emits ──
const emit = defineEmits(["string-played"]);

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

// ── 每根弦独立激活状态 ──
const activeStrings = reactive({
  1: false,
  2: false,
  3: false,
  4: false,
  5: false,
  6: false,
  7: false,
});

// ── 交互状态 ──
const isPointerDown = ref(false);
const lastPlayedString = ref(null);

// ── 根据 Y 坐标算弦号 ──
const getStringIndexFromEvent = (event) => {
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  // 去除左右岳山的内边距（px-12 = 48px）
  const relativeY = event.clientY - rect.top;
  const paddingY = rect.height * 0.08; // 上下 py-2 的近似比例
  const playableHeight = rect.height - paddingY * 2;
  const clampedY = Math.max(0, Math.min(relativeY - paddingY, playableHeight));
  const index = Math.floor((clampedY / playableHeight) * 7) + 1;
  return Math.min(Math.max(index, 1), 7);
};

// ── 触发拨弦 ──
const triggerString = (index) => {
  if (props.disabled) return;
  if (index === lastPlayedString.value) return;

  lastPlayedString.value = index;

  // 播放音效
  playString(index);

  // 发出事件
  emit("string-played", { index, ...STRING_CONFIG[index] });

  // 激活动画
  activeStrings[index] = true;
  setTimeout(() => {
    activeStrings[index] = false;
  }, 400);

  // 重置 lastPlayed，允许再次触发
  setTimeout(() => {
    if (lastPlayedString.value === index) lastPlayedString.value = null;
  }, 150);
};

// ── Pointer 事件 ──
const onPointerDown = (event) => {
  isPointerDown.value = true;
  triggerString(getStringIndexFromEvent(event));
};

const onPointerMove = (event) => {
  if (!isPointerDown.value) return;
  triggerString(getStringIndexFromEvent(event));
};

const onPointerUp = () => {
  isPointerDown.value = false;
  lastPlayedString.value = null;
};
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
    transform: translateY(-4px);
  }
  30% {
    transform: translateY(4px);
  }
  45% {
    transform: translateY(-2px);
  }
  60% {
    transform: translateY(2px);
  }
  75% {
    transform: translateY(-1px);
  }
  100% {
    transform: translateY(0);
  }
}

@keyframes hint-ping {
  0% {
    transform: translateX(-50%) scale(0.8);
    opacity: 1;
  }
  100% {
    transform: translateX(-50%) scale(1.6);
    opacity: 0;
  }
}
</style>
