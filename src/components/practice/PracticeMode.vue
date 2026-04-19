<!-- src/components/practice/PracticeMode.vue -->
<template>
  <!-- 背景透明，让 App.vue 的全局光晕透进来 -->
  <div
    class="practice-mode flex flex-col h-screen overflow-hidden bg-transparent"
  >
    <!-- 顶部悬浮导航栏 (毛玻璃胶囊) -->
    <div class="px-4 pt-6 pb-2 flex-shrink-0 z-20">
      <div
        class="max-w-4xl mx-auto bg-white/60 backdrop-blur-xl border-2 border-white/80 rounded-full px-6 py-3 flex items-center justify-between shadow-[0_8px_24px_rgba(0,0,0,0.02)]"
      >
        <!-- 返回按钮 -->
        <button
          class="flex items-center gap-1.5 text-[#646464] hover:text-primary transition-colors text-sm font-bold group"
          @click="
            () => {
              console.log('back clicked');
              emit('back');
            }
          "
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

        <!-- 标题 -->
        <div class="text-center flex-1">
          <div class="text-base font-extrabold text-[#323232] tracking-widest">
            启蒙练习
          </div>
          <div
            class="text-[11px] font-medium text-[#8A7661] bg-white/50 inline-block px-3 py-0.5 rounded-full mt-0.5"
          >
            自由探索七根弦
          </div>
        </div>

        <!-- 重置引导按钮 -->
        <button
          class="flex items-center gap-1.5 text-xs font-bold text-[#8A7661] hover:text-primary transition-colors bg-white/80 px-3 py-1.5 rounded-full shadow-sm"
          @click="resetTutorial"
        >
          <svg
            class="w-3.5 h-3.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2.5"
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          新手引导
        </button>
      </div>
    </div>

    <!-- 中间视觉反馈区 -->
    <div
      class="flex-1 flex flex-col items-center justify-center px-4 gap-8 min-h-0 relative z-10"
    >
      <!-- 音符动画发光球 -->
      <div class="relative w-40 h-40 flex items-center justify-center">
        <!-- 飘散的 SVG 音符动画 -->
        <transition-group
          name="float-note"
          tag="div"
          class="absolute inset-0 pointer-events-none overflow-visible z-20"
        >
          <div
            v-for="note in floatingNotes"
            :key="note.id"
            class="absolute pointer-events-none select-none"
            :style="{
              left: note.x + 'px',
              top: note.y + 'px',
              color: note.color,
            }"
          >
            <!-- 用精致的 SVG 替代文字音符 -->
            <svg
              class="w-8 h-8 drop-shadow-md"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"
              />
            </svg>
          </div>
        </transition-group>

        <!-- 中央发光玻璃球 -->
        <div
          class="absolute inset-0 bg-white/60 backdrop-blur-xl border-4 border-white/80 rounded-full shadow-[0_16px_40px_rgba(0,0,0,0.05)] transition-all duration-300"
          :style="{
            boxShadow: lastPlayed ? `0 20px 50px ${lastPlayed.color}40` : '',
          }"
        ></div>

        <transition name="note-float" mode="out-in">
          <div
            v-if="lastPlayed"
            :key="lastPlayed.timestamp"
            class="flex flex-col items-center gap-1 relative z-10"
          >
            <!-- 大字音名 -->
            <div
              class="text-5xl font-black drop-shadow-sm transition-colors duration-300"
              :style="{ color: lastPlayed.color }"
            >
              {{ lastPlayed.name }}
            </div>
            <!-- 音高信息胶囊 -->
            <div class="flex items-center gap-1.5 mt-1">
              <span
                class="font-mono bg-white px-2 py-0.5 rounded-md text-[11px] font-bold text-[#646464] shadow-sm"
                >{{ lastPlayed.note }}</span
              >
              <span
                class="text-[11px] font-bold"
                :style="{ color: lastPlayed.color }"
                >第 {{ lastPlayed.index }} 弦</span
              >
            </div>
            <span class="text-[10px] text-gray-400 font-medium mt-1"
              >{{ lastPlayed.freq }} Hz</span
            >
          </div>

          <!-- 初始提示 -->
          <div v-else class="text-center relative z-10 text-gray-300">
            <svg
              class="w-12 h-12 mx-auto mb-2 opacity-50"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
              />
            </svg>
            <p class="text-xs font-bold text-gray-400">点击下方琴弦</p>
          </div>
        </transition>
      </div>

      <!-- 多巴胺七弦信息胶囊卡片 -->
      <div class="w-full max-w-2xl px-2">
        <div class="grid grid-cols-7 gap-2 md:gap-3">
          <div
            v-for="i in 7"
            :key="i"
            class="group flex flex-col items-center gap-1 py-3 px-1 rounded-2xl transition-all duration-300 cursor-pointer border-2"
            :class="
              lastPlayed?.index === i
                ? 'scale-110 -translate-y-2 bg-white'
                : 'bg-white/50 border-white/60 hover:bg-white hover:-translate-y-1 hover:shadow-sm'
            "
            :style="
              lastPlayed?.index === i
                ? {
                    borderColor: STRING_CONFIG[i].color,
                    boxShadow: `0 10px 20px ${STRING_CONFIG[i].color}30`,
                  }
                : {}
            "
            @click="onStringCardClick(i)"
          >
            <!-- 弦名 -->
            <div
              class="text-sm font-black transition-colors duration-300"
              :style="{
                color:
                  lastPlayed?.index === i ? STRING_CONFIG[i].color : '#646464',
              }"
            >
              {{ STRING_CONFIG[i].name }}
            </div>
            <!-- 西洋音名 -->
            <div
              class="text-[10px] font-mono font-bold text-gray-400 bg-white/80 px-1.5 rounded"
            >
              {{ STRING_CONFIG[i].note }}
            </div>
            <!-- 底部装饰横线 -->
            <div
              class="w-4 h-1 rounded-full mt-1.5 transition-all duration-300"
              :class="lastPlayed?.index === i ? 'w-8' : 'group-hover:w-6'"
              :style="{
                background:
                  lastPlayed?.index === i ? STRING_CONFIG[i].color : '#E5E7EB',
              }"
            />
          </div>
        </div>
      </div>

      <!-- 立体键帽提示 -->
      <div
        class="flex items-center gap-3 bg-white/40 backdrop-blur-sm px-5 py-2.5 rounded-2xl border border-white/60 shadow-sm"
      >
        <span class="text-xs font-bold text-[#8A7661] flex items-center gap-1">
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
              d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"
            />
          </svg>
          快捷键:
        </span>
        <div class="flex gap-1.5">
          <div
            v-for="i in 7"
            :key="i"
            class="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black transition-all duration-200 border-b-2"
            :class="
              pressedKey === String(i) || lastPlayed?.index === i
                ? 'translate-y-[2px] border-b-0 shadow-inner text-white'
                : 'bg-white border-gray-200 text-gray-500 shadow-sm'
            "
            :style="
              pressedKey === String(i) || lastPlayed?.index === i
                ? { backgroundColor: STRING_CONFIG[i].color }
                : {}
            "
          >
            {{ i }}
          </div>
        </div>
      </div>
    </div>

    <!-- 古琴面板区域 -->
    <div class="flex-shrink-0 w-full relative z-20">
      <!-- 为古琴面板顶部加一点渐变过渡，更融合 -->
      <div
        class="absolute top-0 left-0 w-full h-8 bg-gradient-to-b from-transparent to-[#F5D79B]/20 pointer-events-none"
      ></div>
      <GuqinBoard
        board-height="180px"
        :show-labels="false"
        @string-played="onStringPlayed"
      />
    </div>

    <!-- 新手引导弹窗 -->
    <NewbieTutorial v-if="showTutorial" @done="showTutorial = false" />
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import GuqinBoard from "@/components/GuqinBoard.vue";
import NewbieTutorial from "@/components/practice/NewbieTutorial.vue";
import { useAudio } from "@/composables/useAudio.js";

const emit = defineEmits(["back"]);
const { playString } = useAudio();

// ── 赋予每根弦独立的多巴胺色彩 ──
const STRING_CONFIG = {
  1: { name: "宫", note: "C3", freq: 130.8, color: "#FF8A65" }, // 珊瑚橙
  2: { name: "商", note: "D3", freq: 146.8, color: "#4DB6AC" }, // 薄荷绿
  3: { name: "角", note: "E3", freq: 164.8, color: "#64B5F6" }, // 晴空蓝
  4: { name: "徵", note: "G3", freq: 196.0, color: "#9575CD" }, // 薰衣草紫
  5: { name: "羽", note: "A3", freq: 220.0, color: "#F06292" }, // 樱花粉
  6: { name: "宫", note: "C4", freq: 261.6, color: "#4DD0E1" }, // 青蓝
  7: { name: "商", note: "D4", freq: 293.7, color: "#FFB74D" }, // 暖阳黄
};

// ── 状态 ──
const lastPlayed = ref(null);
const floatingNotes = ref([]);
const pressedKey = ref(null);
const showTutorial = ref(false);
let noteIdCounter = 0;

onMounted(() => {
  const done = localStorage.getItem("guqin-tutorial-done");
  if (!done) showTutorial.value = true;
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
});

onUnmounted(() => {
  window.removeEventListener("keydown", onKeyDown);
  window.removeEventListener("keyup", onKeyUp);
});

const resetTutorial = () => {
  localStorage.removeItem("guqin-tutorial-done");
  showTutorial.value = true;
};

const onStringPlayed = (info) => {
  const conf = STRING_CONFIG[info.index];
  lastPlayed.value = { ...info, ...conf, timestamp: Date.now() };
  spawnFloatingNote(info.index);
};

const onStringCardClick = (index) => {
  playString(index);
  const conf = STRING_CONFIG[index];
  lastPlayed.value = { ...conf, index, timestamp: Date.now() };
  spawnFloatingNote(index);
};

const spawnFloatingNote = (stringIndex) => {
  const id = noteIdCounter++;
  // 让音符从中心发光球的周围随机散开
  const x = window.innerWidth / 2 - 40 + (Math.random() * 80 - 40);
  const y = window.innerHeight * 0.4 - 20 + (Math.random() * 20 - 10);
  const color = STRING_CONFIG[stringIndex].color;
  floatingNotes.value.push({ id, x, y, color });
  setTimeout(() => {
    floatingNotes.value = floatingNotes.value.filter((n) => n.id !== id);
  }, 1200); // 缩短动画时间，感觉更轻盈
};

const onKeyDown = (e) => {
  const num = parseInt(e.key);
  if (num >= 1 && num <= 7 && !e.repeat) {
    pressedKey.value = e.key;
    playString(num);
    const conf = STRING_CONFIG[num];
    lastPlayed.value = { ...conf, index: num, timestamp: Date.now() };
    spawnFloatingNote(num);
  }
};

const onKeyUp = (e) => {
  if (pressedKey.value === e.key) pressedKey.value = null;
};
</script>

<style scoped>
/* 核心球内的音名切换果冻动画 */
.note-float-enter-active,
.note-float-leave-active {
  transition:
    opacity 0.3s ease,
    transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.note-float-enter-from {
  opacity: 0;
  transform: translateY(15px) scale(0.8);
}
.note-float-leave-to {
  opacity: 0;
  transform: translateY(-15px) scale(1.1);
}

/* 飞出的 SVG 音符轨迹动画 */
.float-note-enter-active {
  transition:
    opacity 0.2s ease,
    transform 1.2s cubic-bezier(0.22, 1, 0.36, 1);
}
.float-note-leave-active {
  transition:
    opacity 0.5s ease,
    transform 0.5s ease;
}
.float-note-enter-from {
  opacity: 0;
  transform: translate(0, 0) scale(0.5);
}
/* 音符向上飘，并轻微放大 */
.float-note-leave-to {
  opacity: 0;
  transform: translate(calc(-20px + 40px * var(--tx, 0.5)), -80px) scale(1.5);
}
</style>
