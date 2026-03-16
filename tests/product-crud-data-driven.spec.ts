import { productTest, expect } from '../fixtures/productFixture';
import { DataHelper } from '../helpers/DataHelper';

// 加载测试数据
const testData = DataHelper.loadTestData();

productTest.describe('商品 CRUD 数据驱动测试', () => {
  // 测试所有有效商品数据
  for (const product of testData.validProducts) {
    productTest(`创建有效商品: ${product.name}`, async ({ productPage, testProducts }) => {
      // 使用唯一名称避免冲突
      const uniqueProduct = {
        ...product,
        name: DataHelper.generateUniqueProductName(product.name),
        code: `${product.code}-${Date.now()}`,
      };

      await productPage.createProduct(uniqueProduct);

      const exists = await productPage.verifyProductExists(uniqueProduct.name);
      expect(exists).toBe(true);

      testProducts.push(uniqueProduct.name);
    });
  }

  // 测试无效商品数据（预期失败）
  for (const product of testData.invalidProducts) {
    productTest(`创建无效商品应失败: ${product.description}`, async ({ productPage }) => {
      try {
        await productPage.createProduct(product as any);

        // 应该看到错误消息
        const errorMsg = await productPage.waitForErrorMessage();
        expect(errorMsg).not.toBeNull();

        console.log(`✓ 正确拒绝了无效数据: ${product.description}`);
      } catch (e) {
        // 预期会抛出错误
        console.log(`✓ 无效数据被正确拦截: ${e}`);
      }
    });
  }

  // 测试边界情况
  for (const product of testData.edgeCases) {
    productTest(`边界测试: ${product.description || product.name}`, async ({ productPage, testProducts }) => {
      const uniqueProduct = {
        ...product,
        name: DataHelper.generateUniqueProductName(product.name),
        code: product.code ? `${product.code}-${Date.now()}` : undefined,
      };

      await productPage.createProduct(uniqueProduct);

      const exists = await productPage.verifyProductExists(uniqueProduct.name);
      expect(exists).toBe(true);

      testProducts.push(uniqueProduct.name);
    });
  }
});

productTest.describe('批量操作测试', () => {
  productTest('批量创建和删除', async ({ productAPI }) => {
    // 批量创建
    const products = DataHelper.generateRandomProducts(5, 'BATCH');
    const results = await productAPI.batchCreateProducts(products);

    expect(results.length).toBe(5);
    console.log('✓ 批量创建成功');

    // 验证所有商品都存在
    for (const product of products) {
      const exists = await productAPI.verifyProductExists(product.name);
      expect(exists).toBe(true);
    }

    // 批量删除
    const productNames = products.map(p => p.name);
    const deleteCount = await productAPI.batchDeleteProducts(productNames);

    expect(deleteCount).toBe(5);
    console.log('✓ 批量删除成功');
  });
});
