<template>
    <div class="app-container">
        <query-panel>
<div class="list-top">
            <div class="search-item date-search-item">
                <span class="search-label">支出日期：</span>
                <el-date-picker
                    v-model="timeData"
                    type="daterange"
                    align="right"
                    unlink-panels
                    value-format="yyyy-MM-dd"
                    range-separator="至"
                    start-placeholder="开始日期"
                    end-placeholder="结束日期"
                    :picker-options="pickerOptions">
                </el-date-picker>
            </div>
            <div class="search-item project-search-item">
                <span class="search-label">项目：</span>
                <el-select v-model="params.projectId" clearable placeholder="请选择项目">
                    <el-option
                        v-for="item in projectList"
                        :key="item._id"
                        :label="item.projectName"
                        :value="item._id"
                    ></el-option>
                </el-select>
            </div>
            <div class="search-item source-search-item">
                <span class="search-label">支出来源：</span>
                <el-checkbox-group v-model="params.sourceId" class="source-checkbox-group">
                    <el-checkbox v-for="item in sourceList" :key="item.id" :label="item.id">{{ item.sourceName }}</el-checkbox>
                </el-checkbox-group>
            </div>
            <div class="search-item invoice-search-item">
                <span class="search-label">发票状态：</span>
                <el-radio-group v-model="params.invoiceStatus" class="invoice-radio-group">
                    <el-radio label="">全部</el-radio>
                    <el-radio label="has">有</el-radio>
                    <el-radio label="none">无</el-radio>
                </el-radio-group>
            </div>
            <div v-if="roles.indexOf('DEFAULT_AUDIT') > -1" class="search-item audit-user-item">
                <span class="search-label">审批人：</span>
                <el-radio-group v-model="params.wishAuditUser">
                    <el-radio v-for="(item, index) in wishAuditArr" :key="index" :label="item.id">{{ item.name }}</el-radio>
                </el-radio-group>
            </div>
            <el-button type="primary" style="width: 104px;" @click="search">查询</el-button>
            <el-button style="width: 104px;" @click="addExpend">新增支出</el-button>
        </div>
</query-panel>
        <el-alert v-if="missingInvoiceMode" title="当前仅显示本人创建且未上传发票的支出" type="warning" :closable="false" show-icon>
            <el-button type="text" @click="clearMissingInvoiceFilter">解除筛选</el-button>
        </el-alert>
        <el-dialog title="提示" :visible.sync="invoiceReminderVisible" width="420px" :close-on-click-modal="false" append-to-body>
            <div class="reminder-row"><span>未上传发票：{{ missingInvoiceCount }} 条</span><el-button type="primary" size="mini" :disabled="!missingInvoiceCount" @click="handleMissingInvoices">去处理</el-button></div>
            <div class="reminder-row"><span>有项目未上传合同：{{ missingContractIds.length }} 个</span><el-button type="primary" size="mini" :disabled="!missingContractIds.length" @click="handleMissingContracts">去处理</el-button></div>
            <span slot="footer">
                <el-button @click="invoiceReminderVisible = false">已知晓</el-button>
            </span>
        </el-dialog>
        <div class="list-box">
            <el-table
                :data="tableData"
                height="100%"
                stripe
            >
                <el-table-column
                    prop="projectName"
                    show-overflow-tooltip
                    align="center"
                    label="项目"
                    min-width="140"
                ></el-table-column>
                <el-table-column
                    label="创建人"
                    align="center"
                    prop="createUser"
                    show-overflow-tooltip
                >
                    <template slot-scope="scope">
                        <span>{{ scope.row.createUser.userName }}</span>
                    </template>
                </el-table-column>
                <el-table-column
                    label="创建时间"
                    align="center"
                    prop="createTime"
                    min-width="120"
                >
                    <template slot-scope="scope">
                        <span>{{ handleTimeView(scope.row.createTime) }}</span>
                    </template>
                </el-table-column>
<!--                <el-table-column-->
<!--                    label="支出日期"-->
<!--                    align="center"-->
<!--                    prop="expendDate"-->
<!--                >-->
<!--                    <template slot-scope="scope">-->
<!--                        <span>{{ handleDateView(scope.row.expendDate) }}</span>-->
<!--                    </template>-->
<!--                </el-table-column>-->
                <el-table-column
                    label="支出金额"
                    align="center"
                    prop="amount"
                ><template slot-scope="scope">{{ formatAmount(scope.row.amount) }}</template></el-table-column>
                <el-table-column
                    label="支出类别"
                    align="center"
                    prop="expendTypeName"
                ></el-table-column>
                <el-table-column
                    label="支出来源"
                    align="center"
                >
                    <template slot-scope="scope">
                        <span :class="['source-badge', `source-badge-${scope.row.sourceId}`]">{{ scope.row.sourceName }}</span>
                    </template>
                </el-table-column>
                <el-table-column
                    label="结算方式"
                    align="center"
                    prop="settlementTypeName"
                ></el-table-column>
                <el-table-column
                    label="凭证附件"
                    align="center"
                >
                    <template slot-scope="scope">
                        <span v-if="!scope.row.fileKey" style="color: #ed5565;">无</span>
                        <el-button type="text" v-if="scope.row.fileKey" style="color: #67C23A;" @click="openAttachment(scope.row, 'file')">查看</el-button>
                    </template>
                </el-table-column>
                <el-table-column
                    label="回单附件"
                    align="center"
                >
                    <template slot-scope="scope">
                        <span v-if="!scope.row.backFileKey" style="color: #ed5565;">无</span>
                        <el-button type="text" v-if="scope.row.backFileKey" style="color: #67C23A;" @click="openAttachment(scope.row, 'pay')">查看</el-button>
                    </template>
                </el-table-column>
                <el-table-column
                    label="发票附件"
                    align="center"
                    min-width="120"
                >
                    <template slot-scope="scope">
                        <span v-if="!getTaxFileKeys(scope.row).length" style="color: #ed5565;">无</span>
                        <div v-else class="invoice-file-links">
                            <el-button
                              type="text"
                              style="color: #67C23A;"
                              @click="openAttachment(scope.row, 'tax')"
                            >{{ getTaxFileKeys(scope.row).length > 1 ? `查看（${getTaxFileKeys(scope.row).length}）` : '查看' }}</el-button>
                        </div>
                    </template>
                </el-table-column>
                <el-table-column
                    label="状态"
                    align="center"
                >
                    <template slot-scope="scope">
                        <span :class="['audit-status-badge', `audit-status-${scope.row.auditStatus}`]">
                            {{ scope.row.auditStatusName }}
                        </span>
                    </template>
                </el-table-column>
                <el-table-column
                    label="审批人"
                    align="center"
                    prop="auditUserName"
                    show-overflow-tooltip
                ></el-table-column>
                <el-table-column
                    label="审批时间"
                    align="center"
                    prop="auditTime"
                    min-width="120"
                >
                    <template slot-scope="scope">
                        <span>{{ handleTimeView(scope.row.auditTime) }}</span>
                    </template>
                </el-table-column>
                <el-table-column
                    label="备注"
                    align="center"
                    prop="remark"
                    show-overflow-tooltip
                ></el-table-column>
                <el-table-column
                    label="操作"
                    align="center"
                    min-width="140"
                >
                    <template slot-scope="scope">
                        <el-button type="text" v-if="roles.indexOf('DEFAULT_AUDIT') > -1 && userId === scope.row.wishAuditUser" :disabled="scope.row.auditStatus !== 0" @click="audit(scope.row)">审批</el-button>
                        <el-button type="text" v-if="roles.indexOf('DEFAULT_AUDIT') > -1" :disabled="scope.row.auditStatus !== 1" @click="makePayment(scope.row)">打款</el-button>
                        <el-button type="text" style="color: #67C23A;" @click="addTax(scope.row._id)">添加发票</el-button>
                        <el-button type="text" @click="addRemark(scope.row._id, scope.row.remark)">备注</el-button>
                        <el-button type="text" style="color: #F56C6C;" @click="deleteExpend(scope.row._id)">删除</el-button>
                    </template>
                </el-table-column>
            </el-table>
        </div>
        <div class="page-box" style="text-align: center">
            <el-pagination
                background
                layout="total, sizes, prev, pager, next, jumper"
                @size-change="handleSizeChange"
                @current-change="handleCurrentChange"
                :page-size.sync="pageParams.pageSize"
                :page-sizes="[10, 20, 30, 40, 50]"
                :current-page.sync="pageParams.pageNum"
                :total="total"
            ></el-pagination>
        </div>
        <el-dialog title="创建支出" :visible.sync="dialogVisible" :close-on-click-modal="false" :center="true" destroy-on-close append-to-body @close="closeDialog">
            <el-form :model="form" ref="form" :rules="rules">
                <el-form-item label="项目：" prop="projectId">
                    <el-select v-model="form.projectId" clearable placeholder="请选择">
                        <el-option
                            v-for="item in projectList"
                            :key="item._id"
                            :label="item.projectName"
                            :value="item._id"
                        ></el-option>
                    </el-select>
                </el-form-item>
                <el-form-item label="支出金额：" prop="amount">
                    <el-input-number :controls="false" v-model="form.amount"></el-input-number>
                </el-form-item>
                <el-form-item label="支出类别：" prop="expendType">
                    <el-select v-model="form.expendType" clearable placeholder="请选择">
                        <el-option
                            v-for="item in expendTypeList"
                            :key="item.id"
                            :label="item.value"
                            :value="item.id"
                        ></el-option>
                    </el-select>
                </el-form-item>
                <el-form-item label="支出来源：" prop="sourceId">
                    <el-select v-model="form.sourceId" clearable placeholder="请选择">
                        <el-option
                            v-for="item in sourceList"
                            :key="item.id"
                            :label="item.sourceName"
                            :value="item.id"
                        ></el-option>
                    </el-select>
                </el-form-item>
                <el-form-item label="结算方式：" prop="expendType">
                    <el-select v-model="form.settlementType" clearable placeholder="请选择">
                        <el-option
                            v-for="item in settlementTypes"
                            :key="item.id"
                            :label="item.name"
                            :value="item.id"
                        ></el-option>
                    </el-select>
                </el-form-item>
                <el-form-item label="支出日期：" prop="expendDate">
                    <el-date-picker v-model="form.expendDate" disabled type="date" placeholder="请选择支出时间" value-format="yyyy-MM-dd"></el-date-picker>
                </el-form-item>
                <el-form-item label="审核人：" prop="wishAuditUser">
                    <el-select v-model="form.wishAuditUser" placeholder="请选择">
                        <el-option
                            v-for="item in userList"
                            :key="item._id"
                            :label="item.userName"
                            :value="item._id"
                        ></el-option>
                    </el-select>
                </el-form-item>
                <el-form-item label="备注：">
                    <el-input clearable v-model="form.remark" placeholder="请输入"></el-input>
                </el-form-item>
                <el-form-item label="附件凭证：" prop="fileKey">
                    <business-upload-field
                      accept="image/*,application/pdf"
                      button-text="选择附件凭证"
                      :file-name="form.fileName"
                      :file-types="['image/*', 'application/pdf']"
                      :file-size="20"
                      tip-text="支持点击选择或拖拽图片、PDF到此处上传"
                      @clear="clearBusinessFile('file')"
                      @success="handleBusinessFileUploadSuccess('file', $event)"
                    />
                </el-form-item>
            </el-form>
            <span slot="footer" class="dialog-footer">
                 <el-button @click="closeDialog">取 消</el-button>
                 <el-button :disabled="!form.fileKey" @click="previewUploaded([form.fileKey])">预览</el-button>
                 <el-button type="primary" @click="sure">确 定</el-button>
             </span>
        </el-dialog>
        <el-dialog title="添加发票" :visible.sync="taxVisible" :close-on-click-modal="false" :center="true" destroy-on-close append-to-body @close="closeTaxDialog">
            <el-form :model="taxForm" ref="taxForm" :rules="taxRules">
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
                      @clear="clearBusinessFile('tax')"
                      @remove="removeTaxFile"
                      @success="handleBusinessFileUploadSuccess('tax', $event)"
                    />
                </el-form-item>
                <el-form-item label="开票日期：" prop="invoiceDate">
                    <el-date-picker
                      v-model="taxForm.invoiceDate"
                      type="date"
                      placeholder="请选择开票日期"
                      value-format="yyyy-MM-dd"
                    ></el-date-picker>
                </el-form-item>
            </el-form>
            <div class="tax-dialog-tip">请选择发票文件内的开票日期</div>
            <span slot="footer" class="dialog-footer">
                 <el-button @click="closeTaxDialog">取 消</el-button>
                 <el-button :disabled="!taxForm.taxFileKeys.length" @click="previewUploaded(taxForm.taxFileKeys)">预览</el-button>
                 <el-button type="primary" @click="sureAddTax">确 定</el-button>
             </span>
        </el-dialog>
        <el-dialog title="附件凭证" class="view-dialog" :visible.sync="viewVisible" :close-on-click-modal="false" :center="true" destroy-on-close append-to-body @close="closeViewDialog">
            <div slot="title"><span>附件预览</span><preview-download-button :url="fileUrl" :file-key="previewFiles[previewIndex]" :disabled="previewLoading" /><el-button v-if="replaceTarget" type="primary" size="mini" :disabled="previewLoading" @click="openReplacement">重新上传</el-button></div>
      <div v-loading="previewLoading" :class="['preview-stage', { 'has-navigation': previewFiles.length > 1 }]">
                <pdf-preview v-if="fileType === 'PDF'" :url="fileUrl"></pdf-preview>
                <el-image v-else-if="fileType === 'IMAGE'" :src="fileUrl" :preview-src-list="[fileUrl]" fit="contain"></el-image>
            </div>
            <div v-if="previewFiles.length > 1" class="preview-navigation">
                <el-button icon="el-icon-arrow-left" :disabled="previewLoading || previewIndex === 0" @click="switchPreview(-1)">上一张</el-button>
                <span>{{ previewIndex + 1 }} / {{ previewFiles.length }}</span>
                <el-button :disabled="previewLoading || previewIndex === previewFiles.length - 1" @click="switchPreview(1)">下一张<i class="el-icon-arrow-right el-icon--right"></i></el-button>
            </div>
        </el-dialog>
        <el-dialog title="重新上传附件" :visible.sync="replaceVisible" :close-on-click-modal="false" :close-on-press-escape="!replacementSubmitting" :show-close="!replacementSubmitting" append-to-body destroy-on-close @closed="clearReplacement">
            <el-upload ref="replacementUpload" drag action="#" :auto-upload="false" :limit="1" :disabled="replacementSubmitting" :on-change="handleReplacementChange" :on-remove="clearReplacement" accept="image/*,application/pdf">
                <i class="el-icon-upload"></i><div class="el-upload__text">将文件拖到此处，或<em>点击选择文件</em></div>
                <div slot="tip" class="el-upload__tip">支持图片和 PDF；将替换当前预览的附件。</div>
            </el-upload>
            <span slot="footer"><el-button :disabled="replacementSubmitting" @click="replaceVisible = false">取消</el-button><el-button :disabled="!replacementFile || replacementSubmitting" @click="previewLocalReplacement">预览</el-button><el-button type="primary" :disabled="!replacementFile" :loading="replacementSubmitting" @click="submitReplacement">保存替换</el-button></span>
        </el-dialog>
        <el-dialog title="文件预览" class="view-dialog" :visible.sync="localPreviewVisible" append-to-body destroy-on-close @closed="closeLocalPreview">
            <pdf-preview v-if="localPreviewType === 'PDF'" :url="localPreviewUrl" />
            <el-image v-else-if="localPreviewUrl" :src="localPreviewUrl" fit="contain" />
        </el-dialog>
        <el-dialog title="打款" :visible.sync="payVisible" :close-on-click-modal="false" :center="true" destroy-on-close append-to-body @close="closePayDialog">
            <div class="pay-tips">
                {{ `项目：${payTip.projectName}，支出：${formatAmount(payTip.amount)}，请查看凭证确认后打款并上传回单` }}
            </div>
            <el-form :model="payForm" ref="payForm" :rules="payRules">
                <el-form-item label="回单：" prop="backFileKey">
                    <business-upload-field
                      accept="image/*,application/pdf"
                      button-text="选择回单文件"
                      :file-name="payForm.payFileName"
                      :file-types="['image/*', 'application/pdf']"
                      :file-size="20"
                      tip-text="支持点击选择或拖拽图片、PDF到此处上传"
                      @clear="clearBusinessFile('pay')"
                      @success="handleBusinessFileUploadSuccess('pay', $event)"
                    />
                </el-form-item>
            </el-form>
            <span slot="footer" class="dialog-footer">
                 <el-button @click="closePayDialog">取 消</el-button>
                 <el-button :disabled="!payForm.backFileKey" @click="previewUploaded([payForm.backFileKey])">预览</el-button>
                 <el-button type="primary" @click="sureAddPayBack">确 定</el-button>
             </span>
        </el-dialog>
        <el-dialog title="备注" :visible.sync="remarkVisible" :close-on-click-modal="false" :center="true" destroy-on-close append-to-body @close="closeRemarkDialog">
            <el-form :model="remarkForm" ref="remarkForm" :rules="remarkRules">
                <el-form-item label="备注：" prop="remark">
                    <el-input type="textarea" v-model="remarkForm.remark" clearable placeholder="请输入"></el-input>
                </el-form-item>
                <el-form-item label="支出来源：" prop="sourceId">
                    <el-select v-model="remarkForm.sourceId" clearable placeholder="请选择">
                        <el-option
                            v-for="item in sourceList"
                            :key="item.id"
                            :label="item.sourceName"
                            :value="item.id"
                        ></el-option>
                    </el-select>
                </el-form-item>
                <el-form-item label="结算方式：" prop="expendType">
                    <el-select v-model="remarkForm.settlementType" clearable placeholder="请选择">
                        <el-option
                            v-for="item in settlementTypes"
                            :key="item.id"
                            :label="item.name"
                            :value="item.id"
                        ></el-option>
                    </el-select>
                </el-form-item>
            </el-form>
            <span slot="footer" class="dialog-footer">
                 <el-button @click="closeRemarkDialog">取 消</el-button>
                 <el-button type="primary" @click="sureAddRemark">确 定</el-button>
             </span>
        </el-dialog>
    </div>
</template>

<script>
import path from 'path'
import { formatAmount } from '@/utils/amount'
import { getUserList } from '@/api/login'
import { checkFileUrl, getProjectList, uploadFile } from '@/api/project'
import { createExpend, getExpendList, deleteExpend, auditExpend, addTaxFile, makePayment, editRemark, replaceExpendAttachment } from '@/api/expend'
import BusinessUploadField from '@/components/BusinessUploadField'
import PdfPreview from '@/components/PdfPreview'
import PreviewDownloadButton from '@/components/PreviewDownloadButton'
import { getPreviewFileType } from '@/utils/filePreview'
import { mapGetters } from 'vuex'
export default {
    name: 'Project',
    components: { BusinessUploadField, PdfPreview, PreviewDownloadButton },
    data() {
        return {
            invoiceReminderVisible: false,
            missingInvoiceCount: 0,
            missingContractIds: [],
            missingInvoiceMode: false,
            reminderActive: false,
            reminderRequestId: 0,
            listRequestId: 0,
            wishAuditArr: [
                { id: '', name: '全部' }
            ],
            params: {
                projectId: '',
                startTime: '',
                endTime: '',
                wishAuditUser: '',
                sourceId: [1],
                invoiceStatus: ''
            },
            sourceList: [
                { sourceName: 'CRT', id: 1 },
                { sourceName: 'CUG', id: 2 },
                { sourceName: 'ZHLH', id: 3 }
            ],
            total: 0,
            pageParams: {
                pageNum: 1,
                pageSize: 10
            },
            tableData: [],
            timeData: [],
            pickerOptions: {
                shortcuts: [{
                    text: '最近一周',
                    onClick(picker) {
                        const end = new Date();
                        const start = new Date();
                        start.setTime(start.getTime() - 3600 * 1000 * 24 * 7);
                        picker.$emit('pick', [start, end]);
                    }
                }, {
                    text: '最近一个月',
                    onClick(picker) {
                        const end = new Date();
                        const start = new Date();
                        start.setTime(start.getTime() - 3600 * 1000 * 24 * 30);
                        picker.$emit('pick', [start, end]);
                    }
                }, {
                    text: '最近三个月',
                    onClick(picker) {
                        const end = new Date();
                        const start = new Date();
                        start.setTime(start.getTime() - 3600 * 1000 * 24 * 90);
                        picker.$emit('pick', [start, end]);
                    }
                }]
            },
            projectList: [],
            expendTypeList: [
                { id: 0, value: '人工'},
                { id: 1, value: '采购'},
                { id: 2, value: '差旅'}
            ],
            settlementTypes: [
                { name: '报账', id: 1 },
                { name: '转账', id: 2 }
            ],
            form: {
                projectId: '',
                amount: 0,
                fileKey: '',
                fileName: '',
                expendDate: '',
                remark: '',
                expendType: '',
                wishAuditUser: '',
                sourceId: [2],
                settlementType: ''
            },
            rules: {
                projectId: [{ required: true, message: '请选择项目', trigger: 'change' }],
                amount: [{ required: true, message: '请输入金额', trigger: 'blur' }],
                expendDate: [{ required: true, message: '请选择支出时间', trigger: 'change' }],
                expendType: [{ required: true, message: '请选择支出类别', trigger: 'change' }],
                fileKey: [{ required: true, message: '请上传文件' }],
                wishAuditUser: [{ required: true, message: '请选择指定审批人', trigger: 'change' }],
                sourceId: [{ required: true, message: '请选择支出来源', trigger: 'change' }],
                settlementType: [{ required: true, message: '请选择结算方式', trigger: 'change' }]
            },
            dialogVisible: false,
            fileUrl: '',
            fileType: 'PDF',
            viewVisible: false,
            previewFiles: [],
            previewIndex: 0,
            previewLoading: false,
            replaceVisible: false,
            replaceTarget: null,
            replacementFile: null,
            localPreviewVisible: false,
            localPreviewUrl: '',
            localPreviewType: '',
            replacementKey: '',
            replacementSubmitting: false,
            replacementOldKey: '',
            replacementIndex: 0,
            taxVisible: false,
            taxForm: {
                id: '',
                taxFileKeys: [],
                taxFileNames: [],
                invoiceDate: ''
            },
            taxRules: {
                invoiceDate: [{ required: true, message: '请选择开票日期', trigger: 'change' }],
                taxFileKeys: [{ type: 'array', required: true, min: 1, message: '请至少上传一个发票文件', trigger: 'change' }]
            },
            userList: [],
            payVisible: false,
            payForm: {
                id: '',
                projectId: '',
                backFileKey: '',
                payFileName: ''
            },
            payTip: {
                projectName: '',
                amount: 0
            },
            payRules: {
                backFileKey: [{ required: true, message: '请上传回单' }]
            },
            remarkVisible: false,
            remarkForm: {
                id: '',
                remark: '',
                sourceId: [2],
                settlementType: ''
            },
            remarkRules: {
                remark: [{ required: true, message: '请填写备注', trigger: 'blur' }]
            }
        }
    },
    computed: {
        ...mapGetters([
            'editable',
            'roles',
            'userId',
            'name'
        ])
    },
    async created() {
        if (this.roles.indexOf('DEFAULT_AUDIT') > -1) {
            this.$set(this.wishAuditArr, 1, { id: this.userId, name: '待处理' })
        }
        this.getAuditRoleUsers()
        this.getMonthRange()
        await this.getProjectList()
        this.search()
    },
    mounted() {
        this.enterInvoiceReminder()
    },
    activated() {
        this.enterInvoiceReminder()
    },
    deactivated() {
        this.leaveInvoiceReminder()
    },
    beforeDestroy() {
        this.leaveInvoiceReminder()
        this.listRequestId += 1
    },
    methods: {
        formatAmount,
        async fetchMissingInvoices(filters = {}, isCurrent = () => true, missingOnly = true) {
            const rows = []
            let pageNum = 1
            let received = 0
            while (isCurrent()) {
                const { data } = await getExpendList({
                    ...filters, pageNum, pageSize: 100
                })
                if (!isCurrent()) return []
                const batch = data.data
                if (!Array.isArray(batch)) throw new Error('支出数据格式异常')
                rows.push(...batch.filter(row => {
                    const creator = row.createUser
                    const creatorId = creator && typeof creator === 'object' ? creator._id : creator
                    return creatorId != null && String(creatorId) === String(this.userId) && (!missingOnly || !this.getTaxFileKeys(row).length)
                }))
                received += batch.length
                if (received >= Number(data.pagination.total)) return rows
                if (!batch.length) throw new Error('支出分页数据不完整')
                pageNum += 1
            }
            return []
        },
        async enterInvoiceReminder() {
            if (this.reminderActive || !this.userId) return
            this.reminderActive = true
            const requestId = ++this.reminderRequestId
            try {
                const [rows, projectResponse] = await Promise.all([
                    this.fetchMissingInvoices({}, () => requestId === this.reminderRequestId),
                    getProjectList({ startTime: '2021-01-01 00:00:00:000', endTime: '2100-12-31 23:59:59:999' })
                ])
                if (requestId !== this.reminderRequestId) return
                if (!Array.isArray(projectResponse.data)) throw new Error('项目数据格式异常')
                const currentName = String(this.name || '').trim()
                this.missingInvoiceCount = rows.length
                this.missingContractIds = currentName
                    ? projectResponse.data.filter(project => String(project.partBHeadName || '').trim() === currentName && !project.fileKey).map(project => String(project._id))
                    : []
                this.invoiceReminderVisible = this.missingInvoiceCount > 0 || this.missingContractIds.length > 0
            } catch (error) {
                if (requestId === this.reminderRequestId) this.$message.warning('待处理事项检查失败，请稍后重新进入页面重试')
            }
        },
        leaveInvoiceReminder() {
            this.reminderActive = false
            this.reminderRequestId += 1
            this.invoiceReminderVisible = false
        },
        handleMissingInvoices() {
            this.invoiceReminderVisible = false
            this.timeData = []
            this.params = { projectId: '', startTime: '', endTime: '', wishAuditUser: '', sourceId: [], invoiceStatus: 'none' }
            this.missingInvoiceMode = true
            this.search()
        },
        handleMissingContracts() {
            const findProjectPath = (routes, basePath = '/') => {
                for (const route of routes) {
                    if (route.hidden) continue
                    const routePath = path.resolve(basePath, route.path || '')
                    if (route.meta && route.meta.title === '项目管理') return routePath
                    const childPath = findProjectPath(route.children || [], routePath)
                    if (childPath) return childPath
                }
                return ''
            }
            const projectPath = findProjectPath(this.$store.state.permission.sidebarRouters)
            if (!projectPath) {
                this.$message.warning('当前账号无法访问项目管理')
                return
            }
            this.invoiceReminderVisible = false
            this.$router.push({ path: projectPath, query: { missingContractProjects: this.missingContractIds.join(',') } })
        },
        clearMissingInvoiceFilter() {
            this.missingInvoiceMode = false
            this.params.invoiceStatus = ''
            this.search()
        },
        closePayDialog() {
            this.payForm = {
                id: '',
                projectId: '',
                backFileKey: '',
                payFileName: ''
            }
            this.payTip = {
                projectName: '',
                amount: 0
            }
            this.payVisible = false
        },
        sureAddPayBack() {
            this.$refs.payForm.validate(async (valid) => {
                if (valid) {
                    const obj = {
                        id: this.payForm.id,
                        projectId: this.payForm.projectId,
                        backFileKey: this.payForm.backFileKey
                    }
                    await makePayment(obj)
                    this.$message.success('打款成功')
                    this.closePayDialog()
                    this.getExpendList()
                }
            })
        },
        async getAuditRoleUsers() {
            const { data } = await getUserList()
            this.userList = data.filter(item => item.userName).filter(m => m.role.length && m.role.findIndex(n => n.type === 'DEFAULT_AUDIT') > -1)
        },
        makePayment(row) {
            this.payForm.id = row._id
            this.payForm.projectId = row.projectId
            this.payTip.projectName = row.projectName
            this.payTip.amount = row.amount
            this.payVisible = true
            // this.$confirm(`项目：${row.projectName}，支出：￥ ${row.amount}，请查看凭证确认后打款`, '提示', {
            //     confirmButtonText: '确定',
            //     cancelButtonText: '取消',
            //     type: 'warning'
            // }).then(async () => {
            //     const obj = {
            //         id: row._id,
            //         projectId: row.projectId
            //     }
            //     await makePayment(obj)
            //     this.$message.success('打款成功')
            //     this.getExpendList()
            // })
        },
        getMonthRange() {
            const d = new Date()
            const start = new Date(d.getFullYear(), d.getMonth(), 1)
            const end = new Date(d.getFullYear(), d.getMonth() + 1, 0)
            this.timeData = [this.formatYMD(start), this.formatYMD(end)]
        },
        formatYMD(date) {
            const y = date.getFullYear()
            const m = String(date.getMonth() + 1).padStart(2, "0")
            const d = String(date.getDate()).padStart(2, "0")
            return `${y}-${m}-${d}`
        },
        sureAddTax() {
            this.$refs.taxForm.validate(async (valid) => {
                if (valid) {
                    await addTaxFile({
                        id: this.taxForm.id,
                        invoiceDate: this.taxForm.invoiceDate,
                        taxFileKeys: this.taxForm.taxFileKeys
                    })
                    this.$message.success('上传成功')
                    this.closeTaxDialog()
                    this.getExpendList()
                }
            })
        },
        sureAddRemark() {
            this.$refs.remarkForm.validate(async (valid) => {
                if (valid) {
                    await editRemark(this.remarkForm)
                    this.$message.success('添加备注成功')
                    this.closeRemarkDialog()
                    this.getExpendList()
                }
            })
        },
        closeRemarkDialog() {
            this.remarkForm = {
                id: '',
                remark: ''
            }
            this.remarkVisible = false
        },
        addRemark(id, remark) {
            this.remarkForm.id = id
            this.remarkForm.remark = remark
            this.remarkVisible = true
        },
        addTax(id) {
            this.taxForm.id = id
            this.taxVisible = true
        },
        closeTaxDialog() {
            this.taxVisible = false
            this.taxForm = {
                id: '',
                taxFileKeys: [],
                taxFileNames: [],
                invoiceDate: ''
            }
        },
        handleTimeView(time) {
            const date = new Date(time)
            const year = date.getFullYear()
            const month = String(date.getMonth() + 1).padStart(2, '0')
            const day = String(date.getDate()).padStart(2, '0')
            const hours = String(date.getHours()).padStart(2, '0')
            const minutes = String(date.getMinutes()).padStart(2, '0')
            const seconds = String(date.getSeconds()).padStart(2, '0')

            return time ? `${year}-${month}-${day} ${hours}:${minutes}:${seconds}` : ''
        },
        handleDateView(time) {
            const date = new Date(time)
            const year = date.getFullYear()
            const month = String(date.getMonth() + 1).padStart(2, '0')
            const day = String(date.getDate()).padStart(2, '0')
            return time ? `${year}-${month}-${day}` : ''
        },
        getTaxFileKeys(row) {
            const keys = Array.isArray(row.taxFileKeys) ? row.taxFileKeys.filter(Boolean) : []
            if (row.taxFileKey && !keys.includes(row.taxFileKey)) {
                keys.push(row.taxFileKey)
            }
            return keys
        },
        closeViewDialog(){
            this.viewVisible = false
            this.fileUrl = ''
            this.fileType = ''
            this.previewFiles = []
            this.previewIndex = 0
            this.previewLoading = false
            this.replaceTarget = null
        },
        openAttachment(row, type) {
            this.replaceTarget = { id: row._id, type }
            this.openFileGroup(type === 'tax' ? this.getTaxFileKeys(row) : [type === 'file' ? row.fileKey : row.backFileKey])
        },
        previewUploaded(keys) {
            this.replaceTarget = null
            this.openFileGroup(keys.slice())
        },
        previewLocalReplacement() {
            if (!this.replacementFile) return
            this.closeLocalPreview()
            this.localPreviewUrl = URL.createObjectURL(this.replacementFile)
            this.localPreviewType = this.replacementFile.type === 'application/pdf' ? 'PDF' : 'IMAGE'
            this.localPreviewVisible = true
        },
        closeLocalPreview() {
            if (this.localPreviewUrl) URL.revokeObjectURL(this.localPreviewUrl)
            this.localPreviewUrl = ''
            this.localPreviewType = ''
        },
        openReplacement() {
            this.clearReplacement()
            this.replacementOldKey = this.previewFiles[this.previewIndex]
            this.replacementIndex = this.previewIndex
            this.replaceVisible = true
        },
        handleReplacementChange(file) {
            const raw = file.raw
            if (!raw || !(raw.type.startsWith('image/') || raw.type === 'application/pdf') || raw.size >= 20 * 1024 * 1024 || raw.name.includes(',')) {
                this.$message.error('请选择小于 20 MB 的图片或 PDF，文件名不能包含英文逗号')
                this.$refs.replacementUpload.clearFiles()
                this.clearReplacement()
                return
            }
            this.replacementFile = raw
            this.replacementKey = ''
        },
        clearReplacement() { this.replacementFile = null; this.replacementKey = '' },
        async submitReplacement() {
            if (!this.replacementFile || !this.replaceTarget || this.replacementSubmitting) return
            this.replacementSubmitting = true
            try {
                if (!this.replacementKey) {
                    const formData = new FormData()
                    formData.append('file', this.replacementFile)
                    const { data } = await uploadFile(formData)
                    if (!data || !data.objectKey) throw new Error('上传结果缺少文件标识')
                    this.replacementKey = data.objectKey
                }
                await replaceExpendAttachment({ id: this.replaceTarget.id, type: this.replaceTarget.type, oldKey: this.replacementOldKey, newKey: this.replacementKey })
                this.$set(this.previewFiles, this.replacementIndex, this.replacementKey)
                this.replaceVisible = false
                this.$message.success('附件替换成功')
                this.loadPreviewFile()
                this.getExpendList()
            } catch (error) {
                this.$message.error((error.response && error.response.data && error.response.data.msg) || error.message || '附件替换失败，请重试')
            } finally {
                this.replacementSubmitting = false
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
        clearBusinessFile(type) {
            if (type === 'file') {
                this.$set(this.form, 'fileKey', '')
                this.$set(this.form, 'fileName', '')
                this.$refs.form && this.$refs.form.clearValidate('fileKey')
            } else if (type === 'tax') {
                this.$set(this.taxForm, 'taxFileKeys', [])
                this.$set(this.taxForm, 'taxFileNames', [])
                this.$refs.taxForm && this.$refs.taxForm.clearValidate('taxFileKeys')
            } else if (type === 'pay') {
                this.$set(this.payForm, 'backFileKey', '')
                this.$set(this.payForm, 'payFileName', '')
                this.$refs.payForm && this.$refs.payForm.clearValidate('backFileKey')
            }
        },
        handleBusinessFileUploadSuccess(type, data) {
            if (type === 'file') {
                this.$set(this.form, 'fileKey', data.objectKey)
                this.$set(this.form, 'fileName', data.originalName)
                this.$refs.form && this.$refs.form.clearValidate('fileKey')
            } else if (type === 'tax') {
                if (!this.taxForm.taxFileKeys.includes(data.objectKey)) {
                    this.taxForm.taxFileKeys.push(data.objectKey)
                    this.taxForm.taxFileNames.push(data.originalName)
                }
                this.$refs.taxForm && this.$refs.taxForm.clearValidate('taxFileKeys')
            } else if (type === 'pay') {
                this.$set(this.payForm, 'backFileKey', data.objectKey)
                this.$set(this.payForm, 'payFileName', data.originalName)
                this.$refs.payForm && this.$refs.payForm.clearValidate('backFileKey')
            }
        },
        removeTaxFile(index) {
            this.taxForm.taxFileKeys.splice(index, 1)
            this.taxForm.taxFileNames.splice(index, 1)
            if (!this.taxForm.taxFileKeys.length) {
                this.$nextTick(() => {
                    this.$refs.taxForm && this.$refs.taxForm.validateField('taxFileKeys')
                })
            }
        },
        deleteExpend(id) {
            this.$confirm('删除支出记录后不能恢复，是否继续？', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'error'
            }).then(async () => {
                await deleteExpend(id)
                this.$message.success('删除成功')
                this.getExpendList()
            })
        },
        audit(row) {
            this.$confirm(`项目：${row.projectName}，支出：￥ ${formatAmount(row.amount)}，请查看凭证确认后审核`, '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }).then(async () => {
                await auditExpend(row._id)
                this.$message.success('审核成功')
                this.getExpendList()
            })
        },
        async getProjectList() {
            const obj = {
                startTime: '2021-01-01 00:00:00:000',
                endTime: '2100-12-31 23:59:59:999'
            }
            const { data } = await getProjectList(obj)
            this.projectList = data
        },
        search() {
            this.initParams()
            this.getExpendList(this.pageParams)
        },
        initParams(){
            if (this.timeData && this.timeData.length) {
                this.params.startTime = this.timeData[0] + ' 00:00:00.000'
                this.params.endTime = this.timeData[1] + ' 23:59:59.999'
            } else {
                this.params.startTime = ''
                this.params.endTime = ''
            }
            this.pageParams.pageNum = 1
            this.pageParams.pageSize = 10
            this.pageParams = Object.assign({}, this.pageParams, this.params)
        },
        async getExpendList(params = this.pageParams) {
            const requestId = ++this.listRequestId
            const isCurrent = () => requestId === this.listRequestId
            try {
                if (this.missingInvoiceMode) {
                    const rows = await this.fetchMissingInvoices(params, isCurrent)
                    if (!isCurrent()) return
                    this.total = rows.length
                    const lastPage = Math.max(1, Math.ceil(rows.length / this.pageParams.pageSize))
                    this.pageParams.pageNum = Math.min(this.pageParams.pageNum, lastPage)
                    const start = (this.pageParams.pageNum - 1) * this.pageParams.pageSize
                    this.tableData = rows.slice(start, start + this.pageParams.pageSize)
                } else {
                    const { data } = await getExpendList(params)
                    if (!isCurrent()) return
                    this.tableData = data.data
                    this.total = data.pagination.total
                }
            } catch (error) {
                if (isCurrent()) {
                    this.tableData = []
                    this.total = 0
                    this.$message.error('支出列表加载失败，请重新查询')
                }
            }
        },
        handleSizeChange(val) {
            this.pageParams.pageSize = val
            this.pageParams.pageNum = 1
            this.getExpendList(this.pageParams)
        },
        handleCurrentChange(val) {
            this.pageParams.pageNum = val
            this.getExpendList(this.pageParams)
        },
        addExpend() {
            this.dialogVisible = true
            this.form.expendDate = new Date()
        },
        closeDialog() {
            this.dialogVisible = false
            this.form = {
                projectId: '',
                amount: 0,
                fileKey: '',
                fileName: '',
                expendDate: '',
                remark: '',
                expendType: '',
                wishAuditUser: '',
                sourceId: [2],
                settlementType: ''
            }
        },
        sure() {
            this.$refs.form.validate(async valid => {
                if (valid) {
                    if (!this.form.fileKey) {
                        return this.$message.error('请上传附件凭证')
                    }
                    await createExpend(this.form)
                    this.closeDialog()
                    this.getExpendList(this.pageParams)
                }
            })
        }
    }
}
</script>

<style lang="scss" scoped>
.reminder-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin: 12px 0; }

.app-container {
  display: flex;
  flex-direction: column;
  min-height: 100%;

  .list-top {
    .search-item {
      gap: 6px;

      .search-label {
        min-width: auto;
      }

      .el-input,
      .el-select,
      .el-date-editor,
      .el-radio-group {
        flex: 1;
      }
    }

    .date-search-item {
      flex: 0 0 auto;

      .el-date-editor {
        flex: 0 0 250px;
        width: 250px;
      }
    }

    .project-search-item {
      flex: 0 0 auto;

      .el-select {
        flex: 0 0 150px;
        width: 150px;
      }
    }

    .source-search-item {
      flex: 0 0 270px;
      min-width: 270px;
      align-items: center;

      .source-checkbox-group {
        flex: 0 0 auto;
        display: flex;
        align-items: center;
        flex-wrap: nowrap;
        gap: 10px 12px;
        min-height: 40px;
        white-space: nowrap;
      }

      ::v-deep .el-checkbox {
        display: inline-flex;
        align-items: center;
        margin-right: 0;
      }

      ::v-deep .el-checkbox__label {
        display: inline-flex;
        align-items: center;
        padding-left: 8px;
        line-height: 1;
        color: var(--crt-text-2);
        font-weight: 600;
      }
    }

    .invoice-search-item {
      flex: 0 0 auto;
      min-width: auto;
      align-items: center;
      min-height: 40px;

      .invoice-radio-group {
        flex: 0 0 auto;
        width: auto;
        display: inline-flex;
        align-items: center;
        gap: 14px;
        line-height: 1;
        white-space: nowrap;
      }

      .search-label {
        line-height: 1;
      }

      ::v-deep .el-radio {
        display: inline-flex;
        align-items: center;
        margin-right: 0;
        line-height: 1;
      }

      ::v-deep .el-radio__label {
        display: inline-flex;
        align-items: center;
        padding-left: 8px;
        line-height: 1;
        color: var(--crt-text-2);
        font-weight: 600;
      }
    }

    .audit-user-item {
      flex: 0 0 auto;
      min-width: auto;
      align-self: center;
      min-height: 40px;
      align-items: center;

      .el-radio-group {
        flex: 0 0 auto;
        width: auto;
        display: inline-flex;
        align-items: center;
        gap: 18px;
        line-height: 1;
        white-space: nowrap;
      }

      .search-label {
        line-height: 1;
      }

      ::v-deep .el-radio {
        display: inline-flex;
        align-items: center;
        margin-right: 0;
        line-height: 1;
      }

      ::v-deep .el-radio__label {
        display: inline-flex;
        align-items: center;
        padding-left: 8px;
        line-height: 1;
      }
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

      .el-input-number,
      .el-select,
      .el-date-editor {
        width: 100%;
      }

      .el-input-number .el-input__inner,
      .el-select .el-input__inner,
      .el-date-editor .el-input__inner {
        width: 100%;
        text-align: left;
      }
    }
  }
}

.tax-dialog-tip {
  margin: 2px 0 18px 124px;
  color: var(--crt-text-3);
  font-size: 13px;
  line-height: 1.6;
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
  ::v-deep .el-dialog {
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

.pay-tips {
  margin-bottom: 16px;
  padding: 14px 16px;
  border-radius: 16px;
  color: #aa6a0f;
  font-size: 15px;
  line-height: 1.8;
  text-align: center;
  background: rgba(210, 138, 31, 0.12);
}

.audit-status-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  max-width: 100%;
  padding: 6px 10px;
  border: 1px solid transparent;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: 0.01em;
  white-space: nowrap;
  word-break: keep-all;
  box-sizing: border-box;
}

.audit-status-0 {
  color: var(--crt-danger);
  background: var(--crt-danger-soft);
  border-color: rgba(212, 79, 95, 0.2);
}

.audit-status-1 {
  color: var(--crt-warning);
  background: var(--crt-warning-soft);
  border-color: rgba(210, 138, 31, 0.24);
}
.audit-status-2 {
  color: var(--crt-success);
  background: var(--crt-success-soft);
  border-color: rgba(31, 157, 115, 0.2);
}

.source-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 58px;
  max-width: 100%;
  padding: 6px 10px;
  border: 1px solid transparent;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: 0.01em;
  white-space: nowrap;
  word-break: keep-all;
  box-sizing: border-box;
}

.source-badge-1 {
  color: #2f6fed;
  background: rgba(47, 111, 237, 0.12);
  border-color: rgba(47, 111, 237, 0.2);
}

.source-badge-2 {
  color: var(--crt-success);
  background: var(--crt-success-soft);
  border-color: rgba(31, 157, 115, 0.2);
}

.source-badge-3 {
  color: var(--crt-warning);
  background: var(--crt-warning-soft);
  border-color: rgba(210, 138, 31, 0.24);
}

@media (max-width: 900px) {
  .el-dialog__wrapper ::v-deep .el-dialog {
    width: calc(100vw - 32px) !important;
  }
}
</style>


