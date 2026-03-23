import React from 'react';
import { timeAgo, parseHandle, getRankStyle, renderRichText, rkeyFromUri } from '../utils';

export default function PostCard({ feedItem, onLike, onRepost, onTip, isTipped }) {
  const reason = feedItem.reason;
  const post = feedItem.post;
  const author = post.author;
  const record = post.record;
  const viewer = post.viewer || {};
  const parsed = parseHandle(author.handle);
  const rankStyle = parsed.isRlydev && parsed.rank ? getRankStyle(parsed.rank) : null;
  const segments = renderRichText(record?.text, record?.facets);

  const images = post.embed?.images || post.embed?.media?.images || [];

  function handleLike() {
    if (viewer.like) {
      onLike(post.uri, post.cid, rkeyFromUri(viewer.like));
    } else {
      onLike(post.uri, post.cid, null);
    }
  }

  return (
    <div className="post-card">
      {reason?.$type === 'app.bsky.feed.defs#reasonRepost' && (
        <div className="repost-indicator">
          🔄 Reposted by {reason.by?.displayName || reason.by?.handle}
        </div>
      )}
      <div className="post-header">
        {author.avatar ? (
          <img className="avatar" src={author.avatar} alt="" />
        ) : (
          <div className="avatar avatar-placeholder" />
        )}
        <div className="post-meta">
          <span className="display-name">{author.displayName || parsed.name}</span>
          {parsed.isRlydev && (
            <span className="badge badge-rlydev">rlyDev</span>
          )}
          {rankStyle && (
            <span
              className="badge badge-rank"
              style={{ backgroundColor: rankStyle.bg, color: rankStyle.color }}
            >
              {parsed.rank}
            </span>
          )}
          <span className="handle">@{author.handle}</span>
          <span className="timestamp">{timeAgo(record?.createdAt)}</span>
        </div>
      </div>

      <div className="post-body">
        {segments.map((seg, i) => {
          if (seg.type === 'link')
            return <a key={i} href={seg.feature.uri} target="_blank" rel="noopener noreferrer">{seg.text}</a>;
          if (seg.type === 'mention')
            return <span key={i} className="mention">{seg.text}</span>;
          if (seg.type === 'tag')
            return <span key={i} className="tag">{seg.text}</span>;
          if (seg.type === 'ticker')
            return <span key={i} className="ticker">{seg.text}</span>;
          return <span key={i}>{seg.text}</span>;
        })}
      </div>

      {images.length > 0 && (
        <div className="post-images">
          {images.map((img, i) => (
            <img key={i} src={img.thumb || img.fullsize} alt={img.alt || ''} className="post-image" />
          ))}
        </div>
      )}

      <div className="post-actions">
        <button
          className={`btn-action btn-like ${viewer.like ? 'liked' : ''}`}
          onClick={handleLike}
        >
          ❤️ {post.likeCount || ''}
        </button>
        <button
          className="btn-action btn-repost"
          onClick={() => onRepost(post.uri, post.cid)}
        >
          🔄 {post.repostCount || ''}
        </button>
        <button
          className={`btn-action btn-tip ${isTipped ? 'tipped' : ''}`}
          onClick={() => onTip(post)}
        >
          {isTipped ? '✓ Queued' : '⚡ Tip'}
        </button>
      </div>
    </div>
  );
}
