/**
 * useRecorder.js
 * 基于 MediaRecorder API 的录音封装
 * 录音完成后自动将 webm/mp4 转码为 WAV 格式
 */

import { ref } from "vue";

// ── WAV 编码器 ──
// 将 AudioBuffer 编码为 WAV 格式的 ArrayBuffer
const encodeWav = (audioBuffer) => {
  const numChannels = audioBuffer.numberOfChannels;
  const sampleRate = audioBuffer.sampleRate;
  const format = 1; // PCM
  const bitDepth = 16;

  // 把所有声道数据交错合并
  const channelData = [];
  for (let i = 0; i < numChannels; i++) {
    channelData.push(audioBuffer.getChannelData(i));
  }
  const numSamples = channelData[0].length;
  const blockAlign = (numChannels * bitDepth) / 8;
  const byteRate = sampleRate * blockAlign;
  const dataSize = numSamples * blockAlign;
  const bufferSize = 44 + dataSize;

  const buffer = new ArrayBuffer(bufferSize);
  const view = new DataView(buffer);

  // 写入字符串辅助函数
  const writeString = (offset, str) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  // WAV 文件头（44字节）
  writeString(0, "RIFF");
  view.setUint32(4, bufferSize - 8, true); // 文件总大小 - 8
  writeString(8, "WAVE");
  writeString(12, "fmt ");
  view.setUint32(16, 16, true); // fmt chunk 大小
  view.setUint16(20, format, true); // PCM = 1
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitDepth, true);
  writeString(36, "data");
  view.setUint32(40, dataSize, true);

  // PCM 音频数据（float32 → int16）
  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      // 限幅到 [-1, 1]，转为 16bit 整数
      const sample = Math.max(-1, Math.min(1, channelData[ch][i]));
      view.setInt16(
        offset,
        sample < 0 ? sample * 0x8000 : sample * 0x7fff,
        true,
      );
      offset += 2;
    }
  }

  return buffer;
};

// ── webm/mp4 Blob 转 WAV Blob ──
const convertToWav = async (blob) => {
  const arrayBuffer = await blob.arrayBuffer();
  const audioContext = new AudioContext();
  const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
  await audioContext.close();
  const wavBuffer = encodeWav(audioBuffer);
  return new Blob([wavBuffer], { type: "audio/wav" });
};

export const useRecorder = () => {
  const isRecording = ref(false);
  const audioUrl = ref(null);
  const audioBlob = ref(null);
  const errorMsg = ref(null);
  const duration = ref(0);
  const isConverting = ref(false); // 转码进行中

  let mediaRecorder = null;
  let stream = null;
  let chunks = [];
  let timerInterval = null;
  let isExternalStream = false;

  // ── 开始录音 ──
  const startRecording = async (externalStream = null) => {
    errorMsg.value = null;
    audioUrl.value = null;
    audioBlob.value = null;
    duration.value = 0;
    chunks = [];

    if (externalStream) {
      stream = externalStream;
      isExternalStream = true;
    } else {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        isExternalStream = false;
      } catch (e) {
        errorMsg.value = "无法获取麦克风权限";
        return false;
      }
    }

    // 优先 webm，Safari 用 mp4
    const mimeType = MediaRecorder.isTypeSupported("audio/webm")
      ? "audio/webm"
      : MediaRecorder.isTypeSupported("audio/mp4")
        ? "audio/mp4"
        : "";

    mediaRecorder = new MediaRecorder(stream, mimeType ? { mimeType } : {});

    mediaRecorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    mediaRecorder.start(100);
    isRecording.value = true;

    timerInterval = setInterval(() => {
      duration.value++;
    }, 1000);

    return true;
  };

  // 释放 stream 的统一方法
  const releaseStream = () => {
    // 外部 stream（Web Audio 输出）不能 stop，只解除引用
    if (!isExternalStream && stream) {
      stream.getTracks().forEach((t) => t.stop());
    }
    stream = null;
  };

  // ── 停止录音 ──
  const stopRecording = () => {
    return new Promise((resolve) => {
      if (!mediaRecorder || mediaRecorder.state === "inactive") {
        resolve(null);
        return;
      }

      mediaRecorder.onstop = async () => {
        clearInterval(timerInterval);
        isRecording.value = false;
        releaseStream(); // 用统一方法替换原来的 stream.getTracks()...

        const rawBlob = new Blob(chunks, {
          type: mediaRecorder.mimeType || "audio/webm",
        });

        isConverting.value = true;
        try {
          const wavBlob = await convertToWav(rawBlob);
          audioBlob.value = wavBlob;
          if (audioUrl.value) URL.revokeObjectURL(audioUrl.value);
          audioUrl.value = URL.createObjectURL(wavBlob);
          resolve(wavBlob);
        } catch (err) {
          console.error("[useRecorder] WAV 转码失败，降级使用原始格式:", err);
          audioBlob.value = rawBlob;
          audioUrl.value = URL.createObjectURL(rawBlob);
          resolve(rawBlob);
        } finally {
          isConverting.value = false;
        }
      };

      mediaRecorder.stop();
    });
  };

  // ── 重置 ──
  const resetRecording = () => {
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
      mediaRecorder.stop();
    }
    releaseStream(); // 用统一方法替换
    mediaRecorder = null;
    clearInterval(timerInterval);
    timerInterval = null;

    if (audioUrl.value) URL.revokeObjectURL(audioUrl.value);
    audioUrl.value = null;
    audioBlob.value = null;
    duration.value = 0;
    errorMsg.value = null;
    isConverting.value = false;
    chunks = [];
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
    isConverting, // 新增：转码进行中标志
    startRecording,
    stopRecording,
    resetRecording,
    formatDuration,
  };
};
