/**
 * useRecorder.js
 * 基于 MediaRecorder API 的录音封装
 *
 * 使用方式：
 *   const { startRecording, stopRecording, isRecording, audioUrl, audioBlob } = useRecorder()
 *   await startRecording()   // 开始录音
 *   await stopRecording()    // 停止，audioUrl / audioBlob 自动更新
 */

import { ref } from "vue";

export const useRecorder = () => {
  const isRecording = ref(false);
  const audioUrl = ref(null); // 可直接用于 <audio :src="audioUrl">
  const audioBlob = ref(null); // 原始 Blob，用于上传或转 base64
  const errorMsg = ref(null);
  const duration = ref(0); // 已录制秒数

  let mediaRecorder = null;
  let stream = null;
  let chunks = [];
  let timerInterval = null;

  // ── 开始录音 ──
  const startRecording = async (externalStream = null) => {
    errorMsg.value = null;
    audioUrl.value = null;
    audioBlob.value = null;
    duration.value = 0;
    chunks = [];

    if (externalStream) {
      // 直接使用 Web Audio 输出流，不申请麦克风
      stream = externalStream;
    } else {
      // 回退：申请麦克风
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (e) {
        errorMsg.value = "无法获取麦克风权限";
        return false;
      }
    }

    // 优先使用 webm，Safari 用 mp4
    const mimeType = MediaRecorder.isTypeSupported("audio/webm")
      ? "audio/webm"
      : MediaRecorder.isTypeSupported("audio/mp4")
        ? "audio/mp4"
        : "";

    mediaRecorder = new MediaRecorder(stream, mimeType ? { mimeType } : {});

    mediaRecorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    mediaRecorder.onstop = () => {
      const blob = new Blob(chunks, { type: mimeType || "audio/webm" });
      audioBlob.value = blob;
      audioUrl.value = URL.createObjectURL(blob);
      // 释放麦克风
      stream?.getTracks().forEach((t) => t.stop());
      stream = null;
    };

    mediaRecorder.start(100); // 每 100ms 收集一次数据
    isRecording.value = true;

    // 计时器
    timerInterval = setInterval(() => {
      duration.value++;
    }, 1000);

    return true;
  };

  // ── 停止录音 ──
  const stopRecording = () => {
    return new Promise((resolve) => {
      if (!mediaRecorder || mediaRecorder.state === "inactive") {
        resolve(null);
        return;
      }

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, {
          type: mediaRecorder.mimeType || "audio/webm",
        });
        audioBlob.value = blob;
        audioUrl.value = URL.createObjectURL(blob);
        stream?.getTracks().forEach((t) => t.stop());
        stream = null;
        isRecording.value = false;
        clearInterval(timerInterval);
        resolve(blob);
      };

      mediaRecorder.stop();
    });
  };

  // ── 重置 ──
  const resetRecording = () => {
    if (audioUrl.value) URL.revokeObjectURL(audioUrl.value);
    audioUrl.value = null;
    audioBlob.value = null;
    duration.value = 0;
    errorMsg.value = null;
    chunks = [];
  };

  // ── Blob 转 base64 ──
  const blobToBase64 = (blob) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  // ── 格式化时间 mm:ss ──
  const formatDuration = (secs) => {
    const m = Math.floor(secs / 60)
      .toString()
      .padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  return {
    isRecording,
    audioUrl,
    audioBlob,
    errorMsg,
    duration,
    startRecording,
    stopRecording,
    resetRecording,
    blobToBase64,
    formatDuration,
  };
};
