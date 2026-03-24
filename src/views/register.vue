<template>
  <div class="auth-page register">
    <div class="auth-shell">
      <section class="auth-hero">
        <span class="auth-eyebrow">Create Account</span>
        <h1>快速开通后台账号，接入 CRTRecorder 统一工作台</h1>
        <p>
          注册后可以直接进入项目、任务、费用与权限协同流程。账号信息会用于后续角色与操作权限配置。
        </p>
        <ul class="auth-checklist">
          <li>统一查看项目与年度经营数据</li>
          <li>快速处理待分配和进行中的任务</li>
          <li>围绕支出审核和附件记录形成闭环</li>
        </ul>
      </section>

      <section class="auth-card">
        <div class="auth-brand">
          <img :src="logo" alt="CRTRecorder logo" class="brand-logo">
          <div>
            <span>开始使用</span>
            <strong>{{ title }}</strong>
          </div>
        </div>

        <el-form ref="registerForm" :model="registerForm" :rules="registerRules" class="register-form">
          <h3 class="title">创建账号</h3>
          <p class="subtitle">填写账号、密码和验证码，完成系统注册。</p>

          <el-form-item prop="username">
            <el-input v-model="registerForm.username" type="text" auto-complete="off" placeholder="请输入账号">
              <svg-icon slot="prefix" icon-class="user" class="el-input__icon input-icon" />
            </el-input>
          </el-form-item>
          <el-form-item prop="password">
            <el-input
              v-model="registerForm.password"
              type="password"
              auto-complete="off"
              placeholder="请输入密码"
              @keyup.enter.native="handleRegister"
            >
              <svg-icon slot="prefix" icon-class="password" class="el-input__icon input-icon" />
            </el-input>
          </el-form-item>
          <el-form-item prop="confirmPassword">
            <el-input
              v-model="registerForm.confirmPassword"
              type="password"
              auto-complete="off"
              placeholder="请再次输入密码"
              @keyup.enter.native="handleRegister"
            >
              <svg-icon slot="prefix" icon-class="password" class="el-input__icon input-icon" />
            </el-input>
          </el-form-item>
          <el-form-item prop="code" v-if="captchaEnabled" class="captcha-row">
            <el-input
              v-model="registerForm.code"
              auto-complete="off"
              placeholder="请输入验证码"
              @keyup.enter.native="handleRegister"
            >
              <svg-icon slot="prefix" icon-class="validCode" class="el-input__icon input-icon" />
            </el-input>
            <div class="register-code">
              <img :src="codeUrl" @click="getCode" class="register-code-img" />
            </div>
          </el-form-item>
          <el-form-item class="submit-row">
            <el-button
              :loading="loading"
              size="medium"
              type="primary"
              class="submit-btn"
              @click.native.prevent="handleRegister"
            >
              <span v-if="!loading">注册</span>
              <span v-else>注册中...</span>
            </el-button>
            <router-link class="link-type auth-link" :to="'/login'">已有账号，直接登录</router-link>
          </el-form-item>
        </el-form>
      </section>
    </div>

    <div class="el-register-footer">
      <span>Copyright © 2018-{{ currentYear }} currentbots.com All Rights Reserved.</span>
    </div>
  </div>
</template>

<script>
import logoImg from '@/assets/logo/logo.png'
import { getCodeImg, register } from '@/api/login'

export default {
  name: 'Register',
  data() {
    const equalToPassword = (rule, value, callback) => {
      if (this.registerForm.password !== value) {
        callback(new Error('两次输入的密码不一致'))
      } else {
        callback()
      }
    }
    return {
      title: process.env.VUE_APP_TITLE,
      logo: logoImg,
      currentYear: new Date().getFullYear(),
      codeUrl: '',
      registerForm: {
        username: '',
        password: '',
        confirmPassword: '',
        code: '',
        uuid: ''
      },
      registerRules: {
        username: [
          { required: true, trigger: 'blur', message: '请输入账号' },
          { min: 2, max: 20, message: '账号长度需在 2 到 20 个字符之间', trigger: 'blur' }
        ],
        password: [
          { required: true, trigger: 'blur', message: '请输入密码' },
          { min: 5, max: 20, message: '密码长度需在 5 到 20 个字符之间', trigger: 'blur' },
          { pattern: /^[^<>"'|\\]+$/, message: '密码不能包含非法字符 < > " \' \\ |', trigger: 'blur' }
        ],
        confirmPassword: [
          { required: true, trigger: 'blur', message: '请再次输入密码' },
          { required: true, validator: equalToPassword, trigger: 'blur' }
        ],
        code: [{ required: true, trigger: 'change', message: '请输入验证码' }]
      },
      loading: false,
      captchaEnabled: true
    }
  },
  created() {
    this.getCode()
  },
  methods: {
    getCode() {
      getCodeImg().then(res => {
        this.captchaEnabled = res.captchaEnabled === undefined ? true : res.captchaEnabled
        if (this.captchaEnabled) {
          this.codeUrl = 'data:image/gif;base64,' + res.img
          this.registerForm.uuid = res.uuid
        }
      })
    },
    handleRegister() {
      this.$refs.registerForm.validate(valid => {
        if (valid) {
          this.loading = true
          register(this.registerForm).then(() => {
            const username = this.registerForm.username
            this.$alert(`<font color='red'>恭喜你，账号 ${username} 注册成功。</font>`, '系统提示', {
              dangerouslyUseHTMLString: true,
              type: 'success'
            }).then(() => {
              this.$router.push('/login')
            }).catch(() => {})
          }).catch(() => {
            this.loading = false
            if (this.captchaEnabled) {
              this.getCode()
            }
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
    linear-gradient(135deg, rgba(11, 31, 53, 0.84), rgba(31, 87, 199, 0.58)),
    url("../assets/images/login-background.jpg") center/cover no-repeat;
}

.auth-shell {
  width: min(1120px, 100%);
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(360px, 420px);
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
    font-size: clamp(30px, 4vw, 42px);
    line-height: 1.16;
  }

  p {
    margin: 0;
    max-width: 560px;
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

.auth-checklist {
  margin: 28px 0 0;
  padding: 0;
  list-style: none;

  li {
    position: relative;
    margin-bottom: 14px;
    padding-left: 24px;
    color: rgba(244, 248, 255, 0.82);
    line-height: 1.8;

    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 11px;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.86);
      box-shadow: 0 0 0 6px rgba(255, 255, 255, 0.12);
    }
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

.register-form {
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

.captcha-row {
  display: flex;
  align-items: stretch;
  gap: 12px;

  .el-input {
    flex: 1;
  }
}

.register-code {
  flex: 0 0 116px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 10px;
  border-radius: 14px;
  background: rgba(244, 248, 252, 0.9);
  border: 1px solid #d7e1ec;
  cursor: pointer;
}

.register-code-img {
  width: 100%;
  height: 42px;
  object-fit: contain;
}

.submit-row {
  margin-top: 8px;
  margin-bottom: 0;
}

.submit-btn {
  width: 100%;
  height: 48px;
}

.auth-link {
  display: inline-flex;
  margin-top: 14px;
  color: #2f6fed;
}

.el-register-footer {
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
}

@media (max-width: 640px) {
  .auth-page {
    padding: 20px 16px 64px;
  }

  .auth-hero,
  .auth-card {
    padding: 22px;
    border-radius: 24px;
  }

  .captcha-row {
    display: block;
  }

  .register-code {
    margin-top: 12px;
  }
}
</style>
