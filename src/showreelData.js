const BASE = import.meta.env.BASE_URL

export const showreelVideos = [
  {
    id: 'cinematic',
    index: '01',
    tab: '场景运镜',
    duration: '0:35',
    title: '实机场景运镜串剪',
    specs: '720p · 30fps · 实机录屏 · 含音频',
    summary:
      '涵盖林场穿梢、暮色入园、贴水穿桥、重檐主殿、皮影戏楼、长街入夜与天灯宝塔 10 段实机运镜，展现昼夜光影与风格化着色效果。',
    src: BASE + 'video/youyuan-cinematic.mp4',
    poster: BASE + 'video/poster-cinematic.webp',
  },
  {
    id: 'battle',
    index: '02',
    tab: '战斗快剪',
    duration: '0:15',
    title: '夜间战斗与体素特效快剪',
    specs: '720p · 60fps · 实机录屏 · 含音频',
    summary:
      '天灯陨火、金殿三连斩、裂隙坍缩、花火破阵、踏地惊潮与弹弓追星 6 段夜间实机战斗与法术特效快剪。',
    src: BASE + 'video/youyuan-battle.mp4',
    poster: BASE + 'video/poster-battle.webp',
  },
  {
    id: 'opening',
    index: '03',
    tab: '开场动画',
    duration: '0:56',
    title: '游戏开场剧情动画',
    specs: '720p · 30fps · 过场动画 · 含音频',
    summary:
      '2D 手绘皮影启幕过渡至 3D 实机场景，结尾随主角背影踏过云雾石桥、正对园区大门步入游园。',
    src: BASE + 'video/youyuan-opening.mp4',
    poster: BASE + 'video/poster-opening.webp',
  },
]
