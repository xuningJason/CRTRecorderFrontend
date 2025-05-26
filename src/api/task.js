import request from '@/utils/request'

// 新增任务
export function createTask(data) {
    return request({
        url: '/createTask',
        method: 'post',
        data
    })
}

// 删除任务
export function deleteTask(id) {
    return request({
        url: '/deleteTask',
        method: 'get',
        params: {
            id
        }
    })
}

// 获取任务列表
export function getTasksByStatus(status, startTime, endTime, projectName) {
    return request({
        url: '/getTasksByStatus',
        method: 'get',
        params: {
            status,
            startTime,
            endTime,
            projectName
        }
    })
}

// 获取任务详情
export function getTaskDetail(id) {
    return request({
        url: '/getTaskDetail',
        method: 'get',
        params: {
            id
        }
    })
}

// 编辑任务
export function updateTask(data) {
    return request({
        url: '/updateTask',
        method: 'post',
        data
    })
}