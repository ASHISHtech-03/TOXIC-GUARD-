import { Hono } from 'hono';
import { reddit, redis } from '@devvit/web/server';
import { isToxic, analyzeToxicity } from '../core/post';

export const triggers = new Hono();

triggers.post('/on-app-install', async (c) => {
  console.log('ToxicGuard installed!');
  return c.json({ success: true });
});

triggers.post('/comment-submit', async (c) => {
  try {
    const body = await c.req.json();
    console.log('Comment trigger fired:', JSON.stringify(body));

    const commentId = body?.comment?.id ?? body?.commentId;
    const subredditName = body?.subreddit?.name ?? body?.subredditName;

    if (!commentId) {
      console.log('No commentId found in body');
      return c.json({ success: false, error: 'No commentId' });
    }

    const fullCommentId = commentId.startsWith('t1_') ? commentId : `t1_${commentId}`;
    const comment = await reddit.getCommentById(fullCommentId as `t1_${string}`);

    if (!comment) return c.json({ success: false, error: 'Comment not found' });

    const text = comment.body ?? '';
    const score = analyzeToxicity(text);

    console.log(`Comment text: "${text}" | Score: ${score}`);

    if (isToxic(text)) {
      await reddit.remove(fullCommentId as `t1_${string}`, false);
      console.log(`Removed toxic comment: ${fullCommentId}`);

      const flagged = {
        id: commentId,
        author: comment.authorName ?? 'unknown',
        body: text,
        score: Math.round(score * 100),
        createdAt: Date.now(),
        permalink: comment.permalink ?? '',
      };

      const key = `flagged:${subredditName}`;
      const existing = await redis.get(key);
      const list = existing ? JSON.parse(existing) : [];
      list.unshift(flagged);
      if (list.length > 50) list.pop();
      await redis.set(key, JSON.stringify(list));

      console.log('Flagged comment stored:', JSON.stringify(flagged));
      return c.json({ success: true, action: 'removed', score, flagged });
    }

    return c.json({ success: true, action: 'allowed', score });
  } catch (err) {
    console.error('Trigger error:', err);
    return c.json({ success: false, error: String(err) });
  }
});