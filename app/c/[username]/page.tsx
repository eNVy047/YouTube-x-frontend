"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { fetchChannelProfile, toggleSubscription, fetchUserTweets, createTweet, updateTweet, deleteTweet, fetchChannelSubscribers, fetchVideoFeed } from "../../../lib/youtube-api";
import Link from "next/link";
import { useAuth } from "../../../context/AuthContext";

const ChannelPage = () => {
  const { username } = useParams<{ username: string }>();
  const { user: currentUser } = useAuth();
  const router = useRouter();

  const [channel, setChannel] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [activeTab, setActiveTab] = useState<"home" | "videos" | "community">("home");
  const [tweets, setTweets] = useState<any[]>([]);
  const [loadingTweets, setLoadingTweets] = useState(false);
  const [newTweet, setNewTweet] = useState("");
  const [isPosting, setIsPosting] = useState(false);

  const [showSubscribers, setShowSubscribers] = useState(false);
  const [subscribers, setSubscribers] = useState<any[]>([]);
  const [loadingSubs, setLoadingSubs] = useState(false);
  
  const [videos, setVideos] = useState<any[]>([]);
  const [loadingVideos, setLoadingVideos] = useState(false);

  useEffect(() => {
    const loadChannel = async () => {
      try {
        setLoading(true);
        const data = await fetchChannelProfile(username);
        setChannel(data);
      } catch (err: any) {
        setError(err.message || "Failed to load channel");
      } finally {
        setLoading(false);
      }
    };

    if (username) {
      loadChannel();
    }
  }, [username]);

  const handleFetchSubscribers = async () => {
     if (!channel?._id || loadingSubs) return;
     setShowSubscribers(true);
     setLoadingSubs(true);
     try {
        const res = await fetchChannelSubscribers(channel._id);
        setSubscribers(res.data || []);
     } catch (err) {
        console.error("Failed to fetch community");
     } finally {
        setLoadingSubs(false);
     }
  };

  useEffect(() => {
     if (activeTab === "community" && channel?._id) {
        const loadTweets = async () => {
           setLoadingTweets(true);
           try {
              const res = await fetchUserTweets(channel._id);
              setTweets(res.data || []);
           } catch (err) {
              console.error("Failed to load community feed", err);
           } finally {
              setLoadingTweets(false);
           }
        };
        loadTweets();
     }
  }, [activeTab, channel?._id]);
  
  useEffect(() => {
     if (activeTab === "videos" && channel?._id) {
        const loadVideos = async () => {
           setLoadingVideos(true);
           try {
              const res = await fetchVideoFeed({ userId: channel._id, limit: 12 });
              setVideos(res.docs || []);
           } catch (err) {
              console.error("Failed to load channel videos", err);
           } finally {
              setLoadingVideos(false);
           }
        };
        loadVideos();
     }
  }, [activeTab, channel?._id]);

  const handleToggleSubscribe = async () => {
    if (!currentUser) {
      router.push("/auth?mode=login");
      return;
    }

    if (!channel || isSubmitting) return;

    try {
      setIsSubmitting(true);
      setChannel((prev: any) => ({
        ...prev,
        isSubscribed: !prev.isSubscribed,
        subscribersCount: prev.isSubscribed ? prev.subscribersCount - 1 : prev.subscribersCount + 1,
      }));

      await toggleSubscription(channel._id);
    } catch (err) {
      const profile = await fetchChannelProfile(username);
      setChannel(profile);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePostTweet = async () => {
     if (!newTweet.trim() || isPosting) return;
     try {
        setIsPosting(true);
        await createTweet(newTweet);
        setNewTweet("");
        
        // Final Sync: Force a fresh fetch to get the aggregated tweet with ownerDetails
        if (channel?._id) {
           const res = await fetchUserTweets(channel._id);
           setTweets(res.data || []);
        }
     } catch (err) {
        alert("Failed to share update");
     } finally {
        setIsPosting(false);
     }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[var(--background)]">
        <div className="animate-pulse text-[var(--text-secondary)] font-bold text-lg">Synchronizing discovery...</div>
      </div>
    );
  }

  if (error || !channel) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen px-6 text-center bg-[var(--background)]">
        <h2 className="text-4xl font-black text-[var(--foreground)] mb-4">Channel not found.</h2>
        <p className="text-lg text-[var(--text-secondary)] font-medium max-w-sm mb-12">The experience you're looking for doesn't exist or has been archived.</p>
        <button onClick={() => router.push("/")} className="px-10 py-4 bg-[var(--foreground)] text-white rounded-full font-black shadow-xl">Back to Home</button>
      </div>
    );
  }

  const isOwner = currentUser?._id === channel._id;

  return (
    <div className="min-h-screen bg-[var(--background)]">
      {/* Hero / Cover */}
      <div className="relative h-[280px] w-full overflow-hidden bg-white border-b border-[var(--border-light)]">
        {channel.coverImage ? (
          <img src={channel.coverImage} alt="Cover" className="size-full object-cover" />
        ) : (
          <div className="size-full bg-gradient-to-br from-white to-[var(--background)]" />
        )}
      </div>

      {/* Profile Header */}
      <div className="bg-white/80 backdrop-blur-xl border-b border-[var(--border-light)] sticky top-[var(--header-height)] z-30 transition-all">
        <div className="max-w-[1400px] mx-auto px-6 py-10 flex flex-col md:flex-row items-center md:items-end gap-8">
          <div className="relative -mt-24 md:-mt-32">
            <div className="size-40 md:size-48 rounded-[48px] overflow-hidden bg-white border-[6px] border-white shadow-2xl">
              {channel.avatar ? (
                <img src={channel.avatar} alt={channel.fullName} className="size-full object-cover" />
              ) : (
                <div className="size-full bg-[var(--foreground)] flex items-center justify-center text-white text-5xl font-black">
                  {channel.username?.[0].toUpperCase()}
                </div>
              )}
            </div>
          </div>

          <div className="flex-1 flex flex-col md:flex-row md:items-center justify-between gap-6 pb-2 text-center md:text-left">
            <div>
              <h1 className="text-4xl font-black tracking-tight text-[var(--foreground)] mb-2">{channel.fullName}</h1>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 text-[15px] font-bold text-[var(--text-secondary)]">
                 <span className="text-[var(--orange-accent)]">@{channel.username}</span>
                 <span className="opacity-30">•</span>
                 <button 
                    onClick={handleFetchSubscribers}
                    className="hover:text-[var(--foreground)] transition decoration-[var(--border-light)] hover:decoration-[var(--orange-accent)] underline underline-offset-4"
                 >
                    {channel.subscribersCount} followers
                 </button>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {isOwner ? (
                  <button onClick={() => router.push("/settings/channel")} className="px-10 py-4 bg-white border border-[var(--border-light)] text-[var(--foreground)] rounded-full font-black shadow-sm hover:bg-[var(--background)] transition-all">Edit Profile</button>
              ) : (
                  <button 
                    onClick={handleToggleSubscribe} 
                    disabled={isSubmitting} 
                    className={`px-12 py-4 rounded-full font-black transition-all shadow-xl active:scale-95 ${channel.isSubscribed ? 'bg-white border border-[var(--border-light)] text-[var(--text-secondary)]' : 'bg-[var(--foreground)] text-white shadow-black/10'}`}
                  >
                    {channel.isSubscribed ? 'Following' : 'Follow'}
                  </button>
              )}
            </div>
          </div>
        </div>

        {/* Tabs Nav */}
        <nav className="max-w-[1400px] mx-auto px-6 h-16 flex items-center gap-10">
          {[
            { id: "home", label: "Home" },
            { id: "videos", label: "Experiences" },
            { id: "community", label: "Community" }
          ].map(tab => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)} 
              className={`relative h-full text-sm font-black transition-all uppercase tracking-widest ${activeTab === tab.id ? "text-[var(--orange-accent)]" : "text-[var(--text-secondary)] hover:text-[var(--foreground)]"}`}
            >
              {tab.label}
              {activeTab === tab.id && <div className="absolute bottom-0 left-0 right-0 h-1 bg-[var(--orange-accent)] rounded-full" />}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="max-w-[1400px] mx-auto px-6 py-12">
         {activeTab === "community" ? (
            <div className="max-w-3xl mx-auto space-y-12">
               {isOwner && (
                  <div className="bg-white border border-[var(--border-light)] rounded-[40px] p-8 shadow-sm group">
                     <h3 className="text-xl font-black text-[var(--foreground)] mb-6">Share an update</h3>
                     <textarea
                        placeholder="What's on your mind?"
                        className="w-full h-32 p-6 rounded-3xl bg-[var(--background)] border-transparent outline-none focus:bg-white focus:border-[var(--orange-accent)] transition-all resize-none text-lg font-semibold"
                        value={newTweet}
                        onChange={(e) => setNewTweet(e.target.value)}
                     />
                     <div className="mt-6 flex justify-end">
                        <button 
                          onClick={handlePostTweet}
                          disabled={!newTweet.trim() || isPosting}
                          className="px-10 py-3 bg-[var(--foreground)] text-white rounded-full font-black shadow-xl hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
                        >
                           {isPosting ? "Sharing..." : "Post Discovery"}
                        </button>
                     </div>
                  </div>
               )}

               {loadingTweets ? (
                  <div className="space-y-8 animate-pulse">
                     {[1,2,3].map(i => <div key={i} className="h-48 bg-[var(--border-light)]/40 rounded-[40px]" />)}
                  </div>
               ) : (tweets?.length || 0) === 0 ? (
                  <div className="py-24 text-center rounded-[40px] border border-dashed border-[var(--border-light)]">
                     <h3 className="text-2xl font-black text-[var(--foreground)]">Nothing shared yet.</h3>
                     <p className="text-[var(--text-secondary)] font-medium mt-2">Updates and stories will appear here.</p>
                  </div>
               ) : (
                  <div className="space-y-8">
                     {tweets.map(tweet => (
                        <div key={tweet._id} className="bg-white border border-[var(--border-light)] rounded-[40px] p-10 shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-500">
                           <div className="flex justify-between items-start mb-8">
                              <div className="flex items-center gap-5">
                                 <div className="size-12 rounded-2xl bg-white border border-[var(--border-light)] overflow-hidden shadow-sm">
                                    <img src={channel.avatar} className="size-full object-cover" />
                                 </div>
                                 <div>
                                    <h4 className="text-lg font-black text-[var(--foreground)] leading-tight">{channel.fullName}</h4>
                                    <p className="text-[13px] font-bold text-[var(--orange-accent)] opacity-60 uppercase tracking-widest mt-0.5">Community Update</p>
                                 </div>
                              </div>
                           </div>
                           <p className="text-[18px] text-[var(--foreground)] font-semibold leading-relaxed whitespace-pre-wrap">{tweet.content}</p>
                        </div>
                     ))}
                  </div>
               )}
            </div>
         ) : activeTab === "videos" ? (
           <div className="space-y-12">
              {loadingVideos ? (
                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                    {[1,2,3,4].map(i => <div key={i} className="aspect-video bg-[var(--border-light)]/40 rounded-[32px] animate-pulse" />)}
                 </div>
              ) : (videos?.length || 0) === 0 ? (
                 <div className="py-32 text-center rounded-[40px] border border-dashed border-[var(--border-light)]">
                    <h3 className="text-3xl font-black text-[var(--foreground)]">No experiences yet.</h3>
                    <p className="text-lg text-[var(--text-secondary)] font-medium mt-2">Check back soon for curated content.</p>
                 </div>
              ) : (
                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-16">
                    {videos.map(video => (
                       <Link key={video._id} href={`/watch/${video._id}`} className="group space-y-5">
                          <div className="relative aspect-video rounded-[32px] overflow-hidden bg-white border border-[var(--border-light)] shadow-sm group-hover:shadow-2xl group-hover:scale-[1.02] transition-all duration-700">
                             {video.thumbnail && (
                                <img src={video.thumbnail.url || video.thumbnail} className="size-full object-cover" alt={video.title} />
                             )}
                             <div className="absolute bottom-4 right-4 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-xl text-[11px] font-bold text-white shadow-xl">
                                {Math.floor((video.duration || 0) / 60)}:{(video.duration % 60 || 0).toString().padStart(2, '0')}
                             </div>
                          </div>
                          <div className="px-2">
                             <h4 className="text-[17px] font-black text-[var(--foreground)] leading-tight group-hover:text-[var(--orange-accent)] transition-colors line-clamp-2">{video.title}</h4>
                             <p className="text-[13px] font-bold text-[var(--text-secondary)] opacity-40 uppercase tracking-tighter mt-2">{video.views || 0} views • {new Date(video.createdAt).toLocaleDateString()}</p>
                          </div>
                       </Link>
                    ))}
                 </div>
              )}
           </div>
         ) : (
            <div className="py-40 text-center rounded-[40px] border border-dashed border-[var(--border-light)] bg-white/50">
               <h3 className="text-3xl font-black text-[var(--foreground)] opacity-20">Curating feed...</h3>
            </div>
         )}
      </div>

      {/* Community Modal (Subscribers) */}
      {showSubscribers && (
         <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/10 backdrop-blur-2xl animate-in fade-in duration-500">
            <div className="bg-white rounded-[40px] w-full max-w-xl overflow-hidden shadow-[0_50px_100px_rgba(0,0,0,0.3)] border border-[var(--border-light)]">
               <div className="p-10 border-b border-[var(--border-light)] flex items-center justify-between">
                  <div>
                    <h3 className="text-3xl font-black text-[var(--foreground)]">The Community</h3>
                    <p className="text-[13px] font-bold text-[var(--orange-accent)] uppercase tracking-[3px] mt-1">{channel.fullName}'s Followers</p>
                  </div>
                  <button 
                    onClick={() => setShowSubscribers(false)}
                    className="size-12 rounded-2xl bg-[var(--background)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--foreground)] transition-all"
                  >
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M18 6 6 18M6 6l12 12"/></svg>
                  </button>
               </div>

               <div className="max-h-[50vh] overflow-y-auto p-6 space-y-4">
                  {loadingSubs ? (
                     <div className="py-24 text-center text-[var(--text-secondary)] animate-pulse font-black">Connecting...</div>
                  ) : (subscribers?.length || 0) === 0 ? (
                     <div className="py-24 text-center text-[var(--text-secondary)] font-medium italic">No public followers visible.</div>
                  ) : (
                     <div className="grid gap-4">
                        {subscribers.map((item: any) => {
                           const sub = item.subscriber;
                           return (
                              <div key={sub._id} className="flex items-center justify-between p-6 rounded-[32px] hover:bg-[var(--background)] transition-all border border-transparent hover:border-[var(--border-light)] group">
                                 <div className="flex items-center gap-6">
                                    <div className="size-14 rounded-2xl bg-white border border-[var(--border-light)] overflow-hidden shadow-sm group-hover:scale-105 transition-all">
                                       {sub.avatar?.url ? (
                                          <img src={sub.avatar.url} className="size-full object-cover" />
                                       ) : (
                                          <div className="size-full flex items-center justify-center text-[var(--text-secondary)] font-black text-xl">
                                             {sub.username?.[0].toUpperCase()}
                                          </div>
                                       )}
                                    </div>
                                    <div>
                                       <h4 className="text-lg font-black text-[var(--foreground)] leading-tight">{sub.fullName}</h4>
                                       <p className="text-[13px] font-bold text-[var(--orange-accent)]">@{sub.username}</p>
                                    </div>
                                 </div>
                              </div>
                           );
                        })}
                     </div>
                  )}
               </div>
            </div>
         </div>
      )}
    </div>
  );
};

export default ChannelPage;
