<template>
  <div class="auth-page login">
    <div class="auth-shell">
      <section class="auth-hero">
        <span class="auth-eyebrow">CRTRecorder Workspace</span>
        <h1>让项目、任务与经营台账在一个工作台中协同运转</h1>
        <p>
          聚合项目跟进、任务分派、支出审核与权限管理，让日常业务流程更清晰、更稳定。
        </p>
        <div class="auth-highlights">
          <div class="highlight-card">
            <strong>项目与回款</strong>
            <span>集中查看项目状态、合同信息与年度台账。</span>
          </div>
          <div class="highlight-card">
            <strong>任务分派</strong>
            <span>通过统一视图查看待分配、进行中与已完成事项。</span>
          </div>
          <div class="highlight-card">
            <strong>支出审核</strong>
            <span>围绕凭证、回单、发票形成闭环记录。</span>
          </div>
        </div>
      </section>

      <section class="auth-card">
        <div class="auth-brand">
          <img :src="logo" alt="CRTRecorder logo" class="brand-logo">
          <div>
            <span>欢迎回来</span>
            <strong>{{ title }}</strong>
          </div>
        </div>

        <el-form ref="loginForm" :model="loginForm" :rules="loginRules" class="login-form">
          <h3 class="title">登录系统</h3>
          <p class="subtitle">使用已绑定手机号和登录密码进入工作台。</p>

          <el-form-item prop="phone">
            <el-input
              v-model="loginForm.phone"
              type="text"
              auto-complete="off"
              placeholder="请输入已绑定手机号"
            >
              <svg-icon slot="prefix" icon-class="user" class="el-input__icon input-icon" />
            </el-input>
          </el-form-item>
          <el-form-item prop="password">
            <el-input
              v-model="loginForm.password"
              type="password"
              auto-complete="off"
              placeholder="请输入登录密码"
              @keyup.enter.native="handleLogin"
            >
              <svg-icon slot="prefix" icon-class="password" class="el-input__icon input-icon" />
            </el-input>
          </el-form-item>

          <el-form-item class="submit-row">
            <el-button
              :loading="loading"
              size="medium"
              type="primary"
              class="submit-btn"
              @click.native.prevent="handleLogin"
            >
              <span v-if="!loading">登录</span>
              <span v-else>登录中...</span>
            </el-button>
          </el-form-item>
        </el-form>
      </section>
    </div>

    <div class="el-login-footer">
      <span>Copyright © 2018-{{ currentYear }} currentbots.com All Rights Reserved.</span>
    </div>
  </div>
</template>

<script>
import logoImg from '@/assets/logo/sidebar-logo.svg'

export default {
  name: 'Login',
  data() {
    return {
      title: process.env.VUE_APP_TITLE,
      logo: logoImg,
      currentYear: new Date().getFullYear(),
      codeUrl: '',
      loginForm: {
        phone: '',
        password: ''
      },
      loginRules: {
        phone: [
          { required: true, trigger: 'blur', message: '请输入手机号' }
        ],
        password: [
          { required: true, trigger: 'blur', message: '请输入密码' }
        ]
      },
      loading: false,
      redirect: undefined
    }
  },
  watch: {
    $route: {
      handler(route) {
        this.redirect = route.query && route.query.redirect
      },
      immediate: true
    }
  },
  methods: {
    normalizeRoutePath(path) {
      if (!path) {
        return ''
      }
      let normalizedPath = path.replace(/\/+/g, '/')
      if (!normalizedPath.startsWith('/')) {
        normalizedPath = `/${normalizedPath}`
      }
      if (normalizedPath.length > 1 && normalizedPath.endsWith('/')) {
        normalizedPath = normalizedPath.slice(0, -1)
      }
      return normalizedPath
    },
    joinRoutePath(parentPath, currentPath) {
      if (!currentPath) {
        return this.normalizeRoutePath(parentPath)
      }
      if (currentPath.startsWith('/')) {
        return this.normalizeRoutePath(currentPath)
      }
      return this.normalizeRoutePath(`${parentPath || ''}/${currentPath}`)
    },
    findFirstRoutePath(routes, parentPath = '') {
      if (!routes || !routes.length) {
        return ''
      }
      for (const route of routes) {
        if (!route || route.hidden || route.path === '*') {
          continue
        }
        const fullPath = this.joinRoutePath(parentPath, route.path || '')
        if (route.children && route.children.length) {
          const childPath = this.findFirstRoutePath(route.children, fullPath)
          if (childPath) {
            return childPath
          }
        }
        if (route.redirect && route.redirect !== 'noredirect' && route.redirect !== 'noRedirect') {
          return this.joinRoutePath(fullPath, route.redirect)
        }
        if (fullPath && fullPath !== '/') {
          return fullPath
        }
      }
      return ''
    },
    handleLogin() {
      this.$refs.loginForm.validate(valid => {
        if (valid) {
          this.loading = true
          this.$store.dispatch('Login', this.loginForm).then(async() => {
            await this.$store.dispatch('GetInfo')
            const accessRoutes = await this.$store.dispatch('GenerateRoutes')
            this.$router.addRoutes(accessRoutes)

            const redirectPath = this.redirect && this.redirect !== '/login' ? decodeURIComponent(this.redirect) : ''
            const firstPath = this.findFirstRoutePath(accessRoutes)
            const targetPath = redirectPath || firstPath || '/401'

            this.$router.push({ path: targetPath }).catch(() => {})
          }).catch(() => {
            this.loading = false
          }).finally(() => {
            this.loading = false
          })
        }
      })
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.auth-page {
  min-height: 100vh;
  padding: 40px 28px 72px;
  display: flex;
  align-items: center;
  justify-content: center;
  background:
    linear-gradient(135deg, rgba(10, 34, 64, 0.82), rgba(47, 111, 237, 0.58)),
    url("../assets/images/login-background.jpg") center/cover no-repeat;
}

.auth-shell {
  width: min(1120px, 100%);
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(360px, 420px);
  gap: 24px;
  align-items: stretch;
}

.auth-hero,
.auth-card {
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 32px;
  backdrop-filter: blur(16px);
  box-shadow: 0 28px 70px rgba(8, 22, 43, 0.28);
}

.auth-hero {
  padding: 40px;
  color: #f4f8ff;
  background: linear-gradient(180deg, rgba(7, 24, 45, 0.64), rgba(15, 48, 88, 0.42));

  h1 {
    margin: 18px 0 16px;
    font-size: clamp(30px, 4vw, 44px);
    line-height: 1.16;
  }

  p {
    max-width: 560px;
    margin: 0;
    font-size: 15px;
    line-height: 1.8;
    color: rgba(244, 248, 255, 0.82);
  }
}

.auth-eyebrow {
  display: inline-flex;
  align-items: center;
  padding: 9px 14px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  background: rgba(255, 255, 255, 0.14);
  color: #f7fbff;
}

.auth-highlights {
  margin-top: 34px;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.highlight-card {
  padding: 18px 16px;
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.12);

  strong,
  span {
    display: block;
  }

  strong {
    margin-bottom: 8px;
    font-size: 15px;
    color: #fff;
  }

  span {
    font-size: 13px;
    line-height: 1.7;
    color: rgba(244, 248, 255, 0.78);
  }
}

.auth-card {
  padding: 28px;
  background: rgba(255, 255, 255, 0.92);
}

.auth-brand {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 24px;

  span,
  strong {
    display: block;
  }

  span {
    margin-bottom: 4px;
    font-size: 12px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #7e90a6;
  }

  strong {
    font-size: 18px;
    color: #142235;
  }
}

.brand-logo {
  width: 52px;
  height: 52px;
  border-radius: 18px;
  box-shadow: 0 18px 30px rgba(15, 35, 62, 0.14);
}

.title {
  margin: 0;
  text-align: left;
  color: #142235;
  font-size: 28px;
}

.subtitle {
  margin: 10px 0 24px;
  color: #6c7d91;
  line-height: 1.7;
}

.login-form {
  .el-form-item {
    margin-bottom: 18px;
  }

  .el-input__inner {
    height: 46px;
  }

  .input-icon {
    height: 46px;
    width: 16px;
    margin-left: 4px;
    color: #7e90a6;
  }
}

.submit-row {
  margin-top: 8px;
  margin-bottom: 0;
}

.submit-btn {
  width: 100%;
  height: 48px;
}

.el-login-footer {
  position: fixed;
  bottom: 18px;
  width: 100%;
  text-align: center;
  color: rgba(255, 255, 255, 0.76);
  font-size: 12px;
  letter-spacing: 0.08em;
}

@media (max-width: 1024px) {
  .auth-shell {
    grid-template-columns: 1fr;
  }

  .auth-highlights {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .auth-page {
    padding: 20px 16px 64px;
  }

  .auth-hero,
  .auth-card {
    border-radius: 24px;
    padding: 22px;
  }
}
</style>
