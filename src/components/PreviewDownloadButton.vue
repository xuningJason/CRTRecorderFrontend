<template>
  <el-button type="primary" size="mini" icon="el-icon-download" :loading="downloading" :disabled="disabled || !url" style="margin-left: 16px" @click="download">
    下载附件
  </el-button>
</template>

<script>
import { saveAs } from 'file-saver'

export default {
  name: 'PreviewDownloadButton',
  props: {
    url: { type: String, default: '' },
    fileKey: { type: String, default: '' },
    disabled: { type: Boolean, default: false }
  },
  data() {
    return { downloading: false }
  },
  methods: {
    async download() {
      if (this.downloading || this.disabled || !this.url) return
      const url = this.url
      let name = (this.fileKey || url.split('?')[0]).split('/').pop() || '附件'
      try { name = decodeURIComponent(name) } catch (error) { /* 保留原文件名 */ }
      this.downloading = true
      try {
        const response = await fetch(url)
        if (!response.ok) throw new Error('下载失败')
        const blob = await response.blob()
        saveAs(blob, name)
      } catch (error) {
        this.$message.error('附件下载失败，请稍后重试')
      } finally {
        this.downloading = false
      }
    }
  }
}
</script>
