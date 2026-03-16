import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

type AuthFixtures = {
  authenticatedPage: any;
};

export const authTest = base.extend<AuthFixtures>({
  authenticatedPage: async ({ page }, use) => {
    // 自动登录
    const loginPage = new LoginPage(page);

    // 从环境变量或配置文件读取登录信息
    const username = process.env.TEST_USERNAME || '18888888888';
    const password = process.env.TEST_PASSWORD || 'a123456';

    console.log('开始自动登录...');
    await loginPage.login(username, password);
    console.log('✓ 自动登录完成');

    // 将已登录的 page 传递给测试
    await use(page);

    // 测试结束后的清理（如果需要）
    console.log('✓ 认证 fixture 清理完成');
  },
});
