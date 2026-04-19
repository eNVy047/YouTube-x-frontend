"use client";

import React, { useEffect, useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "../../../context/AuthContext";
import SaveToPlaylistModal from "../../../components/SaveToPlaylistModal";
import {
  fetchVideoById,
  fetchRecommendedVideos,
  normalizeVideo,
  type NormalizedVideo,
  toggleVideoLike,
  toggleSubscription,
  fetchComments,
  addComment,
  deleteComment,
  getUrlFromValue
} from "../../../lib/youtube-api";

const WatchPage = () => {
  const { videoId } = useParams() as { videoId: string };
  const { user } = useAuth();
  const router = useRouter();

  const [video, setVideo] = useState<any>(null);
  const [recommendations, setRecommendations] = useState<NormalizedVideo[]>([]);
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingComments, setLoadingComments] = useState(false);
  const [error, setError] = useState("");

  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [subscribersCount, setSubscribersCount] = useState(0);

  const [showSaveModal, setShowSaveModal] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const formatViews = (value: number) =>
    new Intl.NumberFormat("en", {
      notation: value >= 1000 ? "compact" : "standard",
      maximumFractionDigits: 1,
    }).format(value);

  const formatTimeAgo = (dateValue: string) => {
    const timestamp = new Date(dateValue).getTime();
    const delta = Math.max(1, Date.now() - timestamp);
    const hours = Math.floor(delta / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);
    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    return "just now";
  };

  useEffect(() => {
    const loadVideoData = async () => {
      setLoading(true);
      try {
        const videoRes = await fetchVideoById(videoId);
        if (videoRes) {
          setVideo(videoRes);
          setIsLiked(videoRes.isLiked);
          setLikesCount(videoRes.likesCount || 0);
          setIsSubscribed(videoRes.owner?.isSubscribed);
          setSubscribersCount(videoRes.owner?.subscribersCount || 0);

          const recsRes = await fetchRecommendedVideos({ limit: 12, seedVideoId: videoId, category: videoRes.category });
          setRecommendations(recsRes?.docs?.map(normalizeVideo) || []);
          loadComments();
        } else {
          setError("Video not found.");
        }
      } catch (err) {
        setError("Failed to load video.");
      } finally {
        setLoading(false);
      }
    };

    const loadComments = async () => {
      setLoadingComments(true);
      try {
        const commRes = await fetchComments(videoId);
        setComments(commRes?.docs || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingComments(false);
      }
    };

    if (videoId) {
      loadVideoData();
      window.scrollTo(0, 0);
    }
  }, [videoId]);

  const handleLike = async () => {
    if (!user) return router.push("/auth?mode=login");
    setIsLiked(!isLiked);
    setLikesCount(prev => isLiked ? prev - 1 : prev + 1);
    try { await toggleVideoLike(videoId); } catch (err) {}
  };

  const handleSubscribe = async () => {
    if (!user) return router.push("/auth?mode=login");
    setIsSubscribed(!isSubscribed);
    setSubscribersCount(prev => isSubscribed ? prev - 1 : prev + 1);
    try { await toggleSubscription(video.owner._id); } catch (err) {}
  };

  const handleAddComment = async () => {
    if (!user || !newComment.trim()) return;
    const content = newComment.trim();
    setNewComment("");
    try {
      const res = await addComment(videoId, content);
      setComments(prev => [res, ...prev]);
    } catch (err) { alert("Failed to post comment"); }
  };

  if (loading) return <div className="min-h-screen bg-[var(--background)] animate-pulse" />;

  return (
    <div className="min-h-screen bg-[var(--background)] px-6 py-12">
      <div className="mx-auto max-w-[1700px] lg:flex gap-12">

        {/* Main Content */}
        <div className="flex-1 min-w-0">
          <div className="relative aspect-video rounded-[48px] overflow-hidden bg-black shadow-[0_30px_70px_rgba(0,0,0,0.2)] mb-10">
            <video
              ref={videoRef}
              src={getUrlFromValue(video.videoFile) || undefined}
              poster={getUrlFromValue(video.thumbnail) || undefined}
              controls
              autoPlay
              className="w-full h-full object-contain"
              onWaiting={() => setIsBuffering(true)}
              onPlaying={() => setIsBuffering(false)}
            />
            {isBuffering && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-md">
                <div className="size-16 rounded-full border-4 border-white/20 border-t-white animate-spin shadow-2xl"></div>
              </div>
            )}
          </div>

          <div className="px-4">
            <h1 className="text-4xl font-black text-[var(--foreground)] leading-tight tracking-tight mb-8">{video.title}</h1>

            <div className="flex flex-wrap items-center justify-between gap-8 pb-10 border-b border-[var(--border-light)]">
              <div className="flex items-center gap-5">
                <Link href={`/c/${video.owner?.username}`} className="size-14 rounded-2xl overflow-hidden bg-white border border-[var(--border-light)] shadow-sm shrink-0">
                  <img src={getUrlFromValue(video.owner?.avatar) || ""} alt={video.owner?.fullName} className="size-full object-cover" />
                </Link>
                <div>
                  <Link href={`/c/${video.owner?.username}`} className="text-lg font-black text-[var(--foreground)] hover:text-[var(--orange-accent)] transition">{video.owner?.fullName || video.owner?.username}</Link>
                  <p className="text-[13px] font-bold text-[var(--text-secondary)]">{formatViews(subscribersCount)} following</p>
                </div>
                <button
                  onClick={handleSubscribe}
                  className={`ml-6 h-14 px-10 rounded-[20px] font-black text-sm transition-all duration-500 shadow-xl ${isSubscribed ? "bg-white text-[var(--text-secondary)] border border-[var(--border-light)]" : "bg-[var(--foreground)] text-white hover:scale-105 active:scale-95 shadow-black/10"}`}
                >
                  {isSubscribed ? "Following" : "Follow"}
                </button>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex h-14 bg-white border border-[var(--border-light)] rounded-[22px] overflow-hidden shadow-sm">
                  <button onClick={handleLike} className={`flex items-center gap-3 px-8 hover:bg-[var(--background)] transition ${isLiked ? "text-[var(--orange-accent)]" : "text-[var(--foreground)]"}`}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill={isLiked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.5"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" /></svg>
                    <span className="font-black text-sm">{formatViews(likesCount)}</span>
                  </button>
                  <div className="w-px h-6 bg-[var(--border-light)] self-center" />
                  <button className="flex items-center px-8 hover:bg-[var(--background)] transition text-[var(--foreground)]">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3zm7-13h2a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-2" /></svg>
                  </button>
                </div>
                <button onClick={() => navigator.clipboard.writeText(window.location.href)} className="h-14 px-8 bg-white border border-[var(--border-light)] rounded-[22px] font-black text-[var(--foreground)] flex items-center gap-3 hover:bg-[var(--background)] transition shadow-sm">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" /><polyline points="16 6 12 2 8 6" /><line x1="12" y1="2" x2="12" y2="15" /></svg>
                  Share
                </button>
                <button onClick={() => setShowSaveModal(true)} className="h-14 size-14 bg-white border border-[var(--border-light)] rounded-[22px] flex items-center justify-center text-[var(--foreground)] hover:bg-[var(--background)] transition shadow-sm">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /><circle cx="5" cy="12" r="1" /></svg>
                </button>
              </div>
            </div>

            <div className="mt-10 bg-white rounded-[40px] p-10 border border-[var(--border-light)] shadow-sm">
              <div className="flex gap-6 font-black text-[var(--foreground)] text-sm mb-6 uppercase tracking-wider">
                <span>{formatViews(video.views)} views</span>
                <span className="text-[var(--text-secondary)]">{formatTimeAgo(video.createdAt)}</span>
              </div>
              <p className="text-[17px] text-[var(--text-secondary)] font-medium leading-relaxed whitespace-pre-wrap">{video.description}</p>
            </div>

            {/* Comments Section */}
            <section className="mt-16 mb-24">
              <h3 className="text-3xl font-black text-[var(--foreground)] mb-10 tracking-tight">{comments.length} Comments</h3>

              {user && (
                <div className="flex gap-6 items-start mb-16">
                  <div className="size-14 rounded-2xl overflow-hidden shrink-0 bg-white border border-[var(--border-light)] shadow-sm">
                    <img src={user.avatar} className="size-full object-cover" />
                  </div>
                  <div className="flex-1">
                    <input
                      type="text"
                      placeholder="Share your thoughts..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleAddComment()}
                      className="w-full bg-transparent border-b-2 border-[var(--border-light)] focus:border-[var(--orange-accent)] transition-all outline-none py-3 font-bold text-lg text-[var(--foreground)]"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-12">
                {comments.map((comment) => (
                  <div key={comment._id} className="flex gap-6 animate-in fade-in duration-500">
                    <div className="size-14 rounded-2xl overflow-hidden shrink-0 bg-white border border-[var(--border-light)] shadow-sm">
                      <img src={comment.owner?.avatar} className="size-full object-cover" />
                    </div>
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <span className="font-extrabold text-[var(--foreground)] text-[15px]">@{comment.owner?.username}</span>
                        <span className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-widest">{formatTimeAgo(comment.createdAt)}</span>
                      </div>
                      <p className="text-[16px] text-[var(--text-secondary)] font-medium leading-relaxed">{comment.content}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>

        {/* Sidebar / Recommendations */}
        <aside className="lg:w-[440px] shrink-0">
          <h4 className="text-[11px] font-black uppercase tracking-[0.4em] text-[var(--text-secondary)] mb-8 pl-4">Next Experience</h4>
          <div className="space-y-8">
            {recommendations.map((rec) => (
              <Link key={rec.id} href={`/watch/${rec.id}`} className="flex gap-6 group px-4 py-3 rounded-3xl hover:bg-white transition-all duration-300">
                <div className="relative w-48 aspect-video rounded-[24px] overflow-hidden shrink-0 bg-white border border-[var(--border-light)] shadow-sm">
                  <Image src={rec.thumbnailUrl || ""} alt={rec.title} fill className="object-cover transition duration-700 group-hover:scale-110" />
                </div>
                <div className="min-w-0 flex flex-col justify-center">
                  <h5 className="font-black text-[var(--foreground)] text-[15px] leading-snug line-clamp-2 transition group-hover:text-[var(--orange-accent)]">{rec.title}</h5>
                  <p className="mt-2 text-[13px] font-bold text-[var(--text-secondary)]">{rec.channelName}</p>
                  <p className="mt-1 text-[12px] font-semibold text-[var(--text-secondary)]/50 uppercase tracking-tighter">{formatViews(rec.views)} • {formatTimeAgo(rec.createdAt)}</p>
                </div>
              </Link>
            ))}
          </div>
        </aside>

      </div>

      {showSaveModal && (
        <SaveToPlaylistModal
          isOpen={true}
          onClose={() => setShowSaveModal(false)}
          videoId={videoId}
        />
      )}
    </div>
  );
};

export default WatchPage;
