import { Hono } from 'hono';
import { reddit, redis } from '@devvit/web/server';

export const api = new Hono();

api.get('/dashboard', async (c) => {
  try {
    const subredditName = c.req.header('x-reddit-subreddit') ?? 'toxic_guard_dev';
    const username = c.req.header('x-reddit-username') ?? 'user';

    console.log('Dashboard called, subreddit:', subredditName);

    const key = `flagged:${subredditName}`;
    console.log('Redis key:', key);

    const existing = await redis.get(key);
    console.log('Redis result:', existing);

    const flagged = existing ? JSON.parse(existing) : [];
    console.log('Flagged count:', flagged.length);

    return c.json({
      type: 'dashboard',
      flagged,
      username,
      isMod: true,
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    return c.json({ type: 'dashboard', flagged: [], username: 'user', isMod: false });
  }
});

api.post('/approve/:commentId', async (c) => {
  try {
    const { commentId } = c.req.param();
    const fullId = commentId.startsWith('t1_') ? commentId : `t1_${commentId}`;
    await reddit.approve(fullId as `t1_${string}`);
    return c.json({ type: 'action', success: true, message: 'Comment approved' });
  } catch (err) {
    return c.json({ type: 'action', success: false, message: String(err) });
  }
});

api.post('/remove/:commentId', async (c) => {
  try {
    const { commentId } = c.req.param();
    const fullId = commentId.startsWith('t1_') ? commentId : `t1_${commentId}`;
    await reddit.remove(fullId as `t1_${string}`, true);
    return c.json({ type: 'action', success: true, message: 'Comment removed' });
  } catch (err) {
    return c.json({ type: 'action', success: false, message: String(err) });
  }
});