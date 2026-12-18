document.addEventListener(
  "click",
  (event) => {
    // Check if the clicked element (or its parent) is a submit button
    const submitBtn = event.target.closest(
      'button[type="submit"], .button--primary',
    );
    if (!submitBtn) return;

    // Find the closest form containing the button
    const form = submitBtn.closest("form");
    if (!form) return;

    // Target XenForo's rich text editor (.fr-element) or fallback to standard textarea
    const editor =
      form.querySelector('.fr-element[contenteditable="true"]') ||
      form.querySelector('textarea[name="message"]');

    if (editor) {
      // Get plain text (or use editor.innerHTML if you want formatting)
      const postText = editor.innerText
        ? editor.innerText.trim()
        : editor.value.trim();

      if (postText) {
        navigator.clipboard.writeText(postText).catch((err) => {
          console.error("Failed to copy post to clipboard:", err);
        });
      }
    }
  },
  true,
); // 'true' uses the capture phase so it runs BEFORE XenForo clears the text box

// Save post to local storage
document.addEventListener(
  "click",
  (event) => {
    if (!(event.target instanceof Element)) return;

    const submitBtn = event.target.closest(
      'button[type="submit"], .button--primary',
    );
    if (!submitBtn) return;

    const form = submitBtn.closest("form");
    if (!form) return;

    const editor =
      form.querySelector('.fr-element[contenteditable="true"]') ||
      form.querySelector('textarea[name="message"]');

    if (!editor) return;

    const text = (editor.innerText || editor.value || "").trim();
    if (!text || !chrome?.storage?.local) return;

    chrome.storage.local.get({ savedPosts: [] }, ({ savedPosts }) => {
      const posts = Array.isArray(savedPosts) ? savedPosts : [];

      posts.unshift({
        id: `${Date.now()}-${Math.random()}`,
        text,
        savedAt: new Date().toISOString(),
      });

      chrome.storage.local.set({ savedPosts: posts });
    });
  },
  true,
);
