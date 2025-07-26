import request from '@/utils/request'

// 创建角色
export function createRole(data){
    return request({
        method: 'POST',
        url: '/createRole',
        data
    })
}

// 获取角色详情
export function getRoleDetail(id) {
    return request({
        method: 'GET',
        url: '/getRoleDetail',
        params: { id }
    })
}

// 编辑角色
export function updateRole(data) {
    return request({
        method: 'POST',
        url: '/updateRole',
        data
    })
}

// 获取角色列表
export function getRoleList() {
    return request({
        method: 'GET',
        url: '/getRoleList'
    })
}
