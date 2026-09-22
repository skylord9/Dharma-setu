import test from 'node:test';
import assert from 'node:assert/strict';
import { growthService } from '../services/growthService.js';

test('Spiritual Growth Service - Edge Cases & Idempotency', async () => {
    const userId = Math.floor(Math.random() * 800000) + 200000;
    const currentUser = { id: userId, role: 'user' };
    const strangerUser = { id: 6002, role: 'user' };
    const adminUser = { id: 9999, role: 'admin' };

    // 1. Unauthorized getGrowth attempt
    await assert.rejects(
        async () => {
            await growthService.getGrowth(userId, strangerUser);
        },
        (err) => err.name === 'AuthorizationError' || err.statusCode === 403
    );

    // 2. Admin getGrowth attempt -> Succeeds
    const growth = await growthService.getGrowth(userId, adminUser);
    assert.ok(growth);
    assert.equal(growth.userId, userId);

    // 3. Complete task missing taskType
    await assert.rejects(
        async () => {
            await growthService.completeTask(userId, null, currentUser);
        },
        (err) => err.name === 'ValidationError' || err.statusCode === 400
    );

    // 4. Complete invalid taskType
    await assert.rejects(
        async () => {
            await growthService.completeTask(userId, 'invalid_task', currentUser);
        },
        (err) => err.name === 'ValidationError' || err.statusCode === 400
    );

    // 5. Complete valid task ('meditate')
    const firstAttempt = await growthService.completeTask(userId, 'meditate', currentUser);
    assert.equal(firstAttempt.alreadyCompleted, false);
    assert.ok(firstAttempt.xpGain > 0);

    // 6. Complete same task again today -> Idempotency check (alreadyCompleted: true, xpGain: 0)
    const secondAttempt = await growthService.completeTask(userId, 'meditate', currentUser);
    assert.equal(secondAttempt.alreadyCompleted, true);
    assert.equal(secondAttempt.xpGain, 0);

    // 7. Complete 'chant' task (has 108 base XP)
    const chantResult = await growthService.completeTask(userId, 'chant', currentUser);
    assert.equal(chantResult.alreadyCompleted, false);
    assert.ok(chantResult.xpGain >= 108);
});
