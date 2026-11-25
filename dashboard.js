
document.addEventListener("DOMContentLoaded", () => {
  const publishBtn = document.getElementById("publishBtn");
  const status = document.getElementById("status");
  const loadBtn = document.getElementById("loadContentBtn");
  const contentList = document.getElementById("contentList");
  const manageStatus = document.getElementById("manageStatus");

  const tables = {
    daily_verses: {
      date: "verse_date",
      text: "verse_text"
    },
    devotionals: {
      date: "devotional_date",
      text: "content"
    },
    prayers: {
      date: "prayer_date",
      text: "prayer_text"
    }
  };

  async function checkAdmin() {
    const { data: { user }, error } =
      await db.auth.getUser();

    if (error) throw error;
    if (!user) throw new Error("Please log in first.");

    return user;
  }

  // LOAD PUBLISHED CONTENT
  async function loadContent() {
    try {
      await checkAdmin();

      manageStatus.textContent = "Loading...";
      contentList.replaceChildren();

      const selectedTable =
        document.getElementById("manageType").value;

      const config = tables[selectedTable];

      const { data, error } = await db
        .from(selectedTable)
        .select("*")
        .order(config.date, { ascending: false })
        .limit(30);

      if (error) throw error;

      if (!data || data.length === 0) {
        manageStatus.textContent = "No content found.";
        return;
      }

      data.forEach(item => {
        const card = document.createElement("div");

        card.style.padding = "15px";
        card.style.margin = "12px 0";
        card.style.background = "#f3f5f2";
        card.style.borderRadius = "8px";

        const heading = document.createElement("h3");
        heading.textContent =
          item.title || item.reference || "Published content";

        const details = document.createElement("p");
        details.textContent =
          item[config.text] || "";

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit Content";

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete Content";
        deleteBtn.style.background = "#b42318";

        editBtn.addEventListener("click", () => {
          editContent(selectedTable, item);
        });

        deleteBtn.addEventListener("click", () => {
          deleteContent(selectedTable, item);
        });

        card.append(
          heading,
          details,
          editBtn,
          deleteBtn
        );

        contentList.appendChild(card);
      });

      manageStatus.textContent =
        "Content loaded successfully.";

    } catch (error) {
      manageStatus.textContent =
        "Error: " + error.message;
    }
  }

  // EDIT CONTENT
  async function editContent(table, item) {
    try {
      await checkAdmin();

      if (!item.id) {
        throw new Error("This record has no ID.");
      }

      const config = tables[table];

      const newTitle = window.prompt(
        "Enter title:",
        item.title || ""
      );

      if (newTitle === null) return;

      let newReference = item.reference || item.scripture || "";

      if (table !== "prayers") {
        newReference = window.prompt(
          "Enter Bible reference:",
          newReference
        );

        if (newReference === null) return;
      }

      const newText = window.prompt(
        "Enter content:",
        item[config.text] || ""
      );

      if (newText === null) return;

      if (!newText.trim()) {
        throw new Error("Content cannot be empty.");
      }

      const changes = {
        [config.text]: newText.trim()
      };

      if (table === "daily_verses") {
        changes.reference = newReference.trim();
      } else {
        changes.title = newTitle.trim();
      }

      if (table === "devotionals") {
        changes.scripture = newReference.trim();
      }

      const { error } = await db
        .from(table)
        .update(changes)
        .eq("id", item.id);

      if (error) throw error;

      manageStatus.textContent =
        "Content updated successfully!";

      await loadContent();

    } catch (error) {
      manageStatus.textContent =
        "Edit error: " + error.message;
    }
  }

  // DELETE CONTENT
  async function deleteContent(table, item) {
    try {
      await checkAdmin();

      if (!item.id) {
        throw new Error("This record has no ID.");
      }

      const confirmed = window.confirm(
        "Are you sure you want to delete this content?"
      );

      if (!confirmed) return;

      const { error } = await db
        .from(table)
        .delete()
        .eq("id", item.id);

      if (error) throw error;

      manageStatus.textContent =
        "Content deleted successfully!";

      await loadContent();

    } catch (error) {
      manageStatus.textContent =
        "Delete error: " + error.message;
    }
  }

  // LOAD BUTTON
  loadBtn.addEventListener("click", loadContent);

  // PUBLISH CONTENT
  publishBtn.addEventListener("click", async () => {
    try {
      publishBtn.disabled = true;
      status.textContent = "Publishing...";

      const user = await checkAdmin();

      const type =
        document.getElementById("contentType").value;

      const title =
        document.getElementById("title").value.trim();

      const reference =
        document.getElementById("reference").value.trim();

      const content =
        document.getElementById("content").value.trim();

      const imageFile =
        document.getElementById("imageFile").files[0];

      const videoFile =
        document.getElementById("videoFile").files[0];

      if (!content) throw new Error("Enter your content.");

      const today = new Date().toLocaleDateString("en-CA");

      let table, record;

      if (type === "verse") {
        if (!reference) throw new Error("Enter Bible reference.");

        table = "daily_verses";
        record = {
          verse_date: today,
          reference,
          verse_text: content
        };

      } else if (type === "devotional") {
        if (!title || !reference)
          throw new Error("Enter title and Bible reference.");

        table = "devotionals";
        record = {
          devotional_date: today,
          title,
          scripture: reference,
          content
        };

      } else {
        if (!title) throw new Error("Enter prayer title.");

        table = "prayers";
        record = {
          prayer_date: today,
          title,
          prayer_text: content
        };
      }

      // UPLOAD PICTURE
      if (imageFile) {
        if (!imageFile.type.startsWith("image/"))
          throw new Error("Select a valid picture.");

        if (imageFile.size > 10 * 1024 * 1024)
          throw new Error("Picture must be under 10MB.");

        const imagePath =
          `${user.id}/${Date.now()}-${imageFile.name}`;

        const { error } = await db.storage
          .from("Content-images")
          .upload(imagePath, imageFile);

        if (error) throw error;

        record.image_url = db.storage
          .from("Content-images")
          .getPublicUrl(imagePath).data.publicUrl;
      }

      // UPLOAD VIDEO
      if (videoFile) {
        if (!videoFile.type.startsWith("video/"))
          throw new Error("Select a valid video.");

        if (videoFile.size > 50 * 1024 * 1024)
          throw new Error("Video must be under 50MB.");

        const videoPath =
          `${user.id}/${Date.now()}-${videoFile.name}`;

        const { error } = await db.storage
          .from("Content-videos")
          .upload(videoPath, videoFile);

        if (error) throw error;

        record.video_url = db.storage
          .from("Content-videos")
          .getPublicUrl(videoPath).data.publicUrl;
      }

      let query;

      if (type === "verse") {
        query = db.from(table).upsert(record, {
          onConflict: "verse_date"
        });
      } else if (type === "devotional") {
        query = db.from(table).upsert(record, {
          onConflict: "devotional_date"
        });
      } else {
        query = db.from(table).insert(record);
      }

      const { error } = await query;

      if (error) throw error;

      status.textContent = "Published successfully!";

      document.getElementById("title").value = "";
      document.getElementById("reference").value = "";
      document.getElementById("content").value = "";
      document.getElementById("imageFile").value = "";
      document.getElementById("videoFile").value = "";

    } catch (error) {
      status.textContent = "Error: " + error.message;
    } finally {
      publishBtn.disabled = false;
    }
  });
});
