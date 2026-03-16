# 商品 CRUD 测试框架使用指南

## 概述

这是一个基于 Playwright 的商品 CRUD 测试框架，旨在通过可复用的工具类和数据驱动测试，大幅减少重复代码生成，提高测试效率。

## 框架特点

- **可复用的页面对象**：BasePage 和 ProductCRUDPage 封装了所有常用操作
- **智能选择器策略**：自动尝试多个选择器，提高测试稳定性
- **API + UI 混合测试**：用 API 快速准备/清理数据，UI 只测关键流程
- **数据驱动测试**：通过 JSON 配置管理测试数据
- **自动清理机制**：测试结束后自动清理测试数据
- **配置化选择器**：选择器集中管理，易于维护

## 目录结构

```
playwright-lx/
├── pages/
│   ├── BasePage.ts              # 基础页面类（智能选择器、填充、点击）
│   ├── ProductCRUDPage.ts       # 商品 CRUD 页面对象
│   ├── LoginPage.ts             # 登录页面
│   └── ProductsPage.ts          # 商品列表页面
├── helpers/
│   ├── DataHelper.ts            # 测试数据生成和加载
│   ├── SelectorHelper.ts        # 选择器配置管理
│   └── ProductAPIHelper.ts      # API 辅助类
├── fixtures/
│   ├── authFixture.ts           # 认证 fixture（自动登录）
│   └── productFixture.ts        # 商品 fixture（自动清理）
├── data/
│   ├── products.json            # 测试数据配置
│   └── selectors.json           # 选择器配置
├── types/
│   └── product.types.ts         # TypeScript 类型定义
└── tests/
    ├── product-crud.spec.ts     # 基础 CRUD 测试
    └── product-crud-data-driven.spec.ts  # 数据驱动测试
```

## 快速开始

### 1. 环境配置

在项目根目录创建 `.env` 文件（可选）：

```env
BASE_URL=http://your-app-url.com
TEST_USERNAME=18888888888
TEST_PASSWORD=a123456
```

### 2. 运行测试

```bash
# 运行所有测试
npm test

# 运行基础 CRUD 测试
npm test tests/product-crud.spec.ts

# 运行数据驱动测试
npm test tests/product-crud-data-driven.spec.ts

# 以 headed 模式运行（查看浏览器）
npm run test:headed

# 调试模式
npm run test:debug
```

## 使用示例

### 示例 1：创建简单测试用例

```typescript
import { productTest, expect } from '../fixtures/productFixture';
import { DataHelper } from '../helpers/DataHelper';

productTest('创建商品', async ({ productPage, testProducts }) => {
  // 1. 生成测试数据
  const product = DataHelper.generateRandomProduct('TEST');

  // 2. 执行操作（一行代码）
  await productPage.createProduct(product);

  // 3. 验证结果
  const exists = await productPage.verifyProductExists(product.name);
  expect(exists).toBe(true);

  // 4. 记录用于清理
  testProducts.push(product.name);
});
```

### 示例 2：API + UI 混合测试

```typescript
productTest('编辑商品', async ({ productPage, productAPI, testProducts }) => {
  // 使用 API 快速准备数据
  const product = DataHelper.generateRandomProduct('EDIT');
  await productAPI.createProductViaAPI(product);
  testProducts.push(product.name);

  // UI 执行编辑
  await productPage.editProduct(product.name, {
    price: 199.99,
    description: '已编辑',
  });

  // 验证
  const exists = await productPage.verifyProductExists(product.name);
  expect(exists).toBe(true);
});
```

### 示例 3：数据驱动测试

只需在 `data/products.json` 中配置数据：

```json
{
  "validProducts": [
    {
      "name": "测试商品A",
      "code": "TEST-A-001",
      "price": 99.99
    }
  ]
}
```

测试代码会自动循环执行：

```typescript
const testData = DataHelper.loadTestData();

for (const product of testData.validProducts) {
  productTest(`创建商品: ${product.name}`, async ({ productPage }) => {
    await productPage.createProduct(product);
    // 自动验证...
  });
}
```

## 核心 API

### ProductCRUDPage

```typescript
// 导航到商品页面
await productPage.goto();

// 创建商品
await productPage.createProduct(product);

// 编辑商品
await productPage.editProduct(productName, newData);

// 删除商品
await productPage.deleteProduct(productName);

// 搜索商品
await productPage.searchProduct(keyword);

// 验证商品存在
const exists = await productPage.verifyProductExists(productName);
```

### ProductAPIHelper

```typescript
// 创建商品
await productAPI.createProductViaAPI(product);

// 批量创建
await productAPI.batchCreateProducts(products);

// 删除商品
await productAPI.deleteProductViaAPI(productName);

// 批量删除
await productAPI.batchDeleteProducts(productNames);

// 验证存在
const exists = await productAPI.verifyProductExists(productName);

// 清理所有测试数据
await productAPI.cleanupAll();
```

### DataHelper

```typescript
// 生成随机商品
const product = DataHelper.generateRandomProduct('PREFIX');

// 批量生成
const products = DataHelper.generateRandomProducts(5, 'PREFIX');

// 加载配置数据
const testData = DataHelper.loadTestData();

// 生成唯一名称
const name = DataHelper.generateUniqueProductName('商品');
```

## 自定义配置

### 修改选择器

编辑 `data/selectors.json`：

```json
{
  "createButton": [
    "button:has-text(\"新增\")",
    "button:has-text(\"添加\")",
    "[class*=\"add-btn\"]"
  ]
}
```

### 添加测试数据

编辑 `data/products.json`：

```json
{
  "validProducts": [
    {
      "name": "新商品",
      "code": "NEW-001",
      "price": 50.00
    }
  ]
}
```

## 最佳实践

1. **优先使用 API 准备数据**：用 API 创建测试数据比 UI 快 5-10 倍
2. **使用随机数据**：避免测试数据冲突，使用 `DataHelper.generateRandomProduct()`
3. **记录测试商品**：将创建的商品名称添加到 `testProducts` 数组，确保自动清理
4. **利用 Fixture**：使用 `productTest` 而不是 `test`，自动获得登录和清理功能
5. **配置化选择器**：不要在测试代码中硬编码选择器，使用 `selectors.json`

## Token 优化效果

**优化前**：
- 每个测试用例：200-300 行代码
- 重复的选择器、等待、点击逻辑
- 每次都需要生成数据准备和清理代码

**优化后**：
- 核心框架：一次性生成（约 1000 行）
- 每个新测试：5-10 行代码
- 数据驱动测试：只需配置 JSON
- **减少 80-90% 的重复代码生成**

## 故障排查

### 选择器找不到

1. 检查 `data/selectors.json` 配置
2. 在浏览器开发者工具中验证选择器
3. 添加新的备选选择器到配置文件

### API 调用失败

1. 检查 `BASE_URL` 环境变量
2. 确认 API 端点路径正确
3. 查看 API 响应状态码和错误信息

### 自动清理失败

1. 检查 `productAPI.cleanupAll()` 是否被调用
2. 确认测试商品名称已添加到 `testProducts` 数组
3. 查看控制台日志了解清理过程

## 扩展框架

### 添加新的页面对象

```typescript
import { BasePage } from './BasePage';

export class NewPage extends BasePage {
  async customMethod() {
    await this.smartClick(['button:has-text("按钮")'], '按钮');
  }
}
```

### 添加新的 Fixture

```typescript
export const customTest = productTest.extend({
  customFixture: async ({}, use) => {
    // 设置
    const fixture = new CustomFixture();
    await use(fixture);
    // 清理
  },
});
```

## 总结

这个框架让你能够：
- ✅ 用最少的代码编写测试
- ✅ 通过配置文件管理测试数据和选择器
- ✅ 自动处理登录和数据清理
- ✅ 混合使用 API 和 UI 测试，提高效率
- ✅ 大幅减少 token 消耗

后续添加新测试时，只需几行代码即可完成！
