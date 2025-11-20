
const pathParts = window.location.pathname.split('/');
const code = pathParts[pathParts.length - 1] || '';


const loading = document.getElementById('loading');
const error = document.getElementById('error');
const statsContent = document.getElementById('statsContent');
const statsCode = document.getElementById('statsCode');
const statsShortUrl = document.getElementById('statsShortUrl');
const statsTargetUrl = document.getElementById('statsTargetUrl');
const statsClicks = document.getElementById('statsClicks');
const statsCreated = document.getElementById('statsCreated');
const statsLastClicked = document.getElementById('statsLastClicked');
const copyBtn = document.getElementById('copyBtn');
const visitLink = document.getElementById('visitLink');
const deleteBtn = document.getElementById('deleteBtn');

document.addEventListener('DOMContentLoaded', () => {
  setupEventListeners();
  if (!code) {
    console.error('No code found in URL');
    showError();
    return;
  }
  fetchLinkStats();
});

function setupEventListeners() {
  if (copyBtn) copyBtn.addEventListener('click', copyShortUrl);
  if (deleteBtn) deleteBtn.addEventListener('click', deleteLink);
}

async function fetchLinkStats() {
  try {
    if (loading) loading.classList.remove('hidden');

    const response = await fetch(`/api/links/${code}`);

    if (!response.ok) {
      if (response.status === 404) {
        showError();
        return;
      }
      throw new Error('Failed to fetch link stats');
    }

    const link = await response.json();
    displayStats(link);

  } catch (err) {
    console.error('Error fetching stats:', err);
    showError();
  } finally {
    if (loading) loading.classList.add('hidden');
  }
}

function displayStats(link) {
  if (!link) {
    showError();
    return;
  }

  if (statsCode) statsCode.textContent = link.code || '';
  if (statsShortUrl) {
    statsShortUrl.textContent = link.shortUrl || '';
    statsShortUrl.href = link.shortUrl || '#';
  }
  if (statsTargetUrl) {
    statsTargetUrl.textContent = link.url || '';
    statsTargetUrl.href = link.url || '#';
  }
  if (statsClicks) statsClicks.textContent = (link.clicks ?? 0).toString();
  if (statsCreated) statsCreated.textContent = formatDate(link.createdAt);
  if (statsLastClicked) statsLastClicked.textContent = link.lastClicked ? formatDate(link.lastClicked) : 'Never';
  if (visitLink) visitLink.href = link.shortUrl || '#';

  if (error) error.classList.add('hidden');
  if (statsContent) statsContent.classList.remove('hidden');
}

function showError() {
  if (loading) loading.classList.add('hidden');
  if (error) error.classList.remove('hidden');
  if (statsContent) statsContent.classList.add('hidden');
}


function copyShortUrl() {
  const url = statsShortUrl ? statsShortUrl.textContent : '';
  if (!url) {
    alert('No URL to copy');
    return;
  }

  navigator.clipboard.writeText(url).then(() => {
    showToast('Short URL copied to clipboard!');
    if (copyBtn) {
      const prev = copyBtn.textContent;
      copyBtn.textContent = '✓ Copied!';
      setTimeout(() => {
        copyBtn.textContent = prev || '📋 Copy';
      }, 2000);
    }
  }).catch(err => {
    console.error('Failed to copy:', err);
    alert('Failed to copy to clipboard');
  });
}

async function deleteLink() {
  if (!code) {
    alert('Invalid link code');
    return;
  }

  const confirmed = confirm(`Are you sure you want to delete this link?\n\nCode: ${code}\nThis action cannot be undone.`);
  if (!confirmed) return;

  if (deleteBtn) {
    deleteBtn.disabled = true;
    const prevText = deleteBtn.textContent;
    deleteBtn.textContent = 'Deleting...';

    try {
      const response = await fetch(`/api/links/${code}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        const errText = await response.text().catch(() => 'Unknown error');
        throw new Error(errText || 'Failed to delete link');
      }

      showToast('Link deleted successfully. Redirecting...');
      setTimeout(() => {
        window.location.href = '/';
      }, 1200);

    } catch (err) {
      console.error('Error deleting link:', err);
      alert('Failed to delete link');
      deleteBtn.disabled = false;
      deleteBtn.textContent = prevText || 'Delete Link';
    }
  } else {

    try {
      const response = await fetch(`/api/links/${code}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete link');
      showToast('Link deleted successfully. Redirecting...');
      setTimeout(() => { window.location.href = '/'; }, 1200);
    } catch (err) {
      console.error('Error deleting link:', err);
      alert('Failed to delete link');
    }
  }
}

function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3000);
}

function formatDate(dateString) {
  if (!dateString) return '-';
  const date = new Date(dateString);

  const options = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  };

  return date.toLocaleDateString('en-US', options);
}
