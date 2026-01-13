/**
 * 台账记录相关接口
 */
import { get, post } from './request'

// 获取台账列表
export const getRecordList = (params) => get('/records', params)

// 获取台账详情
export const getRecordDetail = (id) => get(`/records/${id}`)

// 导出台账PDF
export const exportRecordPdf = (params) => post('/records/export', params)

// 获取台账统计
export const getRecordStats = () => get('/records/stats')

// ============ Mock 数据 ============

// 模拟台账记录
export const mockRecords = [
  {
    id: 1,
    taskTitle: '消防设施日检',
    type: 1,
    typeName: '消防安全',
    inspector: '张三',
    inspectTime: '2026-01-12 09:30:45',
    location: '北京市朝阳区XX大厦A座',
    status: 1, // 1正常 2异常
    checkItems: [
      { name: '灭火器压力正常', checked: true, photo: '/static/demo/fire1.jpg' },
      { name: '消防通道畅通', checked: true, photo: '/static/demo/fire2.jpg' },
      { name: '应急灯正常', checked: true, photo: '/static/demo/fire3.jpg' }
    ],
    gps: { lat: 39.9042, lng: 116.4074 },
    remark: '一切正常'
  },
  {
    id: 2,
    taskTitle: '厨房卫生检查',
    type: 2,
    typeName: '食品安全',
    inspector: '李四',
    inspectTime: '2026-01-12 11:20:30',
    location: '北京市朝阳区XX大厦B座餐厅',
    status: 1,
    checkItems: [
      { name: '冷藏温度正常', checked: true, photo: '/static/demo/food1.jpg' },
      { name: '消毒设备运行', checked: true, photo: '/static/demo/food2.jpg' }
    ],
    gps: { lat: 39.9045, lng: 116.4080 },
    remark: ''
  },
  {
    id: 3,
    taskTitle: '电梯安全巡检',
    type: 3,
    typeName: '设备检查',
    inspector: '王五',
    inspectTime: '2026-01-11 15:45:20',
    location: '北京市朝阳区XX大厦A座',
    status: 2,
    checkItems: [
      { name: '电梯运行正常', checked: true, photo: '/static/demo/equip1.jpg' },
      { name: '应急电话正常', checked: false, photo: '/static/demo/equip2.jpg' }
    ],
    gps: { lat: 39.9042, lng: 116.4074 },
    remark: '应急电话故障，已报修'
  }
]

// 模拟统计数据
export const mockStats = {
  totalRecords: 156,
  thisMonth: 45,
  normalRate: 92,
  abnormalCount: 5
}
