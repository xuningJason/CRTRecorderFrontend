<template>
    <div class="app-container">
        <div class="list-top">
            <div class="search-item">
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
            <div class="search-item">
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
            <div v-if="roles.indexOf('DEFAULT_AUDIT') > -1" class="search-item audit-user-item">
                <span class="search-label">审批人：</span>
                <el-radio-group v-model="params.wishAuditUser">
                    <el-radio v-for="(item, index) in wishAuditArr" :key="index" :label="item.id">{{ item.name }}</el-radio>
                </el-radio-group>
            </div>
            <el-button type="primary" style="width: 120px;" @click="search">查询</el-button>
            <el-button style="width: 120px;" @click="addExpend">新增支出</el-button>
        </div>
        <div class="list-box">
            <el-table
                :data="tableData"
                height="100%"
                stripe
            >
                <el-table-column
                    prop="projectName"
                    align="center"
                    label="项目"
                    min-width="140"
                ></el-table-column>
                <el-table-column
                    label="创建人"
                    align="center"
                    prop="createUser"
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
                ></el-table-column>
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
                        <el-button type="text" v-if="scope.row.fileKey" style="color: #67C23A;" @click="checkFile(scope.row.fileKey)">查看</el-button>
                    </template>
                </el-table-column>
                <el-table-column
                    label="回单附件"
                    align="center"
                >
                    <template slot-scope="scope">
                        <span v-if="!scope.row.backFileKey" style="color: #ed5565;">无</span>
                        <el-button type="text" v-if="scope.row.backFileKey" style="color: #67C23A;" @click="checkFile(scope.row.backFileKey)">查看</el-button>
                    </template>
                </el-table-column>
                <el-table-column
                    label="发票附件"
                    align="center"
                >
                    <template slot-scope="scope">
                        <span v-if="!scope.row.taxFileKey" style="color: #ed5565;">无</span>
                        <el-button type="text" v-if="scope.row.taxFileKey" style="color: #67C23A;" @click="checkFile(scope.row.taxFileKey)">查看</el-button>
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
                 <el-button type="primary" @click="sure">确 定</el-button>
             </span>
        </el-dialog>
        <el-dialog title="添加发票" :visible.sync="taxVisible" :close-on-click-modal="false" :center="true" destroy-on-close append-to-body @close="closeTaxDialog">
            <el-form :model="taxForm" ref="taxForm" :rules="taxRules">
                <el-form-item label="发票：" prop="taxFileKey">
                    <business-upload-field
                      accept="image/*,application/pdf"
                      button-text="选择发票文件"
                      :file-name="taxForm.taxFileName"
                      :file-types="['image/*', 'application/pdf']"
                      :file-size="20"
                      tip-text="支持点击选择或拖拽图片、PDF到此处上传"
                      @clear="clearBusinessFile('tax')"
                      @success="handleBusinessFileUploadSuccess('tax', $event)"
                    />
                </el-form-item>
            </el-form>
            <span slot="footer" class="dialog-footer">
                 <el-button @click="closeTaxDialog">取 消</el-button>
                 <el-button type="primary" @click="sureAddTax">确 定</el-button>
             </span>
        </el-dialog>
        <el-dialog title="附件凭证" class="view-dialog" :visible.sync="viewVisible" :close-on-click-modal="false" :center="true" destroy-on-close append-to-body @close="closeViewDialog">
            <iframe v-if="fileType === 'PDF'" :src="fileUrl" frameborder="0"></iframe>
            <el-image v-else :src="fileUrl" :preview-src-list="[fileUrl]" fit="contain"></el-image>
        </el-dialog>
        <el-dialog title="打款" :visible.sync="payVisible" :close-on-click-modal="false" :center="true" destroy-on-close append-to-body @close="closePayDialog">
            <div class="pay-tips">
                {{ `项目：${payTip.projectName}，支出：${payTip.amount}，请查看凭证确认后打款并上传回单` }}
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
import { getUserList } from '@/api/login'
import { checkFileUrl, getProjectList } from '@/api/project'
import { createExpend, getExpendList, deleteExpend, auditExpend, addTaxFile, makePayment, editRemark } from '@/api/expend'
import BusinessUploadField from '@/components/BusinessUploadField'
import { mapGetters } from 'vuex'
export default {
    name: 'Project',
    components: { BusinessUploadField },
    data() {
        return {
            wishAuditArr: [
                { id: '', name: '全部' }
            ],
            params: {
                projectId: '',
                startTime: '',
                endTime: '',
                wishAuditUser: '',
                sourceId: [1]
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
            taxVisible: false,
            taxForm: {
                id: '',
                taxFileKey: '',
                taxFileName: ''
            },
            taxRules: {
                taxFileKey: [{ required: true, message: '请上传文件' }]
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
    methods: {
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
                    await addTaxFile(this.taxForm)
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
                taxFileKey: '',
                taxFileName: ''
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
        closeViewDialog(){
            this.viewVisible = false
            this.fileUrl = ''
        },
        async checkFile(key) {
            const { data } = await checkFileUrl(key)
            this.fileUrl = data.url
            const keyarr = key.split('.')
            if (keyarr[keyarr.length - 1] === 'pdf') {
                this.fileType = 'PDF'
            } else {
                this.fileType = 'IMAGE'
            }
            this.viewVisible = true
        },
        clearBusinessFile(type) {
            if (type === 'file') {
                this.$set(this.form, 'fileKey', '')
                this.$set(this.form, 'fileName', '')
                this.$refs.form && this.$refs.form.clearValidate('fileKey')
            } else if (type === 'tax') {
                this.$set(this.taxForm, 'taxFileKey', '')
                this.$set(this.taxForm, 'taxFileName', '')
                this.$refs.taxForm && this.$refs.taxForm.clearValidate('taxFileKey')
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
                this.$set(this.taxForm, 'taxFileKey', data.objectKey)
                this.$set(this.taxForm, 'taxFileName', data.originalName)
                this.$refs.taxForm && this.$refs.taxForm.clearValidate('taxFileKey')
            } else if (type === 'pay') {
                this.$set(this.payForm, 'backFileKey', data.objectKey)
                this.$set(this.payForm, 'payFileName', data.originalName)
                this.$refs.payForm && this.$refs.payForm.clearValidate('backFileKey')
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
            this.$confirm(`项目：${row.projectName}，支出：￥ ${row.amount}，请查看凭证确认后审核`, '提示', {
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
        async getExpendList(params) {
            const { data } = await getExpendList(params)
            this.tableData = data.data
            this.total = data.pagination.total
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
.app-container {
  display: flex;
  flex-direction: column;
  min-height: 100%;

  .list-top {
    .search-item {
      .search-label {
        min-width: 82px;
      }

      .el-input,
      .el-select,
      .el-date-editor,
      .el-radio-group {
        flex: 1;
      }
    }

    .source-search-item {
      align-items: center;

      .source-checkbox-group {
        flex: 1;
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 10px 14px;
        min-height: 40px;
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
      .el-select {
        width: 100%;
      }

      .el-input-number .el-input__inner,
      .el-select .el-input__inner {
        width: 100%;
        text-align: left;
      }
    }
  }
}

.el-dialog__wrapper.view-dialog {
  ::v-deep .el-dialog {
    width: min(1080px, calc(100vw - 32px));
    height: min(780px, calc(100vh - 32px));

    .el-dialog__body {
      height: calc(100% - 74px);

      .el-image,
      iframe {
        width: 100%;
        height: 100%;
      }
    }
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


