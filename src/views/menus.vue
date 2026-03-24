<template>
    <div class="app-container">
        <div class="list-top action-bar">
            <el-button class="add-menu-btn" type="primary" @click="addMenus">创建菜单</el-button>
        </div>
        <div class="list-box">
            <el-table
                :data="tableData"
                height="100%"
                stripe
            >
                <el-table-column
                    label="菜单代号"
                    prop="name"
                    align="center"
                ></el-table-column>
                <el-table-column
                    label="菜单名"
                    prop="title"
                    align="center"
                ></el-table-column>
                <el-table-column
                    label="主PATH"
                    prop="parentPath"
                    align="center"
                ></el-table-column>
                <el-table-column
                    label="副PATH"
                    prop="path"
                    align="center"
                ></el-table-column>
                <el-table-column
                    label="组件路径"
                    prop="component"
                    align="center"
                ></el-table-column>
                <el-table-column
                    label="图标"
                    prop="icon"
                    align="center"
                ></el-table-column>
                <el-table-column
                    label="操作"
                    align="center"
                >
                    <template slot-scope="scope">
                        <el-button type="text" @click="editMenu(scope.row._id)">编辑</el-button>
                        <el-button type="text" style="color: #F56C6C" @click="deleteMenu(scope.row._id)">删除</el-button>
                    </template>
                </el-table-column>
            </el-table>
        </div>
        <el-dialog
            :title="dialogTitle"
            :visible.sync="dialogVisible"
            :close-on-click-modal="false"
            :center="true"
            destroy-on-close append-to-body @close="closeDialog"
        >
            <el-form :model="form" ref="form" :rules="rules">
                <el-form-item prop="name" label="菜单代号：">
                    <el-input v-model="form.name" clearable placeholder="请输入"></el-input>
                </el-form-item>
                <el-form-item prop="title" label="菜单名：">
                    <el-input v-model="form.title" clearable placeholder="请输入"></el-input>
                </el-form-item>
                <el-form-item label="主PATH：">
                    <el-input v-model="form.parentPath" clearable placeholder="请输入"></el-input>
                </el-form-item>
                <el-form-item prop="path" label="副PATH：">
                    <el-input v-model="form.path" clearable placeholder="请输入"></el-input>
                </el-form-item>
                <el-form-item prop="component" label="组件路径：">
                    <el-input v-model="form.component" clearable placeholder="请输入"></el-input>
                </el-form-item>
                <el-form-item prop="icon" label="图标：">
                    <el-input v-model="form.icon" clearable placeholder="请输入"></el-input>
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
import { createRoute, deleteRoute, getRouteDetail, updateRoute, getRoutesList } from '@/api/menu'
export default {
    name: 'MenuManage',
    data() {
        return {
            tableData: [],
            form: {
                id: '',
                name: '',
                title: '',
                parentPath: '',
                path: '',
                component: '',
                icon: ''
            },
            dialogVisible: false,
            dialogTitle: '新增菜单',
            rules: {
                name: [{ required: true, message: '请输入菜单代号', trigger: 'blur' }],
                title: [{ required: true, message: '请输入菜单名', trigger: 'blur' }],
                path: [{ required: true, message: '请输入副PATH', trigger: 'blur' }],
                component: [{ required: true, message: '组件路径', trigger: 'blur' }],
                icon: [{ required: true, message: '请输入图标', trigger: 'blur' }]
            }
        }
    },
    created() {
        this.getMenuList()
    },
    methods: {
        async editMenu(id) {
            const { data } = await getRouteDetail(id)
            this.form = {
                id,
                name: data.name || '',
                title: data.title || '',
                parentPath: data.parentPath || '',
                path: data.path || '',
                component: data.component || '',
                icon: data.icon || '',
            }
            this.dialogTitle = '编辑菜单'
            this.dialogVisible = true
        },
        addMenus() {
          this.dialogTitle = '新增菜单'
          this.dialogVisible = true
        },
        closeDialog() {
            this.dialogVisible = false
            this.form = {
                id: '',
                name: '',
                title: '',
                parentPath: '',
                path: '',
                component: '',
                icon: ''
            }
        },
        sure() {
            this.$refs.form.validate(async v => {
                if (v) {
                    const obj = JSON.parse(JSON.stringify(this.form))
                    if (this.dialogTitle === '新增菜单') {
                        delete obj.id
                        await createRoute(obj)
                        this.$message.success('新增菜单成功')
                    } else {
                        await updateRoute(obj)
                        this.$message.success('编辑菜单成功')
                    }
                    this.closeDialog()
                    this.getMenuList()
                }
            })
        },
        async getMenuList() {
            const { data } = await getRoutesList()
            this.tableData = data
        },
        deleteMenu(id) {
            this.$confirm('删除菜单后不能恢复，是否继续？', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'error'
            }).then(async () => {
                await deleteRoute(id)
                this.$message.success('删除成功')
                this.getMenuList()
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
}

.action-bar {
  align-items: center;
  justify-content: flex-start;
  padding-top: 14px;
  padding-bottom: 14px;
}

.list-box {
  flex: 1;
  min-height: 420px;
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
    }
  }
}

@media (max-width: 900px) {
  .el-dialog__wrapper ::v-deep .el-dialog {
    width: calc(100vw - 32px) !important;
  }
}
</style>
