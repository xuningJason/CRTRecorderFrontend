import request from '@/utils/request'

export function createExpend(data) {
    return request({
        url: '/createExpend',
        method: 'POST',
        data
    })
}

export function getExpendList(params) {
    return request({
        url: '/getExpendList',
        method: 'GET',
        params
    })
}

export function deleteExpend(id) {
    return request({
        url: '/deleteExpend',
        method: 'GET',
        params: { id }
    })
}
export function auditExpend(id) {
    return request({
        url: '/auditExpend',
        method: 'GET',
        params: { id }
    })
}

export function addTaxFile(params) {
    return request({
        url: '/addTaxFile',
        method: 'GET',
        params
    })
}

export function makePayment(params) {
    return request({
        url: '/makePayment',
        method: 'GET',
        params
    })
}

export function editRemark(data) {
    return request({
        url: '/editRemark',
        method: 'POST',
        data
    })
}
