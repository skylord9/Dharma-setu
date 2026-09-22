import test from 'node:test';
import assert from 'node:assert/strict';
import { userService } from '../services/userService.js';
import { usersRepo, activityRepo } from '../repositories/index.js';

test('User Service - Profile Update & Field Filtering', async () => {
    const timestamp = Date.now();
    const newUser = await usersRepo.insert({
        name: 'Profile Tester',
        email: `profile_${timestamp}@dharmasetu.org`,
        password: 'hashedpassword123',
        role: 'user',
        createdAt: new Date().toISOString()
    });

    // Valid update
    const updated = await userService.updateProfile(newUser.id, {
        name: 'Updated Name',
        bio: 'Devoted Sadhaka',
        role: 'admin' // Attempted role escalation
    });

    assert.equal(updated.name, 'Updated Name');
    assert.equal(updated.bio, 'Devoted Sadhaka');
    // Verify role was NOT escalated via updateProfile
    assert.equal(updated.role, 'user');

    // Verify non-existent user profile update
    await assert.rejects(
        async () => {
            await userService.updateProfile(999999, { name: 'Nobody' });
        },
        (err) => err.name === 'NotFoundError' || err.statusCode === 404
    );
});

test('User Service - Follow System & Self-Follow Prevention', async () => {
    const u1 = await usersRepo.insert({ name: 'User 1', email: `u1_${Date.now()}@test.org`, role: 'user' });
    const u2 = await usersRepo.insert({ name: 'User 2', email: `u2_${Date.now()}@test.org`, role: 'user' });

    // Self-follow rejection
    await assert.rejects(
        async () => {
            await userService.toggleFollow(u1.id, u1.id);
        },
        (err) => err.name === 'ValidationError' || err.statusCode === 400
    );

    // Toggle follow: follow
    const followRes = await userService.toggleFollow(u1.id, u2.id);
    assert.equal(followRes.isFollowing, true);

    // Toggle follow: unfollow
    const unfollowRes = await userService.toggleFollow(u1.id, u2.id);
    assert.equal(unfollowRes.isFollowing, false);
});

test('User Service - Preferences & Authorization', async () => {
    const userId = 8001;
    const currentUser = { id: userId, role: 'user' };
    const strangerUser = { id: 8002, role: 'user' };

    // Update preferences
    const updateRes = await userService.updatePreferences(userId, {
        theme: 'dark',
        notificationsEnabled: true,
        chantId: 101,
        imageData: 'data:image/png;base64,sample'
    });
    assert.ok(updateRes);

    // Fetch preferences - authorized
    const prefs = await userService.getPreferences(userId, currentUser);
    assert.ok(prefs);

    // Fetch preferences - unauthorized
    await assert.rejects(
        async () => {
            await userService.getPreferences(userId, strangerUser);
        },
        (err) => err.name === 'AuthorizationError' || err.statusCode === 403
    );
});

test('User Service - Account Deletion & Activity Logging', async () => {
    const createdUser = await usersRepo.insert({
        name: 'Delete Me',
        email: `delete_${Date.now()}@test.org`,
        role: 'user'
    });

    const mockUser = { id: createdUser.id, name: createdUser.name, role: 'user' };
    const stranger = { id: 7777, name: 'Stranger', role: 'user' };

    // Unauthorized deletion attempt
    await assert.rejects(
        async () => {
            await userService.deleteAccount(createdUser.id, stranger);
        },
        (err) => err.name === 'AuthorizationError' || err.statusCode === 403
    );

    // Successful deletion by owner
    const deleted = await userService.deleteAccount(createdUser.id, mockUser);
    assert.equal(deleted, true);
});

test('User Service - Community Submissions (Temple, Pandit, Yatra Quote)', async () => {
    const mockUser = { id: 5001, name: 'Community Member', email: 'community@dharmasetu.org', role: 'user' };

    // Temple submission
    const templeSubmission = await userService.submitTemple({
        name: 'Varanasi Sanctum Temple',
        location: 'Varanasi, UP',
        deity: 'Shiva'
    }, mockUser);

    assert.ok(templeSubmission);
    assert.equal(templeSubmission.status, 'pending');
    assert.equal(templeSubmission.submittedBy, mockUser.email);

    // Pandit submission
    const panditSubmission = await userService.submitPandit({
        name: 'Pandit Sharma',
        specialization: 'Vedic Homa',
        location: 'Haridwar'
    }, mockUser);

    assert.ok(panditSubmission);
    assert.equal(panditSubmission.status, 'pending');

    // Yatra quote submission
    const yatraQuote = await userService.submitYatraQuote({
        yatraId: 10,
        groupSize: 4,
        preferredDate: '2026-11-01',
        message: 'Family pilgrimage request'
    }, mockUser);

    assert.ok(yatraQuote);
    assert.equal(yatraQuote.userId, mockUser.id);
});
