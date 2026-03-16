# 商品 CRUD 测试框架 - 快速示例

## 最简单的测试用例（5 行代码）

```typescript
import { productTest, expect } from '../fixtures/productFixture';
import { DataHelper } from '../helpers/DataHelper';

productTest('创建商品', async ({ productPage, testProducts }) => {
  const product = DataHelper.generateRandomProduct();
  await productPage.createProduct(product);
  expect(await productPage.verifyProductExists(product.name)).toBe(true);
  testProducts.push(product.name);
});
```

## 常见测试场景

### 1. 创建商品（UI 测试）

```typescript
productTest('创建商品', async ({ productPage, testProducts }) => {
  const product = {
    name: '测试商品_' + Date.now(),
    code: 'TEST-' + Date.now(),
    price: 99.99,
    stock: 100,
  };

  await productPage.createProduct(product);
  expect(await productPage.verifyProductExists(product.name)).toBe(true);
  testProducts.push(product.name);
});
```

### 2. 编辑商品（API 准备 + UI 编辑）

```typescript
productTest('编辑商品', async ({ productPage, productAPI, testProducts }) => {
  // API 快速创建测试数据
  const product = DataHelper.generateRandomProduct();
  await productAPI.createProductViaAPI(product);
  testProducts.push(product.name);

  // UI 执行编辑
  await productPage.editProduct(product.name, { price: 199.99 });
  expect(await productPage.verifyProductExists(product.name)).toBe(true);
});
```

### 3. 删除商品（API 准备 + UI 删除）

```typescript
productTest('删除商品', async ({ productPage, productAPI }) => {
  // API 快速创建测试数据
  const product = DataHelper.generateRandomProduct();
  await productAPI.createProductViaAPI(product);

  // UI 执行删除
  await productPage.deleteProduct(product.name);
  expect(await productPage.verifyProductExists(product.name)).toBe(false);
});
```

### 4. 批量操作（纯 API 测试）

```typescript
productTest('批量创建和删除', async ({ productAPI }) => {
  // 批量创建 5 个商品
  const products = DataHelper.generateRandomProducts(5);
  await productAPI.batchCreateProducts(products);

  // 验证都存在
  for (const product of products) {
    expect(await productAPI.verifyProductExists(product.name)).toBe(true);
  }

  // 批量删除
  await productAPI.batchDeleteProducts(products.map(p => p.name));
});
```

### 5. 数据驱动测试（配置文件）

编辑 `data/products.json`：
```json
{
  "validProducts": [
    { "name": "商品A", "code": "A001", "price": 50 },
    { "name": "商品B", "code": "B002", "price": 100 }
  ]
}
```

测试代码：
```typescript
const testData = DataHelper.loadTestData();

for (const product of testData.validProducts) {
  productTest(`创建: ${product.name}`, async ({ productPage, testProducts }) => {
    const uniqueProduct = {
      ...product,
      name: DataHelper.generateUniqueProductName(product.name),
    };
    await productPage.createProduct(uniqueProduct);
    testProducts.push(uniqueProduct.name);
  });
}
```

## 运行测试

```bash
# 运行所有测试
npm test

# 运行特定测试文件
npm test tests/product-crud.spec.ts

# 查看浏览器运行
npm run test:headed

# 调试模式
npm run test:debug
```

## 关键点

1. **使用 `productTest` 而不是 `test`** - 自动登录和清理
2. **记录测试商品到 `testProducts`** - 确保自动清理
3. **优先使用 API 准备数据** - 比 UI 快 5-10 倍
4. **使用随机数据** - 避免测试冲突

## 框架优势

- ✅ 每个测试只需 5-10 行代码
- ✅ 自动登录、自动清理
- ✅ API + UI 混合测试
- ✅ 配置化管理数据和选择器
- ✅ 减少 80-90% 重复代码
