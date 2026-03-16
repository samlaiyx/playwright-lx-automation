import { Page } from '@playwright/test';

export class LoginPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('/user/login');
    await this.page.waitForLoadState('networkidle');
  }

  async fillUsername(username: string) {
    // 等待页面完全加载
    await this.page.waitForTimeout(1000);

    // 尝试多种选择器策略
    const selectors = [
      'input[placeholder*="账号"]',
      'input[placeholder*="手机"]',
      'input[placeholder*="用户名"]',
      'input[type="text"]',
      'input[name="username"]',
      'input[name="mobile"]',
      'input.ant-input',
      '.ant-input:visible',
    ];

    for (const selector of selectors) {
      try {
        const element = this.page.locator(selector).first();
        if (await element.isVisible({ timeout: 3000 })) {
          await element.click();
          await element.fill(username);
          console.log(`✓ 使用选择器填充用户名: ${selector}`);
          return;
        }
      } catch (e) {
        continue;
      }
    }
    throw new Error('无法找到用户名输入框');
  }

  async fillPassword(password: string) {
    const selectors = [
      'input[placeholder*="密码"]',
      'input[type="password"]',
      'input[name="password"]',
    ];

    for (const selector of selectors) {
      try {
        const element = this.page.locator(selector).first();
        if (await element.isVisible({ timeout: 3000 })) {
          await element.click();
          await element.fill(password);
          console.log(`✓ 使用选择器填充密码: ${selector}`);
          return;
        }
      } catch (e) {
        continue;
      }
    }
    throw new Error('无法找到密码输入框');
  }

  async clickLogin() {
    const selectors = [
      'button:has-text("登录")',
      'button:has-text("登 录")',
      'button[type="submit"]',
      '.ant-btn-primary',
      '.login-button',
      '[class*="login-btn"]',
    ];

    for (const selector of selectors) {
      try {
        const element = this.page.locator(selector).first();
        if (await element.isVisible({ timeout: 3000 })) {
          await element.click();
          console.log(`✓ 使用选择器点击登录: ${selector}`);
          return;
        }
      } catch (e) {
        continue;
      }
    }
    throw new Error('无法找到登录按钮');
  }

  async login(username: string, password: string) {
    await this.goto();
    await this.fillUsername(username);
    await this.fillPassword(password);
    await this.clickLogin();

    // 等待登录成功 - URL 变化或页面跳转
    try {
      await this.page.waitForURL(/^(?!.*\/login).*$/, { timeout: 15000 });
      console.log('✓ 登录成功');
    } catch (e) {
      // 如果 URL 没变化，检查是否有错误提示
      const currentUrl = this.page.url();
      console.log(`当前 URL: ${currentUrl}`);

      // 尝试查找错误消息
      const errorSelectors = ['.ant-message-error', '.error-message', '[class*="error"]'];
      for (const selector of errorSelectors) {
        try {
          const errorMsg = await this.page.locator(selector).first().textContent({ timeout: 1000 });
          if (errorMsg) {
            throw new Error(`登录失败: ${errorMsg}`);
          }
        } catch (e) {
          continue;
        }
      }

      // 如果没有错误消息但 URL 没变，可能是登录成功但没跳转
      if (currentUrl.includes('/login')) {
        throw new Error('登录后 URL 未变化，可能登录失败');
      }

      console.log('✓ 登录成功（URL 未变化但无错误提示）');
    }
  }
}
