import request from '@/utils/request'

// 创建路由
export function createRoute(data) {
  return request({
    method: 'POST',
    url: '/createRoute',
    data
  })
}

// 删除路由
export function deleteRoute(id) {
  return request({
    method: 'GET',
    url: '/deleteRoute',
    params: { id }
  })
}

// 获取路由详情
export function getRouteDetail(id) {
  return request({
    method: 'GET',
    url: '/getRouteDetail',
    params: { id }
  })
}

// 编辑路由
export function updateRoute(data) {
  return request({
    method: 'POST',
    url: '/updateRoute',
    data
  })
}

// 获取所有路由
export function getRoutesList() {
  return request({
    method: 'GET',
    url: '/getRoutesList'
  })
}
