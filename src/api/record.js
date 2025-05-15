import request from '@/utils/request'

export function getRecordList(params) {
    return request({
        url: '/getRecordsByParams',
        method: 'get',
        params
    })
}