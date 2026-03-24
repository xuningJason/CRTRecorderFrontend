<template>
    <div class="app-container">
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
        <div class="list-box">
            <el-table
                :data="tableData"
                height="100%"
                stripe
            >
                <el-table-column
                    label="序号"
                    align="center"
                    type="index"
                    width="50"
                ></el-table-column>
                <el-table-column
                    prop="projectName"
                    align="center"
                    label="项目"
                    min-width="200"
                ></el-table-column>
                <el-table-column
                    label="部门"
                    align="center"
                    prop="departmentName"
                ></el-table-column>
                <el-table-column
                    label="客户"
                    align="center"
                    prop="partAHeadName"
                ></el-table-column>
                <el-table-column
                    label="项目负责人"
                    align="center"
                    prop="partBHeadName"
                ></el-table-column>
                <el-table-column
                    label="合同总额"
                    align="center"
                >
                    <template slot-scope="scope">
                        <span>{{ scope.row.incomeId && scope.row.incomeId.amount }}</span>
                    </template>
                </el-table-column>
                <el-table-column
                    label="项目余额"
                    align="center"
                    prop="balance"
                ></el-table-column>
                <el-table-column
                    label="回款"
                    align="center"
                    prop="backMoney"
                ></el-table-column>
                <el-table-column
                    label="合同编号"
                    align="center"
                >
                    <template slot-scope="scope">
                        <span>{{ scope.row.incomeId && scope.row.incomeId.voucherNo }}</span>
                    </template>
                </el-table-column>
                <el-table-column
                    label="合同文件"
                    align="center"
                >
                    <template slot-scope="scope">
                        <el-button type="text" :disabled="!scope.row.fileKey" style="color: #67C23A;" @click="checkFile(scope.row.fileKey)">查看</el-button>
                    </template>
                </el-table-column>
                <el-table-column
                    label="状态"
                    align="center"
                >
                    <template slot-scope="scope">
                        <span>{{ statusParams.find(i => i.value === scope.row.status).name }}</span>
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
                    fixed="right"
                    min-width="150"
                >
                    <template slot-scope="scope">
                        <el-button type="text" v-if="roles.indexOf('DEFAULT_AUDIT') > -1" :disabled="scope.row.status === 0" style="color: #cf9236" @click="backMoney(scope.row._id)">回款</el-button>
                        <el-button type="text" v-if="roles.indexOf('DEFAULT_AUDIT') > -1" :disabled="scope.row.status !== 1" @click="finishProject(scope.row._id)">结题</el-button>
                        <el-button type="text" v-if="roles.indexOf('DEFAULT_AUDIT') > -1" :disabled="scope.row.status !== 0" @click="openIncome(scope.row)">审核</el-button>
                        <el-button type="text" style="color: #67C23A;" @click="editProject(scope.row._id)">编辑</el-button>
<!--                        <el-button type="text" style="color: #F56C6C;" @click="deleteProject(scope.row._id)">删除</el-button>-->
                    </template>
                </el-table-column>
            </el-table>
        </div>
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
                 <el-form-item v-if="dialogTitle == '编辑项目'" label="文件：">
                    <el-button type="default" @click="uploadClick">上传</el-button>
                    <input ref="fileInput" type="file" accept=".zip,.rar,.7z" style="display: none;" @change="fileChange">
                    <span class="file-name">{{ form.fileName }}</span>
                    <span class="file-tips"><i class="el-icon-warning" style="color: #F56C6C"></i>请上传加密的压缩文件</span>
                 </el-form-item>
             </el-form>
             <span slot="footer" class="dialog-footer">
                 <el-button @click="closeDialog">取 消</el-button>
                 <el-button type="primary" @click="sure">确 定</el-button>
             </span>
         </el-dialog>
         <el-dialog :title="viewTitle" class="view-dialog" :visible.sync="viewVisible" :close-on-click-modal="false" :center="true" destroy-on-close append-to-body @close="closeViewDialog">
            <iframe v-if="fileType === 'PDF'" :src="fileUrl" frameborder="0"></iframe>
            <el-image v-else :src="fileUrl" :preview-src-list="[fileUrl]" fit="contain"></el-image>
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
            <el-form :model="backForm" ref="backForm" :rules="backRules">
                <el-form-item label="回款金额：" prop="backMoney">
                    <el-input-number :controls="false" v-model="backForm.backMoney"></el-input-number>
                </el-form-item>
            </el-form>
            <span slot="footer" class="dialog-footer">
                <el-button @click="closeBackDialog">取 消</el-button>
                <el-button type="primary" @click="sureBack">确 定</el-button>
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
    updateProject,
    uploadFile,
    updateProjectStatus,
    checkFileUrl,
    incomeAmount,
    backMoney,
    finishProject
} from '@/api/project'
import { mapGetters } from 'vuex'
export default {
    name: 'Project',
    data() {
        return {
            params: {
                projectName: '',
                startTime: '',
                endTime: ''
            },
            tableData: [],
            dialogVisible: false,
            dialogTitle: '新增项目',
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
                backMoney: 0
            },
            backRules: {
                backMoney: [{ required: true, message: '请输入回款金额', trigger: 'blur' }]
            }
        }
    },
    computed: {
        ...mapGetters([
            'editable',
            'roles'
        ])
    },
    created() {
        this.search()
    },
    methods: {
        backMoney(id) {
            this.backVisible = true
            this.backForm.id = id
        },
        closeBackDialog() {
            this.backVisible = false
            this.backForm = {
                id: '',
                backMoney: 0
            }
        },
        sureBack() {
            this.$refs.backForm.validate(async (valid) => {
                if (valid) {
                    await backMoney(this.backForm)
                    this.closeBackDialog()
                    this.getProjectList()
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
            const a = document.createElement('a')
            a.href = this.fileUrl
            a.download = "合同文件"
            a.style.display = 'none'

            document.body.appendChild(a)
            a.click()
            document.body.removeChild(a)
            // const keyarr = key.split('.')
            // if (keyarr[keyarr.length - 1] === 'pdf') {
            //     this.fileType = 'PDF'
            // } else {
            //     this.fileType = 'IMAGE'
            // }
            // this.viewTitle = "合同文件"
            // this.viewVisible = true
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
        uploadClick(){
            this.$refs.fileInput.value = ""
            this.$refs.fileInput.click()
        },
        async fileChange(e) {
            const f = e.target.files && e.target.files[0]
            if (!f) return
            await this.uploadFile(f);
        },
        async uploadFile(file) {
            try {
                const form = new FormData()
                form.append('file', file)
                const { data } = await uploadFile(form)
                this.$set(this.form, 'fileName', data.originalName)
                this.$set(this.form, 'fileKey', data.objectKey)
            } catch {
                this.$message.error('上传文件失败')
            }
        },
        search() {
            this.getProjectList()
        },
        addProject() {
            this.dialogTitle = '新增项目'
            this.dialogVisible = true
        },
        async getProjectList() {
            const startTime = this.searchDoneTime + '-01-01 00:00:00:000'
            const endTime = this.searchDoneTime + '-12-31 23:59:59:999'
            this.params.startTime = startTime
            this.params.endTime = endTime
            const { data } = await getProjectList(this.params)
            this.tableData = data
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
        },
        sure() {
            this.$refs.form.validate(async v => {
                if (v) {
                    const obj = JSON.parse(JSON.stringify(this.form))
                    if (this.dialogTitle === '新增项目') {
                        delete obj.id
                        delete obj.fileName
                        delete obj.fileKey
                        await createProject(obj)
                        this.$message.success('新增项目成功')
                    } else {
                        await updateProject(obj)
                        this.$message.success('编辑项目成功')
                    }
                    this.closeDialog()
                    this.getProjectList()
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
        async editProject(id) {
            const { data } = await getProjectDetail(id)
            this.form = {
                id,
                projectName: data.projectName || '',
                departmentName: data.departmentName || '',
                partAHeadName: data.partAHeadName || '',
                partBHeadName: data.partBHeadName || '',
                remark: data.remark || '',
                fileName: data.fileName || '',
                fileKey: data.fileKey || ''
            }
            this.dialogTitle = '编辑项目'
            this.dialogVisible = true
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
    min-height: 420px;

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

@media (max-width: 900px) {
  .el-dialog__wrapper ::v-deep .el-dialog {
    width: calc(100vw - 32px) !important;
  }
}
</style>
