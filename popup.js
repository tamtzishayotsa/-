const list = document.getElementById("postsList");
const clearBtn = document.getElementById("clearBtn");

function renderPosts() {
  chrome.storage.local.get({ savedPosts: [] }, ({ savedPosts }) => {
    list.innerHTML = "";
    if (!savedPosts.length) {
      list.textContent = "אין הודעות שמורות עדיין.";
      return;
    }

    savedPosts.forEach((post) => {
      const div = document.createElement("div");
      div.className = "post";

      const date = document.createElement("div");
      date.className = "date";
      date.textContent = new Date(post.savedAt).toLocaleString("he-IL");

      const text = document.createElement("div");
      text.className = "text";
      text.textContent = post.text;

      const copyBtn = document.createElement("button");
      copyBtn.textContent = "העתק";
      copyBtn.onclick = () => {
        navigator.clipboard.writeText(post.text);
        copyBtn.textContent = "הועתק!";
        setTimeout(() => (copyBtn.textContent = "העתק"), 1500);
      };

      div.append(date, text, copyBtn);
      list.appendChild(div);
    });
  });
}

clearBtn.onclick = () => {
  chrome.storage.local.set({ savedPosts: [] }, renderPosts);
};

renderPosts();

//download button
const downloadBtn = document.getElementById("downloadBtn");

downloadBtn.onclick = () => {
  chrome.storage.local.get({ savedPosts: [] }, ({ savedPosts }) => {
    if (!savedPosts.length) return;

    const content = savedPosts
      .map(
        (post) =>
          `[${new Date(post.savedAt).toLocaleString("he-IL")}]\n${post.text}`,
      )
      .join("\n\n----------------------------------------\n\n");

    const blob = new Blob(["\uFEFF" + content], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `tora-forum-posts-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();

    URL.revokeObjectURL(url);
  });
};
