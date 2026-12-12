<template>
    <div class="app-container">
        <query-panel>
<div class="list-top">
            <div class="search-item">
                <span class="search-label">年份：</span>
                <el-date-picker v-model="searchDoneTime" type="year" placeholder="请选择时间节点" :clearable="false" value-format="yyyy"></el-date-picker>
            </div>
            <div class="search-item">
                <span class="search-label">项目：</span>
                <el-input v-model="params.projectName" clearable placeholder="请输入" @keyup.enter.native="search"></el-input>
            </div>
            <el-button type="primary" style="width: 120px;" @click="search">查询</el-button>
            <el-button style="width: 120px;" @click="addProject">新增项目</el-button>
        </div>
</query-panel>
<div class="project-workspace">
        <div class="annual-summary">
            <h3 class="annual-summary__title">年度统计</h3>
            <div class="annual-summary__item"><span>{{ summaryYear }} 年项目总额</span><strong>{{ annualProjectTotal === null ? '统计中或暂不可用' : '¥ ' + formatAmount(annualProjectTotal) }}</strong></div>
            <div class="annual-summary__item"><span>{{ summaryYear }} 年花费</span><strong>{{ annualExpendTotal === null ? '统计中或暂不可用' : '¥ ' + formatAmount(annualExpendTotal) }}</strong></div>
            <div class="annual-summary__item"><span>{{ summaryYear }} 年回款</span><strong>{{ annualBackTotal === null ? '统计中或暂不可用' : '¥ ' + formatAmount(annualBackTotal) }}</strong></div>
            <div class="annual-summary__item"><span>回款率</span><strong>{{ annualProjectTotal === null || annualBackTotal === null ? '统计中或暂不可用' : annualProjectTotal === 0 ? '--' : (annualBackTotal / annualProjectTotal * 100).toFixed(2) + '%' }}</strong></div>
        </div>
<div class="project-results">
        <div class="project-status-filter" role="tablist" aria-label="项目签约状态">
            <div class="project-status-tabs">
                <button v-for="item in statusTabs" :key="item.label" type="button" role="tab" :aria-selected="statusFilter === item.value" :class="{ active: statusFilter === item.value, signed: item.value === 1, unsigned: item.value === 0 }" @click="statusFilter = item.value">{{ item.label }}</button>
                <span class="project-status-indicator" :style="{ transform: `translateX(${statusFilter === null ? 0 : statusFilter === 1 ? 100 : 200}%)` }"></span>
            </div>
        </div>
        <el-alert v-if="missingContractProjectIds.length" title="当前仅显示本人负责且未上传合同的项目" type="warning" :closable="false" show-icon><el-button type="text" @click="clearContractFilter">解除筛选</el-button></el-alert>
        <div class="list-box">
            <el-table
                :data="filteredTableData"
                height="100%"
                stripe
            >
                
                <el-table-column
                    prop="projectName"
                    show-overflow-tooltip
                    align="center"
                    label="项目"
                    min-width="200"
                ><template slot-scope="scope"><el-button type="text" @click="openExpendHistory(scope.row)">{{ scope.row.projectName }}</el-button></template></el-table-column>
                
                
                <el-table-column
                    label="项目负责人"
                    align="center"
                    prop="partBHeadName"
                    show-overflow-tooltip
                ></el-table-column>
                <el-table-column
                    label="合同总额"
                    align="center"
                >
                    <template slot-scope="scope">
                        <span>{{ formatAmount(scope.row.incomeId && scope.row.incomeId.amount) }}</span>
                    </template>
                </el-table-column>
                <el-table-column
                    label="项目余额"
                    align="center"
                    prop="balance"
                ><template slot-scope="scope">{{ formatAmount(scope.row.balance) }}</template></el-table-column>
                <el-table-column
                    label="回款"
                    align="center"
                    prop="backMoney"
                ><template slot-scope="scope">{{ formatAmount(scope.row.backMoney) }}</template></el-table-column>
                
                
                
                
                
            </el-table>
        </div>
        </div></div>
<el-dialog :title="historyProjectName + ' - 项目详情与历史支出'" :visible.sync="historyVisible" custom-class="history-dialog" class="history-dialog-wrapper" width="calc(100vw - 32px)" append-to-body @close="closeExpendHistory">
            <div class="project-detail-summary" v-if="historyProject">
                <div class="project-detail-grid">
                    <div><b>部门：</b>{{ historyProject.departmentName || '--' }}</div>
                    <div><b>客户：</b>{{ historyProject.partAHeadName || '--' }}</div>
                    <div><b>项目负责人：</b>{{ historyProject.partBHeadName || '--' }}</div>
                    <div><b>合同编号：</b>{{ historyProject.incomeId && historyProject.incomeId.voucherNo || '--' }}</div>
                    <div><b>合同总额：</b>{{ formatAmount(historyProject.incomeId && historyProject.incomeId.amount) }}</div>
                    <div><b>项目余额：</b>{{ formatAmount(historyProject.balance) }}</div>
                    <div><b>回款：</b>{{ formatAmount(historyProject.backMoney) }}</div>
                    <div><b>状态：</b>{{ historyProject.fileKey ? '已签' : '未签' }}</div>
                    <div><b>合同文件：</b><el-button v-if="historyProject.fileKey" type="text" @click="checkFile(historyProject.fileKey)">查看</el-button><span v-else>无</span></div>
                </div>
                <div class="project-detail-remark"><b>备注：</b>{{ historyProject.remark || '--' }}</div>
                <div class="project-detail-actions">
                    <el-button v-if="roles.indexOf('DEFAULT_AUDIT') > -1" :disabled="historyProject.status === 0" size="small" @click="historyVisible=false; backMoney(historyProject._id)">回款</el-button>
                    <el-button v-if="roles.indexOf('DEFAULT_AUDIT') > -1" :disabled="historyProject.status !== 1" size="small" @click="historyVisible=false; finishProject(historyProject._id)">结题</el-button>
                    <el-button type="primary" size="small" @click="historyVisible=false; editProject(historyProject)">编辑项目</el-button>
                </div>
            </div>
            <div class="history-table-wrap">
                <el-table v-loading="historyLoading" :data="historyRows" height="100%" stripe empty-text="暂无支出记录">
                    <el-table-column label="创建人" min-width="100" show-overflow-tooltip><template slot-scope="scope">{{ scope.row.createUser && scope.row.createUser.userName || '--' }}</template></el-table-column>
                    <el-table-column prop="createTime" label="创建时间" min-width="160"><template slot-scope="scope">{{ formatHistoryTime(scope.row.createTime) }}</template></el-table-column>
                    <el-table-column prop="amount" label="支出金额" min-width="100"><template slot-scope="scope">{{ formatAmount(scope.row.amount) }}</template></el-table-column>
                    <el-table-column prop="expendTypeName" label="支出类别" min-width="100" />
                    <el-table-column prop="sourceName" label="支出来源" min-width="100" />
                    <el-table-column prop="settlementTypeName" label="结算方式" min-width="100" />
                    <el-table-column label="凭证附件" align="center" min-width="100"><template slot-scope="scope"><el-button v-if="scope.row.fileKey" type="text" class="attachment-link" @click="openHistoryFiles([scope.row.fileKey])">查看</el-button><span v-else class="attachment-empty">无</span></template></el-table-column>
                    <el-table-column label="回单附件" align="center" min-width="100"><template slot-scope="scope"><el-button v-if="scope.row.backFileKey" type="text" class="attachment-link" @click="openHistoryFiles([scope.row.backFileKey])">查看</el-button><span v-else class="attachment-empty">无</span></template></el-table-column>
                    <el-table-column label="发票附件" align="center" min-width="110"><template slot-scope="scope"><el-button v-if="historyTaxKeys(scope.row).length" type="text" class="attachment-link" @click="openHistoryFiles(historyTaxKeys(scope.row))">{{ historyTaxKeys(scope.row).length > 1 ? `查看（${historyTaxKeys(scope.row).length}）` : '查看' }}</el-button><span v-else class="attachment-empty">无</span></template></el-table-column>
                    <el-table-column prop="auditStatusName" label="状态" min-width="100" />
                    <el-table-column prop="remark" label="备注" min-width="140" show-overflow-tooltip />
                </el-table>
            </div>
            <div class="history-footer">
                <strong>支出总计：{{ historySumLoading ? '计算中…' : historySum === null ? '计算失败' : '¥ ' + historySum }}</strong>
                <el-pagination background layout="total, prev, pager, next" :current-page="historyPage" :page-size="historyPageSize" :total="historyTotal" @current-change="changeHistoryPage" />
            </div>
        </el-dialog>
        <el-dialog class="view-dialog" :visible.sync="historyPreviewVisible" :close-on-click-modal="false" destroy-on-close append-to-body @close="closeHistoryPreview">
            <div slot="title"><span>附件预览</span><preview-download-button :url="historyPreviewUrl" :file-key="historyPreviewFiles[historyPreviewIndex]" :disabled="historyPreviewLoading" /></div>
            <div v-loading="historyPreviewLoading" class="history-preview-stage" :class="{ 'has-navigation': historyPreviewFiles.length > 1 }">
                <pdf-preview v-if="historyPreviewType === 'PDF'" :url="historyPreviewUrl" />
                <el-image v-else-if="historyPreviewType === 'IMAGE'" :src="historyPreviewUrl" :preview-src-list="[historyPreviewUrl]" fit="contain" />
                <div v-else-if="historyPreviewUrl" class="history-preview-message">该文件类型暂不支持预览，请下载查看</div>
            </div>
            <div v-if="historyPreviewFiles.length > 1" class="history-preview-navigation">
                <el-button icon="el-icon-arrow-left" :disabled="historyPreviewLoading || historyPreviewIndex === 0" @click="switchHistoryFile(-1)">上一张</el-button>
                <span>{{ historyPreviewIndex + 1 }} / {{ historyPreviewFiles.length }}</span>
                <el-button :disabled="historyPreviewLoading || historyPreviewIndex === historyPreviewFiles.length - 1" @click="switchHistoryFile(1)">下一张<i class="el-icon-arrow-right el-icon--right"></i></el-button>
            </div>
        </el-dialog>
         <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" :close-on-click-modal="false" :center="true" destroy-on-close append-to-body @close="closeDialog">
             <el-form :model="form" ref="form" :rules="rules">
                 <el-form-item label="项目：" prop="projectName">
                     <el-input v-model="form.projectName" clearable placeholder="请输入"></el-input>
                 </el-form-item>
                 <el-form-item label="部门：" prop="departmentName">
                     <el-input v-model="form.departmentName" clearable placeholder="请输入"></el-input>
                 </el-form-item>
                 <el-form-item label="客户：" prop="partAHeadName">
                     <el-input v-model="form.partAHeadName" clearable placeholder="请输入"></el-input>
                 </el-form-item>
                 <el-form-item label="项目负责人：" prop="partBHeadName">
                     <el-input v-model="form.partBHeadName" clearable placeholder="请输入"></el-input>
                 </el-form-item>

                 <el-form-item label="备注：">
                    <el-input v-model="form.remark" clearable placeholder="请输入"></el-input>
                 </el-form-item>
                 <template v-if="dialogTitle === '编辑项目'">
                     <el-alert class="contract-edit-tip" type="info" :closable="false" show-icon title="合同金额变更后，项目余额按新旧金额的差额增减；金额不变时余额不变。合同文件已上传显示已签，未上传显示未签；上传或移除文件不会改变余额。" />
                     <el-form-item label="合同凭证号："><el-input v-model="contractForm.voucherNo" clearable placeholder="请输入合同凭证号" /></el-form-item>
                     <el-form-item label="合同金额："><el-input-number v-model="contractForm.amount" :controls="false" :min="0" :precision="2" /></el-form-item>
                     <el-form-item label="合同日期："><el-date-picker v-model="contractForm.incomeDate" type="date" value-format="yyyy-MM-dd" placeholder="请选择日期" /></el-form-item>
                     <el-form-item label="合同备注："><el-input v-model="contractForm.remark" clearable placeholder="请输入" /></el-form-item>
                 </template>
                 <el-form-item label="合同文件：">
                    <business-upload-field
                      accept=".zip,.rar,.7z"
                      button-text="选择压缩文件"
                      :file-name="form.fileName"
                      :file-types="['zip', 'rar', '7z']"
                      :file-size="50"
                      tip-text="支持点击选择或拖拽压缩文件到此处上传"
                      @clear="clearProjectFile"
                      @success="handleProjectFileUploadSuccess"
                    />
                 </el-form-item>
             </el-form>
             <span slot="footer" class="dialog-footer">
                 <el-button @click="closeDialog">取 消</el-button>
                 <el-button type="primary" @click="sure">确 定</el-button>
             </span>
         </el-dialog>
         <el-dialog :title="viewTitle" class="view-dialog" :visible.sync="viewVisible" :close-on-click-modal="false" :center="true" destroy-on-close append-to-body @close="closeViewDialog">
            <div slot="title"><span>合同文件</span><preview-download-button :url="fileUrl" :file-key="''" :disabled="false" /></div>
      <pdf-preview v-if="fileType === 'PDF'" :url="fileUrl"></pdf-preview>
            <el-image v-else-if="fileType === 'IMAGE'" :src="fileUrl" :preview-src-list="[fileUrl]" fit="contain"></el-image>
         </el-dialog>
        <el-dialog title="审核" :visible.sync="incomeVisible" :close-on-click-modal="false" :center="true" destroy-on-close append-to-body @close="closeIncomeDialog">
            <el-form :model="incomeForm" ref="incomeForm" :rules="incomeRules">
                <el-form-item label="合同凭证号：" prop="voucherNo">
                    <el-input v-model="incomeForm.voucherNo" clearable placeholder="请输入"></el-input>
                </el-form-item>
                <el-form-item label="金额：" prop="amount">
                    <el-input-number :controls="false" v-model="incomeForm.amount"></el-input-number>
                </el-form-item>
                <el-form-item label="审核日期：">
                    <el-date-picker disabled v-model="incomeForm.incomeDate" type="date" placeholder="请选择时间" :clearable="false" value-format="yyyy-MM-dd"></el-date-picker>
                </el-form-item>
                <el-form-item label="备注：">
                    <el-input clearable v-model="incomeForm.remark" placeholder="请输入"></el-input>
                </el-form-item>
            </el-form>
            <span slot="footer" class="dialog-footer">
                 <el-button @click="closeIncomeDialog">取 消</el-button>
                 <el-button type="primary" @click="sureIncome">确 定</el-button>
             </span>
        </el-dialog>
        <el-dialog title="回款" :visible.sync="backVisible" :close-on-click-modal="false" :center="true" destroy-on-close append-to-body @close="closeBackDialog">
            <el-alert v-if="!backApiReady" title="年度回款接口暂不可用，请检查后端服务。" type="warning" :closable="false" show-icon />
            <el-form :model="backForm" ref="backForm" :rules="backRules">
                <el-form-item label="回款金额：" prop="backMoney">
                    <el-input-number :controls="false" v-model="backForm.backMoney"></el-input-number>
                </el-form-item>
                <el-form-item label="回款日期：" prop="backDate">
                    <el-date-picker v-model="backForm.backDate" type="date" value-format="yyyy-MM-dd" placeholder="请选择回款日期" />
                </el-form-item>
            </el-form>
            <span slot="footer" class="dialog-footer">
                <el-button @click="closeBackDialog">取 消</el-button>
                <el-button type="primary" :disabled="!backApiReady" :loading="backSubmitting" @click="sureBack">确 定</el-button>
            </span>
        </el-dialog>
    </div>
</template>

<script>
import {
    getProjectList,
    createProject,
    deleteProject,
    getProjectDetail,
    updateProjectWithContract,
    updateProjectStatus,
    checkFileUrl,
    incomeAmount,
    backMoney,
    getAnnualBackMoney,
    finishProject
} from '@/api/project'
import { getExpendList } from '@/api/expend'
import { formatAmount } from '@/utils/amount'
import BusinessUploadField from '@/components/BusinessUploadField'
import PdfPreview from '@/components/PdfPreview'
import PreviewDownloadButton from '@/components/PreviewDownloadButton'
import { downloadFile, getPreviewFileType } from '@/utils/filePreview'
import { mapGetters } from 'vuex'
export default {
    name: 'Project',
    components: { BusinessUploadField, PdfPreview, PreviewDownloadButton },
    data() {
        return {
            summaryYear: new Date().getFullYear().toString(), annualProjectTotal: null, annualExpendTotal: null, annualBackTotal: null, backApiReady: false, backSubmitting: false, annualRequestId: 0,
            historyPreviewVisible: false, historyPreviewLoading: false, historyPreviewFiles: [], historyPreviewIndex: 0, historyPreviewUrl: '', historyPreviewType: '', historyPreviewRequestId: 0,
            missingContractProjectIds: [],
            historyProject: null, historyContractKey: '', historySum: null, historySumLoading: false, historySumRequestId: 0,
            historyVisible: false, historyLoading: false, historyProjectId: '', historyProjectName: '', historyRows: [], historyPage: 1, historyPageSize: 10, historyTotal: 0, historyRequestId: 0,
            params: {
                projectName: '',
                startTime: '',
                endTime: ''
            },
            tableData: [],
            dialogVisible: false,
            dialogTitle: '新增项目',
            contractForm: { amount: null, voucherNo: '', incomeDate: '', remark: '' },
            projectSubmitting: false,
            form: {
                id: '',
                projectName: '',
                departmentName: '',
                partAHeadName: '',
                partBHeadName: '',
                remark: '',
                fileKey: '',
                fileName: ''
            },
            rules: {
                projectName: [{ required: true, message: '请输入项目', trigger: 'blur' }],
                departmentName: [{ required: true, message: '请输入部门', trigger: 'blur' }],
                partAHeadName: [{ required: true, message: '请输入客户', trigger: 'blur' }],
                partBHeadName: [{ required: true, message: '请输入项目负责人', trigger: 'blur' }],
            },
            searchDoneTime: new Date().getFullYear().toString(),
            statusFilter: null,
            statusTabs: [{ label: '全部', value: null }, { label: '已签', value: 1 }, { label: '未签', value: 0 }],
            statusParams: [
                { name: '未签', value: 0 },
                { name: '已签', value: 1 },
                { name: '结题', value: 2 }
            ],
            viewTitle: '',
            viewVisible: false,
            fileUrl: '',
            fileType: 'IMAGE',
            incomeVisible: false,
            incomeForm: {
                projectId: '',
                projectName: '',
                amount: 0,
                voucherNo: '',
                incomeDate: '',
                remark: ''
            },
            incomeRules: {
                voucherNo: [{ required: true, message: '请输入合同凭证号', trigger: 'blur' }],
                amount: [{ required: true, message: '请输入金额', trigger: 'blur' }]
            },
            isIncomeOk: false,
            backVisible: false,
            backForm: {
                id: '',
                backMoney: 0,
                backDate: ''
            },
            backRules: {
                backMoney: [{ required: true, message: '请输入回款金额', trigger: 'blur' }],
                backDate: [{ required: true, message: '请选择回款日期', trigger: 'change' }]
            }
        }
    },
    computed: {
        filteredTableData() {
            return this.statusFilter === null ? this.tableData : this.tableData.filter(row => Boolean(row.fileKey) === (this.statusFilter === 1))
        },
        ...mapGetters([
            'editable',
            'roles'
        ])
    },
    created() {
        this.loadAnnualSummary()
        if (!this.applyContractFilter()) this.getProjectList()
    },
    watch: {
        '$route.query.missingContractProjects'() { this.applyContractFilter() }
    },
    methods: {
        formatAmount,
        async loadAnnualSummary() {
            const requestId = ++this.annualRequestId
            const year = String(this.searchDoneTime)
            this.summaryYear = year
            this.annualProjectTotal = null
            this.annualExpendTotal = null
            this.annualBackTotal = null
            this.backApiReady = false
            const isCurrent = () => requestId === this.annualRequestId
            const projectTask = async () => {
                const { data } = await getProjectList({ startTime: year + '-01-01 00:00:00:000', endTime: year + '-12-31 23:59:59:999' })
                if (!Array.isArray(data)) throw new Error('项目数据格式异常')
                let cents = 0
                for (const project of data) {
                    const raw = project.incomeId && project.incomeId.amount
                    if (raw === null || raw === undefined || raw === '') continue
                    const value = Number(raw)
                    if (!Number.isFinite(value)) throw new Error('项目金额无效')
                    cents += Math.round(value * 100)
                }
                if (isCurrent()) this.annualProjectTotal = cents / 100
            }
            const expendTask = async () => {
                let pageNum = 1, count = 0, cents = 0
                while (isCurrent()) {
                    const { data } = await getExpendList({ pageNum, pageSize: 100 })
                    if (!isCurrent()) return
                    if (!data || !Array.isArray(data.data) || !data.pagination || !Number.isFinite(Number(data.pagination.total))) throw new Error('支出分页数据异常')
                    for (const row of data.data) {
                        const date = new Date(row.createTime)
                        if (!row.createTime || isNaN(date.getTime())) throw new Error('支出创建日期无效')
                        if (String(date.getFullYear()) !== year) continue
                        const value = Number(row.amount)
                        if (row.amount === null || row.amount === '' || !Number.isFinite(value)) throw new Error('支出金额无效')
                        cents += Math.round(value * 100)
                    }
                    count += data.data.length
                    if (count >= Number(data.pagination.total)) {
                        if (isCurrent()) this.annualExpendTotal = cents / 100
                        return
                    }
                    if (!data.data.length) throw new Error('支出分页不完整')
                    pageNum += 1
                }
            }
            const backTask = async () => {
                const result = await getAnnualBackMoney(year)
                const total = result.data && result.data.total
                if (total === null || total === undefined || total === '' || !Number.isFinite(Number(total))) throw new Error('回款统计数据异常')
                let cents = Math.round(Number(total) * 100)
                if (year === '2026') {
                    const { data } = await getProjectList({ startTime: '1900-01-01 00:00:00:000', endTime: '9998-12-31 23:59:59:999' })
                    if (!Array.isArray(data)) throw new Error('项目数据异常')
                    for (const project of data) {
                        if (!Array.isArray(project.backMoneyRecords)) throw new Error('回款明细不可用')
                        const cumulative = project.backMoney == null ? 0 : Number(project.backMoney)
                        if (!Number.isFinite(cumulative)) throw new Error('回款累计金额无效')
                        let recordedCents = 0
                        for (const record of project.backMoneyRecords) {
                            const amount = Number(record.amount)
                            if (record.amount == null || record.amount === '' || !Number.isFinite(amount)) throw new Error('回款明细金额无效')
                            recordedCents += Math.round(amount * 100)
                        }
                        cents += Math.round(cumulative * 100) - recordedCents
                    }
                }
                if (isCurrent()) { this.annualBackTotal = cents / 100; this.backApiReady = true }
            }
            await Promise.all([
                backTask().catch(() => { if (isCurrent()) this.$message.error('年度回款加载失败，请检查后端接口及回款明细') }),
                projectTask().catch(() => { if (isCurrent()) this.$message.error('年度项目总额加载失败') }),
                expendTask().catch(() => { if (isCurrent()) this.$message.error('年度花费加载失败') })
            ])
        },
        applyContractFilter() {
            const ids = this.$route.query.missingContractProjects
            if (!ids || typeof ids !== 'string') return false
            this.missingContractProjectIds = ids.split(',').filter(Boolean)
            this.params.projectName = ''
            this.getProjectList()
            return true
        },
        clearContractFilter() {
            this.missingContractProjectIds = []
            const query = { ...this.$route.query }
            delete query.missingContractProjects
            this.$router.replace({ path: this.$route.path, query })
            this.search()
        },
        historyTaxKeys(row) {
            const keys = Array.isArray(row.taxFileKeys) ? row.taxFileKeys.filter(Boolean) : []
            if (row.taxFileKey && !keys.includes(row.taxFileKey)) keys.push(row.taxFileKey)
            return keys
        },
        openHistoryFiles(keys) {
            this.historyPreviewFiles = keys.filter(Boolean)
            if (!this.historyPreviewFiles.length) return
            this.historyPreviewIndex = 0
            this.historyPreviewVisible = true
            this.loadHistoryFile()
        },
        switchHistoryFile(step) {
            const index = this.historyPreviewIndex + step
            if (index < 0 || index >= this.historyPreviewFiles.length) return
            this.historyPreviewIndex = index
            this.loadHistoryFile()
        },
        async loadHistoryFile() {
            const requestId = ++this.historyPreviewRequestId
            const key = this.historyPreviewFiles[this.historyPreviewIndex]
            this.historyPreviewLoading = true
            this.historyPreviewUrl = ''
            this.historyPreviewType = ''
            try {
                const { data } = await checkFileUrl(key)
                if (requestId !== this.historyPreviewRequestId) return
                this.historyPreviewUrl = data.url
                this.historyPreviewType = getPreviewFileType(key, data.url)
            } catch (error) {
                if (requestId === this.historyPreviewRequestId) this.$message.error('附件加载失败，请重试')
            } finally {
                if (requestId === this.historyPreviewRequestId) this.historyPreviewLoading = false
            }
        },
        closeHistoryPreview() {
            this.historyPreviewRequestId += 1
            this.historyPreviewVisible = false
            this.historyPreviewLoading = false
            this.historyPreviewFiles = []
            this.historyPreviewUrl = ''
            this.historyPreviewType = ''
        },
        openExpendHistory(row) {
            this.historyProject = row
            this.historyProjectId = row._id
            this.historyProjectName = row.projectName
            this.historyContractKey = row.fileKey || ''
            this.historySum = null
            this.loadHistorySum(row._id)
            this.historyPage = 1
            this.historyRows = []
            this.historyTotal = 0
            this.historyVisible = true
            this.loadExpendHistory()
        },
        closeExpendHistory() {
            this.closeHistoryPreview()
            this.historySumRequestId += 1
            this.historySumLoading = false
            this.historyRequestId += 1
            this.historyLoading = false
            this.historyRows = []
        },
        changeHistoryPage(page) {
            this.historyPage = page
            this.loadExpendHistory()
        },
        async loadExpendHistory() {
            const requestId = ++this.historyRequestId
            this.historyLoading = true
            this.historyRows = []
            try {
                const { data } = await getExpendList({ projectId: this.historyProjectId, pageNum: this.historyPage, pageSize: this.historyPageSize })
                if (requestId !== this.historyRequestId) return
                this.historyRows = data.data
                this.historyTotal = data.pagination.total
            } catch (error) {
                if (requestId === this.historyRequestId) this.$message.error('历史支出加载失败，请关闭后重试')
            } finally {
                if (requestId === this.historyRequestId) this.historyLoading = false
            }
        },
        async loadHistorySum(projectId) {
            const requestId = ++this.historySumRequestId
            this.historySumLoading = true
            let pageNum = 1
            let count = 0
            let cents = 0
            try {
                while (requestId === this.historySumRequestId) {
                    const { data } = await getExpendList({ projectId, pageNum, pageSize: 100 })
                    if (requestId !== this.historySumRequestId) return
                    if (!data || !Array.isArray(data.data) || !data.pagination || !Number.isFinite(Number(data.pagination.total))) throw new Error('无效的分页数据')
                    for (const row of data.data) {
                        const amount = Number(row.amount)
                        if (row.amount === null || row.amount === '' || !Number.isFinite(amount)) throw new Error('无效的支出金额')
                        cents += Math.round(amount * 100)
                    }
                    count += data.data.length
                    if (count >= Number(data.pagination.total)) {
                        this.historySum = (cents / 100).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                        return
                    }
                    if (!data.data.length) throw new Error('支出分页不完整')
                    pageNum += 1
                }
            } catch (error) {
                if (requestId === this.historySumRequestId) this.$message.error('支出总计计算失败，请重新打开弹窗')
            } finally {
                if (requestId === this.historySumRequestId) this.historySumLoading = false
            }
        },
        formatHistoryTime(value) {
            if (!value) return '--'
            const date = new Date(value)
            return isNaN(date.getTime()) ? value : date.toLocaleString('zh-CN', { hour12: false })
        },
        backMoney(id) {
            const today = new Date()
            this.backForm.backDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
            this.backVisible = true
            this.backForm.id = id
        },
        closeBackDialog() {
            this.backVisible = false
            this.backForm = {
                id: '',
                backMoney: 0,
                backDate: ''
            }
        },
        sureBack() {
            this.$refs.backForm.validate(async (valid) => {
                if (valid) {
                    if (this.backSubmitting || !this.backApiReady) return
                    this.backSubmitting = true
                    try {
                        await backMoney({ ...this.backForm })
                        this.$message.success('回款成功')
                        this.closeBackDialog()
                        this.getProjectList()
                        this.loadAnnualSummary()
                    } finally {
                        this.backSubmitting = false
                    }
                }
            })
        },
        async finishProject(id) {
            this.$confirm('确认项目已结题？？', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }).then(async () => {
                await finishProject(id)
                this.$message.success('结题成功')
                this.getProjectList()
            })
        },
        openIncome(row) {
            this.incomeForm.projectId = row._id
            this.incomeForm.projectName = row.projectName
            this.isIncomeOk = !!row.incomeId
            this.incomeForm.remark = row.incomeId && row.incomeId.remark || ''
            this.incomeForm.amount = row.incomeId && row.incomeId.amount || 0
            this.incomeForm.voucherNo = row.incomeId && row.incomeId.voucherNo || ''
            this.incomeForm.incomeDate = row.incomeId && row.incomeId.incomeDate || new Date()
            this.incomeVisible = true
        },
        sureIncome() {
            this.$refs.incomeForm.validate(async valid => {
                if (valid) {
                    await incomeAmount(this.incomeForm)
                    this.$message.success('审核成功')
                    this.closeIncomeDialog()
                    this.getProjectList()
                }
            })
        },
        closeIncomeDialog() {
            this.incomeVisible = false
        },
        async checkFile(key) {
            const { data } = await checkFileUrl(key)
            this.fileUrl = data.url
            const fileType = getPreviewFileType(key, data.url)

            if (fileType === 'PDF' || fileType === 'IMAGE') {
                this.fileType = fileType
                this.viewTitle = '合同文件'
                this.viewVisible = true
                return
            }

            this.$confirm('该文件类型暂不支持预览，是否下载查看？', '提示', {
                confirmButtonText: '下载',
                cancelButtonText: '取消',
                type: 'warning'
            }).then(() => {
                downloadFile(this.fileUrl, '合同文件')
            }).catch(() => {})
        },
        closeViewDialog(){
            this.viewVisible = false
            this.fileUrl = ''
        },
        async changeStatus(id, e) {
            const obj = {
                id,
                status: e
            }
            await updateProjectStatus(obj)
            this.$message.success('状态修改成功')
            this.getProjectList()
        },
        clearProjectFile() {
            this.$set(this.form, 'fileName', '')
            this.$set(this.form, 'fileKey', '')
        },
        handleProjectFileUploadSuccess(data) {
            this.$set(this.form, 'fileName', data.originalName)
            this.$set(this.form, 'fileKey', data.objectKey)
        },
        search() {
            this.loadAnnualSummary()
            this.getProjectList()
        },
        addProject() {
            this.dialogTitle = '新增项目'
            this.dialogVisible = true
        },
        async getProjectList() {
            const startTime = this.missingContractProjectIds.length ? '2021-01-01 00:00:00:000' : this.searchDoneTime + '-01-01 00:00:00:000'
            const endTime = this.missingContractProjectIds.length ? '2100-12-31 23:59:59:999' : this.searchDoneTime + '-12-31 23:59:59:999'
            this.params.startTime = startTime
            this.params.endTime = endTime
            const { data } = await getProjectList(this.params)
            this.tableData = this.missingContractProjectIds.length ? data.filter(row => this.missingContractProjectIds.includes(String(row._id)) && !row.fileKey) : data
        },
        closeDialog() {
            this.form = {
                id: '',
                projectName: '',
                departmentName: '',
                partAHeadName: '',
                partBHeadName: '',
                remark: ''
            }
            this.dialogVisible = false
            this.contractForm = { amount: null, voucherNo: '', incomeDate: '', remark: '' }
        },
        sure() {
            this.$refs.form.validate(async v => {
                if (v && !this.projectSubmitting) {
                    const obj = JSON.parse(JSON.stringify(this.form))
                    this.projectSubmitting = true
                    try {
                    if (this.dialogTitle === '新增项目') {
                        delete obj.id
                        delete obj.fileName
                        delete obj.fileKey
                        await createProject(obj)
                        this.$message.success('新增项目成功')
                    } else {
                        const contract = this.contractForm
                        if (contract.amount === null && (contract.voucherNo || contract.incomeDate || contract.remark)) {
                            this.$message.error('请填写合同金额')
                            return
                        }
                        if (contract.amount !== null && (!contract.voucherNo.trim() || !contract.incomeDate)) {
                            this.$message.error('请填写合同凭证号和合同日期')
                            return
                        }
                        const result = await updateProjectWithContract({ ...obj, contract: contract.amount === null ? null : { ...contract } })
                        if (!result.data || result.data.contractUpdateVersion !== 1) {
                            this.$message.error('服务端尚未支持合同信息安全保存，请先升级服务端')
                            return
                        }
                        this.$message.success('编辑项目成功')
                    }
                    this.closeDialog()
                    this.getProjectList()
                    this.loadAnnualSummary()
                    } finally { this.projectSubmitting = false }
                }
            })
        },
        deleteProject(id) {
            this.$confirm('删除项目后不能恢复，是否继续？', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'error'
            }).then(async () => {
                await deleteProject(id)
                this.$message.success('删除成功')
                this.getProjectList()
            })
        },
        async editProject(row) {
            const id = row._id
            const { data } = await getProjectDetail(id)
            const income = data.incomeId && typeof data.incomeId === 'object' ? data.incomeId : row.incomeId
            if (data.incomeId && (!income || typeof income !== 'object')) {
                this.$message.error('合同信息未加载，暂无法编辑，请升级项目详情接口')
                return
            }
            this.contractForm = { amount: income && income.amount != null ? income.amount : null, voucherNo: income && income.voucherNo || '', incomeDate: income && income.incomeDate ? String(income.incomeDate).slice(0, 10) : '', remark: income && income.remark || '' }
            this.form = {
                id,
                projectName: data.projectName || '',
                departmentName: data.departmentName || '',
                partAHeadName: data.partAHeadName || '',
                partBHeadName: data.partBHeadName || '',
                remark: data.remark || '',
                fileName: data.fileName || (data.fileKey ? String(data.fileKey).split('/').pop() : ''),
                fileKey: data.fileKey || ''
            }
            this.dialogTitle = '编辑项目'
            this.dialogVisible = true
        }
    }
}
</script>

<style lang="scss" scoped>
.project-workspace { display: flex; gap: 20px; flex: 1; min-width: 0; min-height: 0; }
.project-results { flex: 1; min-width: 0; min-height: 0; display: flex; flex-direction: column; }
.project-workspace .annual-summary { width: 240px; flex: none; overflow-y: auto; display: flex; flex-direction: column; gap: 0; margin: 0; padding: 8px 16px; border: 1px solid var(--crt-border, #e4eaf2); border-radius: 16px; background: #fff; }
.project-workspace .annual-summary__item { flex: none; text-align: center; padding: 28px 0; border: 0; border-radius: 0; background: transparent; }
.project-workspace .annual-summary__item + .annual-summary__item { border-top: 1px solid #edf1f7; }
@media (max-width: 1000px) { .project-workspace { flex-direction: column; } .project-workspace .annual-summary { width: 100%; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); } }
.contract-edit-tip { margin-bottom: 18px; }
.annual-summary__title { width: fit-content; align-self: flex-start; justify-self: start; flex: none; grid-column: 1 / -1; margin: 0; padding: 16px 0 6px; border-bottom: 4px solid #409eff; color: #303e56; font-size: 17px; font-weight: 600; text-align: left; }
.project-status-filter { flex: none; margin-bottom: 14px; border-bottom: 2px solid #e4e7ed; }
.project-status-tabs { position: relative; display: inline-flex; }
.project-status-tabs button { width: 88px; height: 42px; border: 0; background: #eef5ff; color: #303133; cursor: pointer; font-size: 14px; transition: color .25s, background-color .25s; }
.project-status-tabs button:hover, .project-status-tabs button.active { color: #409eff; }
.project-status-tabs button.active { background: #c6e2ff; }
.project-status-tabs button.signed { background: #e8f5e9; color: #276438; }
.project-status-tabs button.signed.active { background: #a5d6a7; color: #174d27; }
.project-status-tabs button.unsigned { background: #fff8d9; color: #806000; }
.project-status-tabs button.unsigned.active { background: #f5d66f; color: #604600; }
.project-status-tabs button:focus-visible { outline: 2px solid #409eff; outline-offset: -3px; }
.project-status-indicator { position: absolute; bottom: -2px; left: 0; width: 88px; height: 2px; background: #409eff; transition: transform .3s ease; }
.annual-summary { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; margin: 0 0 14px; }
.annual-summary__item { padding: 14px 18px; border: 1px solid var(--crt-border, #e4eaf2); border-radius: 12px; background: #fff; display: flex; flex-direction: column; gap: 8px; }
.annual-summary__item span { font-size: 13px; color: #7a8798; }
.annual-summary__item strong { font-size: 20px; color: #303e56; overflow-wrap: anywhere; }
@media (max-width: 1000px) {
  .project-workspace .annual-summary__item + .annual-summary__item { border-top: 0; }
  .project-workspace .annual-summary__item:nth-of-type(n + 3) { border-top: 1px solid #edf1f7; }
  .project-workspace .annual-summary__item:nth-of-type(even) { border-left: 1px solid #edf1f7; }
}

.history-dialog-wrapper ::v-deep .history-dialog {
  max-width: 1800px;
  height: calc(100vh - 32px);
  margin-top: 16px !important;
  margin-bottom: 16px;
  display: flex;
  flex-direction: column;
  .el-dialog__body { flex: 1; min-height: 0; display: flex; flex-direction: column; padding: 16px 20px 20px; }
  .el-table .cell { padding-left: 6px; padding-right: 6px; overflow-wrap: anywhere; }
}
.history-contract { margin-bottom: 10px; color: #606266; }
.project-detail-summary { flex-shrink: 0; max-height: 30vh; overflow: auto; padding: 14px 16px; margin-bottom: 12px; background: #f5f8fc; border-radius: 8px; }
.project-detail-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px 20px; overflow-wrap: anywhere; }
.project-detail-summary b { font-weight: 500; color: #606266; }
.project-detail-remark { margin-top: 10px; white-space: pre-wrap; overflow-wrap: anywhere; }
.project-detail-actions { margin-top: 12px; }
@media (max-width: 768px) { .project-detail-grid { grid-template-columns: 1fr; } }
.history-table-wrap { flex: 1; min-height: 0; }
.history-table-wrap .el-table { height: 100% !important; }
.history-footer { flex: none; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; margin-top: 12px; }
.history-footer strong { color: #303133; }
.attachment-link { color: #67C23A; }
.attachment-empty { color: #ed5565; }
.history-preview-stage { height: 100%; }
.history-preview-stage.has-navigation { height: calc(100% - 52px); }
.history-preview-message { padding: 30px; text-align: center; color: #909399; }
.history-preview-navigation { height: 52px; display: flex; align-items: center; justify-content: center; gap: 20px; }

.app-container {
  display: flex;
  flex-direction: column;
  min-height: 100%;

  .list-top {
    .search-item {
      .search-label {
        min-width: 58px;
      }

      .el-input,
      .el-select,
      .el-date-editor {
        flex: 1;
      }
    }
  }

  .list-box {
    flex: 1;
    display: flex;
    min-height: 0;

    .el-table {
      flex: 1;

      min-height: 0;
    }
  }
}

.el-dialog__wrapper ::v-deep .el-dialog {
  .el-form-item {
    display: flex;
    align-items: center;
    margin-bottom: 18px;

    .el-form-item__label {
      width: 124px;
      padding-top: 0;
      display: flex;
      align-items: center;
      justify-content: flex-end;
      text-align: right;
    }

    .el-form-item__content {
      width: calc(100% - 124px);

      .el-input-number {
        width: 100%;

        .el-input__inner {
          width: 100%;
          text-align: left;
        }
      }
    }
  }
}

.el-dialog__wrapper.view-dialog {
  ::v-deep .el-dialog {
    width: min(1080px, calc(100vw - 32px));
    height: calc(100vh - 16px);
    margin-top: 8px !important;
    margin-bottom: 8px;

    .el-dialog__body {
      height: calc(100% - 74px);

      .el-image,
      .pdf-preview {
        width: 100%;
        height: 100%;
      }
    }
  }
}

@media (max-width: 900px) {
  .el-dialog__wrapper ::v-deep .el-dialog {
    width: calc(100vw - 32px) !important;
  }
}
</style>
