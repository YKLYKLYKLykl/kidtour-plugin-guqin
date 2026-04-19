// src\composables\useAudio.js
/**
 * useAudio.js
 * 基于 Web Audio API 的古琴音效合成
 * 使用方式：
 *   const { playString } = useAudio()
 *   playString(1)  // 播放第1弦
 */

// 七根弦的频率配置
const STRING_CONFIG = {
  1: { freq: 130.8, name: "宫", note: "C3" },
  2: { freq: 146.8, name: "商", note: "D3" },
  3: { freq: 164.8, name: "角", note: "E3" },
  4: { freq: 196.0, name: "徵", note: "G3" },
  5: { freq: 220.0, name: "羽", note: "A3" },
  6: { freq: 261.6, name: "宫", note: "C4" },
  7: { freq: 293.7, name: "商", note: "D4" },
};

// 单例 AudioContext，避免重复创建
let audioCtx = null;
let recordingDestination = null; // 新增：专门用于录音的节点

const getAudioContext = () => {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    // 创建录音目标节点
    recordingDestination = audioCtx.createMediaStreamDestination();
  }
  // 某些浏览器需要用户交互后才能启动
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
};

/**
 * 合成古琴拨弦音色
 * 思路：基频 + 泛音叠加 + 快速衰减（模拟拨弦的包络）
 */
const synthesizeGuqin = (ctx, frequency, duration = 2.5) => {
  const now = ctx.currentTime;

  // 主振荡器（基频）
  const osc1 = ctx.createOscillator();
  osc1.type = "triangle"; // triangle 比 sine 更有弦乐质感
  osc1.frequency.setValueAtTime(frequency, now);

  // 二次谐波（丰富音色）
  const osc2 = ctx.createOscillator();
  osc2.type = "sine";
  osc2.frequency.setValueAtTime(frequency * 2, now);

  // 三次谐波（更饱满）
  const osc3 = ctx.createOscillator();
  osc3.type = "sine";
  osc3.frequency.setValueAtTime(frequency * 3, now);

  // 增益节点（控制每个谐波的音量）
  const gain1 = ctx.createGain();
  const gain2 = ctx.createGain();
  const gain3 = ctx.createGain();

  // 主振荡器增益包络：快速攻击，缓慢衰减（拨弦特征）
  gain1.gain.setValueAtTime(0, now);
  gain1.gain.linearRampToValueAtTime(0.6, now + 0.01); // 10ms 攻击
  gain1.gain.exponentialRampToValueAtTime(0.001, now + duration); // 衰减

  // 泛音增益（音量较小）
  gain2.gain.setValueAtTime(0, now);
  gain2.gain.linearRampToValueAtTime(0.15, now + 0.01);
  gain2.gain.exponentialRampToValueAtTime(0.001, now + duration * 0.6);

  gain3.gain.setValueAtTime(0, now);
  gain3.gain.linearRampToValueAtTime(0.08, now + 0.01);
  gain3.gain.exponentialRampToValueAtTime(0.001, now + duration * 0.4);

  // 总输出增益（控制整体音量）
  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.7, now);

  // 连接节点：振荡器 → 各自增益 → 总增益 → 输出
  osc1.connect(gain1);
  osc2.connect(gain2);
  osc3.connect(gain3);
  gain1.connect(masterGain);
  gain2.connect(masterGain);
  gain3.connect(masterGain);
  masterGain.connect(ctx.destination); // 连接到扬声器输出
  masterGain.connect(recordingDestination); //连接到录音节点

  // 启动和停止
  osc1.start(now);
  osc2.start(now);
  osc3.start(now);
  osc1.stop(now + duration);
  osc2.stop(now + duration);
  osc3.stop(now + duration);
};

// 新增导出：获取录音用的 MediaStream
export const getRecordingStream = () => {
  getAudioContext(); // 确保已初始化
  return recordingDestination?.stream ?? null;
};

export const useAudio = () => {
  /**
   * 播放指定弦的音效
   * @param {number} stringIndex  弦号 1~7
   * @param {number} duration     持续时间（秒），默认 2.5s
   */
  const playString = (stringIndex, duration = 2.5) => {
    const config = STRING_CONFIG[stringIndex];
    if (!config) {
      console.warn(`[useAudio] 无效的弦号：${stringIndex}`);
      return;
    }
    const ctx = getAudioContext();
    synthesizeGuqin(ctx, config.freq, duration);
  };

  /**
   * 获取弦的信息
   * @param {number} stringIndex  弦号 1~7
   */
  const getStringInfo = (stringIndex) => {
    return STRING_CONFIG[stringIndex] || null;
  };

  /**
   * 获取所有弦的配置（供其他组件使用）
   */
  const getAllStrings = () => STRING_CONFIG;

  return {
    playString,
    getStringInfo,
    getAllStrings,
  };
};
