import { test as base } from '@playwright/test';
import { authTest } from './authFixture';
import { ProductCRUDPage } from '../pages/ProductCRUDPage';
import { ProductAPIHelper } from '../helpers/ProductAPIHelper';

type ProductFixtures = {
  productPage: ProductCRUDPage;
  productAPI: ProductAPIHelper;
  testProducts: string[];
};

export const productTest = authTest.extend<ProductFixtures>({
  productPage: async ({ authenticatedPage }, use) => {
    const productPage = new ProductCRUDPage(authenticatedPage);
    await productPage.goto();
    await use(productPage);
  },

  productAPI: async ({ request }, use) => {
    const baseURL = process.env.BASE_URL || 'http://localhost:3000';
    const productAPI = new ProductAPIHelper(request, baseURL);

    await use(productAPI);

    // 测试结束后自动清理
    await productAPI.cleanupAll();
  },

  testProducts: async ({}, use) => {
    const products: string[] = [];

    await use(products);

    // 可以在这里添加额外的清理逻辑
    console.log(`✓ 测试商品列表清理: ${products.length} 个`);
  },
});

export { expect } from '@playwright/test';
