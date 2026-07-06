import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../App';
import { useTranslation } from 'react-i18next';
import { MessageCircle, Send, ShieldCheck, ShieldAlert, Shield, Users, User, ArrowDown } from 'lucide-react';

export default function Community() {
  const { token, user } = useContext(AuthContext);
  const { t, i18n } = useTranslation();

  // Data States
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  // New Post State
  const [newPostBody, setNewPostBody] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submittingPost, setSubmittingPost] = useState(false);

  // Inline Reply Composer States (mapped by postId)
  const [replyInput, setReplyInput] = useState({});
  const [expandedThreads, setExpandedThreads] = useState({});

  const fetchPosts = async () => {
    try {
      const locale = i18n.language || 'en';
      const res = await fetch(`http://localhost:5000/api/community/posts?locale=${locale}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setPosts(data);
    } catch (err) {
      console.error('Failed to load community forum posts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [token, i18n.language]);

  // Submit Post
  const handlePostSubmit = async (e) => {
    e.preventDefault();
    if (!newPostBody.trim() || submittingPost) return;

    setSubmittingPost(true);
    try {
      const locale = i18n.language || 'en';
      const res = await fetch('http://localhost:5000/api/community/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          body: newPostBody.trim(),
          locale,
          anonymous: isAnonymous
        })
      });

      if (res.ok) {
        setNewPostBody('');
        setIsAnonymous(false);
        // Re-fetch posts. Note that the Content Moderation Agent runs asynchronously,
        // so the post status will immediately show 'pending' and then update on refresh!
        fetchPosts();
      } else {
        const errData = await res.json();
        alert(`Error: ${errData.error || 'Failed to submit post.'}`);
      }
    } catch (err) {
      console.error('Failed to submit post:', err);
    } finally {
      setSubmittingPost(false);
    }
  };

  // Submit Reply
  const handleReplySubmit = async (e, postId) => {
    e.preventDefault();
    const text = replyInput[postId];
    if (!text || !text.trim()) return;

    try {
      const res = await fetch(`http://localhost:5000/api/community/posts/${postId}/replies`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ body: text.trim() })
      });

      if (res.ok) {
        setReplyInput(prev => ({ ...prev, [postId]: '' }));
        fetchPosts(); // Refresh list to show replies
      }
    } catch (err) {
      console.error('Failed to send reply:', err);
    }
  };

  const handleReplyTextChange = (postId, val) => {
    setReplyInput(prev => ({ ...prev, [postId]: val }));
  };

  const toggleThread = (postId) => {
    setExpandedThreads(prev => ({ ...prev, [postId]: !prev[postId] }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bloom-bg flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-bloom-tan"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 space-y-8 animate-fade-in">
      
      {/* Title */}
      <div className="text-center max-w-xl mx-auto space-y-2">
        <span className="text-4xl">🌸</span>
        <h1 className="text-3xl font-extrabold tracking-tight">{t('community_title')}</h1>
        <p className="text-sm text-bloom-charcoal/70">
          A supportive, safe space for menstrual health, cycle tracking tips, and advice. Checked by our automated Moderation Agent.
        </p>
      </div>

      {/* New Post Composer Card */}
      <div className="bloom-card bg-white border border-bloom-tan/40">
        <form onSubmit={handlePostSubmit} className="space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-bloom-pink p-2 rounded-full text-bloom-charcoal">
              <Users className="h-5 w-5" />
            </div>
            <span className="font-bold text-sm">Post to the Bloom Feed</span>
          </div>

          <textarea
            value={newPostBody}
            onChange={(e) => setNewPostBody(e.target.value)}
            placeholder="Share symptoms tips, recipe recommendations, or support requests..."
            required
            rows="3"
            className="w-full bg-bloom-bg/40 border border-bloom-tan/30 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-bloom-tan"
          ></textarea>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            {/* Anonymous Toggle */}
            <label className="flex items-center gap-2 cursor-pointer text-xs font-bold uppercase tracking-wider text-bloom-charcoal/70 select-none">
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="rounded border-bloom-tan text-bloom-tan focus:ring-bloom-pink/30 h-4.5 w-4.5"
              />
              <span>{t('community_anonymous')}</span>
            </label>

            <button
              type="submit"
              disabled={!newPostBody.trim() || submittingPost}
              className="bloom-btn-primary py-2 px-6 text-sm flex items-center gap-2 shadow-sm disabled:opacity-50"
            >
              <Send className="h-4 w-4" /> Share Post
            </button>
          </div>
        </form>
      </div>

      {/* Post Feeds List */}
      <div className="space-y-6">
        {posts.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-3xl border border-bloom-tan/20 text-bloom-charcoal/60">
            <span className="text-3xl block mb-2 select-none">🌸</span>
            <p className="text-sm">The feed is empty. Be the first to share something with the community!</p>
          </div>
        ) : (
          posts.map((post) => {
            const isFlagged = post.moderation_status === 'flagged';
            const isPending = post.moderation_status === 'pending';
            const repliesCount = post.replies ? post.replies.length : 0;
            const expanded = !!expandedThreads[post.id];

            return (
              <div 
                key={post.id}
                className={`bg-white border rounded-3xl p-6 shadow-xs flex flex-col gap-4 transition-all duration-300 ${
                  isFlagged 
                    ? 'border-red-200 bg-red-50/20' 
                    : 'border-bloom-tan/30 hover:border-bloom-tan/50'
                }`}
              >
                {/* Post Header */}
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <div className="bg-bloom-peach p-1.5 rounded-full text-bloom-charcoal">
                      <User className="h-4 w-4" />
                    </div>
                    <span className="text-xs font-bold text-bloom-charcoal/80">
                      {post.user_email ? post.user_email.split('@')[0] : 'Anonymous Bloom Member'}
                    </span>
                  </div>
                  
                  {/* Moderation Status Badges */}
                  {isFlagged ? (
                    <span className="flex items-center gap-1 bg-red-100 text-red-700 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-red-200 uppercase tracking-wider">
                      <ShieldAlert className="h-3.5 w-3.5" /> Flagged
                    </span>
                  ) : isPending ? (
                    <span className="flex items-center gap-1 bg-amber-50 text-amber-700 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-amber-200 uppercase tracking-wider animate-pulse">
                      <Shield className="h-3.5 w-3.5 animate-spin" /> Screening...
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 bg-green-50 text-green-700 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-green-200 uppercase tracking-wider">
                      <ShieldCheck className="h-3.5 w-3.5" /> Verified Safe
                    </span>
                  )}
                </div>

                {/* Post Body (Shielded if flagged) */}
                <div className="text-sm leading-relaxed text-bloom-charcoal/90">
                  {isFlagged ? (
                    <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-xs font-semibold text-red-800 flex items-start gap-2.5">
                      <ShieldAlert className="h-4.5 w-4.5 shrink-0 text-red-700" />
                      <p>
                        This post has been flagged by Bloom's automated Content Moderation Agent for containing medical misinformation, self-harm signals, or harassment, and is hidden.
                      </p>
                    </div>
                  ) : (
                    <p className="whitespace-pre-line">{post.body}</p>
                  )}
                </div>

                {/* Post Actions Line */}
                <div className="flex items-center gap-4 pt-2 border-t border-bloom-tan/10 text-xs">
                  <button 
                    onClick={() => toggleThread(post.id)}
                    className="flex items-center gap-1.5 text-bloom-charcoal/80 hover:text-bloom-charcoal font-semibold bg-bloom-bg/30 px-3 py-1.5 rounded-full hover:bg-bloom-pink/30 transition-all focus:outline-none"
                  >
                    <MessageSquare className="h-4 w-4" />
                    <span>{repliesCount} {repliesCount === 1 ? 'Reply' : 'Replies'}</span>
                  </button>
                  <span className="text-bloom-charcoal/50">
                    {new Date(post.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                {/* Expanded Replies Thread */}
                {expanded && (
                  <div className="space-y-4 pt-4 border-t border-bloom-tan/20 bg-bloom-bg/10 rounded-2xl p-4 animate-fade-in">
                    
                    {/* Replies Stream */}
                    {repliesCount > 0 && (
                      <div className="space-y-3 max-h-48 overflow-y-auto pr-2">
                        {post.replies.map(reply => (
                          <div key={reply.id} className="bg-white p-3 rounded-xl border border-bloom-tan/10 shadow-xs text-xs space-y-1">
                            <div className="flex justify-between items-center text-[10px] text-bloom-charcoal/60 font-semibold">
                              <span>{reply.user_email ? reply.user_email.split('@')[0] : 'Bloom Member'}</span>
                              <span>{new Date(reply.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                            <p className="leading-relaxed text-bloom-charcoal">{reply.body}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Inline Reply Composer Form */}
                    <form onSubmit={(e) => handleReplySubmit(e, post.id)} className="flex gap-2">
                      <input
                        type="text"
                        value={replyInput[post.id] || ''}
                        onChange={(e) => handleReplyTextChange(post.id, e.target.value)}
                        placeholder="Write a supportive reply..."
                        required
                        className="flex-grow bg-white border border-bloom-tan/30 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-bloom-tan"
                      />
                      <button 
                        type="submit"
                        className="bg-bloom-tan hover:bg-bloom-pink border border-bloom-tan p-2 rounded-xl text-bloom-charcoal font-bold flex items-center justify-center transition-all active:scale-95 disabled:opacity-50"
                        disabled={!(replyInput[post.id] || '').trim()}
                        aria-label="Send Reply"
                      >
                        <Send className="h-3.5 w-3.5" />
                      </button>
                    </form>

                  </div>
                )}

              </div>
            );
          })
        )}
      </div>

    </div>
  );
}
