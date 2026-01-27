/**
 * 检查模板相关接口
 */
import { get, post, put, del } from './request'

// 获取模板列表
export const getTemplateList = (params) => get('/templates', params)

// 获取模板详情
export const getTemplateDetail = (id) => get(`/templates/${id}`)

// 创建模板
export const createTemplate = (data) => post('/templates', data)

// 更新模板
export const updateTemplate = (id, data) => put(`/templates/${id}`, data)

// 删除模板
export const deleteTemplate = (id) => del(`/templates/${id}`)

// 复制模板
export const copyTemplate = (id) => post(`/templates/${id}/copy`)

// 行业类型
export const INDUSTRY_TYPES = [
  { id: 1, name: '餐饮', icon: '🍽️' },
  { id: 2, name: '物业', icon: '🏢' },
  { id: 3, name: '培训机构', icon: '📚' },
  { id: 4, name: '工厂', icon: '🏭' },
  { id: 5, name: '医疗', icon: '🏥' }
]

// 模板 Mock 数据
export const mockIndustryTemplates = [
  {
    id: 1,
    name: '餐饮通用模板',
    industryId: 1,
    isDefault: true,
    description: '适用于所有餐饮行业的基础检查模板',
    checkCategories: [
      { id: 1, name: '消防安全', icon: '🔥', items: [{ name: '灭火器压力正常' }, { name: '消防通道畅通' }] },
      { id: 2, name: '食品安全', icon: '🍽️', items: [{ name: '食品留样' }, { name: '冷藏温度正常' }] }
    ]
  },
  {
    id: 2,
    name: '物业日常巡检',
    industryId: 2,
    isDefault: true,
    description: '物业管理日常巡检模板',
    checkCategories: [
      { id: 1, name: '公共区域', icon: '🏠', items: [{ name: '照明正常' }, { name: '地面清洁' }] },
      { id: 2, name: '设备设施', icon: '⚙️', items: [{ name: '电梯运行' }, { name: '消防设备' }] }
    ]
  }
]

// 门店配置 Mock 数据
export const mockStoreConfigs = [
  {
    storeId: 1,
    storeName: '总店',
    industryId: 1,
    templateId: 1,
    customItems: [{ name: '特色检查项1' }],
    disabledItems: [],
    modifiedItems: []
  },
  {
    storeId: 2,
    storeName: '分店一',
    industryId: 1,
    templateId: 1,
    customItems: [],
    disabledItems: [{ name: '禁用项' }],
    modifiedItems: [{ name: '修改项' }]
  }
]

