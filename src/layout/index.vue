<template>
  <div :class="classObj" class="app-wrapper" :style="{'--current-color': theme}">
    <div v-if="device==='mobile'&&sidebar.opened" class="drawer-bg" @click="handleClickOutside"/>
    <sidebar v-if="!sidebar.hide" class="sidebar-container"/>
    <div :class="{hasTagsView:needTagsView,sidebarHide:sidebar.hide}" :style="mainContainerStyle" class="main-container">
      <div :class="{'fixed-header':fixedHeader}">
        <navbar/>
        <tags-view v-if="needTagsView"/>
      </div>
      <app-main/>
      <right-panel>
        <settings/>
      </right-panel>
    </div>
  </div>
</template>

<script>
import RightPanel from '@/components/RightPanel'
import { AppMain, Navbar, Settings, Sidebar, TagsView } from './components'
import ResizeMixin from './mixin/ResizeHandler'
import { mapState } from 'vuex'
import variables from '@/assets/styles/variables.scss'

export default {
  name: 'Layout',
  components: {
    AppMain,
    Navbar,
    RightPanel,
    Settings,
    Sidebar,
    TagsView
  },
  mixins: [ResizeMixin],
  data() {
    return {
      needTagsView: false
    }
  },
  computed: {
    ...mapState({
      theme: state => state.settings.theme,
      sideTheme: state => state.settings.sideTheme,
      sidebar: state => state.app.sidebar,
      device: state => state.app.device,
      fixedHeader: state => state.settings.fixedHeader
    }),
    mainContainerStyle() {
      const isMobile = this.device === 'mobile'
      const paddingTop = this.fixedHeader
        ? (this.needTagsView ? (isMobile ? 96 : 108) : (isMobile ? 64 : 74))
        : (isMobile ? 12 : 14)

      return {
        '--app-main-padding-top': `${paddingTop}px`,
        '--app-main-padding-x': isMobile ? '12px' : '16px',
        '--app-main-padding-bottom': isMobile ? '12px' : '16px'
      }
    },
    classObj() {
      return {
        hideSidebar: !this.sidebar.opened,
        openSidebar: this.sidebar.opened,
        withoutAnimation: this.sidebar.withoutAnimation,
        mobile: this.device === 'mobile'
      }
    },
    variables() {
      return variables
    }
  },
  methods: {
    handleClickOutside() {
      this.$store.dispatch('app/closeSideBar', { withoutAnimation: false })
    }
  }
}
</script>

<style lang="scss" scoped>
  @import "~@/assets/styles/mixin.scss";
  @import "~@/assets/styles/variables.scss";

  .app-wrapper {
    @include clearfix;
    position: relative;
    height: 100vh;
    min-height: 100vh;
    width: 100%;
    overflow: hidden;
    background:
      radial-gradient(circle at top, rgba(47, 111, 237, 0.12), transparent 24%),
      linear-gradient(180deg, #f7fbff 0%, #eef4f9 48%, #e7eef6 100%);

    &.mobile.openSidebar {
      position: fixed;
      top: 0;
      height: 100vh;
    }
  }

  .drawer-bg {
    background: #000;
    opacity: 0.3;
    width: 100%;
    top: 0;
    height: 100%;
    position: absolute;
    z-index: 999;
  }

  .fixed-header {
    position: fixed;
    top: 16px;
    right: 16px;
    z-index: 12;
    width: calc(100% - #{$base-sidebar-width});
    transition: width 0.28s, left 0.28s;
    border-radius: 24px;
  }

  .hideSidebar .fixed-header {
    width: calc(100% - 70px);
  }

  .sidebarHide .fixed-header {
    width: calc(100% - 32px);
  }

  .mobile .fixed-header {
    top: 0;
    right: 0;
    width: 100%;
    border-radius: 0;
  }

  .mobile.app-wrapper {
    height: auto;
    overflow: visible;
  }
</style>
