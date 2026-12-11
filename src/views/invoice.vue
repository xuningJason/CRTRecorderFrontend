<template>
  <div class="app-container invoice-page">
    <query-panel>
<div class="list-top">
      <div class="search-item date-search-item">
        <span class="search-label">开票日期：</span>
        <el-date-picker
          v-model="timeData"
          type="daterange"
          align="right"
          unlink-panels
          value-format="yyyy-MM-dd"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :picker-options="pickerOptions"
        ></el-date-picker>
      </div>
      <div class="search-item date-search-item">
        <span class="search-label">创建时间：</span>
        <el-date-picker
          v-model="createTimeData"
          type="daterange"
          align="right"
          unlink-panels
          value-format="yyyy-MM-dd"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :picker-options="pickerOptions"
        ></el-date-picker>
      </div>
      <div class="search-item status-search-item">
        <span class="search-label">发票状态：</span>
        <el-radio-group v-model="params.invoiceStatus">
          <el-radio label="">全部</el-radio>
          <el-radio label="has">有</el-radio>
          <el-radio label="none">无</el-radio>
        </el-radio-group>
      </div>
      <div class="search-item amount-search-item">
        <span class="search-label">开票金额：</span>
        <el-input v-model.trim="params.minAmount" placeholder="最低金额" clearable />
        <span>至</span>
        <el-input v-model.trim="params.maxAmount" placeholder="最高金额" clearable />
      </div>
      <el-button type="primary" class="search-button" @click="search">查询</el-button>
      <el-button
        class="download-button"
        icon="el-icon-download"
        :disabled="!selectedRows.length"
        :loading="downloading"
        @click="downloadSelected"
      >下载</el-button>
    </div>
</query-panel>

    <div class="list-box">
      <el-table
        ref="invoiceTable"
        :data="tableData"
        row-key="_id"
        height="100%"
        stripe
        @selection-change="handleSelectionChange"
      >
        <el-table-column
          type="selection"
          width="58"
          align="center"
          :selectable="isRowSelectable"
        ></el-table-column>
        <el-table-column label="项目名称" prop="projectName" align="center" min-width="180" show-overflow-tooltip>
          <template slot-scope="scope">
            <span>{{ getProjectName(scope.row) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="创建人" align="center" min-width="140" show-overflow-tooltip>
          <template slot-scope="scope">
            <span>{{ getCreatorName(scope.row) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" align="center" min-width="190">
          <template slot-scope="scope">
            <span>{{ formatDateTime(scope.row.createTime) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="开票金额" align="center" min-width="130"><template slot-scope="scope">{{ formatAmount(scope.row.amount) }}</template></el-table-column>
        <el-table-column label="发票附件" align="center" min-width="150">
          <template slot-scope="scope">
            <span v-if="!getTaxFileKeys(scope.row).length" class="empty-file">无</span>
            <div v-else class="invoice-file-links">
              <el-button
                type="text"
                class="preview-button"
                @click="openFileGroup(getTaxFileKeys(scope.row))"
              >{{ getTaxFileKeys(scope.row).length > 1 ? `查看（${getTaxFileKeys(scope.row).length}）` : '查看' }}</el-button>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="开票时间" align="center" min-width="180">
          <template slot-scope="scope">
            <span>{{ formatDate(scope.row.invoiceDate) || '--' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="备注" prop="remark" align="center" min-width="180" show-overflow-tooltip>
          <template slot-scope="scope">
            <span>{{ scope.row.remark || '--' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" width="110" fixed="right">
          <template slot-scope="scope">
            <el-button type="text" @click="openExpendDetail(scope.row)">支出详情</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="page-box">
      <el-pagination
        background
        layout="total, sizes, prev, pager, next, jumper"
        :page-size.sync="pageParams.pageSize"
        :page-sizes="[10, 20, 30, 40, 50]"
        :current-page.sync="pageParams.pageNum"
        :total="total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      ></el-pagination>
    </div>

    <el-dialog
      title="附件预览"
      custom-class="invoice-preview-dialog"
      class="view-dialog"
      :visible.sync="viewVisible"
      :close-on-click-modal="false"
      append-to-body
      @close="closeViewDialog"
    >
      <div slot="title"><span>附件预览</span><preview-download-button :url="fileUrl" :file-key="previewFiles[previewIndex]" :disabled="previewLoading" /></div>
      <div v-loading="previewLoading" :class="['preview-stage', { 'has-navigation': previewFiles.length > 1 }]">
        <pdf-preview v-if="fileType === 'PDF'" :url="fileUrl"></pdf-preview>
        <el-image
          v-else-if="fileType === 'IMAGE'"
          :src="fileUrl"
          fit="contain"
          :preview-src-list="[fileUrl]"
        ></el-image>
      </div>
      <div v-if="previewFiles.length > 1" class="preview-navigation">
        <el-button icon="el-icon-arrow-left" :disabled="previewLoading || previewIndex === 0" @click="switchPreview(-1)">上一张</el-button>
        <span>{{ previewIndex + 1 }} / {{ previewFiles.length }}</span>
        <el-button :disabled="previewLoading || previewIndex === previewFiles.length - 1" @click="switchPreview(1)">下一张<i class="el-icon-arrow-right el-icon--right"></i></el-button>
      </div>
    </el-dialog>

    <expend-detail-dialog
      :visible.sync="detailVisible"
      :expend-id="detailExpendId"
      @changed="handleDetailChanged"
    ></expend-detail-dialog>
  </div>
</template>

<script>
import { saveAs } from 'file-saver'
import { checkFileUrl } from '@/api/project'
import { getInvoiceList, downloadInvoiceFiles } from '@/api/invoice'
import ExpendDetailDialog from '@/components/ExpendDetailDialog'
import PdfPreview from '@/components/PdfPreview'
import PreviewDownloadButton from '@/components/PreviewDownloadButton'
import { getPreviewFileType } from '@/utils/filePreview'
import { formatAmount } from '@/utils/amount'

export default {
  name: 'InvoiceManagement',
  components: { ExpendDetailDialog, PdfPreview, PreviewDownloadButton },
  data() {
    return {
      params: {
        startTime: '',
        endTime: '',
        createStartTime: '',
        createEndTime: '',
        invoiceStatus: '',
        minAmount: '',
        maxAmount: ''
      },
      pageParams: {
        pageNum: 1,
        pageSize: 10
      },
      total: 0,
      tableData: [],
      selectedRows: [],
      downloading: false,
      timeData: [],
      createTimeData: [],
      fileUrl: '',
      fileType: '',
      viewVisible: false,
      previewFiles: [],
      previewIndex: 0,
      previewLoading: false,
      detailVisible: false,
      detailExpendId: '',
      pickerOptions: {
        shortcuts: [{
          text: '最近一周',
          onClick(picker) {
            const end = new Date()
            const start = new Date()
            start.setTime(start.getTime() - 3600 * 1000 * 24 * 7)
            picker.$emit('pick', [start, end])
          }
        }, {
          text: '最近一个月',
          onClick(picker) {
            const end = new Date()
            const start = new Date()
            start.setTime(start.getTime() - 3600 * 1000 * 24 * 30)
            picker.$emit('pick', [start, end])
          }
        }, {
          text: '最近三个月',
          onClick(picker) {
            const end = new Date()
            const start = new Date()
            start.setTime(start.getTime() - 3600 * 1000 * 24 * 90)
            picker.$emit('pick', [start, end])
          }
        }]
      }
    }
  },
  created() {
    this.setCurrentMonth()
    this.search()
  },
  methods: {
    formatAmount,
    setCurrentMonth() {
      const today = new Date()
      const start = new Date(today.getFullYear(), today.getMonth(), 1)
      const end = new Date(today.getFullYear(), today.getMonth() + 1, 0)
      this.timeData = [this.formatDate(start), this.formatDate(end)]
    },
    buildParams() {
      if (this.timeData && this.timeData.length === 2) {
        this.params.startTime = `${this.timeData[0]} 00:00:00.000`
        this.params.endTime = `${this.timeData[1]} 23:59:59.999`
      } else {
        this.params.startTime = ''
        this.params.endTime = ''
      }
      if (this.createTimeData && this.createTimeData.length === 2) {
        this.params.createStartTime = `${this.createTimeData[0]} 00:00:00.000`
        this.params.createEndTime = `${this.createTimeData[1]} 23:59:59.999`
      } else {
        this.params.createStartTime = ''
        this.params.createEndTime = ''
      }
      return Object.assign({}, this.pageParams, this.params)
    },
    search() {
      const { minAmount, maxAmount } = this.params
      const valid = value => value === '' || (/^\d+(\.\d{1,2})?$/.test(value) && Number.isFinite(Number(value)))
      if (!valid(minAmount) || !valid(maxAmount)) {
        this.$message.error('请输入有效金额，最多两位小数')
        return
      }
      if (minAmount !== '' && maxAmount !== '' && Number(minAmount) > Number(maxAmount)) {
        this.$message.error('最低金额不能大于最高金额')
        return
      }
      this.pageParams.pageNum = 1
      this.fetchInvoiceList()
    },
    async fetchInvoiceList() {
      const { data } = await getInvoiceList(this.buildParams())
      this.tableData = data.data || []
      this.total = Number(data.pagination && data.pagination.total) || 0
      this.clearSelection()
    },
    clearSelection() {
      this.selectedRows = []
      this.$nextTick(() => {
        if (this.$refs.invoiceTable) {
          this.$refs.invoiceTable.clearSelection()
        }
      })
    },
    handleSelectionChange(rows) {
      this.selectedRows = rows
    },
    openExpendDetail(row) {
      this.detailExpendId = row._id
      this.detailVisible = true
    },
    handleDetailChanged() {
      this.fetchInvoiceList()
    },
    isRowSelectable(row) {
      return this.getTaxFileKeys(row).length > 0
    },
    handleSizeChange(size) {
      this.pageParams.pageSize = size
      this.pageParams.pageNum = 1
      this.fetchInvoiceList()
    },
    handleCurrentChange(page) {
      this.pageParams.pageNum = page
      this.fetchInvoiceList()
    },
    async downloadSelected() {
      if (!this.selectedRows.length) {
        this.$message.warning('请先选择需要下载的发票')
        return
      }

      this.downloading = true
      try {
        const data = await downloadInvoiceFiles({
          ids: this.selectedRows.map(item => item._id)
        })

        if (data && data.type && data.type.includes('application/json')) {
          const result = JSON.parse(await data.text())
          this.$message.error(result.msg || '下载失败')
          return
        }

        const dateText = this.formatDateSec(new Date()).replace(/[- :]/g, '')
        saveAs(new Blob([data], { type: 'application/zip' }), `CRT发票_${dateText}.zip`)
        this.$message.success('发票文件下载成功')
      } finally {
        this.downloading = false
      }
    },
    checkFile(key) {
      this.openFileGroup([key])
    },
    openFileGroup(keys) {
      const files = Array.isArray(keys) ? keys.filter(Boolean) : []
      if (!files.length) return

      this.previewFiles = files
      this.previewIndex = 0
      this.viewVisible = true
      this.loadPreviewFile()
    },
    switchPreview(step) {
      const nextIndex = this.previewIndex + step
      if (nextIndex < 0 || nextIndex >= this.previewFiles.length) return

      this.previewIndex = nextIndex
      this.loadPreviewFile()
    },
    async loadPreviewFile() {
      const key = this.previewFiles[this.previewIndex]
      if (!key) return

      this.previewLoading = true
      this.fileUrl = ''
      this.fileType = ''
      try {
        const { data } = await checkFileUrl(key)
        const fileType = getPreviewFileType(key, data.url)
        if (fileType !== 'PDF' && fileType !== 'IMAGE') {
          this.$message.warning('该文件类型暂不支持预览')
          return
        }
        this.fileUrl = data.url
        this.fileType = fileType
      } finally {
        this.previewLoading = false
      }
    },
    closeViewDialog() {
      this.viewVisible = false
      this.fileUrl = ''
      this.fileType = ''
      this.previewFiles = []
      this.previewIndex = 0
      this.previewLoading = false
    },
    getCreatorName(row) {
      return row.createUser && row.createUser.userName ? row.createUser.userName : '--'
    },
    getProjectName(row) {
      return row.projectName || (row.project && row.project.projectName) || '--'
    },
    getTaxFileKeys(row) {
      const keys = Array.isArray(row.taxFileKeys) ? row.taxFileKeys.filter(Boolean) : []
      if (row.taxFileKey && !keys.includes(row.taxFileKey)) {
        keys.push(row.taxFileKey)
      }
      return keys
    },
    formatDateTime(value) {
      if (!value) return '--'
      const date = new Date(value)
      if (Number.isNaN(date.getTime())) return '--'
      return `${this.formatDate(date)} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')}`
    },
    formatDate(value) {
      if (!value) return ''
      const date = value instanceof Date ? value : new Date(value)
      if (Number.isNaN(date.getTime())) return ''
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      return `${year}-${month}-${day}`
    },
    formatDateSec(value) {
        if (!value) return ''
        const date = value instanceof Date ? value : new Date(value)
        if (Number.isNaN(date.getTime())) return ''

        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')
        const hour = String(date.getHours()).padStart(2, '0')
        const minute = String(date.getMinutes()).padStart(2, '0')
        const second = String(date.getSeconds()).padStart(2, '0')

        return `${year}-${month}-${day} ${hour}:${minute}:${second}`
    }
  }
}
</script>

<style lang="scss" scoped>
.invoice-page {
  display: flex;
  flex-direction: column;
  min-height: 100%;

  .list-top {
    .search-item {
      gap: 6px;

      .search-label {
        min-width: auto;
      }
    }

    .date-search-item {
      flex: 0 0 auto;

      .el-date-editor {
        width: 280px;
      }
    }

    .status-search-item {
      flex: 0 0 auto;
      min-height: 40px;
      align-items: center;

      .el-radio-group {
        display: inline-flex;
        align-items: center;
        gap: 18px;
        white-space: nowrap;
      }

      ::v-deep .el-radio {
        display: inline-flex;
        align-items: center;
        margin-right: 0;
      }
    }

    .amount-search-item { flex: 0 0 auto; align-items: center; }
    .amount-search-item .el-input { width: 120px; }

    .search-button,
    .download-button {
      width: 104px;
    }
  }

  .list-box {
    flex: 1;
    display: flex;
    min-height: 360px;

    .el-table {
      flex: 1;

      ::v-deep .el-table__body-wrapper {
        height: calc(100% - 48px) !important;
        overflow-y: auto;
      }
    }
  }

  .page-box {
    text-align: center;
  }
}

.empty-file {
  color: var(--crt-danger);
}

.preview-button {
  color: var(--crt-success);
}

.invoice-file-links {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 2px 8px;

  .el-button {
    margin-left: 0;
  }
}

.el-dialog__wrapper.view-dialog {
  ::v-deep .invoice-preview-dialog {
    width: min(1080px, calc(100vw - 32px));
    height: calc(100vh - 16px);
    margin-top: 8px !important;
    margin-bottom: 8px;

    .el-dialog__body {
      height: calc(100% - 74px);

      .preview-stage {
        width: 100%;
        height: 100%;

        &.has-navigation {
          height: calc(100% - 52px);
        }

        .el-image,
        .pdf-preview {
          width: 100%;
          height: 100%;
        }
      }
    }
  }
}

.preview-navigation {
  height: 52px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;

  span {
    min-width: 64px;
    color: var(--crt-text-2);
    font-weight: 700;
    text-align: center;
  }
}

@media (max-width: 900px) {
  .invoice-page {
    .list-top {
      .date-search-item .el-date-editor {
        width: 100%;
      }
    }
  }
}
</style>
