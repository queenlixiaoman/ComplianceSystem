/**
 * 模板管理相关接口
 */
import { get, post, put, del } from './request'

// 获取行业模板列表
export const getTemplateList = (params) => get('/templates', params)

// 获取模板详情
export const getTemplateDetail = (id) => get(`/templates/${id}`)

// 创建模板
export const createTemplate = (data) => post('/templates', data)

// 更新模板
export const updateTemplate = (id, data) => put(`/templates/${id}`, data)

// 删除模板
export const deleteTemplate = (id) => del(`/templates/${id}`)

// 获取店铺配置
export const getStoreConfig = (storeId) => get(`/stores/${storeId}/config`)

// 更新店铺配置
export const updateStoreConfig = (storeId, data) => put(`/stores/${storeId}/config`, data)

// ============ Mock 数据 ============

// 行业类型
export const INDUSTRY_TYPES = [
  { id: 1, name: '餐饮', icon: '🍽️', color: '#ff6b6b' },
  { id: 2, name: '物业', icon: '🏢', color: '#4ecdc4' },
  { id: 3, name: '培训机构', icon: '📚', color: '#45b7d1' },
  { id: 4, name: '工厂', icon: '🏭', color: '#96ceb4' },
  { id: 5, name: '医疗', icon: '🏥', color: '#ff9f43' }
]

// 餐饮子类型
export const RESTAURANT_SUBTYPES = [
  { id: 101, name: '火锅店', parentId: 1 },
  { id: 102, name: '奶茶店', parentId: 1 },
  { id: 103, name: '食堂', parentId: 1 },
  { id: 104, name: '西餐厅', parentId: 1 },
  { id: 105, name: '快餐店', parentId: 1 }
]

// 行业模板（基础模板）
export const mockIndustryTemplates = [
  {
    id: 1,
    name: '餐饮通用模板',
    industryId: 1,
    industryName: '餐饮',
    description: '适用于所有餐饮行业的基础检查模板',
    isDefault: true,
    checkCategories: [
      {
        id: 1,
        name: '消防安全',
        icon: '🔥',
        items: [
          { id: 101, name: '灭火器压力正常', requirePhoto: true, required: true },
          { id: 102, name: '消防通道畅通', requirePhoto: true, required: true },
          { id: 103, name: '应急灯正常', requirePhoto: false, required: true }
        ]
      },
      {
        id: 2,
        name: '食品安全',
        icon: '🍽️',
        items: [
          { id: 201, name: '食品留样(48小时)', requirePhoto: true, required: true },
          { id: 202, name: '冷藏温度正常(0-4℃)', requirePhoto: true, required: true },
          { id: 203, name: '消毒设备运行', requirePhoto: true, required: true },
          { id: 204, name: '员工健康证有效', requirePhoto: false, required: true }
        ]
      },
      {
        id: 3,
        name: '环境卫生',
        icon: '🧹',
        items: [
          { id: 301, name: '厨房地面清洁', requirePhoto: true, required: true },
          { id: 302, name: '餐具消毒', requirePhoto: true, required: true }
        ]
      }
    ]
  },
  {
    id: 2,
    name: '火锅店专用模板',
    industryId: 1,
    subTypeId: 101,
    industryName: '餐饮-火锅店',
    description: '火锅店专用，包含油烟、燃气等特殊检查项',
    isDefault: false,
    parentTemplateId: 1,  // 继承自餐饮通用模板
    checkCategories: [
      {
        id: 4,
        name: '油烟管理',
        icon: '💨',
        items: [
          { id: 401, name: '油烟净化器运行正常', requirePhoto: true, required: true },
          { id: 402, name: '烟道定期清洗(有记录)', requirePhoto: true, required: true }
        ]
      },
      {
        id: 5,
        name: '燃气安全',
        icon: '🔥',
        items: [
          { id: 501, name: '燃气阀门完好', requirePhoto: true, required: true },
          { id: 502, name: '燃气报警器正常', requirePhoto: true, required: true },
          { id: 503, name: '通风设备运行', requirePhoto: false, required: true }
        ]
      }
    ]
  },
  {
    id: 3,
    name: '奶茶店专用模板',
    industryId: 1,
    subTypeId: 102,
    industryName: '餐饮-奶茶店',
    description: '奶茶店专用，侧重原料管理和设备清洁',
    isDefault: false,
    parentTemplateId: 1,
    checkCategories: [
      {
        id: 6,
        name: '原料管理',
        icon: '🧋',
        items: [
          { id: 601, name: '原料保质期检查', requirePhoto: true, required: true },
          { id: 602, name: '开封原料标注日期', requirePhoto: true, required: true },
          { id: 603, name: '冰块制作卫生', requirePhoto: true, required: true }
        ]
      },
      {
        id: 7,
        name: '设备清洁',
        icon: '🧽',
        items: [
          { id: 701, name: '制冰机清洁', requirePhoto: true, required: true },
          { id: 702, name: '封口机消毒', requirePhoto: true, required: false }
        ]
      }
    ]
  },
  {
    id: 4,
    name: '物业通用模板',
    industryId: 2,
    industryName: '物业',
    description: '物业管理通用检查模板',
    isDefault: true,
    checkCategories: [
      {
        id: 8,
        name: '消防设施',
        icon: '🔥',
        items: [
          { id: 801, name: '消火栓完好', requirePhoto: true, required: true },
          { id: 802, name: '消防通道畅通', requirePhoto: true, required: true },
          { id: 803, name: '烟感报警器正常', requirePhoto: false, required: true },
          { id: 804, name: '灭火器有效期', requirePhoto: true, required: true }
        ]
      },
      {
        id: 9,
        name: '电梯安全',
        icon: '🛗',
        items: [
          { id: 901, name: '电梯运行正常', requirePhoto: false, required: true },
          { id: 902, name: '应急电话正常', requirePhoto: true, required: true },
          { id: 903, name: '年检标识有效', requirePhoto: true, required: true }
        ]
      },
      {
        id: 10,
        name: '公共区域',
        icon: '🏢',
        items: [
          { id: 1001, name: '照明设施正常', requirePhoto: false, required: true },
          { id: 1002, name: '地面清洁', requirePhoto: true, required: false },
          { id: 1003, name: '绿化养护', requirePhoto: true, required: false }
        ]
      }
    ]
  }
]

// 店铺配置（店铺基于模板的自定义配置）
export const mockStoreConfigs = [
  {
    storeId: 1,
    storeName: '老王火锅店',
    industryId: 1,
    templateId: 2, // 使用火锅店模板
    customItems: [
      // 自定义新增的检查项
      { 
        id: 'custom_1', 
        categoryId: 4, 
        name: '包间油烟检查', 
        requirePhoto: true, 
        required: true,
        isCustom: true 
      }
    ],
    disabledItems: [
      // 禁用的检查项（不适用于本店）
      { itemId: 302, reason: '本店无餐具，一次性用品' }
    ],
    modifiedItems: [
      // 修改的检查项
      { itemId: 202, requirePhoto: false, note: '已有自动温控记录仪' }
    ]
  },
  {
    storeId: 2,
    storeName: '甜蜜蜜奶茶',
    industryId: 1,
    templateId: 3, // 使用奶茶店模板
    customItems: [],
    disabledItems: [],
    modifiedItems: []
  }
]

// 合并模板获取完整检查项列表
export const getMergedCheckItems = (storeConfig, templates) => {
  const template = templates.find(t => t.id === storeConfig.templateId)
  if (!template) return []

  // 如果有父模板，先合并父模板
  let allCategories = [...template.checkCategories]
  if (template.parentTemplateId) {
    const parentTemplate = templates.find(t => t.id === template.parentTemplateId)
    if (parentTemplate) {
      allCategories = [...parentTemplate.checkCategories, ...allCategories]
    }
  }

  // 应用店铺自定义配置
  return allCategories.map(category => {
    const items = category.items.map(item => {
      // 检查是否被禁用
      const disabled = storeConfig.disabledItems.find(d => d.itemId === item.id)
      if (disabled) return null

      // 检查是否被修改
      const modified = storeConfig.modifiedItems.find(m => m.itemId === item.id)
      if (modified) {
        return { ...item, ...modified, isModified: true }
      }

      return item
    }).filter(Boolean)

    // 添加自定义检查项
    const customItems = storeConfig.customItems.filter(c => c.categoryId === category.id)
    
    return {
      ...category,
      items: [...items, ...customItems]
    }
  }).filter(c => c.items.length > 0)
}
