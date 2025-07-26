<template>
    <div class="app-container">
        <div class="search-box">
            <span>节点时间：</span>
            <el-date-picker v-model="searchDoneTime" type="year" placeholder="请选择时间节点" :clearable="false" value-format="yyyy" @change="changeDoneTime"></el-date-picker>
        </div>
        <div class="task-box">
            <div class="task-b task-box-l">
                <div class="task-b-title">已完成任务</div>
                <div class="task-b-l-con">
                    <div class="task-done-item" v-for="item in doneTaskList" :key="item._id">
                        <div class="task-done-item-l">
                            <el-tooltip class="tool-item" effect="dark" :content="item.projectName" placement="top">
                                <div class="new-item-name">{{ item.projectName }}</div>
                            </el-tooltip>
                            <div class="new-item-type" :style="{'color': getColor(item.type)}">
                                <span>{{ item.typeName }}</span>
                                <img src="../assets/images/golden.svg" v-for="m in item.star" alt="">
                            </div>
                            <el-tooltip class="tool-item" effect="dark" :content="item.taskName" placement="top">
                                <div class="new-item-name">{{ item.taskName }}</div>
                            </el-tooltip>
                            <div class="new-item-time">{{ handleTimeView(item.doneTime) }}</div>
                        </div>
                        <div class="done-user">{{ item.userId.userName }}</div>
                    </div>
                </div>
            </div>
            <div class="task-b task-box-r">
                <div class="task-b-title">待分配任务</div>
                <div class="task-b-search-box">
                    <el-input placeholder="请输入项目名称" v-model="projectName" clearable @keyup.enter.native="searchTodoTask">
                        <el-button slot="append" icon="el-icon-search" @click="searchTodoTask"></el-button>
                    </el-input>
                </div>
                <div class="task-b-r-con">
                    <div class="task-new-item" v-for="item in todoTaskList" :class="{'selected': item._id === selectId}" :key="item._id" @click="selectNewItem(item._id)">
                        <div class="task-new-item-l">
                            <el-tooltip class="tool-item" effect="dark" :content="item.projectName" placement="top">
                                <div class="new-item-name">{{ item.projectName }}</div>
                            </el-tooltip>
                            <div class="new-item-type" :style="{'color': getColor(item.type)}">
                                <span style="padding-right: 6px;">{{ item.typeName }}</span>
                                <img src="../assets/images/golden.svg" v-for="m in item.star" alt="">
                            </div>
                            <el-tooltip class="tool-item" effect="dark" :content="item.taskName" placement="top">
                                <div class="new-item-name">{{ item.taskName }}</div>
                            </el-tooltip>
                            <div class="new-item-time">{{ handleTimeView(item.doneTime) }}</div>
                        </div>
                        <div class="task-new-item-r">
                            <el-button type="primary" icon="el-icon-edit" circle @click.stop="editTask(item._id)"></el-button>
                            <el-button type="danger" icon="el-icon-close" circle @click.stop="deleteTaskItem(item._id)"></el-button>
                        </div>
                    </div>
                </div>
                <div class="task-add-btn" @click="addTask">新增任务</div>
            </div>
        </div>
        <div class="task-allocation">
            <div class="task-a task-a-l">
                <div class="send-right-btn" @click="deliverTask">
                    <img src="../assets/images/sendRight.svg" alt="">
                </div>
            </div>
            <div class="task-a task-a-r">
                <div class="task-a-title">进行中任务</div>
                <div class="task-a-b">
                    <div v-for="item in doingTaskList" :key="item.userId" class="task-a-box">
                        <div class="task-a-box-title">
                            <span class="user-name-title">{{ item.userName }}</span>
                            <div class="star-box">
                                <div class="golden-box star-box-item">
                                    <img src="../assets/images/golden.svg" alt="">
                                    <span>{{ item.golden }}</span>
                                </div>
                                <div class="silver-box star-box-item">
                                    <img src="../assets/images/silver.svg" alt="">
                                    <span>{{ item.silver }}</span>
                                </div>
                            </div>
                        </div>
                        <div class="employee-task">
                            <div class="employee-task-item" v-for="ele in item.taskList" :style="{'borderColor': getColor(ele.type)}" :key="ele._id">
                                <div class="employee-item-l">
                                    <el-tooltip class="tool-item" effect="dark" :content="ele.projectName" placement="top">
                                        <div class="new-item-name">{{ ele.projectName }}</div>
                                    </el-tooltip>
                                    <div class="new-item-type" :style="{'color': getColor(ele.type)}">
                                        <span style="padding-right: 6px;white-space: nowrap;">{{ ele.typeName }}</span>
                                        <img src="../assets/images/golden.svg" v-for="m in ele.star" alt="">
                                    </div>
                                    <el-tooltip class="tool-item" effect="dark" :content="ele.taskName" placement="top">
                                        <div class="new-item-name">{{ ele.taskName }}</div>
                                    </el-tooltip>
                                    <div class="new-item-time">{{ handleTimeView(ele.doneTime) }}</div>
                                </div>
                                <div class="employee-item-r">
                                    <el-button type="primary" icon="el-icon-sort" class="exchange-btn" circle @click.stop="exchangeTask(ele)"></el-button>
                                    <el-button type="success" icon="el-icon-check" circle @click.stop="successTask(ele)"></el-button>
                                    <el-button type="danger" icon="el-icon-close" circle @click.stop="backTask(ele)"></el-button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="task-a-b-b">
                    <span>任务类型：</span>
                    <div class="task-type-box" v-for="item in taskTypeDict" :key="item.id">
                        <div class="color-box" :style="{'background': item.color}"></div>
                        <span style="color: #333">{{ item.name }}</span>
                    </div>
                    <div class="task-type-box">
                        <img src="../assets/images/golden.svg" alt="">
                        <span style="color: #333;">已完成任务金币总数</span>
                    </div>
                    <div class="task-type-box">
                        <img src="../assets/images/silver.svg" alt="">
                        <span style="color: #333;">进行中任务金币总数</span>
                    </div>
                </div>
            </div>
        </div>
        <el-dialog
            :title="dialogTitle"
            :visible.sync="dialogVisible"
            :close-on-click-modal="false"
            :center="true"
            width="600px"
            destroy-on-close
            @close="closeAddTask"
        >
            <el-form :model="form" ref="form" :rules="rules">
                <el-form-item label="项目名称：" prop="projectName">
                    <el-input v-model="form.projectName" clearable></el-input>
                </el-form-item>
                <el-form-item label="任务类型：" prop="type">
                    <el-select v-model="form.type">
                        <el-option
                            v-for="item in taskTypeDict"
                            :key="item.id"
                            :label="item.name"
                            :value="item.id"
                        ></el-option>
                    </el-select>
                </el-form-item>
                <el-form-item label="任务名称：" prop="taskName">
                    <el-input clearable v-model="form.taskName"></el-input>
                </el-form-item>
                <el-form-item label="时间节点：" prop="doneTime">
                    <el-date-picker v-model="form.doneTime" type="date" placeholder="请选择时间节点" value-format="yyyy-MM-dd"></el-date-picker>
                </el-form-item>
                <el-form-item class="star-form-item" prop="star">
                    <span slot="label">
                        <img src="../assets/images/golden.svg" alt="">
                    </span>
                    <el-select v-model="form.star">
                        <el-option
                            v-for="item in starList"
                            :key="item"
                            :label="item"
                            :value="item"
                        ></el-option>
                    </el-select>
                </el-form-item>
                <el-form-item v-if="dialogTitle === '编辑任务'" label="执行人：">
                    <el-select v-model="form.userId" placeholder="请选择执行人" clearable>
                        <el-option
                            v-for="item in createUserList"
                            :key="item._id"
                            :label="item.userName"
                            :value="item._id"
                        ></el-option>
                    </el-select>
                </el-form-item>
                <el-form-item v-else label="执行人：">
                  <el-select v-model="form.mutilpleUserIds" multiple placeholder="请选择执行人" clearable>
                      <el-option
                        v-for="item in createUserList"
                        :key="item._id"
                        :label="item.userName"
                        :value="item._id"
                      ></el-option>
                  </el-select>
                </el-form-item>
            </el-form>
            <span slot="footer" class="dialog-footer">
                <el-button @click="closeAddTask">取 消</el-button>
                <el-button type="primary" @click="sureAddTask">确 定</el-button>
            </span>
        </el-dialog>
        <el-dialog
            title="分配任务"
            :visible.sync="updateVisible"
            :close-on-click-modal="false"
            :center="true"
            width="400px"
            destroy-on-close
            @close="closeUpdateTask"
        >
            <el-form :model="updateForm" ref="updateForm" :rules="updateRules">
                <el-form-item label="项目名称：" prop="projectName">
                    <el-input v-model="updateForm.projectName"></el-input>
                </el-form-item>
                <el-form-item label="任务类型：" prop="type">
                    <el-select v-model="updateForm.type">
                        <el-option
                            v-for="item in taskTypeDict"
                            :key="item.id"
                            :label="item.name"
                            :value="item.id"
                        ></el-option>
                    </el-select>
                </el-form-item>
                <el-form-item label="任务名称：" prop="taskName">
                    <el-input clearable v-model="updateForm.taskName"></el-input>
                </el-form-item>
                <el-form-item label="时间节点：" prop="doneTime">
                    <el-date-picker v-model="updateForm.doneTime" type="date" placeholder="请选择时间节点" value-format="yyyy-MM-dd"></el-date-picker>
                </el-form-item>
                <el-form-item label="执行人：" prop="userId">
                    <el-select v-model="updateForm.userId" placeholder="请选择执行人">
                        <el-option
                            v-for="item in userList"
                            :key="item._id"
                            :label="item.userName"
                            :value="item._id"
                        ></el-option>
                    </el-select>
                </el-form-item>
                <el-form-item class="star-form-item" prop=star>
                    <span slot="label">
                        <img src="../assets/images/golden.svg" alt="">
                    </span>
                    <el-select v-model="updateForm.star">
                        <el-option
                            v-for="item in starList"
                            :key="item"
                            :label="item"
                            :value="item"
                        ></el-option>
                    </el-select>
                </el-form-item>
            </el-form>
            <span slot="footer" class="dialog-footer">
                <el-button @click="closeUpdateTask">取 消</el-button>
                <el-button type="primary" @click="sureUpdateTask">确 定</el-button>
            </span>
        </el-dialog>
    </div>
</template>

<script>
import { getUserList } from '@/api/login'
import { createTask, deleteTask, getTasksByStatus, getTaskDetail, updateTask } from '@/api/task'
import { mapGetters } from 'vuex';
export default {
    name: 'TaskManagement',
    data() {
        return {
            starList: [1, 3, 5],
            dialogTitle: '新增任务',
            dialogVisible: false,
            updateVisible: false,
            doneTaskList: [],
            todoTaskList: [],
            selectId: '',
            userList: [], // 2 tz  13 qpc  14 wangkunsheng  21 gongjincheng
            createUserList: [],
            doingTaskList: [],
            taskTypeDict: [
                { id: 0, name: '加工', color: '#ff0061' },
                { id: 1, name: '方案', color: '#9e11bf' },
                { id: 2, name: '图纸', color: '#b3bf11' },
                { id: 3, name: '调试', color: '#00969f' },
                { id: 4, name: '运营', color: '#047f03' }
            ],
            projectName: '',
            form: {
                projectName: '',
                taskName: '',
                type: 3,
                doneTime: '',
                star: 5,
                userId: '',
                mutilpleUserIds: []
            },
            updateForm: {
                projectName: '',
                taskName: '',
                type: '',
                doneTime: '',
                userId: '',
                star: 1
            },
            rules: {
                projectName: [{ required: true, message: '请输入项目名称', trigger: 'blur' }],
                taskName: [{ required: true, message: '请输入任务名称', trigger: 'blur' }],
                type: [{ required: true, message: '请选择任务类型', trigger: 'change' }],
                doneTime: [{ required: true, message: '请选择时间节点', trigger: 'change' }],
                star: [{ required: true, message: '请选择金币', trigger: 'change' }]
            },
            updateRules: {
                projectName: [{ required: true, message: '请输入项目名称', trigger: 'blur' }],
                taskName: [{ required: true, message: '请输入任务名称', trigger: 'blur' }],
                type: [{ required: true, message: '请选择任务类型', trigger: 'change' }],
                doneTime: [{ required: true, message: '请选择时间节点', trigger: 'change' }],
                userId: [{ required: true, message: '请选择执行人', trigger: 'change' }],
                star: [{ required: true, message: '请选择金币', trigger: 'change' }]
            },
            searchDoneTime: new Date().getFullYear().toString()
        }
    },
    computed: {
        ...mapGetters([
            'editable'
        ])
    },
    created() {
        this.getEmployees().then(async () => {
            await this.getDoneTask()
            await this.getDoingTask()
        })
        this.getNewTask()
    },
    methods: {
        async changeDoneTime(v) {
            await this.getDoneTask()
            await this.getDoingTask()
            this.getNewTask()
        },
        handleTimeView(time) {
            const date = new Date(time)
            const year = date.getFullYear()
            const month = String(date.getMonth() + 1).padStart(2, '0')
            const day = String(date.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        },
        async getTaskDetail(id) {
            const { data } = await getTaskDetail(id)
            this.updateForm = data
        },
        async exchangeTask(item) {
            await this.getTaskDetail(item._id)
            this.updateVisible = true
            this.$refs.updateForm?.clearValidate()
        },
        sureUpdateTask() {
            this.$refs.updateForm.validate(async v => {
                if (v) {
                    const updateForm = {
                        status: 1,
                        id: this.updateForm._id,
                        user: this.updateForm.userId,
                        doneTime: this.updateForm.doneTime,
                        type: this.updateForm.type,
                        projectName: this.updateForm.projectName,
                        taskName: this.updateForm.taskName,
                        star: this.updateForm.star
                    }
                    await updateTask(updateForm)
                    this.getNewTask()
                    this.getDoingTask()
                    this.closeUpdateTask()
                    this.selectId = ''
                }
            })
        },
        closeUpdateTask() {
            this.updateVisible = false
            this.$refs.updateForm.clearValidate()
        },
        async deliverTask() {
            if (!this.selectId) return
            await this.getTaskDetail(this.selectId)
            this.updateVisible = true
            this.$refs.updateForm?.clearValidate()
        },
        backTask(form) {
            this.$confirm('是否将任务退回至待分配？', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'error'
            }).then(async () => {
                const obj = {
                    status: 0,
                    id: form._id,
                    user: '',
                    doneTime: form.doneTime
                }
                await updateTask(obj)
                this.getNewTask()
                this.getDoingTask()
            })
        },
        successTask(form) {
            this.$confirm('请确认任务是否已完成？', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'success'
            }).then(async () => {
                const obj = {
                    status: 2,
                    id: form._id,
                    user: form.userId,
                    doneTime: form.doneTime
                }
                await updateTask(obj)
                await this.getDoneTask()
                await this.getDoingTask()
            })
        },
        selectNewItem(id) {
            if (id === this.selectId) {
                this.selectId = ''
                return
            }
            this.selectId = id
        },
        getColor(id) {
            return this.taskTypeDict.find(item => item.id === id)?.color
        },
        async getEmployees() {
            const { data } = await getUserList()
            this.userList = data.filter(item => { // 角色包含EMPLOYEE的用户
                return item.role.findIndex(n => n.type === 'EMPLOYEE') > -1
            }).map(m => {
                return {
                    ...m,
                    golden: 0,
                    silver: 0
                }
            })
            this.createUserList = [...this.userList]
        },
        deleteTaskItem(id) {
            this.$confirm('删除任务后不能恢复，是否继续？', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'error'
            }).then(async () => {
                await deleteTask(id)
                this.$message.success('删除成功')
                this.getNewTask()
            })
        },
        async editTask(id) {
            this.dialogTitle = '编辑任务'
            const { data } = await getTaskDetail(id)
            this.form = data
            this.$set(this.form, 'userId', '')
            this.dialogVisible = true
        },
        sureAddTask() {
            this.$refs.form.validate(async v => {
                if (v) {
                    if (this.dialogTitle === '新增任务') {
                        const form = JSON.parse(JSON.stringify(this.form))
                        if (form.mutilpleUserIds.length > 1) {
                            const promises = form.mutilpleUserIds.map(user => {
                                const userName = this.createUserList.find(m => m._id === user)?.userName
                                const params = {
                                    star: form.star,
                                    status: 1,
                                    projectName: form.projectName,
                                    taskName: `${form.taskName}（${userName}）`,
                                    doneTime: form.doneTime,
                                    type: form.type,
                                    user
                                }
                                return createTask(params)
                            })
                            await Promise.all(promises)
                        } else {
                            const user = form.mutilpleUserIds[0] || ''
                            await createTask({...form, user})
                        }
                        this.closeAddTask()
                        this.getNewTask()
                        if (form.mutilpleUserIds.length) {
                            this.getDoingTask()
                        }
                    } else {
                        const form = JSON.parse(JSON.stringify(this.form))
                        const param = {
                            id: form._id,
                            star: form.star,
                            status: form.userId ? 1: 0,
                            projectName: form.projectName,
                            taskName: form.taskName,
                            doneTime: form.doneTime,
                            type: form.type,
                            user: form.userId
                        }
                        await updateTask(param)
                        this.closeAddTask()
                        this.getNewTask()
                        if (form.userId) {
                            this.getDoingTask()
                        }
                    }
                }
            })
        },
        async searchTodoTask() {
            const startTime = this.searchDoneTime + '-01-01 00:00:00:000'
            const endTime = this.searchDoneTime + '-12-31 23:59:59:999'
            const { data } = await getTasksByStatus(0, startTime, endTime, this.projectName)
            this.todoTaskList = data
        },
        async getNewTask() {
            const startTime = this.searchDoneTime + '-01-01 00:00:00:000'
            const endTime = this.searchDoneTime + '-12-31 23:59:59:999'
            const { data } = await getTasksByStatus(0, startTime, endTime, null)
            this.todoTaskList = data
        },
        async getDoingTask() {
            const startTime = this.searchDoneTime + '-01-01 00:00:00:000'
            const endTime = this.searchDoneTime + '-12-31 23:59:59:999'
            const { data } = await getTasksByStatus(1, startTime, endTime, null)
            this.userList.forEach(item => {
                item.silver = 0
            })
            data.forEach(item => {
                const ele = this.userList.find(m => m._id === item.userId._id)
                if (ele) {
                    ele.silver += item.star
                }
            })
            this.doingTaskList = this.userList.map(item => {
                const list = data.filter(m => m.userId._id === item._id)
                item.taskList = list
                return {
                    ...item,
                    taskList: list
                }
            })
        },
        async getDoneTask() {
            const startTime = this.searchDoneTime + '-01-01 00:00:00:000'
            const endTime = this.searchDoneTime + '-12-31 23:59:59:999'
            const { data } = await getTasksByStatus(2, startTime, endTime, null)
            this.doneTaskList = data
            this.userList.forEach(item => {
                item.golden = 0
            })
            this.doneTaskList.forEach(item => {
                const ele = this.userList.find(m => m._id === item.userId._id)
                ele.golden += item.star
            })

        },
        closeAddTask() {
            Object.assign(this.$data.form, this.$options.data().form)
            this.$refs.form.clearValidate()
            this.dialogVisible = false
        },
        addTask() {
            this.dialogTitle = '新增任务'
            this.dialogVisible = true
        }
    }
}
</script>

<style scoped lang="scss">
    .app-container{
        display: flex;
        align-items: center;
        padding-top: 60px;
        position: relative;
        overflow: hidden;
        .search-box{
            height: 40px;
            position: absolute;
            top: 10px;
        }
        .task-box{
            height: 100%;
            width: 500px;
            margin-right: 10px;
            display: flex;
            .task-b{
                width: calc(50% - 5px);
                height: 100%;
                border-radius: 8px;
                border: 1px solid #DCDFE6;
                box-shadow: rgba(100, 100, 111, 0.2) 0px 7px 10px 0px;
                &.task-box-l{
                    margin-right: 10px;
                    .task-b-title{
                        color: #67C23A;
                    }
                }
                .task-b-title{
                    width: 100%;
                    height: 40px;
                    color: #303133;
                    font-size: 20px;
                    font-weight: 600;
                    text-align: center;
                    line-height: 40px;
                    border-bottom: 1px solid #E4E7ED;
                }
                .task-b-l-con{
                    height: calc(100% - 40px);
                    padding: 10px 0;
                    overflow-y: auto;
                    .task-done-item{
                        width: calc(100% - 20px);
                        margin-left: 10px;
                        height: 100px;
                        border-radius: 4px;
                        border: 1px solid #67C23A;
                        display: flex;
                        align-items: center;
                        justify-content: space-between;
                        padding: 10px;
                        margin-bottom: 10px;
                        box-shadow: rgba(100, 100, 111, 0.2) 0px 7px 10px 0px;
                        &:last-child{
                            margin-bottom: 0;
                        }
                        .task-done-item-l{
                            width: calc(100% - 80px);
                            display: flex;
                            justify-content: space-between;
                            flex-direction: column;
                            .new-item-name{
                                font-weight: 550;
                                white-space: nowrap;
                                text-overflow: ellipsis;
                                overflow: hidden;
                            }
                            .new-item-type{
                                display: flex;
                                align-items: center;
                                img{
                                    width: 12px;
                                    height: 12px;
                                    margin-left: 4px;
                                }
                            }
                        }
                        .done-user{
                            width: 80px;
                            font-weight: 550;
                            text-align: right;
                        }
                    }
                }
                &.task-box-r{
                    .task-b-search-box{
                        height: 36px;
                        display: flex;
                        align-items: center;
                        .el-input{
                            ::v-deep .el-input__inner{
                                border-radius: 0;
                                border-top: none;
                                border-left: none;
                                &:focus{
                                    border-color: #DCDFE6;
                                }
                                &:hover{
                                    border-color: #DCDFE6;
                                }
                            }
                            ::v-deep .el-input-group__append{
                                border-top: none;
                                border-radius: 0;
                                border-right: none;
                            }
                        }
                    }
                    .task-b-r-con{
                        height: calc(100% - 80px - 36px);
                        padding: 10px 0;
                        overflow-y: auto;
                        .task-new-item{
                            width: calc(100% - 20px);
                            margin-left: 10px;
                            margin-bottom: 10px;
                            height: 100px;
                            background-color: rgba(64, 158, 255, .1);
                            border-radius: 8px;
                            border: 1px solid #E4E7ED;
                            box-shadow: rgba(100, 100, 111, 0.2) 0px 7px 10px 0px;
                            display: flex;
                            align-items: center;
                            padding: 10px;
                            justify-content: space-between;
                            cursor: pointer;
                            &:last-child{
                                margin-bottom: 0;
                            }
                            &.selected{
                                border-color: rgb(64, 158, 255);
                            }
                            .task-new-item-l{
                                width: calc(100% - 50px);
                                font-size: 16px;
                                display: flex;
                                flex-direction: column;
                                justify-content: space-around;
                                .new-item-name{
                                    font-weight: 550;
                                    white-space: nowrap;
                                    text-overflow: ellipsis;
                                    overflow: hidden;
                                }
                                .new-item-type{
                                    font-size: 16px;
                                    color: #F56C6C;
                                    display: flex;
                                    align-items: center;
                                    img{
                                        width: 12px;
                                        height: 12px;
                                        margin-left: 4px;
                                    }
                                }
                                .new-item-time{
                                    font-size: 16px;
                                    color: #909399;
                                }
                            }
                            .task-new-item-r{
                                width: 40px;
                                display: flex;
                                justify-content: center;
                                align-items: flex-end;
                                flex-direction: column;
                                .el-button{
                                    width: 30px;
                                    height: 30px;
                                    display: flex;
                                    align-items: center;
                                    justify-content: center;
                                    font-size: 20px;
                                    margin-left: 0;
                                    &:first-child{
                                        margin-bottom: 10px;
                                    }
                                }
                            }
                        }
                    }
                    .task-add-btn{
                        height: 40px;
                        border-top: 1px solid #E4E7ED;
                        text-align: center;
                        line-height: 40px;
                        cursor: pointer;
                        border-radius: 0 0 8px 8px;
                        color: #409EFF;
                        &:hover{
                            background-color: rgba(64, 158, 255, 0.2);
                        }
                    }
                }
            }
        }
        .task-allocation{
            width: calc(100% - 510px);
            height: 100%;
            display: flex;
            .task-a-l{
                width: 40px;
                height: 100%;
                margin-right: 10px;
                display: flex;
                align-items: center;
                .send-right-btn{
                    width: 40px;
                    height: 40px;
                    cursor: pointer;
                    background-color: #ffffff;
                    border-radius: 4px;
                    border: 1px solid #DCDFE6;
                    box-shadow: rgba(100, 100, 111, 0.2) 0px 5px 5px 0px;
                    color: #409EFF;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    &:hover{
                        border-color: rgb(64, 158, 255);
                        color: #ffffff;
                    }
                    img{
                        width: 35px;
                        height: auto;
                        display: block;
                    }
                }
            }
            .task-a-r{
                width: calc(100% - 50px);
                height: 100%;
                border-radius: 8px;
                border: 1px solid #DCDFE6;
                box-shadow: rgba(100, 100, 111, 0.2) 0px 7px 10px 0px;
                .task-a-title{
                    width: 100%;
                    height: 40px;
                    color: #409EFF;
                    font-size: 20px;
                    font-weight: 600;
                    text-align: center;
                    line-height: 40px;
                    border-bottom: 1px solid #E4E7ED;
                }
                .task-a-b{
                    height: calc(100% - 80px);
                    display: flex;
                    .task-a-box{
                        flex: 1;
                        min-width: 0;
                        .task-a-box-title{
                            height: 40px;
                            border-bottom: 1px solid #E4E7ED;
                            border-right: 1px solid #E4E7ED;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            font-weight: 550;
                            .user-name-title{
                                margin-right: 18px;
                            }
                            .star-box{
                                display: flex;
                                align-items: center;
                                .star-box-item{
                                    display: flex;
                                    align-items: center;
                                    margin-right: 20px;
                                    &:last-child{
                                        margin-right: 0;
                                        span{
                                            color: #dbdbdb;
                                        }
                                    }
                                    img{
                                        width: 14px;
                                        height: 14px;
                                        margin-right: 10px;
                                    }
                                    span{
                                        font-size: 14px;
                                        color: #F4D32A;
                                    }
                                }
                            }
                        }
                        .employee-task{
                            height: calc(100% - 40px);
                            overflow-y: auto;
                            border-right: 1px solid #E4E7ED;
                            padding: 10px 0;
                            .employee-task-item{
                                width: calc(100% - 20px);
                                margin-left: 10px;
                                height: 100px;
                                margin-bottom: 10px;
                                padding: 10px;
                                display: flex;
                                align-items: center;
                                justify-content: space-between;
                                border-radius: 4px;
                                border: 2px solid #ffffff;
                                box-shadow: rgba(100, 100, 111, 0.2) 0px 7px 10px 0px;
                                &:last-child{
                                    margin-bottom: 0;
                                }
                                .employee-item-l{
                                    width: calc(100% - 106px);
                                    display: flex;
                                    justify-content: space-between;
                                    flex-direction: column;
                                    .new-item-name{
                                        white-space: nowrap;
                                        overflow: hidden;
                                        text-overflow: ellipsis;
                                        font-weight: 550;
                                    }
                                    .new-item-type{
                                        display: flex;
                                        align-items: center;
                                        img{
                                            width: 12px;
                                            height: 12px;
                                            margin-left: 4px;
                                        }
                                    }
                                }
                                .employee-item-r{
                                    width: 106px;
                                    display: flex;
                                    align-items: center;
                                    justify-content: flex-end;
                                    .el-button{
                                        width: 30px;
                                        height: 30px;
                                        display: flex;
                                        align-items: center;
                                        justify-content: center;
                                        font-size: 20px;
                                        margin-left: 8px;
                                        &:first-child{
                                            margin-left: 0;
                                        }
                                        &.exchange-btn{
                                            ::v-deep .el-icon-sort{
                                                transform: rotate(90deg);
                                            }
                                        }
                                    }
                                }
                            }
                        }
                        &:last-child{
                            .task-a-box-title, .employee-task{
                                border-right: none;
                            }
                        }
                    }
                }
                .task-a-b-b{
                    height: 40px;
                    border-top: 1px solid #E4E7ED;
                    display: flex;
                    align-items: center;
                    padding-left: 20px;
                    .task-type-box{
                        display: flex;
                        align-items: center;
                        .color-box{
                            width: 30px;
                            height: 30px;
                            border-radius: 4px;
                            margin-left: 20px;
                            margin-right: 10px;
                        }
                        img{
                            width: 30px;
                            height: 30px;
                            margin-left: 20px;
                            margin-right: 10px;
                        }
                    }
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
                    .el-input, .el-select{
                        width: 100%;
                    }
                }
                &.star-form-item{
                    .el-form-item__label{
                        height: 36px;
                        display: flex;
                        justify-content: flex-end;
                        span{
                            display: block;
                            height: 36px;
                        }
                        img{
                            width: 36px;
                            height: 36px;
                        }
                    }
                }
            }
        }
    }
</style>
