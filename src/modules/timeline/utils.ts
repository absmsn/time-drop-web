export const getTypeLabel = (type: string) => {
  const map: Record<string, string> = {
    video: '视频',
    audio: '音频',
    photo: '照片',
    git: 'Git',
    chat: '聊天',
    location: '地理',
    browser: '浏览',
    document: '文档',
    unknown: '未知'
  }
  return map[type] || '未知'
}
