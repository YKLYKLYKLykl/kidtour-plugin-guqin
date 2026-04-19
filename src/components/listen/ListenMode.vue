<!-- src/components/listen/ListenMode.vue -->
<template>
  <div
    class="listen-mode flex flex-col h-screen overflow-hidden bg-transparent"
  >
    <!-- 顶部导航栏 (毛玻璃胶囊) -->
    <div class="px-4 pt-6 pb-2 flex-shrink-0 z-20">
      <div
        class="max-w-4xl mx-auto bg-white/60 backdrop-blur-xl border-2 border-white/80 rounded-full px-6 py-3 flex items-center justify-between shadow-[0_8px_24px_rgba(0,0,0,0.02)]"
      >
        <!-- 返回按钮 -->
        <button
          class="flex items-center gap-1.5 text-[#646464] hover:text-rose-500 transition-colors text-sm font-bold group"
          @click="handleBack"
        >
          <div
            class="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform"
          >
            <svg
              class="w-4 h-4 transition-transform group-hover:-translate-x-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="3"
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </div>
          退出挑战
        </button>

        <!-- 标题 -->
        <div class="text-center flex-1 flex flex-col items-center">
          <div class="text-base font-extrabold text-[#323232] tracking-widest">
            听音寻弦
          </div>
          <button
            class="flex items-center gap-1 text-[11px] font-bold text-rose-500 hover:text-rose-600 transition-colors bg-rose-50 px-3 py-0.5 rounded-full mt-0.5 border border-rose-100 hover:bg-rose-100 shadow-sm"
            @click="showInfoModal = true"
          >
            <svg
              class="w-3 h-3"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="3"
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            玩法说明
          </button>
        </div>

        <!-- 当前轮次信息 -->
        <div class="text-right flex flex-col items-end">
          <div
            class="text-[10px] font-bold text-gray-400 tracking-wider uppercase"
          >
            第 {{ currentRound }} 轮
          </div>
          <div
            class="text-sm font-black text-rose-500 bg-white px-3 py-1 rounded-full shadow-sm mt-0.5"
          >
            {{ correctCount }}/{{ totalPlayed }} 正确
          </div>
        </div>
      </div>
    </div>

    <!-- 主内容区 (MemoryGame) -->
    <MemoryGame
      class="flex-1 min-h-0 z-10 relative"
      :highlighted-string="highlightedString"
      :game-phase="gamePhase"
      :current-sequence="currentSequence"
      :player-progress="playerProgress"
      :last-feedback="lastFeedback"
      :current-round="currentRound"
      :correct-count="correctCount"
      :total-played="totalPlayed"
      @string-played="onPlayerInput"
      @start-round="startRound"
      :is-replaying="isReplaying"
      @replay="replaySequence"
    />

    <!-- 古琴面板区域 -->
    <transition name="slide-up">
      <div
        v-show="gamePhase !== 'idle'"
        class="flex-shrink-0 w-full relative z-20"
      >
        <div
          class="absolute top-0 left-0 w-full h-8 bg-gradient-to-b from-transparent to-[#F5D79B]/20 pointer-events-none"
        ></div>
        <GuqinBoard
          board-height="180px"
          :show-labels="true"
          :highlighted-string="highlightedString"
          :disabled="gamePhase !== 'player'"
          @string-played="onStringPlayed"
        />
      </div>
    </transition>

    <!-- 结算弹窗 (果冻感毛玻璃) -->
    <transition name="overlay-pop">
      <div
        v-if="gamePhase === 'result'"
        class="absolute inset-0 bg-[#323232]/40 flex items-center justify-center z-50 backdrop-blur-md"
      >
        <div
          class="bg-white/90 backdrop-blur-2xl border-4 border-white rounded-[40px] shadow-[0_20px_60px_rgba(0,0,0,0.15)] px-8 py-10 mx-6 w-full max-w-[340px] text-center relative overflow-hidden"
        >
          <!-- 背景装饰光晕 -->
          <div
            class="absolute -top-10 -right-10 w-32 h-32 bg-rose-300/30 rounded-full blur-2xl"
          ></div>
          <div
            class="absolute -bottom-10 -left-10 w-32 h-32 bg-amber-300/30 rounded-full blur-2xl"
          ></div>

          <!-- 结果 SVG 徽标 -->
          <div
            class="w-20 h-20 mx-auto rounded-[24px] flex items-center justify-center mb-5 shadow-lg relative z-10"
            :class="resultConfig.bgClass"
          >
            <svg
              class="w-10 h-10"
              :class="resultConfig.textClass"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2.5"
                :d="resultConfig.svgPath"
              />
            </svg>
          </div>

          <!-- 称号 -->
          <div class="text-2xl font-black text-[#323232] mb-1 relative z-10">
            {{ resultConfig.title }}
          </div>
          <div class="text-sm font-medium text-[#646464] mb-8 relative z-10">
            {{ resultConfig.desc }}
          </div>

          <!-- 分数环形发光进度条 -->
          <div class="relative w-32 h-32 mx-auto mb-8 relative z-10">
            <svg
              class="w-full h-full -rotate-90 drop-shadow-md"
              viewBox="0 0 100 100"
            >
              <circle
                cx="50"
                cy="50"
                r="42"
                fill="none"
                stroke="rgba(244,63,94,0.1)"
                stroke-width="12"
              />
              <circle
                cx="50"
                cy="50"
                r="42"
                fill="none"
                stroke="#F43F5E"
                stroke-width="12"
                stroke-linecap="round"
                :stroke-dasharray="`${finalScore * 2.64} 264`"
                class="transition-all duration-1000 ease-out"
              />
            </svg>
            <div
              class="absolute inset-0 flex flex-col items-center justify-center"
            >
              <div class="text-4xl font-black text-rose-500 leading-none">
                {{ finalScore }}
              </div>
              <div class="text-[11px] font-bold text-rose-400/70 mt-1">
                得分
              </div>
            </div>
          </div>

          <!-- 详细数据胶囊 -->
          <div class="grid grid-cols-3 gap-2 mb-8 relative z-10">
            <div
              class="bg-white/80 border border-gray-100 rounded-2xl py-3 px-2 shadow-sm"
            >
              <div class="text-xl font-black text-[#323232]">
                {{ currentRound - 1 }}
              </div>
              <div class="text-[10px] font-bold text-gray-400 mt-0.5">
                完成轮次
              </div>
            </div>
            <div
              class="bg-white/80 border border-gray-100 rounded-2xl py-3 px-2 shadow-sm"
            >
              <div class="text-xl font-black text-emerald-500">
                {{ correctCount }}
              </div>
              <div class="text-[10px] font-bold text-gray-400 mt-0.5">
                正确音符
              </div>
            </div>
            <div
              class="bg-white/80 border border-gray-100 rounded-2xl py-3 px-2 shadow-sm"
            >
              <div class="text-xl font-black text-[#323232]">
                {{ totalPlayed }}
              </div>
              <div class="text-[10px] font-bold text-gray-400 mt-0.5">
                总音符数
              </div>
            </div>
          </div>

          <!-- 操作按钮 -->
          <div class="flex flex-col gap-3 relative z-10">
            <button
              class="w-full py-3.5 rounded-2xl bg-gradient-to-r from-rose-400 to-rose-500 text-white font-bold text-sm shadow-[0_8px_20px_rgba(244,63,94,0.3)] active:scale-95 transition-transform"
              @click="restartGame"
            >
              再挑战一次
            </button>
            <button
              class="w-full py-3.5 rounded-2xl bg-gray-50 border border-gray-200 text-[#646464] font-bold text-sm hover:bg-gray-100 transition-colors active:scale-95"
              @click="handleBack"
            >
              返回主页
            </button>
          </div>
        </div>
      </div>
    </transition>

    <!-- 玩法说明弹窗 (果冻毛玻璃) -->
    <transition name="fade">
      <div
        v-if="showInfoModal"
        class="absolute inset-0 bg-[#323232]/40 flex items-center justify-center z-50 backdrop-blur-md"
        @click="showInfoModal = false"
      >
        <div
          class="bg-white/90 backdrop-blur-xl border-4 border-white rounded-[32px] p-6 max-w-sm w-[90%] mx-auto shadow-[0_20px_50px_rgba(0,0,0,0.15)] flex flex-col gap-4 relative overflow-hidden"
          @click.stop
        >
          <!-- 装饰光晕 -->
          <div
            class="absolute -top-10 -right-10 w-32 h-32 bg-rose-300/20 rounded-full blur-2xl pointer-events-none"
          ></div>

          <div
            class="text-xl font-extrabold text-[#323232] text-center mb-2 relative z-10"
          >
            玩法说明
          </div>

          <div
            v-for="rule in rules"
            :key="rule.text"
            class="flex items-center gap-3 relative z-10"
          >
            <div class="p-2 bg-white rounded-xl shadow-sm" :class="rule.color">
              <svg
                class="w-5 h-5"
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
            <span class="text-sm font-bold text-[#646464]">{{
              rule.text
            }}</span>
          </div>

          <button
            class="mt-4 w-full py-3 bg-gradient-to-r from-rose-400 to-rose-500 text-white rounded-[16px] font-bold shadow-md active:scale-95 transition-transform relative z-10"
            @click="showInfoModal = false"
          >
            我知道了
          </button>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import GuqinBoard from "@/components/GuqinBoard.vue";
import MemoryGame from "@/components/listen/MemoryGame.vue";
import { useAudio } from "@/composables/useAudio.js";

const emit = defineEmits(["back", "complete"]);
const { playString } = useAudio();

const gamePhase = ref("idle");
const currentRound = ref(1);
const correctCount = ref(0);
const totalPlayed = ref(0);
const currentSequence = ref([]);
const playerProgress = ref([]);
const highlightedString = ref(null);
const lastFeedback = ref(null);
const finalScore = ref(0);
const isReplaying = ref(false);
const MAX_ROUNDS = 8;

// 控制弹窗显示，以及说明文本的数据
const showInfoModal = ref(false);
const rules = [
  {
    color: "text-blue-500",
    svg: "M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3",
    text: "仔细聆听系统演奏的音序",
  },
  {
    color: "text-orange-500",
    svg: "M15 15l-2 5L9 9l11 4-5 2z",
    text: "按相同顺序点击琴弦复现",
  },
  {
    color: "text-purple-500",
    svg: "M13 7h8m0 0v8m0-8l-8 8-4-4-6 6",
    text: "每轮音符数 +1，逐渐变难",
  },
  {
    color: "text-emerald-500",
    svg: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
    text: "正确率 ≥ 60% 即为挑战成功",
  },
];

// ── 结算配置 (全面替代 Emoji) ──
const resultConfig = computed(() => {
  if (finalScore.value >= 90)
    return {
      title: "古琴圣手",
      desc: "你的耳朵堪称天籁！",
      bgClass: "bg-gradient-to-br from-amber-200 to-orange-400",
      textClass: "text-white",
      svgPath: "M5 3l4 6 3-7 3 7 4-6v15H5V3z", // 皇冠
    };
  if (finalScore.value >= 70)
    return {
      title: "初窥门径",
      desc: "表现不错，再练练就完美了～",
      bgClass: "bg-gradient-to-br from-rose-100 to-pink-300",
      textClass: "text-rose-600",
      svgPath:
        "M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3", // 音符
    };
  if (finalScore.value >= 50)
    return {
      title: "小有所成",
      desc: "有进步的空间，加油！",
      bgClass: "bg-gradient-to-br from-emerald-100 to-teal-300",
      textClass: "text-teal-700",
      svgPath:
        "M12 3v18m0-18c-3.314 0-6 2.686-6 6s6 6 6 6m0-12c3.314 0 6 2.686 6 6s-6 6-6 6", // 幼苗
    };
  return {
    title: "继续修炼",
    desc: "没关系，多听多练～",
    bgClass: "bg-gray-100",
    textClass: "text-gray-500",
    svgPath:
      "M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z", // 微笑
  };
});

const generateSequence = (length) => {
  const seq = [];
  for (let i = 0; i < length; i++) {
    let next;
    do {
      next = Math.floor(Math.random() * 7) + 1;
    } while (seq.length > 0 && next === seq[seq.length - 1]);
    seq.push(next);
  }
  return seq;
};

const startRound = async () => {
  if (currentRound.value > MAX_ROUNDS) {
    endGame();
    return;
  }
  currentSequence.value = generateSequence(currentRound.value);
  playerProgress.value = [];
  lastFeedback.value = null;
  gamePhase.value = "playing";
  await playSequence(currentSequence.value);
  gamePhase.value = "player";
};

const playSequence = (sequence) => {
  return new Promise((resolve) => {
    let i = 0;
    const playNext = () => {
      if (i >= sequence.length) {
        highlightedString.value = null;
        resolve();
        return;
      }
      const stringIndex = sequence[i];
      highlightedString.value = stringIndex;
      playString(stringIndex);
      i++;
      const interval = Math.max(400, 700 - currentRound.value * 30);
      setTimeout(() => {
        highlightedString.value = null;
        setTimeout(playNext, 150);
      }, interval);
    };
    setTimeout(playNext, 600);
  });
};

const replaySequence = async () => {
  if (isReplaying.value || gamePhase.value !== "player") return;
  isReplaying.value = true;
  gamePhase.value = "playing";
  await playSequence(currentSequence.value);
  gamePhase.value = "player";
  isReplaying.value = false;
};

const onStringPlayed = (info) => {
  if (gamePhase.value === "player") onPlayerInput(info.index);
};

const onPlayerInput = (stringIndex) => {
  if (gamePhase.value !== "player") return;
  const step = playerProgress.value.length;
  const expected = currentSequence.value[step];
  const isCorrect = stringIndex === expected;
  totalPlayed.value++;
  playerProgress.value.push({ stringIndex, correct: isCorrect });

  if (isCorrect) {
    correctCount.value++;
    lastFeedback.value = "correct";
  } else {
    lastFeedback.value = "wrong";
  }

  setTimeout(() => {
    lastFeedback.value = null;
  }, 500);

  if (playerProgress.value.length === currentSequence.value.length) {
    gamePhase.value = "feedback";
    setTimeout(() => {
      currentRound.value++;
      startRound();
    }, 800);
  }
};

const endGame = () => {
  const score =
    totalPlayed.value === 0
      ? 0
      : Math.round((correctCount.value / totalPlayed.value) * 100);
  finalScore.value = score;
  gamePhase.value = "result";
  emit("complete", { passed: score >= 60, score, workUrl: null });
};

const restartGame = () => {
  currentRound.value = 1;
  correctCount.value = 0;
  totalPlayed.value = 0;
  currentSequence.value = [];
  playerProgress.value = [];
  lastFeedback.value = null;
  highlightedString.value = null;
  gamePhase.value = "idle";
};

const handleBack = () => {
  if (totalPlayed.value > 0 && gamePhase.value !== "result") {
    const score = Math.round((correctCount.value / totalPlayed.value) * 100);
    emit("complete", { passed: score >= 60, score, workUrl: null });
  }
  emit("back");
};
</script>

<style scoped>
.overlay-pop-enter-active,
.overlay-pop-leave-active {
  transition:
    opacity 0.4s ease,
    transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.overlay-pop-enter-from,
.overlay-pop-leave-to {
  opacity: 0;
  transform: scale(0.95) translateY(20px);
}

/* 🚀 5. 新增：古琴底部的滑动进场动画 */
.slide-up-enter-active,
.slide-up-leave-active {
  transition:
    transform 0.5s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.5s ease;
}
.slide-up-enter-from,
.slide-up-leave-to {
  opacity: 0;
  transform: translateY(100%);
}
</style>
