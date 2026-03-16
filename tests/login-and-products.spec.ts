import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { ProductsPage } from '../pages/ProductsPage';

test('登录并获取商品页信息', async ({ page }) => {
  console.log('\n========== 开始测试 ==========\n');

  // 步骤1: 登录
  console.log('步骤1: 执行登录...');
  const loginPage = new LoginPage(page);

  try {
    await loginPage.login('18800000001', '888888');
  } catch (error) {
    console.error('❌ 登录失败:', error);
    await page.screenshot({ path: 'login-error.png', fullPage: true });
    throw error;
  }

  // 步骤2: 导航到商品页面
  console.log('\n步骤2: 导航到商品页面...');
  const productsPage = new ProductsPage(page);

  try {
    await productsPage.goto();
  } catch (error) {
    console.error('❌ 导航到商品页失败:', error);
    await page.screenshot({ path: 'navigation-error.png', fullPage: true });
    throw error;
  }

  // 步骤3: 提取商品信息
  console.log('\n步骤3: 提取商品页信息...');
  let productsInfo;

  try {
    productsInfo = await productsPage.getProductsInfo();
  } catch (error) {
    console.error('❌ 提取信息失败:', error);
    await page.screenshot({ path: 'extraction-error.png', fullPage: true });
    throw error;
  }

  // 步骤4: 输出结果
  console.log('\n========== 测试结果 ==========');
  console.log('商品页面信息:');
  console.log(`- 当前页码: ${productsInfo.pageNumber}`);
  console.log(`- 商品总数: ${productsInfo.totalCount}`);
  console.log('==============================\n');

  // 步骤5: 验证数据有效性
  expect(productsInfo.pageNumber).toBeGreaterThan(0);
  expect(productsInfo.totalCount).toBeGreaterThanOrEqual(0);

  console.log('✓ 测试通过！\n');

  // 步骤6: 截图保存成功状态
  console.log('步骤6: 保存成功截图...');
  await page.screenshot({
    path: 'test-success-screenshot.png',
    fullPage: true
  });
  console.log('✓ 截图已保存: test-success-screenshot.png\n');
});
