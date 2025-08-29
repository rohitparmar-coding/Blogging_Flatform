/* ===== Simple frontend blog platform logic =====
   - users, posts, currentUser stored in localStorage
   - posts have unique id
   - image stored as base64 (be mindful of localStorage size)
*/

(() => {
  // Utility
  const $ = id => document.getElementById(id);

  // Load persistent data or initialize
  let users = JSON.parse(localStorage.getItem('users')) || [];
  // seed an admin user if none
  if (!users.find(u => u.email === 'admin@example.com')) {
    users.push({ name: 'Admin', email: 'admin@example.com', password: 'admin123' });
    localStorage.setItem('users', JSON.stringify(users));
  }

  let posts = JSON.parse(localStorage.getItem('posts')) || [];
  const samplePosts = [
    { title: "AI in 2025", content: "Artificial Intelligence is shaping the future with intelligent assistants, automation and new creative tools. This article explores real-world examples ...", category: "Tech", image: "https://picsum.photos/800/400?random=1", date: "2025-08-20", author: "admin@example.com" },
    { title: "Top 10 Travel Destinations", content: "Explore the most beautiful places around the globe: beaches, mountains and cities to add to your list. Pack light and go discover ...", category: "Travel", image: "https://picsum.photos/800/400?random=2", date: "2025-08-19", author: "admin@example.com" },
    { title: "Healthy Lifestyle Tips", content: "Small daily changes can add up: sleep, hydration, and balanced meals. Learn practical tips you can start today...", category: "Health", image: "https://picsum.photos/800/400?random=3", date: "2025-08-18", author: "admin@example.com" },
    { title: "JavaScript Tricks", content: "Improve your JS by mastering closures, async patterns, and modern APIs—examples and code snippets included.", category: "Programming", image: "https://picsum.photos/800/400?random=4", date: "2025-08-17", author: "admin@example.com" },
    { title: "Startup Growth Hacks", content: "From product-market fit to repeatable acquisition channels, this guide covers growth strategies that worked for real startups.", category: "Business", image: "https://picsum.photos/800/400?random=5", date: "2025-08-16", author: "admin@example.com" },
    { title: "Football World 2025", content: "Recap of thrilling matches and emerging stars. Tactical analysis and surprise results discussed.", category: "Sports", image: "https://picsum.photos/800/400?random=6", date: "2025-08-15", author: "admin@example.com" },
    { title: "Top Coding Languages", content: "Which languages to learn in 2025? Python, JavaScript, and Go remain solid choices depending on your goals.", category: "Tech", image: "https://picsum.photos/800/400?random=7", date: "2025-08-14", author: "admin@example.com" },
    { title: "E-commerce Growth", content: "How small retailers can leverage digital channels to scale, with tips on UX and conversion optimization.", category: "Business", image: "https://picsum.photos/800/400?random=8", date: "2025-08-13", author: "admin@example.com" },
    { title: "Best Anime Shows", content: "A curated list of standout anime to watch this year: genres, themes, and why they matter.", category: "Entertainment", image: "https://picsum.photos/800/400?random=9", date: "2025-08-12", author: "admin@example.com" },
    { title: "Documentary Trends", content: "Streaming platforms are investing in long-form investigative documentaries—here's why they're resonating.", category: "Media", image: "https://picsum.photos/800/400?random=10", date: "2025-08-11", author: "admin@example.com" },
    { title: "Gaming in 2025", content: "VR, AR, and cloud gaming continue to disrupt; what this means for players and developers.", category: "Gaming", image: "https://picsum.photos/800/400?random=11", date: "2025-08-10", author: "admin@example.com" },
    { title: "Photography Skills", content: "Techniques to capture stunning photos with any camera: light, framing, and editing tips.", category: "Art", image: "https://picsum.photos/800/400?random=12", date: "2025-08-09", author: "admin@example.com" },
    { title: "Color Grading Basics", content: "Enhance your videos with professional color grading fundamentals—tools and workflows.", category: "Editing", image: "https://picsum.photos/800/400?random=13", date: "2025-08-08", author: "admin@example.com" },
    { title: "Short Form Videos", content: "TikTok and Reels strategies for creators: hooks, formats, and optimization tactics.", category: "Social Media", image: "https://picsum.photos/800/400?random=14", date: "2025-08-07", author: "admin@example.com" },
    { title: "Long Form Content", content: "Podcasts and documentaries remain powerful ways to tell deep stories—tips for creators.", category: "Media", image: "https://picsum.photos/800/400?random=15", date: "2025-08-06", author: "admin@example.com" }
  ];

  // Assign IDs to posts
  function ensurePostsSeeded() {
    if (!posts || posts.length === 0) {
      posts = samplePosts.map(p => ({ ...p, id: generateId() }));
      localStorage.setItem('posts', JSON.stringify(posts));
    } else {
      // ensure id exists on existing posts
      posts = posts.map(p => p.id ? p : { ...p, id: generateId() });
      localStorage.setItem('posts', JSON.stringify(posts));
    }
  }

  function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2,8);
  }

  ensurePostsSeeded();

  // current user
  let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;

  // ======== DISPLAY LOGIC ========
  function displayPosts(list = posts, containerId = 'posts') {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';

    list.forEach((post, idx) => {
      const card = document.createElement('article');
      card.className = 'post';
      card.style.animationDelay = `${idx * 0.06}s`;

      const imageSrc = post.image && post.image.length > 10 ? post.image : post.image || `https://picsum.photos/800/400?random=${Math.abs(hashCode(post.title))%100}`;

      card.innerHTML = `
        <img src="${imageSrc}" alt="cover">
        <div class="post-content">
          <h3>${escapeHtml(post.title)}</h3>
          <p>${escapeHtml(post.content.substring(0,120))}...</p>
          <div class="meta">
            <span>📅 ${post.date}</span>
            <span>🏷️ ${post.category || 'General'}</span>
            <span>✍️ ${userNameByEmail(post.author)}</span>
          </div>
          <div class="actions">
            <button class="small primary-small" onclick="openBlog('${post.id}')">📖 Read</button>
            ${currentUser && post.author === currentUser.email ? `<button class="edit-btn small" onclick="openEditModal('${post.id}')">Edit</button>
            <button class="delete-btn small" onclick="deletePost('${post.id}')">Delete</button>` : ''}
          </div>
        </div>
      `;
      container.appendChild(card);
    });

    localStorage.setItem('posts', JSON.stringify(posts));
    renderCategories(); // update categories display
    updateProfileLink();
  }

  // helpers
  function userNameByEmail(email) {
    const user = users.find(u => u.email === email);
    return user ? user.name : (email || 'Unknown');
  }

  function hashCode(str = '') {
    let h = 0;
    for (let i=0;i<str.length;i++) h = (h<<5)-h + str.charCodeAt(i);
    return Math.abs(h);
  }

  function escapeHtml(s='') {
    return String(s)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;');
  }

  // ======== CATEGORIES ========
  function getCategories() {
    const map = {};
    posts.forEach(p => {
      const c = (p.category || 'General').trim() || 'General';
      map[c] = (map[c] || 0) + 1;
    });
    return map;
  }

  function renderCategories() {
    const map = getCategories();
    const list = Object.keys(map).sort();
    // navbar small dropdown
    const navDrop = $('categoriesDropdown');
    if (navDrop) {
      navDrop.innerHTML = '';
      const allBtn = document.createElement('span');
      allBtn.className = 'categories-dropdown';
      allBtn.textContent = 'All';
      allBtn.onclick = () => displayPosts(posts);
      navDrop.appendChild(allBtn);
      list.forEach(c => {
        const btn = document.createElement('span');
        btn.className = 'categories-dropdown';
        btn.textContent = c + ` (${map[c]})`;
        btn.onclick = () => filterByCategory(c);
        navDrop.appendChild(btn);
      });
    }

    // categories list section on home
    const catsEl = $('categoriesList');
    if (catsEl) {
      catsEl.innerHTML = '';
      const all = document.createElement('div');
      all.className = 'category-pill';
      all.textContent = `All (${posts.length})`;
      all.onclick = () => displayPosts(posts);
      catsEl.appendChild(all);

      list.forEach(c => {
        const pill = document.createElement('div');
        pill.className = 'category-pill';
        pill.textContent = `${c} (${map[c]})`;
        pill.onclick = () => filterByCategory(c);
        catsEl.appendChild(pill);
      });
    }
  }

  function filterByCategory(cat) {
    const filtered = posts.filter(p => (p.category || 'General').toLowerCase() === cat.toLowerCase());
    displayPosts(filtered);
  }

  // ======== SEARCH ========
  const searchInput = document.getElementById('search');
  if (searchInput) {
    searchInput.addEventListener('input', e => {
      const q = e.target.value.trim().toLowerCase();
      if (!q) {
        displayPosts(posts);
        return;
      }
      const filtered = posts.filter(p =>
        (p.title && p.title.toLowerCase().includes(q)) ||
        (p.content && p.content.toLowerCase().includes(q)) ||
        (p.category && p.category.toLowerCase().includes(q))
      );
      displayPosts(filtered);
    });
  }

  // ======== AUTH: signup / login / logout ========
  function saveUsers() { localStorage.setItem('users', JSON.stringify(users)); }
  function saveCurrentUser() { localStorage.setItem('currentUser', JSON.stringify(currentUser)); }

  // Signup page
  const signupBtn = document.getElementById('signupBtn');
  if (signupBtn) {
    signupBtn.onclick = () => {
      const name = document.getElementById('signupName').value.trim();
      const email = document.getElementById('signupEmail').value.trim().toLowerCase();
      const password = document.getElementById('signupPassword').value;
      if (!name || !email || !password) { alert('Please fill all fields'); return; }
      if (users.find(u=>u.email === email)) { alert('User already exists'); return; }
      users.push({ name, email, password });
      saveUsers();
      alert('Signup successful — please login');
      window.location.href = 'login.html';
    };
  }

  // Login page
  const loginBtn = document.getElementById('loginBtn');
  if (loginBtn) {
    loginBtn.onclick = () => {
      const email = document.getElementById('loginEmail').value.trim().toLowerCase();
      const password = document.getElementById('loginPassword').value;
      const user = users.find(u => u.email === email && u.password === password);
      if (!user) { alert('Invalid credentials'); return; }
      currentUser = { name: user.name, email: user.email };
      saveCurrentUser();
      alert(`Welcome, ${user.name}!`);
      window.location.href = 'index.html';
    };
  }

  // Logout
  window.logout = function() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    window.location.href = 'login.html';
  };

  // Update profile link text
  function updateProfileLink() {
    const profileLink = document.getElementById('profileLink');
    const footerProfile = document.getElementById('footerProfile');
    if (profileLink) {
      if (currentUser) {
        profileLink.textContent = currentUser.name.split(' ')[0];
        profileLink.href = 'profile.html';
      } else {
        profileLink.textContent = 'Login';
        profileLink.href = 'login.html';
      }
    }
    if (footerProfile) {
      footerProfile.href = currentUser ? 'profile.html' : 'login.html';
    }
  }
  updateProfileLink();

  // ======== POSTS CRUD ========
  // open blog
  window.openBlog = function(postId) {
    const post = posts.find(p => p.id === postId);
    if (!post) { alert('Post not found'); return; }
    localStorage.setItem('currentBlog', JSON.stringify(post));
    window.location.href = 'blog.html';
  };

  // load single blog page
  window.loadBlogPage = function() {
    const blog = JSON.parse(localStorage.getItem('currentBlog'));
    if (!blog) {
      const main = document.getElementById('blogMain');
      if (main) main.innerHTML = '<h2 style="text-align:center">Blog not found</h2>';
      return;
    }
    const titleEl = document.getElementById('blog-title');
    const metaEl = document.getElementById('blog-meta');
    const imgEl = document.getElementById('blog-image');
    const contentEl = document.getElementById('blog-content');
    if (titleEl) titleEl.textContent = blog.title;
    if (metaEl) metaEl.textContent = `${userNameByEmail(blog.author)} • ${blog.date} • ${blog.category || 'General'}`;
    if (imgEl) imgEl.src = blog.image && blog.image.length > 10 ? blog.image : 'https://picsum.photos/1000/500';
    if (contentEl) contentEl.textContent = blog.content;
  };

  // add post (used by both index and profile pages)
  function readImageFileThenSave(file, callback) {
    const reader = new FileReader();
    reader.onload = e => callback(e.target.result);
    reader.readAsDataURL(file);
  }

  function savePostObject(postObj) {
    posts.unshift(postObj);
    localStorage.setItem('posts', JSON.stringify(posts));
    displayPosts(posts);
    // if on profile page, refresh user's posts too
    if (window.location.pathname.includes('profile.html')) {
      displayUserPosts();
    }
  }

  async function addPostFromForm(formContext) {
    // ensure currentUser up-to-date
    currentUser = JSON.parse(localStorage.getItem('currentUser')) || currentUser;
    if (!currentUser) { alert('Please log in to create posts'); window.location.href='login.html'; return; }
    const title = document.getElementById('title') ? document.getElementById('title').value.trim() : '';
    const content = document.getElementById('content') ? document.getElementById('content').value.trim() : '';
    const category = document.getElementById('category') ? document.getElementById('category').value.trim() : '';
    const imageInput = document.getElementById('image');

    if (!title || !content) { alert('Title and content required'); return; }

    const onSaved = (base64) => {
      const newPost = {
        id: generateId(),
        title, content, category,
        image: base64 || '',
        date: new Date().toLocaleDateString(),
        author: currentUser.email
      };
      savePostObject(newPost);
      closeModalUI(formContext);
      // clear inputs
      ['title','content','category','image'].forEach(id=>{ const el = document.getElementById(id); if(el) el.value = ''; });
    };

    if (imageInput && imageInput.files && imageInput.files[0]) {
      readImageFileThenSave(imageInput.files[0], onSaved);
    } else {
      onSaved('');
    }
  }

  // Expose addPost to global (hooked to button)
  window.addPost = function() { addPostFromForm('index') };

  // delete post by id
  window.deletePost = function(postId) {
    const idx = posts.findIndex(p=>p.id===postId);
    if (idx === -1) return;
    // update currentUser from storage
    currentUser = JSON.parse(localStorage.getItem('currentUser')) || currentUser;
    if (!currentUser || posts[idx].author !== currentUser.email) { alert('You can only delete your own posts'); return; }
    if (!confirm('Delete this post?')) return;
    posts.splice(idx,1);
    localStorage.setItem('posts', JSON.stringify(posts));
    displayPosts(posts);
    if (window.location.pathname.includes('profile.html')) displayUserPosts();
  };

  // open edit modal and populate
  window.openEditModal = function(postId) {
    currentUser = JSON.parse(localStorage.getItem('currentUser')) || currentUser;
    if (!currentUser) { alert('Login to edit'); window.location.href='login.html'; return; }
    const post = posts.find(p=>p.id===postId);
    if (!post) { alert('Not found'); return; }
    if (post.author !== currentUser.email) { alert('You can edit only your posts'); return; }

    openModalUI();
    // Prefill fields
    const titleEl = document.getElementById('title');
    const contentEl = document.getElementById('content');
    const categoryEl = document.getElementById('category');
    const imageEl = document.getElementById('image');

    if (titleEl) titleEl.value = post.title;
    if (contentEl) contentEl.value = post.content;
    if (categoryEl) categoryEl.value = post.category || '';
    if (imageEl) imageEl.value = ''; // file inputs cannot be set programmatically for security

    // change publish button behavior to save edit
    const publishBtn = document.getElementById('publishBtn') || document.getElementById('publishBtnProfile');
    if (publishBtn) {
      publishBtn.textContent = 'Save Changes';
      publishBtn.onclick = function() {
        const newTitle = titleEl.value.trim();
        const newContent = contentEl.value.trim();
        const newCategory = categoryEl.value.trim();
        if (!newTitle || !newContent) { alert('Title and content required'); return; }

        // if user selected a new image, read it, else keep existing
        if (imageEl && imageEl.files && imageEl.files[0]) {
          readImageFileThenSave(imageEl.files[0], (base64) => {
            post.title = newTitle; post.content = newContent; post.category = newCategory; post.image = base64;
            localStorage.setItem('posts', JSON.stringify(posts));
            closeModalUI('index');
            publishBtn.textContent = 'Publish';
            publishBtn.onclick = addPostFromForm;
            displayPosts(posts);
            if (window.location.pathname.includes('profile.html')) displayUserPosts();
          });
        } else {
          post.title = newTitle; post.content = newContent; post.category = newCategory;
          localStorage.setItem('posts', JSON.stringify(posts));
          closeModalUI('index');
          publishBtn.textContent = 'Publish';
          publishBtn.onclick = addPostFromForm;
          displayPosts(posts);
          if (window.location.pathname.includes('profile.html')) displayUserPosts();
        }
      };
    }
  };

  // editPost fallback (deprecated) - kept for compatibility
  window.editPost = function(postIndex) {
    alert('Use the Edit button on the post card.'); 
  };

  // ======== UI: Modal open/close (works on pages with modal markup) ========
  function openModalUI(context = 'index') {
    // find modal (multiple pages use same ID)
    const modal = document.querySelector('.modal');
    if (!modal) return;
    modal.setAttribute('aria-hidden','false');

    // set publish handler
    const publishBtn = document.getElementById('publishBtn') || document.getElementById('publishBtnProfile');
    if (publishBtn) {
      publishBtn.textContent = 'Publish';
      publishBtn.onclick = function() { addPostFromForm(context) };
    }

    // close handlers
    const closeBtns = modal.querySelectorAll('.close, #cancelBtn, #cancelBtnProfile');
    closeBtns.forEach(b => b.onclick = () => closeModalUI(context));
  }

  function closeModalUI(context) {
    const modal = document.querySelector('.modal');
    if (!modal) return;
    modal.setAttribute('aria-hidden','true');
    // clear inputs
    ['title','content','category','image'].forEach(id=>{
      const el = document.getElementById(id);
      if (el) {
        if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') el.value = '';
      }
    });
    const publishBtn = document.getElementById('publishBtn') || document.getElementById('publishBtnProfile');
    if (publishBtn) {
      publishBtn.textContent = 'Publish';
      publishBtn.onclick = () => addPostFromForm(context);
    }
  }

  // hook header add button and profile page add button
  const addBtnHeader = document.getElementById('addBtnHeader');
  if (addBtnHeader) addBtnHeader.onclick = () => {
    currentUser = JSON.parse(localStorage.getItem('currentUser')) || currentUser;
    if (!currentUser) { if (confirm('You need to login to publish. Go to login page?')) window.location.href='login.html'; return; }
    openModalUI('index');
  };
  const addBtnProfile = document.getElementById('addBtnProfile');
  if (addBtnProfile) addBtnProfile.onclick = () => {
    currentUser = JSON.parse(localStorage.getItem('currentUser')) || currentUser;
    if (!currentUser) { if (confirm('You need to login to publish. Go to login page?')) window.location.href='login.html'; return; }
    openModalUI('profile');
  };

  // Modal close buttons
  document.querySelectorAll('.modal .close').forEach(btn => {
    btn.onclick = () => closeModalUI();
  });

  // Keyboard ESC to close modal
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModalUI(); });

  // ======== PROFILE PAGE: load profile & show user's posts ========
  window.profileOnLoad = function() {
    currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
    if (!currentUser) { alert('Please login first'); window.location.href = 'login.html'; return; }
    const nameEl = document.getElementById('profileName');
    const emailEl = document.getElementById('profileEmail');
    const avatarEl = document.getElementById('profileAvatar');
    if (nameEl) nameEl.textContent = currentUser.name;
    if (emailEl) emailEl.textContent = currentUser.email;
    if (avatarEl) avatarEl.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.name)}&background=0D8ABC&color=fff&size=256`;

    displayUserPosts();
  };

  function displayUserPosts() {
    const container = document.getElementById('profile-posts');
    if (!container) return;
    container.innerHTML = '';
    const my = posts.filter(p => p.author === (currentUser && currentUser.email));
    if (my.length === 0) container.innerHTML = '<p class="small">You have not published any posts yet.</p>';
    my.forEach((p, idx) => {
      const card = document.createElement('article');
      card.className = 'post';
      card.innerHTML = `
        <img src="${p.image && p.image.length>10 ? p.image : 'https://picsum.photos/800/400?random='+idx}" alt="">
        <div class="post-content">
          <h3>${escapeHtml(p.title)}</h3>
          <p>${escapeHtml(p.content.substring(0,120))}...</p>
          <div class="meta"><span>${p.date}</span><span>${p.category || 'General'}</span></div>
          <div class="actions">
            <button class="small primary-small" onclick="openBlog('${p.id}')">Read</button>
            <button class="edit-btn small" onclick="openEditModal('${p.id}')">Edit</button>
            <button class="delete-btn small" onclick="deletePost('${p.id}')">Delete</button>
          </div>
        </div>
      `;
      container.appendChild(card);
    });
  }

  // ======== DELETE ACCOUNT ========
  window.deleteAccount = function() {
    currentUser = JSON.parse(localStorage.getItem('currentUser')) || currentUser;
    if (!currentUser) { alert('No active account'); window.location.href='login.html'; return; }
    if (!confirm('This will permanently delete your account and all posts you authored. Continue?')) return;
    // remove user
    users = users.filter(u => u.email !== currentUser.email);
    // remove their posts
    posts = posts.filter(p => p.author !== currentUser.email);
    // clear current user
    currentUser = null;
    localStorage.removeItem('currentUser');
    localStorage.setItem('users', JSON.stringify(users));
    localStorage.setItem('posts', JSON.stringify(posts));
    alert('Account and your posts deleted.');
    window.location.href = 'index.html';
  };

  // ======== OPEN BLOG BUTTON at top of profile page should show name if logged in ========
  // update link on load
  (function initPage() {
    currentUser = JSON.parse(localStorage.getItem('currentUser')) || currentUser;
    updateProfileLink();

    // render categories and posts on index/home
    renderCategories();

    // show home page posts if on index
    if (window.location.pathname.endsWith('index.html') || window.location.pathname === '/' || window.location.pathname.endsWith('/')) {
      displayPosts(posts);
    }

    // if blog.html load, call its loader
    if (window.location.pathname.endsWith('blog.html')) {
      window.loadBlogPage && window.loadBlogPage();
    }

    // hook dark mode toggle
    const dm = document.getElementById('darkModeToggle');
    if (dm) {
      dm.onclick = () => document.body.classList.toggle('dark');
    }
  })();

  // ======== Search helper in case of direct profile load etc ========
  window.displayPosts = displayPosts;

  // Expose functions used in inline elements
  window.openModal = openModalUI;
  window.closeModal = closeModalUI;
  window.addPost = addPostFromForm;
  window.openEditModal = window.openEditModal;
  window.deletePost = window.deletePost;
  window.filterByCategory = filterByCategory;

  // hash for escaping
  window.escapeHtml = escapeHtml;

})();
