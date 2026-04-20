<!-- src/components/practice/NewbieTutorial.vue -->
<template>
  <Teleport to="body">
    <div class="fixed inset-0 z-50 pointer-events-none">
      <!-- 遮罩层：高亮目标区域外的部分变暗 -->
      <!-- 1. 视觉变暗层：用巨型阴影画洞，实现 100% 真物理穿透 -->
      <div
        class="absolute inset-0 pointer-events-none overflow-hidden transition-opacity duration-500"
      >
        <!-- 无高亮时全黑拦截 -->
        <div
          v-if="!spotlightRect"
          class="absolute inset-0 bg-[#323232]/60 pointer-events-auto"
          @pointerdown.stop
        ></div>

        <!-- 有高亮时，用 box-shadow 向外发散阴影铺满全屏，中间是真·空洞 -->
        <div
          v-else
          class="absolute rounded-[24px] pointer-events-none transition-all duration-500 ease-out"
          :style="{
            top: spotlightRect.y - 12 + 'px',
            left: spotlightRect.x - 12 + 'px',
            width: spotlightRect.width + 24 + 'px',
            height: spotlightRect.height + 24 + 'px',
            boxShadow: '0 0 0 9999px rgba(50,50,50,0.6)',
          }"
        ></div>
      </div>

      <!-- 2. 物理拦截层：4 块透明玻璃包围在洞的四周，挡住洞外的误触 -->
      <template v-if="spotlightRect">
        <!-- 顶部拦截 -->
        <div
          class="absolute top-0 left-0 right-0 pointer-events-auto"
          :style="{ height: spotlightRect.y - 12 + 'px' }"
          @pointerdown.stop
          @touchstart.stop
        ></div>
        <!-- 底部拦截 -->
        <div
          class="absolute bottom-0 left-0 right-0 pointer-events-auto"
          :style="{ top: spotlightRect.y + spotlightRect.height + 12 + 'px' }"
          @pointerdown.stop
          @touchstart.stop
        ></div>
        <!-- 左侧拦截 -->
        <div
          class="absolute pointer-events-auto"
          :style="{
            top: spotlightRect.y - 12 + 'px',
            left: 0,
            width: spotlightRect.x - 12 + 'px',
            height: spotlightRect.height + 24 + 'px',
          }"
          @pointerdown.stop
          @touchstart.stop
        ></div>
        <!-- 右侧拦截 -->
        <div
          class="absolute pointer-events-auto"
          :style="{
            top: spotlightRect.y - 12 + 'px',
            left: spotlightRect.x + spotlightRect.width + 12 + 'px',
            right: 0,
            height: spotlightRect.height + 24 + 'px',
          }"
          @pointerdown.stop
          @touchstart.stop
        ></div>
      </template>

      <!-- 提示气泡 -->
      <transition name="bubble-pop" mode="out-in">
        <div
          v-if="currentStep < steps.length"
          :key="currentStep"
          class="absolute pointer-events-auto transition-all duration-500 ease-out z-10"
          :style="bubbleStyle"
        >
          <!-- 果冻感气泡主体 -->
          <div
            class="bg-white/80 backdrop-blur-xl border-4 border-white rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.15)] px-6 py-6 max-w-[300px] relative"
          >
            <!-- 小三角 (仅在 pointing above 时显示) -->
            <div
              v-show="steps[currentStep].bubblePos === 'above'"
              class="absolute bottom-[-10px] left-1/2 transform -translate-x-1/2 rotate-45 w-5 h-5 bg-white border-b-4 border-r-4 border-white rounded-sm shadow-sm"
            ></div>

            <!-- 步骤胶囊指示器 -->
            <div class="flex gap-1.5 mb-5 justify-center">
              <div
                v-for="(_, i) in steps"
                :key="i"
                class="h-1.5 rounded-full transition-all duration-500"
                :class="
                  i === currentStep
                    ? 'w-6 bg-[#FFC03A]'
                    : i < currentStep
                      ? 'w-2 bg-[#FFC03A]/30'
                      : 'w-2 bg-gray-200'
                "
              />
            </div>

            <!-- 图标 + 文案 -->
            <div class="flex flex-col items-center text-center gap-3">
              <!-- 多巴胺图标框 -->
              <div
                class="w-14 h-14 rounded-[20px] flex items-center justify-center shadow-sm"
                :class="steps[currentStep].iconBg"
              >
                <svg
                  class="w-7 h-7"
                  :class="steps[currentStep].iconColor"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2.5"
                    :d="steps[currentStep].svgPath"
                  />
                </svg>
              </div>
              <div>
                <div
                  class="text-base font-extrabold text-[#323232] mb-1.5 tracking-wide"
                >
                  {{ steps[currentStep].title }}
                </div>
                <div
                  class="text-[13px] text-[#646464] font-medium leading-relaxed"
                >
                  {{ steps[currentStep].desc }}
                </div>
              </div>
            </div>

            <!-- 按钮组 -->
            <div class="flex gap-3 mt-6">
              <button
                v-if="currentStep > 0"
                class="flex-1 py-2.5 rounded-2xl bg-white border-2 border-gray-100 text-[#646464] text-sm font-bold hover:bg-gray-50 hover:border-gray-200 transition-all active:scale-95"
                @click="prevStep"
              >
                上一步
              </button>
              <button
                class="flex-1 py-2.5 rounded-2xl text-white text-sm font-bold transition-all active:scale-95 shadow-md"
                :class="'bg-gradient-to-br from-emerald-400 to-teal-500 shadow-teal-500/30'"
                @click="nextStep"
              >
                {{ currentStep === steps.length - 1 ? "完成！" : "下一步" }}
              </button>
            </div>
          </div>
        </div>
      </transition>

      <!-- 动态胖箭头指引（指向目标弦） -->
      <transition name="fade">
        <div
          v-if="spotlightRect && steps[currentStep]?.showArrow"
          class="absolute pointer-events-none z-20"
          :style="arrowIndicatorStyle"
        >
          <!-- 纯洁发光 SVG 箭头 -->
          <div class="flex flex-col items-center gap-1 animate-bounce">
            <svg
              class="w-10 h-10 text-white drop-shadow-[0_4px_8px_rgba(0,0,0,0.5)]"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M12 21l-8-8h5V3h6v10h5z" />
            </svg>
          </div>
        </div>
      </transition>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from "vue";

const emit = defineEmits(["done"]);

// ── 去 Emoji 化：步骤与 SVG 图标定义 ──
const steps = [
  {
    svgPath:
      "M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3", // 音符
    iconBg: "bg-orange-50",
    iconColor: "text-[#FFC03A]",
    title: "欢迎来到古琴雅集！",
    desc: "古琴有七根弦，每根弦发出不同的声音。让我们一起来探索吧～",
    targetSelector: null,
    showArrow: false,
    bubblePos: "center",
  },
  {
    svgPath:
      "M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122", // 指针点击
    iconBg: "bg-blue-50",
    iconColor: "text-blue-500",
    title: "试着点一下这根弦！",
    desc: "用鼠标点击下方发光的琴弦，听听它发出什么声音。",
    targetSelector: ".string-row-1", // 确保你在 GuqinBoard 里给第一根弦加了这个 class
    showArrow: true,
    bubblePos: "above",
  },
  {
    svgPath: "M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4", // 滑动
    iconBg: "bg-purple-50",
    iconColor: "text-purple-500",
    title: "按住并滑动，连续拨弦！",
    desc: "按住鼠标不放，自上而下划过多根弦，感受行云流水的弹奏感～",
    targetSelector: ".guqin-board", // 确保琴身有这个 class
    showArrow: false,
    bubblePos: "above",
  },
  {
    svgPath:
      "M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z", // 手机/键盘 (代表物理按键)
    iconBg: "bg-teal-50",
    iconColor: "text-teal-500",
    title: "支持键盘弹奏哦！",
    desc: "按键盘上的数字键 1～7，分别对应 7 根琴弦，快试试看！",
    targetSelector: null,
    showArrow: false,
    bubblePos: "center",
  },
];

const currentStep = ref(0);
const spotlightRect = ref(null);

// ── 计算高亮目标的位置 ──
const updateSpotlight = async () => {
  await nextTick();
  const step = steps[currentStep.value];
  if (!step.targetSelector) {
    spotlightRect.value = null;
    return;
  }
  const el = document.querySelector(step.targetSelector);
  if (!el) {
    spotlightRect.value = null;
    return;
  }
  const rect = el.getBoundingClientRect();
  spotlightRect.value = {
    x: rect.left,
    y: rect.top,
    width: rect.width,
    height: rect.height,
  };
};

// ── 气泡位置计算 ──
const bubbleStyle = computed(() => {
  const step = steps[currentStep.value];
  if (step.bubblePos === "center" || !spotlightRect.value) {
    return {
      top: "50%",
      left: "50%",
      transform: "translate(-50%, -50%)",
    };
  }
  if (step.bubblePos === "above") {
    const rect = spotlightRect.value;
    return {
      // 在上方悬浮，留出间距
      top: `${rect.y - 30}px`,
      left: `${rect.x + rect.width / 2}px`,
      transform: "translate(-50%, -100%)",
    };
  }
  return { top: "30%", left: "50%", transform: "translate(-50%, -50%)" };
});

// ── 箭头指引位置 (指着弦) ──
const arrowIndicatorStyle = computed(() => {
  if (!spotlightRect.value) return {};
  const rect = spotlightRect.value;
  return {
    top: `${rect.y - 50}px`,
    left: `${rect.x + rect.width / 2}px`,
    transform: "translateX(-50%)",
  };
});

// ── 步骤控制 ──
const nextStep = () => {
  if (currentStep.value < steps.length - 1) {
    currentStep.value++;
    updateSpotlight();
  } else {
    finishTutorial();
  }
};

const prevStep = () => {
  if (currentStep.value > 0) {
    currentStep.value--;
    updateSpotlight();
  }
};

const finishTutorial = () => {
  localStorage.setItem("guqin-tutorial-done", "1");
  emit("done");
};

// 监听窗口大小改变，动态刷新聚光灯位置
onMounted(() => {
  updateSpotlight();
  window.addEventListener("resize", updateSpotlight);
});
</script>

<style scoped>
/* 气泡平滑弹出的动画 */
.bubble-pop-enter-active,
.bubble-pop-leave-active {
  transition:
    opacity 0.3s ease,
    transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}
/* 初始态：透明且稍微向下偏移缩小 */
.bubble-pop-enter-from,
.bubble-pop-leave-to {
  opacity: 0;
  /* 注意这里必须包含 translate 的基础逻辑，防止与内联 style 冲突，最简单的是给内部元素做动画，或者这里用 scale */
}
.bubble-pop-enter-from > div {
  transform: scale(0.9) translateY(20px);
}
.bubble-pop-leave-to > div {
  transform: scale(0.95) translateY(10px);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
