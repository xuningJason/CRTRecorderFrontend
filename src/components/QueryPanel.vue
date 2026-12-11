<template>
  <section class="query-panel">
    <button type="button" class="query-panel__toggle" :aria-expanded="expanded" @click="expanded = !expanded">
      <i class="el-icon-search" /> 查询条件
      <span>{{ expanded ? '收起' : '展开' }}</span>
      <i :class="expanded ? 'el-icon-arrow-up' : 'el-icon-arrow-down'" />
    </button>
    <el-collapse-transition><div v-show="expanded"><slot /></div></el-collapse-transition>
  </section>
</template>
<script>
export default {
  name: 'QueryPanel',
  data() { return { expanded: false } }
}
</script>
<style lang="scss" scoped>
.query-panel { flex: none; margin-bottom: 14px; border: 1px solid #dce5f2; border-radius: 14px; background: #fff; overflow: hidden; }
.query-panel__toggle { display: flex; align-items: center; gap: 10px; width: 100%; padding: 12px 16px; border: 0; background: transparent; color: #409eff; cursor: pointer; }
.query-panel__toggle span { margin-left: auto; }
.query-panel__toggle[aria-expanded="true"] { border-bottom: 1px solid #edf1f7; }
.query-panel ::v-deep .list-top, .query-panel ::v-deep .search-box { margin: 0; border: 0; border-radius: 0; box-shadow: none; background: transparent; }
</style>
