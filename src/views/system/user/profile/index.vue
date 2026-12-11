<template>
  <div class="app-container">
    <query-panel>
<div class="list-top">
      <div class="search-item">
        <span class="search-label">用户名：</span>
        <el-select v-model="params.phone" filterable clearable :disabled="!editable" placeholder="请选择用户">
          <el-option
            v-for="item in userList"
            :key="item.phoneNumber"
            :label="item.userName"
            :value="item.phoneNumber"
          ></el-option>
        </el-select>
      </div>
      <div class="search-item">
        <span class="search-label">时间范围：</span>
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
        <span class="search-label">记录类型：</span>
        <el-select v-model="params.type" clearable placeholder="请选择类型">
          <el-option
            v-for="item in typeArray"
            :key="item.id"
            :label="item.value"
            :value="item.id"
          ></el-option>
        </el-select>
      </div>
      <el-button type="primary" style="width: 120px;" @click="search">查询</el-button>
        <el-button style="width: 120px;" @click="exportXlsx">导出</el-button>
    </div>
</query-panel>

    <div class="list-box">
      <el-table
        :data="tableData"
        height="100%"
        stripe
      >
        <el-table-column
          label="用户名"
          align="center"
        >
          <template slot-scope="scope">
            <span>{{ scope.row.userId.userName }}</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="recordTime"
          label="记录日期"
          align="center"
        >
          <template slot-scope="scope">
            <span>{{ handleTimeView(scope.row.recordTime) }}</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="amount"
          label="记录金额"
          align="center"
        >
          <template slot-scope="scope">
            <span :class="{'red': scope.row.type !== 2}" style="color: #67C23A;">{{ scope.row.amount }}</span>
          </template>
        </el-table-column>
        <el-table-column
          label="记录类型"
          align="center"
        >
          <template slot-scope="scope">
              <span :class="{'red': scope.row.type !== 2}" style="color: #67C23A;">{{ getTypeName(scope.row.type) }}</span>
          </template>
        </el-table-column>>
        <el-table-column
          prop="remark"
          label="记录备注"
          align="center"
          show-overflow-tooltip
        ></el-table-column>

      </el-table>
    </div>
    <div class="page-box">
      <div class="page-box-left">
        支出：<span style="padding-right: 10px;">{{ Math.round(totalSpend * 100) / 100 }}</span>
        转入：<span style="color: #67C23A;padding-right: 10px;">{{ Math.round(totalAmount * 100) / 100 }}</span>
        总计：<span style="color: #E6A23C;">{{ Math.round((totalSpend - totalAmount) * 100) / 100 }}</span>
      </div>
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

  </div>
</template>

<script>
import { getUserList } from '@/api/login'
import { getRecordList, getAllRecords } from '@/api/record'
import { mapGetters } from 'vuex'
import * as XLSX from 'xlsx'
import FileSaver from 'file-saver'

export default {
  name: "Profile",
  data() {
    return {
      typeArray: [
            { id: 0, value: '采购' },
            { id: 1, value: '差旅' },
            { id: 2, value: '转入' },
            { id: 3, value: '市内出差车补' },
            { id: 4, value: '市内出差饭补' },
      ],
      userList: [],
      params: {
        phone: '',
        startTime: '',
        endTime: '',
        type: ''
      },
      pageParams: {
        pageNum: 1,
        pageSize: 10
      },
      total: 0,
      totalAmount: 0,
      totalSpend: 0,
      timeData: [],
      tableData: [],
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
        }
    };
  },
  computed: {
    ...mapGetters([
      'editable',
      'phoneNumber'
    ])
  },
  created() {
    this.params.phone = this.phoneNumber
    this.getUserList()
    this.search()
  },
  methods: {
      async exportXlsx() {
          this.initParams()
          const params = {
              phone: this.params.phone,
              type: this.params.type,
              startTime: this.params.startTime,
              endTime: this.params.endTime
          }
          const header = ['姓名', '项目', '金额', '时间', '类型']
          const { data } = await getAllRecords(params)
          const tableData = data.data.map(item => {
              return [
                  item.userId.userName, item.remark, item.amount, this.handleTimeView(item.recordTime), this.getTypeName(item.type)
              ]
          })
          console.log(tableData)
          const wsData = [header, ...tableData]

          const ws = XLSX.utils.aoa_to_sheet(wsData)

          const wb = XLSX.utils.book_new()

          XLSX.utils.book_append_sheet(wb, ws, 'Sheet1')

          const wbout = XLSX.write(wb, {
              bookType: 'xlsx',
              type: 'array'
          })

          const blob = new Blob([wbout], {
              type: 'application/octet-stream'
          })
          const fiLeName = `${this.userList.find(m => m.phoneNumber === params.phone)?.userName}${params.startTime.substr(0, 10)}~${params.endTime.substr(0, 10)}记录.xlsx`
          FileSaver.saveAs(blob, fiLeName)
      },
    getTypeName(type) {
      return this.typeArray.find(item => item.id === type)?.value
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
    search() {
      this.initParams()
      this.getRecordList(this.pageParams)
    },
    initParams(){
      if (Array.isArray(this.timeData) && this.timeData.length === 2 && this.timeData[0] && this.timeData[1]) {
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
    async getUserList(){
      const { data } = await getUserList()
      this.userList = data.filter(item => item.userName)
    },
    async getRecordList(params) {
      this.tableData = []
      const { data } = await getRecordList(params)
      this.tableData = data.data
      this.total = data.pagination.total
      this.totalAmount = data.pagination.totalAmount
      this.totalSpend = data.pagination.totalSpend
    },
    handleSizeChange(val) {
      this.pageParams.pageSize = val
      this.pageParams.pageNum = 1
      this.getRecordList(this.pageParams)
    },
    handleCurrentChange(val) {
      this.pageParams.pageNum = val
      this.getRecordList(this.pageParams)
    }
  }
};
</script>

<style scoped lang="scss">
  .red{
    color: #F56C6C!important;
  }
  .app-container{
    height: 100%;
    width: 100%;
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
        .search-label{
          font-size: 14px;
          color: #222;
        }
      }
    }
    .list-box{
      width: 100%;
      height: calc(100% - 98px - 50px);
      margin-bottom: 20px;
      .el-table{
        ::v-deep .el-table__body-wrapper{
          height: calc(100% - 44px)!important;
          overflow-y: auto;
        }
      }
    }
    .el-pagination{
      text-align: center;
    }
    .page-box{
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      .page-box-left{
        position: absolute;
        left: 0;
        color: #909399;
        font-size: 20px;
        span{
          color: #F56C6C;
          font-weight: 600;
        }
      }
    }
  }
</style>
