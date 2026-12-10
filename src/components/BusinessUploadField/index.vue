<template>
  <div class="business-upload-field">
    <el-upload
      action="#"
      drag
      :accept="accept"
      :before-upload="handleBeforeUpload"
      :disabled="disabled || uploading"
      :http-request="handleCustomUpload"
      :limit="uploadLimit"
      :multiple="multiple"
      :on-exceed="handleExceed"
      :show-file-list="false"
      ref="upload"
    >
      <div class="business-upload-field__inner">
        <i class="el-icon-upload2 business-upload-field__icon"></i>
        <div class="business-upload-field__title">
          {{ uploading ? '正在上传，请稍候' : dragText }}
        </div>
        <div class="business-upload-field__subtitle">或点击下方按钮选择文件</div>
        <el-button size="mini" type="primary" :loading="uploading">
          {{ buttonText }}
        </el-button>
        <div v-if="tipText" class="business-upload-field__tip">
          {{ tipText }}
        </div>
      </div>
    </el-upload>

    <div
      v-for="(name, index) in displayFileNames"
      :key="`${name}-${index}`"
      class="business-upload-field__file"
    >
      <span class="business-upload-field__file-name">{{ name }}</span>
      <el-button
        v-if="!disabled"
        type="text"
        class="business-upload-field__clear"
        @click.stop="handleClear(index)"
      >
        移除
      </el-button>
    </div>
  </div>
</template>

<script>
import { uploadFile } from '@/api/project'

export default {
  name: 'BusinessUploadField',
  props: {
    accept: {
      type: String,
      default: ''
    },
    buttonText: {
      type: String,
      default: '选择文件'
    },
    disabled: {
      type: Boolean,
      default: false
    },
    dragText: {
      type: String,
      default: '拖拽文件到此处上传'
    },
    fileName: {
      type: String,
      default: ''
    },
    fileNames: {
      type: Array,
      default: () => []
    },
    fileSize: {
      type: Number,
      default: 20
    },
    fileTypes: {
      type: Array,
      default: () => []
    },
    maxFiles: {
      type: Number,
      default: 20
    },
    multiple: {
      type: Boolean,
      default: false
    },
    tipText: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      uploadingCount: 0
    }
  },
  computed: {
    displayFileNames() {
      if (this.multiple) {
        return this.fileNames
      }
      return this.fileName ? [this.fileName] : []
    },
    uploadLimit() {
      return this.multiple ? this.maxFiles : 1
    },
    uploading() {
      return this.uploadingCount > 0
    }
  },
  methods: {
    matchesType(file, rule) {
      const fileType = (file.type || '').toLowerCase()
      const fileName = (file.name || '').toLowerCase()
      const extension = fileName.includes('.') ? fileName.slice(fileName.lastIndexOf('.') + 1) : ''
      const normalizedRule = String(rule || '').toLowerCase()

      if (!normalizedRule) return true
      if (normalizedRule.startsWith('.')) {
        return fileName.endsWith(normalizedRule)
      }
      if (normalizedRule.endsWith('/*')) {
        return fileType.startsWith(normalizedRule.replace('/*', '/'))
      }
      if (normalizedRule.includes('/')) {
        return fileType === normalizedRule
      }
      return extension === normalizedRule.replace(/^\./, '')
    },
    handleBeforeUpload(file) {
      if (file.name.includes(',')) {
        this.$message.error('文件名不能包含英文逗号')
        return false
      }

      if (this.fileTypes.length) {
        const isAllowed = this.fileTypes.some(rule => this.matchesType(file, rule))
        if (!isAllowed) {
          this.$message.error('文件格式不符合要求')
          return false
        }
      }

      if (this.fileSize) {
        const isLt = file.size / 1024 / 1024 < this.fileSize
        if (!isLt) {
          this.$message.error('上传文件大小不能超过 ' + this.fileSize + ' MB')
          return false
        }
      }

      return true
    },
    handleExceed() {
      this.$message.error(this.multiple ? `最多上传 ${this.maxFiles} 个文件` : '一次只能上传一个文件')
    },
    handleClear(index) {
      if (!this.multiple && this.$refs.upload) {
        this.$refs.upload.clearFiles()
      }
      if (this.multiple) {
        this.$emit('remove', index)
      } else {
        this.$emit('clear')
      }
    },
    async handleCustomUpload(options) {
      this.uploadingCount += 1
      try {
        const formData = new FormData()
        formData.append('file', options.file)
        const { data } = await uploadFile(formData)
        options.onSuccess(data)
        this.$emit('success', data)
        this.$message.success('上传成功')
      } catch (error) {
        options.onError(error)
        this.$message.error('上传失败')
      } finally {
        this.uploadingCount = Math.max(0, this.uploadingCount - 1)
      }
    }
  }
}
</script>

<style scoped lang="scss">
.business-upload-field {
  width: 100%;
}

.business-upload-field ::v-deep .el-upload,
.business-upload-field ::v-deep .el-upload-dragger {
  width: 100%;
}

.business-upload-field ::v-deep .el-upload-dragger {
  height: auto;
  padding: 18px 16px;
  border: 1px dashed rgba(47, 111, 237, 0.28);
  border-radius: 16px;
  background: rgba(248, 251, 255, 0.78);
  transition: border-color 0.2s ease, background-color 0.2s ease, transform 0.2s ease;
}

.business-upload-field ::v-deep .el-upload-dragger:hover {
  border-color: rgba(47, 111, 237, 0.48);
  background: rgba(47, 111, 237, 0.06);
}

.business-upload-field__inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  text-align: center;
}

.business-upload-field__icon {
  font-size: 22px;
  color: var(--crt-primary);
}

.business-upload-field__title {
  color: var(--crt-text-1);
  font-size: 14px;
  font-weight: 700;
}

.business-upload-field__subtitle,
.business-upload-field__tip {
  color: var(--crt-text-3);
  font-size: 12px;
  line-height: 1.5;
}

.business-upload-field__file {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 10px;
  padding: 8px 12px;
  border-radius: 12px;
  background: rgba(47, 111, 237, 0.08);
}

.business-upload-field__file + .business-upload-field__file {
  margin-top: 6px;
}

.business-upload-field__file-name {
  min-width: 0;
  color: var(--crt-text-2);
  font-size: 13px;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.business-upload-field__clear {
  padding: 0;
}
</style>
