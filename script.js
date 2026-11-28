
/* =========================================
   DAILY WALK WITH GOD
   PUBLIC WEBSITE SCRIPT
========================================= */

// 1. SUPABASE CONNECTION

const SUPABASE_URL =
    "https://wjwapidkmwjzcttkhzwc.supabase.co";

const SUPABASE_KEY =
    "sb_publishable_T-lqC_gD33ZGqk0aLzAxrA_Iy4v7low";

const db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

const status = document.getElementById("connection-status");


// 2. IMAGE DISPLAY FUNCTION

function displayImage(url, altText) {
    if (!url) return null;

    const image = document.createElement("img");

    image.src = url;
    image.alt = altText || "Daily Walk With God picture";
    image.loading = "lazy";
    image.style.width = "100%";
    image.style.maxWidth = "600px";
    image.style.height = "auto";
    image.style.borderRadius = "12px";
    image.style.marginTop = "15px";
    image.style.display = "block";

    image.onerror = () => {
        image.alt = "Picture could not be loaded";
    };

    return image;
}


// 3. VIDEO DISPLAY FUNCTION

function displayVideo(url) {
    if (!url) return null;

    const video = document.createElement("video");

    video.src = url;
    video.controls = true;
    video.preload = "metadata";
    video.playsInline = true;
    video.style.width = "100%";
    video.style.maxWidth = "600px";
    video.style.borderRadius = "12px";
    video.style.marginTop = "15px";
    video.style.display = "block";

    return video;
}


// 4. LOAD WEBSITE CONTENT

async function loadWebsiteContent() {

    try {

        if (status) {
            status.textContent = "Loading website content...";
        }

        // GET LATEST BIBLE VERSE

        const { data: verses, error: verseError } = await db
            .from("daily_verses")
            .select("*")
            .order("verse_date", { ascending: false })
            .limit(1);

        if (verseError) throw verseError;


        // GET LATEST DEVOTIONALS

        const { data: devotionals, error: devotionalError } = await db
            .from("devotionals")
            .select("*")
            .order("devotional_date", { ascending: false })
            .limit(5);

        if (devotionalError) throw devotionalError;


        // GET LATEST PRAYERS

        const { data: prayers, error: prayerError } = await db
            .from("prayers")
            .select("*")
            .order("prayer_date", { ascending: false })
            .limit(5);

        if (prayerError) throw prayerError;


        // =================================
        // 5. DISPLAY BIBLE VERSE
        // =================================

        const verseSection =
            document.getElementById("verse");

        if (verseSection) {

            verseSection.replaceChildren();

            const heading = document.createElement("h2");
            heading.textContent = "Today's Bible Verse";

            verseSection.appendChild(heading);

            if (verses && verses.length > 0) {

                const verse = verses[0];

                const reference = document.createElement("h3");
                reference.textContent = verse.reference || "";

                const text = document.createElement("p");
                text.textContent = verse.verse_text || "";

                verseSection.append(reference, text);
const shareVerseBtn = document.createElement("button");
shareVerseBtn.textContent = "Share Bible Verse";

shareVerseBtn.addEventListener("click", () => {
    shareContent(
        verse.reference || "Bible Verse",
        verse.verse_text || ""
    );
});

verseSection.appendChild(shareVerseBtn);
                const image = displayImage(
                    verse.image_url,
                    "Daily Bible verse picture"
                );

                if (image) verseSection.appendChild(image);

                const video = displayVideo(verse.video_url);

                if (video) verseSection.appendChild(video);

            } else {

                const message = document.createElement("p");
                message.textContent = "No Bible verse has been published yet.";

                verseSection.appendChild(message);
            }
        }


        // =================================
        // 6. DISPLAY DEVOTIONALS
        // =================================

        const messageSection =
            document.getElementById("messages");

        if (messageSection) {

            messageSection.replaceChildren();

            const heading = document.createElement("h2");
            heading.textContent = "Latest Bible Messages";

            messageSection.appendChild(heading);

            if (devotionals && devotionals.length > 0) {

                devotionals.forEach(item => {

                    const card = document.createElement("div");
                    card.className = "message-card";

                    const title = document.createElement("h3");
                    title.textContent = item.title || "";

                    const scripture = document.createElement("p");
                    scripture.textContent = item.scripture || "";

                    const content = document.createElement("p");
                    content.textContent = item.content || "";

                    card.append(title, scripture, content);
const shareBtn = document.createElement("button");
shareBtn.textContent = "Share on WhatsApp";

shareBtn.addEventListener("click", () => {
    shareContent(
        item.title || "Bible Message",
        (item.scripture || "") + "\n\n" + (item.content || "")
    );
});

card.appendChild(shareBtn);
                    const image = displayImage(
                        item.image_url,
                        item.title || "Devotional picture"
                    );

                    if (image) card.appendChild(image);

                    const video = displayVideo(item.video_url);

                    if (video) card.appendChild(video);

                    messageSection.appendChild(card);
                });

            } else {

                const message = document.createElement("p");
                message.textContent = "No Bible messages published yet.";

                messageSection.appendChild(message);
            }
        }


        // =================================
        // 7. DISPLAY PRAYERS
        // =================================

        const prayerSection =
            document.getElementById("prayers");

        if (prayerSection) {

            prayerSection.replaceChildren();

            const heading = document.createElement("h2");
            heading.textContent = "Daily Prayers";

            prayerSection.appendChild(heading);

            if (prayers && prayers.length > 0) {

                prayers.forEach(item => {

                    const card = document.createElement("div");
                    card.className = "message-card";

                    const title = document.createElement("h3");
                    title.textContent = item.title || "";

                    const content = document.createElement("p");
                    content.textContent = item.prayer_text || "";

                    card.append(title, content);
const sharePrayerBtn = document.createElement("button");
sharePrayerBtn.textContent = "Share Prayer";

sharePrayerBtn.addEventListener("click", () => {
    shareContent(
        item.title || "Daily Prayer",
        item.prayer_text || ""
    );
});

card.appendChild(sharePrayerBtn);
                    const image = displayImage(
                        item.image_url,
                        item.title || "Prayer picture"
                    );

                    if (image) card.appendChild(image);

                    const video = displayVideo(item.video_url);

                    if (video) card.appendChild(video);

                    prayerSection.appendChild(card);
                });

            } else {

                const message = document.createElement("p");
                message.textContent = "No prayers published yet.";

                prayerSection.appendChild(message);
            }
        }


        // 8. CONNECTION SUCCESS

        if (status) {
            status.textContent =
                "Connected successfully! Welcome to Daily Walk With God.";
        }

    } catch (error) {

        console.error("Website error:", error);

        if (status) {
            status.textContent =
                "Unable to load content: " + error.message;
        }
    }
}


/* =========================================
   10. SEARCH BIBLE CONTENT
========================================= */

const searchInput = document.getElementById("searchInput");
const searchResults = document.getElementById("searchResults");

let searchTimer;

async function searchBibleContent() {

    const keyword = searchInput.value.trim().toLowerCase();

    searchResults.replaceChildren();

    if (keyword.length < 2) {
        searchResults.textContent =
            "Enter at least 2 characters to search.";
        return;
    }

    searchResults.textContent = "Searching...";

    try {

        const [versesResult, devotionalsResult, prayersResult] =
            await Promise.all([

                db.from("daily_verses")
                    .select("*")
                    .limit(500),

                db.from("devotionals")
                    .select("*")
                    .limit(500),

                db.from("prayers")
                    .select("*")
                    .limit(500)
            ]);

        if (versesResult.error) throw versesResult.error;
        if (devotionalsResult.error) throw devotionalsResult.error;
        if (prayersResult.error) throw prayersResult.error;

        const allContent = [
            ...(versesResult.data || []).map(item => ({
                category: "Bible Verse",
                title: item.reference,
                content: item.verse_text,
                image: item.image_url,
                video: item.video_url
            })),

            ...(devotionalsResult.data || []).map(item => ({
                category: "Devotional",
                title: item.title,
                content: (item.scripture || "") + " " + (item.content || ""),
                image: item.image_url,
                video: item.video_url
            })),

            ...(prayersResult.data || []).map(item => ({
                category: "Prayer",
                title: item.title,
                content: item.prayer_text,
                image: item.image_url,
                video: item.video_url
            }))
        ];

        const results = allContent.filter(item => {

            const searchableText =
                (item.title || "") + " " + (item.content || "");

            return searchableText.toLowerCase().includes(keyword);
        });

        searchResults.replaceChildren();

        if (results.length === 0) {
            searchResults.textContent = "No matching content found.";
            return;
        }

        const heading = document.createElement("h3");
        heading.textContent = results.length + " result(s) found";

        searchResults.appendChild(heading);

        results.forEach(item => {

            const card = document.createElement("div");
            card.className = "message-card";

            const category = document.createElement("small");
            category.textContent = item.category;

            const title = document.createElement("h3");
            title.textContent = item.title || "Untitled";

            const content = document.createElement("p");
            content.textContent = item.content || "";

            card.append(category, title, content);

            const image = displayImage(
                item.image,
                item.title
            );

            if (image) card.appendChild(image);

            const video = displayVideo(item.video);

            if (video) card.appendChild(video);

            searchResults.appendChild(card);
        });

    } catch (error) {

        console.error("Search error:", error);

        searchResults.textContent =
            "Search error: " + error.message;
    }
}

if (searchInput && searchResults) {

    searchInput.addEventListener("input", () => {

        clearTimeout(searchTimer);

        searchTimer = setTimeout(
            searchBibleContent,
            400
        );
    });
}

// 9. START WEBSITE

loadWebsiteContent();

/* =========================================
   11. SHARE CONTENT
========================================= */

function shareContent(title, content) {

    const message =
        title + "\n\n" +
        content + "\n\n" +
        "Daily Walk With God – The Police Preacher";

    const whatsappURL =
        "https://wa.me/?text=" + encodeURIComponent(message);

    window.open(whatsappURL, "_blank");
}

/* =========================================
   12. BIBLE READING PROGRESS
========================================= */

const readingChecks = document.querySelectorAll(".reading-check");
const readingProgress = document.getElementById("reading-progress");

function updateReadingProgress() {

    const completed = document.querySelectorAll(
        ".reading-check:checked"
    ).length;

    const total = readingChecks.length;

    if (readingProgress) {
        readingProgress.textContent =
            completed + " of " + total +
            " readings completed.";
    }

    readingChecks.forEach((checkbox, index) => {
        localStorage.setItem(
            "bible-reading-" + index,
            checkbox.checked
        );
    });
}

readingChecks.forEach((checkbox, index) => {

    checkbox.checked =
        localStorage.getItem("bible-reading-" + index) === "true";

    checkbox.addEventListener(
        "change",
        updateReadingProgress
    );
});

updateReadingProgress();

/* =========================================
   13. PRAYER REQUEST SUBMISSION
========================================= */

const prayerForm = document.getElementById("prayerRequestForm");

if (prayerForm) {

    prayerForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const requestInput =
            document.getElementById("prayerRequestText");

        const submitBtn =
            document.getElementById("prayerSubmitBtn");

        const requestStatus =
            document.getElementById("prayerRequestStatus");

        const requestText = requestInput.value.trim();

        if (requestText.length < 5) {
            requestStatus.textContent =
                "Please enter at least 5 characters.";
            return;
        }

        try {

            submitBtn.disabled = true;
            requestStatus.textContent = "Submitting your request...";

            const { error } = await db
                .from("prayer_requests")
                .insert([
                    { request_text: requestText }
                ]);

            if (error) throw error;

            requestStatus.textContent =
                "Your prayer request has been submitted successfully. God bless you!";

            prayerForm.reset();

        } catch (error) {

            console.error("Prayer request error:", error);

            requestStatus.textContent =
                "Unable to submit request: " + error.message;

        } finally {

            submitBtn.disabled = false;
        }
    });
}

/* =========================================
   15. CONTACT FORM SUBMISSION
========================================= */

const contactForm = document.getElementById("contactForm");

if (contactForm) {

    contactForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const name =
            document.getElementById("contactName").value.trim();

        const email =
            document.getElementById("contactEmail").value.trim();

        const message =
            document.getElementById("contactMessage").value.trim();

        const submitBtn =
            document.getElementById("contactSubmitBtn");

        const contactStatus =
            document.getElementById("contactStatus");

        if (message.length < 5) {
            contactStatus.textContent =
                "Please enter at least 5 characters.";
            return;
        }

        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            contactStatus.textContent =
                "Please enter a valid email address.";
            return;
        }

        try {

            submitBtn.disabled = true;
            contactStatus.textContent = "Sending message...";

            const { error } = await db
                .from("contact_messages")
                .insert([{
                    sender_name: name || null,
                    sender_email: email || null,
                    message: message
                }]);

            if (error) throw error;

            contactStatus.textContent =
                "Your message has been sent successfully. Thank you!";

            contactForm.reset();

        } catch (error) {

            console.error("Contact form error:", error);

            contactStatus.textContent =
                "Unable to send message: " + error.message;

        } finally {

            submitBtn.disabled = false;
        }
    });
}
