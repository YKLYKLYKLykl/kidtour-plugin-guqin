<!-- src/components/listen/MemoryGame.vue -->
<template>
  <div
    class="memory-game flex flex-col items-center justify-between px-6 py-4 h-full relative z-10"
  >
    <!-- ── idle 阶段：开始界面 ── -->
    <transition name="fade" mode="out-in">
      <div
        v-if="gamePhase === 'idle'"
        key="idle"
        class="flex flex-col items-center justify-center flex-1 gap-8"
      >
        <div class="text-center flex flex-col items-center">
          <div
            class="w-20 h-20 bg-rose-50 rounded-[28px] flex items-center justify-center mb-6 shadow-sm transform -rotate-3"
          >
            <svg
              class="w-10 h-10 text-rose-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2.5"
                d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z"
              />
            </svg>
          </div>
          <h2
            class="text-3xl font-extrabold text-[#323232] mb-3 tracking-widest"
          >
            听音辨弦
          </h2>
          <p
            class="text-sm text-[#646464] leading-relaxed max-w-xs font-medium"
          >
            系统会演奏一段音序，<br />你需要按<span
              class="font-bold text-rose-500"
              >相同顺序</span
            >点击琴弦复现它。<br />每轮音符数逐渐增加！
          </p>
        </div>

        <!-- 果冻规则面板 -->
        <div
          class="w-full max-w-xs bg-white/60 backdrop-blur-xl rounded-[28px] p-5 border-2 border-white shadow-[0_8px_30px_rgba(0,0,0,0.02)]"
        >
          <div class="flex flex-col gap-3">
            <div
              v-for="rule in rules"
              :key="rule.text"
              class="flex items-start gap-3 text-sm"
            >
              <div
                class="mt-0.5 p-1.5 rounded-xl flex-shrink-0"
                :class="rule.bg"
              >
                <svg
                  class="w-4 h-4"
                  :class="rule.color"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2.5"
                    :d="rule.svg"
                  />
                </svg>
              </div>
              <span class="text-[#646464] font-bold pt-1">{{ rule.text }}</span>
            </div>
          </div>
        </div>

        <!-- 开始按钮 -->
        <button
          class="group px-12 py-4 bg-gradient-to-br from-rose-400 to-pink-500 text-white font-extrabold text-lg rounded-[24px] shadow-[0_12px_24px_rgba(244,63,94,0.3)] hover:shadow-[0_16px_32px_rgba(244,63,94,0.4)] hover:-translate-y-1 active:scale-95 transition-all duration-300 flex items-center gap-2"
          @click="emit('start-round')"
        >
          开始挑战
          <svg
            class="w-5 h-5 transform group-hover:translate-x-1 transition-transform"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="3"
              d="M9 5l7 7-7 7"
            />
          </svg>
        </button>
      </div>

      <!-- ── playing / player / feedback 阶段 ── -->
      <div
        v-else-if="gamePhase !== 'result'"
        key="playing"
        class="flex flex-col items-center justify-center flex-1 w-full gap-6"
      >
        <!-- 再听一遍胶囊按钮 -->
        <button
          v-if="gamePhase === 'player'"
          class="flex items-center gap-2 px-5 py-2.5 rounded-full border-2 transition-all active:scale-95 shadow-sm"
          :class="
            isReplaying
              ? 'border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed'
              : 'border-rose-100 bg-white text-rose-500 hover:bg-rose-50 hover:border-rose-200'
          "
          :disabled="isReplaying"
          @click="emit('replay')"
        >
          <svg
            class="w-4 h-4 transition-transform"
            :class="{ 'animate-spin': isReplaying }"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2.5"
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          <span class="text-sm font-bold">{{
            isReplaying ? "播放中…" : "再听一遍"
          }}</span>
        </button>

        <!-- 状态提示横幅 -->
        <transition name="banner-switch" mode="out-in">
          <div
            :key="gamePhase"
            class="px-5 py-2 rounded-full text-sm font-extrabold flex items-center gap-2 shadow-sm border-2"
            :class="phaseBannerClass"
          >
            <svg
              class="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2.5"
                :d="phaseBannerIcon"
              />
            </svg>
            <span>{{ phaseBannerText }}</span>
          </div>
        </transition>

        <!-- 音符序列方糖点阵 -->
        <div class="flex flex-col items-center gap-4 w-full max-w-md">
          <div class="flex gap-2.5 flex-wrap justify-center">
            <div
              v-for="(item, idx) in currentSequence"
              :key="idx"
              class="relative w-11 h-11 rounded-[16px] flex items-center justify-center text-sm font-black transition-all duration-300 shadow-sm border-2"
              :class="getSequenceDotClass(idx)"
            >
              <span
                v-if="gamePhase === 'playing' && isCurrentlyPlaying(idx)"
                class="text-lg"
                >{{ item }}</span
              >
              <span v-else-if="playerProgress[idx]">
                <svg
                  v-if="playerProgress[idx].correct"
                  class="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="3"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                <svg
                  v-else
                  class="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="3"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </span>
              <span v-else class="opacity-30 text-base">{{ idx + 1 }}</span>
            </div>
          </div>
        </div>

        <!-- 实时反馈动画 -->
        <div class="h-8 flex items-center justify-center">
          <transition name="feedback-pop">
            <div
              v-if="lastFeedback"
              :key="lastFeedback + Date.now()"
              class="text-xl font-black px-4 py-1.5 rounded-full shadow-md"
              :class="
                lastFeedback === 'correct'
                  ? 'text-emerald-500 bg-emerald-50 border border-emerald-100'
                  : 'text-rose-500 bg-rose-50 border border-rose-100'
              "
            >
              {{ lastFeedback === "correct" ? "🎯 漂亮！" : "✨ 加油！" }}
            </div>
          </transition>
        </div>

        <!-- 当前轮次发光进度条 -->
        <div class="w-full max-w-xs mt-2">
          <div
            class="flex justify-between text-xs font-bold text-gray-400 mb-2"
          >
            <span>第 {{ currentRound }} 轮</span>
            <span
              >{{ playerProgress.length }} / {{ currentSequence.length }}</span
            >
          </div>
          <div
            class="w-full h-3 bg-white border border-gray-100 rounded-full overflow-hidden shadow-inner p-0.5"
          >
            <div
              class="h-full bg-gradient-to-r from-rose-300 to-rose-500 rounded-full transition-all duration-300 shadow-[0_0_10px_rgba(244,63,94,0.5)]"
              :style="{ width: `${progressPercent}%` }"
            />
          </div>
        </div>

        <!-- 放弃按钮 -->
        <button
          class="text-xs font-bold text-gray-400 hover:text-rose-400 transition-colors bg-white/50 px-4 py-2 rounded-full mt-4"
          @click="emit('start-round', 'end')"
        >
          结束挑战并结算
        </button>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { computed, ref, watch } from "vue";

const props = defineProps({
  gamePhase: { type: String, default: "idle" },
  currentSequence: { type: Array, default: () => [] },
  playerProgress: { type: Array, default: () => [] },
  highlightedString: { type: Number, default: null },
  lastFeedback: { type: String, default: null },
  currentRound: { type: Number, default: 1 },
  correctCount: { type: Number, default: 0 },
  totalPlayed: { type: Number, default: 0 },
  isReplaying: { type: Boolean, default: false },
});

const emit = defineEmits(["string-played", "start-round"]);

// ── 去 Emoji 化：规则配置 ──
const rules = [
  {
    bg: "bg-blue-50",
    color: "text-blue-500",
    svg: "M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3",
    text: "仔细聆听系统演奏的音序",
  },
  {
    bg: "bg-orange-50",
    color: "text-orange-500",
    svg: "M15 15l-2 5L9 9l11 4-5 2z",
    text: "按相同顺序点击琴弦复现",
  },
  {
    bg: "bg-purple-50",
    color: "text-purple-500",
    svg: "M13 7h8m0 0v8m0-8l-8 8-4-4-6 6",
    text: "每轮音符数 +1，逐渐变难",
  },
  {
    bg: "bg-emerald-50",
    color: "text-emerald-500",
    svg: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
    text: "正确率 ≥ 60% 即为挑战成功",
  },
];

const playingIndex = ref(-1);

watch(
  () => props.highlightedString,
  (val) => {
    if (val === null) {
      playingIndex.value = -1;
      return;
    }
    const played = props.currentSequence
      .slice(0, playingIndex.value + 2)
      .lastIndexOf(val);
    playingIndex.value = played !== -1 ? played : playingIndex.value + 1;
  },
);
const isCurrentlyPlaying = (idx) => idx === playingIndex.value;

// ── 序列点阵样式 (小方糖风格) ──
const getSequenceDotClass = (idx) => {
  if (props.gamePhase === "playing") {
    if (isCurrentlyPlaying(idx))
      return "border-[#FFC03A] bg-[#FFC03A] text-white scale-110 shadow-[0_0_15px_rgba(255,192,58,0.5)]";
    return "border-white bg-white/60 text-gray-400";
  }
  if (props.gamePhase === "player" || props.gamePhase === "feedback") {
    const progress = props.playerProgress[idx];
    if (!progress) {
      if (idx === props.playerProgress.length)
        return "border-rose-300 bg-white text-rose-400 shadow-[0_0_15px_rgba(244,63,94,0.2)]";
      return "border-white bg-white/60 text-gray-400";
    }
    if (progress.correct)
      return "border-emerald-300 bg-emerald-400 text-white shadow-[0_0_10px_rgba(52,211,153,0.4)] scale-105";
    return "border-rose-300 bg-rose-400 text-white shadow-[0_0_10px_rgba(251,113,133,0.4)] scale-105";
  }
  return "border-white bg-white/60 text-gray-400";
};

// ── 状态横幅 SVG 配置 ──
const phaseBannerClass = computed(() => {
  if (props.gamePhase === "playing")
    return "bg-amber-50 text-amber-600 border-amber-200";
  if (props.gamePhase === "player")
    return "bg-rose-50 text-rose-500 border-rose-200";
  if (props.gamePhase === "feedback")
    return "bg-blue-50 text-blue-500 border-blue-200";
  return "bg-white/60 text-gray-500 border-white";
});
const phaseBannerIcon = computed(() => {
  if (props.gamePhase === "playing")
    return "M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"; // 音符
  if (props.gamePhase === "player") return "M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5"; // 鼠标点击
  if (props.gamePhase === "feedback")
    return "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"; // 时钟
  return "";
});
const phaseBannerText = computed(() => {
  if (props.gamePhase === "playing") return "请仔细聆听音序…";
  if (props.gamePhase === "player") return "现在轮到你了，请弹奏！";
  if (props.gamePhase === "feedback") return "准备下一轮…";
  return "";
});

const progressPercent = computed(() => {
  if (props.currentSequence.length === 0) return 0;
  return (props.playerProgress.length / props.currentSequence.length) * 100;
});
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition:
    opacity 0.3s ease,
    transform 0.3s ease;
}
.fade-enter-from {
  opacity: 0;
  transform: translateY(10px);
}
.fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

.banner-switch-enter-active,
.banner-switch-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}
.banner-switch-enter-from {
  opacity: 0;
  transform: translateY(-10px);
}
.banner-switch-leave-to {
  opacity: 0;
  transform: translateY(10px);
}

.feedback-pop-enter-active,
.feedback-pop-leave-active {
  transition:
    opacity 0.3s cubic-bezier(0.34, 1.56, 0.64, 1),
    transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.feedback-pop-enter-from {
  opacity: 0;
  transform: scale(0.5) translateY(20px);
}
.feedback-pop-leave-to {
  opacity: 0;
  transform: scale(1.2) translateY(-20px);
}
</style>
