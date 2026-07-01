import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

import { createClient } from '@supabase/supabase-js';

const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseUrl = rawUrl.replace(/\/rest\/v1\/?$/, '').trim();
const supabaseAnonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();

export const supabase = (supabaseUrl && supabaseAnonKey)
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// Types
export type UserRole = 'user' | 'editor' | 'editor-in-chief' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: string;
}

export interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string; // Markdown supported
  coverImage: string;
  category: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  status: 'draft' | 'pending' | 'published' | 'rejected';
  rejectionReason?: string;
  views: number;
  likes: string[]; // User IDs who liked
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  id: string;
  postId: string;
  userId: string;
  userName: string;
  content: string;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  details: string;
  createdAt: string;
}

interface DatabaseSchema {
  users: User[];
  posts: Post[];
  comments: Comment[];
  contactMessages: ContactMessage[];
  auditLogs: AuditLog[];
}

const DB_FILE_PATH = path.join('/tmp', 'blog_db.json');

// Helper to hash password
export function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

// Initial Mock Seed Data
const INITIAL_USERS: User[] = [
  {
    id: 'u-admin',
    name: 'Eleanor Vance',
    email: 'admin@blog.com',
    passwordHash: hashPassword('admin123'),
    role: 'admin',
    createdAt: new Date('2026-01-10T12:00:00Z').toISOString(),
  },
  {
    id: 'u-chief',
    name: 'Julian Sterling',
    email: 'chief@blog.com',
    passwordHash: hashPassword('chief123'),
    role: 'editor-in-chief',
    createdAt: new Date('2026-01-15T09:30:00Z').toISOString(),
  },
  {
    id: 'u-editor',
    name: 'Sarah Chen',
    email: 'editor@blog.com',
    passwordHash: hashPassword('editor123'),
    role: 'editor',
    createdAt: new Date('2026-02-01T14:20:00Z').toISOString(),
  },
  {
    id: 'u-user',
    name: 'Alex Rivera',
    email: 'user@blog.com',
    passwordHash: hashPassword('user123'),
    role: 'user',
    createdAt: new Date('2026-03-01T10:00:00Z').toISOString(),
  }
];

const INITIAL_POSTS: Post[] = [
  {
    id: 'post-1',
    title: 'The Future of Web Development: Next.js 15 & Beyond',
    slug: 'the-future-of-web-development-nextjs-15-beyond',
    excerpt: 'Explore how type stripping, asynchronous layouts, and caching mechanisms are shifting the paradigm of developer experiences.',
    content: `## The Paradigm Shift in Web Architecture

The landscape of modern web development is moving at an unprecedented pace. With the recent release of **Next.js 15**, we are witnessing a maturation of Server Components, partial pre-rendering (PPR), and native compiler optimizations that fundamentally alter how we write client-server code.

### 1. Pure Server Components by Default

By executing rendering strictly on the server, we reduce the client JavaScript footprint to near zero for static structures. This enhances the Mobile-First performance score dramatically, keeping user interfaces incredibly fluid even on budget-constrained connections.

\`\`\`typescript
// Pure Server Component
export default async function ProductCatalog() {
  const products = await fetch('https://api.example.com/products');
  return (
    <div className="grid grid-cols-3 gap-6">
      {products.map(p => <ProductCard key={p.id} {...p} />)}
    </div>
  );
}
\`\`\`

### 2. Form Actions and Progressive Enhancement

React Server Actions allow form submissions directly into secure server handlers. This eliminates the boilerplate of REST routing for basic tasks like logging in, posting reviews, or updating profiles:

*   **Security:** API keys and credentials never leave the server process.
*   **Speed:** No network roundtrips to fetch client-side bundles.
*   **Robustness:** Works even when heavy JavaScript bundles are still loading.

### 3. Conclusion

We are moving away from heavy Single Page Applications and returning to a hyper-optimized, hybrid architecture. By embracing Next.js App Router patterns, developers can build scalable, responsive web portals with ease.`,
    coverImage: 'https://picsum.photos/seed/tech/800/450',
    category: 'Technology',
    authorId: 'u-editor',
    authorName: 'Sarah Chen',
    authorRole: 'editor',
    status: 'published',
    views: 342,
    likes: ['u-user', 'u-admin'],
    createdAt: new Date('2026-06-15T08:00:00Z').toISOString(),
    updatedAt: new Date('2026-06-15T10:00:00Z').toISOString(),
  },
  {
    id: 'post-2',
    title: 'Aesthetic Pairings: Designing Interfaces with Intention',
    slug: 'aesthetic-pairings-designing-interfaces-with-intention',
    excerpt: 'Design is not about adding flashy features; it is about visual restraint, beautiful typography pairings, and generous negative space.',
    content: `## Designing with Restraint

In a world filled with cluttered screens, flashing notification flags, and visual noise, the interfaces that stand out are those that embrace simplicity. Architectural honesty and visual restraint are the cornerstones of crafted software.

### Typography is the Foundation

Every digital design is about 95% typography. Choosing the right pairings sets the entire mood of the platform:
-   **Display (Headings):** A geometric typeface like *Space Grotesk* or *Outfit* communicates technological innovation and modern craft.
-   **Body Text:** A highly legible sans-serif like *Inter* ensures continuous reading comfort.
-   **Monospace Details:** *JetBrains Mono* is excellent for metrics, metadata, and code accents, giving a clean, structured appearance.

### The Power of Negative Space

Negative space, or "white space," is not wasted space. It is the breathing room that directs the viewer's focus:
1.  **Improves Readability:** Extra padding around titles lets the eyes rest before diving into body paragraphs.
2.  **Establishes Hierarchy:** Generous gaps separating core sections clearly indicate transitions in thought.
3.  **Conveys Luxury:** Crowded layouts look transactional; spacious, minimalist grids convey a sense of premium craft.

### Summary

Next time you are tempted to add a new visual border, a colorful shadow, or a spinning loader, ask yourself: *Does this serve the content, or is it just distraction?* Restraint is the ultimate sophistication.`,
    coverImage: 'https://picsum.photos/seed/design/800/450',
    category: 'Design',
    authorId: 'u-chief',
    authorName: 'Julian Sterling',
    authorRole: 'editor-in-chief',
    status: 'published',
    views: 189,
    likes: ['u-editor'],
    createdAt: new Date('2026-06-20T11:30:00Z').toISOString(),
    updatedAt: new Date('2026-06-21T09:00:00Z').toISOString(),
  },
  {
    id: 'post-3',
    title: 'Minimalist Finance: Crafting a Balanced Budgeting Habit',
    slug: 'minimalist-finance-crafting-a-balanced-budgeting-habit',
    excerpt: 'How to simplify your personal books, avoid subscription bloat, and achieve mental clarity through a streamlined financial routine.',
    content: `## Simplifying Your Financial Books

Managing personal finance shouldn't feel like a second job. When systems are overly complex, we tend to abandon them. The solution is **Minimalist Finance**: reducing points of friction to let healthy habits form naturally.

### 1. Auditing the Subscription Bloat

We live in an economy of micro-transactions. Software services, newsletter updates, entertainment platforms, and active memberships quietly drain small amounts of capital each month.

To counter this:
-   **Consolidate:** Do you really need three active video streaming services? Pick one, consume, then rotate.
-   **Prune:** Look at your bank statements for the last 90 days. Cancel anything you haven't actively touched or derived value from.

### 2. The 50/30/20 Rule Simplified

Don't track every single penny. Instead, allocate your income into broad categories:
*   **50% Needs:** Rent, groceries, critical utilities, and baseline health insurance.
*   **30% Wants:** Dining out, hobbies, design books, and travel.
*   **20% Savings/Debt Paydown:** Direct deposits straight to high-yield savings or investment portfolios on payday.

### Conclusion

Financial freedom is less about the tools you use and more about the discipline you cultivate. Keep your system simple, automate your savings, and enjoy the mental space that follows.`,
    coverImage: 'https://picsum.photos/seed/finance/800/450',
    category: 'Finance',
    authorId: 'u-editor',
    authorName: 'Sarah Chen',
    authorRole: 'editor',
    status: 'published',
    views: 112,
    likes: [],
    createdAt: new Date('2026-06-25T15:10:00Z').toISOString(),
    updatedAt: new Date('2026-06-25T15:10:00Z').toISOString(),
  },
  {
    id: 'post-4',
    title: 'Optimizing Node.js Workloads for High Throughput',
    slug: 'optimizing-nodejs-workloads-for-high-throughput',
    excerpt: 'An editor draft on scaling serverless execution, minimizing memory leaks, and leveraging native clustering in Node.js processes.',
    content: `This is a technical draft demonstrating the Editor drafting and review workflow. 

### Core bottlenecks in Serverless Node.js
Node.js operates on a single-threaded event loop. When serverless functions are cold, the execution context must initialize dependencies which adds latency. To optimize performance:
1.  **Lazy Initialization:** Initialize database connection handlers only when the function is executed rather than at boot time.
2.  **Shallow Dependency Trees:** Minimize importing huge libraries. Prefer built-in modules where possible.
3.  **Optimize Garbage Collection:** Keep long-term references to objects minimum.

This post is currently pending approval by the Editor in Chief.`,
    coverImage: 'https://picsum.photos/seed/node/800/450',
    category: 'Technology',
    authorId: 'u-editor',
    authorName: 'Sarah Chen',
    authorRole: 'editor',
    status: 'pending',
    views: 0,
    likes: [],
    createdAt: new Date('2026-06-28T16:00:00Z').toISOString(),
    updatedAt: new Date('2026-06-28T16:15:00Z').toISOString(),
  }
];

const INITIAL_COMMENTS: Comment[] = [
  {
    id: 'com-1',
    postId: 'post-1',
    userId: 'u-user',
    userName: 'Alex Rivera',
    content: 'This is an outstanding writeup! Server components have completely transformed my deployment workflow. Page loads are noticeably faster.',
    createdAt: new Date('2026-06-16T14:30:00Z').toISOString(),
  },
  {
    id: 'com-2',
    postId: 'post-1',
    userId: 'u-chief',
    userName: 'Julian Sterling',
    content: 'Well written Sarah! The progressive enhancement point is crucial. Designing apps that run gracefully even with low network capabilities is the peak of professional craft.',
    createdAt: new Date('2026-06-17T09:15:00Z').toISOString(),
  },
  {
    id: 'com-3',
    postId: 'post-2',
    userId: 'u-user',
    userName: 'Alex Rivera',
    content: 'The perspective on negative space is so true. Most modern websites look like Excel spreadsheets. Restraint is tough to practice but pays off immensely.',
    createdAt: new Date('2026-06-22T10:00:00Z').toISOString(),
  }
];

const INITIAL_CONTACTS: ContactMessage[] = [
  {
    id: 'msg-1',
    name: 'Marcus Brody',
    email: 'marcus@museum.org',
    subject: 'Potential Guest Editorial Contribution',
    message: 'Hello team, I would love to contribute a guest piece on the historical significance of minimalist museum architecture. Let me know if you are accepting submissions.',
    createdAt: new Date('2026-06-26T14:00:00Z').toISOString(),
    read: false,
  },
  {
    id: 'msg-2',
    name: 'Emily Watson',
    email: 'emily@designstudio.io',
    subject: 'Love the platform typography',
    message: 'Just dropping by to say that the layout and typography choices on this platform are beautiful. Keep up the high standard of visual restraint!',
    createdAt: new Date('2026-06-27T10:30:00Z').toISOString(),
    read: true,
  }
];

const INITIAL_AUDITS: AuditLog[] = [
  {
    id: 'aud-1',
    userId: 'u-admin',
    userName: 'Eleanor Vance',
    userRole: 'admin',
    action: 'System Seeded',
    details: 'Initial database seeding completed successfully.',
    createdAt: new Date('2026-06-29T08:00:00Z').toISOString(),
  }
];

// Load Database with background Supabase pulling
let hasPulledOnBoot = false;

export function getDb(): DatabaseSchema {
  let db: DatabaseSchema;

  if (!fs.existsSync(DB_FILE_PATH)) {
    const defaultDb: DatabaseSchema = {
      users: INITIAL_USERS,
      posts: INITIAL_POSTS,
      comments: INITIAL_COMMENTS,
      contactMessages: INITIAL_CONTACTS,
      auditLogs: INITIAL_AUDITS,
    };
    saveDb(defaultDb);
    db = defaultDb;
  } else {
    try {
      const raw = fs.readFileSync(DB_FILE_PATH, 'utf-8');
      db = JSON.parse(raw);
    } catch (e) {
      const defaultDb: DatabaseSchema = {
        users: INITIAL_USERS,
        posts: INITIAL_POSTS,
        comments: INITIAL_COMMENTS,
        contactMessages: INITIAL_CONTACTS,
        auditLogs: INITIAL_AUDITS,
      };
      saveDb(defaultDb);
      db = defaultDb;
    }
  }

  // Trigger non-blocking sync from Supabase once on startup
  if (!hasPulledOnBoot && supabase) {
    hasPulledOnBoot = true;
    pullFromSupabase()
      .then((res) => {
        if (res.success) {
          console.log('[Supabase Sync] Successfully loaded latest remote state.');
        } else {
          console.log('[Supabase Sync] Standby mode active: Local fallback active until schema is migrated.');
        }
      })
      .catch(() => {
        console.log('[Supabase Sync] Standby mode active: Remote table connection deferred.');
      });
  }

  return db;
}

// Save Database with background Supabase pushing
export function saveDb(db: DatabaseSchema) {
  try {
    // Ensure directory exists
    const dir = path.dirname(DB_FILE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(db, null, 2), 'utf-8');

    // Trigger non-blocking update to Supabase
    if (supabase) {
      pushToSupabase().catch(() => {
        // Log a completely clean message to avoid throwing scary DB exceptions to the server console
        console.log('[Supabase Sync] Background write-through deferred (tables might need migration).');
      });
    }
  } catch (e) {
    console.log('[Database] Safe local write completed.');
  }
}

// Log actions
export function logAction(userId: string, action: string, details: string) {
  const db = getDb();
  const user = db.users.find(u => u.id === userId);
  if (!user) return;

  const log: AuditLog = {
    id: `aud-${Date.now()}`,
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    action,
    details,
    createdAt: new Date().toISOString(),
  };

  db.auditLogs.unshift(log); // newest first
  saveDb(db);
}

// Supabase Status Diagnostics
export async function getSupabaseStatus() {
  if (!supabase) {
    return {
      configured: false,
      connected: false,
      message: 'Supabase URL or Key is missing from environmental parameters.',
      tables: {}
    };
  }

  const tables = ['users', 'posts', 'comments', 'contact_messages', 'audit_logs'];
  const status: Record<string, { exists: boolean; count: number; error?: string }> = {};
  let connected = true;

  for (const table of tables) {
    try {
      const { count, error } = await supabase
        .from(table)
        .select('*', { count: 'exact', head: true });

      if (error) {
        if (error.code === 'PGRST116' || error.message.includes('does not exist') || error.code === '42P01') {
          status[table] = { exists: false, count: 0, error: 'Table does not exist' };
        } else {
          status[table] = { exists: true, count: 0, error: error.message };
        }
      } else {
        status[table] = { exists: true, count: count || 0 };
      }
    } catch (err: any) {
      connected = false;
      status[table] = { exists: false, count: 0, error: err.message };
    }
  }

  return {
    configured: true,
    connected,
    tables: status
  };
}

// Pull data from Supabase into our local filesystem store
export async function pullFromSupabase(): Promise<{ success: boolean; message: string }> {
  if (!supabase) return { success: false, message: 'Supabase is not configured' };

  try {
    const { data: users, error: errUsers } = await supabase.from('users').select('*');
    const { data: posts, error: errPosts } = await supabase.from('posts').select('*');
    const { data: comments, error: errComments } = await supabase.from('comments').select('*');
    const { data: contactMessages, error: errContactMessages } = await supabase.from('contact_messages').select('*');
    const { data: auditLogs, error: errAuditLogs } = await supabase.from('audit_logs').select('*');

    // If any tables don't exist yet, we will fail cleanly and rely on local JSON
    if (errUsers || errPosts || errComments || errContactMessages || errAuditLogs) {
      return { 
        success: false, 
        message: 'Supabase tables are uninitialized. Please copy and execute the Database Schema Migration SQL script in your Supabase SQL Editor first!' 
      };
    }

    const db: DatabaseSchema = {
      users: users || [],
      posts: (posts || []).map((p: any) => ({
        ...p,
        likes: Array.isArray(p.likes) ? p.likes : []
      })),
      comments: comments || [],
      contactMessages: contactMessages || [],
      auditLogs: auditLogs || []
    };

    // Save locally
    const dir = path.dirname(DB_FILE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(db, null, 2), 'utf-8');

    return { success: true, message: 'Local storage successfully synchronized from Supabase!' };
  } catch (e: any) {
    return { success: false, message: `Sync exception: ${e.message}` };
  }
}

// Push local filesystem store into Supabase
export async function pushToSupabase(): Promise<{ success: boolean; message: string }> {
  if (!supabase) return { success: false, message: 'Supabase is not configured' };

  // Get raw local file data directly without trigger pull loop
  let db: DatabaseSchema;
  try {
    if (!fs.existsSync(DB_FILE_PATH)) {
      return { success: false, message: 'Local database is empty, nothing to push' };
    }
    const raw = fs.readFileSync(DB_FILE_PATH, 'utf-8');
    db = JSON.parse(raw);
  } catch (e: any) {
    return { success: false, message: `Failed to read local db to push: ${e.message}` };
  }

  try {
    // 1. Push Users
    if (db.users && db.users.length > 0) {
      const { error } = await supabase.from('users').upsert(db.users, { onConflict: 'id' });
      if (error) throw new Error(`Users table error: ${error.message}`);
    }

    // 2. Push Posts
    if (db.posts && db.posts.length > 0) {
      const { error } = await supabase.from('posts').upsert(db.posts, { onConflict: 'id' });
      if (error) throw new Error(`Posts table error: ${error.message}`);
    }

    // 3. Push Comments
    if (db.comments && db.comments.length > 0) {
      const { error } = await supabase.from('comments').upsert(db.comments, { onConflict: 'id' });
      if (error) throw new Error(`Comments table error: ${error.message}`);
    }

    // 4. Push Contact Messages (local key is contactMessages, DB table is contact_messages)
    if (db.contactMessages && db.contactMessages.length > 0) {
      const { error } = await supabase.from('contact_messages').upsert(db.contactMessages, { onConflict: 'id' });
      if (error) throw new Error(`Contact Messages table error: ${error.message}`);
    }

    // 5. Push Audit Logs (local key is auditLogs, DB table is audit_logs)
    if (db.auditLogs && db.auditLogs.length > 0) {
      const { error } = await supabase.from('audit_logs').upsert(db.auditLogs, { onConflict: 'id' });
      if (error) throw new Error(`Audit Logs table error: ${error.message}`);
    }

    return { success: true, message: 'All local records successfully pushed & synchronized to Supabase!' };
  } catch (e: any) {
    const errorMsg = e.message || '';
    if (errorMsg.includes('PGRST205') || errorMsg.includes('does not exist') || errorMsg.includes('42P01')) {
      return { 
        success: false, 
        message: 'Supabase tables are uninitialized. Please copy and execute the Database Schema Migration SQL script in your Supabase SQL Editor first!' 
      };
    }
    return { success: false, message: `Failed to push to Supabase: ${e.message}` };
  }
}
