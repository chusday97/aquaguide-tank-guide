import assert from 'node:assert/strict';
import { NavigationStack, resolvePrimaryHub, PRIMARY_HUBS } from '../src/services/navigation/navigation-stack.service';

console.log('--- Testing NavigationStack Service ---');

// 1. 去环测试 (Loop-Free Rewind)
{
  const stack = new NavigationStack();
  
  // 模拟路径：首页 -> 混养计算 -> 物种图鉴 -> 混养计算
  stack.record('/', '');
  stack.record('/compatibility', '');
  stack.record('/encyclopedia', '');
  
  assert.equal(stack.getEntries().length, 3);
  assert.deepEqual(stack.getEntries().map(e => e.pathname), ['/', '/compatibility', '/encyclopedia']);

  // 用户在图鉴中点击混养链接，重新回到混养计算
  stack.record('/compatibility', '?species=sp_0001');

  // 断言：检测到 /compatibility 已存在，自动截断消除环，丢弃中间的 /encyclopedia！
  const entriesAfterRewind = stack.getEntries();
  assert.equal(entriesAfterRewind.length, 2, 'Stack should rewind to previous occurrence of pathname');
  assert.deepEqual(entriesAfterRewind.map(e => e.pathname), ['/', '/compatibility']);
  assert.equal(entriesAfterRewind[1].search, '?species=sp_0001', 'Should update query parameters to latest');

  // 在混养计算中点击返回，上一级必须精确指向首页 '/'，绝不会在混养和图鉴之间循环！
  const backTarget = stack.resolveBackTarget('/compatibility', '?species=sp_0001');
  assert.equal(backTarget.backPath, '/', 'Back target must resolve to / without cycling');
  assert.equal(backTarget.canGoBack, true);
  console.log('✔ Test 1 Passed: Loop detection and stack rewinding verified (no cycles)');
}

// 2. 同页面参数更新 (Tab/Filter Replace)
{
  const stack = new NavigationStack();
  stack.record('/collection', '');
  stack.record('/compatibility', '?mode=sandbox');

  assert.equal(stack.getEntries().length, 2);

  // 用户在混养页面切换 Tab 到坦克验算
  stack.record('/compatibility', '?mode=tank');
  assert.equal(stack.getEntries().length, 2, 'Query change on same pathname must not increase stack depth');
  assert.equal(stack.getEntries()[1].search, '?mode=tank');

  // 用户再次切换到具体物种
  stack.record('/compatibility', '?species=sp_0007');
  assert.equal(stack.getEntries().length, 2);
  assert.equal(stack.getEntries()[1].search, '?species=sp_0007');

  // 点击返回，直接退回 /collection，而不是在 3 个 tab 之间重复倒车
  const back = stack.resolveBackTarget('/compatibility', '?species=sp_0007');
  assert.equal(back.backPath, '/collection');
  console.log('✔ Test 2 Passed: Tab/Filter parameter replace verified (no redundant depth)');
}

// 3. 主要页面识别与直接回退 (Primary Hub Resolution)
{
  assert.equal(resolvePrimaryHub('/compatibility').key, 'compatibility');
  assert.equal(resolvePrimaryHub('/compatibility/calculator').key, 'compatibility');
  assert.equal(resolvePrimaryHub('/collection').key, 'collection');
  assert.equal(resolvePrimaryHub('/collection/wishlist').key, 'collection');
  assert.equal(resolvePrimaryHub('/collection/memorial').key, 'collection');
  assert.equal(resolvePrimaryHub('/encyclopedia').key, 'encyclopedia');
  assert.equal(resolvePrimaryHub('/care').key, 'care');
  assert.equal(resolvePrimaryHub('/diagnosis').key, 'diagnosis');
  assert.equal(resolvePrimaryHub('/random-page').key, 'aquarium'); // default fallback

  console.log('✔ Test 3 Passed: Primary Hubs properly resolved across all sub-routes');
}

// 4. 冷启动直接进入深层页面的安全兜底 (Cold Start Fallback)
{
  const emptyStack = new NavigationStack();
  
  // 用户直接通过外部链接或刷新进入 /collection/memorial
  const coldTarget = emptyStack.resolveBackTarget('/collection/memorial', '');
  assert.equal(coldTarget.backPath, '/collection', 'Should fallback to parent Primary Hub when stack is empty');
  assert.equal(coldTarget.primaryHub.path, '/collection');

  // 用户直接冷启动进入根路径 /
  const rootTarget = emptyStack.resolveBackTarget('/', '');
  assert.equal(rootTarget.canGoBack, false, 'Root path should not have further back action');

  console.log('✔ Test 4 Passed: Cold start fallback to Primary Hub verified');
}

console.log('ALL NAVIGATION STACK TESTS PASSED SUCCESSFULLY!');
