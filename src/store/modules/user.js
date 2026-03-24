import { login, logout, getInfo } from '@/api/login'
import { getToken, setToken, removeToken } from '@/utils/auth'
import { isHttp, isEmpty } from "@/utils/validate"
import defAva from '@/assets/images/head.png'

const user = {
  state: {
    token: getToken(),
    id: '',
    name: '',
    phoneNumber: '',
    avatar: '',
    roles: [],
    permissions: [],
    editable: false,
    employee: false,
    external: false,
    userId: ''
  },

  mutations: {
    SET_TOKEN: (state, token) => {
      state.token = token
    },
    SET_ID: (state, id) => {
      state.id = id
    },
    SET_USERID: (state, id) => {
      state.userId = id
    },
    SET_NAME: (state, name) => {
      state.name = name
    },
    SET_AVATAR: (state, avatar) => {
      state.avatar = avatar
    },
    SET_ROLES: (state, roles) => {
      state.roles = roles
    },
    SET_PERMISSIONS: (state, permissions) => {
      state.permissions = permissions
    },
    SET_EDITABLE: (state, editable) => {
      state.editable = editable
    },
    SET_EMPLOYEE: (state, employee) => {
      state.employee = employee
    },
    SET_PHONE: (state, phone) => {
      state.phoneNumber = phone
    },
    SET_EXTERNAL: (state, external) => {
      state.external = external
    }
  },

  actions: {
    // 登录
    Login({ commit }, userInfo) {
      const phone = userInfo.phone.trim()
      const password = userInfo.password
      return new Promise((resolve, reject) => {
        login(phone, password).then(res => {
          setToken(res.data.token)
          commit('SET_TOKEN', res.data.token)
          resolve()
        }).catch(error => {
          reject(error)
        })
      })
    },

    // 获取用户信息
    GetInfo({ commit, state }) {
      return new Promise((resolve, reject) => {
        getInfo().then(res => {
          const user = res.data
          const avatar = defAva
          if (user.role && user.role.length > 0) { // 验证返回的role是否是一个非空数组
            commit('SET_ROLES', user.role.map(item => item.type))
          } else {
            commit('SET_ROLES', [])
          }
          commit('SET_EDITABLE', user.editAble)
          commit('SET_EMPLOYEE', user.employee)
          commit('SET_PHONE', user.phoneNumber)
          commit('SET_ID', user.userId)
          commit('SET_USERID', user._id)
          commit('SET_NAME', user.userName)
          commit('SET_AVATAR', avatar)
          commit('SET_EXTERNAL', user.external || false)
          resolve(res)
        }).catch(error => {
          reject(error)
        })
      })
    },

    // 退出系统
    LogOut({ commit, state }) {
      return new Promise((resolve, reject) => {
        
          commit('SET_TOKEN', '')
          commit('SET_ROLES', [])
          commit('SET_PERMISSIONS', [])
          removeToken()
          resolve()
        
      })
    },

    // 前端 登出
    FedLogOut({ commit }) {
      return new Promise(resolve => {
        commit('SET_TOKEN', '')
        removeToken()
        resolve()
      })
    }
  }
}

export default user
