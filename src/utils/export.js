/**
 * 导出工具
 */

// 生成台账PDF数据
export const generatePdfData = (records, options = {}) => {
  const {
    title = '巡检台账',
    dateRange = '',
    company = ''
  } = options

  return {
    title,
    dateRange,
    company,
    generateTime: formatDateTime(new Date()),
    records: records.map(r => ({
      ...r,
      inspectTime: r.inspectTime,
      checkItemsText: r.checkItems.map(item => 
        `${item.checked ? '✓' : '✗'} ${item.name}`
      ).join('\n')
    })),
    summary: {
      total: records.length,
      normal: records.filter(r => r.status === 1).length,
      abnormal: records.filter(r => r.status === 2).length
    }
  }
}

// 导出为文件（实际需要后端支持）
export const exportToFile = async (data, filename) => {
  // 小程序环境下，通常需要调用后端接口生成PDF
  // 然后下载到本地
  uni.showLoading({ title: '正在生成...' })
  
  try {
    // 模拟生成过程
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    uni.hideLoading()
    uni.showToast({
      title: '导出成功',
      icon: 'success'
    })
    
    return {
      success: true,
      filename: `${filename}.pdf`,
      url: 'https://example.com/export/xxx.pdf'
    }
  } catch (err) {
    uni.hideLoading()
    uni.showToast({
      title: '导出失败',
      icon: 'none'
    })
    throw err
  }
}

// 分享台账
export const shareRecord = (record) => {
  return new Promise((resolve) => {
    uni.showShareMenu({
      withShareTicket: true,
      success: resolve
    })
  })
}

// 格式化日期时间
const formatDateTime = (date) => {
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

// 格式化日期范围
export const formatDateRange = (start, end) => {
  const startStr = formatDate(start)
  const endStr = formatDate(end)
  return `${startStr} 至 ${endStr}`
}

const formatDate = (date) => {
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
