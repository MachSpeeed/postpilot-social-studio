const storageKey = 'postpilot-campaign-v1';
const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const defaultBrief = {
  business: 'CHAA tea house', offer: 'Small-batch tea, made fresh to order', audience: 'People looking for a cozy afternoon break',
  goal: 'Introduce the brand', voice: 'Warm & conversational', frequency: 5, platforms: ['Instagram', 'TikTok']
};
const angles = [
  { theme: 'A little behind the scenes', visual: 'Show one small moment from prep: tea leaves, a pour, or the counter before opening.', cta: 'Invite people to stop by and say hello.' },
  { theme: 'Meet your new afternoon ritual', visual: 'Film a quiet 10-second pour and the first sip in natural light.', cta: 'Ask your audience what their afternoon ritual is.' },
  { theme: 'The detail that makes it yours', visual: 'Photograph a favorite ingredient or tool and explain why you chose it.', cta: 'Tell people what detail they should look for next time.' },
  { theme: 'A question for the tea table', visual: 'Use a simple text card or ask the question on camera.', cta: 'Ask: hot or iced today?' },
  { theme: 'A neighborhood hello', visual: 'Share a glimpse of the street, a nearby favorite, or the view from the shop.', cta: 'Invite locals to tag a friend who lives nearby.' },
  { theme: 'How to make the most of your cup', visual: 'Show a small serving tip, steeping step, or pairing idea.', cta: 'Save this for your next tea break.' },
  { theme: 'The people behind the pour', visual: 'Introduce a team member or share what you enjoy about a typical shift.', cta: 'Say hello in the comments if you visit.' }
];
const platformStyle = {
  Instagram: { label: 'Instagram', icon: '◎', className: 'instagram' },
  TikTok: { label: 'TikTok', icon: '♪', className: 'tiktok' },
  LinkedIn: { label: 'LinkedIn', icon: 'in', className: 'linkedin' }
};
let posts = [];
let mode = 'starter';
let toastTimer;
const form = document.querySelector('#brief-form');
const grid = document.querySelector('#post-grid');

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

function readBrief() {
  return {
    business: document.querySelector('#business-name').value.trim(),
    offer: document.querySelector('#offer').value.trim(),
    audience: document.querySelector('#audience').value.trim(),
    goal: document.querySelector('#goal').value,
    voice: document.querySelector('#voice').value,
    frequency: Number(document.querySelector('#frequency').value),
    platforms: [...document.querySelectorAll('.platform-choice input:checked')].map((input) => input.value)
  };
}

function applyBrief(brief) {
  document.querySelector('#business-name').value = brief.business;
  document.querySelector('#offer').value = brief.offer;
  document.querySelector('#audience').value = brief.audience;
  document.querySelector('#goal').value = brief.goal;
  document.querySelector('#voice').value = brief.voice;
  document.querySelector('#frequency').value = String(brief.frequency);
  document.querySelectorAll('.platform-choice input').forEach((input) => { input.checked = brief.platforms.includes(input.value); });
}

function makeStarterPosts(brief) {
  const platforms = brief.platforms.length ? brief.platforms : ['Instagram'];
  return Array.from({ length: brief.frequency }, (_, index) => {
    const angle = angles[index % angles.length];
    const platform = platforms[index % platforms.length];
    const captions = {
      Instagram: `${angle.theme}: ${brief.offer}. Made for ${brief.audience.toLowerCase()}. ${angle.cta}`,
      TikTok: `POV: your next little break is sorted. ${brief.offer}. ${angle.cta}`,
      LinkedIn: `${brief.goal}: a small look at how ${brief.business} brings ${brief.offer.toLowerCase()} to the neighborhood. ${angle.cta}`
    };
    const tags = ['#SmallBusiness', platform === 'TikTok' ? '#TeaTok' : '#TeaTime', '#LocalFinds'];
    return { id: `starter-${index}`, platform, day: dayNames[index], theme: angle.theme, caption: captions[platform], hashtags: tags, visual: angle.visual, callToAction: angle.cta };
  });
}

function renderPosts() {
  const brief = readBrief();
  document.querySelector('#calendar-subtitle').textContent = `${posts.length} ${mode === 'ai' ? 'AI-assisted' : 'starter'} ideas for ${brief.business || 'your business'}.`;
  document.querySelector('#mode-label').textContent = mode === 'ai' ? 'AI-ASSISTED DRAFTS · REVIEW BEFORE POSTING' : 'STARTER DRAFTS · EDIT BEFORE POSTING';
  if (!posts.length) {
    grid.innerHTML = '<div class="empty-state">Add your business details and select at least one platform to build your week.</div>';
    return;
  }
  grid.innerHTML = posts.map((post, index) => {
    const platform = platformStyle[post.platform] || platformStyle.Instagram;
    return `<article class="post-card" data-post-index="${index}">
      <div class="post-card-top"><span class="platform-tag ${platform.className}"><span>${platform.icon}</span>${escapeHtml(post.platform)}</span><span class="post-day">${escapeHtml(post.day || dayNames[index % dayNames.length])}</span><button class="more-button" aria-label="More post options">•••</button></div>
      <div class="post-theme"><span class="theme-dot dot-${index % 4}"></span><span>${escapeHtml(post.theme)}</span></div>
      <label class="caption-label" for="caption-${index}">CAPTION DRAFT</label><textarea id="caption-${index}" class="caption-editor" maxlength="700" data-edit-index="${index}">${escapeHtml(post.caption)}</textarea>
      <div class="hashtags">${(post.hashtags || []).map((tag) => `<span>${escapeHtml(tag.startsWith('#') ? tag : `#${tag}`)}</span>`).join('')}</div>
      <div class="visual-note"><span>▧</span><p>${escapeHtml(post.visual)}</p></div>
      <div class="post-card-bottom"><span class="draft-status"><span>●</span> Draft</span><button class="copy-button" data-copy-index="${index}">Copy caption <span>↗</span></button></div>
    </article>`;
  }).join('');
  grid.querySelectorAll('[data-edit-index]').forEach((field) => field.addEventListener('input', () => {
    posts[Number(field.dataset.editIndex)].caption = field.value;
    persist();
  }));
  grid.querySelectorAll('[data-copy-index]').forEach((button) => button.addEventListener('click', async () => {
    const post = posts[Number(button.dataset.copyIndex)];
    const caption = `${post.caption}\n\n${(post.hashtags || []).map((tag) => tag.startsWith('#') ? tag : `#${tag}`).join(' ')}`;
    try { await navigator.clipboard.writeText(caption); showToast('Caption copied. Add your own finishing touch before posting.'); }
    catch { showToast('Clipboard access is unavailable here. Select and copy the caption text instead.'); }
  }));
}

function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ brief: readBrief(), posts, mode }));
    document.querySelector('#saved-status').textContent = '● Saved on this device';
  } catch { document.querySelector('#saved-status').textContent = '● Local save unavailable'; }
}

function showToast(message) {
  const toast = document.querySelector('#toast');
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 3600);
}

function buildBriefPayload(brief) {
  const slots = posts.map((post, index) => ({ platform: post.platform, day: post.day || dayNames[index], theme: post.theme, startingCaption: post.caption }));
  return { ...brief, slots };
}

async function polishWithAi() {
  const brief = readBrief();
  if (!brief.platforms.length) return showToast('Choose at least one platform first.');
  if (!posts.length) posts = makeStarterPosts(brief);
  const button = document.querySelector('#ai-button');
  button.disabled = true;
  button.innerHTML = '<span>✦</span> Working…';
  try {
    const response = await fetch('/api/calendar', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...buildBriefPayload(brief), platforms: brief.platforms }) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Could not polish these drafts.');
    if (!Array.isArray(result.posts) || result.posts.length !== posts.length) throw new Error('AI returned an incomplete calendar. Keep the starter drafts or try again.');
    posts = result.posts.map((post, index) => ({ ...post, id: `ai-${index}`, day: post.day || posts[index].day, hashtags: (post.hashtags || []).slice(0, 5) }));
    mode = 'ai';
    renderPosts(); persist();
    showToast('AI-assisted drafts are ready. Review the details and tune the voice.');
  } catch (error) {
    showToast(error.message.includes('not configured') ? 'AI mode needs a server-side OPENAI_API_KEY. Your editable starter drafts are ready to use.' : error.message);
  } finally {
    button.disabled = false;
    button.innerHTML = '<span>✦</span> Polish with AI';
  }
}

function exportCsv() {
  const rows = [['Day', 'Platform', 'Theme', 'Caption', 'Hashtags', 'Visual direction', 'Call to action']];
  posts.forEach((post) => rows.push([post.day, post.platform, post.theme, post.caption, (post.hashtags || []).join(' '), post.visual, post.callToAction]));
  const csv = rows.map((row) => row.map((cell) => `"${String(cell || '').replaceAll('"', '""')}"`).join(',')).join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  link.download = 'postpilot-content-week.csv';
  link.click();
  URL.revokeObjectURL(link.href);
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const brief = readBrief();
  if (!brief.platforms.length) return showToast('Select at least one platform for the content plan.');
  posts = makeStarterPosts(brief);
  mode = 'starter'; renderPosts(); persist();
});
document.querySelector('#ai-button').addEventListener('click', polishWithAi);
document.querySelector('#export-button').addEventListener('click', () => posts.length ? exportCsv() : showToast('Build your content week before exporting.'));
document.querySelector('#reset-button').addEventListener('click', () => {
  applyBrief(defaultBrief); posts = makeStarterPosts(defaultBrief); mode = 'starter'; renderPosts(); persist();
  showToast('Sample brief restored.');
});
document.querySelectorAll('#brief-form input, #brief-form select').forEach((field) => field.addEventListener('change', persist));

try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
  if (saved?.brief && Array.isArray(saved.posts)) {
    applyBrief(saved.brief); posts = saved.posts; mode = saved.mode === 'ai' ? 'ai' : 'starter';
  } else posts = makeStarterPosts(defaultBrief);
} catch { posts = makeStarterPosts(defaultBrief); }
renderPosts();
