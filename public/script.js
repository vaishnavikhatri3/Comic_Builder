console.log("✅ script.js loaded");

document.getElementById("generate-btn").addEventListener("click", async () => {
  const prompt = document.getElementById("prompt").value.trim();
  const genre = document.getElementById("genre").value;
  const panels = parseInt(document.getElementById("panels").value);

  const loadingSpinner = document.getElementById("loading-spinner");
  const comicContainer = document.getElementById("comic-container");
  const comicPanels = document.getElementById("comic-panels");
  const comicTitle = document.getElementById("comic-title");
  const comicDescription = document.getElementById("comic-description");
  const errorMessage = document.getElementById("error-message");
  const errorText = document.getElementById("error-text");

  // Reset UI
  comicPanels.innerHTML = "";
  comicContainer.classList.add("hidden");
  errorMessage.classList.add("hidden");
  loadingSpinner.classList.remove("hidden");

  if (!prompt) {
    alert("Please enter a comic idea!");
    loadingSpinner.classList.add("hidden");
    return;
  }

  try {
    const res = await fetch("/generate-comic", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, panels })
    });

    if (!res.ok) {
      throw new Error("Server error while generating comic");
    }

    const data = await res.json();

    if (!data || !data.text) {
      throw new Error("No comic text received");
    }

    const text = data.text;

    let title = "";
    let description = "";
    let captions = [];

    // Parse comic text
    text.split("\n").forEach(line => {
      const l = line.trim();
      if (l.startsWith("TITLE:")) {
        title = l.replace("TITLE:", "").trim();
      } else if (l.startsWith("DESCRIPTION:")) {
        description = l.replace("DESCRIPTION:", "").trim();
      } else if (/^\d+\./.test(l)) {
        captions.push(l.replace(/^\d+\.\s*/, "").trim());
      }
    });

    comicTitle.textContent = title || "Untitled Comic";
    comicDescription.textContent = description || "";

    /* ------------------------------------------------
       🔥 FREE IMAGES (NO GEMINI, NO API, NO QUOTA)
    ------------------------------------------------- */
  
    captions.slice(0, panels).forEach((captionText, i) => {
      const panel = document.createElement("div");
      panel.className = "comic-panel";

      const img = document.createElement("img");

      // OPTION 1: Comic-style Unsplash images
      //img.src = `https://source.unsplash.com/800x600/?comic,illustration,${genre}&sig=${i}`;

      // OPTION 2 (more consistent, uncomment if you want):
       img.src = `https://picsum.photos/seed/comic${i}/800/600`;
       //img.src = `https://api.waifu.pics/sfw/waifu?panel=${i}`;
      //img.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=comic${i}`;
      img.alt = `Comic panel ${i + 1}`;
      img.className = "w-full mb-3 rounded";

      const caption = document.createElement("p");
      caption.className = "text-lg text-gray-800";
      caption.textContent = captionText;

      panel.appendChild(img);
      panel.appendChild(caption);
      comicPanels.appendChild(panel);
    });

    comicContainer.classList.remove("hidden");

  } catch (err) {
    console.error("❌ Error:", err);
    errorText.textContent =
      err.message || "Comic generate nahi ho paaya.";
    errorMessage.classList.remove("hidden");
  } finally {
    loadingSpinner.classList.add("hidden");
  }
});
