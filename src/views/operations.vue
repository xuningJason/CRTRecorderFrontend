<template>
  <div class="app-container operations">
    <h2>运营管理</h2><p class="muted">记录公司非项目成本：房租、水电、物业、采购等</p>
    <el-form inline>
      <el-form-item><el-select v-model="query.category" clearable placeholder="费用类别"><el-option v-for="x in categories" :key="x" :label="x" :value="x" /></el-select></el-form-item>
      <el-form-item><el-select v-model="query.status" clearable placeholder="状态"><el-option v-for="(label,key) in statuses" :key="key" :label="label" :value="key" /></el-select></el-form-item>
      <el-form-item><el-date-picker v-model="dates" type="daterange" value-format="yyyy-MM-dd" start-placeholder="开始日期" end-placeholder="结束日期" /></el-form-item>
      <el-form-item><el-button type="primary" @click="search">查询</el-button><el-button @click="openCreate">新增费用</el-button></el-form-item>
    </el-form>
    <div class="summary">筛选范围费用合计：<strong>¥{{ money(totalAmount) }}</strong><span>已打款：<strong>¥{{ money(paidAmount) }}</strong></span></div>
    <el-table v-loading="loading" :data="rows" stripe>
      <el-table-column prop="expenseDate" label="费用日期" width="110" /><el-table-column prop="category" label="类别" width="80" />
      <el-table-column prop="title" label="费用名称" min-width="160" show-overflow-tooltip />
      <el-table-column label="金额" width="110"><template slot-scope="s">{{ money(s.row.amountCents / 100) }}</template></el-table-column>
      <el-table-column label="提交人" width="100"><template slot-scope="s">{{ s.row.createUser && s.row.createUser.userName }}</template></el-table-column>
      <el-table-column label="状态" width="100"><template slot-scope="s"><el-tag :type="s.row.status === 'paid' ? 'success' : 'warning'">{{ statuses[s.row.status] }}</el-tag></template></el-table-column>
      <el-table-column label="附件" min-width="160"><template slot-scope="s"><el-button type="text" @click="preview([s.row.voucherKey])">凭证</el-button><el-button v-if="s.row.invoiceKeys.length" type="text" @click="preview(s.row.invoiceKeys)">发票({{ s.row.invoiceKeys.length }})</el-button><el-button v-if="s.row.receiptKey" type="text" @click="preview([s.row.receiptKey])">回单</el-button></template></el-table-column>
      <el-table-column prop="remark" label="备注" min-width="120" show-overflow-tooltip />
      <el-table-column label="操作" min-width="230"><template slot-scope="s"><el-button v-if="s.row.status === 'pending'" type="text" @click="edit(s.row)">编辑</el-button><el-button v-if="s.row.status === 'pending'" type="text" :disabled="saving" @click="approve(s.row)">审批</el-button><el-button v-if="s.row.status === 'approved'" type="text" @click="openUpload(s.row,'pay')">上传回单</el-button><el-button type="text" @click="openUpload(s.row,'invoices')">补发票</el-button><el-button v-if="s.row.status === 'pending'" type="text" :disabled="saving" @click="remove(s.row)">删除</el-button></template></el-table-column>
    </el-table>
    <el-pagination :current-page.sync="query.pageNum" :page-size="query.pageSize" :total="total" layout="total, prev, pager, next" @current-change="fetchRows" />
    <el-dialog :title="form._id ? '编辑运营费用' : '新增运营费用'" :visible.sync="createVisible" width="620px" :close-on-click-modal="false">
      <el-form label-width="90px"><el-form-item label="费用名称" required><el-input v-model.trim="form.title" maxlength="120" /></el-form-item><el-form-item label="费用类别" required><el-select v-model="form.category"><el-option v-for="x in categories" :key="x" :label="x" :value="x" /></el-select></el-form-item><el-form-item label="金额（元）" required><el-input v-model.trim="form.amount" /></el-form-item><el-form-item label="费用日期" required><el-date-picker v-model="form.expenseDate" value-format="yyyy-MM-dd" /></el-form-item><el-form-item label="凭证" required><business-upload-field :file-name="voucherName" accept=".pdf,.jpg,.jpeg,.png,.webp" @success="voucherUploaded" @clear="clearVoucher" /></el-form-item><el-form-item label="备注"><el-input v-model="form.remark" type="textarea" maxlength="2000" /></el-form-item></el-form>
      <span slot="footer"><el-button @click="createVisible=false">取消</el-button><el-button type="primary" :loading="saving" @click="create">提交审批</el-button></span>
    </el-dialog>
    <el-dialog :title="uploadAction === 'pay' ? '上传回单并确认打款' : '补充发票'" :visible.sync="uploadVisible" width="560px" :close-on-click-modal="false"><business-upload-field :key="uploadSession" :multiple="uploadAction === 'invoices'" :file-name="uploadNames[0] || ''" :file-names="uploadNames" accept=".pdf,.jpg,.jpeg,.png,.webp" @success="uploaded" @clear="clearUploads" @remove="removeUpload" /><span slot="footer"><el-button @click="uploadVisible=false">取消</el-button><el-button type="primary" :loading="saving" :disabled="!uploadKeys.length" @click="saveUpload">保存</el-button></span></el-dialog>
    <el-dialog title="附件查看" :visible.sync="previewVisible" width="85%"><div v-for="(url,i) in previewUrls" :key="i" class="preview-file"><a :href="url" target="_blank" rel="noopener noreferrer">打开 / 下载附件 {{ i+1 }}</a><iframe :src="url" title="附件预览" /></div></el-dialog>
  </div>
</template>
<script>
import request from '@/utils/request'
import BusinessUploadField from '@/components/BusinessUploadField'
import { checkFileUrl } from '@/api/project'
export default {
  name: 'Operations', components: { BusinessUploadField },
  data() { return { categories: ['房租','水电','物业','采购','其他'], statuses: { pending: '待审批', approved: '待打款', paid: '已打款' }, query: { pageNum: 1, pageSize: 10, category: '', status: '' }, dates: [], rows: [], total: 0, totalAmount: 0, paidAmount: 0, loading: false, saving: false, createVisible: false, form: {}, voucherName: '', uploadVisible: false, uploadAction: '', uploadId: '', uploadKeys: [], uploadNames: [], uploadSession: 0, previewVisible: false, previewUrls: [], requestId: 0 } },
  created() { this.fetchRows() },
  methods: {
    money(v) { return Number(v || 0).toFixed(2) },
    async fetchRows() { const id = ++this.requestId; this.loading=true; try { const { data } = await request({ url:'/operations', method:'get', params: { ...this.query, startDate: this.dates && this.dates[0], endDate: this.dates && this.dates[1] } }); if(id!==this.requestId)return; Object.assign(this,{rows:data.rows,total:data.total,totalAmount:data.totalAmount,paidAmount:data.paidAmount}) } catch(e) { this.$message.error('运营费用加载失败，请确认权限及后端版本') } finally { if(id===this.requestId)this.loading=false } },
    search() { this.query.pageNum=1; this.fetchRows() },
    openCreate() { this.form={ title:'',category:'房租',amount:'',expenseDate:[new Date().getFullYear(), String(new Date().getMonth()+1).padStart(2,'0'), String(new Date().getDate()).padStart(2,'0')].join('-'),remark:'',voucherKey:'' }; this.voucherName=''; this.createVisible=true },
    edit(row) { this.form={...row, amount:String(row.amountCents/100)}; this.voucherName=row.voucherKey.split('/').pop();this.createVisible=true },
    voucherUploaded(f) { this.form.voucherKey=f.objectKey; this.voucherName=f.originalName }, clearVoucher() { this.form.voucherKey=''; this.voucherName='' },
    async create() { if(this.saving)return; if(!this.form.title || !this.form.expenseDate || !this.form.voucherKey || !/^\d+(\.\d{1,2})?$/.test(this.form.amount) || Number(this.form.amount)<=0)return this.$message.error('请完整填写费用信息，金额须大于零且最多两位小数'); this.saving=true; try { await request({url:this.form._id ? '/operations/'+this.form._id+'/edit' : '/operations',method:'post',data:this.form}); this.createVisible=false; this.search() } catch(e) { this.$message.error('提交失败，请检查填写内容') } finally {this.saving=false} },
    async action(row,action,tip) { try { await this.$confirm(tip,'确认'); } catch(e){return} if(this.saving)return; this.saving=true; try { await request({url:`/operations/${row._id}/${action}`,method:'post',data:{}}); await this.fetchRows() } catch(e){this.$message.error('操作失败，记录可能已变化，请刷新')} finally{this.saving=false} },
    approve(row){this.action(row,'approve','确认审批通过这笔运营费用？')}, remove(row){this.action(row,'delete','确认删除这笔待审批费用？')},
    openUpload(row,action){this.uploadId=row._id;this.uploadAction=action;this.clearUploads();this.uploadSession++;this.uploadVisible=true},
    clearUploads(){this.uploadKeys=[];this.uploadNames=[]}, removeUpload(i){this.uploadKeys.splice(i,1);this.uploadNames.splice(i,1)},
    uploaded(f){if(this.uploadAction==='pay')this.clearUploads();if(!this.uploadKeys.includes(f.objectKey)){this.uploadKeys.push(f.objectKey);this.uploadNames.push(f.originalName)}},
    async saveUpload(){if(this.saving || !this.uploadKeys.length)return;this.saving=true;try{await request({url:`/operations/${this.uploadId}/${this.uploadAction}`,method:'post',data:this.uploadAction==='pay'?{receiptKey:this.uploadKeys[0]}:{invoiceKeys:this.uploadKeys}});this.uploadVisible=false;await this.fetchRows()}catch(e){this.$message.error('保存失败，请刷新后检查状态')}finally{this.saving=false}},
    async preview(keys){this.previewUrls=[];try{const results=await Promise.all(keys.map(checkFileUrl));this.previewUrls=results.map(r=>r.data.url);this.previewVisible=true}catch(e){this.$message.error('附件加载失败')}}
  }
}
</script>
<style scoped>
.operations { background: #fff; border-radius: 12px; min-height: 70vh; }
.muted { color: #737d8c; }.summary { padding: 18px; background: #eef5ff; border-radius: 8px; margin-bottom: 18px; }.summary span { margin-left: 30px; }.el-pagination { margin-top: 20px; }.preview-file { margin-bottom: 20px; }.preview-file iframe { display: block; border: 0; width: 100%; height: 60vh; margin-top: 10px; }
</style>
