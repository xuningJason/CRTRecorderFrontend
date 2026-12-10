export function getPreviewFileType(key = '', url = '') {
  const sources = [key, url].map(source => {
    const value = String(source || '').split('?')[0].toLowerCase()
    try {
      return decodeURIComponent(value)
    } catch {
      return value
    }
  })

  if (sources.some(source => source.endsWith('.pdf'))) {
    return 'PDF'
  }

  if (sources.some(source => /\.(png|jpe?g|gif|webp|bmp|svg)$/.test(source))) {
    return 'IMAGE'
  }

  return 'OTHER'
}

export function downloadFile(url, fileName = '文件') {
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  a.style.display = 'none'
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}
