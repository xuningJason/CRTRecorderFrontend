import request from '@/utils/request'

export function createExpend(data) {
    return request({
        url: '/createExpend',
        method: 'POST',
        data
    })
}

export function getExpendList(data) {
    return request({
        url: '/getExpendList',
        method: 'POST',
        data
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

export function addTaxFile(data) {
    return request({
        url: '/addTaxFile',
        method: 'POST',
        data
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

export function replaceExpendAttachment(data) {
    return request({ url: '/replaceExpendAttachment', method: 'POST', data })
}
