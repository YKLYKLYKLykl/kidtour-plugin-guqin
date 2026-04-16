<!-- src/components/ModeSelector.vue -->
<template>
  <div
    class="min-h-screen flex flex-col items-center justify-center px-6 relative"
  >
    <!-- 标题区 -->
    <div class="text-center mb-12 relative z-10">
      <!-- 极简古琴/音符徽标 -->
      <div
        class="mx-auto w-16 h-16 bg-white rounded-3xl shadow-[0_8px_20px_rgba(200,136,58,0.15)] flex items-center justify-center mb-5 text-[#C8883A] transform rotate-3"
      >
        <svg
          class="w-8 h-8"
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
      <h1 class="text-4xl font-extrabold text-[#4A3B2C] tracking-widest mb-3">
        古琴雅集
      </h1>
      <p
        class="text-[#8A7661] text-base font-medium tracking-wide bg-white/60 backdrop-blur-sm inline-block px-5 py-1.5 rounded-full border border-white"
      >
        指尖传承，妙趣横生
      </p>
    </div>

    <!-- 模式卡片组 -->
    <div class="flex flex-col gap-5 w-full max-w-[22rem] z-10">
      <!-- 1. 练习模式 (青绿色主题) -->
      <button
        class="group relative w-full bg-white/60 backdrop-blur-xl border-4 border-white/80 rounded-[32px] p-5 flex items-center gap-5 shadow-[0_8px_24px_rgba(0,0,0,0.02)] hover:-translate-y-1 hover:shadow-[0_16px_32px_rgba(16,185,129,0.12)] transition-all duration-300 active:scale-95"
        @click="emit('select', 'practice')"
      >
        <div
          class="w-14 h-14 rounded-[20px] bg-gradient-to-br from-emerald-100 to-teal-100 text-teal-600 flex items-center justify-center flex-shrink-0 group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 shadow-sm"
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
              d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <div class="text-left flex-1">
          <div class="text-lg font-bold text-[#323232] mb-0.5">练习模式</div>
          <div class="text-[13px] text-[#646464] font-medium leading-snug">
            认识七根弦，自由弹奏
          </div>
        </div>
        <div
          class="text-teal-400 opacity-0 transform -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300"
        >
          <svg
            class="w-6 h-6"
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
        </div>
      </button>

      <!-- 2. 挑战模式 (暖橙色主题) -->
      <button
        class="group relative w-full bg-white/60 backdrop-blur-xl border-4 border-white/80 rounded-[32px] p-5 flex items-center gap-5 shadow-[0_8px_24px_rgba(0,0,0,0.02)] hover:-translate-y-1 hover:shadow-[0_16px_32px_rgba(255,192,58,0.15)] transition-all duration-300 active:scale-95"
        @click="emit('select', 'challenge')"
      >
        <div
          class="absolute -top-3 -right-2 bg-gradient-to-r from-[#FF9A9E] to-[#FECFEF] text-[#B92B27] text-[11px] font-extrabold px-3 py-1 rounded-full shadow-md transform rotate-6 border-2 border-white"
        >
          闯关推荐
        </div>

        <div
          class="w-14 h-14 rounded-[20px] bg-gradient-to-br from-[#FFF3D0] to-[#FFD98A] text-[#C8883A] flex items-center justify-center flex-shrink-0 group-hover:scale-110 group-hover:-rotate-6 transition-all duration-300 shadow-sm"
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
              d="M13 10V3L4 14h7v7l9-11h-7z"
            />
          </svg>
        </div>
        <div class="text-left flex-1">
          <div class="text-lg font-bold text-[#323232] mb-0.5">挑战模式</div>
          <div class="text-[13px] text-[#646464] font-medium leading-snug">
            听音辨弦，考验你的耳朵
          </div>
        </div>
        <div
          class="text-[#FFC03A] opacity-0 transform -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300"
        >
          <svg
            class="w-6 h-6"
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
        </div>
      </button>

      <!-- 3. 创作模式 (蓝紫色主题) -->
      <button
        class="group relative w-full bg-white/60 backdrop-blur-xl border-4 border-white/80 rounded-[32px] p-5 flex items-center gap-5 shadow-[0_8px_24px_rgba(0,0,0,0.02)] hover:-translate-y-1 hover:shadow-[0_16px_32px_rgba(99,102,241,0.12)] transition-all duration-300 active:scale-95"
        @click="emit('select', 'create')"
      >
        <div
          class="w-14 h-14 rounded-[20px] bg-gradient-to-br from-indigo-50 to-blue-100 text-indigo-500 flex items-center justify-center flex-shrink-0 group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 shadow-sm"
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
              d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"
            />
          </svg>
        </div>
        <div class="text-left flex-1">
          <div class="text-lg font-bold text-[#323232] mb-0.5">创作模式</div>
          <div class="text-[13px] text-[#646464] font-medium leading-snug">
            录制专属小曲，保存作品
          </div>
        </div>
        <div
          class="text-indigo-400 opacity-0 transform -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300"
        >
          <svg
            class="w-6 h-6"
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
        </div>
      </button>
    </div>

    <!-- 底部装饰标语 -->
    <div
      class="mt-12 text-xs font-bold text-[#C8B090]/50 tracking-widest uppercase relative z-10"
    >
      KidTour · Interactive
    </div>
  </div>
</template>

<script setup>
const emit = defineEmits(["select"]);
</script>
