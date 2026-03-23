import React, { useState, useCallback } from 'react';
import { createSession, getTimeline, getAuthorFeed, createPost, createLike, deleteLike, createRepost, listNotifications, updateNotificationSeen } from './api';
import { buildPostRecord, rkeyFromUri } from './utils';
import LoginScreen from './components/LoginScreen';
import Header from './components/Header';
import NavTabs from './components/NavTabs';
import Composer from './components/Composer';
import PostCard from './components/PostCard';
import TipModal from './components/TipModal';
import CartPanel from './components/CartPanel';
import Toast from './components/Toast';

const TICKER_ITEMS = ['$XRD', '$BTC', '$ETH', '$DOGE', '$RLY', '$HNT', '$SOL', '$MATIC'];

function TickerBar() {
  const doubled = [...TICKER_ITEMS, ...TICKER_ITEMS];
  return (
    <div className="ticker-bar">
      <div className="ticker-track">
        {doubled.map((t, i) => (
          <span key={i} className="ticker-item">
            <span className="ticker-symbol">{t}</span>
            <span className="ticker-price">—</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [session, setSession] = useState(null);
  const [tab, setTab] = useState('timeline');
  const [feed, setFeed] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [myFeed, setMyFeed] = useState([]);
  const [myCursor, setMyCursor] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [notifCursor, setNotifCursor] = useState(null);
  const [hasUnread, setHasUnread] = useState(false);
  const [tipQueue, setTipQueue] = useState([]);
  const [tippedUris, setTippedUris] = useState(new Set());
  const [tipTarget, setTipTarget] = useState(null);
  const [showCart, setShowCart] = useState(false);
  const [toast, setToast] = useState('');
  const [loading, setLoading] = useState(false);

  const showToast = useCallback((msg) => setToast(msg), []);

  async function handleLogin(pds, handle, password) {
    const sess = await createSession(pds, handle, password);
    setSession({ ...sess, pds });
    showToast(`Welcome, @${sess.handle}!`);
    loadTimeline({ ...sess, pds });
  }

  async function loadTimeline(sess, append = false) {
    const s = sess || session;
    setLoading(true);
    try {
      const res = await getTimeline(s.accessJwt, append ? cursor : undefined);
      setFeed(append ? (prev) => [...prev, ...res.feed] : res.feed);
      setCursor(res.cursor || null);
    } catch (err) {
      showToast(`Timeline error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  async function loadMyPosts(append = false) {
    setLoading(true);
    try {
      const res = await getAuthorFeed(session.accessJwt, session.did, append ? myCursor : undefined);
      setMyFeed(append ? (prev) => [...prev, ...res.feed] : res.feed);
      setMyCursor(res.cursor || null);
    } catch (err) {
      showToast(`Feed error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  async function loadNotifications(append = false) {
    setLoading(true);
    try {
      const res = await listNotifications(session.accessJwt, append ? notifCursor : undefined);
      setNotifications(append ? (prev) => [...prev, ...res.notifications] : res.notifications);
      setNotifCursor(res.cursor || null);
      setHasUnread(false);
      await updateNotificationSeen(session.pds, session.accessJwt, new Date().toISOString());
    } catch (err) {
      showToast(`Notifications error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  function handleTabChange(newTab) {
    setTab(newTab);
    if (newTab === 'timeline') loadTimeline();
    if (newTab === 'myposts') loadMyPosts();
    if (newTab === 'notifications') loadNotifications();
  }

  async function handlePost(text) {
    try {
      const record = buildPostRecord(text);
      await createPost(session.pds, session.accessJwt, session.did, record);
      showToast('Posted!');
      loadTimeline();
    } catch (err) {
      showToast(`Post failed: ${err.message}`);
    }
  }

  async function handleLike(uri, cid, existingRkey) {
    try {
      if (existingRkey) {
        await deleteLike(session.pds, session.accessJwt, session.did, existingRkey);
      } else {
        await createLike(session.pds, session.accessJwt, session.did, { uri, cid });
      }
      if (tab === 'timeline') loadTimeline();
      else loadMyPosts();
    } catch (err) {
      showToast(`Like failed: ${err.message}`);
    }
  }

  async function handleRepost(uri, cid) {
    try {
      await createRepost(session.pds, session.accessJwt, session.did, { uri, cid });
      showToast('Reposted!');
    } catch (err) {
      showToast(`Repost failed: ${err.message}`);
    }
  }

  function handleTipClick(post) {
    setTipTarget(post);
  }

  function handleTipConfirm(post, amount) {
    setTipQueue((prev) => [...prev, { handle: post.author.handle, did: post.author.did, uri: post.uri, amount }]);
    setTippedUris((prev) => new Set(prev).add(post.uri));
    setTipTarget(null);
    showToast(`⚡ ${amount} XRD tip queued for @${post.author.handle}`);
  }

  function handleRemoveTip(index) {
    setTipQueue((prev) => {
      const next = [...prev];
      const removed = next.splice(index, 1)[0];
      setTippedUris((p) => {
        const s = new Set(p);
        if (!next.some((t) => t.uri === removed.uri)) s.delete(removed.uri);
        return s;
      });
      return next;
    });
  }

  function handleRefresh() {
    if (tab === 'timeline') loadTimeline();
    else if (tab === 'myposts') loadMyPosts();
    else loadNotifications();
  }

  function handleSignOut() {
    setSession(null);
    setFeed([]);
    setMyFeed([]);
    setNotifications([]);
    setTipQueue([]);
    setTippedUris(new Set());
    showToast('Signed out');
  }

  if (!session) {
    return (
      <>
        <TickerBar />
        <LoginScreen onLogin={handleLogin} showToast={showToast} />
        {toast && <Toast message={toast} onClose={() => setToast('')} />}
      </>
    );
  }

  const currentFeed = tab === 'timeline' ? feed : tab === 'myposts' ? myFeed : [];
  const currentCursor = tab === 'timeline' ? cursor : tab === 'myposts' ? myCursor : notifCursor;

  return (
    <>
      <TickerBar />
      <Header
        session={session}
        tipQueue={tipQueue}
        onRefresh={handleRefresh}
        onSignOut={handleSignOut}
        onOpenCart={() => setShowCart(true)}
      />
      <main className="main-content">
        <NavTabs active={tab} onChange={handleTabChange} hasUnread={hasUnread} />

        {tab !== 'notifications' && <Composer onPost={handlePost} />}

        {tab === 'notifications' ? (
          <div className="notifications-list">
            {notifications.map((notif, i) => (
              <div key={i} className="notif-item">
                {notif.author?.avatar ? (
                  <img className="avatar avatar-sm" src={notif.author.avatar} alt="" />
                ) : (
                  <div className="avatar avatar-sm avatar-placeholder" />
                )}
                <div className="notif-body">
                  <strong>{notif.author?.displayName || notif.author?.handle}</strong>{' '}
                  <span className="notif-reason">{notif.reason}</span>
                  <span className="timestamp">{notif.indexedAt ? ` · ${new Date(notif.indexedAt).toLocaleString()}` : ''}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="feed">
            {currentFeed.map((item, i) => (
              <PostCard
                key={`${item.post.uri}-${i}`}
                feedItem={item}
                onLike={handleLike}
                onRepost={handleRepost}
                onTip={handleTipClick}
                isTipped={tippedUris.has(item.post.uri)}
              />
            ))}
          </div>
        )}

        {currentCursor && (
          <button
            className="btn-secondary btn-loadmore"
            onClick={() => {
              if (tab === 'timeline') loadTimeline(null, true);
              else if (tab === 'myposts') loadMyPosts(true);
              else loadNotifications(true);
            }}
            disabled={loading}
          >
            {loading ? 'Loading…' : 'Load more'}
          </button>
        )}
      </main>

      {tipTarget && (
        <TipModal
          post={tipTarget}
          onConfirm={handleTipConfirm}
          onClose={() => setTipTarget(null)}
        />
      )}

      {showCart && (
        <CartPanel
          tipQueue={tipQueue}
          onRemove={handleRemoveTip}
          onClose={() => setShowCart(false)}
        />
      )}

      {toast && <Toast message={toast} onClose={() => setToast('')} />}
    </>
  );
}
