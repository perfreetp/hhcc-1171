## 1. 架构设计

```mermaid
graph TD
    A["前端展示层 (React 18)"] --> B["状态管理层 (Context API)"]
    B --> C["路由层 (React Router)"]
    C --> D["组件层 (8个页面模块)"]
    D --> E["UI 组件库 (Tailwind CSS)"]
    D --> F["图表可视化 (Recharts)"]
    E --> G["Mock 数据层"]
```

## 2. 技术说明
- **前端**：React 18 + TypeScript + Tailwind CSS 3 + Vite
- **初始化工具**：Vite 官方脚手架
- **后端**：无后端，使用 Mock 数据模拟
- **路由**：React Router v6
- **图表**：Recharts
- **图标**：Lucide React
- **状态管理**：React Context API
- **日期处理**：date-fns

## 3. 路由定义
| 路由 | 用途 |
|------|-----|
| /procurement-plan | 采购计划页面 |
| /bidding-hall | 招标大厅页面 |
| /supplier-registration | 供应商报名页面 |
| /quotation-comparison | 报价比价页面 |
| /sample-acceptance | 样品验收页面 |
| /contract-confirmation | 合同确认页面 |
| /fulfillment-tracking | 履约跟踪页面 |
| /settlement-review | 结算复盘页面 |

## 4. 数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
    PROCUREMENT_BATCH ||--o{ BIDDING_ROUND : contains
    PROCUREMENT_BATCH ||--o{ SUPPLIER_REGISTRATION : has
    PROCUREMENT_BATCH ||--o{ SAMPLE : receives
    PROCUREMENT_BATCH ||--|| CONTRACT : generates
    PROCUREMENT_BATCH ||--|| FULFILLMENT : has
    SUPPLIER_REGISTRATION ||--o{ QUOTATION : submits
    SUPPLIER ||--o{ SUPPLIER_REGISTRATION : participates
    SUPPLIER ||--o{ QUOTATION : submits
    SUPPLIER ||--o{ SAMPLE : sends
    CONTRACT ||--|| FULFILLMENT : executes
    
    PROCUREMENT_BATCH {
        string id PK
        string name
        string specification
        string grade
        number quantity
        string unit
        date arrivalDate
        string qualityStandard
        string status
        date createdAt
    }
    
    SUPPLIER {
        string id PK
        string companyName
        string contactPerson
        string phone
        string licenseNumber
        string qualificationFiles
        number overallScore
    }
    
    BIDDING_ROUND {
        string id PK
        string batchId FK
        number roundNumber
        date startTime
        date endTime
        string status
    }
    
    QUOTATION {
        string id PK
        string registrationId FK
        string supplierId FK
        string roundId FK
        number unitPrice
        number taxRate
        number shippingFee
        number totalPrice
        date submittedAt
    }
    
    SAMPLE {
        string id PK
        string batchId FK
        string supplierId FK
        number appearanceScore
        number fullnessScore
        number moistureScore
        number impurityScore
        number totalScore
        string inspectionReport
    }
    
    CONTRACT {
        string id PK
        string batchId FK
        string supplierId FK
        number totalAmount
        date signDate
        string status
        string contractFile
    }
    
    FULFILLMENT {
        string id PK
        string batchId FK
        string contractId FK
        string logisticsInfo
        date shippedAt
        date arrivedAt
        number qualifiedQuantity
        number returnedQuantity
        number deductedAmount
        string status
    }
```

### 4.2 Mock 数据结构
- 包含 6-8 个采购批次示例数据，覆盖不同状态
- 8-10 家供应商数据，含资质信息
- 多轮报价数据、样品评分数据
- 合同与履约跟踪完整示例
- 结算复盘统计数据
