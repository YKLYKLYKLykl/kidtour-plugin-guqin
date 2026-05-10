<!-- src/components/create/CreateMode.vue -->
<template>
  <div
    class="create-mode flex flex-col h-screen overflow-hidden bg-transparent"
  >
    <!-- 顶部导航栏 (悬浮毛玻璃胶囊) -->
    <div class="px-4 pt-6 pb-2 flex-shrink-0 z-30">
      <div
        class="max-w-4xl mx-auto bg-white/60 backdrop-blur-xl border-2 border-white/80 rounded-full px-6 py-3 flex items-center justify-between shadow-[0_8px_24px_rgba(0,0,0,0.02)]"
      >
        <button
          class="flex items-center gap-1.5 text-[#646464] hover:text-indigo-500 transition-colors text-sm font-bold group"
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

        <div class="text-center flex-1">
          <div class="text-base font-extrabold text-[#323232] tracking-widest">
            自由创作
          </div>
          <div
            class="text-[11px] font-bold text-indigo-500 bg-indigo-50 border border-indigo-100 inline-block px-3 py-0.5 rounded-full mt-0.5"
          >
            录制你的专属小曲
          </div>
        </div>

        <!-- 玩法说明按钮 -->
        <button
          class="flex items-center gap-1.5 text-xs font-bold text-indigo-500 hover:text-indigo-600 transition-colors bg-white/80 px-3 py-1.5 rounded-full shadow-sm border border-indigo-50"
          @click="showInfoModal = true"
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
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          玩法说明
        </button>
      </div>
    </div>

    <!-- 主内容区 -->
    <div class="flex-1 flex flex-col min-h-0 px-6 pb-4 gap-4 z-20 relative">
      <!-- ── 阶段一：录音前 / 录音中 ── -->
      <transition name="fade" mode="out-in">
        <!-- 录音完成后的作品区 (果冻卡片) -->
        <div
          v-if="phase === 'done'"
          key="done"
          class="flex-1 flex flex-col justify-center items-center gap-6 min-h-0"
        >
          <!-- 作品卡片 -->
          <div
            class="w-full max-w-sm bg-white/70 backdrop-blur-2xl rounded-[32px] border-4 border-white shadow-[0_20px_50px_rgba(0,0,0,0.05)] p-6 flex flex-col gap-6 relative overflow-hidden"
          >
            <!-- 装饰光晕 -->
            <div
              class="absolute -top-10 -right-10 w-32 h-32 bg-indigo-300/20 rounded-full blur-2xl pointer-events-none"
            ></div>

            <div class="flex items-center gap-4 relative z-10">
              <div
                class="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-100 to-violet-100 text-indigo-500 flex items-center justify-center flex-shrink-0 shadow-sm transform -rotate-3"
              >
                <svg
                  class="w-7 h-7"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2.5"
                    d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"
                  />
                </svg>
              </div>
              <div>
                <div class="text-lg font-black text-[#323232] tracking-wide">
                  我的古琴小曲
                </div>
                <div class="text-xs font-bold text-[#646464] mt-0.5">
                  时长
                  <span class="text-indigo-500">{{
                    formatDuration(duration)
                  }}</span>
                </div>
              </div>
              <div class="ml-auto">
                <div
                  v-if="isSaved"
                  class="bg-emerald-100 text-emerald-600 border border-emerald-200 text-[10px] font-black px-2.5 py-1 rounded-full shadow-sm"
                >
                  已保存
                </div>
              </div>
            </div>

            <!-- 波形可视化（简单动态条形图模拟） -->
            <div
              class="flex items-center justify-center gap-[3px] h-16 px-2 bg-indigo-50/50 rounded-2xl border border-indigo-50"
            >
              <div
                v-for="i in 40"
                :key="i"
                class="w-1.5 rounded-full bg-gradient-to-t from-indigo-300 to-violet-400 transition-all duration-300 shadow-sm"
                :style="{ height: `${waveHeights[i - 1]}%` }"
              />
            </div>

            <!-- 音频播放器 -->
            <audio
              v-if="audioUrl"
              ref="audioRef"
              :src="audioUrl"
              class="hidden"
              @timeupdate="onTimeUpdate"
              @ended="onAudioEnded"
            />

            <!-- 自定义播放控制 -->
            <div
              class="flex items-center gap-4 relative z-10 bg-white/80 px-4 py-3 rounded-2xl border border-gray-100 shadow-sm"
            >
              <button
                class="w-10 h-10 rounded-xl flex items-center justify-center transition-all active:scale-95 flex-shrink-0"
                :class="
                  isPlaying
                    ? 'bg-indigo-500 text-white shadow-[0_4px_12px_rgba(99,102,241,0.4)]'
                    : 'bg-indigo-50 text-indigo-500 hover:bg-indigo-100'
                "
                @click="togglePlay"
              >
                <!-- 播放/暂停 SVG -->
                <svg
                  class="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    v-if="!isPlaying"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2.5"
                    d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                  />
                  <path
                    v-else
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2.5"
                    d="M10 9v6m4-6v6"
                  />
                </svg>
              </button>

              <!-- 进度条 -->
              <div
                class="flex-1 relative h-2.5 bg-gray-100 rounded-full cursor-pointer overflow-hidden shadow-inner"
                @click="seekAudio"
              >
                <div
                  class="h-full bg-gradient-to-r from-indigo-400 to-violet-500 rounded-full transition-all duration-100"
                  :style="{ width: `${playProgress}%` }"
                />
              </div>

              <span
                class="text-xs text-[#646464] font-black font-mono w-10 text-right"
              >
                {{ formatDuration(Math.floor(currentTime)) }}
              </span>
            </div>
          </div>

          <!-- 操作按钮区 -->
          <div class="flex flex-col gap-3 w-full max-w-sm">
            <!-- 保存作品（主操作） -->
            <button
              class="w-full py-4 rounded-[20px] font-black text-base transition-all active:scale-95 flex items-center justify-center gap-2"
              :class="
                isSaved
                  ? 'bg-emerald-50 text-emerald-500 border-2 border-emerald-200'
                  : isConverting
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-[0_12px_24px_rgba(99,102,241,0.3)] hover:shadow-[0_16px_32px_rgba(99,102,241,0.4)]'
              "
              :disabled="isSaving || isConverting || isSaved"
              @click="saveWork"
            >
              <!-- 转码中转圈 -->
              <span
                v-if="isConverting"
                class="w-5 h-5 border-2 border-gray-300 border-t-gray-500 rounded-full animate-spin"
              />
              <!-- 保存中转圈 -->
              <span
                v-else-if="isSaving"
                class="w-5 h-5 border-2 border-white/50 border-t-white rounded-full animate-spin"
              />
              <!-- 已保存勾 -->
              <svg
                v-else-if="isSaved"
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
              <!-- 默认保存图标 -->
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
                  stroke-width="2.5"
                  d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"
                />
              </svg>
              {{
                isConverting
                  ? "处理中…"
                  : isSaving
                    ? "保存中…"
                    : isSaved
                      ? "作品已保存！"
                      : "保存作品"
              }}
            </button>

            <!-- 重新录制（转码或保存中禁用） -->
            <button
              class="w-full py-3.5 rounded-[20px] border-2 font-bold text-sm transition-colors active:scale-95 flex items-center justify-center gap-2"
              :class="
                isConverting || isSaving
                  ? 'bg-gray-50 border-gray-100 text-gray-300 cursor-not-allowed'
                  : 'bg-white/60 backdrop-blur-sm border-indigo-100 text-indigo-500 hover:bg-white'
              "
              :disabled="isConverting || isSaving"
              @click="reRecord"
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
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
              重新录制
            </button>
          </div>
        </div>

        <!-- 录音前 / 录音中 界面 -->
        <div
          v-else
          key="recording"
          class="flex-1 flex flex-col items-center justify-center gap-8"
        >
          <!-- 引导文案 -->
          <div class="text-center flex flex-col items-center">
            <div
              class="w-20 h-20 rounded-[28px] flex items-center justify-center mb-5 shadow-sm transform rotate-3"
              :class="phase === 'recording' ? 'bg-rose-50' : 'bg-indigo-50'"
            >
              <!-- 录音中 SVG / 麦克风 SVG -->
              <svg
                v-if="phase === 'recording'"
                class="w-10 h-10 text-rose-500 animate-pulse"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2.5"
                  d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                />
              </svg>
              <svg
                v-else
                class="w-10 h-10 text-indigo-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2.5"
                  d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                />
              </svg>
            </div>

            <h2
              class="text-3xl font-extrabold text-[#323232] mb-2 tracking-widest"
            >
              {{ phase === "recording" ? "正在录音" : "开始你的创作" }}
            </h2>
            <p class="text-sm font-medium text-[#646464] leading-relaxed">
              {{
                phase === "recording"
                  ? "尽情弹奏吧，点击红色的按钮停止录制"
                  : "点击下方按钮，录制一首你的专属小曲"
              }}
            </p>
          </div>

          <!-- 录音时间 / 限制提示 -->
          <div
            v-if="phase === 'recording'"
            class="flex flex-col items-center gap-3"
          >
            <!-- 时间显示 -->
            <div
              class="text-5xl font-black font-mono tabular-nums tracking-wider drop-shadow-sm"
              :class="
                duration >= MAX_DURATION - 10
                  ? 'text-rose-500 animate-pulse'
                  : 'text-indigo-600'
              "
            >
              {{ formatDuration(duration) }}
            </div>
            <!-- 进度条 -->
            <div
              class="w-56 h-2 bg-indigo-100 rounded-full overflow-hidden shadow-inner"
            >
              <div
                class="h-full rounded-full transition-all duration-1000"
                :class="
                  duration >= MAX_DURATION - 10
                    ? 'bg-rose-400'
                    : 'bg-indigo-400'
                "
                :style="{ width: `${(duration / MAX_DURATION) * 100}%` }"
              />
            </div>
            <div
              class="text-[11px] font-bold text-gray-400 uppercase tracking-widest"
            >
              最长 {{ MAX_DURATION }} 秒
            </div>
          </div>

          <!-- 巨型录音控制按钮 -->
          <div class="relative flex items-center justify-center mt-2">
            <!-- 录音时的弥散外圈动画 -->
            <div
              v-if="phase === 'recording'"
              class="absolute inset-0 bg-rose-400 rounded-full animate-ping opacity-30 blur-md scale-150"
            ></div>

            <button
              class="relative z-10 w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 active:scale-90"
              :class="
                phase === 'recording'
                  ? 'bg-gradient-to-br from-rose-400 to-rose-600 shadow-[0_0_30px_rgba(244,63,94,0.5)]'
                  : 'bg-gradient-to-br from-indigo-400 to-violet-500 shadow-[0_15px_30px_rgba(99,102,241,0.4)] hover:shadow-[0_20px_40px_rgba(99,102,241,0.5)] hover:-translate-y-1'
              "
              @click="toggleRecording"
            >
              <!-- 录音中：方形停止图标 -->
              <svg
                v-if="phase === 'recording'"
                class="w-8 h-8 text-white"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <rect x="6" y="6" width="12" height="12" rx="2" />
              </svg>
              <!-- 未录音：麦克风图标 -->
              <svg
                v-else
                class="w-10 h-10 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                />
              </svg>
            </button>
          </div>

          <!-- 错误提示 -->
          <div
            v-if="errorMsg"
            class="flex items-center gap-2 bg-rose-50 border border-rose-200 rounded-2xl px-5 py-3 text-sm font-bold text-rose-500 shadow-sm"
          >
            <svg
              class="w-5 h-5 flex-shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2.5"
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            {{ errorMsg }}
          </div>

          <!-- 提示说明 (果冻面板) -->
          <div
            v-if="phase === 'idle'"
            class="w-full max-w-sm bg-white/60 backdrop-blur-xl rounded-[28px] p-5 border-2 border-white shadow-[0_8px_30px_rgba(0,0,0,0.02)] flex flex-col gap-3"
          >
            <div
              v-for="tip in tips"
              :key="tip.text"
              class="flex items-center gap-3"
            >
              <div class="p-2 bg-white rounded-xl shadow-sm" :class="tip.color">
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
                    :d="tip.svg"
                  />
                </svg>
              </div>
              <span class="text-xs font-bold text-[#646464]">{{
                tip.text
              }}</span>
            </div>
          </div>
        </div>
      </transition>
    </div>

    <!-- 古琴区域（仅在录音中或录音完成后显示，加入滑动进场动画） -->
    <transition name="slide-up">
      <div v-show="phase !== 'idle'" class="flex-shrink-0 w-full relative z-30">
        <div
          class="absolute top-0 left-0 w-full h-8 bg-gradient-to-b from-transparent to-[#F5D79B]/20 pointer-events-none"
        ></div>
        <GuqinBoard board-height="180px" :show-labels="true" />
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
          <div
            class="absolute -top-10 -right-10 w-32 h-32 bg-indigo-300/20 rounded-full blur-2xl pointer-events-none"
          ></div>

          <div
            class="text-xl font-extrabold text-[#323232] text-center mb-2 relative z-10"
          >
            创作说明
          </div>

          <div
            v-for="tip in tips"
            :key="tip.text"
            class="flex items-center gap-3 relative z-10"
          >
            <div class="p-2 bg-white rounded-xl shadow-sm" :class="tip.color">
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
                  :d="tip.svg"
                />
              </svg>
            </div>
            <span class="text-sm font-bold text-[#646464]">{{ tip.text }}</span>
          </div>

          <button
            class="mt-4 w-full py-3 bg-gradient-to-r from-indigo-500 to-violet-500 text-white rounded-[16px] font-bold shadow-md active:scale-95 transition-transform relative z-10"
            @click="showInfoModal = false"
          >
            我知道了
          </button>
        </div>
      </div>
    </transition>

    <!-- 命名弹窗 -->
    <transition name="fade">
      <div
        v-if="showNamingModal"
        class="absolute inset-0 bg-[#323232]/40 flex items-center justify-center z-50 backdrop-blur-md"
        @click="cancelSave"
      >
        <div
          class="bg-white/90 backdrop-blur-xl border-4 border-white rounded-[32px] p-6 max-w-sm w-[90%] mx-auto shadow-[0_20px_50px_rgba(0,0,0,0.15)] flex flex-col gap-4 relative overflow-hidden"
          @click.stop
        >
          <!-- 装饰光晕 -->
          <div
            class="absolute -top-10 -right-10 w-32 h-32 bg-indigo-300/20 rounded-full blur-2xl pointer-events-none"
          ></div>

          <!-- 图标 -->
          <div
            class="w-14 h-14 rounded-[20px] bg-gradient-to-br from-indigo-100 to-violet-100 flex items-center justify-center mx-auto relative z-10"
          >
            <svg
              class="w-7 h-7 text-indigo-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2.5"
                d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"
              />
            </svg>
          </div>

          <div class="text-center relative z-10">
            <div class="text-xl font-extrabold text-[#323232] mb-1">
              给作品起个名字
            </div>
            <div class="text-xs font-bold text-[#646464]">
              保存后可在个人中心查看
            </div>
          </div>

          <!-- 输入框 -->
          <input
            v-model="workFileName"
            type="text"
            maxlength="20"
            placeholder="请输入作品名称"
            class="relative z-10 w-full px-4 py-3 rounded-2xl border-2 border-indigo-100 bg-white/80 text-sm font-bold text-[#323232] outline-none focus:border-indigo-400 transition-colors"
            @keydown.enter="confirmSave"
          />

          <!-- 字数提示 -->
          <div class="text-right text-xs text-gray-400 -mt-2 relative z-10">
            {{ workFileName.length }}/20
          </div>

          <!-- 按钮 -->
          <div class="flex gap-3 relative z-10">
            <button
              class="flex-1 py-3 rounded-[16px] bg-white border-2 border-indigo-100 text-indigo-500 font-bold text-sm hover:bg-indigo-50 transition-colors active:scale-95"
              @click="cancelSave"
            >
              取消
            </button>
            <button
              class="flex-1 py-3 rounded-[16px] bg-gradient-to-r from-indigo-500 to-violet-500 text-white font-bold text-sm shadow-md active:scale-95 transition-transform"
              @click="confirmSave"
            >
              确认保存
            </button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, onUnmounted } from "vue";
import GuqinBoard from "@/components/GuqinBoard.vue";
import { useRecorder } from "@/composables/useRecorder.js";
import { getRecordingStream } from "@/composables/useAudio.js";

const emit = defineEmits(["back", "complete"]);

// ── 录音 ──
const {
  isRecording,
  audioUrl,
  audioBlob,
  errorMsg,
  duration,
  isConverting,
  startRecording,
  stopRecording,
  resetRecording,
  formatDuration,
} = useRecorder();

// ── 常量 ──
const MAX_DURATION = 60; // 最长录音秒数

// ── 阶段：idle | recording | done ──
const phase = ref("idle");
const isSaved = ref(false);
const isSaving = ref(false);
const showInfoModal = ref(false); // 控制玩法说明弹窗

// ── 播放相关 ──
const audioRef = ref(null);
const isPlaying = ref(false);
const currentTime = ref(0);
const playProgress = ref(0);

// ── 命名弹窗 ──
const showNamingModal = ref(false);
const workFileName = ref("");

// ── 波形可视化（随机生成静态波形，录音中动态变化） ──
const waveHeights = ref(
  Array.from({ length: 40 }, () => 20 + Math.random() * 60),
);
let waveInterval = null;
let maxRecordTimer = null;

// ── 提示说明 (去 Emoji 版) ──
const tips = [
  {
    color: "text-amber-500",
    svg: "M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
    text: "弹奏下方古琴，录制你的小曲",
  },
  {
    color: "text-blue-500",
    svg: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z",
    text: `最长可录制 ${MAX_DURATION} 秒`,
  },
  {
    color: "text-purple-500",
    svg: "M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3",
    text: "录完后可试听，满意再保存",
  },
  {
    color: "text-emerald-500",
    svg: "M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4",
    text: "保存后作品将落款并上传",
  },
];

// ── 开始/停止录音 ──
const toggleRecording = async () => {
  if (phase.value === "idle") {
    // 获取 Web Audio 的输出流
    const audioStream = getRecordingStream();
    const ok = await startRecording(audioStream); // 传入 stream

    if (!ok) return;
    phase.value = "recording";

    // 波形动画
    waveInterval = setInterval(() => {
      waveHeights.value = Array.from(
        { length: 40 },
        () => 15 + Math.random() * 75,
      );
    }, 150);

    // 保存 timer 引用以便清理
    maxRecordTimer = setTimeout(() => {
      if (phase.value === "recording") toggleRecording();
    }, MAX_DURATION * 1000);
  } else if (phase.value === "recording") {
    // 停止录音
    clearInterval(waveInterval);
    clearTimeout(maxRecordTimer);

    await stopRecording();
    phase.value = "done";

    // 固定波形（录音结束后展示静态波形）
    waveHeights.value = Array.from(
      { length: 40 },
      () => 20 + Math.random() * 60,
    );
  }
};

// ── 播放控制 ──
const togglePlay = () => {
  if (!audioRef.value) return;
  if (isPlaying.value) {
    audioRef.value.pause();
    isPlaying.value = false;
  } else {
    audioRef.value.play();
    isPlaying.value = true;
  }
};

const onTimeUpdate = () => {
  if (!audioRef.value) return;
  currentTime.value = audioRef.value.currentTime;
  playProgress.value = audioRef.value.duration
    ? (audioRef.value.currentTime / audioRef.value.duration) * 100
    : 0;
};

const onAudioEnded = () => {
  isPlaying.value = false;
  currentTime.value = 0;
  playProgress.value = 0;
};

const seekAudio = (e) => {
  if (!audioRef.value?.duration) return;
  const rect = e.currentTarget.getBoundingClientRect();
  const ratio = (e.clientX - rect.left) / rect.width;
  audioRef.value.currentTime = ratio * audioRef.value.duration;
};

// ── 保存作品：点击后弹出命名框 ──
const saveWork = () => {
  if (isSaved.value || isSaving.value) return;
  workFileName.value = "我的古琴小曲"; // 默认名
  showNamingModal.value = true;
};

// ── 确认命名，真正执行 emit ──
const confirmSave = () => {
  if (!workFileName.value.trim()) {
    workFileName.value = "我的古琴小曲";
  }
  showNamingModal.value = false;
  isSaving.value = true;

  try {
    emit("complete", {
      passed: true,
      workFile: audioBlob.value ?? null,
      workFileType: audioBlob.value
        ? audioBlob.value.type || "audio/webm"
        : null,
      workFileName: workFileName.value.trim(),
    });
    isSaved.value = true;
  } catch (e) {
    console.error("保存失败", e);
  } finally {
    isSaving.value = false;
  }
};

// ── 取消命名 ──
const cancelSave = () => {
  showNamingModal.value = false;
  workFileName.value = "";
};

// ── 重新录制 ──
const reRecord = () => {
  if (isPlaying.value) {
    audioRef.value?.pause();
    isPlaying.value = false;
  }
  resetRecording();
  isSaved.value = false;
  currentTime.value = 0;
  playProgress.value = 0;
  phase.value = "idle";
};

// ── 返回 ──
const handleBack = async () => {
  if (phase.value === "recording") {
    await stopRecording();
  }
  clearInterval(waveInterval);
  emit("back");
};

onUnmounted(() => {
  clearInterval(waveInterval);
  if (audioRef.value) audioRef.value.pause();
});
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition:
    opacity 0.4s ease,
    transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.fade-enter-from {
  opacity: 0;
  transform: translateY(20px) scale(0.95);
}
.fade-leave-to {
  opacity: 0;
  transform: translateY(-20px) scale(1.05);
}

/* 🚀 新增：古琴底部的滑动进场动画 */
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
