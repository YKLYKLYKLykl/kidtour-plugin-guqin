<!-- src\components\challenge\ChallengeMode.vue -->
<template>
  <div class="challenge-mode flex flex-col h-screen overflow-hidden">
    <!-- 顶部导航栏 -->
    <div class="flex items-center justify-between px-6 pt-5 pb-3 flex-shrink-0">
      <button
        class="flex items-center gap-1.5 text-[#8A7661] hover:text-[#4A3B2C] transition-colors text-sm font-medium group"
        @click="handleBack"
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
            stroke-width="2.5"
            d="M15 19l-7-7 7-7"
          />
        </svg>
        返回
      </button>

      <div class="text-center">
        <div class="text-sm font-bold text-[#4A3B2C] tracking-wider">
          节奏挑战
        </div>
        <div class="text-xs text-[#8A7661]">踩准光圈节奏</div>
      </div>

      <!-- 实时分数 -->
      <div class="text-right min-w-[60px]">
        <div class="text-lg font-black text-[#C8883A] leading-none">
          {{ score }}
        </div>
        <div class="text-[10px] text-[#8A7661]">分数</div>
      </div>
    </div>

    <!-- ── idle 开始界面 ── -->
    <transition name="fade">
      <div
        v-if="gamePhase === 'idle'"
        key="idle"
        class="flex-1 flex flex-col items-center justify-center gap-6 px-6"
      >
        <div class="text-center">
          <div class="text-5xl mb-4">🥁</div>
          <h2 class="text-2xl font-black text-[#4A3B2C] mb-2">节奏挑战</h2>
          <p class="text-sm text-[#8A7661] leading-relaxed max-w-xs">
            音符光圈会沿着琴弦轨道从左侧飞来，<br />
            在光圈到达<span class="font-bold text-[#C8883A]">金色判定线</span
            >时，<br />
            点击右侧对应的弦！
          </p>
        </div>

        <!-- 判定说明 -->
        <div
          class="w-full max-w-xs bg-white/60 rounded-2xl p-4 border border-white/80 flex flex-col gap-2"
        >
          <div
            v-for="rule in judgeRules"
            :key="rule.label"
            class="flex items-center gap-3"
          >
            <span class="text-sm font-black" :style="{ color: rule.color }">{{
              rule.label
            }}</span>
            <span class="text-xs text-[#6A5A4A]">{{ rule.desc }}</span>
            <span class="ml-auto text-xs font-bold text-[#C8883A]"
              >+{{ rule.score }}</span
            >
          </div>
        </div>

        <button
          class="px-10 py-3.5 bg-gradient-to-r from-[#C8883A] to-[#E8A020] text-white font-black text-base rounded-2xl shadow-lg hover:shadow-xl active:scale-95 transition-all"
          @click="startGame"
        >
          开始挑战 🎵
        </button>
      </div>

      <!-- ── playing 游戏进行界面 ── -->
      <div
        v-else-if="gamePhase === 'playing'"
        key="playing"
        class="flex-1 flex flex-row min-h-0"
      >
        <!-- 左侧：音符下落区 + 判定线 -->
        <div
          ref="gameAreaRef"
          class="flex-1 relative flex flex-col justify-around py-3 min-w-0 z-20 overflow-visible"
        >
          <RhythmGame
            ref="rhythmGameRef"
            class="absolute inset-0"
            :game-area-width="gameAreaWidth"
            :track-height="trackHeight"
            :judge-line-x="judgeLineX"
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
              class="absolute top-4 left-1/2 -translate-x-1/2 text-center pointer-events-none z-30"
            >
              <div class="text-2xl font-black text-[#FFD700] drop-shadow-lg">
                {{ combo }} Combo!
              </div>
            </div>
          </transition>
        </div>

        <!-- 右侧：RhythmBoard 古琴 -->
        <RhythmBoard
          ref="rhythmBoardRef"
          :board-width="`${boardWidth}px`"
          :judge-line-x="judgeLineX"
          :track-height="trackHeight"
          :guqin-body-width="guqinBodyWidth"
          @hit="onBoardHit"
        />
      </div>
    </transition>

    <!-- ── 结算弹窗 ── -->
    <transition name="overlay-pop">
      <div
        v-if="gamePhase === 'result'"
        class="absolute inset-0 bg-black/50 flex items-center justify-center z-40 backdrop-blur-sm"
      >
        <div
          class="bg-white rounded-3xl shadow-2xl px-8 py-8 mx-6 w-full max-w-sm text-center"
        >
          <div class="text-6xl mb-3">{{ resultEmoji }}</div>
          <div class="text-xl font-black text-[#4A3B2C] mb-1">
            {{ resultTitle }}
          </div>
          <div class="text-sm text-[#8A7661] mb-6">{{ resultDesc }}</div>

          <!-- 分数环 -->
          <div class="relative w-28 h-28 mx-auto mb-6">
            <svg class="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="42"
                fill="none"
                stroke="#F5EBD8"
                stroke-width="10"
              />
              <circle
                cx="50"
                cy="50"
                r="42"
                fill="none"
                stroke="#C8883A"
                stroke-width="10"
                stroke-linecap="round"
                :stroke-dasharray="`${finalScorePercent * 2.64} 264`"
              />
            </svg>
            <div
              class="absolute inset-0 flex flex-col items-center justify-center"
            >
              <div class="text-3xl font-black text-[#C8883A] leading-none">
                {{ score }}
              </div>
              <div class="text-xs text-[#8A7661]">分</div>
            </div>
          </div>

          <!-- 详细数据 -->
          <div class="grid grid-cols-3 gap-3 mb-6">
            <div class="bg-[#FDF6E3] rounded-2xl py-3 px-2">
              <div class="text-lg font-black text-[#FFD700]">
                {{ judgeCount.perfect }}
              </div>
              <div class="text-[11px] text-[#8A7661]">Perfect</div>
            </div>
            <div class="bg-[#FDF6E3] rounded-2xl py-3 px-2">
              <div class="text-lg font-black text-emerald-500">
                {{ judgeCount.good }}
              </div>
              <div class="text-[11px] text-[#8A7661]">Good</div>
            </div>
            <div class="bg-[#FDF6E3] rounded-2xl py-3 px-2">
              <div class="text-lg font-black text-red-400">
                {{ judgeCount.miss }}
              </div>
              <div class="text-[11px] text-[#8A7661]">Miss</div>
            </div>
          </div>

          <div class="flex gap-3">
            <button
              class="flex-1 py-3 rounded-2xl border-2 border-[#E8D5B0] text-[#8A7661] font-bold text-sm hover:bg-[#FDF6E3] transition-colors"
              @click="handleBack"
            >
              返回主页
            </button>
            <button
              class="flex-1 py-3 rounded-2xl bg-gradient-to-r from-[#C8883A] to-[#E8A020] text-white font-bold text-sm active:scale-95 transition-transform"
              @click="restartGame"
            >
              再挑战一次
            </button>
          </div>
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

// ── 布局尺寸（动态计算）──
const gameAreaRef = ref(null);
const gameAreaWidth = ref(500);
const boardWidth = 220;
const guqinBodyWidth = 140;
const judgeLineX = 40;
const trackHeight = computed(() => {
  // 根据屏幕高度自动适配轨道高度
  return Math.max(40, Math.floor((window.innerHeight - 120) / 7));
});

// ── 组件挂载时 ──
onMounted(() => {
  // 计算游戏区宽度
  nextTick(() => {
    if (gameAreaRef.value) {
      gameAreaWidth.value = gameAreaRef.value.clientWidth;
    }
  });

  // 绑定全局键盘事件
  window.addEventListener("keydown", handleKeyDown);
});

// ── Refs ──
const rhythmGameRef = ref(null);
const rhythmBoardRef = ref(null);

// ── 游戏状态 ──
const gamePhase = ref("idle");
const score = ref(0);
const combo = ref(0);
const maxCombo = ref(0);
const judgeCount = ref({ perfect: 0, good: 0, miss: 0 });

// ── 谱面数据 ──
// time = 音符到达判定线的时间（ms，相对游戏开始）
// 这是一段示例谱面，后续可扩展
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

// 新增：等待 rhythmGameRef 挂载后自动启动
watch(rhythmGameRef, (val) => {
  if (val && gamePhase.value === "playing") {
    // ref 挂载完成，更新宽度并启动
    if (gameAreaRef.value) {
      gameAreaWidth.value = gameAreaRef.value.clientWidth;
    }
    val.startGame();
  }
});

// 开始游戏
// startGame 只负责切换状态，不再直接调用 rhythmGameRef
const startGame = () => {
  score.value = 0;
  combo.value = 0;
  maxCombo.value = 0;
  judgeCount.value = { perfect: 0, good: 0, miss: 0 };
  gamePhase.value = "playing";
  // 不再 await nextTick，交给 watch 处理
};

// ── RhythmBoard 击打事件 ──
const onBoardHit = ({ stringIndex, time }) => {
  if (gamePhase.value !== "playing") return;
  const type = rhythmGameRef.value?.onPlayerHit(stringIndex, time);
  if (type && type !== "none") {
    rhythmBoardRef.value?.showFeedback(stringIndex, type);
  }
};

// ── 音符判定结果 ──
const SCORE_MAP = { perfect: 100, good: 60, miss: 0 };
const onNoteJudge = ({ type }) => {
  judgeCount.value[type]++;
  score.value += SCORE_MAP[type] || 0;

  if (type === "miss") {
    combo.value = 0;
  } else {
    combo.value++;
    maxCombo.value = Math.max(maxCombo.value, combo.value);
    // 连击加分
    if (combo.value >= 5) score.value += 10;
  }
};

// ── 谱面结束 ──
const onChartEnd = () => {
  gamePhase.value = "result";
  const total =
    judgeCount.value.perfect + judgeCount.value.good + judgeCount.value.miss;
  const passed = total > 0 && judgeCount.value.miss / total < 0.4;
  emit("complete", { passed, score: score.value, workUrl: null });
};

// ── 结算文案 ──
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
const resultEmoji = computed(() => {
  if (finalScorePercent.value >= 90) return "🏆";
  if (finalScorePercent.value >= 70) return "🎵";
  if (finalScorePercent.value >= 50) return "🌱";
  return "😅";
});
const resultTitle = computed(() => {
  if (finalScorePercent.value >= 90) return "天才琴手";
  if (finalScorePercent.value >= 70) return "节奏达人";
  if (finalScorePercent.value >= 50) return "初有感觉";
  return "继续加油";
});
const resultDesc = computed(() => {
  if (finalScorePercent.value >= 90)
    return `最高连击 ${maxCombo.value}，完美！`;
  if (finalScorePercent.value >= 70)
    return `最高连击 ${maxCombo.value}，不错！`;
  if (finalScorePercent.value >= 50) return "再练练，节奏感会更好的～";
  return "没关系，多试几次就熟悉了！";
});

// ── 重新开始 ──
const restartGame = () => {
  rhythmGameRef.value?.stopGame();
  gamePhase.value = "idle";
};

// ── 返回 ──
const handleBack = () => {
  rhythmGameRef.value?.stopGame();
  emit("back");
};

// ── 监听键盘 1-7 键弹奏 ──
const handleKeyDown = (e) => {
  // 如果游戏没在进行，或者按键一直被按住（防连发），则忽略
  if (gamePhase.value !== "playing" || e.repeat) return;

  const key = parseInt(e.key);
  // 只处理 1 到 7 的数字键
  if (key >= 1 && key <= 7) {
    // 1. 让右侧古琴播放声音并震动
    rhythmBoardRef.value?.triggerVibration(key);

    // 2. 将这次击打抛给判定引擎处理
    // 注意这里直接调用内部的 onPlayerHit 进行判定
    const type = rhythmGameRef.value?.onPlayerHit(key, performance.now());

    // 3. 如果命中（Perfect/Good），在右侧显示涟漪反馈
    if (type && type !== "none") {
      rhythmBoardRef.value?.showFeedback(key, type);
    }
  }
};

// ── 组件卸载时 ──
onUnmounted(() => {
  // 1. 停止游戏循环
  rhythmGameRef.value?.stopGame();

  // 2. 移除键盘事件，防止内存泄漏
  window.removeEventListener("keydown", handleKeyDown);
});

// 判定规则说明
const judgeRules = [
  { label: "Perfect", color: "#FFD700", desc: "精准踩点", score: 100 },
  { label: "Good", color: "#34D399", desc: "接近判定线", score: 60 },
  { label: "Miss", color: "#F87171", desc: "未击中", score: 0 },
];
</script>

<style scoped>
.challenge-mode {
  background: linear-gradient(160deg, #1a1510 0%, #2d2018 50%, #1a1510 100%);
}

.fade-enter-active,
.fade-leave-active {
  transition:
    opacity 0.25s ease,
    transform 0.25s ease;
}
.fade-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.fade-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

.overlay-pop-enter-active,
.overlay-pop-leave-active {
  transition:
    opacity 0.3s ease,
    transform 0.3s ease;
}
.overlay-pop-enter-from,
.overlay-pop-leave-to {
  opacity: 0;
  transform: scale(0.95);
}

.combo-pop-enter-active,
.combo-pop-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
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
