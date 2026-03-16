import { Page } from '@playwright/test';

export class ProductsPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('/commodityAbility/commodity/products');
    await this.waitForPageLoad();
  }

  async waitForPageLoad() {
    // 等待表格数据加载
    try {
      await this.page.waitForSelector('table tbody tr', { timeout: 10000 });
      console.log('✓ 商品表格加载完成');
    } catch (e) {
      console.log('⚠ 未检测到表格，继续尝试获取分页信息');
    }

    // 等待网络空闲
    await this.page.waitForLoadState('networkidle');
  }

  async getPageNumber(): Promise<number> {
    // 策略1: Ant Design 分页
    try {
      const activeItem = await this.page.locator('.ant-pagination-item-active').textContent();
      if (activeItem) {
        const pageNum = parseInt(activeItem.trim());
        if (!isNaN(pageNum)) {
          console.log(`✓ 从 Ant Design 分页获取页码: ${pageNum}`);
          return pageNum;
        }
      }
    } catch (e) {}

    // 策略2: Element UI 分页
    try {
      const activeItem = await this.page.locator('.el-pagination .active').textContent();
      if (activeItem) {
        const pageNum = parseInt(activeItem.trim());
        if (!isNaN(pageNum)) {
          console.log(`✓ 从 Element UI 分页获取页码: ${pageNum}`);
          return pageNum;
        }
      }
    } catch (e) {}

    // 策略3: 通用分页选择器
    try {
      const paginationText = await this.page.locator('[class*="pagination"]').first().textContent();
      if (paginationText) {
        const match = paginationText.match(/第?\s*(\d+)\s*页|Page\s*(\d+)|(\d+)\s*\/\s*\d+/i);
        if (match) {
          const pageNum = parseInt(match[1] || match[2] || match[3]);
          if (!isNaN(pageNum)) {
            console.log(`✓ 从通用分页文本获取页码: ${pageNum}`);
            return pageNum;
          }
        }
      }
    } catch (e) {}

    // 策略4: 使用浏览器上下文查找
    try {
      const pageNum = await this.page.evaluate(() => {
        const activeElements = document.querySelectorAll('[class*="active"], [class*="current"]');
        for (const el of activeElements) {
          const text = el.textContent?.trim();
          if (text && /^\d+$/.test(text)) {
            return parseInt(text);
          }
        }
        return null;
      });
      if (pageNum) {
        console.log(`✓ 从浏览器上下文获取页码: ${pageNum}`);
        return pageNum;
      }
    } catch (e) {}

    console.log('⚠ 无法获取页码，默认返回 1');
    return 1;
  }

  async getTotalCount(): Promise<number> {
    // 策略1: Ant Design 总数文本
    try {
      const totalText = await this.page.locator('.ant-pagination-total-text').textContent();
      if (totalText) {
        const match = totalText.match(/共\s*(\d+)\s*条|总计[:：]\s*(\d+)|Total[:：]?\s*(\d+)/i);
        if (match) {
          const total = parseInt(match[1] || match[2] || match[3]);
          if (!isNaN(total)) {
            console.log(`✓ 从 Ant Design 获取总数: ${total}`);
            return total;
          }
        }
      }
    } catch (e) {}

    // 策略2: Element UI 总数
    try {
      const totalText = await this.page.locator('.el-pagination__total').textContent();
      if (totalText) {
        const match = totalText.match(/共\s*(\d+)\s*条|总计[:：]\s*(\d+)|Total[:：]?\s*(\d+)/i);
        if (match) {
          const total = parseInt(match[1] || match[2] || match[3]);
          if (!isNaN(total)) {
            console.log(`✓ 从 Element UI 获取总数: ${total}`);
            return total;
          }
        }
      }
    } catch (e) {}

    // 策略3: 通用文本搜索
    try {
      const bodyText = await this.page.locator('body').textContent();
      if (bodyText) {
        const match = bodyText.match(/共\s*(\d+)\s*条|总计[:：]\s*(\d+)|Total[:：]?\s*(\d+)/i);
        if (match) {
          const total = parseInt(match[1] || match[2] || match[3]);
          if (!isNaN(total)) {
            console.log(`✓ 从页面文本获取总数: ${total}`);
            return total;
          }
        }
      }
    } catch (e) {}

    // 策略4: 计算表格行数作为后备
    try {
      const rowCount = await this.page.locator('table tbody tr').count();
      if (rowCount > 0) {
        console.log(`⚠ 无法获取总数，使用当前页行数: ${rowCount}`);
        return rowCount;
      }
    } catch (e) {}

    console.log('⚠ 无法获取商品总数，返回 0');
    return 0;
  }

  async getProductsInfo() {
    const pageNumber = await this.getPageNumber();
    const totalCount = await this.getTotalCount();

    return {
      pageNumber,
      totalCount
    };
  }
}
