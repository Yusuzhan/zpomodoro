// ============================================
// 歌曲静态注册表（Static Song Registry）
// ============================================
//
// 为什么需要这个文件？
// -----------------
// 这是一个纯前端 SPA（Single Page Application），运行在浏览器中，
// 没有后端服务器，因此无法像 Node.js 或 Python 那样动态扫描
// public/music/ 目录下的文件。我们只能维护一个硬编码的歌曲列表。
//
// Android / Flutter 类比：
// - Android：类似于 res/raw/ 目录下的资源清单，你需要在代码中
//   通过 R.raw.xxx 来引用每个音频文件，系统不会自动帮你枚举。
// - Flutter：类似于 pubspec.yaml 中的 assets 清单，你必须显式
//   列出每个音频文件路径，Flutter 打包时才会把它们包含进去。
//
// 如何添加一首新歌？
// -----------------
// 1. 将 mp3 文件放入 public/music/ 目录下
//    （public/ 是 Vite 的静态资源目录，编译后会原样复制到 dist/）
// 2. 在这个文件中的 songs 数组里新增一个 Song 对象：
//    {
//      id: 'unique-id',      // 唯一标识符，建议用英文无空格
//      title: '歌曲标题',     // 显示给用户看的标题
//      artist: '艺术家名',    // 艺术家或乐队名
//      filename: 'xxx.mp3',  // public/music/ 下的实际文件名
//    }
// 3. 保存文件，刷新页面即可在 SongLibrary 抽屉中看到新歌
//
// 注意：
// - filename 必须与 public/music/ 目录中的真实文件名完全一致
// - 浏览器播放 mp3 的兼容性最好，建议优先使用 mp3 格式
// ============================================

/**
 * 单首歌曲的数据结构
 * 类似于 Android 的 data class 或 Flutter 的 @freezed 模型类
 */
export interface Song {
  /** 歌曲唯一标识符 — 类似于 Android 中 RecyclerView adapter 的 itemId */
  id: string;
  /** 歌曲标题 — 显示在 UI 上的主文本 */
  title: string;
  /** 艺术家/歌手 — 显示在标题下方的次要文本 */
  artist: string;
  /** 实际音频文件名，对应 public/music/ 目录下的文件
   *  类似于 Android 的 R.raw.filename 或 Flutter 的 AssetImage 路径
   */
  filename: string;
}

/**
 * 歌曲列表 — 静态硬编码的注册表
 * 类似于 Android 中硬编码的 ArrayList<MediaItem> 或 Flutter 中的 const [].
 * 由于前端无法扫描文件系统，必须手动维护此列表。
 */
export const songs: Song[] = [
  {
    id: 'demo-1',
    title: '示例歌曲 1',
    artist: '未知艺术家',
    filename: 'demo1.mp3',
  },
  {
    id: 'demo-2',
    title: '示例歌曲 2',
    artist: '未知艺术家',
    filename: 'demo2.mp3',
  },
  {
    id: 'demo-3',
    title: '示例歌曲 3',
    artist: '未知艺术家',
    filename: 'demo3.mp3',
  },
];
