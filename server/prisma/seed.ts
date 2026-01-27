import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 开始初始化数据...');

  // 1. 创建行业
  const industries = await Promise.all([
    prisma.industry.upsert({
      where: { id: 1 },
      update: {},
      create: { id: 1, name: '餐饮', icon: '🍽️', sort: 1 },
    }),
    prisma.industry.upsert({
      where: { id: 2 },
      update: {},
      create: { id: 2, name: '物业', icon: '🏢', sort: 2 },
    }),
    prisma.industry.upsert({
      where: { id: 3 },
      update: {},
      create: { id: 3, name: '培训机构', icon: '📚', sort: 3 },
    }),
    prisma.industry.upsert({
      where: { id: 4 },
      update: {},
      create: { id: 4, name: '工厂', icon: '🏭', sort: 4 },
    }),
    prisma.industry.upsert({
      where: { id: 5 },
      update: {},
      create: { id: 5, name: '医疗', icon: '🏥', sort: 5 },
    }),
  ]);
  console.log(`✅ 创建了 ${industries.length} 个行业`);

  // 2. 创建套餐
  const plans = await Promise.all([
    prisma.plan.upsert({
      where: { id: 'trial' },
      update: {},
      create: {
        id: 'trial',
        name: '试用版',
        price: 0,
        maxStores: 3,
        maxUsers: 5,
        features: ['基础巡检', '台账查看', '14天免费'],
        sort: 0,
      },
    }),
    prisma.plan.upsert({
      where: { id: 'basic' },
      update: {},
      create: {
        id: 'basic',
        name: '基础版',
        price: 2000,
        maxStores: 3,
        maxUsers: 5,
        features: ['基础巡检', '台账导出', 'Email支持'],
        sort: 1,
      },
    }),
    prisma.plan.upsert({
      where: { id: 'standard' },
      update: {},
      create: {
        id: 'standard',
        name: '标准版',
        price: 5000,
        maxStores: 10,
        maxUsers: 20,
        features: ['全部功能', '数据看板', '在线客服'],
        sort: 2,
      },
    }),
    prisma.plan.upsert({
      where: { id: 'enterprise' },
      update: {},
      create: {
        id: 'enterprise',
        name: '企业版',
        price: 15000,
        maxStores: 50,
        maxUsers: 100,
        features: ['全部功能', '模板定制', '专属客服', '高级看板'],
        sort: 3,
      },
    }),
  ]);
  console.log(`✅ 创建了 ${plans.length} 个套餐`);

  // 3. 创建系统模板 - 餐饮通用
  const restaurantTemplate = await prisma.template.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      name: '餐饮通用模板',
      description: '适用于所有餐饮行业的基础检查模板',
      industryId: 1,
      type: 'system',
      categories: {
        create: [
          {
            name: '消防安全',
            icon: '🔥',
            sort: 1,
            items: {
              create: [
                { name: '灭火器压力正常', requirePhoto: true, required: true, sort: 1 },
                { name: '消防通道畅通', requirePhoto: true, required: true, sort: 2 },
                { name: '应急灯正常', requirePhoto: false, required: true, sort: 3 },
              ],
            },
          },
          {
            name: '食品安全',
            icon: '🍽️',
            sort: 2,
            items: {
              create: [
                { name: '食品留样(48小时)', requirePhoto: true, required: true, sort: 1 },
                { name: '冷藏温度正常(0-4℃)', requirePhoto: true, required: true, sort: 2 },
                { name: '消毒设备运行', requirePhoto: true, required: true, sort: 3 },
                { name: '员工健康证有效', requirePhoto: false, required: true, sort: 4 },
              ],
            },
          },
          {
            name: '环境卫生',
            icon: '🧹',
            sort: 3,
            items: {
              create: [
                { name: '厨房地面清洁', requirePhoto: true, required: true, sort: 1 },
                { name: '餐具消毒', requirePhoto: true, required: true, sort: 2 },
              ],
            },
          },
        ],
      },
    },
  });
  console.log(`✅ 创建了餐饮通用模板`);

  // 4. 创建系统模板 - 物业通用
  const propertyTemplate = await prisma.template.upsert({
    where: { id: 2 },
    update: {},
    create: {
      id: 2,
      name: '物业通用模板',
      description: '适用于物业管理的基础检查模板',
      industryId: 2,
      type: 'system',
      categories: {
        create: [
          {
            name: '消防设施',
            icon: '🔥',
            sort: 1,
            items: {
              create: [
                { name: '消火栓完好', requirePhoto: true, required: true, sort: 1 },
                { name: '消防通道畅通', requirePhoto: true, required: true, sort: 2 },
                { name: '烟感报警器正常', requirePhoto: false, required: true, sort: 3 },
                { name: '灭火器有效期', requirePhoto: true, required: true, sort: 4 },
              ],
            },
          },
          {
            name: '电梯安全',
            icon: '🛗',
            sort: 2,
            items: {
              create: [
                { name: '电梯运行正常', requirePhoto: false, required: true, sort: 1 },
                { name: '应急电话正常', requirePhoto: true, required: true, sort: 2 },
                { name: '年检标识有效', requirePhoto: true, required: true, sort: 3 },
              ],
            },
          },
          {
            name: '公共区域',
            icon: '🏢',
            sort: 3,
            items: {
              create: [
                { name: '照明设施正常', requirePhoto: false, required: true, sort: 1 },
                { name: '地面清洁', requirePhoto: true, required: false, sort: 2 },
                { name: '绿化养护', requirePhoto: true, required: false, sort: 3 },
              ],
            },
          },
        ],
      },
    },
  });
  console.log(`✅ 创建了物业通用模板`);

  // 5. 创建演示企业和用户
  const demoCompany = await prisma.company.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      name: '演示物业公司',
      industryId: 2,
      contactName: '张三',
      contactPhone: '13800138000',
    },
  });

  // 创建订阅
  await prisma.subscription.upsert({
    where: { companyId: 1 },
    update: {},
    create: {
      companyId: 1,
      planId: 'standard',
      startAt: new Date(),
      expireAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      status: 'active',
    },
  });

  // 创建管理员
  const adminUser = await prisma.user.upsert({
    where: { phone: '13800138000' },
    update: {},
    create: {
      companyId: 1,
      name: '张三',
      phone: '13800138000',
      role: 'company_admin',
      status: 'active',
    },
  });

  console.log(`✅ 创建了演示企业和管理员用户`);
  console.log(`   手机号: 13800138000`);
  console.log(`   验证码: 888888 (开发环境万能验证码)`);

  console.log('\n🎉 数据初始化完成！');
}

main()
  .catch((e) => {
    console.error('❌ 初始化失败:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
