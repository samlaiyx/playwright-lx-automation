import { productTest, expect } from '../fixtures/productFixture';
import { DataHelper } from '../helpers/DataHelper';

productTest.describe('商品 CRUD 基础测试', () => {
  productTest('创建商品 - 使用随机数据', async ({ productPage, testProducts }) => {
    // 生成随机商品数据
    const product = DataHelper.generateRandomProduct('CREATE');

    // 创建商品
    await productPage.createProduct(product);

    // 验证商品存在
    const exists = await productPage.verifyProductExists(product.name);
    expect(exists).toBe(true);

    // 记录测试商品用于清理
    testProducts.push(product.name);
  });

  productTest('编辑商品 - API 准备 + UI 编辑', async ({ productPage, productAPI, testProducts }) => {
    // 使用 API 快速创建测试数据
    const product = DataHelper.generateRandomProduct('EDIT');
    await productAPI.createProductViaAPI(product);
    testProducts.push(product.name);

    // UI 执行编辑操作
    const newData = {
      price: 199.99,
      stock: 500,
      description: '已编辑的商品描述',
    };

    await productPage.editProduct(product.name, newData);

    // 验证编辑成功
    const exists = await productPage.verifyProductExists(product.name);
    expect(exists).toBe(true);
  });

  productTest('删除商品 - API 准备 + UI 删除', async ({ productPage, productAPI }) => {
    // 使用 API 快速创建测试数据
    const product = DataHelper.generateRandomProduct('DELETE');
    await productAPI.createProductViaAPI(product);

    // UI 执行删除操作
    await productPage.deleteProduct(product.name);

    // 验证商品已删除
    const exists = await productPage.verifyProductExists(product.name);
    expect(exists).toBe(false);
  });

  productTest('搜索商品', async ({ productPage, productAPI, testProducts }) => {
    // 准备多个测试商品
    const products = DataHelper.generateRandomProducts(3, 'SEARCH');
    await productAPI.batchCreateProducts(products);
    products.forEach(p => testProducts.push(p.name));

    // 搜索第一个商品
    await productPage.searchProduct(products[0].name);

    // 验证搜索结果
    const exists = await productPage.verifyProductExists(products[0].name);
    expect(exists).toBe(true);
  });

  productTest('创建商品 - 使用配置数据', async ({ productPage, testProducts }) => {
    // 从配置文件加载测试数据
    const testData = DataHelper.loadTestData();
    const product = testData.validProducts[0];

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
});
