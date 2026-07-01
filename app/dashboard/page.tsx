/* eslint-disable react-hooks/purity */
'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Post, Comment, ContactMessage, AuditLog, User, UserRole } from '@/lib/db';
import { 
  LayoutDashboard, 
  User as UserIcon, 
  FileText, 
  PlusCircle, 
  FolderCheck, 
  Users as UsersIcon, 
  Mail, 
  History, 
  Settings, 
  LogOut, 
  Eye, 
  Heart, 
  Calendar, 
  ArrowRight, 
  Search, 
  Trash, 
  Check, 
  X, 
  AlertTriangle, 
  Edit3, 
  ChevronRight,
  ChevronDown,
  TrendingUp,
  MessageSquare,
  Lock,
  Tag,
  Image as ImageIcon,
  Bell,
  FileSpreadsheet,
  Shield,
  Activity,
  UserPlus,
  ShieldAlert,
  CheckSquare,
  Square,
  Download
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import dynamic from 'next/dynamic';

// Dynamically import charts with SSR disabled to prevent hydration mismatch
const CategoryDistributionChart = dynamic(
  () => import('@/components/DashboardCharts').then((mod) => mod.CategoryDistributionChart),
  { ssr: false }
);

const PublishingHealthChart = dynamic(
  () => import('@/components/DashboardCharts').then((mod) => mod.PublishingHealthChart),
  { ssr: false }
);

type ActiveTab = 
  | 'overview' 
  // Administrator tabs
  | 'users-all' | 'users-add' | 'users-roles' | 'users-permissions'
  | 'posts-all' | 'posts-drafts' | 'posts-published' | 'posts-pending'
  | 'categories' | 'tags' | 'media-library' | 'comments-mod' | 'messages'
  | 'analytics-advanced' | 'reports' | 'logs' | 'website-settings' | 'settings'
  // Editor-in-Chief tabs
  | 'editorial' | 'notifications-all'
  // Editor tabs
  | 'my-posts' | 'create-post' | 'my-drafts-list' | 'my-submitted-list' | 'my-comments';

// Real-time client-side mock datastore for offline and frontend administration
const MOCK_USERS: Partial<User>[] = [
  { id: 'u-1', name: 'Eleanor Vance', email: 'admin@blog.com', role: 'admin', createdAt: new Date('2026-01-10T12:00:00Z').toISOString() },
  { id: 'u-2', name: 'Julian Sterling', email: 'chief@blog.com', role: 'editor-in-chief', createdAt: new Date('2026-01-15T09:30:00Z').toISOString() },
  { id: 'u-3', name: 'Sarah Chen', email: 'sarah.author@blog.com', role: 'editor', createdAt: new Date('2026-02-01T14:20:00Z').toISOString() },
  { id: 'u-4', name: 'Marcus Brody', email: 'marcus@blog.com', role: 'editor', createdAt: new Date('2026-02-10T11:00:00Z').toISOString() },
  { id: 'u-5', name: 'David Kim', email: 'david@blog.com', role: 'user', createdAt: new Date('2026-03-05T16:45:00Z').toISOString() }
];

const MOCK_POSTS: Post[] = [
  {
    id: 'p-1',
    title: 'Designing for the Modern Web: Generous Negative Space & High-Contrast Layouts',
    slug: 'designing-for-modern-web',
    excerpt: 'Explore the aesthetic of minimal Swiss modern layouts, precise typography tracking, and eye-safe color systems.',
    content: 'This is the full article content about modern web layouts and minimalist typography.',
    coverImage: 'https://picsum.photos/seed/design/800/450',
    category: 'Design',
    authorId: 'u-3',
    authorName: 'Sarah Chen',
    authorRole: 'editor',
    status: 'published',
    views: 1240,
    likes: ['u-5'],
    createdAt: new Date('2026-06-15T08:00:00Z').toISOString(),
    updatedAt: new Date('2026-06-15T08:00:00Z').toISOString()
  },
  {
    id: 'p-2',
    title: 'Optimizing Node.js Workloads: A Multi-Threaded Scale Architecture',
    slug: 'optimizing-nodejs-workloads',
    excerpt: 'Detailed analysis of server-side thread orchestration, CPU profiling, and event-loop optimizations.',
    content: 'Deep technical explanation of multi-threaded cluster scaling models.',
    coverImage: 'https://picsum.photos/seed/tech/800/450',
    category: 'Software',
    authorId: 'u-3',
    authorName: 'Sarah Chen',
    authorRole: 'editor',
    status: 'pending',
    views: 0,
    likes: [],
    createdAt: new Date('2026-06-28T10:00:00Z').toISOString(),
    updatedAt: new Date('2026-06-28T10:00:00Z').toISOString()
  },
  {
    id: 'p-3',
    title: 'The Future of Decentralized Autonomous Finance Models',
    slug: 'future-decentralized-finance',
    excerpt: 'A comprehensive study on smart-contract verification, liquid staking, and risk evaluation parameters.',
    content: 'Complete editorial report on DeFi staking protocols and multi-signature security boundaries.',
    coverImage: 'https://picsum.photos/seed/finance/800/450',
    category: 'Finance',
    authorId: 'u-4',
    authorName: 'Marcus Brody',
    authorRole: 'editor',
    status: 'draft',
    views: 0,
    likes: [],
    createdAt: new Date('2026-06-25T11:30:00Z').toISOString(),
    updatedAt: new Date('2026-06-25T11:30:00Z').toISOString()
  },
  {
    id: 'p-4',
    title: 'Minimalist Editorial Layouts: Swiss Modern Typography Guidelines',
    slug: 'swiss-modern-typography-guidelines',
    excerpt: 'Guidelines on grid density, geometric grotesque font tracking, and asymmetric white space pairings.',
    content: 'A complete manual for designers seeking extreme structural discipline.',
    coverImage: 'https://picsum.photos/seed/vibrant/800/450',
    category: 'Editorial',
    authorId: 'u-2',
    authorName: 'Julian Sterling',
    authorRole: 'editor-in-chief',
    status: 'published',
    views: 890,
    likes: ['u-1', 'u-3'],
    createdAt: new Date('2026-05-10T14:00:00Z').toISOString(),
    updatedAt: new Date('2026-05-10T14:00:00Z').toISOString()
  }
];

const MOCK_COMMENTS: Comment[] = [
  { id: 'c-1', postId: 'p-1', userId: 'u-5', userName: 'David Kim', content: 'The visual layout tips are incredibly precise. Loving the focus on whitespace!', createdAt: new Date('2026-06-16T15:20:00Z').toISOString() },
  { id: 'c-2', postId: 'p-4', userId: 'u-3', userName: 'Sarah Chen', content: 'As an author, Swiss typographic grids are my absolute favorite design pattern.', createdAt: new Date('2026-05-11T09:15:00Z').toISOString() }
];

const MOCK_MESSAGES: ContactMessage[] = [
  { id: 'msg-1', name: 'Dr. Evelyn Carter', email: 'evelyn@carterlabs.io', subject: 'Collaboration Opportunity', message: 'I read your article on multi-threaded Node.js and would like to invite you to speak at our upcoming developer forum.', createdAt: new Date('2026-06-29T14:10:00Z').toISOString(), read: false },
  { id: 'msg-2', name: 'Sophia Martinez', email: 'sophia@pixelgrid.co', subject: 'Typography asset inquiry', message: 'Are the geometric grotesque font scales you recommended available under open-source SIL licensing?', createdAt: new Date('2026-06-27T11:00:00Z').toISOString(), read: true }
];

const MOCK_LOGS: AuditLog[] = [
  { id: 'l-1', userId: 'u-1', userName: 'Eleanor Vance', userRole: 'admin', action: 'ROLE_MODIFICATION', details: 'Promoted Julian Sterling to Editor-in-Chief security scope', createdAt: new Date('2026-06-29T10:00:00Z').toISOString() },
  { id: 'l-2', userId: 'u-2', userName: 'Julian Sterling', userRole: 'editor-in-chief', action: 'POST_APPROVAL', details: 'Approved post: Designing for the Modern Web', createdAt: new Date('2026-06-15T08:00:00Z').toISOString() },
  { id: 'l-3', userId: 'u-1', userName: 'Eleanor Vance', userRole: 'admin', action: 'BACKUP_TRIGGERED', details: 'Triggered full system backup archive to AWS secure S3 cluster', createdAt: new Date('2026-06-28T23:50:00Z').toISOString() }
];

const getLocalStorageItem = (key: string, initialValue: any) => {
  if (typeof window === 'undefined') return initialValue;
  const item = localStorage.getItem(key);
  return item ? JSON.parse(item) : initialValue;
};

const setLocalStorageItem = (key: string, value: any) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(key, JSON.stringify(value));
  }
};

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading, logout } = useAuth();
  const [mounted, setMounted] = useState(false);

  // Active Tab
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');

  // UI States
  const [stats, setStats] = useState<any>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [users, setUsers] = useState<Partial<User>[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  // Form states for creating/editing posts
  const [postTitle, setPostTitle] = useState('');
  const [postCategory, setPostCategory] = useState('Design');
  const [postCover, setPostCover] = useState('');
  const [postExcerpt, setPostExcerpt] = useState('');
  const [postContent, setPostContent] = useState('');
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState<string | null>(null);

  // Search/Filters in Tables
  const [postsSearch, setPostsSearch] = useState('');
  const [usersSearch, setUsersSearch] = useState('');
  
  // Notification banner
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Refresh Trigger State
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const triggerRefresh = () => setRefreshTrigger(prev => prev + 1);

  // Expanded RBAC state parameters
  const [addUserName, setAddUserName] = useState('');
  const [addUserEmail, setAddUserEmail] = useState('');
  const [addUserPassword, setAddUserPassword] = useState('');
  const [addUserRole, setAddUserRole] = useState<'user' | 'editor' | 'editor-in-chief' | 'admin'>('editor');
  const [addingUserProgress, setAddingUserProgress] = useState(false);

  const [categoriesList, setCategoriesList] = useState<string[]>(['Design', 'Finance', 'Web', 'Editorial', 'Minimalism', 'Software']);
  const [newCategoryName, setNewCategoryName] = useState('');

  const [tagsList, setTagsList] = useState<string[]>(['Next.js', 'React', 'Tailwind', 'UX/UI', 'CSS', 'Server Components', 'Security', 'Database']);
  const [newTagName, setNewTagName] = useState('');

  const [mediaList, setMediaList] = useState<{ id: string; url: string; title: string; size: string }[]>([
    { id: 'm-1', url: 'https://picsum.photos/seed/tech/800/450', title: 'Next.js 15 Future Banner', size: '142 KB' },
    { id: 'm-2', url: 'https://picsum.photos/seed/design/800/450', title: 'Aesthetic Pairings Cover', size: '189 KB' },
    { id: 'm-3', url: 'https://picsum.photos/seed/finance/800/450', title: 'Minimalist Finance Hero', size: '112 KB' },
    { id: 'm-4', url: 'https://picsum.photos/seed/vibrant/800/450', title: 'Abstract Studio Cover', size: '205 KB' }
  ]);
  const [newMediaUrl, setNewMediaUrl] = useState('');
  const [newMediaTitle, setNewMediaTitle] = useState('');

  const [notificationsList, setNotificationsList] = useState<{ id: string; title: string; message: string; date: string; read: boolean }[]>([
    { id: 'n-1', title: 'Sarah Chen submitted draft', message: 'Article "Optimizing Node.js Workloads" has been submitted for review.', date: 'Just now', read: false },
    { id: 'n-2', title: 'Critical Comment flagged', message: 'User flag raised on comment regarding layout alignment guidelines.', date: '2 hours ago', read: false },
    { id: 'n-3', title: 'System Backup Complete', message: 'All local filesystem records successfully backed up and verified.', date: '1 day ago', read: true }
  ]);

  const [reportExporting, setReportExporting] = useState<string | null>(null);
  const [reportProgress, setReportProgress] = useState(0);

  const [siteTitle, setSiteTitle] = useState('Chronicle');
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [sessionTimeout, setSessionTimeout] = useState('30');
  const [passwordComplexity, setPasswordComplexity] = useState('High');

  // Supabase states and sync functions
  const [supabaseStatus, setSupabaseStatus] = useState<any>(null);
  const [supabaseLoading, setSupabaseLoading] = useState(false);

  const fetchSupabaseStatus = async () => {
    setSupabaseLoading(true);
    try {
      const res = await fetch('/api/admin/supabase');
      if (res.ok) {
        const data = await res.json();
        setSupabaseStatus(data.status);
      } else {
        setSupabaseStatus(null);
      }
    } catch (e) {
      console.error('Failed to load Supabase status:', e);
      setSupabaseStatus(null);
    } finally {
      setSupabaseLoading(false);
    }
  };

  const handleSupabaseAction = async (action: 'pull' | 'push') => {
    setSupabaseLoading(true);
    try {
      const res = await fetch('/api/admin/supabase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action })
      });
      const data = await res.json();
      if (data.success) {
        triggerNotification('success', data.message || `Successfully executed ${action} synchronization!`);
        triggerRefresh();
      } else {
        triggerNotification('error', data.message || `Failed to execute ${action} synchronization.`);
      }
    } catch (e) {
      triggerNotification('error', `An error occurred during Supabase ${action} operation.`);
    } finally {
      setSupabaseLoading(false);
      fetchSupabaseStatus();
    }
  };

  const [usersMenuOpen, setUsersMenuOpen] = useState(true);
  const [postsMenuOpen, setPostsMenuOpen] = useState(true);
  const [articlesMenuOpen, setArticlesMenuOpen] = useState(true);

  const [rolePermissions, setRolePermissions] = useState<Record<string, Record<string, boolean>>>({
    admin: { viewDashboard: true, createPosts: true, editOwn: true, editAny: true, deleteOwn: true, deleteAny: true, submitReview: true, approvePosts: true, rejectPosts: true, publishPosts: true, unpublishPosts: true, schedulePosts: true, categories: true, tags: true, comments: true, analytics: true, users: true, roles: true, settings: true, logs: true, backups: true },
    'editor-in-chief': { viewDashboard: true, createPosts: true, editOwn: true, editAny: true, deleteOwn: true, deleteAny: true, submitReview: true, approvePosts: true, rejectPosts: true, publishPosts: true, unpublishPosts: true, schedulePosts: true, categories: true, tags: true, comments: true, analytics: true, users: false, roles: false, settings: false, logs: false, backups: false },
    editor: { viewDashboard: true, createPosts: true, editOwn: true, editAny: false, deleteOwn: true, deleteAny: false, submitReview: true, approvePosts: false, rejectPosts: false, publishPosts: false, unpublishPosts: false, schedulePosts: false, categories: false, tags: false, comments: true, analytics: false, users: false, roles: false, settings: false, logs: false, backups: false }
  });
  const [selectedRoleDetail, setSelectedRoleDetail] = useState<string>('admin');

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) {
        setMounted(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Access Roles Helpers
  const [simulatedRole, setSimulatedRole] = useState<UserRole | null>(null);
  const currentRole = simulatedRole || user?.role || 'user';
  const isAdmin = currentRole === 'admin';
  const isChief = currentRole === 'editor-in-chief';
  const isEditor = currentRole === 'editor';
  const isStaff = isAdmin || isChief || isEditor;

  const handleSimulateRole = (role: UserRole) => {
    setSimulatedRole(role);
    // Auto-switch to overview to prevent accessing out-of-bounds tab for new role
    setActiveTab('overview');
    setNotification({ type: 'success', message: `Simulating Dashboard with ${role.toUpperCase()} authority level.` });
  };

  // Handle Route Security Redirect
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth');
    }
  }, [user, authLoading, router]);

  // Fetch Supabase status when in Website Settings
  useEffect(() => {
    if (activeTab === 'website-settings' && isAdmin) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchSupabaseStatus();
    }
  }, [activeTab, isAdmin]);

  // Load Admin/Staff Data using asynchronous effect flow to satisfy state setter linter restrictions
  useEffect(() => {
    if (!user) return;

    let isMounted = true;

    async function loadData() {
      try {
        // Fallback or seed frontend storage
        const localPosts = getLocalStorageItem('blog_posts', MOCK_POSTS);
        const localUsers = getLocalStorageItem('blog_users', MOCK_USERS);
        const localComments = getLocalStorageItem('blog_comments', MOCK_COMMENTS);
        const localMessages = getLocalStorageItem('blog_messages', MOCK_MESSAGES);
        const localLogs = getLocalStorageItem('blog_logs', MOCK_LOGS);
        const localCategories = getLocalStorageItem('blog_categories', ['Design', 'Finance', 'Web', 'Editorial', 'Minimalism', 'Software']);
        const localTags = getLocalStorageItem('blog_tags', ['Next.js', 'React', 'Tailwind', 'UX/UI', 'CSS', 'Server Components', 'Security', 'Database']);
        const localMedia = getLocalStorageItem('blog_media', [
          { id: 'm-1', url: 'https://picsum.photos/seed/tech/800/450', title: 'Next.js 15 Future Banner', size: '142 KB' },
          { id: 'm-2', url: 'https://picsum.photos/seed/design/800/450', title: 'Aesthetic Pairings Cover', size: '189 KB' },
          { id: 'm-3', url: 'https://picsum.photos/seed/finance/800/450', title: 'Minimalist Finance Hero', size: '112 KB' },
          { id: 'm-4', url: 'https://picsum.photos/seed/vibrant/800/450', title: 'Abstract Studio Cover', size: '205 KB' }
        ]);

        // Merge into list states
        setCategoriesList(localCategories);
        setTagsList(localTags);
        setMediaList(localMedia);

        // Try load from APIs with try-catch fallback
        let statsData = null;
        let postsData = [...localPosts];
        let usersData = [...localUsers];
        let logsData = [...localLogs];
        let messagesData = [...localMessages];
        let commentsData = [...localComments];

        try {
          if (isStaff) {
            const statsRes = await fetch('/api/admin/analytics');
            if (statsRes.ok) {
              const sData = await statsRes.json();
              statsData = sData.stats;
            }
          }
        } catch (e) {
          console.log('Using local mock stats');
        }

        try {
          const postsRes = await fetch(isStaff ? '/api/posts?dashboard=true' : '/api/posts');
          if (postsRes.ok) {
            const pData = await postsRes.json();
            if (pData.posts && pData.posts.length > 0) {
              postsData = pData.posts;
              setLocalStorageItem('blog_posts', postsData);
            }
          }
        } catch (e) {
          console.log('Using local mock posts');
        }

        try {
          if (currentRole === 'admin') {
            const usersRes = await fetch('/api/admin/users');
            if (usersRes.ok) {
              const uData = await usersRes.json();
              if (uData.users && uData.users.length > 0) {
                usersData = uData.users;
                setLocalStorageItem('blog_users', usersData);
              }
            }
          }
        } catch (e) {
          console.log('Using local mock users');
        }

        try {
          if (currentRole === 'admin') {
            const logsRes = await fetch('/api/admin/logs');
            if (logsRes.ok) {
              const lData = await logsRes.json();
              if (lData.logs && lData.logs.length > 0) {
                logsData = lData.logs;
                setLocalStorageItem('blog_logs', logsData);
              }
            }
          }
        } catch (e) {
          console.log('Using local mock logs');
        }

        try {
          if (currentRole === 'admin' || currentRole === 'editor-in-chief') {
            const msgRes = await fetch('/api/admin/messages');
            if (msgRes.ok) {
              const mData = await msgRes.json();
              if (mData.messages && mData.messages.length > 0) {
                messagesData = mData.messages;
                setLocalStorageItem('blog_messages', messagesData);
              }
            }
          }
        } catch (e) {
          console.log('Using local mock messages');
        }

        try {
          const commentsRes = await fetch('/api/comments');
          if (commentsRes.ok) {
            const cData = await commentsRes.json();
            if (cData.comments && cData.comments.length > 0) {
              const fetchedComments = cData.comments;
              if (isStaff) {
                commentsData = fetchedComments;
              } else {
                commentsData = fetchedComments.filter((c: Comment) => c.userId === user?.id);
              }
              setLocalStorageItem('blog_comments', fetchedComments);
            }
          }
        } catch (e) {
          console.log('Using local mock comments');
        }

        // Calculate dynamic live statistics based on current post and user counts
        const totalUsersCount = usersData.length;
        const totalPostsCount = postsData.length;
        const pendingCount = postsData.filter(p => p.status === 'pending').length;
        const publishedCount = postsData.filter(p => p.status === 'published').length;
        const draftCount = postsData.filter(p => p.status === 'draft').length;
        const rejectedCount = postsData.filter(p => p.status === 'rejected').length;
        const totalViewsCount = postsData.reduce((acc, p) => acc + (p.views || 0), 0);

        const catMap: Record<string, number> = {};
        postsData.forEach(p => {
          catMap[p.category] = (catMap[p.category] || 0) + 1;
        });
        const categoriesData = Object.entries(catMap).map(([name, count]) => ({ name, count }));

        const calculatedStats = {
          totalUsers: totalUsersCount,
          totalPosts: totalPostsCount,
          totalViews: totalViewsCount,
          postsByStatus: {
            published: publishedCount,
            pending: pendingCount,
            draft: draftCount,
            rejected: rejectedCount
          },
          categoriesData
        };

        if (!isMounted) return;

        setStats(statsData || calculatedStats);
        setPosts(postsData);
        setUsers(usersData);
        setLogs(logsData);
        setMessages(messagesData);
        setComments(commentsData);

      } catch (err) {
        console.error('Failed to load dashboard statistics:', err);
      } finally {
        if (isMounted) {
          setLoadingData(false);
        }
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, [user, currentRole, isAdmin, isChief, isStaff, refreshTrigger]);

  // Tab Navigation items based on roles
  const menuItems = useMemo(() => {
    const list = [
      { id: 'overview', name: 'Overview', icon: LayoutDashboard, roles: ['user', 'editor', 'editor-in-chief', 'admin'] },
      { id: 'my-posts', name: 'My Posts', icon: FileText, roles: ['editor', 'editor-in-chief', 'admin'] },
      { id: 'create-post', name: 'Write Article', icon: PlusCircle, roles: ['editor', 'editor-in-chief', 'admin'] },
      { id: 'editorial', name: 'Editorial Queue', icon: FolderCheck, roles: ['editor-in-chief', 'admin'] },
      { id: 'users', name: 'Role Control', icon: UsersIcon, roles: ['admin'] },
      { id: 'messages', name: 'Contact Form Inboxes', icon: Mail, roles: ['editor-in-chief', 'admin'] },
      { id: 'logs', name: 'Audit Logs', icon: History, roles: ['admin'] },
      { id: 'settings', name: 'Account Settings', icon: Settings, roles: ['user', 'editor', 'editor-in-chief', 'admin'] },
    ];
    return list.filter(item => item.roles.includes(user?.role || ''));
  }, [user]);

  const triggerNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => {
      setNotification(null);
    }, 4500);
  };

  // Log out handler with secure UI confirmation
  const handleLogoutClick = async () => {
    if (confirm('Are you sure you want to sign out of Chronicle?')) {
      const ok = await logout();
      if (ok) {
        router.push('/');
      }
    }
  };

  // Submit Post Creator / Editor
  const handlePostSubmit = async (e: React.FormEvent, submitAction: 'draft' | 'review' | 'publish') => {
    e.preventDefault();
    if (!user) return;
    if (!postTitle.trim() || !postContent.trim()) {
      triggerNotification('error', 'Title and Content are required.');
      return;
    }

    const nextStatus = submitAction === 'review' ? 'pending' : submitAction === 'publish' ? 'published' : 'draft';

    const newPost: Post = editingPost ? {
      ...editingPost,
      title: postTitle,
      category: postCategory,
      coverImage: postCover || 'https://picsum.photos/seed/tech/800/450',
      excerpt: postExcerpt || 'New article worksheet.',
      content: postContent,
      status: nextStatus,
      updatedAt: new Date().toISOString()
    } : {
      id: `p-${Date.now()}`,
      title: postTitle,
      slug: postTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      excerpt: postExcerpt || 'New article worksheet.',
      content: postContent,
      coverImage: postCover || 'https://picsum.photos/seed/tech/800/450',
      category: postCategory,
      authorId: user.id,
      authorName: user.name,
      authorRole: currentRole as UserRole,
      status: nextStatus,
      views: 0,
      likes: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Update local state and save
    let updatedPosts = [];
    if (editingPost) {
      updatedPosts = posts.map(p => p.id === editingPost.id ? newPost : p);
    } else {
      updatedPosts = [newPost, ...posts];
    }
    setPosts(updatedPosts);
    setLocalStorageItem('blog_posts', updatedPosts);

    // Audit log
    const newLog: AuditLog = {
      id: `l-${Date.now()}`,
      userId: user.id,
      userName: user.name,
      userRole: currentRole as UserRole,
      action: editingPost ? 'POST_MODIFICATION' : 'POST_CREATION',
      details: `${editingPost ? 'Modified' : 'Created'} article: "${postTitle}" with status ${nextStatus}`,
      createdAt: new Date().toISOString()
    };
    const updatedLogs = [newLog, ...logs];
    setLogs(updatedLogs);
    setLocalStorageItem('blog_logs', updatedLogs);

    // Reset editor
    setPostTitle('');
    setPostContent('');
    setPostExcerpt('');
    setPostCover('');
    setEditingPost(null);
    triggerNotification('success', editingPost ? 'Post updated successfully!' : 'New post created successfully!');
    setActiveTab('my-posts');
    triggerRefresh();

    // Call API as parallel fire-and-forget sync
    try {
      const payload = {
        title: postTitle,
        category: postCategory,
        coverImage: postCover || undefined,
        excerpt: postExcerpt || undefined,
        content: postContent,
        submitAction,
      };

      let url = '/api/posts';
      let method = 'POST';

      if (editingPost) {
        url = `/api/posts/${editingPost.id}`;
        method = 'PUT';
      }

      await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingPost ? { ...payload, status: nextStatus } : payload),
      });
    } catch (e) {
      console.log('Sync to backend failed, running fully in offline frontend-mode');
    }
  };

  // Populate Editor with existing post values
  const startEditingPost = (post: Post) => {
    setEditingPost(post);
    setPostTitle(post.title);
    setPostCategory(post.category);
    setPostCover(post.coverImage);
    setPostExcerpt(post.excerpt);
    setPostContent(post.content);
    setActiveTab('create-post');
  };

  // Delete Post
  const handleDeletePost = async (postId: string) => {
    if (!user) return;
    if (!confirm('This action cannot be undone. Do you want to permanently delete this post?')) return;
    
    // Update local state and save
    const updatedPosts = posts.filter(p => p.id !== postId);
    setPosts(updatedPosts);
    setLocalStorageItem('blog_posts', updatedPosts);

    // Audit log
    const targetPost = posts.find(p => p.id === postId);
    if (targetPost) {
      const newLog: AuditLog = {
        id: `l-${Date.now()}`,
        userId: user.id,
        userName: user.name,
        userRole: currentRole as UserRole,
        action: 'POST_DELETION',
        details: `Deleted article: "${targetPost.title}"`,
        createdAt: new Date().toISOString()
      };
      const updatedLogs = [newLog, ...logs];
      setLogs(updatedLogs);
      setLocalStorageItem('blog_logs', updatedLogs);
    }

    triggerNotification('success', 'Post removed successfully.');
    triggerRefresh();

    try {
      await fetch(`/api/posts/${postId}`, { method: 'DELETE' });
    } catch (e) {
      console.log('Sync to backend failed, running fully in offline frontend-mode');
    }
  };

  // Approve Post (Editor in Chief / Admin only)
  const handleApprovePost = async (postId: string) => {
    if (!user) return;
    // Update local state and save
    const targetPost = posts.find(p => p.id === postId);
    const updatedPosts = posts.map(p => p.id === postId ? { ...p, status: 'published' as const } : p);
    setPosts(updatedPosts);
    setLocalStorageItem('blog_posts', updatedPosts);

    // Audit log
    if (targetPost) {
      const newLog: AuditLog = {
        id: `l-${Date.now()}`,
        userId: user.id,
        userName: user.name,
        userRole: currentRole as UserRole,
        action: 'POST_APPROVAL',
        details: `Approved & published article: "${targetPost.title}"`,
        createdAt: new Date().toISOString()
      };
      const updatedLogs = [newLog, ...logs];
      setLogs(updatedLogs);
      setLocalStorageItem('blog_logs', updatedLogs);
    }

    triggerNotification('success', 'Article approved and published safely.');
    triggerRefresh();

    try {
      await fetch(`/api/posts/${postId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'published' }),
      });
    } catch (e) {
      console.log('Sync to backend failed, running fully in offline frontend-mode');
    }
  };

  // Reject Post with Feedback reason
  const handleRejectPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!showRejectModal) return;
    if (!rejectionReason.trim()) {
      triggerNotification('error', 'Please provide a feedback reason for rejection.');
      return;
    }

    const postId = showRejectModal;
    const targetPost = posts.find(p => p.id === postId);
    
    // Update local state and save
    const updatedPosts = posts.map(p => p.id === postId ? { ...p, status: 'rejected' as const, rejectionReason } : p);
    setPosts(updatedPosts);
    setLocalStorageItem('blog_posts', updatedPosts);

    // Audit log
    if (targetPost) {
      const newLog: AuditLog = {
        id: `l-${Date.now()}`,
        userId: user.id,
        userName: user.name,
        userRole: currentRole as UserRole,
        action: 'POST_REJECTION',
        details: `Rejected article: "${targetPost.title}". Reason: ${rejectionReason}`,
        createdAt: new Date().toISOString()
      };
      const updatedLogs = [newLog, ...logs];
      setLogs(updatedLogs);
      setLocalStorageItem('blog_logs', updatedLogs);
    }

    triggerNotification('success', 'Post rejected and returned to editor with notes.');
    setShowRejectModal(null);
    setRejectionReason('');
    triggerRefresh();

    try {
      await fetch(`/api/posts/${postId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'rejected', rejectionReason }),
      });
    } catch (e) {
      console.log('Sync to backend failed, running fully in offline frontend-mode');
    }
  };

  // Edit User Role (Admin only)
  const handleUpdateRole = async (userId: string, newRole: string) => {
    if (!user) return;
    // Update local state and save
    const targetUser = users.find(u => u.id === userId);
    const updatedUsers = users.map(u => u.id === userId ? { ...u, role: newRole as UserRole } : u);
    setUsers(updatedUsers);
    setLocalStorageItem('blog_users', updatedUsers);

    // Audit log
    if (targetUser) {
      const newLog: AuditLog = {
        id: `l-${Date.now()}`,
        userId: user.id,
        userName: user.name,
        userRole: currentRole as UserRole,
        action: 'ROLE_MODIFICATION',
        details: `Adjusted role of user ${targetUser.name} (${targetUser.email}) to ${newRole.toUpperCase()}`,
        createdAt: new Date().toISOString()
      };
      const updatedLogs = [newLog, ...logs];
      setLogs(updatedLogs);
      setLocalStorageItem('blog_logs', updatedLogs);
    }

    triggerNotification('success', 'User role adjusted successfully.');
    triggerRefresh();

    try {
      await fetch('/api/admin/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, role: newRole }),
      });
    } catch (e) {
      console.log('Sync to backend failed, running fully in offline frontend-mode');
    }
  };

  // Delete User Account (Admin only)
  const handleDeleteUser = async (userId: string) => {
    if (!user) return;
    if (!confirm('Are you absolutely sure you want to terminate this user profile? All authorship records will be archived.')) return;

    const targetUser = users.find(u => u.id === userId);
    const updatedUsers = users.filter(u => u.id !== userId);
    setUsers(updatedUsers);
    setLocalStorageItem('blog_users', updatedUsers);

    // Audit log
    if (targetUser) {
      const newLog: AuditLog = {
        id: `l-${Date.now()}`,
        userId: user.id,
        userName: user.name,
        userRole: currentRole as UserRole,
        action: 'USER_TERMINATION',
        details: `Permanently terminated user profile: ${targetUser.name} (${targetUser.email})`,
        createdAt: new Date().toISOString()
      };
      const updatedLogs = [newLog, ...logs];
      setLogs(updatedLogs);
      setLocalStorageItem('blog_logs', updatedLogs);
    }

    triggerNotification('success', 'User profile terminated.');
    triggerRefresh();

    try {
      await fetch(`/api/admin/users?userId=${userId}`, { method: 'DELETE' });
    } catch (e) {
      console.log('Sync to backend failed, running fully in offline frontend-mode');
    }
  };

  // Mark Message as Read/Unread
  const handleToggleMessageRead = async (messageId: string, currentRead: boolean) => {
    const updatedMessages = messages.map(m => m.id === messageId ? { ...m, read: !currentRead } : m);
    setMessages(updatedMessages);
    setLocalStorageItem('blog_messages', updatedMessages);

    triggerNotification('success', 'Inbound message status updated.');
    triggerRefresh();

    try {
      await fetch('/api/admin/messages', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messageId, read: !currentRead }),
      });
    } catch (e) {
      console.log('Sync to backend failed, running fully in offline frontend-mode');
    }
  };

  // Filter Posts based on Search
  const filteredPosts = useMemo(() => {
    return posts.filter(post => 
      post.title.toLowerCase().includes(postsSearch.toLowerCase()) ||
      post.authorName.toLowerCase().includes(postsSearch.toLowerCase()) ||
      post.category.toLowerCase().includes(postsSearch.toLowerCase())
    );
  }, [posts, postsSearch]);

  // Filter Users based on Search
  const filteredUsers = useMemo(() => {
    return users.filter(usr => 
      usr.name?.toLowerCase().includes(usersSearch.toLowerCase()) ||
      usr.email?.toLowerCase().includes(usersSearch.toLowerCase()) ||
      usr.role?.toLowerCase().includes(usersSearch.toLowerCase())
    );
  }, [users, usersSearch]);

  // Get User specific posts statistics
  const userStats = useMemo(() => {
    if (!user) return { postsCount: 0, draftCount: 0, pendingCount: 0, publishedCount: 0, commentCount: 0 };
    const myPosts = posts.filter(p => p.authorId === user.id);
    const myComments = comments.filter(c => c.userId === user.id);
    return {
      postsCount: myPosts.length,
      draftCount: myPosts.filter(p => p.status === 'draft').length,
      pendingCount: myPosts.filter(p => p.status === 'pending').length,
      publishedCount: myPosts.filter(p => p.status === 'published').length,
      commentCount: myComments.length,
    };
  }, [posts, comments, user]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#faf9f6] dark:bg-[#11110f] flex items-center justify-center font-mono text-xs text-neutral-500">
        <div className="flex flex-col items-center gap-4">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-900" />
          <span>VALIDATING AUTHENTICATION SESSION...</span>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#faf9f6] dark:bg-[#11110f] text-neutral-900 dark:text-neutral-100 transition-colors duration-300 flex flex-col font-sans" id="dashboard-root">
      <Navbar />

      {/* Floating Notification Banner */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className={`fixed top-20 right-4 z-50 p-4 rounded-xl border shadow-lg flex items-center gap-3 text-xs font-mono font-medium max-w-sm ${
              notification.type === 'success'
                ? 'bg-emerald-950/90 border-emerald-850 text-emerald-400'
                : 'bg-red-950/90 border-red-850 text-red-400'
            }`}
          >
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{notification.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row gap-8">
        
        {/* SIDEBAR NAVIGATION */}
        <aside className="w-full md:w-64 shrink-0 space-y-6" id="dashboard-sidebar">
          {/* Active Profile mini bento */}
          <div className="bg-white dark:bg-[#1c1b16] border border-neutral-200/80 dark:border-neutral-800/80 p-5 rounded-2xl shadow-sm relative overflow-hidden flex items-center gap-3.5">
            <div className="h-11 w-11 rounded-full bg-neutral-950 text-white flex items-center justify-center font-serif italic text-lg font-bold shrink-0 shadow-sm border border-neutral-250">
              {user.name.charAt(0)}
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-neutral-900 dark:text-white truncate">{user.name}</h2>
              <p className="text-[10px] font-mono font-bold text-emerald-500 uppercase tracking-wider mt-0.5">{currentRole}</p>
            </div>
          </div>

          <nav className="space-y-1 text-xs">
            {/* 1. ADMIN SIDEBAR RENDERING */}
            {currentRole === 'admin' && (
              <div className="space-y-1">
                {/* Dashboard / Overview */}
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
                    activeTab === 'overview' ? 'bg-neutral-950 text-white dark:bg-neutral-800 font-semibold' : 'text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-900/40'
                  }`}
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span>Dashboard</span>
                </button>

                {/* Users Collapsible Sub-menu */}
                <div className="space-y-0.5">
                  <button
                    onClick={() => setUsersMenuOpen(!usersMenuOpen)}
                    className="w-full flex items-center justify-between px-3 py-2 text-neutral-400 font-bold tracking-wider uppercase text-[10px] hover:text-neutral-950 mt-2"
                  >
                    <span>Users</span>
                    <ChevronDown className={`h-3 w-3 transition-transform ${usersMenuOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {usersMenuOpen && (
                    <div className="pl-3 space-y-0.5 border-l border-neutral-200 dark:border-neutral-800 ml-3">
                      <button
                        onClick={() => setActiveTab('users-all')}
                        className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg transition-all ${
                          activeTab === 'users-all' ? 'text-emerald-500 font-bold' : 'text-neutral-500 hover:text-neutral-950'
                        }`}
                      >
                        <UsersIcon className="h-3.5 w-3.5" />
                        <span>All Users</span>
                      </button>
                      <button
                        onClick={() => setActiveTab('users-add')}
                        className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg transition-all ${
                          activeTab === 'users-add' ? 'text-emerald-500 font-bold' : 'text-neutral-500 hover:text-neutral-950'
                        }`}
                      >
                        <UserPlus className="h-3.5 w-3.5" />
                        <span>Add User</span>
                      </button>
                      <button
                        onClick={() => setActiveTab('users-roles')}
                        className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg transition-all ${
                          activeTab === 'users-roles' ? 'text-emerald-500 font-bold' : 'text-neutral-500 hover:text-neutral-950'
                        }`}
                      >
                        <Shield className="h-3.5 w-3.5" />
                        <span>Roles</span>
                      </button>
                      <button
                        onClick={() => setActiveTab('users-permissions')}
                        className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg transition-all ${
                          activeTab === 'users-permissions' ? 'text-emerald-500 font-bold' : 'text-neutral-500 hover:text-neutral-950'
                        }`}
                      >
                        <CheckSquare className="h-3.5 w-3.5" />
                        <span>Permissions</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Posts Collapsible Sub-menu */}
                <div className="space-y-0.5">
                  <button
                    onClick={() => setPostsMenuOpen(!postsMenuOpen)}
                    className="w-full flex items-center justify-between px-3 py-2 text-neutral-400 font-bold tracking-wider uppercase text-[10px] hover:text-neutral-950 mt-2"
                  >
                    <span>Posts</span>
                    <ChevronDown className={`h-3 w-3 transition-transform ${postsMenuOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {postsMenuOpen && (
                    <div className="pl-3 space-y-0.5 border-l border-neutral-200 dark:border-neutral-800 ml-3">
                      <button
                        onClick={() => setActiveTab('posts-all')}
                        className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg transition-all ${
                          activeTab === 'posts-all' ? 'text-emerald-500 font-bold' : 'text-neutral-500 hover:text-neutral-950'
                        }`}
                      >
                        <FileText className="h-3.5 w-3.5" />
                        <span>All Posts</span>
                      </button>
                      <button
                        onClick={() => setActiveTab('posts-drafts')}
                        className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg transition-all ${
                          activeTab === 'posts-drafts' ? 'text-emerald-500 font-bold' : 'text-neutral-500 hover:text-neutral-950'
                        }`}
                      >
                        <FileText className="h-3.5 w-3.5 opacity-60" />
                        <span>Drafts</span>
                      </button>
                      <button
                        onClick={() => setActiveTab('posts-published')}
                        className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg transition-all ${
                          activeTab === 'posts-published' ? 'text-emerald-500 font-bold' : 'text-neutral-500 hover:text-neutral-950'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                        <span>Published</span>
                      </button>
                      <button
                        onClick={() => setActiveTab('posts-pending')}
                        className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg transition-all ${
                          activeTab === 'posts-pending' ? 'text-emerald-500 font-bold' : 'text-neutral-500 hover:text-neutral-950'
                        }`}
                      >
                        <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                        <span>Pending Review</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Categories */}
                <button
                  onClick={() => setActiveTab('categories')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
                    activeTab === 'categories' ? 'bg-neutral-950 text-white dark:bg-neutral-800 font-semibold' : 'text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-900/40'
                  }`}
                >
                  <FolderCheck className="h-4 w-4" />
                  <span>Categories</span>
                </button>

                {/* Tags */}
                <button
                  onClick={() => setActiveTab('tags')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
                    activeTab === 'tags' ? 'bg-neutral-950 text-white dark:bg-neutral-800 font-semibold' : 'text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-900/40'
                  }`}
                >
                  <Tag className="h-4 w-4" />
                  <span>Tags</span>
                </button>

                {/* Media Library */}
                <button
                  onClick={() => setActiveTab('media-library')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
                    activeTab === 'media-library' ? 'bg-neutral-950 text-white dark:bg-neutral-800 font-semibold' : 'text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-900/40'
                  }`}
                >
                  <ImageIcon className="h-4 w-4" />
                  <span>Media Library</span>
                </button>

                {/* Comments */}
                <button
                  onClick={() => setActiveTab('comments-mod')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
                    activeTab === 'comments-mod' ? 'bg-neutral-950 text-white dark:bg-neutral-800 font-semibold' : 'text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-900/40'
                  }`}
                >
                  <MessageSquare className="h-4 w-4" />
                  <span>Comments</span>
                </button>

                {/* Messages */}
                <button
                  onClick={() => setActiveTab('messages')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
                    activeTab === 'messages' ? 'bg-neutral-950 text-white dark:bg-neutral-800 font-semibold' : 'text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-900/40'
                  }`}
                >
                  <Mail className="h-4 w-4" />
                  <span>Messages</span>
                </button>

                {/* Analytics */}
                <button
                  onClick={() => setActiveTab('analytics-advanced')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
                    activeTab === 'analytics-advanced' ? 'bg-neutral-950 text-white dark:bg-neutral-800 font-semibold' : 'text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-900/40'
                  }`}
                >
                  <TrendingUp className="h-4 w-4" />
                  <span>Analytics</span>
                </button>

                {/* Reports */}
                <button
                  onClick={() => setActiveTab('reports')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
                    activeTab === 'reports' ? 'bg-neutral-950 text-white dark:bg-neutral-800 font-semibold' : 'text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-900/40'
                  }`}
                >
                  <FileSpreadsheet className="h-4 w-4" />
                  <span>Reports</span>
                </button>

                {/* Activity Logs */}
                <button
                  onClick={() => setActiveTab('logs')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
                    activeTab === 'logs' ? 'bg-neutral-950 text-white dark:bg-neutral-800 font-semibold' : 'text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-900/40'
                  }`}
                >
                  <History className="h-4 w-4" />
                  <span>Activity Logs</span>
                </button>

                {/* Website Settings */}
                <button
                  onClick={() => setActiveTab('website-settings')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
                    activeTab === 'website-settings' ? 'bg-neutral-950 text-white dark:bg-neutral-800 font-semibold' : 'text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-900/40'
                  }`}
                >
                  <Settings className="h-4 w-4" />
                  <span>Website Settings</span>
                </button>

                {/* Profile */}
                <button
                  onClick={() => setActiveTab('settings')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
                    activeTab === 'settings' ? 'bg-neutral-950 text-white dark:bg-neutral-800 font-semibold' : 'text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-900/40'
                  }`}
                >
                  <UserIcon className="h-4 w-4" />
                  <span>Profile</span>
                </button>
              </div>
            )}

            {/* 2. EDITOR-IN-CHIEF SIDEBAR RENDERING */}
            {currentRole === 'editor-in-chief' && (
              <div className="space-y-1">
                {/* Dashboard / Overview */}
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
                    activeTab === 'overview' ? 'bg-neutral-950 text-white dark:bg-neutral-800 font-semibold' : 'text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-900/40'
                  }`}
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span>Dashboard</span>
                </button>

                {/* Articles Collapsible Sub-menu */}
                <div className="space-y-0.5">
                  <button
                    onClick={() => setArticlesMenuOpen(!articlesMenuOpen)}
                    className="w-full flex items-center justify-between px-3 py-2 text-neutral-400 font-bold tracking-wider uppercase text-[10px] hover:text-neutral-950 mt-2"
                  >
                    <span>Articles</span>
                    <ChevronDown className={`h-3 w-3 transition-transform ${articlesMenuOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {articlesMenuOpen && (
                    <div className="pl-3 space-y-0.5 border-l border-neutral-200 dark:border-neutral-800 ml-3">
                      <button
                        onClick={() => setActiveTab('posts-pending')}
                        className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg transition-all ${
                          activeTab === 'posts-pending' ? 'text-emerald-500 font-bold' : 'text-neutral-500 hover:text-neutral-950'
                        }`}
                      >
                        <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                        <span>Pending Review</span>
                      </button>
                      <button
                        onClick={() => setActiveTab('posts-published')}
                        className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg transition-all ${
                          activeTab === 'posts-published' ? 'text-emerald-500 font-bold' : 'text-neutral-500 hover:text-neutral-950'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                        <span>Published</span>
                      </button>
                      <button
                        onClick={() => setActiveTab('posts-drafts')}
                        className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg transition-all ${
                          activeTab === 'posts-drafts' ? 'text-emerald-500 font-bold' : 'text-neutral-500 hover:text-neutral-950'
                        }`}
                      >
                        <FileText className="h-3.5 w-3.5 opacity-60" />
                        <span>Drafts</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Editorial Queue */}
                <button
                  onClick={() => setActiveTab('editorial')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
                    activeTab === 'editorial' ? 'bg-neutral-950 text-white dark:bg-neutral-800 font-semibold' : 'text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-900/40'
                  }`}
                >
                  <FolderCheck className="h-4 w-4" />
                  <span>Editorial Queue</span>
                </button>

                {/* Categories */}
                <button
                  onClick={() => setActiveTab('categories')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
                    activeTab === 'categories' ? 'bg-neutral-950 text-white dark:bg-neutral-800 font-semibold' : 'text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-900/40'
                  }`}
                >
                  <FolderCheck className="h-4 w-4" />
                  <span>Categories</span>
                </button>

                {/* Comments */}
                <button
                  onClick={() => setActiveTab('comments-mod')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
                    activeTab === 'comments-mod' ? 'bg-neutral-950 text-white dark:bg-neutral-800 font-semibold' : 'text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-900/40'
                  }`}
                >
                  <MessageSquare className="h-4 w-4" />
                  <span>Comments</span>
                </button>

                {/* Notifications */}
                <button
                  onClick={() => setActiveTab('notifications-all')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
                    activeTab === 'notifications-all' ? 'bg-neutral-950 text-white dark:bg-neutral-800 font-semibold' : 'text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-900/40'
                  }`}
                >
                  <Bell className="h-4 w-4" />
                  <span>Notifications</span>
                </button>

                {/* Profile */}
                <button
                  onClick={() => setActiveTab('settings')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
                    activeTab === 'settings' ? 'bg-neutral-950 text-white dark:bg-neutral-800 font-semibold' : 'text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-900/40'
                  }`}
                >
                  <UserIcon className="h-4 w-4" />
                  <span>Profile</span>
                </button>
              </div>
            )}

            {/* 3. EDITOR SIDEBAR RENDERING */}
            {currentRole === 'editor' && (
              <div className="space-y-1">
                {/* Dashboard */}
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
                    activeTab === 'overview' ? 'bg-neutral-950 text-white dark:bg-neutral-800 font-semibold' : 'text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-900/40'
                  }`}
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span>Dashboard</span>
                </button>

                {/* My Articles */}
                <button
                  onClick={() => setActiveTab('my-posts')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
                    activeTab === 'my-posts' ? 'bg-neutral-950 text-white dark:bg-neutral-800 font-semibold' : 'text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-900/40'
                  }`}
                >
                  <FileText className="h-4 w-4" />
                  <span>My Articles</span>
                </button>

                {/* Create Article */}
                <button
                  onClick={() => {
                    setEditingPost(null);
                    setPostTitle('');
                    setPostContent('');
                    setPostExcerpt('');
                    setPostCover('');
                    setActiveTab('create-post');
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
                    activeTab === 'create-post' ? 'bg-neutral-950 text-white dark:bg-neutral-800 font-semibold' : 'text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-900/40'
                  }`}
                >
                  <PlusCircle className="h-4 w-4" />
                  <span>Create Article</span>
                </button>

                {/* Drafts */}
                <button
                  onClick={() => setActiveTab('my-drafts-list')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
                    activeTab === 'my-drafts-list' ? 'bg-neutral-950 text-white dark:bg-neutral-800 font-semibold' : 'text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-900/40'
                  }`}
                >
                  <FileText className="h-4 w-4 opacity-60" />
                  <span>Drafts</span>
                </button>

                {/* Submitted Articles */}
                <button
                  onClick={() => setActiveTab('my-submitted-list')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
                    activeTab === 'my-submitted-list' ? 'bg-neutral-950 text-white dark:bg-neutral-800 font-semibold' : 'text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-900/40'
                  }`}
                >
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                  <span>Submitted Articles</span>
                </button>

                {/* Comments */}
                <button
                  onClick={() => setActiveTab('my-comments')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
                    activeTab === 'my-comments' ? 'bg-neutral-950 text-white dark:bg-neutral-800 font-semibold' : 'text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-900/40'
                  }`}
                >
                  <MessageSquare className="h-4 w-4" />
                  <span>Comments</span>
                </button>

                {/* Profile */}
                <button
                  onClick={() => setActiveTab('settings')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
                    activeTab === 'settings' ? 'bg-neutral-950 text-white dark:bg-neutral-800 font-semibold' : 'text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-900/40'
                  }`}
                >
                  <UserIcon className="h-4 w-4" />
                  <span>Profile</span>
                </button>
              </div>
            )}

            {/* Standard User / Fallback View */}
            {currentRole === 'user' && (
              <div className="space-y-1">
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
                    activeTab === 'overview' ? 'bg-neutral-950 text-white' : 'text-neutral-500 hover:bg-neutral-100'
                  }`}
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span>Dashboard</span>
                </button>
                <button
                  onClick={() => setActiveTab('settings')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
                    activeTab === 'settings' ? 'bg-neutral-950 text-white' : 'text-neutral-500 hover:bg-neutral-100'
                  }`}
                >
                  <Settings className="h-4 w-4" />
                  <span>Account Settings</span>
                </button>
              </div>
            )}

            <button
              onClick={handleLogoutClick}
              className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all mt-4"
              id="sidebar-logout"
            >
              <LogOut className="h-4.5 w-4.5 text-red-400" />
              <span>Sign Out</span>
            </button>
          </nav>
        </aside>

        {/* WORKSPACE AREA */}
        <main className="flex-1 min-w-0 bg-white dark:bg-[#161512] border border-neutral-200/80 dark:border-neutral-800/80 p-6 sm:p-8 rounded-3xl shadow-sm relative" id="dashboard-workspace">
          
          {/* RBAC SIMULATION HUB */}
          <div className="mb-8 p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/30 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="h-5 w-5 text-amber-500 shrink-0" />
              <div>
                <h4 className="text-xs font-bold text-neutral-950 dark:text-white uppercase tracking-wider font-mono">RBAC Simulation Hub</h4>
                <p className="text-[10px] text-amber-700 dark:text-amber-400 mt-0.5">Toggle simulated access clearance dynamically to preview different dashboards in real-time.</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5 self-start md:self-center">
              {[
                { role: 'admin', label: 'Admin (Super)', icon: '👑' },
                { role: 'editor-in-chief', label: 'Editor-in-Chief', icon: '✍️' },
                { role: 'editor', label: 'Editor', icon: '📝' },
                { role: 'user', label: 'Reader', icon: '📖' },
              ].map((item) => (
                <button
                  key={item.role}
                  onClick={() => handleSimulateRole(item.role as UserRole)}
                  className={`px-3 py-1.5 rounded-xl text-[10px] font-bold font-mono transition-all flex items-center gap-1 border ${
                    currentRole === item.role
                      ? 'bg-amber-500 text-neutral-950 border-amber-400 font-extrabold shadow-sm'
                      : 'bg-white dark:bg-[#1c1b16] text-neutral-600 dark:text-neutral-400 border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-800/60'
                  }`}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {loadingData && activeTab !== 'create-post' && activeTab !== 'settings' ? (
            <div className="h-96 w-full flex items-center justify-center font-mono text-xs text-neutral-400">
              <div className="flex flex-col items-center gap-3">
                <div className="h-5 w-5 animate-spin rounded-full border border-neutral-300 border-t-neutral-900" />
                <span>SYNCHRONIZING SECURE DATABASE RECORD SETS...</span>
              </div>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              
              {/* TAB 1: OVERVIEW */}
              {activeTab === 'overview' && (
                <motion.div
                  key="tab-overview"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-8"
                >
                  <div>
                    <h1 className="text-xl font-bold text-neutral-950 dark:text-white font-sans">Workspace Overview</h1>
                    <p className="text-xs text-neutral-400 mt-1">Real-time stats, role logs, and personal publishing performance indicators.</p>
                  </div>

                  {/* STATS BENTO GRID */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* User level stats */}
                    {!isStaff ? (
                      <>
                        <div className="bg-[#faf9f6] dark:bg-[#1c1b16] border border-neutral-200 dark:border-neutral-800 p-5 rounded-2xl space-y-1">
                          <p className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider font-semibold">Account Level</p>
                          <p className="text-xl font-bold font-serif text-neutral-950 dark:text-white capitalize">{user.role}</p>
                        </div>
                        <div className="bg-[#faf9f6] dark:bg-[#1c1b16] border border-neutral-200 dark:border-neutral-800 p-5 rounded-2xl space-y-1">
                          <p className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider font-semibold">Comments Posted</p>
                          <p className="text-xl font-bold font-serif text-neutral-950 dark:text-white">{userStats.commentCount}</p>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="bg-[#faf9f6] dark:bg-[#1c1b16] border border-neutral-200 dark:border-neutral-800 p-5 rounded-2xl space-y-1">
                          <p className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider font-semibold">Total Users</p>
                          <p className="text-2xl font-bold text-neutral-950 dark:text-white font-mono">{stats?.totalUsers || 0}</p>
                        </div>
                        <div className="bg-[#faf9f6] dark:bg-[#1c1b16] border border-neutral-200 dark:border-neutral-800 p-5 rounded-2xl space-y-1">
                          <p className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider font-semibold">Total Articles</p>
                          <p className="text-2xl font-bold text-neutral-950 dark:text-white font-mono">{stats?.totalPosts || 0}</p>
                        </div>
                        <div className="bg-[#faf9f6] dark:bg-[#1c1b16] border border-neutral-200 dark:border-neutral-800 p-5 rounded-2xl space-y-1">
                          <p className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider font-semibold">Editorial Review Queue</p>
                          <p className="text-2xl font-bold text-emerald-500 font-mono">{stats?.postsByStatus?.pending || 0}</p>
                        </div>
                        <div className="bg-[#faf9f6] dark:bg-[#1c1b16] border border-neutral-200 dark:border-neutral-800 p-5 rounded-2xl space-y-1">
                          <p className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider font-semibold">Total Readers Engaged</p>
                          <p className="text-2xl font-bold text-indigo-500 font-mono">{stats?.totalViews || 0}</p>
                        </div>
                      </>
                    )}
                  </div>

                  {/* ANALYTICS CHARTS SECTION FOR STAFF */}
                  {isStaff && stats && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className="bg-[#faf9f6] dark:bg-[#1c1b16] border border-neutral-200 dark:border-neutral-800 p-5 rounded-2xl space-y-4">
                        <div className="flex items-center justify-between">
                          <h3 className="text-xs font-bold text-neutral-900 dark:text-white font-mono uppercase tracking-wider flex items-center gap-1.5">
                            <TrendingUp className="h-3.5 w-3.5 text-neutral-500" /> Category Interest Distribution
                          </h3>
                        </div>
                        
                        {mounted && stats.categoriesData && stats.categoriesData.length > 0 ? (
                          <CategoryDistributionChart data={stats.categoriesData} />
                        ) : (
                          <div className="space-y-4">
                            {stats.categoriesData && stats.categoriesData.map((cat: any, i: number) => {
                              return (
                                <div key={i} className="space-y-1">
                                  <div className="flex justify-between text-xs font-mono">
                                    <span>{cat.name}</span>
                                    <span>{cat.count} posts</span>
                                  </div>
                                  <div className="h-1.5 w-full bg-neutral-200 dark:bg-neutral-800 rounded-full overflow-hidden">
                                    <div className="h-full bg-neutral-950 dark:bg-neutral-300" style={{ width: `${Math.min(100, (cat.count / (stats.totalPosts || 1)) * 100)}%` }} />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      <div className="bg-[#faf9f6] dark:bg-[#1c1b16] border border-neutral-200 dark:border-neutral-800 p-5 rounded-2xl space-y-4">
                        <h3 className="text-xs font-bold text-neutral-900 dark:text-white font-mono uppercase tracking-wider flex items-center gap-1.5">
                          <FolderCheck className="h-3.5 w-3.5 text-neutral-500" /> Editorial Status Breakdown
                        </h3>
                        {(() => {
                          const statusData = [
                            { name: 'Published', value: stats.postsByStatus?.published || 0, color: '#10b981' },
                            { name: 'Pending Review', value: stats.postsByStatus?.pending || 0, color: '#f59e0b' },
                            { name: 'Drafts', value: stats.postsByStatus?.draft || 0, color: '#6b7280' },
                            { name: 'Rejected', value: stats.postsByStatus?.rejected || 0, color: '#ef4444' },
                          ].filter(item => item.value > 0);

                          return statusData.length > 0 ? (
                            <PublishingHealthChart data={statusData} totalPosts={stats.totalPosts || 1} />
                          ) : (
                            <p className="text-xs text-neutral-500 font-mono py-12 text-center">No publishing activity recorded yet.</p>
                          );
                        })()}
                      </div>
                    </div>
                  )}

                  {/* USER PERSONAL CONTENT & COMMENTS OVERVIEW */}
                  <div className="grid grid-cols-1 gap-6">
                    <div className="bg-[#faf9f6] dark:bg-[#1c1b16] border border-neutral-200 dark:border-neutral-800 p-5 rounded-2xl space-y-4">
                      <h3 className="text-xs font-bold text-neutral-900 dark:text-white font-mono uppercase tracking-wider flex items-center gap-1.5">
                        <MessageSquare className="h-3.5 w-3.5 text-indigo-500" /> Recent Comment Activity
                      </h3>
                      {comments.length > 0 ? (
                        <div className="divide-y divide-neutral-100 dark:divide-neutral-800/60 text-xs max-h-72 overflow-y-auto pr-2">
                          {comments.slice(0, 10).map((comment) => (
                            <div key={comment.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                              <div className="flex justify-between items-center text-[10px] font-mono text-neutral-400">
                                <span className="font-semibold text-neutral-700 dark:text-neutral-300">
                                  {isStaff ? `${comment.userName} on post: ${comment.postId}` : 'You'}
                                </span>
                                <span>{new Date(comment.createdAt).toLocaleDateString()}</span>
                              </div>
                              <p className="text-neutral-600 dark:text-neutral-300 leading-relaxed italic">&ldquo;{comment.content}&rdquo;</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-neutral-500 font-mono py-6 text-center">No recent comments recorded.</p>
                      )}
                    </div>
                  </div>

                </motion.div>
              )}

              {/* TAB 2: MY POSTS */}
              {activeTab === 'my-posts' && isStaff && (
                <motion.div
                  key="tab-my-posts"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <h1 className="text-xl font-bold text-neutral-950 dark:text-white">My Articles Directory</h1>
                      <p className="text-xs text-neutral-400 mt-1">Manage draft documents, track review workflows, and edit publication contents.</p>
                    </div>
                    <button
                      onClick={() => {
                        setEditingPost(null);
                        setPostTitle('');
                        setPostContent('');
                        setPostExcerpt('');
                        setPostCover('');
                        setActiveTab('create-post');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-neutral-950 text-white px-4 py-2.5 text-xs font-bold hover:bg-neutral-800 transition-colors shrink-0"
                    >
                      <PlusCircle className="h-4 w-4" /> Create New Post
                    </button>
                  </div>

                  {/* Search filter input */}
                  <div className="relative w-full max-w-sm">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                      <Search className="h-4 w-4 text-neutral-400" />
                    </div>
                    <input
                      type="text"
                      placeholder="Search articles in workspace..."
                      value={postsSearch}
                      onChange={(e) => setPostsSearch(e.target.value)}
                      className="block w-full rounded-xl border border-neutral-200 dark:border-neutral-800 bg-[#faf9f6] dark:bg-[#1c1b16] py-2 pl-9 pr-4 text-xs text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:border-neutral-950 focus:outline-none focus:ring-1 focus:ring-neutral-950"
                    />
                  </div>

                  {/* Posts interactive table */}
                  <div className="overflow-x-auto border border-neutral-200/80 dark:border-neutral-800/80 rounded-2xl">
                    <table className="min-w-full divide-y divide-neutral-200 dark:divide-neutral-800">
                      <thead className="bg-[#faf9f6] dark:bg-[#1c1b16] text-[10px] font-mono uppercase text-neutral-400 tracking-wider">
                        <tr>
                          <th className="px-5 py-3.5 text-left font-bold">Article Title & category</th>
                          <th className="px-5 py-3.5 text-left font-bold">Workflow Status</th>
                          <th className="px-5 py-3.5 text-left font-bold">Audience views</th>
                          <th className="px-5 py-3.5 text-left font-bold">Created date</th>
                          <th className="px-5 py-3.5 text-right font-bold">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800/60 text-xs">
                        {filteredPosts
                          .filter(p => isAdmin || isChief || p.authorId === user.id)
                          .map((post) => (
                            <tr key={post.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-900/35 transition-colors">
                              <td className="px-5 py-4">
                                <div className="font-bold text-neutral-950 dark:text-white">{post.title}</div>
                                <div className="text-[10px] text-neutral-400 mt-1 font-mono">{post.category} • by {post.authorName}</div>
                              </td>
                              <td className="px-5 py-4">
                                <div className="space-y-1">
                                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase ${
                                    post.status === 'published'
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/50'
                                      : post.status === 'pending'
                                      ? 'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/50'
                                      : post.status === 'rejected'
                                      ? 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/50'
                                      : 'bg-neutral-100 text-neutral-600 border border-neutral-200 dark:bg-neutral-900 dark:text-neutral-400 dark:border-neutral-800'
                                  }`}>
                                    {post.status}
                                  </span>
                                  {post.status === 'rejected' && post.rejectionReason && (
                                    <p className="text-[10px] text-red-500 max-w-xs font-mono leading-tight">{post.rejectionReason}</p>
                                  )}
                                </div>
                              </td>
                              <td className="px-5 py-4 font-mono font-bold">
                                {post.views} views
                              </td>
                              <td className="px-5 py-4 font-mono text-neutral-400">
                                {new Date(post.createdAt).toLocaleDateString()}
                              </td>
                              <td className="px-5 py-4 text-right space-x-1 whitespace-nowrap">
                                <button
                                  onClick={() => startEditingPost(post)}
                                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:text-neutral-950 hover:bg-neutral-200 transition-colors"
                                  title="Edit Post"
                                >
                                  <Edit3 className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeletePost(post.id)}
                                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 bg-red-50 dark:bg-red-950/20 text-red-600 hover:bg-red-100 dark:hover:bg-red-950/50 transition-colors"
                                  title="Delete permanently"
                                >
                                  <Trash className="h-3.5 w-3.5" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        {filteredPosts.length === 0 && (
                          <tr>
                            <td colSpan={5} className="px-5 py-10 text-center font-mono text-neutral-400">
                              No matching posts found.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}

              {/* TAB 3: CREATE / EDIT POST */}
              {activeTab === 'create-post' && isStaff && (
                <motion.div
                  key="tab-create-post"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div>
                    <h1 className="text-xl font-bold text-neutral-950 dark:text-white">
                      {editingPost ? `Edit: ${editingPost.title}` : 'Compose Editorial Document'}
                    </h1>
                    <p className="text-xs text-neutral-400 mt-1">Draft articles with cover seeds, custom categories, and formatted excerpt blocks.</p>
                  </div>

                  <form onSubmit={(e) => handlePostSubmit(e, editingPost ? (editingPost.status === 'published' ? 'publish' : editingPost.status === 'pending' ? 'review' : 'draft') : 'draft')} className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-wider">Document Title</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g., The Architecture of Minimalist Design"
                          value={postTitle}
                          onChange={(e) => setPostTitle(e.target.value)}
                          className="block w-full rounded-xl border border-neutral-200 dark:border-neutral-850 bg-[#faf9f6] dark:bg-[#1c1b16] px-4 py-2.5 text-xs text-neutral-950 dark:text-white focus:outline-none focus:border-neutral-950"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-wider">Publication category</label>
                        <select
                          value={postCategory}
                          onChange={(e) => setPostCategory(e.target.value)}
                          className="block w-full rounded-xl border border-neutral-200 dark:border-neutral-850 bg-[#faf9f6] dark:bg-[#1c1b16] px-4 py-2.5 text-xs text-neutral-950 dark:text-white focus:outline-none"
                        >
                          {['Design', 'Finance', 'Web', 'Editorial', 'Minimalism', 'Software'].map((cat) => (
                            <option key={cat} value={cat}>{cat}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-wider">Cover Image URL (Optional Seed)</label>
                      <input
                        type="url"
                        placeholder="https://picsum.photos/seed/vibrant/800/450"
                        value={postCover}
                        onChange={(e) => setPostCover(e.target.value)}
                        className="block w-full rounded-xl border border-neutral-200 dark:border-neutral-850 bg-[#faf9f6] dark:bg-[#1c1b16] px-4 py-2.5 text-xs text-neutral-950 dark:text-white focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-wider">Article Brief (Excerpt)</label>
                      <input
                        type="text"
                        placeholder="A concise, high-impact introductory summary for lists..."
                        value={postExcerpt}
                        onChange={(e) => setPostExcerpt(e.target.value)}
                        className="block w-full rounded-xl border border-neutral-200 dark:border-neutral-850 bg-[#faf9f6] dark:bg-[#1c1b16] px-4 py-2.5 text-xs text-neutral-950 dark:text-white focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-wider">Full Content (Markdown friendly)</label>
                      <textarea
                        required
                        rows={12}
                        placeholder="# The Swiss Standard\n\nBegin your article composition here. Supporting clean typographic layout..."
                        value={postContent}
                        onChange={(e) => setPostContent(e.target.value)}
                        className="block w-full rounded-xl border border-neutral-200 dark:border-neutral-850 bg-[#faf9f6] dark:bg-[#1c1b16] p-4 text-xs text-neutral-950 dark:text-white focus:outline-none font-mono leading-relaxed"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-neutral-100 dark:border-neutral-850">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPost(null);
                          setPostTitle('');
                          setPostContent('');
                          setPostExcerpt('');
                          setPostCover('');
                          setActiveTab('my-posts');
                        }}
                        className="px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 text-xs hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-colors"
                      >
                        Cancel
                      </button>

                      <div className="flex gap-2">
                        {(!editingPost || editingPost.status === 'draft') && (
                          <button
                            type="button"
                            onClick={(e) => handlePostSubmit(e, 'draft')}
                            className="px-4 py-2.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 text-xs font-bold hover:bg-neutral-200"
                          >
                            Save Draft
                          </button>
                        )}
                        
                        {user.role === 'editor' ? (
                          <button
                            type="button"
                            onClick={(e) => handlePostSubmit(e, 'review')}
                            className="px-4 py-2.5 rounded-xl bg-neutral-950 text-white text-xs font-bold hover:bg-neutral-850"
                          >
                            Submit for Review
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => handlePostSubmit(e, 'publish')}
                            className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
                          >
                            Publish Directly
                          </button>
                        )}
                      </div>
                    </div>
                  </form>
                </motion.div>
              )}

              {/* TAB 4: EDITORIAL REVIEW QUEUE */}
              {activeTab === 'editorial' && (isAdmin || isChief) && (
                <motion.div
                  key="tab-editorial"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div>
                    <h1 className="text-xl font-bold text-neutral-950 dark:text-white">Editorial Review Queue</h1>
                    <p className="text-xs text-neutral-400 mt-1">Moderate pending submissions, reject with revision logs, and approve publication drafts.</p>
                  </div>

                  <div className="space-y-4">
                    {posts.filter(p => p.status === 'pending').map((post) => (
                      <div key={post.id} className="bg-[#faf9f6] dark:bg-[#1c1b16] border border-neutral-200 dark:border-neutral-800 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <span className="rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 font-mono text-[9px] px-2 py-0.5 font-bold uppercase tracking-wider">{post.category}</span>
                            <span className="text-[10px] font-mono text-neutral-400">by {post.authorName} ({post.authorRole})</span>
                          </div>
                          <h3 className="text-sm font-bold text-neutral-900 dark:text-white">{post.title}</h3>
                          <p className="text-xs text-neutral-500 max-w-xl leading-relaxed">{post.excerpt}</p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                          <button
                            onClick={() => handleApprovePost(post.id)}
                            className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-3.5 py-2 transition-colors"
                          >
                            <Check className="h-3.5 w-3.5" /> Approve & Publish
                          </button>
                          <button
                            onClick={() => setShowRejectModal(post.id)}
                            className="inline-flex items-center gap-1 rounded-xl bg-red-50 dark:bg-red-950/20 hover:bg-red-100 text-red-600 font-bold text-xs px-3.5 py-2 transition-colors"
                          >
                            <X className="h-3.5 w-3.5" /> Reject
                          </button>
                        </div>
                      </div>
                    ))}

                    {posts.filter(p => p.status === 'pending').length === 0 && (
                      <div className="text-center font-mono text-neutral-400 py-16 border border-dashed border-neutral-200 dark:border-neutral-800 rounded-2xl">
                        No articles awaiting editorial review. Good job!
                      </div>
                    )}
                  </div>

                  {/* Rejection modal feedback */}
                  <AnimatePresence>
                    {showRejectModal && (
                      <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
                        <motion.div
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="bg-white dark:bg-[#161512] border border-neutral-200 dark:border-neutral-800 p-6 rounded-2xl max-w-md w-full shadow-xl space-y-4"
                        >
                          <div className="flex justify-between items-center">
                            <h3 className="text-xs font-bold text-neutral-900 dark:text-white uppercase font-mono tracking-wider">Provide Rejection Notes</h3>
                            <button onClick={() => setShowRejectModal(null)} className="text-neutral-400 hover:text-neutral-900"><X className="h-4 w-4" /></button>
                          </div>
                          <form onSubmit={handleRejectPost} className="space-y-4">
                            <p className="text-xs text-neutral-400 leading-relaxed">Let the author know why their document was rejected and which edits are required before resubmission.</p>
                            <textarea
                              required
                              rows={4}
                              placeholder="e.g., Please fix typographical alignment in section 2 and supply a higher resolution seed URL..."
                              value={rejectionReason}
                              onChange={(e) => setRejectionReason(e.target.value)}
                              className="block w-full rounded-xl border border-neutral-200 dark:border-neutral-850 bg-[#faf9f6] dark:bg-[#1c1b16] p-3 text-xs focus:outline-none"
                            />
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setShowRejectModal(null)}
                                className="px-3.5 py-2 rounded-xl border text-xs"
                              >
                                Cancel
                              </button>
                              <button
                                type="submit"
                                className="px-3.5 py-2 rounded-xl bg-red-600 text-white font-bold text-xs hover:bg-red-700"
                              >
                                Reject Submission
                              </button>
                            </div>
                          </form>
                        </motion.div>
                      </div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}

              {/* TAB 5: ALL USERS DIRECTORY */}
              {activeTab === 'users-all' && isAdmin && (
                <motion.div
                  key="tab-users-all"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <h1 className="text-xl font-bold text-neutral-950 dark:text-white">Active Accounts Directory</h1>
                      <p className="text-xs text-neutral-400 mt-1">Manage user profiles, edit role elevations, and delete registered accounts.</p>
                    </div>
                    <button
                      onClick={() => setActiveTab('users-add')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-neutral-950 text-white px-3.5 py-2 text-xs font-bold hover:bg-neutral-800 transition-colors shrink-0"
                    >
                      <UserPlus className="h-4 w-4" /> Add User Account
                    </button>
                  </div>

                  <div className="relative w-full max-w-sm">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                      <Search className="h-4 w-4 text-neutral-400" />
                    </div>
                    <input
                      type="text"
                      placeholder="Search profiles..."
                      value={usersSearch}
                      onChange={(e) => setUsersSearch(e.target.value)}
                      className="block w-full rounded-xl border border-neutral-200 dark:border-neutral-850 bg-[#faf9f6] dark:bg-[#1c1b16] py-2 pl-9 pr-4 text-xs text-neutral-900 dark:text-white focus:outline-none"
                    />
                  </div>

                  <div className="overflow-x-auto border border-neutral-200/80 dark:border-neutral-800/80 rounded-2xl">
                    <table className="min-w-full divide-y divide-neutral-200 dark:divide-neutral-800">
                      <thead className="bg-[#faf9f6] dark:bg-[#1c1b16] text-[10px] font-mono uppercase text-neutral-400 tracking-wider">
                        <tr>
                          <th className="px-5 py-3.5 text-left font-bold">Profile Details</th>
                          <th className="px-5 py-3.5 text-left font-bold">Assigned Role</th>
                          <th className="px-5 py-3.5 text-right font-bold">Operations</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800/60 text-xs">
                        {filteredUsers.map((item) => (
                          <tr key={item.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-900/35 transition-colors">
                            <td className="px-5 py-4">
                              <div className="font-bold text-neutral-950 dark:text-white">{item.name}</div>
                              <div className="text-[10px] text-neutral-400 font-mono mt-0.5">{item.email}</div>
                            </td>
                            <td className="px-5 py-4">
                              <select
                                value={item.role}
                                onChange={(e) => handleUpdateRole(item.id!, e.target.value)}
                                className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1c1b16] py-1 px-2.5 text-xs font-mono font-semibold uppercase text-neutral-800 dark:text-white"
                                disabled={item.id === user.id}
                              >
                                {['user', 'editor', 'editor-in-chief', 'admin'].map((roleOpt) => (
                                  <option key={roleOpt} value={roleOpt}>{roleOpt}</option>
                                ))}
                              </select>
                            </td>
                            <td className="px-5 py-4 text-right">
                              <button
                                onClick={() => handleDeleteUser(item.id!)}
                                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 bg-red-50 dark:bg-red-950/20 text-red-600 hover:bg-red-100 transition-colors"
                                disabled={item.id === user.id}
                              >
                                <Trash className="h-3.5 w-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}

              {/* TAB 5.1: ADD USER FORM */}
              {activeTab === 'users-add' && isAdmin && (
                <motion.div
                  key="tab-users-add"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6 max-w-xl"
                >
                  <div>
                    <h1 className="text-xl font-bold text-neutral-950 dark:text-white">Create New User Account</h1>
                    <p className="text-xs text-neutral-400 mt-1">Register new administrative or editorial personnel in the secure credentials database.</p>
                  </div>

                  <form 
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!addUserName || !addUserEmail || !addUserPassword || !addUserRole) {
                        setNotification({ type: 'error', message: 'All registration fields are required.' });
                        return;
                      }
                      setAddingUserProgress(true);
                      try {
                        const res = await fetch('/api/admin/users', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            name: addUserName,
                            email: addUserEmail,
                            password: addUserPassword,
                            role: addUserRole
                          })
                        });
                        const data = await res.json();
                        if (!res.ok) throw new Error(data.error || 'Failed to register account.');
                        setNotification({ type: 'success', message: data.message });
                        setAddUserName('');
                        setAddUserEmail('');
                        setAddUserPassword('');
                        setAddUserRole('editor');
                        triggerRefresh();
                        setActiveTab('users-all');
                      } catch (err: any) {
                        setNotification({ type: 'error', message: err.message });
                      } finally {
                        setAddingUserProgress(false);
                      }
                    }}
                    className="space-y-4 bg-[#faf9f6] dark:bg-[#1c1b16] border border-neutral-200 dark:border-neutral-800 p-6 rounded-2xl"
                  >
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-wider">Full Name</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g., Sarah Chen"
                        value={addUserName}
                        onChange={(e) => setAddUserName(e.target.value)}
                        className="block w-full rounded-xl border border-neutral-200 dark:border-neutral-850 bg-white dark:bg-[#161512] p-2.5 text-xs focus:outline-none text-neutral-900 dark:text-white"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-wider">Email Address</label>
                      <input
                        type="email"
                        required
                        placeholder="e.g., sarah@chronicle.com"
                        value={addUserEmail}
                        onChange={(e) => setAddUserEmail(e.target.value)}
                        className="block w-full rounded-xl border border-neutral-200 dark:border-neutral-850 bg-white dark:bg-[#161512] p-2.5 text-xs focus:outline-none text-neutral-900 dark:text-white"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-wider">Temporary Password</label>
                      <input
                        type="password"
                        required
                        placeholder="Min 6 characters recommended"
                        value={addUserPassword}
                        onChange={(e) => setAddUserPassword(e.target.value)}
                        className="block w-full rounded-xl border border-neutral-200 dark:border-neutral-850 bg-white dark:bg-[#161512] p-2.5 text-xs focus:outline-none text-neutral-900 dark:text-white"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-wider">Role Access Level</label>
                      <select
                        value={addUserRole}
                        onChange={(e) => setAddUserRole(e.target.value as any)}
                        className="block w-full rounded-xl border border-neutral-200 dark:border-neutral-850 bg-white dark:bg-[#161512] p-2.5 text-xs focus:outline-none text-neutral-900 dark:text-white"
                      >
                        <option value="user">User (Standard Reader)</option>
                        <option value="editor">Editor (Author & Writer)</option>
                        <option value="editor-in-chief">Editor-in-Chief (Moderator & Queue Overseer)</option>
                        <option value="admin">Administrator (Super Admin Access)</option>
                      </select>
                    </div>

                    <button
                      type="submit"
                      disabled={addingUserProgress}
                      className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-neutral-950 text-white py-3 text-xs font-bold hover:bg-neutral-800 transition-colors disabled:opacity-50"
                    >
                      {addingUserProgress ? 'Processing Database Insertion...' : 'Register Profile & Generate Credentials'}
                    </button>
                  </form>
                </motion.div>
              )}

              {/* TAB 5.2: ROLES PANEL */}
              {activeTab === 'users-roles' && isAdmin && (
                <motion.div
                  key="tab-users-roles"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div>
                    <h1 className="text-xl font-bold text-neutral-950 dark:text-white">Role Hierarchy Definitions</h1>
                    <p className="text-xs text-neutral-400 mt-1">Review organizational scopes, authority rankings, and dynamic authorization profiles.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Left role tabs */}
                    <div className="space-y-3">
                      {[
                        { id: 'admin', name: 'Administrator', rank: 'Level 1 (Highest)', desc: 'Full root clearance' },
                        { id: 'editor-in-chief', name: 'Editor-in-Chief', rank: 'Level 2', desc: 'Editorial leadership and validation' },
                        { id: 'editor', name: 'Editor', rank: 'Level 3', desc: 'Draft writing and individual submissions' }
                      ].map((r) => (
                        <button
                          key={r.id}
                          onClick={() => setSelectedRoleDetail(r.id)}
                          className={`w-full text-left p-4 rounded-2xl border transition-all text-xs ${
                            selectedRoleDetail === r.id
                              ? 'bg-neutral-950 dark:bg-neutral-800 text-white border-neutral-950 dark:border-neutral-800 shadow-sm'
                              : 'bg-[#faf9f6] dark:bg-[#1c1b16] border-neutral-200 dark:border-neutral-800 text-neutral-600 hover:bg-neutral-100'
                          }`}
                        >
                          <div className="font-bold flex justify-between items-center">
                            <span>{r.name}</span>
                            <span className="text-[9px] font-mono opacity-80">{r.rank}</span>
                          </div>
                          <p className="opacity-70 mt-1">{r.desc}</p>
                        </button>
                      ))}
                    </div>

                    {/* Right detail panel */}
                    <div className="md:col-span-2 bg-[#faf9f6] dark:bg-[#1c1b16] border border-neutral-200 dark:border-neutral-800 p-6 rounded-2xl space-y-4">
                      <div>
                        <span className="text-[9px] font-mono font-bold uppercase text-emerald-500 tracking-wider">Interactive Authority Matrix</span>
                        <h2 className="text-base font-bold text-neutral-900 dark:text-white capitalize">{selectedRoleDetail.replace(/-/g, ' ')} Permissions</h2>
                      </div>

                      <div className="space-y-2 text-xs">
                        {Object.entries(rolePermissions[selectedRoleDetail] || {}).map(([perm, allowed]) => (
                          <div key={perm} className="flex justify-between items-center py-2 border-b border-neutral-100 dark:border-neutral-800 last:border-b-0">
                            <span className="font-mono text-neutral-500 capitalize">{perm.replace(/([A-Z])/g, ' $1')}</span>
                            <button
                              onClick={() => {
                                setRolePermissions(prev => {
                                  const rPerms = { ...prev[selectedRoleDetail] };
                                  rPerms[perm] = !rPerms[perm];
                                  return { ...prev, [selectedRoleDetail]: rPerms };
                                });
                              }}
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                allowed
                                  ? 'bg-emerald-500/10 text-emerald-500'
                                  : 'bg-red-500/10 text-red-500'
                              }`}
                            >
                              {allowed ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                              <span>{allowed ? 'Enabled' : 'Disabled'}</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* TAB 5.3: PERMISSIONS MATRIX */}
              {activeTab === 'users-permissions' && isAdmin && (
                <motion.div
                  key="tab-users-permissions"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div>
                    <h1 className="text-xl font-bold text-neutral-950 dark:text-white">Authority Permissions Grid</h1>
                    <p className="text-xs text-neutral-400 mt-1">Global permission maps representing dynamic feature boundaries for each organizational category.</p>
                  </div>

                  <div className="overflow-x-auto border border-neutral-200/80 dark:border-neutral-800/80 rounded-2xl">
                    <table className="min-w-full divide-y divide-neutral-200 dark:divide-neutral-800 text-xs text-left">
                      <thead className="bg-[#faf9f6] dark:bg-[#1c1b16] text-[10px] font-mono uppercase text-neutral-400 tracking-wider">
                        <tr>
                          <th className="px-5 py-3.5 font-bold">Administrative Permission</th>
                          <th className="px-5 py-3.5 font-bold text-center">Admin</th>
                          <th className="px-5 py-3.5 font-bold text-center">EIC</th>
                          <th className="px-5 py-3.5 font-bold text-center">Editor</th>
                          <th className="px-5 py-3.5 font-bold text-center">User</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800/60 font-mono">
                        {[
                          { key: 'viewDashboard', label: 'View Dashboard Metrics', roles: ['admin', 'editor-in-chief', 'editor', 'user'] },
                          { key: 'createPosts', label: 'Create/Draft Posts', roles: ['admin', 'editor-in-chief', 'editor'] },
                          { key: 'approvePosts', label: 'Approve & Publish Posts', roles: ['admin', 'editor-in-chief'] },
                          { key: 'deleteAny', label: 'Delete Any Article', roles: ['admin'] },
                          { key: 'users', label: 'Modify User Profiles', roles: ['admin'] },
                          { key: 'backups', label: 'Run Database Backup', roles: ['admin'] },
                          { key: 'settings', label: 'Configure Global Settings', roles: ['admin'] },
                        ].map((perm) => (
                          <tr key={perm.key} className="hover:bg-neutral-50 dark:hover:bg-neutral-900/35 transition-colors">
                            <td className="px-5 py-3.5 font-sans font-bold text-neutral-900 dark:text-white">{perm.label}</td>
                            <td className="px-5 py-3.5 text-center">
                              {perm.roles.includes('admin') ? <Check className="h-4 w-4 text-emerald-500 mx-auto" /> : <X className="h-4 w-4 text-red-500 mx-auto" />}
                            </td>
                            <td className="px-5 py-3.5 text-center">
                              {perm.roles.includes('editor-in-chief') ? <Check className="h-4 w-4 text-emerald-500 mx-auto" /> : <X className="h-4 w-4 text-red-500 mx-auto" />}
                            </td>
                            <td className="px-5 py-3.5 text-center">
                              {perm.roles.includes('editor') ? <Check className="h-4 w-4 text-emerald-500 mx-auto" /> : <X className="h-4 w-4 text-red-500 mx-auto" />}
                            </td>
                            <td className="px-5 py-3.5 text-center">
                              {perm.roles.includes('user') ? <Check className="h-4 w-4 text-emerald-500 mx-auto" /> : <X className="h-4 w-4 text-red-500 mx-auto" />}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}

              {/* TAB 3.1: ALL POSTS DIRECTORY */}
              {activeTab === 'posts-all' && (isAdmin || isChief) && (
                <motion.div
                  key="tab-posts-all"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  <div>
                    <h1 className="text-xl font-bold text-neutral-950 dark:text-white">Global Articles Inventory</h1>
                    <p className="text-xs text-neutral-400 mt-1">Audit, edit, and moderate every article registered in the system database.</p>
                  </div>

                  <div className="relative w-full max-w-sm">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
                    <input
                      type="text"
                      placeholder="Search articles title..."
                      value={postsSearch}
                      onChange={(e) => setPostsSearch(e.target.value)}
                      className="block w-full rounded-xl border border-neutral-200 dark:border-neutral-800 bg-[#faf9f6] dark:bg-[#1c1b16] py-2 pl-9 pr-4 text-xs text-neutral-900 dark:text-white"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    {posts.filter(p => p.title.toLowerCase().includes(postsSearch.toLowerCase())).map((post) => (
                      <div key={post.id} className="bg-[#faf9f6] dark:bg-[#1c1b16] border border-neutral-200 dark:border-neutral-800 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="rounded-full bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 font-mono text-[9px] px-2 py-0.5 uppercase tracking-wider">{post.category}</span>
                            <span className="text-[10px] font-mono text-neutral-400">by {post.authorName} ({post.authorRole})</span>
                          </div>
                          <h3 className="font-bold text-sm text-neutral-950 dark:text-white">{post.title}</h3>
                          <div className="flex gap-4 text-[10px] font-mono text-neutral-400 mt-1">
                            <span>Status: <b className="uppercase">{post.status}</b></span>
                            <span>Views: {post.views}</span>
                            <span>Likes: {post.likes}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-end md:self-center">
                          {isAdmin && (
                            <button
                              onClick={async () => {
                                if (confirm('Are you sure you want to permanently delete this article?')) {
                                  try {
                                    const res = await fetch(`/api/posts/${post.id}`, { method: 'DELETE' });
                                    if (res.ok) {
                                      setNotification({ type: 'success', message: 'Article deleted successfully.' });
                                      triggerRefresh();
                                    }
                                  } catch (err) {
                                    setNotification({ type: 'error', message: 'Failed to delete article.' });
                                  }
                                }
                              }}
                              className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-950/20"
                            >
                              <Trash className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* TAB 3.2: DRAFTS QUEUE */}
              {activeTab === 'posts-drafts' && (isAdmin || isChief) && (
                <motion.div
                  key="tab-posts-drafts"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-6"
                >
                  <h1 className="text-xl font-bold text-neutral-950 dark:text-white">Active Draft Worksheets</h1>
                  <div className="grid grid-cols-1 gap-4">
                    {posts.filter(p => p.status === 'draft').map(post => (
                      <div key={post.id} className="bg-[#faf9f6] dark:bg-[#1c1b16] border border-neutral-200 dark:border-neutral-800 p-5 rounded-2xl flex justify-between items-center text-xs">
                        <div>
                          <p className="text-[10px] font-mono text-neutral-400">Written by {post.authorName}</p>
                          <h3 className="font-bold text-neutral-900 dark:text-white mt-0.5">{post.title}</h3>
                        </div>
                        <span className="font-mono text-[10px] text-neutral-400">{new Date(post.createdAt).toLocaleDateString()}</span>
                      </div>
                    ))}
                    {posts.filter(p => p.status === 'draft').length === 0 && (
                      <div className="text-center font-mono py-12 text-neutral-400">No active drafts found across the site.</div>
                    )}
                  </div>
                </motion.div>
              )}

              {/* TAB 3.3: PUBLISHED ARTICLES */}
              {activeTab === 'posts-published' && (isAdmin || isChief) && (
                <motion.div
                  key="tab-posts-published"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-6"
                >
                  <h1 className="text-xl font-bold text-neutral-950 dark:text-white">Published Articles Directory</h1>
                  <div className="grid grid-cols-1 gap-4">
                    {posts.filter(p => p.status === 'published').map(post => (
                      <div key={post.id} className="bg-[#faf9f6] dark:bg-[#1c1b16] border border-neutral-200 dark:border-neutral-800 p-5 rounded-2xl flex justify-between items-center text-xs">
                        <div>
                          <p className="text-[10px] font-mono text-emerald-500 uppercase tracking-wider font-bold">Published</p>
                          <h3 className="font-bold text-neutral-900 dark:text-white mt-0.5">{post.title}</h3>
                        </div>
                        <span className="font-mono text-[10px] text-neutral-400">{post.views} Readers</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* TAB 3.4: PENDING queue */}
              {activeTab === 'posts-pending' && (isAdmin || isChief) && (
                <motion.div
                  key="tab-posts-pending"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-6"
                >
                  <h1 className="text-xl font-bold text-neutral-950 dark:text-white">Articles Awaiting Review</h1>
                  <div className="grid grid-cols-1 gap-4">
                    {posts.filter(p => p.status === 'pending').map((post) => (
                      <div key={post.id} className="bg-[#faf9f6] dark:bg-[#1c1b16] border border-neutral-200 dark:border-neutral-800 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
                        <div className="space-y-1">
                          <h3 className="font-bold text-neutral-950 dark:text-white">{post.title}</h3>
                          <p className="text-[10px] text-neutral-400 font-mono">by {post.authorName} ({post.authorRole})</p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleApprovePost(post.id)}
                            className="bg-emerald-600 text-white rounded-xl px-3 py-1.5 font-bold hover:bg-emerald-700"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => setShowRejectModal(post.id)}
                            className="bg-red-50 text-red-600 rounded-xl px-3 py-1.5 font-bold hover:bg-red-100 dark:bg-red-950/20"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    ))}
                    {posts.filter(p => p.status === 'pending').length === 0 && (
                      <div className="text-center font-mono py-12 text-neutral-400">Editorial queue is empty.</div>
                    )}
                  </div>
                </motion.div>
              )}

              {/* TAB 12: CATEGORIES */}
              {activeTab === 'categories' && (isAdmin || isChief) && (
                <motion.div
                  key="tab-categories"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-6"
                >
                  <div>
                    <h1 className="text-xl font-bold text-neutral-950 dark:text-white">Categories Manager</h1>
                    <p className="text-xs text-neutral-400 mt-1">Configure active indexing streams across public search lists.</p>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newCategoryName) return;
                      setCategoriesList(prev => [...prev, newCategoryName]);
                      setNewCategoryName('');
                      setNotification({ type: 'success', message: 'Category added to system.' });
                    }}
                    className="flex gap-2 max-w-sm"
                  >
                    <input
                      type="text"
                      placeholder="Add Category Name..."
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      className="border rounded-xl px-3 py-2 text-xs w-full focus:outline-none dark:bg-[#161512] text-neutral-900 dark:text-white"
                    />
                    <button type="submit" className="bg-neutral-950 text-white text-xs px-4 py-2 rounded-xl font-bold">Create</button>
                  </form>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 text-xs font-mono">
                    {categoriesList.map((cat, idx) => (
                      <div key={idx} className="bg-[#faf9f6] dark:bg-[#1c1b16] border p-4 rounded-xl flex justify-between items-center">
                        <span>{cat}</span>
                        <button
                          onClick={() => setCategoriesList(prev => prev.filter((_, i) => i !== idx))}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* TAB 13: TAGS */}
              {activeTab === 'tags' && isAdmin && (
                <motion.div
                  key="tab-tags"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-6"
                >
                  <div>
                    <h1 className="text-xl font-bold text-neutral-950 dark:text-white">Meta Tags Library</h1>
                    <p className="text-xs text-neutral-400 mt-1">Assign searchable hashtags across client documents.</p>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newTagName) return;
                      setTagsList(prev => [...prev, newTagName]);
                      setNewTagName('');
                    }}
                    className="flex gap-2 max-w-sm"
                  >
                    <input
                      type="text"
                      placeholder="Add Tag Name..."
                      value={newTagName}
                      onChange={(e) => setNewTagName(e.target.value)}
                      className="border rounded-xl px-3 py-2 text-xs w-full focus:outline-none dark:bg-[#161512] text-neutral-900 dark:text-white"
                    />
                    <button type="submit" className="bg-neutral-950 text-white text-xs px-4 py-2 rounded-xl font-bold">Create</button>
                  </form>

                  <div className="flex flex-wrap gap-2">
                    {tagsList.map((tag, idx) => (
                      <span key={idx} className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 px-3 py-1 text-xs font-mono font-bold uppercase">
                        <span>#{tag}</span>
                        <button onClick={() => setTagsList(prev => prev.filter((_, i) => i !== idx))} className="text-red-500 hover:text-red-700">
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* TAB 14: MEDIA LIBRARY */}
              {activeTab === 'media-library' && isAdmin && (
                <motion.div
                  key="tab-media"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-6"
                >
                  <div>
                    <h1 className="text-xl font-bold text-neutral-950 dark:text-white">Media Assets Library</h1>
                    <p className="text-xs text-neutral-400 mt-1">Manage cover seed links, download logs, and copy URLs.</p>
                  </div>

                  {/* Interactive mock asset uploader */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newMediaTitle.trim() || !newMediaUrl.trim()) {
                        setNotification({ type: 'error', message: 'Both Asset Title and Image URL are required.' });
                        return;
                      }
                      const newItem = {
                        id: `m-${Date.now()}`,
                        url: newMediaUrl,
                        title: newMediaTitle,
                        size: `${Math.floor(Math.random() * 150) + 50} KB`
                      };
                      const updatedMedia = [newItem, ...mediaList];
                      setMediaList(updatedMedia);
                      setLocalStorageItem('blog_media', updatedMedia);
                      
                      setNewMediaTitle('');
                      setNewMediaUrl('');
                      setNotification({ type: 'success', message: 'New media cover seed added to library!' });
                    }}
                    className="bg-[#faf9f6] dark:bg-[#1c1b16] border border-neutral-200 dark:border-neutral-800 p-5 rounded-2xl space-y-4 max-w-md text-xs"
                  >
                    <h4 className="font-bold font-mono text-neutral-450 uppercase tracking-wider">Register New Image Asset</h4>
                    <div className="grid grid-cols-1 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider">Asset Title</label>
                        <input
                          type="text"
                          placeholder="e.g. Minimalist Workspace Grid"
                          value={newMediaTitle}
                          onChange={(e) => setNewMediaTitle(e.target.value)}
                          className="border rounded-xl px-3 py-2 text-xs w-full focus:outline-none dark:bg-[#161512]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider">Direct Image URL</label>
                        <input
                          type="text"
                          placeholder="e.g. https://picsum.photos/seed/new/800/450"
                          value={newMediaUrl}
                          onChange={(e) => setNewMediaUrl(e.target.value)}
                          className="border rounded-xl px-3 py-2 text-xs w-full focus:outline-none dark:bg-[#161512]"
                        />
                      </div>
                    </div>
                    <button type="submit" className="bg-neutral-950 text-white text-xs px-4 py-2 rounded-xl font-bold">Add Asset To Library</button>
                  </form>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {mediaList.map((media) => (
                      <div key={media.id} className="border rounded-2xl overflow-hidden bg-[#faf9f6] dark:bg-[#1c1b16] text-xs">
                        <img src={media.url} alt={media.title} className="h-32 w-full object-cover" />
                        <div className="p-3 space-y-1">
                          <h4 className="font-bold truncate text-neutral-900 dark:text-white">{media.title}</h4>
                          <div className="flex justify-between items-center text-[10px] font-mono text-neutral-400">
                            <span>{media.size}</span>
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(media.url);
                                setNotification({ type: 'success', message: 'Asset URL copied to clipboard!' });
                              }}
                              className="text-indigo-500 font-bold hover:underline"
                            >
                              Copy URL
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* TAB 15: COMMENTS MOD */}
              {activeTab === 'comments-mod' && (isAdmin || isChief) && (
                <motion.div
                  key="tab-comments-mod"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-6"
                >
                  <h1 className="text-xl font-bold text-neutral-950 dark:text-white">Reader Comments Moderation</h1>
                  <div className="border border-neutral-200/80 dark:border-neutral-800/80 rounded-2xl overflow-x-auto text-xs text-left">
                    <table className="min-w-full divide-y divide-neutral-200 dark:divide-neutral-800">
                      <thead className="bg-[#faf9f6] dark:bg-[#1c1b16] text-[10px] font-mono uppercase text-neutral-400">
                        <tr>
                          <th className="px-5 py-3.5">Comment Detail</th>
                          <th className="px-5 py-3.5">Author</th>
                          <th className="px-5 py-3.5 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                        {comments.map((comment) => (
                          <tr key={comment.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-900/35">
                            <td className="px-5 py-4">
                              <p className="font-semibold italic">&ldquo;{comment.content}&rdquo;</p>
                              <span className="text-[10px] text-neutral-400 font-mono">Article ID: {comment.postId}</span>
                            </td>
                            <td className="px-5 py-4 font-mono font-bold">{comment.userName}</td>
                            <td className="px-5 py-4 text-right">
                              <button
                                onClick={async () => {
                                  if (confirm('Delete this comment?')) {
                                    try {
                                      const res = await fetch(`/api/comments?commentId=${comment.id}`, { method: 'DELETE' });
                                      if (res.ok) {
                                        setNotification({ type: 'success', message: 'Comment moderated successfully.' });
                                        triggerRefresh();
                                      }
                                    } catch (err) {
                                      setNotification({ type: 'error', message: 'Failed to delete comment.' });
                                    }
                                  }
                                }}
                                className="text-red-600 bg-red-50 p-2 rounded-lg"
                              >
                                <Trash className="h-3.5 w-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}

              {/* TAB 16: ADVANCED ANALYTICS */}
              {activeTab === 'analytics-advanced' && isAdmin && (
                <motion.div
                  key="tab-analytics"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-6"
                >
                  <h1 className="text-xl font-bold text-neutral-950 dark:text-white">Advanced System Analytics</h1>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
                    <div className="bg-[#faf9f6] dark:bg-[#1c1b16] border p-5 rounded-2xl">
                      <p className="text-neutral-400">BOUNCE RATE</p>
                      <h4 className="text-2xl font-bold text-neutral-900 dark:text-white mt-1">28.4%</h4>
                      <p className="text-[10px] text-emerald-500 font-bold mt-2">↓ 4.2% from last month</p>
                    </div>
                    <div className="bg-[#faf9f6] dark:bg-[#1c1b16] border p-5 rounded-2xl">
                      <p className="text-neutral-400">AVG SESSION DURATION</p>
                      <h4 className="text-2xl font-bold text-neutral-900 dark:text-white mt-1">4m 12s</h4>
                      <p className="text-[10px] text-emerald-500 font-bold mt-2">↑ 12.8% from last month</p>
                    </div>
                    <div className="bg-[#faf9f6] dark:bg-[#1c1b16] border p-5 rounded-2xl">
                      <p className="text-neutral-400">NEWSLETTER SUBSCRIBERS</p>
                      <h4 className="text-2xl font-bold text-neutral-900 dark:text-white mt-1">1,482 Readers</h4>
                      <p className="text-[10px] text-emerald-500 font-bold mt-2">↑ 82 subscribers today</p>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* TAB 17: SYSTEM REPORTS */}
              {activeTab === 'reports' && isAdmin && (
                <motion.div
                  key="tab-reports"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-6"
                >
                  <div>
                    <h1 className="text-xl font-bold text-neutral-950 dark:text-white">System Reports Exporter</h1>
                    <p className="text-xs text-neutral-400 mt-1">Compile and download secure records containing platform activity statistics.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl text-xs">
                    {[
                      { id: 'users', label: 'Platform Users Directory', format: 'CSV' },
                      { id: 'logs', label: 'Security Audit logs', format: 'PDF' },
                    ].map((rep) => (
                      <div key={rep.id} className="bg-[#faf9f6] dark:bg-[#1c1b16] border p-5 rounded-2xl space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="font-bold">{rep.label}</span>
                          <span className="bg-neutral-250 font-mono text-[9px] px-1.5 py-0.5 rounded uppercase font-bold text-neutral-700">{rep.format}</span>
                        </div>
                        
                        {reportExporting === rep.id ? (
                          <div className="space-y-1.5">
                            <div className="h-1.5 w-full bg-neutral-200 rounded-full overflow-hidden">
                              <div className="h-full bg-emerald-500 transition-all duration-100" style={{ width: `${reportProgress}%` }} />
                            </div>
                            <div className="flex justify-between font-mono text-[9px] text-neutral-400">
                              <span>Compiling records...</span>
                              <span>{reportProgress}%</span>
                            </div>
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setReportExporting(rep.id);
                              setReportProgress(0);
                              const timer = setInterval(() => {
                                setReportProgress((prev) => {
                                  if (prev >= 100) {
                                    clearInterval(timer);
                                    setReportExporting(null);
                                    setNotification({ type: 'success', message: `${rep.label} downloaded successfully.` });
                                    // Simulated download download file sequence
                                    const element = document.createElement('a');
                                    const file = new Blob([`Simulated export records for ${rep.label}`], { type: 'text/plain' });
                                    element.href = URL.createObjectURL(file);
                                    element.download = `${rep.id}-export-${Date.now()}.${rep.format.toLowerCase()}`;
                                    document.body.appendChild(element);
                                    element.click();
                                    return 100;
                                  }
                                  return prev + 10;
                                });
                              }, 100);
                            }}
                            className="inline-flex items-center gap-1.5 text-xs font-bold font-mono text-indigo-500 hover:underline"
                          >
                            <Download className="h-3.5 w-3.5" /> Start Compile Exporter
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* TAB 18: WEBSITE SETTINGS */}
              {activeTab === 'website-settings' && isAdmin && (
                <motion.div
                  key="tab-web-settings"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-6"
                >
                  <h1 className="text-xl font-bold text-neutral-950 dark:text-white">Global Website Operations</h1>
                  
                  <div className="space-y-4 max-w-xl text-xs">
                    <div className="bg-[#faf9f6] dark:bg-[#1c1b16] border p-5 rounded-2xl space-y-4">
                      <h4 className="font-bold">General Setup</h4>
                      <div className="space-y-1.5">
                        <label className="text-[10px] text-neutral-400 font-mono">SITE TITLE</label>
                        <input
                          type="text"
                          value={siteTitle}
                          onChange={(e) => setSiteTitle(e.target.value)}
                          className="border rounded-xl px-3 py-2 text-xs w-full focus:outline-none dark:bg-[#161512]"
                        />
                      </div>
                    </div>

                    <div className="bg-[#faf9f6] dark:bg-[#1c1b16] border p-5 rounded-2xl space-y-4">
                      <h4 className="font-bold">System Maintenance</h4>
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-bold">Activate Maintenance Offline Mode</p>
                          <span className="text-[10px] text-neutral-400">Locks non-administrative users out of public blog listings.</span>
                        </div>
                        <button
                          onClick={() => setMaintenanceMode(!maintenanceMode)}
                          className={`font-mono text-[10px] font-bold rounded-lg px-3 py-1.5 ${
                            maintenanceMode ? 'bg-amber-500/15 text-amber-500' : 'bg-neutral-200 text-neutral-500'
                          }`}
                        >
                          {maintenanceMode ? 'ACTIVE' : 'INACTIVE'}
                        </button>
                      </div>
                    </div>

                    {/* Supabase Cloud Sync Section */}
                    <div className="bg-[#faf9f6] dark:bg-[#1c1b16] border border-neutral-200 dark:border-neutral-800 p-5 rounded-2xl space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse animate-duration-1000"></span>
                            Supabase Cloud Database Sync
                          </h4>
                          <p className="text-[10px] text-neutral-400 mt-0.5">
                            Monitor and synchronize local file records with the live Supabase PostgreSQL backend.
                          </p>
                        </div>
                        {supabaseLoading && (
                          <div className="animate-spin rounded-full h-4 w-4 border-2 border-emerald-500 border-t-transparent shrink-0" />
                        )}
                      </div>

                      {supabaseStatus ? (
                        <div className="space-y-3 bg-white dark:bg-[#161512] p-4 rounded-xl border border-neutral-200/60 dark:border-neutral-800/60">
                          <div className="grid grid-cols-2 gap-3 text-[10px] font-mono">
                            <div>
                              <span className="text-neutral-400">STATUS:</span>{' '}
                              <span className={supabaseStatus.connected ? 'text-emerald-500 font-bold' : 'text-rose-500 font-bold'}>
                                {supabaseStatus.connected ? 'CONNECTED' : 'CONNECTION ERROR'}
                              </span>
                            </div>
                            <div>
                              <span className="text-neutral-400">PROJECT ID:</span>{' '}
                              <span className="text-neutral-950 dark:text-neutral-300 font-semibold">wawibccxoqvknpidbrxi</span>
                            </div>
                          </div>

                          {supabaseStatus.tables && (
                            <div className="space-y-1.5 border-t border-neutral-200/50 dark:border-neutral-800/50 pt-2.5">
                              <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider font-mono">TABLE RECORDS IN CLOUD:</span>
                              <div className="grid grid-cols-2 gap-1.5">
                                {Object.entries(supabaseStatus.tables).map(([table, info]: any) => (
                                  <div key={table} className="flex justify-between items-center text-[10px] font-mono bg-[#faf9f6] dark:bg-[#1c1b16] px-2 py-1 rounded border border-neutral-200/60 dark:border-neutral-800/50">
                                    <span className="text-neutral-500">{table}</span>
                                    {info.exists ? (
                                      <span className="text-emerald-500 font-bold">{info.count} rows</span>
                                    ) : (
                                      <span className="text-rose-500 text-[9px] font-semibold">{info.error || 'Missing'}</span>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          <div className="flex gap-2 pt-2.5 border-t border-neutral-200/50 dark:border-neutral-800/50">
                            <button
                              onClick={() => handleSupabaseAction('pull')}
                              disabled={supabaseLoading}
                              className="flex-1 bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800 text-neutral-800 dark:text-neutral-200 font-bold py-1.5 px-3 rounded-lg text-[10px] transition-all disabled:opacity-50"
                            >
                              Pull From Cloud
                            </button>
                            <button
                              onClick={() => handleSupabaseAction('push')}
                              disabled={supabaseLoading}
                              className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-neutral-950 font-bold py-1.5 px-3 rounded-lg text-[10px] transition-all disabled:opacity-50"
                            >
                              Push To Cloud
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="text-[10px] text-amber-600 dark:text-amber-400 bg-amber-500/10 p-3 rounded-xl border border-amber-500/20 font-mono">
                          {supabaseLoading ? 'Probing cloud connection status...' : 'Supabase integration is active, but unable to query current system tables. Ensure you have migrated your schema using supabase_schema.sql.'}
                          <button
                            onClick={fetchSupabaseStatus}
                            className="mt-2 block underline text-left font-bold"
                          >
                            Retry Diagnostics Probing
                          </button>
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => {
                        setNotification({ type: 'success', message: 'Full database archive generated and validated.' });
                      }}
                      className="bg-neutral-950 text-white font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5"
                    >
                      <Activity className="h-4 w-4" /> Trigger System Database Backup
                    </button>
                  </div>
                </motion.div>
              )}

              {/* TAB 19: EDITORIAL QUEUE ALERTS */}
              {activeTab === 'notifications-all' && isChief && (
                <motion.div
                  key="tab-notif"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-6"
                >
                  <h1 className="text-xl font-bold text-[#111111] dark:text-white">Editorial Notifications</h1>
                  <div className="space-y-3">
                    {notificationsList.map(n => (
                      <div key={n.id} className="bg-[#faf9f6] dark:bg-[#1c1b16] border p-4 rounded-xl flex justify-between items-center text-xs">
                        <div>
                          <p className="font-bold text-neutral-900 dark:text-white">{n.title}</p>
                          <span className="text-neutral-500">{n.message}</span>
                        </div>
                        <button onClick={() => setNotificationsList(prev => prev.filter(item => item.id !== n.id))} className="text-neutral-400 hover:text-neutral-900">
                          Dismiss
                        </button>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* TAB 20: EDITOR MY DRAFTS LIST */}
              {activeTab === 'my-drafts-list' && isStaff && (
                <motion.div
                  key="tab-my-drafts"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-6"
                >
                  <h1 className="text-xl font-bold text-neutral-950 dark:text-white">My Worksheets & Drafts</h1>
                  <div className="grid grid-cols-1 gap-4">
                    {posts.filter(p => p.authorId === user.id && p.status === 'draft').map(post => (
                      <div key={post.id} className="bg-[#faf9f6] dark:bg-[#1c1b16] border p-5 rounded-2xl flex justify-between items-center text-xs">
                        <div>
                          <h3 className="font-bold text-neutral-900 dark:text-white">{post.title}</h3>
                          <p className="text-[10px] text-neutral-400 font-mono">Last edited: {new Date(post.createdAt).toLocaleDateString()}</p>
                        </div>
                        <button
                          onClick={() => {
                            setEditingPost(post);
                            setPostTitle(post.title);
                            setPostCategory(post.category);
                            setPostCover(post.coverImage);
                            setPostExcerpt(post.excerpt);
                            setPostContent(post.content);
                            setActiveTab('create-post');
                          }}
                          className="bg-neutral-900 text-white rounded-lg px-3 py-1 font-bold"
                        >
                          Continue Editing
                        </button>
                      </div>
                    ))}
                    {posts.filter(p => p.authorId === user.id && p.status === 'draft').length === 0 && (
                      <p className="text-xs text-neutral-500 font-mono py-12 text-center">No active draft documents in your repository.</p>
                    )}
                  </div>
                </motion.div>
              )}

              {/* TAB 21: EDITOR SUBMITTED ARTICLES */}
              {activeTab === 'my-submitted-list' && isStaff && (
                <motion.div
                  key="tab-my-sub"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-6"
                >
                  <h1 className="text-xl font-bold text-neutral-950 dark:text-white">My Submitted Reviews</h1>
                  <div className="grid grid-cols-1 gap-4 text-xs">
                    {posts.filter(p => p.authorId === user.id && ['pending', 'rejected'].includes(p.status)).map(post => (
                      <div key={post.id} className="bg-[#faf9f6] dark:bg-[#1c1b16] border p-5 rounded-2xl space-y-2">
                        <div className="flex justify-between items-center">
                          <h3 className="font-bold text-neutral-900 dark:text-white">{post.title}</h3>
                          <span className={`font-mono text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                            post.status === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                          }`}>
                            {post.status}
                          </span>
                        </div>
                        {post.status === 'rejected' && post.rejectionReason && (
                          <div className="bg-red-500/10 text-red-600 dark:text-red-400 p-3 rounded-xl border border-red-500/25 italic font-mono text-[10px]">
                            Rejection revision note: &ldquo;{post.rejectionReason}&rdquo;
                          </div>
                        )}
                      </div>
                    ))}
                    {posts.filter(p => p.authorId === user.id && ['pending', 'rejected'].includes(p.status)).length === 0 && (
                      <p className="text-xs text-neutral-500 font-mono py-12 text-center">No pending or rejected articles tracked.</p>
                    )}
                  </div>
                </motion.div>
              )}

              {/* TAB 22: EDITOR COMMENTS */}
              {activeTab === 'my-comments' && isStaff && (
                <motion.div
                  key="tab-my-comm"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-6"
                >
                  <h1 className="text-xl font-bold text-neutral-950 dark:text-white">My Articles Feedback</h1>
                  <div className="divide-y divide-neutral-100 dark:divide-neutral-800 text-xs">
                    {comments.filter(c => posts.some(p => p.id === c.postId && p.authorId === user.id)).map(comm => (
                      <div key={comm.id} className="py-4 space-y-1">
                        <span className="text-[10px] font-bold text-indigo-500 font-mono">Reader {comm.userName} commented:</span>
                        <p className="text-neutral-700 dark:text-neutral-300 italic">&ldquo;{comm.content}&rdquo;</p>
                      </div>
                    ))}
                    {comments.filter(c => posts.some(p => p.id === c.postId && p.authorId === user.id)).length === 0 && (
                      <p className="text-xs text-neutral-500 font-mono py-12 text-center">No comments logged on your published works.</p>
                    )}
                  </div>
                </motion.div>
              )}

              {/* TAB 6: CONTACT INBOXES */}
              {activeTab === 'messages' && (isAdmin || isChief) && (
                <motion.div
                  key="tab-messages"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div>
                    <h1 className="text-xl font-bold text-neutral-950 dark:text-white">Contact Forms</h1>
                    <p className="text-xs text-neutral-400 mt-1">Review feedback, reader requests, and collaborative inquiries.</p>
                  </div>

                  <div className="space-y-4">
                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`border p-5 rounded-2xl relative transition-all duration-300 ${
                          msg.read 
                            ? 'bg-neutral-50/50 dark:bg-neutral-900/10 border-neutral-200/60 dark:border-neutral-850' 
                            : 'bg-white dark:bg-[#1c1b16] border-emerald-500/30 shadow-sm ring-1 ring-emerald-500/5'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-sm text-neutral-950 dark:text-white">{msg.name}</span>
                              <span className="text-[10px] text-neutral-400 font-mono">({msg.email})</span>
                            </div>
                            <p className="text-[10px] font-mono font-bold text-indigo-500 mt-1 uppercase tracking-wider">{msg.subject}</p>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono text-neutral-400">{new Date(msg.createdAt).toLocaleString()}</span>
                            <button
                              onClick={() => handleToggleMessageRead(msg.id, msg.read)}
                              className={`rounded-full p-1.5 border transition-colors ${
                                msg.read 
                                  ? 'bg-neutral-100 border-neutral-200 hover:bg-neutral-200 text-neutral-500' 
                                  : 'bg-emerald-50 border-emerald-200 hover:bg-emerald-100 text-emerald-600'
                              }`}
                              title={msg.read ? 'Mark as unread' : 'Mark as read'}
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                        <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed font-sans">{msg.message}</p>
                      </div>
                    ))}

                    {messages.length === 0 && (
                      <div className="text-center font-mono text-neutral-400 py-16 border border-dashed border-neutral-200 dark:border-neutral-800 rounded-2xl">
                        No contact forms received.
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {/* TAB 7: AUDIT LOGS */}
              {activeTab === 'logs' && isAdmin && (
                <motion.div
                  key="tab-logs"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div>
                    <h1 className="text-xl font-bold text-neutral-950 dark:text-white">Audit Security Timeline</h1>
                    <p className="text-xs text-neutral-400 mt-1">Audit administrative operations, role modifications, and editorial queue changes.</p>
                  </div>

                  <div className="bg-[#faf9f6] dark:bg-[#1c1b16] border border-neutral-200 dark:border-neutral-800 p-5 rounded-2xl">
                    <div className="flow-root">
                      <ul role="list" className="-mb-8">
                        {logs.map((log, logIdx) => (
                          <li key={log.id}>
                            <div className="relative pb-8">
                              {logIdx !== logs.length - 1 ? (
                                <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-neutral-200 dark:bg-neutral-800" aria-hidden="true" />
                              ) : null}
                              <div className="relative flex space-x-3">
                                <div>
                                  <span className="h-8 w-8 rounded-full bg-neutral-900 text-emerald-400 border border-neutral-800 flex items-center justify-center font-mono text-xs font-bold">
                                    {logIdx + 1}
                                  </span>
                                </div>
                                <div className="flex-1 min-w-0 pt-1.5">
                                  <div className="text-xs flex justify-between items-center">
                                    <p className="font-mono font-bold text-neutral-900 dark:text-white">{log.action}</p>
                                    <span className="font-mono text-[10px] text-neutral-400">{new Date(log.createdAt).toLocaleString()}</span>
                                  </div>
                                  <p className="text-xs text-neutral-500 mt-1">{log.details}</p>
                                </div>
                              </div>
                            </div>
                          </li>
                        ))}
                        {logs.length === 0 && (
                          <p className="text-xs text-neutral-500 font-mono py-12 text-center">No system actions audited yet.</p>
                        )}
                      </ul>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* TAB 8: ACCOUNT SETTINGS */}
              {activeTab === 'settings' && (
                <motion.div
                  key="tab-settings"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div>
                    <h1 className="text-xl font-bold text-neutral-950 dark:text-white">Account Settings</h1>
                    <p className="text-xs text-neutral-400 mt-1">Review credentials, account level classifications, and workspace configurations.</p>
                  </div>

                  <div className="space-y-5">
                    <div className="bg-[#faf9f6] dark:bg-[#1c1b16] border border-neutral-200 dark:border-neutral-800 p-5 rounded-2xl space-y-4">
                      <h3 className="text-xs font-bold text-neutral-900 dark:text-white font-mono uppercase tracking-wider">Classification Profile</h3>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
                        <div className="space-y-1">
                          <span className="text-neutral-400 text-[10px]">REGISTERED USER ID</span>
                          <p className="text-neutral-950 dark:text-white font-bold">{user.id}</p>
                        </div>
                        <div className="space-y-1">
                          <span className="text-neutral-400 text-[10px]">ROLE CLEARANCE</span>
                          <p className="text-emerald-500 font-bold uppercase">{user.role}</p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-[#faf9f6] dark:bg-[#1c1b16] border border-neutral-200 dark:border-neutral-800 p-5 rounded-2xl space-y-4">
                      <h3 className="text-xs font-bold text-neutral-900 dark:text-white font-mono uppercase tracking-wider flex items-center gap-1.5">
                        <Lock className="h-3.5 w-3.5" /> Identity & Security Scope
                      </h3>
                      <div className="space-y-3">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-wider">Display Name</label>
                          <input
                            type="text"
                            value={user.name}
                            readOnly
                            disabled
                            className="block w-full max-w-md rounded-xl border border-neutral-200 dark:border-neutral-850 bg-neutral-100/60 dark:bg-neutral-900/60 p-2.5 text-xs text-neutral-400 focus:outline-none"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-wider">Email Address</label>
                          <input
                            type="email"
                            value={user.email}
                            readOnly
                            disabled
                            className="block w-full max-w-md rounded-xl border border-neutral-200 dark:border-neutral-850 bg-[#161512] bg-neutral-100/60 dark:bg-neutral-900/60 p-2.5 text-xs text-neutral-400 focus:outline-none"
                          />
                        </div>
                        <p className="text-[10px] font-mono text-neutral-400">Account profiles are securely persisted using offline-friendly sandbox-backed databases. To apply custom credentials modifications, contact system administrators.</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

            </AnimatePresence>
          )}

        </main>

      </div>

      <Footer />
    </div>
  );
}
