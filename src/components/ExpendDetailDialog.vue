<template>
  <div>
    <el-dialog
      title="支出详情"
      class="expend-detail-wrapper"
      custom-class="expend-detail-dialog"
      :visible="visible"
      :close-on-click-modal="false"
      append-to-body
      @close="closeDetail"
    >
      <div v-loading="loading" class="detail-content">
        <template v-if="detail._id">
          <section class="detail-card detail-card--hero">
            <div class="card-heading">
              <span>基本信息</span>
              <span :class="['status-badge', `status-badge--${detail.auditStatus}`]">
                {{ detail.auditStatusName || '--' }}
              </span>
            </div>
            <div class="detail-grid">
              <div class="detail-item detail-item--wide"><span>项目名称</span><strong>{{ projectName }}</strong></div>
              <div class="detail-item"><span>创建人</span><strong>{{ creatorName }}</strong></div>
              <div class="detail-item"><span>创建时间</span><strong>{{ formatDateTime(detail.createTime) }}</strong></div>
              <div class="detail-item"><span>支出日期</span><strong>{{ formatDate(detail.expendDate) }}</strong></div>
              <div class="detail-item"><span>支出类别</span><strong>{{ detail.expendTypeName || '--' }}</strong></div>
              <div class="detail-item"><span>支出来源</span><strong>{{ detail.sourceName || '--' }}</strong></div>
              <div class="detail-item"><span>结算方式</span><strong>{{ detail.settlementTypeName || '--' }}</strong></div>
            </div>
          </section>

          <div class="detail-card-row">
            <section class="detail-card amount-card">
              <div class="card-heading">金额信息</div>
              <div class="amount-value">¥ {{ formatAmount(detail.amount) }}</div>
              <small>本笔支出金额</small>
            </section>
            <section class="detail-card">
              <div class="card-heading">审批与打款</div>
              <div class="detail-grid detail-grid--two">
                <div class="detail-item"><span>指定审批人</span><strong>{{ wishAuditUserName }}</strong></div>
                <div class="detail-item"><span>实际审批人</span><strong>{{ detail.auditUserName || '--' }}</strong></div>
                <div class="detail-item"><span>审批时间</span><strong>{{ formatDateTime(detail.auditTime) }}</strong></div>
                <div class="detail-item"><span>打款人</span><strong>{{ detail.paymentUserName || '--' }}</strong></div>
                <div class="detail-item"><span>打款时间</span><strong>{{ formatDateTime(detail.paymentTime) }}</strong></div>
              </div>
            </section>
          </div>

          <section class="detail-card">
            <div class="card-heading">附件信息</div>
            <div class="attachment-grid">
              <button :disabled="!detail.fileKey" :class="['attachment-tile', { 'is-empty': !detail.fileKey }]" @click="openFiles([detail.fileKey])">
                <i class="el-icon-document"></i><strong>支出凭证</strong><small>{{ detail.fileKey ? '点击预览' : '暂无附件' }}</small>
              </button>
              <button :disabled="!detail.backFileKey" :class="['attachment-tile', { 'is-empty': !detail.backFileKey }]" @click="openFiles([detail.backFileKey])">
                <i class="el-icon-tickets"></i><strong>回单附件</strong><small>{{ detail.backFileKey ? '点击预览' : '暂无附件' }}</small>
              </button>
              <button :disabled="!taxFileKeys.length" :class="['attachment-tile', { 'is-empty': !taxFileKeys.length }]" @click="openFiles(taxFileKeys)">
                <i class="el-icon-receiving"></i><strong>发票附件</strong><small>{{ taxFileKeys.length ? `${taxFileKeys.length} 个文件` : '暂无附件' }}</small>
              </button>
            </div>
          </section>

          <section class="detail-card">
            <div class="card-heading">备注</div>
            <div class="remark-content">{{ detail.remark || '暂无备注' }}</div>
          </section>
        </template>
        <div v-else-if="!loading" class="detail-empty">暂无支出详情</div>
      </div>

      <span v-if="detail._id" slot="footer" class="detail-actions">
        <el-button @click="closeDetail">关闭</el-button>
        <el-button @click="openRemark">修改备注</el-button>
        <el-button type="success" plain @click="openTax">添加发票</el-button>
        <el-button v-if="hasAuditRole" type="warning" plain :disabled="detail.auditStatus !== 0 || !isAssignedAuditor" @click="confirmAudit">审批</el-button>
        <el-button v-if="hasAuditRole" type="primary" :disabled="detail.auditStatus !== 1" @click="openPay">打款</el-button>
<!--        <el-button type="danger" plain @click="confirmDelete">删除支出</el-button>-->
      </span>
    </el-dialog>

    <el-dialog title="添加发票" :visible.sync="taxVisible" :close-on-click-modal="false" append-to-body @close="closeTax">
      <el-form ref="taxForm" :model="taxForm" :rules="taxRules">
        <el-form-item label="发票：" prop="taxFileKeys">
          <business-upload-field
            accept="image/*,application/pdf"
            button-text="选择发票文件（可多选）"
            multiple
            :file-names="taxForm.taxFileNames"
            :max-files="20"
            :file-types="['image/*', 'application/pdf']"
            :file-size="20"
            tip-text="支持一次选择多张，也可以分多次继续添加图片或PDF"
            @remove="removeTaxFile"
            @success="handleTaxUpload"
          />
        </el-form-item>
        <el-form-item label="开票日期：" prop="invoiceDate">
          <el-date-picker v-model="taxForm.invoiceDate" type="date" value-format="yyyy-MM-dd" placeholder="请选择开票日期"></el-date-picker>
        </el-form-item>
      </el-form>
      <div class="form-tip">本次添加的发票文件共用所选开票日期</div>
      <span slot="footer"><el-button @click="closeTax">取消</el-button><el-button type="primary" @click="submitTax">确定</el-button></span>
    </el-dialog>

    <el-dialog title="打款" :visible.sync="payVisible" :close-on-click-modal="false" append-to-body @close="closePay">
      <div class="pay-tip">项目：{{ projectName }}，支出：¥ {{ formatAmount(detail.amount) }}</div>
      <el-form ref="payForm" :model="payForm" :rules="payRules">
        <el-form-item label="回单：" prop="backFileKey">
          <business-upload-field
            accept="image/*,application/pdf"
            button-text="选择回单文件"
            :file-name="payForm.payFileName"
            :file-types="['image/*', 'application/pdf']"
            :file-size="20"
            tip-text="支持点击选择或拖拽图片、PDF到此处上传"
            @clear="clearPayFile"
            @success="handlePayUpload"
          />
        </el-form-item>
      </el-form>
      <span slot="footer"><el-button @click="closePay">取消</el-button><el-button type="primary" @click="submitPay">确定</el-button></span>
    </el-dialog>

    <el-dialog title="修改备注" :visible.sync="remarkVisible" :close-on-click-modal="false" append-to-body @close="closeRemark">
      <el-form ref="remarkForm" :model="remarkForm" :rules="remarkRules">
        <el-form-item label="备注：" prop="remark">
          <el-input v-model="remarkForm.remark" type="textarea" :rows="5" maxlength="500" show-word-limit placeholder="请输入备注"></el-input>
        </el-form-item>
      </el-form>
      <span slot="footer"><el-button @click="closeRemark">取消</el-button><el-button type="primary" @click="submitRemark">确定</el-button></span>
    </el-dialog>

    <el-dialog title="附件预览" class="detail-preview-wrapper" custom-class="detail-preview-dialog" :visible.sync="previewVisible" :close-on-click-modal="false" append-to-body @close="closePreview">
      <div slot="title"><span>附件预览</span><preview-download-button :url="previewUrl" :file-key="previewFiles[previewIndex]" :disabled="previewLoading" /></div>
      <div v-loading="previewLoading" :class="['preview-stage', { 'has-navigation': previewFiles.length > 1 }]">
        <pdf-preview v-if="previewType === 'PDF'" :url="previewUrl"></pdf-preview>
        <el-image v-else-if="previewType === 'IMAGE'" :src="previewUrl" :preview-src-list="[previewUrl]" fit="contain"></el-image>
      </div>
      <div v-if="previewFiles.length > 1" class="preview-navigation">
        <el-button icon="el-icon-arrow-left" :disabled="previewLoading || previewIndex === 0" @click="switchPreview(-1)">上一张</el-button>
        <span>{{ previewIndex + 1 }} / {{ previewFiles.length }}</span>
        <el-button :disabled="previewLoading || previewIndex === previewFiles.length - 1" @click="switchPreview(1)">下一张<i class="el-icon-arrow-right el-icon--right"></i></el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import { getExpendDetail } from '@/api/invoice'
import { addTaxFile, auditExpend, deleteExpend, editRemark, makePayment } from '@/api/expend'
import { checkFileUrl } from '@/api/project'
import BusinessUploadField from '@/components/BusinessUploadField'
import PdfPreview from '@/components/PdfPreview'
import PreviewDownloadButton from '@/components/PreviewDownloadButton'
import { getPreviewFileType } from '@/utils/filePreview'

export default {
  name: 'ExpendDetailDialog',
  components: { BusinessUploadField, PdfPreview, PreviewDownloadButton },
  props: {
    expendId: { type: String, default: '' },
    visible: { type: Boolean, default: false }
  },
  data() {
    return {
      detail: {}, loading: false, detailRequestId: 0,
      taxVisible: false,
      taxForm: { taxFileKeys: [], taxFileNames: [], invoiceDate: '' },
      taxRules: {
        taxFileKeys: [{ type: 'array', required: true, min: 1, message: '请至少上传一个发票文件', trigger: 'change' }],
        invoiceDate: [{ required: true, message: '请选择开票日期', trigger: 'change' }]
      },
      payVisible: false,
      payForm: { backFileKey: '', payFileName: '' },
      payRules: { backFileKey: [{ required: true, message: '请上传回单' }] },
      remarkVisible: false,
      remarkForm: { remark: '' },
      remarkRules: { remark: [{ required: true, message: '请输入备注', trigger: 'blur' }] },
      previewVisible: false, previewFiles: [], previewIndex: 0,
      previewUrl: '', previewType: '', previewLoading: false, previewRequestId: 0
    }
  },
  computed: {
    ...mapGetters(['roles', 'userId']),
    creatorName() {
      return this.detail.createUser && this.detail.createUser.userName ? this.detail.createUser.userName : '--'
    },
    projectName() {
      return this.detail.projectName || (this.detail.project && this.detail.project.projectName) || '--'
    },
    wishAuditUserName() {
      return this.detail.wishAuditUser && this.detail.wishAuditUser.userName
        ? this.detail.wishAuditUser.userName
        : this.detail.wishAuditUserName || '--'
    },
    taxFileKeys() {
      const keys = Array.isArray(this.detail.taxFileKeys) ? this.detail.taxFileKeys.filter(Boolean) : []
      if (this.detail.taxFileKey && !keys.includes(this.detail.taxFileKey)) keys.push(this.detail.taxFileKey)
      return keys
    },
    hasAuditRole() {
      return this.roles.includes('DEFAULT_AUDIT')
    },
    isAssignedAuditor() {
      const auditor = this.detail.wishAuditUser && this.detail.wishAuditUser._id
        ? this.detail.wishAuditUser._id
        : this.detail.wishAuditUser
      return String(auditor || '') === String(this.userId || '')
    }
  },
  watch: {
    visible(value) { if (value && this.expendId) this.loadDetail() },
    expendId(value) { if (value && this.visible) this.loadDetail() }
  },
  methods: {
    resetTaxForm() { this.taxForm = { taxFileKeys: [], taxFileNames: [], invoiceDate: '' } },
    resetPayForm() { this.payForm = { backFileKey: '', payFileName: '' } },
    async loadDetail() {
      const requestId = ++this.detailRequestId
      this.detail = {}
      this.loading = true
      try {
        const { data } = await getExpendDetail(this.expendId)
        if (requestId === this.detailRequestId) this.detail = data || {}
      } finally {
        if (requestId === this.detailRequestId) this.loading = false
      }
    },
    closeDetail() {
      this.detailRequestId += 1
      this.detail = {}
      this.loading = false
      this.$emit('update:visible', false)
    },
    async changed(message) {
      this.$message.success(message)
      await this.loadDetail()
      this.$emit('changed')
    },
    confirmAudit() {
      this.$confirm('确认审批通过这笔支出吗？', '审批确认', { type: 'warning' }).then(async () => {
        await auditExpend(this.detail._id)
        await this.changed('审批成功')
      })
    },
    confirmDelete() {
      this.$confirm('删除支出记录后不能恢复，是否继续？', '删除确认', { type: 'error' }).then(async () => {
        await deleteExpend(this.detail._id)
        this.$message.success('删除成功')
        this.$emit('changed')
        this.closeDetail()
      })
    },
    openTax() { this.resetTaxForm(); this.taxVisible = true },
    closeTax() { this.taxVisible = false; this.resetTaxForm() },
    handleTaxUpload(data) {
      if (!this.taxForm.taxFileKeys.includes(data.objectKey)) {
        this.taxForm.taxFileKeys.push(data.objectKey)
        this.taxForm.taxFileNames.push(data.originalName)
      }
      this.$refs.taxForm && this.$refs.taxForm.clearValidate('taxFileKeys')
    },
    removeTaxFile(index) {
      this.taxForm.taxFileKeys.splice(index, 1)
      this.taxForm.taxFileNames.splice(index, 1)
    },
    submitTax() {
      this.$refs.taxForm.validate(async valid => {
        if (!valid) return
        await addTaxFile({ id: this.detail._id, invoiceDate: this.taxForm.invoiceDate, taxFileKeys: this.taxForm.taxFileKeys })
        this.closeTax()
        await this.changed('添加发票成功')
      })
    },
    openPay() { this.resetPayForm(); this.payVisible = true },
    closePay() { this.payVisible = false; this.resetPayForm() },
    handlePayUpload(data) {
      this.payForm = { backFileKey: data.objectKey, payFileName: data.originalName }
      this.$refs.payForm && this.$refs.payForm.clearValidate('backFileKey')
    },
    clearPayFile() { this.resetPayForm() },
    submitPay() {
      this.$refs.payForm.validate(async valid => {
        if (!valid) return
        await makePayment({ id: this.detail._id, projectId: this.detail.projectId, backFileKey: this.payForm.backFileKey })
        this.closePay()
        await this.changed('打款成功')
      })
    },
    openRemark() { this.remarkForm = { remark: this.detail.remark || '' }; this.remarkVisible = true },
    closeRemark() { this.remarkVisible = false; this.remarkForm = { remark: '' } },
    submitRemark() {
      this.$refs.remarkForm.validate(async valid => {
        if (!valid) return
        await editRemark({ id: this.detail._id, remark: this.remarkForm.remark })
        this.closeRemark()
        await this.changed('修改备注成功')
      })
    },
    openFiles(keys) {
      const files = Array.isArray(keys) ? keys.filter(Boolean) : []
      if (!files.length) return
      this.previewFiles = files; this.previewIndex = 0; this.previewVisible = true; this.loadPreview()
    },
    switchPreview(step) {
      const index = this.previewIndex + step
      if (index < 0 || index >= this.previewFiles.length) return
      this.previewIndex = index; this.loadPreview()
    },
    async loadPreview() {
      const key = this.previewFiles[this.previewIndex]
      const requestId = ++this.previewRequestId
      this.previewLoading = true; this.previewUrl = ''; this.previewType = ''
      try {
        const { data } = await checkFileUrl(key)
        if (requestId !== this.previewRequestId) return
        const type = getPreviewFileType(key, data.url)
        if (type !== 'PDF' && type !== 'IMAGE') return this.$message.warning('该文件类型暂不支持预览')
        this.previewUrl = data.url; this.previewType = type
      } finally {
        if (requestId === this.previewRequestId) this.previewLoading = false
      }
    },
    closePreview() {
      this.previewRequestId += 1
      this.previewVisible = false; this.previewFiles = []; this.previewIndex = 0
      this.previewUrl = ''; this.previewType = ''; this.previewLoading = false
    },
    formatAmount(value) {
      const amount = Number(value)
      return Number.isFinite(amount) ? amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '--'
    },
    formatDate(value) {
      if (!value) return '--'
      const date = new Date(value)
      if (Number.isNaN(date.getTime())) return '--'
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    },
    formatDateTime(value) {
      if (!value) return '--'
      const date = new Date(value)
      if (Number.isNaN(date.getTime())) return '--'
      return `${this.formatDate(date)} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')}`
    }
  }
}
</script>

<style lang="scss" scoped>
.expend-detail-wrapper ::v-deep .expend-detail-dialog {
  width: min(1120px, calc(100vw - 40px)); max-height: calc(100vh - 32px); margin-top: 16px !important;
  display: flex; flex-direction: column;
  .el-dialog__header { padding: 16px 20px 12px; }
  .el-dialog__body { flex: 1; min-height: 0; padding: 12px 20px; overflow-y: auto; }
  .el-dialog__footer { padding: 10px 20px 14px; }
}
.detail-content { min-height: 0; }
.detail-card { padding: 13px 16px; border: 1px solid rgba(47,111,237,.14); border-radius: 14px; background: rgba(255,255,255,.94); box-shadow: 0 8px 22px rgba(28,57,91,.05); }
.detail-card + .detail-card, .detail-card-row + .detail-card, .detail-card + .detail-card-row { margin-top: 10px; }
.detail-card--hero { background: linear-gradient(135deg, rgba(47,111,237,.08), rgba(255,255,255,.96) 48%, rgba(31,157,115,.06)); }
.detail-card-row { display: grid; grid-template-columns: minmax(220px,.72fr) minmax(0,2fr); gap: 10px; margin-top: 10px; }
.card-heading { display: flex; align-items: center; justify-content: space-between; margin-bottom: 9px; color: var(--crt-text-1); font-size: 15px; font-weight: 800; }
.detail-grid { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 8px 20px; }
.detail-grid--two { grid-template-columns: repeat(2,minmax(0,1fr)); }
.detail-item { min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.detail-item--wide { grid-column: span 2; }
.detail-item span { color: var(--crt-text-3); font-size: 12px; }
.detail-item strong { color: var(--crt-text-1); font-size: 14px; line-height: 1.35; word-break: break-word; }
.amount-value { margin-top: 14px; color: var(--crt-primary); font-size: clamp(26px,3vw,36px); font-weight: 900; letter-spacing: -.04em; }
.amount-card small { color: var(--crt-text-3); }
.status-badge { padding: 5px 10px; border-radius: 999px; font-size: 12px; line-height: 1; }
.status-badge--0 { color: var(--crt-danger); background: var(--crt-danger-soft); }
.status-badge--1 { color: var(--crt-warning); background: var(--crt-warning-soft); }
.status-badge--2 { color: var(--crt-success); background: var(--crt-success-soft); }
.attachment-grid { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 10px; }
.attachment-tile { min-height: 76px; padding: 10px 13px; border: 1px solid rgba(47,111,237,.18); border-radius: 12px; display: flex; flex-direction: column; align-items: flex-start; justify-content: center; gap: 3px; color: var(--crt-text-1); font: inherit; text-align: left; background: rgba(47,111,237,.05); cursor: pointer; transition: .2s ease; }
.attachment-tile:hover:not(:disabled) { transform: translateY(-2px); border-color: rgba(47,111,237,.42); background: rgba(47,111,237,.09); }
.attachment-tile i { color: var(--crt-primary); font-size: 19px; }
.attachment-tile small { color: var(--crt-text-3); }
.attachment-tile.is-empty { opacity: .58; cursor: default; }
.remark-content { min-height: 28px; color: var(--crt-text-2); line-height: 1.5; white-space: pre-wrap; word-break: break-word; }
.detail-actions { display: flex; justify-content: flex-end; flex-wrap: wrap; gap: 10px; }
.detail-actions .el-button { margin-left: 0; }
.detail-empty { min-height: 300px; display: flex; align-items: center; justify-content: center; color: var(--crt-text-3); }
.form-tip { margin: -4px 0 16px 124px; color: var(--crt-text-3); font-size: 13px; }
.pay-tip { margin-bottom: 18px; padding: 14px 16px; border-radius: 14px; color: #aa6a0f; text-align: center; background: rgba(210,138,31,.12); }
.detail-preview-wrapper ::v-deep .detail-preview-dialog { width: min(1080px,calc(100vw - 32px)); height: calc(100vh - 16px); margin-top: 8px !important; margin-bottom: 8px; .el-dialog__body { height: calc(100% - 74px); } }
.preview-stage { width: 100%; height: 100%; &.has-navigation { height: calc(100% - 52px); } .el-image, .pdf-preview { width: 100%; height: 100%; } }
.preview-navigation { height: 52px; display: flex; align-items: center; justify-content: center; gap: 20px; }
.preview-navigation span { min-width: 64px; color: var(--crt-text-2); font-weight: 700; text-align: center; }
@media (min-width: 1600px) {
  .expend-detail-wrapper ::v-deep .expend-detail-dialog {
    width: min(1280px, calc(100vw - 96px));
  }
}
@media (max-width: 800px) {
  .detail-grid, .detail-grid--two, .attachment-grid, .detail-card-row { grid-template-columns: 1fr; }
  .detail-item--wide { grid-column: auto; }
  .form-tip { margin-left: 0; }
}
</style>
