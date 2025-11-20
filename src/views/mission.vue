<template>
    <div class="app-container">
        <div class="list-top">
            <div class="search-item">
                <span class="search-label">项目：</span>
                <el-input v-model="params.projectName" clearable placeholder="请输入"></el-input>
            </div>
            <div class="search-item">
                <span class="search-label">任务：</span>
                <el-input v-model="params.missionName" clearable placeholder="请输入" />
            </div>
            <div class="search-item">
                <span class="search-label">状态：</span>
                <el-select v-model="params.status" clearable placeholder="请选择">
                    <el-option
                        v-for="item in statusArray"
                        :key="item.id"
                        :label="item.name"
                        :value="item.id"
                    ></el-option>
                </el-select>
            </div>
            <el-button type="primary" style="width: 120px;" @click="search">查询</el-button>
            <el-button type="default" style="width: 120px;" @click="addMission">新增任务</el-button>
        </div>
        <div class="list-box">
            <el-table
                :data="tableData"
                height="100%"
                stripe
            >
                <el-table-column
                    label="项目"
                    align="center"
                    prop="projectName"
                    min-width="100"
                    show-overflow-tooltip
                ></el-table-column>
                <el-table-column
                    label="任务"
                    align="center"
                    prop="missionName"
                    min-width="200"
                ></el-table-column>
                <el-table-column
                    label="开始时间"
                    align="center"
                    prop="startTime"
                    min-width="160"
                >
                    <template slot-scope="scope">
                        <span>{{ scope.row.startTime ? handleTimeView(scope.row.startTime) : '-' }}</span>
                    </template>
                </el-table-column>
                <el-table-column
                    label="节点时间"
                    align="center"
                    prop="endTime"
                    min-width="160"
                >
                    <template slot-scope="scope">
                        <span>{{ handleTimeView(scope.row.endTime) }}</span>
                    </template>
                </el-table-column>
                <el-table-column
                    label="状态"
                    align="center"
                    prop="statusName"
                >
                    <template slot-scope="scope">
                        <span :style="{'color': getColor(scope.row.status)}">{{ scope.row.statusName }}</span>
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
                    min-width="150"
                >
                    <template slot-scope="scope">
                        <el-button type="text" style="color: #E6A23C;" @click="editMission(scope.row._id)">编辑</el-button>
                        <el-button type="text" style="color: #409EFF;" @click="startMission(scope.row._id)">开始</el-button>
                        <el-button type="text" style="color: #67C23A;" @click="finishMission(scope.row._id)">完成</el-button>
                        <el-button type="text" style="color: #F56C6C;" @click="deleteMission(scope.row._id)">删除</el-button>
                        <el-button type="text" style="color: magenta" v-if="roles.includes('ADMIN')" @click="remarkItem(scope.row._id)">备注</el-button>
                    </template>
                </el-table-column>
            </el-table>
        </div>
        <el-dialog :title="title" :visible.sync="dialogVisible" :close-on-click-modal="false" :center="true" destroy-on-close @close="closeDialog">
            <el-form :model="form" ref="form" :rules="rules">
                <el-form-item label="项目：" prop="projectName">
                    <el-input v-model="form.projectName" clearable placeholder="请输入项目"></el-input>
                </el-form-item>
                <el-form-item label="任务：" prop="missionName">
                    <el-input type="textarea" rows="3" :autosize="false" v-model="form.missionName" placeholder="请输入任务"></el-input>
                </el-form-item>
                <el-form-item v-if="title === '编辑任务'" label="开始时间：">
                    <el-date-picker v-model="form.startTime" type="date" placeholder="请选择开始时间" value-format="yyyy-MM-dd"></el-date-picker>
                </el-form-item>
                <el-form-item label="节点时间：" prop="endTime">
                    <el-date-picker v-model="form.endTime" type="date" placeholder="请选择时间节点" value-format="yyyy-MM-dd"></el-date-picker>
                </el-form-item>
            </el-form>
            <span slot="footer" class="dialog-footer">
                <el-button @click="closeDialog">取 消</el-button>
                <el-button type="primary" @click="sure">确 定</el-button>
            </span>
        </el-dialog>
        <el-dialog title="编辑备注" :visible.sync="remarkDialogVisible" :close-on-click-modal="false" :center="true" destroy-on-close @close="closeRemarkDialog">
            <el-form :model="remarkForm">
                <el-form-item label="备注：">
                    <el-input type="textarea" v-model="remarkForm.remark" :autosize="false" resize="none" :rows="3"></el-input>
                </el-form-item>
            </el-form>
            <span slot="footer" class="dialog-footer">
                <el-button @click="closeRemarkDialog">取 消</el-button>
                <el-button type="primary" @click="sureRemark">确 定</el-button>
            </span>
        </el-dialog>
    </div>
</template>

<script>
import { createMission, deleteMission, getMissionList, startMission, checkMissionOvertime, completeMission, getMissionDetail, updateMission, updateMissionRemark } from '@/api/mission'
import { mapGetters } from 'vuex'
export default {
    name: 'Mission',
    data() {
        return {
            statusArray: [
                { id: 0, name: '未开始' },
                { id: 1, name: '进行中' },
                { id: 2, name: '已完成' },
                { id: 3, name: '已超时' }
            ],
            params: {
                projectName: '',
                missionName: '',
                status: ''
            },
            tableData: [],
            form: {
                projectName: '',
                missionName: '',
                endTime: '',
                startTime: ''
            },
            rules: {
                projectName: [{ required: true, message: '请输入项目', trigger: 'blur' }],
                missionName: [{ required: true, message: '请输入任务', trigger: 'blur' }],
                endTime: [{ required: true, message: '请选择节点时间', trigger: 'change' }]
            },
            title: '新增任务',
            dialogVisible: false,
            remarkForm: {
                id: '',
                remark: ''
            },
            remarkDialogVisible: false
        }
    },
    computed: {
        ...mapGetters(['roles'])
    },
    created() {
        this.checkMissionOvertime().then(() => {
            this.getMissionList()
        })
    },
    methods: {
        handleTimeView(time) {
            const date = new Date(time)
            const year = date.getFullYear()
            const month = String(date.getMonth() + 1).padStart(2, '0')
            const day = String(date.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        },
        getColor(status) {
            let colorV = ''
            if (status === 0) {
                colorV = '#606266'
            } else if (status === 1) {
                colorV = '#409EFF'
            } else if (status === 2) {
                colorV = '#67C23A'
            } else if (status === 3) {
                colorV = '#F56C6C'
            } else {
                colorV = '#E6A23C'
            }
            return colorV
        },
        closeRemarkDialog() {
            this.remarkForm = {
                id: '',
                remark: ''
            }
            this.remarkDialogVisible = false
        },
        async sureRemark() {
            const obj = JSON.parse(JSON.stringify(this.remarkForm))
            await updateMissionRemark(obj)
            this.closeRemarkDialog()
            this.getMissionList()
        },
        closeDialog() {
            this.form = {
                projectName: '',
                missionName: '',
                endTime: ''
            }
            this.dialogVisible = false
        },
        sure() {
            if (this.title === '新增任务') {
                this.$refs.form.validate(async v => {
                    if (v) {
                        const form = JSON.parse(JSON.stringify(this.form))
                        delete form.startTime
                        const params = JSON.parse(JSON.stringify(form))
                        await createMission(params)
                        this.$message.success('新增成功')
                        this.closeDialog()
                        await this.getMissionList()
                    }
                })
            } else {
                this.$refs.form.validate(async v => {
                    if (v) {
                        const form = JSON.parse(JSON.stringify(this.form))
                        if (!form.startTime) {
                            delete form.startTime
                        }
                        const params = JSON.parse(JSON.stringify(form))
                        await updateMission(params)
                        this.$message.success('编辑成功')
                        this.closeDialog()
                        await this.getMissionList()
                    }
                })
            }
        },
        deleteMission(id) {
            this.$confirm('删除任务后不能恢复，是否继续？', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'error'
            }).then(async () => {
                await deleteMission(id)
                this.$message.success('删除成功')
                this.getMissionList()
            })
        },
        startMission(id) {
            this.$confirm('即将开始任务，是否继续？', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'success'
            }).then(async () => {
                await startMission(id)
                this.$message.success('开始成功')
                this.getMissionList()
            })
        },
        finishMission(id) {
            this.$confirm('即将完成任务，是否继续？', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'success'
            }).then(async () => {
                await completeMission(id)
                this.$message.success('完成成功')
                this.getMissionList()
            })
        },
        search() {
            this.getMissionList()
        },
        async checkMissionOvertime() {
            await checkMissionOvertime()
        },
        async getMissionList() {
            const { data } = await getMissionList(this.params)
            this.tableData = data
        },
        async getMissionDetail(id) {
            const { data } = await getMissionDetail(id)
            this.form = {
                id,
                projectName: data.projectName,
                missionName: data.missionName,
                endTime: this.handleTimeView(data.endTime),
                startTime: this.handleTimeView(data.startTime)
            }
        },
        addMission() {
            this.title = '新增任务'
            this.dialogVisible = true
        },
        async remarkItem(id) {
            const { data } = await getMissionDetail(id)
            this.remarkForm = {
                id,
                remark: data.remark || ''
            }
            this.remarkDialogVisible = true
        },
        async editMission(id) {
            this.title = '编辑任务'
            await this.getMissionDetail(id)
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
