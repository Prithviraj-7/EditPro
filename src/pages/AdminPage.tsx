import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import {
  Edit3,
  FileText,
  FolderKanban,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Monitor,
  Plus,
  Smartphone,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  AdPlacementConfig,
  AdminAuthStatus,
  ContactSubmission,
  ContentPost,
  PortfolioProject,
  PostKind,
  ProjectCategory,
  ResourceCategory,
  SubmissionStatus,
  VisualVariant,
} from '../../shared/types';
import { PROJECT_CATEGORY_LABELS, RESOURCE_CATEGORIES } from '../config/routes';
import { api } from '../lib/api';

interface AdminPageProps {
  projects: PortfolioProject[];
  posts: ContentPost[];
  ads: AdPlacementConfig[];
  onRefreshData: () => Promise<void>;
  onToast: (message: string) => void;
}

type AdminTab = 'overview' | 'projects' | 'posts' | 'ads' | 'submissions';

const VISUAL_OPTIONS: { value: VisualVariant; label: string }[] = [
  { value: 'image', label: 'Image / Uploaded Preview' },
  { value: 'timeline', label: 'Timeline Visual' },
  { value: 'thumbnail-frame', label: 'Thumbnail Grid Visual' },
  { value: 'ugc-storyboard', label: 'UGC Storyboard Visual' },
  { value: 'motion-grid', label: 'Social Grid Visual' },
];

export function AdminPage({
  projects,
  posts,
  ads,
  onRefreshData,
  onToast,
}: AdminPageProps) {
  const [auth, setAuth] = useState<AdminAuthStatus | null>(null);
  const [authError, setAuthError] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [submissions, setSubmissions] = useState<ContactSubmission[]>([]);
  const [loadingSubs, setLoadingSubs] = useState(false);

  // Project editor drawer
  const [editingProject, setEditingProject] = useState<Partial<PortfolioProject> | null>(null);
  const [deliverablesText, setDeliverablesText] = useState('');
  const [toolsText, setToolsText] = useState('');
  const [uploadingImg, setUploadingImg] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Post editor drawer
  const [editingPost, setEditingPost] = useState<Partial<ContentPost> | null>(null);
  const [postBodyText, setPostBodyText] = useState('');

  // Ad placement zone key drafts
  const [slotDrafts, setSlotDrafts] = useState<Record<string, string>>({});

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api
      .authStatus()
      .then((status) => setAuth(status))
      .catch(() => setAuth({ configured: true, envControlled: false, authenticated: false }));
  }, []);

  useEffect(() => {
    if (auth?.authenticated) {
      setLoadingSubs(true);
      api
        .getSubmissions()
        .then((rows) => setSubmissions(rows))
        .catch(() => setSubmissions([]))
        .finally(() => setLoadingSubs(false));
    }
  }, [auth?.authenticated]);

  const handleSetup = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (password.length < 8) {
      setAuthError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthBusy(true);
    try {
      const status = await api.setupAdmin(password);
      setAuth(status);
      setPassword('');
      setConfirmPassword('');
      onToast('Admin password configured. Signed in securely.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to save admin password.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      const status = await api.loginAdmin(password);
      setAuth(status);
      setPassword('');
      onToast('Signed in to EditPro Admin.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Invalid password.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    await api.logoutAdmin();
    setAuth((prev) => (prev ? { ...prev, authenticated: false } : prev));
    setSubmissions([]);
    onToast('Signed out.');
  };

  const openNewProject = () => {
    setEditingProject({
      title: '',
      category: 'video-editing',
      shortDescription: '',
      challenge: '',
      approach: '',
      outcome: '',
      clientLabel: 'Independent Client',
      year: String(new Date().getFullYear()),
      durationOrFormat: '4K · Master Edit',
      imageUrl: '',
      visualVariant: 'timeline',
      externalUrl: '',
      featured: false,
    });
    setDeliverablesText('Final Master Cut\nSocial Teaser');
    setToolsText('DaVinci Resolve\nPremiere Pro');
  };

  const openEditProject = (p: PortfolioProject) => {
    setEditingProject({ ...p });
    setDeliverablesText(p.deliverables.join('\n'));
    setToolsText(p.tools.join('\n'));
  };

  const handleImageFile = async (e: ChangeEvent<HTMLInputElement>, target: 'project' | 'post') => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      onToast('Upload a PNG, JPEG, or WebP image.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      onToast('Image must be smaller than 2 MB.');
      return;
    }
    setUploadingImg(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read image file.'));
        reader.readAsDataURL(file);
      });
      const res = await api.uploadImage(dataUrl);
      if (target === 'project') {
        setEditingProject((prev) =>
          prev ? { ...prev, imageUrl: res.url, visualVariant: 'image' } : prev,
        );
      } else {
        setEditingPost((prev) =>
          prev ? { ...prev, imageUrl: res.url, visualVariant: 'image' } : prev,
        );
      }
      onToast('Image uploaded securely.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploadingImg(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const saveProject = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;
    setSaving(true);
    try {
      const payload: Partial<PortfolioProject> = {
        ...editingProject,
        deliverables: deliverablesText.split('\n').map((s) => s.trim()).filter(Boolean),
        tools: toolsText.split('\n').map((s) => s.trim()).filter(Boolean),
      };
      if (editingProject.id) {
        await api.updateProject(editingProject.id, payload);
        onToast('Portfolio project updated.');
      } else {
        await api.createProject(payload);
        onToast('Portfolio project added.');
      }
      setEditingProject(null);
      await onRefreshData();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Could not save project.');
    } finally {
      setSaving(false);
    }
  };

  const removeProject = async (id: string) => {
    try {
      await api.deleteProject(id);
      setConfirmDeleteId(null);
      await onRefreshData();
      onToast('Project removed.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Could not delete project.');
    }
  };

  const openNewPost = () => {
    setEditingPost({
      title: '',
      kind: 'resource',
      category: 'Video Editing Tips',
      summary: '',
      readTime: '4 min read',
      imageUrl: '',
      visualVariant: 'timeline',
      featured: false,
      publishedAt: new Date().toISOString().slice(0, 10),
    });
    setPostBodyText('');
  };

  const openEditPost = (post: ContentPost) => {
    setEditingPost({ ...post });
    setPostBodyText(post.body.join('\n\n'));
  };

  const savePost = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingPost) return;
    setSaving(true);
    try {
      const paragraphs = postBodyText
        .split(/\n{2,}/)
        .map((s) => s.trim())
        .filter(Boolean);
      const payload: Partial<ContentPost> = {
        ...editingPost,
        body: paragraphs.length > 0 ? paragraphs : ['Content ready for updates.'],
      };
      if (editingPost.id) {
        await api.updatePost(editingPost.id, payload);
        onToast('Post updated.');
      } else {
        await api.createPost(payload);
        onToast('Post published.');
      }
      setEditingPost(null);
      await onRefreshData();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Could not save post.');
    } finally {
      setSaving(false);
    }
  };

  const removePost = async (id: string) => {
    try {
      await api.deletePost(id);
      setConfirmDeleteId(null);
      await onRefreshData();
      onToast('Post removed.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Could not delete post.');
    }
  };

  const toggleAdField = async (
    slot: AdPlacementConfig,
    field: 'enabled' | 'desktopVisible' | 'mobileVisible',
  ) => {
    try {
      await api.updateAdPlacement(slot.id, { [field]: !slot[field] });
      await onRefreshData();
      onToast(`Updated ${slot.label}.`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Could not update ad placement.');
    }
  };

  const saveAdSlotKey = async (slot: AdPlacementConfig) => {
    const nextKey = (slotDrafts[slot.id] ?? slot.slotKey).trim();
    try {
      await api.updateAdPlacement(slot.id, { slotKey: nextKey });
      await onRefreshData();
      onToast(`Saved placement key for ${slot.label}.`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Could not save placement key.');
    }
  };

  const updateSubmission = async (id: string, status: SubmissionStatus) => {
    try {
      const updated = await api.updateSubmissionStatus(id, status);
      setSubmissions((prev) => prev.map((s) => (s.id === id ? updated : s)));
      onToast(`Marked inquiry as ${status}.`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const deleteSub = async (id: string) => {
    try {
      await api.deleteSubmission(id);
      setSubmissions((prev) => prev.filter((s) => s.id !== id));
      setConfirmDeleteId(null);
      onToast('Inquiry deleted.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  // Auth loading state
  if (!auth) {
    return (
      <div className="mx-auto max-w-md px-5 py-24 text-center text-sm text-[#94A3B8]">
        Checking admin session...
      </div>
    );
  }

  // First-run setup or Sign-In screen
  if (!auth.authenticated) {
    return (
      <div className="mx-auto max-w-md px-5 py-20">
        <div className="rounded-2xl border border-[#232736] bg-[#0E0F14] p-7 sm:p-8">
          <Lock className="h-6 w-6 text-[#8B5CF6]" aria-hidden="true" />
          <h1 className="mt-4 font-display text-2xl font-bold tracking-tight text-white">
            {auth.configured ? 'Admin Sign In' : 'Claim Admin Access'}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
            {auth.configured
              ? 'Enter your EditPro admin password to manage portfolio projects, articles, ad slots, and contact submissions.'
              : 'No admin password is set yet. Create a strong password (8+ characters) to lock this dashboard. Setting ADMIN_PASSCODE in Settings overrides it later.'}
          </p>

          {authError && (
            <div
              role="alert"
              className="mt-5 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-sm text-red-200"
            >
              {authError}
            </div>
          )}

          <form onSubmit={auth.configured ? handleLogin : handleSetup} className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="admin-password" className="block text-sm font-medium text-[#CBD5E1]">
                {auth.configured ? 'Admin Password' : 'New Admin Password'}
              </label>
              <input
                id="admin-password"
                type="password"
                required
                minLength={auth.configured ? 1 : 8}
                autoComplete={auth.configured ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-[#232736] bg-[#08090D] px-3.5 py-2.5 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
              />
            </div>

            {!auth.configured && (
              <div className="space-y-1.5">
                <label htmlFor="admin-password-confirm" className="block text-sm font-medium text-[#CBD5E1]">
                  Confirm Password
                </label>
                <input
                  id="admin-password-confirm"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-lg border border-[#232736] bg-[#08090D] px-3.5 py-2.5 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="w-full rounded-lg bg-[#8B5CF6] py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#7C3AED] disabled:opacity-60 cursor-pointer"
            >
              {authBusy
                ? 'Verifying...'
                : auth.configured
                  ? 'Sign In'
                  : 'Create Password & Sign In'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const navItems: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'projects', label: 'Portfolio Projects', icon: FolderKanban },
    { id: 'posts', label: 'Resources & Blog', icon: FileText },
    { id: 'ads', label: 'Ad Placements', icon: Monitor },
    { id: 'submissions', label: 'Contact Inbox', icon: Mail },
  ];

  const activeAdsCount = ads.filter((a) => a.enabled).length;
  const unreadSubsCount = submissions.filter((s) => s.status === 'new').length;

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
      <div className="flex flex-col gap-4 border-b border-[#1E212B] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs text-[#38BDF8]">EditPro Admin Console</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            Content &amp; Site Management
          </h1>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 self-start rounded-lg border border-[#232736] px-4 py-2 text-sm text-[#CBD5E1] transition-colors hover:border-[#38BDF8]/50 hover:text-white cursor-pointer whitespace-nowrap"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3">
          <nav aria-label="Admin sections" className="flex gap-1.5 overflow-x-auto pb-2 lg:flex-col lg:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#8B5CF6]/16 text-white'
                      : 'text-[#94A3B8] hover:bg-white/[0.04] hover:text-white'
                  }`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#8B5CF6]' : ''}`} aria-hidden="true" />
                  <span>{item.label}</span>
                  {item.id === 'submissions' && unreadSubsCount > 0 && (
                    <span className="ml-auto font-mono text-xs text-[#38BDF8] tabular-nums">
                      {unreadSubsCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Workspace */}
        <div className="lg:col-span-9 min-w-0">
          {tab === 'overview' && (
            <div className="space-y-8">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: 'Portfolio Projects', value: projects.length },
                  { label: 'Resources & Articles', value: posts.length },
                  { label: 'Enabled Ad Slots', value: `${activeAdsCount} / ${ads.length}` },
                  { label: 'Unread Inquiries', value: unreadSubsCount },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-[#1E212B] bg-[#0E0F14] p-5"
                  >
                    <p className="text-xs text-[#94A3B8]">{stat.label}</p>
                    <p className="mt-2 font-mono text-2xl font-medium text-white tabular-nums">
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-[#1E212B] bg-[#0E0F14] p-6 space-y-3">
                <h2 className="font-display text-lg font-semibold text-white">Quick Actions</h2>
                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setTab('projects');
                      openNewProject();
                    }}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#8B5CF6] px-4 py-2 text-sm font-medium text-white hover:bg-[#7C3AED] cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Add Project</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTab('posts');
                      openNewPost();
                    }}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#232736] px-4 py-2 text-sm text-[#CBD5E1] hover:border-[#38BDF8]/50 hover:text-white cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>New Article / Resource</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('ads')}
                    className="rounded-lg border border-[#232736] px-4 py-2 text-sm text-[#CBD5E1] hover:border-[#38BDF8]/50 hover:text-white cursor-pointer whitespace-nowrap"
                  >
                    Manage Ad Slots
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === 'projects' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-xl font-semibold text-white">Portfolio Projects</h2>
                <button
                  type="button"
                  onClick={openNewProject}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#8B5CF6] px-4 py-2 text-sm font-medium text-white hover:bg-[#7C3AED] cursor-pointer whitespace-nowrap"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add Project</span>
                </button>
              </div>

              <div className="overflow-x-auto rounded-xl border border-[#1E212B] bg-[#0E0F14]">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#1E212B] text-xs text-[#94A3B8]">
                    <tr>
                      <th className="px-4 py-3 font-medium">Project</th>
                      <th className="px-4 py-3 font-medium">Category</th>
                      <th className="px-4 py-3 font-medium">Year</th>
                      <th className="px-4 py-3 font-medium">Featured</th>
                      <th className="px-4 py-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1E212B]">
                    {projects.map((p) => (
                      <tr key={p.id} className="hover:bg-white/[0.02]">
                        <td className="px-4 py-3 font-medium text-white">{p.title}</td>
                        <td className="px-4 py-3 text-[#94A3B8] whitespace-nowrap">
                          {PROJECT_CATEGORY_LABELS[p.category]}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-[#94A3B8] tabular-nums">
                          {p.year}
                        </td>
                        <td className="px-4 py-3 text-xs text-[#CBD5E1]">
                          {p.featured ? 'Yes' : 'No'}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          {confirmDeleteId === p.id ? (
                            <span className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => removeProject(p.id)}
                                className="text-xs font-medium text-red-400 hover:text-red-300 cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="text-xs text-[#94A3B8] hover:text-white cursor-pointer"
                              >
                                Cancel
                              </button>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => openEditProject(p)}
                                aria-label={`Edit ${p.title}`}
                                className="text-[#CBD5E1] hover:text-[#38BDF8] cursor-pointer"
                              >
                                <Edit3 className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(p.id)}
                                aria-label={`Delete ${p.title}`}
                                className="text-[#94A3B8] hover:text-red-400 cursor-pointer"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'posts' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-xl font-semibold text-white">Resources &amp; Blog Posts</h2>
                <button
                  type="button"
                  onClick={openNewPost}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#8B5CF6] px-4 py-2 text-sm font-medium text-white hover:bg-[#7C3AED] cursor-pointer whitespace-nowrap"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>New Post</span>
                </button>
              </div>

              <div className="overflow-x-auto rounded-xl border border-[#1E212B] bg-[#0E0F14]">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#1E212B] text-xs text-[#94A3B8]">
                    <tr>
                      <th className="px-4 py-3 font-medium">Title</th>
                      <th className="px-4 py-3 font-medium">Type</th>
                      <th className="px-4 py-3 font-medium">Topic</th>
                      <th className="px-4 py-3 font-medium">Published</th>
                      <th className="px-4 py-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1E212B]">
                    {posts.map((post) => (
                      <tr key={post.id} className="hover:bg-white/[0.02]">
                        <td className="px-4 py-3 font-medium text-white">{post.title}</td>
                        <td className="px-4 py-3 text-xs text-[#38BDF8] capitalize whitespace-nowrap">
                          {post.kind}
                        </td>
                        <td className="px-4 py-3 text-[#94A3B8] whitespace-nowrap">
                          {post.category}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-[#94A3B8] tabular-nums whitespace-nowrap">
                          {post.publishedAt}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          {confirmDeleteId === post.id ? (
                            <span className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => removePost(post.id)}
                                className="text-xs font-medium text-red-400 hover:text-red-300 cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="text-xs text-[#94A3B8] hover:text-white cursor-pointer"
                              >
                                Cancel
                              </button>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => openEditPost(post)}
                                aria-label={`Edit ${post.title}`}
                                className="text-[#CBD5E1] hover:text-[#38BDF8] cursor-pointer"
                              >
                                <Edit3 className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(post.id)}
                                aria-label={`Delete ${post.title}`}
                                className="text-[#94A3B8] hover:text-red-400 cursor-pointer"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'ads' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-xl font-semibold text-white">
                  Advertisement Placements ({ads.length} Adsterra-Ready Slots)
                </h2>
                <p className="mt-1 text-sm text-[#94A3B8]">
                  Toggle each unique ad container globally, adjust desktop/mobile visibility, and store your approved Adsterra zone key per slot. No fake scripts are active.
                </p>
              </div>

              <div className="divide-y divide-[#1E212B] rounded-xl border border-[#1E212B] bg-[#0E0F14]">
                {ads.map((slot) => (
                  <div
                    key={slot.id}
                    className="flex flex-col gap-4 p-5"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-base font-semibold text-white">
                            {slot.label}
                          </span>
                          <span className="font-mono text-xs text-[#38BDF8]">#{slot.id}</span>
                        </div>
                        <p className="text-sm text-[#94A3B8]">{slot.locationDescription}</p>
                        <p className="text-xs text-[#64748B]">
                          {slot.formatLabel} · <span className="font-mono tabular-nums">{slot.dimensionsHint}</span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => toggleAdField(slot, 'desktopVisible')}
                          aria-pressed={slot.desktopVisible}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                            slot.desktopVisible
                              ? 'border-[#38BDF8]/50 bg-[#38BDF8]/12 text-[#38BDF8]'
                              : 'border-[#232736] text-[#64748B] hover:text-white'
                          }`}
                        >
                          <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Desktop</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleAdField(slot, 'mobileVisible')}
                          aria-pressed={slot.mobileVisible}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                            slot.mobileVisible
                              ? 'border-[#38BDF8]/50 bg-[#38BDF8]/12 text-[#38BDF8]'
                              : 'border-[#232736] text-[#64748B] hover:text-white'
                          }`}
                        >
                          <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Mobile</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleAdField(slot, 'enabled')}
                          aria-pressed={slot.enabled}
                          className={`rounded-lg px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                            slot.enabled
                              ? 'bg-[#8B5CF6] text-white hover:bg-[#7C3AED]'
                              : 'border border-[#232736] bg-[#08090D] text-[#94A3B8] hover:text-white'
                          }`}
                        >
                          {slot.enabled ? 'Enabled' : 'Disabled'}
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                      <label htmlFor={`slot-key-${slot.id}`} className="text-xs text-[#64748B] shrink-0">
                        Adsterra Zone Key
                      </label>
                      <input
                        id={`slot-key-${slot.id}`}
                        type="text"
                        maxLength={64}
                        value={slotDrafts[slot.id] ?? slot.slotKey}
                        onChange={(e) =>
                          setSlotDrafts((prev) => ({ ...prev, [slot.id]: e.target.value }))
                        }
                        placeholder="Paste approved placement key later"
                        className="flex-1 rounded-lg border border-[#232736] bg-[#08090D] px-3 py-1.5 font-mono text-xs text-white placeholder:text-[#64748B] focus:border-[#38BDF8] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => saveAdSlotKey(slot)}
                        className="rounded-lg border border-[#2D3242] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] hover:border-[#38BDF8] hover:text-white cursor-pointer whitespace-nowrap"
                      >
                        Save Key
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'submissions' && (
            <div className="space-y-6">
              <h2 className="font-display text-xl font-semibold text-white">Contact Submissions</h2>

              {loadingSubs ? (
                <p className="text-sm text-[#94A3B8]">Loading inquiries...</p>
              ) : submissions.length === 0 ? (
                <div className="rounded-xl border border-[#1E212B] bg-[#0E0F14] px-6 py-14 text-center">
                  <p className="font-display text-lg font-semibold text-white">No inquiries yet</p>
                  <p className="mt-1.5 text-sm text-[#94A3B8]">
                    Messages submitted through the Contact Us page will appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {submissions.map((sub) => (
                    <div
                      key={sub.id}
                      className="rounded-xl border border-[#1E212B] bg-[#0E0F14] p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-sm">
                            <span className="font-semibold text-white">{sub.name}</span>
                            <span className="text-[#64748B]" aria-hidden="true">·</span>
                            <span className="text-[#38BDF8]">{sub.email}</span>
                          </div>
                          <p className="mt-1 text-xs text-[#94A3B8]">
                            {sub.service} · {sub.budget} ·{' '}
                            <span className="font-mono tabular-nums">
                              {new Date(sub.createdAt).toLocaleDateString()}
                            </span>
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <select
                            aria-label={`Status for ${sub.name}`}
                            value={sub.status}
                            onChange={(e) => updateSubmission(sub.id, e.target.value as SubmissionStatus)}
                            className="rounded-lg border border-[#232736] bg-[#08090D] px-2.5 py-1 text-xs text-white focus:border-[#38BDF8] focus:outline-none"
                          >
                            <option value="new">New</option>
                            <option value="read">Read</option>
                            <option value="replied">Replied</option>
                          </select>
                          {confirmDeleteId === sub.id ? (
                            <>
                              <button
                                type="button"
                                onClick={() => deleteSub(sub.id)}
                                className="text-xs text-red-400 cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="text-xs text-[#94A3B8] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(sub.id)}
                              aria-label={`Delete inquiry from ${sub.name}`}
                              className="p-1 text-[#94A3B8] hover:text-red-400 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      <p className="text-sm leading-relaxed text-[#CBD5E1] whitespace-pre-wrap">
                        {sub.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Hidden file input reused for image uploads */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => handleImageFile(e, editingProject ? 'project' : 'post')}
      />

      {/* Project Create / Edit Modal */}
      {editingProject && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={saveProject}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#232736] bg-[#0E0F14] p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#1E212B] pb-4">
              <h2 className="font-display text-xl font-semibold text-white">
                {editingProject.id ? 'Edit Project' : 'New Portfolio Project'}
              </h2>
              <button
                type="button"
                onClick={() => setEditingProject(null)}
                className="p-1 text-[#94A3B8] hover:text-white cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <label className="block text-xs font-medium text-[#CBD5E1]">Project Title</label>
                <input
                  required
                  value={editingProject.title || ''}
                  onChange={(e) => setEditingProject({ ...editingProject, title: e.target.value })}
                  className="w-full rounded-lg border border-[#232736] bg-[#08090D] px-3 py-2 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#CBD5E1]">Category</label>
                <select
                  value={editingProject.category || 'video-editing'}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      category: e.target.value as ProjectCategory,
                    })
                  }
                  className="w-full rounded-lg border border-[#232736] bg-[#08090D] px-3 py-2 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                >
                  {(Object.keys(PROJECT_CATEGORY_LABELS) as ProjectCategory[]).map((cat) => (
                    <option key={cat} value={cat}>
                      {PROJECT_CATEGORY_LABELS[cat]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#CBD5E1]">Visual Style</label>
                <select
                  value={editingProject.visualVariant || 'image'}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      visualVariant: e.target.value as VisualVariant,
                    })
                  }
                  className="w-full rounded-lg border border-[#232736] bg-[#08090D] px-3 py-2 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                >
                  {VISUAL_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#CBD5E1]">Client Label</label>
                <input
                  value={editingProject.clientLabel || ''}
                  onChange={(e) => setEditingProject({ ...editingProject, clientLabel: e.target.value })}
                  className="w-full rounded-lg border border-[#232736] bg-[#08090D] px-3 py-2 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#CBD5E1]">Format / Duration</label>
                <input
                  value={editingProject.durationOrFormat || ''}
                  onChange={(e) =>
                    setEditingProject({ ...editingProject, durationOrFormat: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#232736] bg-[#08090D] px-3 py-2 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#CBD5E1]">Year</label>
                <input
                  value={editingProject.year || ''}
                  maxLength={12}
                  onChange={(e) => setEditingProject({ ...editingProject, year: e.target.value })}
                  className="w-full rounded-lg border border-[#232736] bg-[#08090D] px-3 py-2 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#CBD5E1]">
                  External Link (Optional)
                </label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={editingProject.externalUrl || ''}
                  onChange={(e) =>
                    setEditingProject({ ...editingProject, externalUrl: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#232736] bg-[#08090D] px-3 py-2 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#CBD5E1]">
                Preview Image (Upload or HTTPS URL)
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  placeholder="https://... or upload a file"
                  value={editingProject.imageUrl || ''}
                  onChange={(e) => setEditingProject({ ...editingProject, imageUrl: e.target.value })}
                  className="flex-1 rounded-lg border border-[#232736] bg-[#08090D] px-3 py-2 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                />
                <button
                  type="button"
                  disabled={uploadingImg}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#2D3242] px-4 py-2 text-sm text-[#CBD5E1] hover:border-[#38BDF8] hover:text-white cursor-pointer whitespace-nowrap"
                >
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  <span>{uploadingImg ? 'Uploading...' : 'Upload Image'}</span>
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#CBD5E1]">Short Description</label>
              <textarea
                rows={2}
                required
                value={editingProject.shortDescription || ''}
                onChange={(e) =>
                  setEditingProject({ ...editingProject, shortDescription: e.target.value })
                }
                className="w-full rounded-lg border border-[#232736] bg-[#08090D] px-3 py-2 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#CBD5E1]">Challenge</label>
                <textarea
                  rows={3}
                  value={editingProject.challenge || ''}
                  onChange={(e) => setEditingProject({ ...editingProject, challenge: e.target.value })}
                  className="w-full rounded-lg border border-[#232736] bg-[#08090D] px-3 py-2 text-xs text-white focus:border-[#38BDF8] focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#CBD5E1]">Approach</label>
                <textarea
                  rows={3}
                  value={editingProject.approach || ''}
                  onChange={(e) => setEditingProject({ ...editingProject, approach: e.target.value })}
                  className="w-full rounded-lg border border-[#232736] bg-[#08090D] px-3 py-2 text-xs text-white focus:border-[#38BDF8] focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#CBD5E1]">Outcome</label>
                <textarea
                  rows={3}
                  value={editingProject.outcome || ''}
                  onChange={(e) => setEditingProject({ ...editingProject, outcome: e.target.value })}
                  className="w-full rounded-lg border border-[#232736] bg-[#08090D] px-3 py-2 text-xs text-white focus:border-[#38BDF8] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#CBD5E1]">Deliverables (one per line)</label>
                <textarea
                  rows={3}
                  value={deliverablesText}
                  onChange={(e) => setDeliverablesText(e.target.value)}
                  className="w-full rounded-lg border border-[#232736] bg-[#08090D] px-3 py-2 text-xs text-white focus:border-[#38BDF8] focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#CBD5E1]">Tools Used (one per line)</label>
                <textarea
                  rows={3}
                  value={toolsText}
                  onChange={(e) => setToolsText(e.target.value)}
                  className="w-full rounded-lg border border-[#232736] bg-[#08090D] px-3 py-2 text-xs text-white focus:border-[#38BDF8] focus:outline-none"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-[#CBD5E1] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editingProject.featured)}
                onChange={(e) => setEditingProject({ ...editingProject, featured: e.target.checked })}
                className="rounded border-[#232736]"
              />
              <span>Feature on Homepage</span>
            </label>

            <div className="flex justify-end gap-3 border-t border-[#1E212B] pt-4">
              <button
                type="button"
                onClick={() => setEditingProject(null)}
                className="rounded-lg border border-[#232736] px-4 py-2 text-sm text-[#CBD5E1] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#8B5CF6] px-5 py-2 text-sm font-medium text-white hover:bg-[#7C3AED] disabled:opacity-60 cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Project'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Post Create / Edit Modal */}
      {editingPost && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={savePost}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#232736] bg-[#0E0F14] p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#1E212B] pb-4">
              <h2 className="font-display text-xl font-semibold text-white">
                {editingPost.id ? 'Edit Post' : 'New Resource or Tutorial'}
              </h2>
              <button
                type="button"
                onClick={() => setEditingPost(null)}
                className="p-1 text-[#94A3B8] hover:text-white cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#CBD5E1]">Title</label>
              <input
                required
                value={editingPost.title || ''}
                onChange={(e) => setEditingPost({ ...editingPost, title: e.target.value })}
                className="w-full rounded-lg border border-[#232736] bg-[#08090D] px-3 py-2 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#CBD5E1]">Type</label>
                <select
                  value={editingPost.kind || 'resource'}
                  onChange={(e) => setEditingPost({ ...editingPost, kind: e.target.value as PostKind })}
                  className="w-full rounded-lg border border-[#232736] bg-[#08090D] px-3 py-2 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                >
                  <option value="resource">Free Resource</option>
                  <option value="blog">Blog Tutorial</option>
                </select>
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label className="block text-xs font-medium text-[#CBD5E1]">Category</label>
                <select
                  value={editingPost.category || RESOURCE_CATEGORIES[0]}
                  onChange={(e) =>
                    setEditingPost({ ...editingPost, category: e.target.value as ResourceCategory })
                  }
                  className="w-full rounded-lg border border-[#232736] bg-[#08090D] px-3 py-2 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                >
                  {RESOURCE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#CBD5E1]">Cover Image (Upload or URL)</label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  placeholder="Optional HTTPS image URL"
                  value={editingPost.imageUrl || ''}
                  onChange={(e) => setEditingPost({ ...editingPost, imageUrl: e.target.value })}
                  className="flex-1 rounded-lg border border-[#232736] bg-[#08090D] px-3 py-2 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                />
                <button
                  type="button"
                  disabled={uploadingImg}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#2D3242] px-4 py-2 text-sm text-[#CBD5E1] hover:border-[#38BDF8] hover:text-white cursor-pointer whitespace-nowrap"
                >
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  <span>{uploadingImg ? 'Uploading...' : 'Upload'}</span>
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#CBD5E1]">Summary</label>
              <textarea
                rows={2}
                required
                value={editingPost.summary || ''}
                onChange={(e) => setEditingPost({ ...editingPost, summary: e.target.value })}
                className="w-full rounded-lg border border-[#232736] bg-[#08090D] px-3 py-2 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#CBD5E1]">
                Article Content (separate paragraphs with blank line)
              </label>
              <textarea
                rows={6}
                required
                value={postBodyText}
                onChange={(e) => setPostBodyText(e.target.value)}
                className="w-full rounded-lg border border-[#232736] bg-[#08090D] px-3 py-2 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-3 border-t border-[#1E212B] pt-4">
              <button
                type="button"
                onClick={() => setEditingPost(null)}
                className="rounded-lg border border-[#232736] px-4 py-2 text-sm text-[#CBD5E1] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#8B5CF6] px-5 py-2 text-sm font-medium text-white hover:bg-[#7C3AED] disabled:opacity-60 cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Post'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
