import request from '@/utils/request'

// 登录方法
export function login(phone, password) {
  const data = {
    phone,
    password
  }
  return request({
    url: '/webLogin',
    headers: {
      isToken: false,
      repeatSubmit: false
    },
    method: 'post',
    data: data
  })
}

// 获取用户列表
export function getUserList() {
  return request({
    url: '/getUserList',
    method: 'get'
  })
}

// 编辑用户的编辑权限
export function updataUserEditable(data) {
  return request({
    url: '/updateEditable',
    method: 'post',
    data
  })
}

// 编辑用户的员工权限
export function updateUserEmployee(data) {
  return request({
    url: '/updateEmployee',
    method: 'post',
    data
  })
}

// 编辑用户的限额值
export function updateUserAmountLimit(data) {
  return request({
    url: '/updateAmountLimit',
    method: 'post',
    data
  })
}

// 删除用户
export function deleteUserById(id) {
  return request({
    url: '/deleteUser',
    method: 'get',
    params: {
      id
    }
  })
}


// 给用户配置角色
export function bindRole2User(data) {
  return request({
    url: '/bindRole2User',
    method: 'post',
    data
  })
}

// 获取用户的角色详情
export function getUserRoleInfo(id) {
  return request({
    url: '/getUserRoleInfo',
    method: 'get',
    params: { id }
  })
}

// 获取当前登录用户的所有菜单
export function getAllRoutesByUser() {
  return request({
    url: '/getAllRoutesByUser',
    method: 'get'
  })
}


// 注册方法
export function register(data) {
  return request({
    url: '/register',
    headers: {
      isToken: false
    },
    method: 'post',
    data: data
  })
}

// 获取用户详细信息
export function getInfo() {
  return request({
    url: '/getUserInfo',
    method: 'get'
  })
}

// 退出方法
export function logout() {
  return request({
    url: '/logout',
    method: 'post'
  })
}

// 获取验证码
export function getCodeImg() {
  return request({
    url: '/captchaImage',
    headers: {
      isToken: false
    },
    method: 'get',
    timeout: 20000
  })
}
