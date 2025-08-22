import request from '@/utils/request'

// 创建项目
export function createProject(data) {
    return request({
        url: '/createProject',
        method: 'POST',
        data
    })
}

// 删除项目
export function deleteProject(id) {
    return request({
        url: '/deleteProject',
        method: 'GET',
        params: {
            id
        }
    })
}

// 获取项目列表
export function getProjectList(params) {
    return request({
        url: '/getProjectList',
        method: 'GET',
        params
    })
}

// 获取项目详情
export function getProjectDetail(id) {
    return request({
        url: '/getProjectDetail',
        method: 'GET',
        params: {
            id
        }
    })
}

// 编辑项目
export function updateProject(data) {
    return request({
        url: '/updateProject',
        method: 'POST',
        data
    })
}
