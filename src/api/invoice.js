import request from '@/utils/request'

export function getInvoiceList(data) {
  return request({
    url: '/getInvoiceList',
    method: 'POST',
    data
  })
}

export function downloadInvoiceFiles(data) {
  return request({
    url: '/downloadInvoiceFiles',
    method: 'POST',
    data,
    responseType: 'blob',
    timeout: 120000
  })
}

export function getExpendDetail(id) {
  return request({
    url: '/getExpendDetail',
    method: 'GET',
    params: { id }
  })
}
