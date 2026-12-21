import request from '@/utils/request'

/**
 * 上传计划封面/内容图片
 * 返回 { url } ，可直接用于 <img :src="resolveAsset(url)">
 */
export function uploadImage(file) {
  const form = new FormData()
  form.append('file', file)
  return request.post('/upload/image', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

// 后端返回的是 /uploads/xxx 相对地址，开发环境由 vite 代理转发到后端
export function resolveAsset(url) {
  if (!url) return ''
  return url.startsWith('http') ? url : url
}
