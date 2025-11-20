
let allLinks = [];

// DOM Elements (guarded)
const urlInput = document.getElementById("urlInput");
const customCodeInput = document.getElementById("customCodeInput");
const createBtn = document.getElementById("createBtn");
const searchInput = document.getElementById("searchInput");
const alertEl = document.getElementById("alert"); // renamed to avoid collision with window.alert
const loading = document.getElementById("loading");
const emptyState = document.getElementById("emptyState");
const tableContainer = document.getElementById("tableContainer");
const linksTableBody = document.getElementById("linksTableBody");

// Initialize
document.addEventListener("DOMContentLoaded", () => {
  setupEventListeners();
  fetchLinks();
});

// Event Listeners
function setupEventListeners() {
  if (createBtn) createBtn.addEventListener("click", createLink);
  if (searchInput) searchInput.addEventListener("input", filterLinks);

  // Enter key to submit
  if (urlInput) {
    urlInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") createLink();
    });
  }

  if (customCodeInput) {
    customCodeInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") createLink();
    });
  }
}

// Fetch all links
async function fetchLinks() {
  try {
    showLoading(true);

    const response = await fetch("/api/links");

    if (!response.ok) {
      throw new Error("Failed to fetch links");
    }

    allLinks = await response.json();
    renderLinks(allLinks);
  } catch (error) {
    console.error("Error fetching links:", error);
    showAlert("Failed to load links", "error");
  } finally {
    showLoading(false);
  }
}

// Create new link
async function createLink() {
  const url = urlInput ? urlInput.value.trim() : "";
  const customCode = customCodeInput ? customCodeInput.value.trim() : "";

  // Validation
  if (!url) {
    showAlert("Please enter a URL", "error");
    return;
  }

  if (!isValidUrl(url)) {
    showAlert(
      "Please enter a valid URL (must start with http:// or https://)",
      "error"
    );
    return;
  }

  if (customCode && !isValidCode(customCode)) {
    showAlert("Custom code must be 6-8 alphanumeric characters", "error");
    return;
  }

  // Disable button during request
  if (createBtn) {
    createBtn.disabled = true;
    createBtn.textContent = "Creating...";
  }

  try {
    const response = await fetch("/api/links", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ url, customCode: customCode || undefined }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to create link");
    }

    // Success
    showAlert(`Link created! Short URL: ${data.shortUrl}`, "success");

    if (urlInput) urlInput.value = "";
    if (customCodeInput) customCodeInput.value = "";

    // Refresh links
    await fetchLinks();
  } catch (error) {
    console.error("Error creating link:", error);
    showAlert(error.message || "Failed to create link", "error");
  } finally {
    if (createBtn) {
      createBtn.disabled = false;
      createBtn.textContent = "Create Short Link";
    }
  }
}

// Delete link
async function deleteLink(code) {
  if (!code) return;

  const confirmed = confirm(`Are you sure you want to delete link "${code}"?`);
  if (!confirmed) return;

  try {
    const response = await fetch(`/api/links/${code}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      throw new Error("Failed to delete link");
    }

    showAlert("Link deleted successfully", "success");
    await fetchLinks();
  } catch (error) {
    console.error("Error deleting link:", error);
    showAlert("Failed to delete link", "error");
  }
}


function renderLinks(links) {
  if (!Array.isArray(links) || links.length === 0) {
    if (tableContainer) tableContainer.classList.add("hidden");
    if (emptyState) emptyState.classList.remove("hidden");
    if (linksTableBody) linksTableBody.innerHTML = "";
    return;
  }

  if (emptyState) emptyState.classList.add("hidden");
  if (tableContainer) tableContainer.classList.remove("hidden");

  if (!linksTableBody) return;

  linksTableBody.innerHTML = links
    .map((link) => {

      const code = link.code || "";
      const url = link.url || "#";
      const clicks = link.clicks ?? 0;
      const lastClicked = link.lastClicked
        ? formatDate(link.lastClicked)
        : "Never";
      const shortUrl = link.shortUrl || `${window.location.origin}/${code}`;


      const escapedShortUrl = shortUrl.replace(/'/g, "\\'");
      const escapedCode = code.replace(/'/g, "\\'");

      return `
      <tr class="hover:bg-gray-50">
        <td class="px-6 py-4">
          <a href="/code/${code}" class="text-blue-600 hover:underline font-mono">
            ${code}
          </a>
        </td>
        <td class="px-6 py-4">
          <a href="${url}" target="_blank" class="text-blue-600 hover:underline truncate-url block">
            ${url}
          </a>
        </td>
        <td class="px-6 py-4 font-semibold">
          ${clicks}
        </td>
        <td class="px-6 py-4 text-sm text-gray-600">
          ${lastClicked}
        </td>
        <td class="px-6 py-4">
          <div class="flex gap-2">
            <button 
              onclick="copyToClipboard('${escapedShortUrl}')"
              class="text-blue-600 hover:text-blue-800 text-sm"
              title="Copy short URL"
            >
               Copy
            </button>
            <a 
              href="/code/${code}"
              class="text-green-600 hover:text-green-800 text-sm"
              title="View stats"
            >
               Stats
            </a>
            <button 
              onclick="deleteLink('${escapedCode}')"
              class="text-red-600 hover:text-red-800 text-sm"
              title="Delete link"
            >
              Delete
            </button>
          </div>
        </td>
      </tr>
    `;
    })
    .join("");
}


function filterLinks() {
  if (!searchInput) return;

  const searchTerm = searchInput.value.toLowerCase();

  const filtered = allilter(
    (link) =>
      (link.code || "").toLowerCase().includes(searchTerm) ||
      (link.url || "").toLowerCase().includes(searchTerm)
  );

  renderLinks(filtered);
}

function copyToClipboard(text) {
  if (!text) {
    showAlert("Nothing to copy", "error");
    return;
  }

  navigator.clipboard
    .writeText(text)
    .then(() => {
      showToast("Copied to clipboard!");
    })
    .catch((err) => {
      console.error("Failed to copy:", err);
      showAlert("Failed to copy to clipboard", "error");
    });
}

function showAlert(message, type) {
  if (!alertEl) {

    window.alert(message);
    return;
  }

  alertEl.textContent = message;
  alertEl.className = `p-4 rounded mb-4 alert-${type}`;
  alertEl.classList.remove("hidden");

  setTimeout(() => {
    alertEl.classList.add("hidden");
  }, 5000);
}

function showLoading(show) {
  if (!loading) return;
  loading.classList.toggle("hidden", !show);
}

function showToast(message) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3000);
}

function isValidUrl(string) {
  try {
    const url = new URL(string);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch (_) {
    return false;
  }
}

function isValidCode(code) {
  return /^[A-Za-z0-9]{6,8}$/.test(code);
}

function formatDate(dateString) {
  if (!dateString) return "-";
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins} min ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;

  return date.toLocaleDateString();
}
