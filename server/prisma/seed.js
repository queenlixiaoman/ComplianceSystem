const { PrismaClient } = require('@prisma/client');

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
      name: '餐饮标准化检查模板',
      description: '涵盖食品安全、环境卫生及消防安全，适用于餐厅及后厨。',
      industryId: 1,
      type: 'system',
      categories: {
        create: [
          {
            name: '食品安全', icon: '🍽️', sort: 1,
            items: {
              create: [
                { name: '食品分类存放,无交叉污染', requirePhoto: true, required: true, sort: 1 },
                { name: '冷藏/冷冻柜温度符合标准', requirePhoto: true, required: true, sort: 2 },
                { name: '餐具高温消毒记录完整', requirePhoto: true, required: true, sort: 3 },
                { name: '从业人员持证上岗,工服整洁', requirePhoto: false, required: true, sort: 4 }
              ]
            }
          },
          {
            name: '消防安全', icon: '🔥', sort: 2,
            items: {
              create: [
                { name: '燃气报警器运行正常', requirePhoto: true, required: true, sort: 1 },
                { name: '消防通道无杂物堆放', requirePhoto: true, required: true, sort: 2 },
                { name: '灭火器在有效期内', requirePhoto: true, required: true, sort: 3 }
              ]
            }
          }
        ]
      }
    }
  });

  // 物业通用模板
  await prisma.template.upsert({
    where: { id: 2 },
    update: {},
    create: {
      id: 2,
      name: '物业设施安全巡查模板',
      description: '针对写字楼、商场、住宅小区的公共设施及消防巡检。',
      industryId: 2,
      type: 'system',
      categories: {
        create: [
          {
            name: '机房设备', icon: '⚙️', sort: 1,
            items: {
              create: [
                { name: '配电柜漏电保护测试', requirePhoto: true, required: true, sort: 1 },
                { name: '电梯维保记录及运行平稳', requirePhoto: true, required: true, sort: 2 },
                { name: '监控系统画面清晰', requirePhoto: false, required: true, sort: 3 }
              ]
            }
          },
          {
            name: '消防系统', icon: '🚒', sort: 2,
            items: {
              create: [
                { name: '室内消火栓组件齐全', requirePhoto: true, required: true, sort: 1 },
                { name: '应急照明灯自动切换正常', requirePhoto: true, required: true, sort: 2 }
              ]
            }
          }
        ]
      }
    }
  });

  // 工厂安全模板
  await prisma.template.upsert({
    where: { id: 3 },
    update: {},
    create: {
      id: 3,
      name: '工业安全生产月检模板',
      description: '依据国家安全生产标准，针对生产制造型企业的机械及劳动安全检查。',
      industryId: 4, // 对应工厂
      type: 'system',
      categories: {
        create: [
          {
            name: '机械防护', icon: '🛡️', sort: 1,
            items: {
              create: [
                { name: '传动部位防护罩完好', requirePhoto: true, required: true, sort: 1 },
                { name: '急停开关灵敏可靠', requirePhoto: true, required: true, sort: 2 }
              ]
            }
          },
          {
            name: '劳保与现场', icon: '🧤', sort: 2,
            items: {
              create: [
                { name: '员工佩戴安全帽/防尘面罩', requirePhoto: true, required: true, sort: 1 },
                { name: '5S现场管理合格', requirePhoto: true, required: true, sort: 2 }
              ]
            }
          }
        ]
      }
    }
  });

  // 零售门店模板
  await prisma.template.upsert({
    where: { id: 4 },
    update: {},
    create: {
      id: 4,
      name: '零售门店日常运营检查',
      description: '适用于商超、连锁店的陈列、日期及安全检查。',
      industryId: 10, // 零售
      type: 'system',
      categories: {
        create: [
          {
            name: '陈列管理', icon: '🛒', sort: 1,
            items: {
              create: [
                { name: '商品日期检查,无过期品', requirePhoto: true, required: true, sort: 1 },
                { name: '货架无积灰,标价签准确', requirePhoto: true, required: true, sort: 2 }
              ]
            }
          }
        ]
      }
    }
  });

  // 医疗卫生模板
  await prisma.template.upsert({
    where: { id: 5 },
    update: {},
    create: {
      id: 5,
      name: '医疗机构院感防控检查',
      description: '针对诊所、医院的消毒管理与合规检查。',
      industryId: 5,
      type: 'system',
      categories: {
        create: [
          {
            name: '消毒隔离', icon: '🧪', sort: 1,
            items: {
              create: [
                { name: '医护人员手卫生执行', requirePhoto: false, required: true, sort: 1 },
                { name: '无菌物品在有效期内', requirePhoto: true, required: true, sort: 2 }
              ]
            }
          },
          {
            name: '医疗废物', icon: '🗑️', sort: 2,
            items: {
              create: [
                { name: '利器盒规范封存与暂存', requirePhoto: true, required: true, sort: 1 }
              ]
            }
          }
        ]
      }
    }
  });

  // 4. 创建演示企业和用户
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
    update: { password: '123456' },
    create: {
      companyId: 1,
      name: '张三',
      phone: '13800138000',
      password: '123456',
      role: 'company_admin',
      status: 'active',
    },
  });

  // 创建店长
  const managerUser = await prisma.user.upsert({
    where: { phone: '13800138001' },
    update: { password: '123456' },
    create: {
      companyId: 1,
      name: '李店长',
      phone: '13800138001',
      password: '123456',
      role: 'store_manager',
      status: 'active',
    },
  });

  // 创建巡检员
  const inspectorUser = await prisma.user.upsert({
    where: { phone: '13800138002' },
    update: { password: '123456' },
    create: {
      companyId: 1,
      name: '王巡检',
      phone: '13800138002',
      password: '123456',
      role: 'inspector',
      status: 'active',
    },
  });

  console.log(`✅ 创建了演示企业和三个角色的用户`);
  console.log(`   管理员: 13800138000 / 123456`);
  console.log(`   店长:   13800138001 / 123456`);
  console.log(`   巡检员: 13800138002 / 123456`);
  console.log(`   验证码 (万能): 888888`);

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
