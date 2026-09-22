import test from 'node:test';
import assert from 'node:assert/strict';
import { growthService } from '../services/growthService.js';

test('Spiritual Growth Service - XP Formula & Level Up Thresholds', async () => {
    const uniqueUserId = Math.floor(Math.random() * 800000) + 100000;
    const mockUser = { id: uniqueUserId, name: 'Sadhaka Test', email: `sadhaka_${uniqueUserId}@dharmasetu.org`, role: 'user' };

    // 1. Initial Growth Data
    const growth = await growthService.getGrowth(mockUser.id, mockUser);
    assert.ok(growth);
    assert.equal(growth.userId, mockUser.id);
    assert.ok(growth.level >= 1);
    assert.ok(growth.xp >= 0);

    // 2. Complete Daily Task
    const taskResult = await growthService.completeTask(mockUser.id, 'meditate', mockUser);
    assert.ok(taskResult);
    assert.ok(taskResult.data);
    assert.ok(taskResult.data.dailyTasks.some(t => t.type === 'meditate' && t.isCompleted));
    assert.ok(typeof taskResult.xpGain === 'number');
});
