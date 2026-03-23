const BSKY_PUBLIC = 'https://api.bsky.app';

async function xrpc(pds, method, params, { token, body } = {}) {
  const url = new URL(`/xrpc/${method}`, pds);
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined) url.searchParams.set(k, v);
    }
  }
  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const opts = { headers };
  if (body) {
    opts.method = 'POST';
    headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(body);
  }
  const res = await fetch(url.toString(), opts);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `XRPC ${method} failed: ${res.status}`);
  }
  return res.json();
}

export async function createSession(pds, identifier, password) {
  return xrpc(pds, 'com.atproto.server.createSession', null, {
    body: { identifier, password },
  });
}

export async function getTimeline(token, cursor) {
  return xrpc(BSKY_PUBLIC, 'app.bsky.feed.getTimeline', { limit: 30, cursor }, { token });
}

export async function getAuthorFeed(token, actor, cursor) {
  return xrpc(BSKY_PUBLIC, 'app.bsky.feed.getAuthorFeed', { actor, limit: 30, cursor }, { token });
}

export async function createPost(pds, token, repo, record) {
  return xrpc(pds, 'com.atproto.repo.createRecord', null, {
    token,
    body: {
      repo,
      collection: 'app.bsky.feed.post',
      record,
    },
  });
}

export async function createLike(pds, token, repo, subject) {
  return xrpc(pds, 'com.atproto.repo.createRecord', null, {
    token,
    body: {
      repo,
      collection: 'app.bsky.feed.like',
      record: {
        subject,
        createdAt: new Date().toISOString(),
        $type: 'app.bsky.feed.like',
      },
    },
  });
}

export async function deleteLike(pds, token, repo, rkey) {
  return xrpc(pds, 'com.atproto.repo.deleteRecord', null, {
    token,
    body: {
      repo,
      collection: 'app.bsky.feed.like',
      rkey,
    },
  });
}

export async function createRepost(pds, token, repo, subject) {
  return xrpc(pds, 'com.atproto.repo.createRecord', null, {
    token,
    body: {
      repo,
      collection: 'app.bsky.feed.repost',
      record: {
        subject,
        createdAt: new Date().toISOString(),
        $type: 'app.bsky.feed.repost',
      },
    },
  });
}

export async function listNotifications(token, cursor) {
  return xrpc(BSKY_PUBLIC, 'app.bsky.notification.listNotifications', { limit: 30, cursor }, { token });
}

export async function updateNotificationSeen(pds, token, seenAt) {
  return xrpc(pds, 'app.bsky.notification.updateSeen', null, {
    token,
    body: { seenAt },
  });
}
