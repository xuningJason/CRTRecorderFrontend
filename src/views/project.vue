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
                    label="甲方负责人"
                    align="center"
                    prop="partAHeadName"
                ></el-table-column>
                <el-table-column
                    label="乙方负责人"
                    align="center"
                    prop="partBHeadName"
                ></el-table-column>
                <el-table-column
                    label="备注"
                    align="center"
                    prop="remark"
                ></el-table-column>
                <el-table-column
                    label="操作"
                    align="center"
                >
                    <template slot-scope="scope">
                        <el-button type="text" style="color: #67C23A;" @click="editProject(scope.row._id)">编辑</el-button>
                        <el-button type="text" style="color: #F56C6C;" @click="deleteProject(scope.row._id)">删除</el-button>
                    </template>
                </el-table-column>
            </el-table>
        </div>
         <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" :close-on-click-modal="false" :center="true" destroy-on-close @close="closeDialog">
             <el-form :model="form" ref="form" :rules="rules">
                 <el-form-item label="项目：" prop="projectName">
                     <el-input v-model="form.projectName" clearable placeholder="请输入"></el-input>
                 </el-form-item>
                 <el-form-item label="部门：" prop="departmentName">
                     <el-input v-model="form.departmentName" clearable placeholder="请输入"></el-input>
                 </el-form-item>
                 <el-form-item label="甲方：" prop="partAHeadName">
                     <el-input v-model="form.partAHeadName" clearable placeholder="请输入"></el-input>
                 </el-form-item>
                 <el-form-item label="乙方：" prop="partBHeadName">
                     <el-input v-model="form.partBHeadName" clearable placeholder="请输入"></el-input>
                 </el-form-item>
                 <el-form-item label="备注：">
                     <el-input v-model="form.remark" clearable placeholder="请输入"></el-input>
                 </el-form-item>
             </el-form>
             <span slot="footer" class="dialog-footer">
                 <el-button @click="closeDialog">取 消</el-button>
                 <el-button type="primary" @click="sure">确 定</el-button>
             </span>
         </el-dialog>
    </div>
</template>

<script>
import { getProjectList, createProject, deleteProject, getProjectDetail, updateProject } from '@/api/project'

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
                remark: ''
            },
            rules: {
                projectName: [{ required: true, message: '请输入项目', trigger: 'blur' }],
                departmentName: [{ required: true, message: '请输入部门', trigger: 'blur' }],
                partAHeadName: [{ required: true, message: '请输入甲方负责人', trigger: 'blur' }],
                partBHeadName: [{ required: true, message: '请输入乙方负责人', trigger: 'blur' }],
            },
            searchDoneTime: new Date().getFullYear().toString()
        }
    },
    created() {
        this.search()
    },
    methods: {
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
            }
            this.dialogTitle = '编辑项目'
            this.dialogVisible = true
        }
    }
}
</script>

<style lang="scss" scoped>
.app-container{
    width: 100%;
    height: 100%;
    .list-top{
        width: 100%;
        padding: 20px;
        display: flex;
        align-items: center;
        border: 1px solid #ebebeb;
        border-radius: 8px;
        margin-bottom: 20px;
        .search-item{
            display: flex;
            align-items: center;
            margin-right: 20px;
            justify-content: flex-start;
            .search-label{
                font-size: 14px;
                color: #222;
                width: 50px;
            }
        }
    }
    .list-box{
        width: 100%;
        height: calc(100% - 98px);
        margin-bottom: 20px;
        .el-table{
            ::v-deep .el-table__body-wrapper{
                height: calc(100% - 44px)!important;
                overflow-y: auto;
            }
        }
    }
}

.el-dialog__wrapper ::v-deep .el-dialog{
    .el-form{
        .el-form-item{
            display: flex;
            align-items: center;
            .el-form-item__label{
                width: 100px;
                text-align: right;
            }
            .el-form-item__content{
                width: calc(100% - 100px);
            }
        }
    }
}
</style>
