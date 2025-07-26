<template>
    <div class="app-container">
        <el-button type="primary" class="add-role-btn" @click="addRole">新增角色</el-button>
        <div class="list-box">
            <el-table
                :data="tableData"
                height="100%"
                stripe
            >
                <el-table-column
                    label="角色名"
                    prop="name"
                    align="center"
                ></el-table-column>
                <el-table-column
                    label="角色代码"
                    prop="type"
                    align="center"
                ></el-table-column>
                <el-table-column
                    label="菜单权限"
                    align="center"
                >
                    <template slot-scope="scope">
                        <span>{{ getMenusNames(scope.row.menus) }}</span>
                    </template>
                </el-table-column>
                <el-table-column
                    label="操作"
                    align="center"
                >
                    <template slot-scope="scope">
                        <el-button type="text" @click="editRole(scope.row._id)">编辑</el-button>
                    </template>
                </el-table-column>
            </el-table>
        </div>
        <el-dialog :visible.sync="dialogVisible" :close-on-click-modal="false" :title="dialogTitle" :center="true" destroy-on-close @close="closeDialog">
            <el-form :model="form" ref="form" :rules="rules">
                <el-form-item label="角色名：" prop="name">
                    <el-input v-model="form.name" clearable placeholder="请输入"></el-input>
                </el-form-item>
                <el-form-item label="角色代码：" prop="type">
                    <el-input v-model="form.type" clearable placeholder="请输入"></el-input>
                </el-form-item>
                <el-form-item label="菜单权限：">
                    <el-checkbox-group v-model="form.menus">
                        <el-checkbox v-for="item in menuList" :key="item._id" :label="item._id">{{ item.title }}</el-checkbox>
                    </el-checkbox-group>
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
import { createRole, getRoleDetail, updateRole, getRoleList } from '@/api/role'
import { getRoutesList } from '@/api/menu'
export default {
    name: 'RoleManagement',
    data() {
        return {
            tableData: [],
            form: {
                id: '',
                name: '',
                type: '',
                menus: []
            },
            menuList: [],
            rules: {
                name: [{ required: true, message: '请输入角色名称', trigger: 'blur' }],
                type: [{ required: true, message: '请输入角色代码', trigger: 'blur' }]
            },
            dialogVisible: false,
            dialogTitle: '新增角色'
        }
    },
    created() {
        this.getRoutesList()
        this.getRoleList()
    },
    methods: {
        getMenusNames(arr) {
            return arr.map(item => item.title).join('，')
        },
        closeDialog() {
            this.dialogVisible = false
            this.form = {
                id: '',
                name: '',
                type: '',
                menus: []
            }
        },
        async editRole(id) {
            const { data } = await getRoleDetail(id)
            this.form = {
                id,
                name: data.name || '',
                type: data.type || '',
                menus: data.menus?.map(m => m._id)
            }
            this.dialogTitle = '编辑角色'
            this.dialogVisible = true
        },
        sure() {
            this.$refs.form.validate(async v => {
                if (v) {
                    const obj = JSON.parse(JSON.stringify(this.form))
                    if (this.dialogTitle === '新增角色') {
                        delete obj.id
                        await createRole(obj)
                        this.$message.success('新增角色成功')
                    } else {
                        await updateRole(obj)
                        this.$message.success('编辑角色成功')
                    }
                    this.closeDialog()
                    this.getRoleList()
                }
            })
        },
        addRole() {
            this.dialogTitle = '新增角色'
            this.dialogVisible = true
        },
        async getRoutesList() {
            const { data } = await getRoutesList()
            this.menuList = data
        },
        async getRoleList() {
            const { data } = await getRoleList()
            this.tableData = data
        }
    }
}
</script>

<style scoped lang="scss">
.add-role-btn{
    margin-bottom: 20px;
}
.list-box{
    height: calc(100% - 56px);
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
