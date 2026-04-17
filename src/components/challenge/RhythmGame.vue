<!-- src/components/challenge/RhythmGame.vue -->
<template>
  <div ref="containerRef" class="w-full h-full relative">
    <!-- 7条轨道横线 -->
    <div
      class="absolute inset-0 flex flex-col justify-around py-4 pointer-events-none"
    >
      <div v-for="i in 7" :key="i" class="w-full h-[2px] bg-white/60 relative">
        <!-- 轨道上的发光装饰点 -->
        <div
          class="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.8)]"
        ></div>
      </div>
    </div>

    <!-- 飞行中的光圈 -->
    <div
      v-for="note in activeNotes"
      :key="note.id"
      class="absolute pointer-events-none z-10 flex items-center justify-center transform -translate-y-1/2"
      :style="noteStyle(note)"
    >
      <div
        class="absolute rounded-full border-[3px] transition-colors duration-100"
        :style="{
          width: '40px',
          height: '40px',
          borderColor: NOTE_COLORS[note.stringIndex - 1],
          boxShadow: `0 0 12px 2px ${NOTE_COLORS[note.stringIndex - 1]}55`,
          opacity: note.state === 'missed' ? 0.2 : 1,
        }"
      />
      <div
        class="rounded-full"
        :style="{
          width: '16px',
          height: '16px',
          background: NOTE_COLORS[note.stringIndex - 1],
          opacity: note.state === 'missed' ? 0.2 : 1,
        }"
      />
    </div>

    <!-- 判定文字 -->
    <transition-group
      name="judge-text"
      tag="div"
      class="absolute inset-0 pointer-events-none z-20"
    >
      <div
        v-for="text in judgeTexts"
        :key="text.id"
        class="absolute font-black text-lg italic tracking-wider drop-shadow-md transform -translate-y-1/2"
        :style="{
          right: '20px',
          top: getTrackY(text.stringIndex),
          color: text.color,
        }"
      >
        {{ text.label }}
      </div>
    </transition-group>
  </div>
</template>

<script setup>
import { ref, onUnmounted } from "vue";

const props = defineProps({
  isPlaying: { type: Boolean, default: false },
  chartData: { type: Array, default: () => [] },
});

const emit = defineEmits(["note-judge", "chart-end"]);

const containerRef = ref(null);
const NOTE_SPEED = 400; // px/s
const PERFECT_WINDOW = 80;
const GOOD_WINDOW = 150;
const NOTE_COLORS = [
  "#FF8A65",
  "#4DB6AC",
  "#64B5F6",
  "#9575CD",
  "#F06292",
  "#4DD0E1",
  "#FFB74D",
];

const activeNotes = ref([]);
const judgeTexts = ref([]);
let noteIdCounter = 0;
let judgeTextIdCounter = 0;
let chartIndex = 0;
let startTime = 0;
let animFrameId = null;

// 获取每条轨道的垂直中心坐标
const getTrackY = (stringIndex) => {
  if (!containerRef.value) return "50%";
  const height = containerRef.value.clientHeight;
  const padding = 16; // py-4
  const step = (height - padding * 2) / 7;
  return `${padding + (stringIndex - 0.5) * step}px`;
};

const noteStyle = (note) => ({
  left: `${note.x}px`,
  top: getTrackY(note.stringIndex),
});

const startGame = () => {
  chartIndex = 0;
  activeNotes.value = [];
  judgeTexts.value = [];
  startTime = performance.now();
  loop();
};

const stopGame = () => {
  if (animFrameId) cancelAnimationFrame(animFrameId);
  activeNotes.value = [];
};

const loop = () => {
  if (!props.isPlaying || !containerRef.value) return;
  animFrameId = requestAnimationFrame(loop);

  const now = performance.now();
  const elapsed = now - startTime;
  const targetX = containerRef.value.clientWidth; // 目标就是容器的最右侧
  const travelTime = (targetX / NOTE_SPEED) * 1000;

  // 生成音符 (从屏幕最左侧 x = -40 诞生)
  while (
    chartIndex < props.chartData.length &&
    props.chartData[chartIndex].time - travelTime <= elapsed
  ) {
    activeNotes.value.push({
      id: noteIdCounter++,
      stringIndex: props.chartData[chartIndex].stringIndex,
      hitTime: props.chartData[chartIndex].time,
      state: "active",
      x: -40,
    });
    chartIndex++;
  }

  // 移动音符
  activeNotes.value.forEach((note) => {
    if (note.state !== "active") return;
    const remaining = note.hitTime - elapsed;
    note.x = targetX - (remaining / 1000) * NOTE_SPEED;
  });

  // Miss 判定
  activeNotes.value.forEach((note) => {
    if (note.state === "active" && note.hitTime - elapsed < -GOOD_WINDOW) {
      note.state = "missed";
      emit("note-judge", { type: "miss", stringIndex: note.stringIndex });
      showJudgeText(note.stringIndex, "MISS", "#F87171");
    }
  });

  // 销毁飞出屏幕的音符
  activeNotes.value = activeNotes.value.filter(
    (n) => n.state !== "hit" && n.x < targetX + 100,
  );

  if (chartIndex >= props.chartData.length && activeNotes.value.length === 0) {
    stopGame();
    emit("chart-end");
  }
};

const onPlayerHit = (stringIndex) => {
  const elapsed = performance.now() - startTime;
  const candidates = activeNotes.value
    .filter((n) => n.stringIndex === stringIndex && n.state === "active")
    .sort(
      (a, b) => Math.abs(a.hitTime - elapsed) - Math.abs(b.hitTime - elapsed),
    );

  if (candidates.length === 0) return "none";

  const note = candidates[0];
  const diff = Math.abs(note.hitTime - elapsed);

  let type = "miss";
  if (diff <= PERFECT_WINDOW) type = "perfect";
  else if (diff <= GOOD_WINDOW) type = "good";

  if (type !== "miss") {
    note.state = "hit"; // 标记击中，下一帧会被干掉
  }

  const colors = { perfect: "#FFD700", good: "#34D399", miss: "#F87171" };
  showJudgeText(stringIndex, type.toUpperCase(), colors[type]);
  emit("note-judge", { type, stringIndex });
  return type;
};

const showJudgeText = (stringIndex, label, color) => {
  const id = judgeTextIdCounter++;
  judgeTexts.value.push({ id, stringIndex, label, color });
  setTimeout(() => {
    judgeTexts.value = judgeTexts.value.filter((t) => t.id !== id);
  }, 500);
};

defineExpose({ startGame, stopGame, onPlayerHit });
onUnmounted(() => stopGame());
</script>

<style scoped>
.judge-text-enter-active {
  transition: all 0.1s ease-out;
}
.judge-text-leave-active {
  transition: all 0.4s ease-in;
}
.judge-text-enter-from {
  opacity: 0;
  transform: translateY(-50%) scale(0.5);
}
.judge-text-leave-to {
  opacity: 0;
  transform: translateY(-100%) scale(1.2);
}
</style>
