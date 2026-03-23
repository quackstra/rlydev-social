import React, { useState } from 'react';

const MAX = 300;

export default function Composer({ onPost }) {
  const [text, setText] = useState('');
  const [posting, setPosting] = useState(false);

  async function handlePost() {
    if (!text.trim() || text.length > MAX) return;
    setPosting(true);
    try {
      await onPost(text);
      setText('');
    } finally {
      setPosting(false);
    }
  }

  return (
    <div className="composer">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="What's happening?"
        maxLength={MAX}
        rows={3}
      />
      <div className="composer-footer">
        <span className={`char-count ${text.length > MAX ? 'over' : ''}`}>
          {text.length}/{MAX}
        </span>
        <button
          className="btn-primary btn-post"
          onClick={handlePost}
          disabled={posting || !text.trim() || text.length > MAX}
        >
          {posting ? 'Posting…' : 'Post'}
        </button>
      </div>
    </div>
  );
}
