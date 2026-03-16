import { Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { Product } from '../types/product.types';
import { SelectorHelper } from '../helpers/SelectorHelper';

export class ProductCRUDPage extends BasePage {
  private selectorHelper: SelectorHelper;

  constructor(page: Page) {
    super(page);
    this.selectorHelper = SelectorHelper.getInstance();
    this.selectorHelper.loadSelectors();
  }

  /**
   * 导航到商品页面
   */
  async goto(): Promise<void> {
    await this.page.goto('/commodityAbility/commodity/products');
    await this.waitForPageLoad();
    console.log('✓ 导航到商品页面');
  }

  /**
   * 创建商品
   */
  async createProduct(product: Product): Promise<void> {
    console.log(`开始创建商品: ${product.name}`);

    // 点击新增按钮
    await this.smartClick(
      this.selectorHelper.getSelectors('createButton'),
      '新增按钮'
    );
    await this.page.waitForTimeout(500);

    // 填充表单
    await this.fillProductForm(product);

    // 提交
    await this.smartClick(
      this.selectorHelper.getSelectors('submitButton'),
      '提交按钮'
    );

    // 等待成功消息
    await this.waitForSuccessMessage();
    console.log(`✓ 商品创建成功: ${product.name}`);
  }

  /**
   * 编辑商品
   */
  async editProduct(productName: string, newData: Partial<Product>): Promise<void> {
    console.log(`开始编辑商品: ${productName}`);

    // 搜索商品
    await this.searchProduct(productName);

    // 点击编辑按钮
    const row = await this.findProductRow(productName);
    if (!row) {
      throw new Error(`未找到商品: ${productName}`);
    }

    const editButton = row.locator(this.selectorHelper.getSelectors('editButton').join(',')).first();
    await editButton.click();
    await this.page.waitForTimeout(500);

    // 填充表单
    await this.fillProductForm(newData);

    // 提交
    await this.smartClick(
      this.selectorHelper.getSelectors('submitButton'),
      '提交按钮'
    );

    await this.waitForSuccessMessage();
    console.log(`✓ 商品编辑成功: ${productName}`);
  }

  /**
   * 删除商品
   */
  async deleteProduct(productName: string): Promise<void> {
    console.log(`开始删除商品: ${productName}`);

    // 搜索商品
    await this.searchProduct(productName);

    // 点击删除按钮
    const row = await this.findProductRow(productName);
    if (!row) {
      throw new Error(`未找到商品: ${productName}`);
    }

    const deleteButton = row.locator(this.selectorHelper.getSelectors('deleteButton').join(',')).first();
    await deleteButton.click();
    await this.page.waitForTimeout(500);

    // 确认删除
    await this.smartClick(
      this.selectorHelper.getSelectors('confirmButton'),
      '确认按钮'
    );

    await this.waitForSuccessMessage();
    console.log(`✓ 商品删除成功: ${productName}`);
  }

  /**
   * 搜索商品
   */
  async searchProduct(keyword: string): Promise<void> {
    await this.smartFill(
      this.selectorHelper.getSelectors('searchInput'),
      keyword,
      '搜索框'
    );

    await this.smartClick(
      this.selectorHelper.getSelectors('searchButton'),
      '搜索按钮'
    );

    await this.page.waitForTimeout(1000);
    console.log(`✓ 搜索商品: ${keyword}`);
  }

  /**
   * 验证商品是否存在
   */
  async verifyProductExists(productName: string): Promise<boolean> {
    await this.searchProduct(productName);
    const row = await this.findProductRow(productName);
    return row !== null;
  }

  /**
   * 填充商品表单
   */
  private async fillProductForm(product: Partial<Product>): Promise<void> {
    if (product.name) {
      await this.smartFill(
        this.selectorHelper.getSelectors('nameInput'),
        product.name,
        '商品名称'
      );
    }

    if (product.code) {
      await this.smartFill(
        this.selectorHelper.getSelectors('codeInput'),
        product.code,
        '商品编码'
      );
    }

    if (product.category) {
      await this.smartSelect(
        this.selectorHelper.getSelectors('categorySelect'),
        product.category,
        '商品分类'
      );
    }

    if (product.price !== undefined) {
      await this.smartFill(
        this.selectorHelper.getSelectors('priceInput'),
        product.price.toString(),
        '商品价格'
      );
    }

    if (product.stock !== undefined) {
      await this.smartFill(
        this.selectorHelper.getSelectors('stockInput'),
        product.stock.toString(),
        '商品库存'
      );
    }

    if (product.description) {
      await this.smartFill(
        this.selectorHelper.getSelectors('descriptionInput'),
        product.description,
        '商品描述'
      );
    }

    if (product.status) {
      await this.smartSelect(
        this.selectorHelper.getSelectors('statusSelect'),
        product.status,
        '商品状态'
      );
    }
  }

  /**
   * 查找商品行
   */
  private async findProductRow(productName: string) {
    const rows = this.page.locator(this.selectorHelper.getSelectors('tableRow').join(','));
    const count = await rows.count();

    for (let i = 0; i < count; i++) {
      const row = rows.nth(i);
      const text = await row.textContent();
      if (text && text.includes(productName)) {
        return row;
      }
    }

    return null;
  }
}
