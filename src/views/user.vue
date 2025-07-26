<template>
    <div class="app-container">
        <el-table
            :data="tableData"
            height="100%"
            stripe
        >
            <el-table-column
                label="用户名"
                prop="userName"
                align="center"
            ></el-table-column>
            <el-table-column
                label="手机号"
                prop="phoneNumber"
                align="center"
            ></el-table-column>
            <el-table-column
                label="限额"
                prop="amountLimit"
                align="center"
            ></el-table-column>
            <el-table-column
                label="注册时间"
                align="center"
            >
                <template slot-scope="scope">
                    <span>{{ handleTimeView(scope.row.createdAt) }}</span>
                </template>
            </el-table-column>
<!--            <el-table-column-->
<!--                label="编辑权限"-->
<!--                prop="editAble"-->
<!--                align="center"-->
<!--            >-->
<!--                <template slot-scope="scope">-->
<!--                    <el-switch v-model="scope.row.editAble" :disabled="!editable" active-color="#13ce66" inactive-color="#ff4949" @change="changeEditAble($event, scope.row._id, scope.$index)"></el-switch>-->
<!--                </template>-->
<!--            </el-table-column>-->
<!--            <el-table-column-->
<!--                label="员工权限"-->
<!--                prop="employee"-->
<!--                align="center"-->
<!--            >-->
<!--                <template slot-scope="scope">-->
<!--                    <el-switch v-model="scope.row.employee" :disabled="!editable" active-color="#13ce66" inactive-color="#ff4949" @change="changeEmployee($event, scope.row._id, scope.$index)"></el-switch>-->
<!--                </template>-->
<!--            </el-table-column>-->
            <el-table-column
                label="角色"
                align="center"
            >
                <template slot-scope="scope">
                    <span>{{ dealUserRole(scope.row.role) }}</span>
                </template>
            </el-table-column>
            <el-table-column
                label="操作"
                align="center"
            >
                <template slot-scope="scope">
                    <el-button type="text" @click="updateLimit(scope.$index, scope.row._id, scope.row.amountLimit)">编辑限额</el-button>
                    <el-button type="text" style="color: #1ab394" @click="editUserRole(scope.row._id)">编辑角色</el-button>
                    <el-button type="text" style="color: #F56C6C;" @click="deleteUser(scope.row._id)">删除</el-button>
                </template>
            </el-table-column>
        </el-table>
        <el-dialog title="编辑限额" :visible.sync="dialogVisible" :close-on-click-modal="false" :center="true" destroy-on-close>
            <el-form :model="form" ref="form" :rules="rules">
                <el-form-item label="限额：" prop="amountLimit">
                    <el-input-number step-strictly :precision="1" :controls="false" placeholder="请输入限额值" :min="1" v-model="form.amountLimit"></el-input-number>
                </el-form-item>
            </el-form>
            <span slot="footer" class="dialog-footer">
                <el-button @click="dialogVisible = false">取 消</el-button>
                <el-button type="primary" @click="sureUpdateAmountLimit">确 定</el-button>
            </span>
        </el-dialog>
        <el-dialog title="编辑角色" :visible.sync="roleDialogVisible" :close-on-click-modal="false" destroy-on-close width="800" :center="true" @close="closeRoleDialog">
            <el-form :model="roleForm" ref="roleForm" :rules="roleRules">
                <el-form-item label="角色：" prop="roles">
                    <el-checkbox-group v-model="roleForm.roles">
                        <el-checkbox v-for="item in roleList" :key="item._id" :label="item._id">{{ item.name }}</el-checkbox>
                    </el-checkbox-group>
                </el-form-item>
            </el-form>
            <span slot="footer" class="dialog-footer">
                <el-button @click="closeRoleDialog">取 消</el-button>
                <el-button type="primary" @click="sureEditRole">确 定</el-button>
            </span>
        </el-dialog>
    </div>
</template>

<script>
import { getUserList, updataUserEditable, updateUserAmountLimit, deleteUserById, updateUserEmployee, getUserRoleInfo, bindRole2User } from '@/api/login'
import { getRoleList } from '@/api/role'
import { mapGetters } from 'vuex';
const roleValidator = (rule, value, callback) => {
    if (!value || value.length < 1) {
        callback(new Error('请选择角色'))
    } else {
        callback()
    }
}

export default {
    name: 'UserManage',
    data() {
        return {
            tableData: [],
            dialogVisible: false,
            form: {
                amountLimit: 0,
                id: ''
            },
            rules: {
                amountLimit: [
                    { required: true, trigger: 'blur', message: '请输入限额值' }
                ]
            },
            roleDialogVisible: false,
            roleList: [],
            roleForm: {
                id: '',
                roles: []
            },
            roleRules: {
                roles: [{ required: true, message: '请选择角色', validator: roleValidator }]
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
        this.getRoleList()
        this.getList()
    },
    methods: {
        async getRoleList() {
            const { data } = await getRoleList()
            this.roleList = data
        },
        closeRoleDialog() {
            this.$refs.roleForm.clearValidate()
            this.roleDialogVisible = false
            this.roleForm = {
                roles: []
            }
        },
        async editUserRole(id) {
            const { data } = await getUserRoleInfo(id)
            this.roleForm = {
                id,
                roles: data.map(item => item._id)
            }
            this.roleDialogVisible = true
        },
        sureEditRole() {
            this.$refs.roleForm.validate(async v => {
                if (v) {
                    const obj = JSON.parse(JSON.stringify(this.roleForm))
                    await bindRole2User(obj)
                    this.$message.success('编辑成功')
                    this.closeRoleDialog()
                    this.getList()
                }
            })
        },
        dealUserRole(arr) {
            return arr.map(item => item.name).join('，')
        },
        sureUpdateAmountLimit() {
            this.$refs.form.validate(async v => {
                if (v) {
                    await updateUserAmountLimit(this.form)
                    this.dialogVisible = false
                    this.getList()
                } else {

                }
            })
        },
        handleTimeView(time) {
            const date = new Date(time)
            const year = date.getFullYear()
            const month = String(date.getMonth() + 1).padStart(2, '0')
            const day = String(date.getDate()).padStart(2, '0');
            const hours = String(date.getHours()).padStart(2, '0');
            const minutes = String(date.getMinutes()).padStart(2, '0');
            const seconds = String(date.getSeconds()).padStart(2, '0');

            return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
        },
        async changeEditAble(val, id, index) {
            const param = {
                editable: val,
                id
            }
            try {
                updataUserEditable(param).then(res => {
                    this.$message.success('编辑成功')
                }).catch(err => {
                    const obj = JSON.parse(JSON.stringify(this.tableData[index]))
                    obj.editAble = !val
                    this.$set(this.tableData, index, obj)
                })
            } catch(err) {
                this.$message.error('编辑失败')
                const obj = JSON.parse(JSON.stringify(this.tableData[index]))
                obj.editAble = !val
                this.$set(this.tableData, index, obj)
            }

        },
        async changeEmployee(val, id, index) {
            const param = {
                employee: val,
                id
            }
            try {
                updateUserEmployee(param).then(res => {
                    this.$message.success('编辑成功')
                }).catch(err => {
                    const obj = JSON.parse(JSON.stringify(this.tableData[index]))
                    obj.employee = !val
                    this.$set(this.tableData, index, obj)
                })
            } catch(err) {
                this.$message.error('编辑失败')
                const obj = JSON.parse(JSON.stringify(this.tableData[index]))
                obj.employee = !val
                this.$set(this.tableData, index, obj)
            }
        },
        updateLimit(index, id, amountLimit) {
            this.dialogVisible = true
            this.form.amountLimit = amountLimit
            this.form.id = id
        },
        async getList() {
            const { data } = await getUserList()
            this.tableData = data
        },
        deleteUser(id) {
            this.$confirm('删除用户后不能恢复，是否继续？', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'error'
            }).then(async () => {
                await deleteUserById(id)
                this.$message.success('删除成功')
                await this.getList()
            })
        }
    }
}
</script>

<style scoped lang="scss">
    .app-container .el-table{
        ::v-deep .el-table__body-wrapper{
          height: calc(100% - 44px)!important;
          overflow-y: auto;
        }
      }
      .el-dialog__wrapper ::v-deep .el-dialog{
        width: 400px;
        .el-form{
            .el-form-item{
                .el-input-number{
                    .el-input__inner{
                        text-align: left;
                    }
                }
                .el-form-item__error{
                    padding-left: 70px;
                }
            }
        }
      }
</style>
