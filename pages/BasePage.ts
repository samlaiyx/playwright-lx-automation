import { Page, Locator } from '@playwright/test';

export class BasePage {
  constructor(protected page: Page) {}

  /**
   * 智能查找元素 - 尝试多个选择器直到找到可见元素
   */
  async findElementBySelectors(selectors: string[], timeout: number = 3000): Promise<Locator | null> {
    for (const selector of selectors) {
      try {
        const element = this.page.locator(selector).first();
        if (await element.isVisible({ timeout })) {
          console.log(`✓ 找到元素: ${selector}`);
          return element;
        }
      } catch (e) {
        continue;
      }
    }
    return null;
  }

  /**
   * 智能填充 - 尝试多个选择器填充输入框
   */
  async smartFill(selectors: string[], value: string, fieldName: string = '字段'): Promise<void> {
    const element = await this.findElementBySelectors(selectors);
    if (!element) {
      throw new Error(`无法找到${fieldName}输入框，尝试的选择器: ${selectors.join(', ')}`);
    }
    await element.click();
    await element.fill(value);
    console.log(`✓ 填充${fieldName}: ${value}`);
  }

  /**
   * 智能点击 - 尝试多个选择器点击按钮
   */
  async smartClick(selectors: string[], buttonName: string = '按钮'): Promise<void> {
    const element = await this.findElementBySelectors(selectors);
    if (!element) {
      throw new Error(`无法找到${buttonName}，尝试的选择器: ${selectors.join(', ')}`);
    }
    await element.click();
    console.log(`✓ 点击${buttonName}`);
  }

  /**
   * 等待成功消息
   */
  async waitForSuccessMessage(selectors: string[] = [
    '.ant-message-success',
    '.el-message--success',
    '[class*="success"]',
    'text=/成功|success/i'
  ]): Promise<boolean> {
    try {
      const element = await this.findElementBySelectors(selectors, 5000);
      return element !== null;
    } catch (e) {
      return false;
    }
  }

  /**
   * 等待错误消息
   */
  async waitForErrorMessage(selectors: string[] = [
    '.ant-message-error',
    '.el-message--error',
    '[class*="error"]',
    'text=/失败|错误|error/i'
  ]): Promise<string | null> {
    try {
      const element = await this.findElementBySelectors(selectors, 5000);
      if (element) {
        return await element.textContent();
      }
    } catch (e) {}
    return null;
  }

  /**
   * 等待页面加载完成
   */
  async waitForPageLoad(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
    await this.page.waitForTimeout(500);
  }

  /**
   * 智能选择下拉框选项
   */
  async smartSelect(selectors: string[], value: string, fieldName: string = '下拉框'): Promise<void> {
    const element = await this.findElementBySelectors(selectors);
    if (!element) {
      throw new Error(`无法找到${fieldName}，尝试的选择器: ${selectors.join(', ')}`);
    }

    // 尝试不同的选择策略
    try {
      await element.selectOption(value);
      console.log(`✓ 选择${fieldName}: ${value}`);
      return;
    } catch (e) {
      // 如果是 Ant Design 或 Element UI 的 Select
      await element.click();
      await this.page.waitForTimeout(300);

      const optionSelectors = [
        `.ant-select-dropdown:visible [title="${value}"]`,
        `.ant-select-dropdown:visible:has-text("${value}")`,
        `.el-select-dropdown:visible:has-text("${value}")`,
        `[role="option"]:has-text("${value}")`,
      ];

      await this.smartClick(optionSelectors, `${fieldName}选项`);
    }
  }
}
