<template>
  <div class="pdf-preview">
    <div v-if="loading" class="pdf-preview__state">
      <i class="el-icon-loading"></i>
      <span>PDF 加载中...</span>
    </div>

    <div v-else-if="errorText" class="pdf-preview__state pdf-preview__state--error">
      <i class="el-icon-warning-outline"></i>
      <span>{{ errorText }}</span>
    </div>

    <template v-else>
      <div class="pdf-preview__toolbar">
        <span>共 {{ pageCount }} 页</span>
        <div class="pdf-preview__actions">
          <el-button size="mini" :disabled="scale <= minScale" @click="changeScale(-0.2)">缩小</el-button>
          <span>{{ Math.round(scale * 100) }}%</span>
          <el-button size="mini" :disabled="scale >= maxScale" @click="changeScale(0.2)">放大</el-button>
        </div>
      </div>

      <div class="pdf-preview__pages">
        <div v-for="page in pages" :key="page" class="pdf-preview__page">
          <canvas :ref="`pageCanvas${page}`"></canvas>
        </div>
      </div>
    </template>
  </div>
</template>

<script>
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf'

const publicPath = process.env.BASE_URL || '/'
const pdfAssetBase = publicPath.endsWith('/') ? publicPath : `${publicPath}/`
pdfjsLib.GlobalWorkerOptions.workerSrc = `${pdfAssetBase}pdf.worker.min.js`

export default {
  name: 'PdfPreview',
  props: {
    url: {
      type: String,
      required: true
    }
  },
  data() {
    return {
      loading: false,
      errorText: '',
      pdfDocument: null,
      pages: [],
      pageCount: 0,
      scale: 1.2,
      minScale: 0.8,
      maxScale: 2,
      renderToken: 0
    }
  },
  watch: {
    url: {
      immediate: true,
      handler() {
        this.loadPdf()
      }
    }
  },
  beforeDestroy() {
    this.renderToken += 1
    if (this.pdfDocument) {
      this.pdfDocument.destroy()
    }
  },
  methods: {
    async loadPdf() {
      if (!this.url) return

      const token = ++this.renderToken
      this.loading = true
      this.errorText = ''
      this.pages = []
      this.pageCount = 0

      if (this.pdfDocument) {
        await this.pdfDocument.destroy()
        this.pdfDocument = null
      }

      try {
        const response = await fetch(this.url)
        if (!response.ok) {
          throw new Error(`PDF 请求失败：${response.status}`)
        }

        const buffer = await response.arrayBuffer()
        if (token !== this.renderToken) return

        const loadingTask = pdfjsLib.getDocument({
          data: new Uint8Array(buffer),
          cMapUrl: `${pdfAssetBase}pdf-cmaps/`,
          cMapPacked: true,
          standardFontDataUrl: `${pdfAssetBase}pdf-standard-fonts/`
        })
        this.pdfDocument = await loadingTask.promise
        if (token !== this.renderToken) return

        this.pageCount = this.pdfDocument.numPages
        this.pages = Array.from({ length: this.pageCount }, (_, index) => index + 1)
        this.loading = false

        await this.$nextTick()
        await this.renderPages(token)
      } catch (error) {
        if (token === this.renderToken) {
          console.error('[PdfPreview] PDF render failed:', error)
          this.errorText = `PDF 预览失败：${error && error.message ? error.message : '请确认文件可访问'}`
        }
      } finally {
        if (token === this.renderToken) {
          this.loading = false
        }
      }
    },
    async renderPages(token = this.renderToken) {
      if (!this.pdfDocument) return

      for (const pageNumber of this.pages) {
        if (token !== this.renderToken) return

        const page = await this.pdfDocument.getPage(pageNumber)
        const viewport = page.getViewport({ scale: this.scale })
        const canvasRef = this.$refs[`pageCanvas${pageNumber}`]
        const canvas = Array.isArray(canvasRef) ? canvasRef[0] : canvasRef

        if (!canvas) continue

        const context = canvas.getContext('2d')
        canvas.width = viewport.width
        canvas.height = viewport.height

        await page.render({
          canvasContext: context,
          viewport
        }).promise
      }
    },
    async changeScale(step) {
      const nextScale = Number((this.scale + step).toFixed(1))
      this.scale = Math.min(this.maxScale, Math.max(this.minScale, nextScale))
      const token = ++this.renderToken
      await this.$nextTick()
      this.renderPages(token)
    }
  }
}
</script>

<style scoped lang="scss">
.pdf-preview {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  min-height: 0;
  background: rgba(243, 247, 252, 0.9);
}

.pdf-preview__state {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: var(--crt-text-2);
  font-size: 14px;
}

.pdf-preview__state--error {
  color: #ed5565;
}

.pdf-preview__toolbar {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  color: var(--crt-text-2);
  background: rgba(255, 255, 255, 0.92);
  border-bottom: 1px solid rgba(215, 225, 236, 0.8);
}

.pdf-preview__actions {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.pdf-preview__pages {
  flex: 1;
  min-height: 0;
  padding: 18px;
  overflow: auto;
}

.pdf-preview__page {
  display: flex;
  justify-content: center;
  margin-bottom: 18px;
}

.pdf-preview__page canvas {
  max-width: 100%;
  height: auto;
  background: #fff;
  box-shadow: 0 12px 32px rgba(15, 35, 62, 0.16);
}
</style>
