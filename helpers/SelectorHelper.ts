import { ProductSelectors } from '../types/product.types';
import * as fs from 'fs';
import * as path from 'path';

export class SelectorHelper {
  private static instance: SelectorHelper;
  private selectors: ProductSelectors | null = null;

  private constructor() {}

  static getInstance(): SelectorHelper {
    if (!SelectorHelper.instance) {
      SelectorHelper.instance = new SelectorHelper();
    }
    return SelectorHelper.instance;
  }

  /**
   * 加载选择器配置
   */
  loadSelectors(configPath?: string): ProductSelectors {
    if (this.selectors) {
      return this.selectors;
    }

    const defaultPath = path.join(__dirname, '../data/selectors.json');
    const filePath = configPath || defaultPath;

    try {
      if (fs.existsSync(filePath)) {
        const data = fs.readFileSync(filePath, 'utf-8');
        this.selectors = JSON.parse(data);
        console.log('✓ 选择器配置加载成功');
      } else {
        console.log('⚠ 选择器配置文件不存在，使用默认配置');
        this.selectors = this.getDefaultSelectors();
      }
    } catch (e) {
      console.log('⚠ 加载选择器配置失败，使用默认配置');
      this.selectors = this.getDefaultSelectors();
    }

    return this.selectors;
  }

  /**
   * 获取默认选择器配置
   */
  private getDefaultSelectors(): ProductSelectors {
    return {
      createButton: [
        'button:has-text("新增")',
        'button:has-text("添加")',
        'button:has-text("创建")',
        '[class*="add-btn"]',
        '[class*="create-btn"]',
      ],
      nameInput: [
        'input[placeholder*="名称"]',
        'input[name="name"]',
        'input[id*="name"]',
      ],
      codeInput: [
        'input[placeholder*="编码"]',
        'input[name="code"]',
        'input[id*="code"]',
      ],
      categorySelect: [
        'select[name="category"]',
        '[class*="category"] select',
        'input[placeholder*="分类"]',
      ],
      priceInput: [
        'input[placeholder*="价格"]',
        'input[name="price"]',
        'input[type="number"]',
      ],
      stockInput: [
        'input[placeholder*="库存"]',
        'input[name="stock"]',
      ],
      descriptionInput: [
        'textarea[placeholder*="描述"]',
        'textarea[name="description"]',
      ],
      statusSelect: [
        'select[name="status"]',
        '[class*="status"] select',
      ],
      submitButton: [
        'button:has-text("确定")',
        'button:has-text("提交")',
        'button:has-text("保存")',
        'button[type="submit"]',
        '.ant-btn-primary',
      ],
      cancelButton: [
        'button:has-text("取消")',
        '.ant-btn:not(.ant-btn-primary)',
      ],
      searchInput: [
        'input[placeholder*="搜索"]',
        'input[placeholder*="查询"]',
        'input[type="search"]',
      ],
      searchButton: [
        'button:has-text("搜索")',
        'button:has-text("查询")',
        '[class*="search-btn"]',
      ],
      editButton: [
        'button:has-text("编辑")',
        '[class*="edit-btn"]',
        '[title="编辑"]',
      ],
      deleteButton: [
        'button:has-text("删除")',
        '[class*="delete-btn"]',
        '[title="删除"]',
      ],
      confirmButton: [
        '.ant-modal button:has-text("确定")',
        '.ant-popconfirm button:has-text("确定")',
        '.el-message-box button:has-text("确定")',
      ],
      successMessage: [
        '.ant-message-success',
        '.el-message--success',
        '[class*="success"]',
      ],
      errorMessage: [
        '.ant-message-error',
        '.el-message--error',
        '[class*="error"]',
      ],
      tableRow: [
        'table tbody tr',
        '.ant-table-tbody tr',
        '.el-table__body tr',
      ],
    };
  }

  /**
   * 获取特定字段的选择器
   */
  getSelectors(field: keyof ProductSelectors): string[] {
    const selectors = this.selectors || this.loadSelectors();
    return selectors[field] || [];
  }
}
