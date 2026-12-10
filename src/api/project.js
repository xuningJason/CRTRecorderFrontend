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

// 编辑项目状态
export function updateProjectWithContract(data) {
    return request({ url: '/updateProjectWithContract', method: 'POST', data })
}

export function updateProjectStatus(params) {
    return request({
        url: '/updateProjectStatus',
        method: 'GET',
        params
    })
}

// 审核
export function incomeAmount(data) {
    return request({
        url: '/incomeAmount',
        method: 'POST',
        data
    })
}

export function getAnnualBackMoney(year) {
    return request({ url: '/getAnnualBackMoney', method: 'GET', params: { year } })
}

export function backMoney(params) {
    return request({
        url: '/backMoney',
        method: 'GET',
        params
    })
}

export function finishProject(id) {
    return request({
        url: '/finishProject',
        method: 'GET',
        params: { id }
    })
}

// 预览文件
export function checkFileUrl(key) {
    return request({
        url: `/files/url?key=${key}`,
        method: 'GET'
    })
}


// 上传文件
export function uploadFile(formData) {
    return request({
        url: '/files/upload',
        method: 'POST',
        data: formData,
        headers: {
            'Content-Type': 'multipart/form-data'
        },
        timeout: 60000
    })
}
