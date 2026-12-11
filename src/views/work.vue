<template>
    <div class="app-container">
        <query-panel><div class="search-box">
            <span>节点时间：</span>
            <el-date-picker v-model="searchDoneTime" type="year" placeholder="请选择时间节点" :clearable="false" value-format="yyyy" @change="changeDoneTime"></el-date-picker>
        </div></query-panel>
        <div class="task-content">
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
        </div>
        <el-dialog
            :title="dialogTitle"
            :visible.sync="dialogVisible"
            :close-on-click-modal="false"
            :center="true"
            width="600px"
            destroy-on-close append-to-body @close="closeAddTask"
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
            destroy-on-close append-to-body @close="closeUpdateTask"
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
    name: 'WorkManagement',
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
.app-container {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 18px;
  min-height: 0;
  overflow: hidden;

  .search-box {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 16px;
    border-radius: 18px;
    background: rgba(255, 255, 255, 0.78);
    border: 1px solid rgba(215, 225, 236, 0.92);
    box-shadow: 0 18px 40px rgba(15, 35, 62, 0.08);
    color: #516377;
    font-weight: 600;

    ::v-deep .el-date-editor {
      width: 140px;
    }
  }

  .task-content {
    flex: 1;
    min-height: 0;
    display: flex;
    align-items: stretch;
    gap: 18px;
    overflow: hidden;
  }

  .task-box {
    width: min(520px, 42%);
    min-width: 360px;
    height: 100%;
    min-height: 0;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;

    .task-b {
      display: flex;
      flex-direction: column;
      min-height: 0;
      border-radius: 24px;
      border: 1px solid rgba(215, 225, 236, 0.92);
      background: rgba(255, 255, 255, 0.8);
      box-shadow: 0 24px 50px rgba(15, 35, 62, 0.1);

      &.task-box-l .task-b-title {
        color: #1f9d73;
      }

      .task-b-title {
        padding: 18px 18px 14px;
        color: #142235;
        font-size: 20px;
        font-weight: 700;
        text-align: center;
        border-bottom: 1px solid rgba(215, 225, 236, 0.8);
      }

      .task-b-l-con,
      .task-b-r-con {
        flex: 1;
        min-height: 0;
        padding: 14px;
        overflow-y: auto;
      }

      .task-done-item,
      .task-new-item,
      .employee-task-item {
        min-height: 112px;
        padding: 16px;
        border-radius: 20px;
        border: 1px solid rgba(215, 225, 236, 0.92);
        background: rgba(255, 255, 255, 0.92);
        box-shadow: 0 18px 34px rgba(15, 35, 62, 0.08);
      }

      .task-done-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        border-color: rgba(31, 157, 115, 0.24);
        background: linear-gradient(135deg, rgba(31, 157, 115, 0.12), rgba(255, 255, 255, 0.94));
      }

      .task-done-item + .task-done-item,
      .task-new-item + .task-new-item {
        margin-top: 12px;
      }

      .task-done-item-l,
      .task-new-item-l {
        display: flex;
        flex: 1;
        flex-direction: column;
        gap: 10px;
        min-width: 0;
      }

      .done-user {
        margin-left: 16px;
        color: #142235;
        font-weight: 700;
        text-align: right;
      }

      .task-b-search-box {
        padding: 12px 14px 0;

        .el-input {
          ::v-deep .el-input__inner,
          ::v-deep .el-input-group__append {
            border-radius: 14px;
          }
        }
      }

      .task-new-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        background: rgba(47, 111, 237, 0.08);
        cursor: pointer;
        transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;

        &:hover {
          transform: translateY(-2px);
          box-shadow: 0 24px 40px rgba(15, 35, 62, 0.12);
        }

        &.selected {
          border-color: rgba(47, 111, 237, 0.54);
          box-shadow: 0 24px 44px rgba(47, 111, 237, 0.16);
        }
      }

      .task-new-item-r {
        display: flex;
        flex-direction: column;
        gap: 10px;
        margin-left: 12px;

        .el-button {
          width: 34px;
          height: 34px;
          margin-left: 0;
        }
      }

      .task-add-btn {
        margin: 0 14px 14px;
        padding: 14px 16px;
        border-radius: 16px;
        text-align: center;
        font-weight: 700;
        color: #2f6fed;
        background: rgba(47, 111, 237, 0.08);
        cursor: pointer;
        transition: background-color 0.2s ease, transform 0.2s ease;

        &:hover {
          background: rgba(47, 111, 237, 0.14);
          transform: translateY(-1px);
        }
      }
    }
  }

  .task-allocation {
    flex: 1;
    min-width: 0;
    min-height: 0;
    display: flex;
    gap: 16px;
    overflow: hidden;

    .task-a-l {
      display: flex;
      align-items: center;

      .send-right-btn {
        width: 52px;
        height: 52px;
        padding: 8px;
        cursor: pointer;
        background: linear-gradient(135deg, rgba(47, 111, 237, 0.12), rgba(255, 255, 255, 0.9));
        border-radius: 18px;
        border: 1px solid rgba(47, 111, 237, 0.16);
        box-shadow: 0 20px 38px rgba(15, 35, 62, 0.1);
        display: flex;
        align-items: center;
        justify-content: center;
        transition: transform 0.2s ease, box-shadow 0.2s ease;

        &:hover {
          transform: translateY(-2px);
          box-shadow: 0 24px 42px rgba(47, 111, 237, 0.18);
        }

        img {
          width: 100%;
          height: auto;
          display: block;
        }
      }
    }

    .task-a-r {
      flex: 1;
      min-width: 0;
      min-height: 0;
      display: flex;
      flex-direction: column;
      border-radius: 24px;
      border: 1px solid rgba(215, 225, 236, 0.92);
      background: rgba(255, 255, 255, 0.82);
      box-shadow: 0 24px 50px rgba(15, 35, 62, 0.1);

      .task-a-title {
        padding: 18px 20px 14px;
        color: #2f6fed;
        font-size: 20px;
        font-weight: 700;
        text-align: center;
        border-bottom: 1px solid rgba(215, 225, 236, 0.8);
      }

      .task-a-b {
        flex: 1;
        min-height: 0;
        display: grid;
        grid-auto-flow: column;
        grid-auto-columns: minmax(260px, 1fr);
        overflow-x: auto;
      }

      .task-a-box {
        display: flex;
        flex-direction: column;
        min-width: 260px;
        min-height: 0;
        border-right: 1px solid rgba(215, 225, 236, 0.72);

        &:last-child {
          border-right: none;
        }
      }

      .task-a-box-title {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 12px;
        padding: 14px 16px;
        font-weight: 700;
        border-bottom: 1px solid rgba(215, 225, 236, 0.72);
      }

      .star-box {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .star-box-item {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 6px 10px;
        border-radius: 999px;
        background: rgba(244, 248, 252, 0.96);

        img {
          width: 14px;
          height: 14px;
        }

        span {
          font-size: 13px;
          font-weight: 700;
        }

        &:last-child span {
          color: #9aaabd;
        }
      }

      .employee-task {
        flex: 1;
        min-height: 0;
        padding: 14px;
        overflow-y: auto;
      }

      .employee-task-item + .employee-task-item {
        margin-top: 12px;
      }

      .employee-task-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .employee-item-l {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .employee-item-r {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-left: 12px;

        .el-button {
          width: 34px;
          height: 34px;
          margin-left: 0;

          &.exchange-btn {
            ::v-deep .el-icon-sort {
              transform: rotate(90deg);
            }
          }
        }
      }

      .task-a-b-b {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px 16px;
        padding: 16px 20px 20px;
        border-top: 1px solid rgba(215, 225, 236, 0.72);
      }
    }
  }

  .new-item-name {
    color: #142235;
    font-weight: 700;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
  }

  .new-item-type {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 14px;
    font-weight: 600;

    img {
      width: 12px;
      height: 12px;
    }
  }

  .new-item-time {
    color: #7e90a6;
    font-size: 13px;
  }

  .task-type-box {
    display: flex;
    align-items: center;
    gap: 8px;
    color: #516377;
    font-size: 13px;

    .color-box,
    img {
      width: 18px;
      height: 18px;
      margin: 0;
      border-radius: 6px;
    }
  }
}

.el-dialog__wrapper ::v-deep .el-dialog {
  .el-form-item {
    display: flex;
    align-items: center;
    margin-bottom: 18px;

    .el-form-item__label {
      width: 104px;
      padding-top: 0;
      display: flex;
      align-items: center;
      justify-content: flex-end;
      text-align: right;
    }

    .el-form-item__content {
      width: calc(100% - 104px);

      .el-input,
      .el-select {
        width: 100%;
      }
    }

    &.star-form-item {
      .el-form-item__label {
        height: 46px;
        display: flex;
        align-items: center;
        justify-content: flex-end;
        padding-top: 0;

        img {
          width: 28px;
          height: 28px;
        }
      }
    }
  }
}

@media (max-width: 1280px) {
  .app-container {
    overflow: visible;

    .task-content {
      flex-direction: column;
      overflow: visible;
    }

    .task-box,
    .task-allocation {
      width: 100%;
      min-width: 0;
    }
  }
}

@media (max-width: 900px) {
  .app-container {

    .search-box {
      width: 100%;
      justify-content: space-between;
    }

    .task-box {
      grid-template-columns: 1fr;
    }
  }

  .el-dialog__wrapper ::v-deep .el-dialog {
    width: calc(100vw - 32px) !important;
  }
}

@media (max-width: 640px) {
  .app-container {
    overflow: visible;

    .search-box {
      display: block;

      span {
        display: inline-block;
        margin-bottom: 8px;
      }
    }

    .task-allocation {
      flex-direction: column;

      .task-a-l {
        justify-content: center;
      }
    }
  }
}
</style>
