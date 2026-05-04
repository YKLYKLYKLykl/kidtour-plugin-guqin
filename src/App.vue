<!-- src/App.vue -->
<template>
  <div
    class="relative w-full min-h-screen bg-[#FAF8F4] overflow-hidden font-sans text-[#323232] select-none flex flex-col"
  >
    <!-- 纯 CSS 背景装饰：梦幻水墨/光晕氛围，全局生效 -->
    <div
      class="absolute top-[-15%] left-[-10%] w-[30rem] h-[30rem] bg-[#FFC03A]/10 rounded-full blur-[80px] pointer-events-none"
    ></div>
    <div
      class="absolute bottom-[-15%] right-[-10%] w-[40rem] h-[40rem] bg-teal-400/5 rounded-full blur-[100px] pointer-events-none"
    ></div>

    <div class="w-full h-full relative z-10 flex flex-col">
      <transition name="mode-switch">
        <!-- 模式选择 -->
        <ModeSelector
          v-if="currentMode === 'select'"
          key="select"
          @select="switchMode"
        />

        <!-- 练习模式 -->
        <PracticeMode
          v-else-if="currentMode === 'practice'"
          key="practice"
          @back="
            () => {
              console.log('back received', currentMode);
              currentMode = 'select';
            }
          "
        />

        <!-- 挑战模式 -->
        <ChallengeMode
          v-else-if="currentMode === 'challenge'"
          key="challenge"
          @back="currentMode = 'select'"
          @complete="handleComplete"
        />

        <!-- 听音模式  -->
        <ListenMode
          v-else-if="currentMode === 'listen'"
          key="listen"
          @back="currentMode = 'select'"
          @complete="handleComplete"
        />

        <!-- 创作模式 -->
        <CreateMode
          v-else-if="currentMode === 'create'"
          key="create"
          @back="currentMode = 'select'"
          @complete="handleComplete"
        />
      </transition>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import ModeSelector from "@/components/ModeSelector.vue";
import PracticeMode from "@/components/practice/PracticeMode.vue";
import ChallengeMode from "@/components/challenge/ChallengeMode.vue";
import ListenMode from "@/components/listen/ListenMode.vue";
import CreateMode from "@/components/create/CreateMode.vue";
import { sendComplete } from "@/useKidtourPlugin.js";

const currentMode = ref("select");

const switchMode = (mode) => {
  currentMode.value = mode;
};

// 上报消息
const handleComplete = ({ passed, workFile = null, workFileType = null }) => {
  sendComplete({ passed, workFile, workFileType });
};
</script>

<style>
/* 全局样式清理与原生体验增强 */
body {
  margin: 0;
  padding: 0;
  overscroll-behavior: none; /* 禁止微信/Safari橡皮筋效果 */
  -webkit-tap-highlight-color: transparent;
}
</style>

<style scoped>
/* 弹软的切换动画 */
.mode-switch-enter-active,
.mode-switch-leave-active {
  transition:
    opacity 0.4s ease,
    transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.mode-switch-enter-from {
  opacity: 0;
  transform: translateY(20px) scale(0.98);
}
.mode-switch-leave-to {
  opacity: 0;
  transform: translateY(-20px) scale(1.02);
}
</style>
