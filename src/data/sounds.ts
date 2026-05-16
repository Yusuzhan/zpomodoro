import { nature } from './sounds/nature';
import { rain } from './sounds/rain';
import { animals } from './sounds/animals';
import { urban } from './sounds/urban';
import { places } from './sounds/places';
import { transport } from './sounds/transport';
import { things } from './sounds/things';
import { noise } from './sounds/noise';

import type { Categories } from '@/types';

export const sounds: {
  categories: Categories;
} = {
  categories: [nature, rain, animals, urban, places, transport, things, noise],
};

// 构建音效 ID -> 音频文件路径的查找表
// 类似于 Android 中的 SparseArray 或 Flutter 中的 Map.fromIterable
// AudioBar 播放时通过 id 查找真实路径，而不是硬编码
const allSounds = sounds.categories.flatMap((category) => category.sounds);
const soundSrcMap = new Map(allSounds.map((sound) => [sound.id, sound.src]));

/**
 * 根据音效 ID 获取音频文件的真实路径
 * @param id 音效唯一标识符
 * @returns 音频文件路径（如 /sounds/nature/river.mp3），找不到返回 undefined
 *
 * 为什么需要这个函数？
 * moodist 的音效文件分布在 public/sounds/ 的多个子目录中（nature/、rain/、animals/ 等），
 * 且部分文件是 .wav 格式。AudioBar 不能直接硬编码 /sounds/${id}.mp3，
 * 必须通过注册表查找真实的相对路径。
 *
 * Android / Flutter 类比：
 * - Android：类似于根据资源名查找 R.raw.xxx 的真实路径
 * - Flutter：类似于通过 AssetManifest 查找 assets 的真实路径
 */
export function getSoundSrc(id: string): string | undefined {
  return soundSrcMap.get(id);
}
