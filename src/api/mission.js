import request from '@/utils/request'

// 新增mission
export function createMission(data) {
    return request({
        url: '/createMission',
        method: 'post',
        data
    })
}

// 删除mission
export function deleteMission(id) {
    return request({
        url: '/deleteMission',
        method: 'get',
        params: {
            id
        }
    })
}

// 获取mission列表
export function getMissionList(params) {
    return request({
        url: '/getMissionList',
        method: 'get',
        params
    })
}

// 开始mission
export function startMission(id) {
    return request({
        url: '/startMission',
        method: 'get',
        params: {
            id
        }
    })
}

// 检查mission是否超时
export function checkMissionOvertime() {
    return request({
        url: '/checkMissionOvertime',
        method: 'get'
    })
}

// 完成mission
export function completeMission(id) {
    return request({
        url: '/completeMission',
        method: 'get',
        params: {
            id
        }
    })
}

// 获取mission详情
export function getMissionDetail(id) {
    return request({
        url: '/getMissionDetail',
        method: 'get',
        params: {
            id
        }
    })
}

// 编辑mission
export function updateMission(data) {
    return request({
        url: '/updateMission',
        method: 'post',
        data
    })
}

// 编辑mission的备注
export function updateMissionRemark(data) {
    return request({
        url: '/updateMissionRemark',
        method: 'post',
        data
    })
}
