<!-- src/components/challenge/ChallengeMode.vue -->
<template>
  <div
    class="challenge-mode flex flex-col h-screen overflow-hidden bg-transparent"
  >
    <!-- 顶部导航栏 (悬浮毛玻璃胶囊) -->
    <div class="px-4 pt-6 pb-2 flex-shrink-0 z-30">
      <div
        class="max-w-5xl mx-auto bg-white/60 backdrop-blur-xl border-2 border-white/80 rounded-full px-6 py-3 flex items-center justify-between shadow-[0_8px_24px_rgba(0,0,0,0.02)]"
      >
        <button
          class="flex items-center gap-1.5 text-[#646464] hover:text-amber-500 transition-colors text-sm font-bold group"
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
          返回菜单
        </button>

        <div class="text-center flex-1 flex flex-col items-center">
          <div class="text-base font-extrabold text-[#323232] tracking-widest">
            节奏挑战
          </div>
          <button
            class="flex items-center gap-1 text-[11px] font-bold text-amber-600 hover:text-amber-700 transition-colors bg-amber-50 px-3 py-0.5 rounded-full mt-0.5 border border-amber-100 hover:bg-amber-100 shadow-sm"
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

        <!-- 实时分数 -->
        <div class="text-right flex flex-col items-end min-w-[80px]">
          <div
            class="text-[10px] font-bold text-gray-400 tracking-wider uppercase"
          >
            实时得分
          </div>
          <div class="text-lg font-black text-amber-500 leading-none mt-0.5">
            {{ score }}
          </div>
        </div>
      </div>
    </div>

    <!-- ── idle 开始界面 ── -->
    <transition name="fade" mode="out-in">
      <div
        v-if="gamePhase === 'idle'"
        key="idle"
        class="flex-1 flex flex-col items-center justify-center gap-8 px-6 z-20"
      >
        <div class="text-center flex flex-col items-center">
          <div
            class="w-20 h-20 bg-amber-50 rounded-[28px] flex items-center justify-center mb-6 shadow-sm transform -rotate-3"
          >
            <svg
              class="w-10 h-10 text-amber-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2.5"
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            </svg>
          </div>
          <h2
            class="text-3xl font-extrabold text-[#323232] mb-3 tracking-widest"
          >
            指尖飞舞
          </h2>
          <p
            class="text-sm text-[#646464] leading-relaxed max-w-sm font-medium"
          >
            音符光圈会从左侧飞来，<br />在它到达<span
              class="font-bold text-amber-500"
              >金色判定线</span
            >时，<br />
            点击右侧对应的弦，或按键盘
            <span class="font-bold text-amber-500">1~7</span>！
          </p>
        </div>

        <!-- 果冻规则面板 -->
        <div
          class="w-full max-w-sm bg-white/60 backdrop-blur-xl rounded-[28px] p-5 border-2 border-white shadow-[0_8px_30px_rgba(0,0,0,0.02)]"
        >
          <div class="flex flex-col gap-3">
            <div
              v-for="rule in judgeRules"
              :key="rule.label"
              class="flex items-center gap-3 bg-white/50 px-4 py-2.5 rounded-2xl border border-white"
            >
              <span
                class="text-sm font-black w-14"
                :style="{ color: rule.color }"
                >{{ rule.label }}</span
              >
              <span class="text-xs text-[#646464] font-bold">{{
                rule.desc
              }}</span>
              <span
                class="ml-auto text-xs font-black"
                :style="{ color: rule.color }"
                >+{{ rule.score }}</span
              >
            </div>
          </div>
        </div>

        <button
          class="group px-12 py-4 bg-gradient-to-br from-amber-400 to-orange-500 text-white font-extrabold text-lg rounded-[24px] shadow-[0_12px_24px_rgba(245,158,11,0.3)] hover:shadow-[0_16px_32px_rgba(245,158,11,0.4)] hover:-translate-y-1 active:scale-95 transition-all duration-300 flex items-center gap-2"
          @click="startGame"
        >
          开始演奏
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

      <!-- ── playing 游戏进行界面 (全屏无限制) ── -->
      <div
        v-else-if="gamePhase === 'playing' || gamePhase === 'result'"
        key="playing"
        class="flex-1 flex flex-row min-h-0 w-full"
      >
        <!-- 左侧：音符下落轨道 (占满左侧剩余空间) -->
        <div
          ref="gameAreaRef"
          class="flex-1 relative bg-white/30 backdrop-blur-sm overflow-visible z-40 border-t-2 border-white/50"
        >
          <RhythmGame
            ref="rhythmGameRef"
            class="absolute inset-0"
            :is-playing="gamePhase === 'playing'"
            :chart-data="currentChart"
            @note-judge="onNoteJudge"
            @chart-end="onChartEnd"
          />

          <!-- 连击数显示 -->
          <transition name="combo-pop">
            <div
              v-if="combo >= 3"
              key="combo"
              class="absolute top-8 left-1/2 -translate-x-1/2 text-center pointer-events-none z-30"
            >
              <div
                class="text-4xl font-black text-amber-400 drop-shadow-lg italic tracking-widest"
              >
                {{ combo }} COMBO!
              </div>
            </div>
          </transition>
        </div>

        <!-- 右侧：RhythmBoard 古琴 (加宽至 280px) -->
        <RhythmBoard
          ref="rhythmBoardRef"
          class="flex-shrink-0 z-30 shadow-[-10px_0_30px_rgba(0,0,0,0.05)] border-t-2 border-l-2 border-white/80 rounded-tl-[40px]"
          :board-width="`${boardWidth}px`"
          :judge-line-x="judgeLineX"
          :track-height="trackHeight"
          :guqin-body-width="guqinBodyWidth"
          @hit="onBoardHit"
        />
      </div>
    </transition>

    <!-- ── 结算弹窗 (果冻毛玻璃) ── -->
    <transition name="overlay-pop">
      <div
        v-if="gamePhase === 'result'"
        class="absolute inset-0 bg-[#323232]/40 flex items-center justify-center z-50 backdrop-blur-md"
      >
        <div
          class="bg-white/90 backdrop-blur-2xl border-4 border-white rounded-[40px] shadow-[0_20px_60px_rgba(0,0,0,0.15)] px-8 py-10 mx-6 w-full max-w-[360px] text-center relative overflow-hidden"
        >
          <div
            class="absolute -top-10 -right-10 w-32 h-32 bg-amber-300/30 rounded-full blur-2xl"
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

          <div class="text-2xl font-black text-[#323232] mb-1 relative z-10">
            {{ resultConfig.title }}
          </div>
          <div class="text-sm font-medium text-[#646464] mb-8 relative z-10">
            {{ resultConfig.desc }}
          </div>

          <!-- 分数环 -->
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
                stroke="rgba(245,158,11,0.1)"
                stroke-width="12"
              />
              <circle
                cx="50"
                cy="50"
                r="42"
                fill="none"
                stroke="#F59E0B"
                stroke-width="12"
                stroke-linecap="round"
                :stroke-dasharray="`${finalScorePercent * 2.64} 264`"
                class="transition-all duration-1000 ease-out"
              />
            </svg>
            <div
              class="absolute inset-0 flex flex-col items-center justify-center"
            >
              <div class="text-4xl font-black text-amber-500 leading-none">
                {{ score }}
              </div>
              <div class="text-[11px] font-bold text-amber-600/60 mt-1">
                得分
              </div>
            </div>
          </div>

          <!-- 详细数据胶囊 -->
          <div class="grid grid-cols-3 gap-2 mb-8 relative z-10">
            <div
              class="bg-amber-50 border border-amber-100 rounded-2xl py-3 px-2 shadow-sm"
            >
              <div class="text-xl font-black text-amber-500">
                {{ judgeCount.perfect }}
              </div>
              <div class="text-[10px] font-bold text-amber-600/60 mt-0.5">
                完美
              </div>
            </div>
            <div
              class="bg-emerald-50 border border-emerald-100 rounded-2xl py-3 px-2 shadow-sm"
            >
              <div class="text-xl font-black text-emerald-500">
                {{ judgeCount.good }}
              </div>
              <div class="text-[10px] font-bold text-emerald-600/60 mt-0.5">
                不错
              </div>
            </div>
            <div
              class="bg-gray-50 border border-gray-100 rounded-2xl py-3 px-2 shadow-sm"
            >
              <div class="text-xl font-black text-gray-400">
                {{ judgeCount.miss }}
              </div>
              <div class="text-[10px] font-bold text-gray-400 mt-0.5">错过</div>
            </div>
          </div>

          <div class="flex flex-col gap-3 relative z-10">
            <button
              class="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-white font-bold text-sm shadow-[0_8px_20px_rgba(245,158,11,0.3)] active:scale-95 transition-transform"
              @click="startGame"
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
            class="absolute -top-10 -right-10 w-32 h-32 bg-amber-300/20 rounded-full blur-2xl pointer-events-none"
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
            class="mt-4 w-full py-3 bg-gradient-to-r from-amber-400 to-orange-500 text-white rounded-[16px] font-bold shadow-md active:scale-95 transition-transform relative z-10"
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
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from "vue";
import RhythmGame from "@/components/challenge/RhythmGame.vue";
import RhythmBoard from "@/components/challenge/RhythmBoard.vue";

const emit = defineEmits(["back", "complete"]);

// 玩法说明弹窗控制与数据
const showInfoModal = ref(false);
const rules = [
  {
    color: "text-amber-500",
    svg: "M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z",
    text: "观察从左侧飞来的音符光圈",
  },
  {
    color: "text-blue-500",
    svg: "M15 15l-2 5L9 9l11 4-5 2z",
    text: "当光圈到达右侧金色判定线时",
  },
  {
    color: "text-purple-500",
    svg: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
    text: "点击对应琴弦，或按键盘 1~7 键",
  },
  {
    color: "text-emerald-500",
    svg: "M13 10V3L4 14h7v7l9-11h-7z",
    text: "连续击中可获得 Combo 连击加分",
  },
];

// ── 调整后的布局尺寸（古琴加宽）──
const gameAreaRef = ref(null);
const gameAreaWidth = ref(500);
const boardWidth = 280; // 原 220 -> 280
const guqinBodyWidth = 180; // 原 140 -> 180
const judgeLineX = 60; // 原 40 -> 60

const trackHeight = computed(() => {
  return Math.max(40, Math.floor((window.innerHeight - 120) / 7));
});

// ── 组件挂载时 ──
onMounted(() => {
  nextTick(() => {
    if (gameAreaRef.value) gameAreaWidth.value = gameAreaRef.value.clientWidth;
  });
  window.addEventListener("keydown", handleKeyDown);
  window.addEventListener("resize", handleResize);
});

// 处理屏幕大小变化
const handleResize = () => {
  if (gamePhase.value === "playing" && gameAreaRef.value) {
    gameAreaWidth.value = gameAreaRef.value.clientWidth;
  }
};

const rhythmGameRef = ref(null);
const rhythmBoardRef = ref(null);

const gamePhase = ref("idle");
const score = ref(0);
const combo = ref(0);
const maxCombo = ref(0);
const judgeCount = ref({ perfect: 0, good: 0, miss: 0 });

const currentChart = [
  { time: 3000, stringIndex: 1 },
  { time: 4000, stringIndex: 3 },
  { time: 5000, stringIndex: 5 },
  { time: 5800, stringIndex: 2 },
  { time: 6000, stringIndex: 4 },
  { time: 7000, stringIndex: 6 },
  { time: 7200, stringIndex: 7 },
  { time: 8000, stringIndex: 3 },
  { time: 8800, stringIndex: 1 },
  { time: 9100, stringIndex: 5 },
  { time: 9800, stringIndex: 2 },
  { time: 11000, stringIndex: 4 },
  { time: 12000, stringIndex: 6 },
  { time: 13500, stringIndex: 3 },
  { time: 14000, stringIndex: 1 },
  { time: 15000, stringIndex: 7 },
  { time: 15500, stringIndex: 4 },
  { time: 16000, stringIndex: 2 },
  { time: 17300, stringIndex: 5 },
  { time: 18700, stringIndex: 3 },
];

let gameEndTimer = null; // 🚀 新增：游戏全局结束定时器

watch(rhythmGameRef, (val) => {
  if (val && gamePhase.value === "playing") {
    if (gameAreaRef.value) gameAreaWidth.value = gameAreaRef.value.clientWidth;
    val.startGame();
  }
});

const startGame = () => {
  score.value = 0;
  combo.value = 0;
  maxCombo.value = 0;
  judgeCount.value = { perfect: 0, good: 0, miss: 0 };
  gamePhase.value = "playing";

  // 🚀 核心逻辑：基于时间轴强行结算
  // 获取谱面最后一个音符的到达时间
  const lastNoteTime = currentChart[currentChart.length - 1].time;

  // 留出 2000ms(2秒) 的缓冲时间，让最后一个音符飞过判定线并显示文字
  const endTime = lastNoteTime + 2000;

  if (gameEndTimer) clearTimeout(gameEndTimer);
  gameEndTimer = setTimeout(() => {
    // 只要时间一到，且还在游戏中，无视任何视觉 Bug 强行结算！
    if (gamePhase.value === "playing") {
      onChartEnd();
    }
  }, endTime);
};

const onBoardHit = ({ stringIndex, time }) => {
  if (gamePhase.value !== "playing") return;
  const type = rhythmGameRef.value?.onPlayerHit(stringIndex, time);
  if (type && type !== "none") {
    rhythmBoardRef.value?.showFeedback(stringIndex, type);
  }
};

const SCORE_MAP = { perfect: 100, good: 60, miss: 0 };
const onNoteJudge = ({ type }) => {
  judgeCount.value[type]++;
  score.value += SCORE_MAP[type] || 0;
  if (type === "miss") combo.value = 0;
  else {
    combo.value++;
    maxCombo.value = Math.max(maxCombo.value, combo.value);
    if (combo.value >= 5) score.value += 10;
  }
};

const onChartEnd = () => {
  // 🚀 防抖：防止子组件抛出和定时器重复执行
  if (gamePhase.value !== "playing") return;

  gamePhase.value = "result";
  const total =
    judgeCount.value.perfect + judgeCount.value.good + judgeCount.value.miss;
  const passed = total > 0 && judgeCount.value.miss / total < 0.4;
  emit("complete", { passed, score: score.value, workUrl: null });
};

// ── 去 Emoji 化：结算配置 ──
const totalNotes = computed(
  () =>
    judgeCount.value.perfect + judgeCount.value.good + judgeCount.value.miss,
);
const finalScorePercent = computed(() => {
  if (totalNotes.value === 0) return 0;
  return Math.round(
    ((judgeCount.value.perfect + judgeCount.value.good) / totalNotes.value) *
      100,
  );
});

const resultConfig = computed(() => {
  if (finalScorePercent.value >= 90)
    return {
      title: "天才琴手",
      desc: `最高连击 ${maxCombo.value}，完美！`,
      bgClass: "bg-gradient-to-br from-amber-200 to-orange-400",
      textClass: "text-white",
      svgPath: "M5 3l4 6 3-7 3 7 4-6v15H5V3z", // 皇冠
    };
  if (finalScorePercent.value >= 70)
    return {
      title: "节奏达人",
      desc: `最高连击 ${maxCombo.value}，不错！`,
      bgClass: "bg-gradient-to-br from-emerald-100 to-teal-300",
      textClass: "text-teal-700",
      svgPath:
        "M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3", // 音符
    };
  return {
    title: "继续加油",
    desc: "没关系，多试几次就熟悉了！",
    bgClass: "bg-gray-100",
    textClass: "text-gray-500",
    svgPath:
      "M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z", // 微笑
  };
});

const restartGame = () => {
  if (gameEndTimer) clearTimeout(gameEndTimer); // 清理定时器
  rhythmGameRef.value?.stopGame();
  gamePhase.value = "idle";
};

const handleBack = () => {
  if (gameEndTimer) clearTimeout(gameEndTimer); // 清理定时器
  rhythmGameRef.value?.stopGame();
  emit("back");
};

const handleKeyDown = (e) => {
  if (gamePhase.value !== "playing" || e.repeat) return;
  const key = parseInt(e.key);
  if (key >= 1 && key <= 7) {
    rhythmBoardRef.value?.triggerVibration(key);
    const type = rhythmGameRef.value?.onPlayerHit(key, performance.now());
    if (type && type !== "none") {
      rhythmBoardRef.value?.showFeedback(key, type);
    }
  }
};

onUnmounted(() => {
  if (gameEndTimer) clearTimeout(gameEndTimer); // 清理定时器
  rhythmGameRef.value?.stopGame();
  window.removeEventListener("keydown", handleKeyDown);
  window.removeEventListener("resize", handleResize);
});

const judgeRules = [
  { label: "Perfect", color: "#F59E0B", desc: "精准踩点", score: 100 },
  { label: "Good", color: "#34D399", desc: "接近判定", score: 60 },
  { label: "Miss", color: "#F87171", desc: "错过", score: 0 },
];
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
.overlay-pop-enter-active,
.overlay-pop-leave-active {
  transition:
    opacity 0.4s cubic-bezier(0.34, 1.56, 0.64, 1),
    transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.overlay-pop-enter-from,
.overlay-pop-leave-to {
  opacity: 0;
  transform: scale(0.95) translateY(20px);
}
.combo-pop-enter-active {
  transition:
    opacity 0.1s ease,
    transform 0.1s ease;
}
.combo-pop-leave-active {
  transition:
    opacity 0.3s ease,
    transform 0.3s ease;
}
.combo-pop-enter-from {
  opacity: 0;
  transform: translateX(-50%) scale(0.5);
}
.combo-pop-leave-to {
  opacity: 0;
  transform: translateX(-50%) scale(1.3);
}
</style>
