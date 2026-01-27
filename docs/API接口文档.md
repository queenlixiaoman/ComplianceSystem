# 合规检查台账系统 - API 接口文档

> **文档版本**：v1.0  
> **更新日期**：2026年1月27日  
> **Base URL**：`https://api.example.com/v1`

---

## 通用说明

### 请求格式

```
Content-Type: application/json
Authorization: Bearer <access_token>
```

### 响应格式

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```

### 错误码

| code | 说明 |
|------|------|
| 0 | 成功 |
| 400 | 请求参数错误 |
| 401 | 未授权/Token过期 |
| 403 | 权限不足 |
| 404 | 资源不存在 |
| 500 | 服务器错误 |

---

## 一、认证模块

### 1.1 发送验证码

**POST** `/auth/sms-code`

```json
// Request
{
  "phone": "13800138000",
  "type": "login"  // login|register|reset
}

// Response
{
  "code": 0,
  "message": "验证码已发送",
  "data": {
    "expireIn": 300
  }
}
```

### 1.2 手机号登录

**POST** `/auth/login/phone`

```json
// Request
{
  "phone": "13800138000",
  "code": "123456"
}

// Response
{
  "code": 0,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
    "expiresIn": 7200,
    "user": {
      "id": 1,
      "name": "张三",
      "phone": "138****8000",
      "avatar": "https://...",
      "role": "company_admin",
      "companyId": 1,
      "companyName": "XX物业公司",
      "storeId": null,
      "permissions": ["company:manage", "store:manage", ...]
    }
  }
}
```

### 1.3 微信登录

**POST** `/auth/login/wechat`

```json
// Request
{
  "code": "wx_auth_code",
  "encryptedData": "...",
  "iv": "..."
}

// Response (同手机号登录)
```

### 1.4 刷新Token

**POST** `/auth/refresh`

```json
// Request
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}

// Response
{
  "code": 0,
  "data": {
    "accessToken": "new_access_token",
    "expiresIn": 7200
  }
}
```

### 1.5 退出登录

**POST** `/auth/logout`

```json
// Response
{
  "code": 0,
  "message": "退出成功"
}
```

---

## 二、企业模块

### 2.1 企业注册

**POST** `/companies/register`

```json
// Request
{
  "name": "XX物业管理有限公司",
  "industryId": 2,
  "contactName": "张三",
  "contactPhone": "13800138000",
  "smsCode": "123456"
}

// Response
{
  "code": 0,
  "data": {
    "companyId": 1,
    "accessToken": "...",
    "refreshToken": "..."
  }
}
```

### 2.2 获取企业信息

**GET** `/companies/current`

```json
// Response
{
  "code": 0,
  "data": {
    "id": 1,
    "name": "XX物业管理有限公司",
    "industryId": 2,
    "industryName": "物业",
    "logo": "https://...",
    "contactName": "张三",
    "contactPhone": "138****8000",
    "status": "active",
    "subscription": {
      "plan": "standard",
      "planName": "标准版",
      "maxStores": 10,
      "maxUsers": 20,
      "expireAt": "2027-01-27"
    },
    "createdAt": "2026-01-01"
  }
}
```

### 2.3 更新企业信息

**PUT** `/companies/current`

```json
// Request
{
  "name": "新公司名称",
  "logo": "https://..."
}
```

---

## 三、门店模块

### 3.1 获取门店列表

**GET** `/stores`

```
Query: ?page=1&pageSize=20&keyword=&status=active
```

```json
// Response
{
  "code": 0,
  "data": {
    "list": [
      {
        "id": 1,
        "name": "朝阳店",
        "address": "北京市朝阳区...",
        "managerId": 2,
        "managerName": "李四",
        "templateId": 1,
        "templateName": "物业通用模板",
        "status": "active",
        "createdAt": "2026-01-01"
      }
    ],
    "total": 5,
    "page": 1,
    "pageSize": 20
  }
}
```

### 3.2 创建门店

**POST** `/stores`

```json
// Request
{
  "name": "海淀店",
  "address": "北京市海淀区...",
  "managerId": 3,
  "templateId": 1
}

// Response
{
  "code": 0,
  "data": {
    "id": 2
  }
}
```

### 3.3 获取门店详情

**GET** `/stores/:id`

### 3.4 更新门店

**PUT** `/stores/:id`

### 3.5 删除门店

**DELETE** `/stores/:id`

---

## 四、用户模块

### 4.1 获取用户列表

**GET** `/users`

```
Query: ?page=1&pageSize=20&role=&storeId=&keyword=
```

```json
// Response
{
  "code": 0,
  "data": {
    "list": [
      {
        "id": 1,
        "name": "张三",
        "phone": "138****8000",
        "avatar": "https://...",
        "role": "company_admin",
        "roleName": "企业管理员",
        "storeId": null,
        "storeName": null,
        "status": "active",
        "lastLoginAt": "2026-01-27 10:00:00",
        "createdAt": "2026-01-01"
      }
    ],
    "total": 10,
    "page": 1,
    "pageSize": 20
  }
}
```

### 4.2 添加用户

**POST** `/users`

```json
// Request
{
  "name": "王五",
  "phone": "13800138003",
  "role": "inspector",
  "storeId": 1
}
```

### 4.3 获取用户详情

**GET** `/users/:id`

### 4.4 更新用户

**PUT** `/users/:id`

```json
// Request
{
  "name": "王五五",
  "role": "store_manager",
  "storeId": 1
}
```

### 4.5 禁用/启用用户

**PUT** `/users/:id/status`

```json
// Request
{
  "status": "disabled"  // active|disabled
}
```

### 4.6 删除用户

**DELETE** `/users/:id`

### 4.7 获取当前用户信息

**GET** `/users/me`

### 4.8 更新当前用户信息

**PUT** `/users/me`

---

## 五、模板模块

### 5.1 获取模板列表

**GET** `/templates`

```
Query: ?type=system|custom&industryId=
```

```json
// Response
{
  "code": 0,
  "data": {
    "list": [
      {
        "id": 1,
        "name": "物业通用模板",
        "description": "适用于物业管理的基础检查模板",
        "industryId": 2,
        "industryName": "物业",
        "type": "system",
        "itemCount": 15,
        "usedCount": 3,
        "createdAt": "2026-01-01"
      }
    ]
  }
}
```

### 5.2 获取模板详情

**GET** `/templates/:id`

```json
// Response
{
  "code": 0,
  "data": {
    "id": 1,
    "name": "物业通用模板",
    "categories": [
      {
        "id": 1,
        "name": "消防设施",
        "icon": "🔥",
        "sort": 1,
        "items": [
          {
            "id": 101,
            "name": "灭火器压力正常",
            "requirePhoto": true,
            "required": true,
            "sort": 1
          }
        ]
      }
    ]
  }
}
```

### 5.3 创建模板

**POST** `/templates`

```json
// Request
{
  "name": "自定义模板",
  "description": "...",
  "categories": [
    {
      "name": "分类名",
      "icon": "📋",
      "items": [
        {
          "name": "检查项名称",
          "requirePhoto": true,
          "required": true
        }
      ]
    }
  ]
}
```

### 5.4 更新模板

**PUT** `/templates/:id`

### 5.5 删除模板

**DELETE** `/templates/:id`

### 5.6 复制模板

**POST** `/templates/:id/copy`

---

## 六、巡检模块

### 6.1 获取任务列表

**GET** `/inspections/tasks`

```
Query: ?status=pending|completed|overdue&storeId=&date=2026-01-27
```

```json
// Response
{
  "code": 0,
  "data": {
    "list": [
      {
        "id": 1,
        "title": "消防设施日检",
        "templateId": 1,
        "templateName": "物业通用模板",
        "storeId": 1,
        "storeName": "朝阳店",
        "assigneeId": 2,
        "assigneeName": "李四",
        "status": "pending",
        "deadline": "2026-01-27 18:00:00",
        "totalItems": 15,
        "completedItems": 0,
        "createdAt": "2026-01-27 08:00:00"
      }
    ]
  }
}
```

### 6.2 获取任务详情

**GET** `/inspections/tasks/:id`

```json
// Response
{
  "code": 0,
  "data": {
    "id": 1,
    "title": "消防设施日检",
    "categories": [
      {
        "id": 1,
        "name": "消防设施",
        "items": [
          {
            "id": 101,
            "name": "灭火器压力正常",
            "requirePhoto": true,
            "required": true,
            "checked": false,
            "passed": null,
            "photo": null,
            "remark": null
          }
        ]
      }
    ]
  }
}
```

### 6.3 提交巡检记录

**POST** `/inspections/records`

```json
// Request
{
  "taskId": 1,
  "storeId": 1,
  "items": [
    {
      "itemId": 101,
      "passed": true,
      "photo": "https://oss.../photo.jpg",
      "remark": ""
    },
    {
      "itemId": 102,
      "passed": false,
      "photo": "https://oss.../photo2.jpg",
      "remark": "消防通道有杂物"
    }
  ],
  "signature": "https://oss.../signature.png",
  "location": {
    "latitude": 39.9042,
    "longitude": 116.4074,
    "address": "北京市朝阳区..."
  }
}

// Response
{
  "code": 0,
  "data": {
    "recordId": 1,
    "warningsCreated": 1
  }
}
```

### 6.4 获取巡检历史

**GET** `/inspections/records`

```
Query: ?storeId=&userId=&startDate=&endDate=&page=1&pageSize=20
```

### 6.5 获取巡检记录详情

**GET** `/inspections/records/:id`

### 6.6 上传巡检图片

**POST** `/inspections/upload`

```
Content-Type: multipart/form-data
file: <image>
```

```json
// Response
{
  "code": 0,
  "data": {
    "url": "https://oss.../photo.jpg"
  }
}
```

---

## 七、任务配置模块

### 7.1 获取任务配置列表

**GET** `/task-configs`

```json
// Response
{
  "code": 0,
  "data": {
    "list": [
      {
        "id": 1,
        "name": "消防设施日检",
        "templateId": 1,
        "templateName": "物业通用模板",
        "cycle": "daily",
        "cycleName": "每日",
        "time": "09:00",
        "stores": [1, 2],
        "storeNames": ["朝阳店", "海淀店"],
        "assignType": "store_manager",
        "status": "active",
        "createdAt": "2026-01-01"
      }
    ]
  }
}
```

### 7.2 创建任务配置

**POST** `/task-configs`

```json
// Request
{
  "name": "电梯周检",
  "templateId": 1,
  "cycle": "weekly",
  "weekday": 1,
  "time": "10:00",
  "storeIds": [1, 2],
  "assignType": "specific",
  "assigneeIds": [2, 3]
}
```

### 7.3 更新任务配置

**PUT** `/task-configs/:id`

### 7.4 删除任务配置

**DELETE** `/task-configs/:id`

### 7.5 启用/禁用任务

**PUT** `/task-configs/:id/status`

---

## 八、预警模块

### 8.1 获取预警列表

**GET** `/warnings`

```
Query: ?status=pending|handled&level=&type=&storeId=&page=1&pageSize=20
```

```json
// Response
{
  "code": 0,
  "data": {
    "list": [
      {
        "id": 1,
        "type": "inspection_failed",
        "typeName": "检查异常",
        "level": "high",
        "levelName": "高",
        "title": "消防通道堵塞",
        "content": "朝阳店消防通道检查不合格",
        "storeId": 1,
        "storeName": "朝阳店",
        "relatedId": 1,
        "status": "pending",
        "createdAt": "2026-01-27 10:00:00"
      }
    ],
    "total": 5
  }
}
```

### 8.2 获取预警详情

**GET** `/warnings/:id`

### 8.3 处理预警

**PUT** `/warnings/:id/handle`

```json
// Request
{
  "handleResult": "已清理通道杂物",
  "photos": ["https://oss.../rectify.jpg"]
}
```

### 8.4 获取预警统计

**GET** `/warnings/stats`

```json
// Response
{
  "code": 0,
  "data": {
    "pending": 5,
    "handled": 20,
    "byLevel": {
      "high": 2,
      "medium": 3,
      "low": 0
    }
  }
}
```

---

## 九、台账模块

### 9.1 获取台账列表

**GET** `/records`

```
Query: ?storeId=&startDate=&endDate=&type=&page=1&pageSize=20
```

### 9.2 获取台账详情

**GET** `/records/:id`

### 9.3 导出PDF

**GET** `/records/export/pdf`

```
Query: ?storeId=&startDate=&endDate=
```

```json
// Response
{
  "code": 0,
  "data": {
    "url": "https://oss.../record_2026_01.pdf"
  }
}
```

### 9.4 导出Excel

**GET** `/records/export/excel`

---

## 十、数据统计模块

### 10.1 获取概览数据

**GET** `/dashboard/overview`

```json
// Response
{
  "code": 0,
  "data": {
    "todayTasks": 15,
    "todayCompleted": 12,
    "pendingWarnings": 3,
    "monthlyCompletionRate": 0.92
  }
}
```

### 10.2 获取趋势数据

**GET** `/dashboard/trends`

```
Query: ?period=week|month&storeId=
```

```json
// Response
{
  "code": 0,
  "data": {
    "dates": ["01-21", "01-22", "01-23", ...],
    "completionRates": [0.95, 0.88, 0.92, ...],
    "taskCounts": [10, 12, 11, ...]
  }
}
```

### 10.3 获取门店排名

**GET** `/dashboard/store-ranking`

```json
// Response
{
  "code": 0,
  "data": {
    "list": [
      {
        "storeId": 1,
        "storeName": "朝阳店",
        "completionRate": 0.98,
        "rank": 1
      }
    ]
  }
}
```

---

## 十一、订阅模块

### 11.1 获取订阅信息

**GET** `/subscriptions/current`

```json
// Response
{
  "code": 0,
  "data": {
    "id": 1,
    "plan": "standard",
    "planName": "标准版",
    "price": 5000,
    "maxStores": 10,
    "maxUsers": 20,
    "usedStores": 3,
    "usedUsers": 8,
    "startAt": "2026-01-01",
    "expireAt": "2027-01-01",
    "status": "active",
    "autoRenew": true
  }
}
```

### 11.2 获取套餐列表

**GET** `/subscriptions/plans`

```json
// Response
{
  "code": 0,
  "data": [
    {
      "id": "basic",
      "name": "基础版",
      "price": 2000,
      "maxStores": 3,
      "maxUsers": 5,
      "features": ["基础巡检", "台账导出"]
    }
  ]
}
```

### 11.3 创建订单

**POST** `/subscriptions/orders`

```json
// Request
{
  "plan": "standard",
  "duration": 12  // 月数
}

// Response
{
  "code": 0,
  "data": {
    "orderId": "202601270001",
    "amount": 5000,
    "payParams": {
      "timeStamp": "...",
      "nonceStr": "...",
      "package": "...",
      "signType": "RSA",
      "paySign": "..."
    }
  }
}
```

### 11.4 查询订单状态

**GET** `/subscriptions/orders/:orderId`

### 11.5 支付回调（内部）

**POST** `/subscriptions/notify`

---

## 十二、通用接口

### 12.1 获取行业列表

**GET** `/common/industries`

```json
// Response
{
  "code": 0,
  "data": [
    { "id": 1, "name": "餐饮", "icon": "🍽️" },
    { "id": 2, "name": "物业", "icon": "🏢" }
  ]
}
```

### 12.2 文件上传

**POST** `/common/upload`

```
Content-Type: multipart/form-data
file: <file>
type: image|document
```

### 12.3 获取 OSS 上传凭证

**GET** `/common/upload-token`

---

> **文档修订记录**
> 
> | 版本 | 日期 | 修改内容 |
> |------|------|----------|
> | v1.0 | 2026-01-27 | 初稿 |
