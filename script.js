/*
  AAHVAANN front-end prototype.

  Before publishing:
  1. Add your business email below.
  2. Confirm your experience descriptions and operating process.
  3. Replace demo photography with permission-approved assets.

  This file does not create bookings or send data to a server.
*/

const CONTACT_EMAIL = "";

const experiences = {
    weddings: {
        title: "Indian weddings",
        interest: "Indian weddings",
        description:
            "Explore the possibility of joining a wedding celebration as an invited guest, with a participating family's consent.",
        points: [
            "Which gatherings or ceremonies the family wishes to share.",
            "Guest numbers, timing and appropriate participation.",
            "Clothing guidance and photography preferences.",
            "Any costs, meals, transport arrangements and cancellation terms."
        ]
    },

    festivals: {
        title: "Festivals & traditions",
        interest: "Festivals & traditions",
        description:
            "Express interest in locally hosted participation around celebrations such as Holi, Diwali and Navratri.",
        points: [
            "The celebration, location and suitable dates.",
            "Activities the host is comfortable sharing.",
            "Practical guidance and expectations for participation.",
            "Any costs, suitability considerations and included arrangements."
        ]
    },

    culture: {
        title: "Food, family & culture",
        interest: "Food, family & culture",
        description:
            "Discover possible invitations built around regional food, conversations and cultural exchange with willing hosts.",
        points: [
            "The type of visit, meal or cultural activity.",
            "The host's preferences and the expected duration.",
            "Dietary requirements and whether they can be accommodated.",
            "Any costs, accessibility considerations and transport arrangements."
        ]
    }
};

/* Navigation */

const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#navigation");

function closeMenu() {
    navigation.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.textContent = "Menu";
}

menuButton.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.textContent = isOpen ? "Close" : "Menu";
});

navigation.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", closeMenu);
});

document.addEventListener("keydown", event => {
    if (
        event.key === "Escape" &&
        navigation.classList.contains("open")
    ) {
        closeMenu();
        menuButton.focus();
    }
});

window.addEventListener("resize", () => {
    if (window.innerWidth > 780) closeMenu();
});

/* Category filters */

const filterButtons = document.querySelectorAll("[data-filter]");
const cards = document.querySelectorAll("[data-category]");
const filterStatus = document.querySelector("#filter-status");
const searchCategory = document.querySelector("#search-category");

function filterExperiences(category) {
    const validCategory =
        category === "all" || experiences[category] ? category : "all";

    cards.forEach(card => {
        card.hidden =
            validCategory !== "all" &&
            card.dataset.category !== validCategory;
    });

    filterButtons.forEach(button => {
        const isActive = button.dataset.filter === validCategory;

        button.classList.toggle("active", isActive);
        button.setAttribute("aria-pressed", String(isActive));
    });

    searchCategory.value = validCategory;

    filterStatus.textContent =
        validCategory === "all"
            ? "Showing all three experience categories. These are concepts, not live listings."
            : `Showing ${experiences[validCategory].title}. This is an experience concept, not a live listing.`;
}

filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        filterExperiences(button.dataset.filter);
    });
});

/* Discovery form: filters concepts and saves preferences */

const discoveryForm = document.querySelector("#discovery-form");
const destinationInput = document.querySelector("#destination");
const travelDateInput = document.querySelector("#travel-date");
const interestInput = document.querySelector("#interest");

discoveryForm.addEventListener("submit", event => {
    event.preventDefault();

    const category = searchCategory.value;
    const destination =
        document.querySelector("#search-destination").value;
    const date = document.querySelector("#search-date").value;

    filterExperiences(category);

    destinationInput.value = destination;
    travelDateInput.value = date;
    interestInput.value =
        category === "all"
            ? "Help me choose"
            : experiences[category].interest;

    const preferences = [];

    if (destination) preferences.push(`destination: ${destination}`);
    if (date) preferences.push(`travel date: ${date}`);

    if (preferences.length) {
        filterStatus.textContent +=
            ` Saved your ${preferences.join(" and ")} for the enquiry form. Availability has not been checked.`;
    }

    document.querySelector("#experiences").scrollIntoView({
        behavior: reducedMotion() ? "auto" : "smooth"
    });
});

/* Destination preference buttons */

document.querySelectorAll("[data-destination]").forEach(button => {
    button.addEventListener("click", () => {
        const destination = button.dataset.destination;

        destinationInput.value = destination;

        document.querySelector("#search-destination").value =
            destination;

        if (!interestInput.value) {
            interestInput.value = "Help me choose";
        }

        goToEnquiry(destinationInput);
    });
});

/* General interest links */

document.querySelectorAll("[data-interest]").forEach(link => {
    link.addEventListener("click", () => {
        interestInput.value = link.dataset.interest;
    });
});

/* Experience details dialog */

const dialog = document.querySelector("#experience-dialog");
const dialogTitle = document.querySelector("#dialog-title");
const dialogDescription = document.querySelector("#dialog-description");
const dialogList = document.querySelector("#dialog-list");
const dialogEnquire = document.querySelector("#dialog-enquire");

let currentExperience = null;

document.querySelectorAll("[data-details]").forEach(button => {
    button.addEventListener("click", () => {
        const key = button.dataset.details;
        const experience = experiences[key];

        if (!experience) return;

        currentExperience = key;
        dialogTitle.textContent = experience.title;
        dialogDescription.textContent = experience.description;

        dialogList.replaceChildren();

        experience.points.forEach(point => {
            const item = document.createElement("li");
            item.textContent = point;
            dialogList.appendChild(item);
        });

        dialog.showModal();
        document.body.classList.add("modal-open");
    });
});

document.querySelector(".dialog-close").addEventListener("click", () => {
    dialog.close();
});

dialog.addEventListener("close", () => {
    document.body.classList.remove("modal-open");
});

dialogEnquire.addEventListener("click", () => {
    if (currentExperience) {
        interestInput.value = experiences[currentExperience].interest;
    }

    dialog.close();
    goToEnquiry(interestInput);
});

/* Shared scroll/focus helpers */

function reducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function goToEnquiry(field) {
    document.querySelector("#enquire").scrollIntoView({
        behavior: reducedMotion() ? "auto" : "smooth"
    });

    field.focus({ preventScroll: true });
}

/* External image fallback */

function handleImageFailure(image) {
    const wrapper = image.closest("[data-fallback]");

    if (!wrapper || wrapper.classList.contains("image-fallback")) {
        return;
    }

    wrapper.classList.add("image-fallback");
    image.hidden = true;

    const label = document.createElement("span");
    label.className = "fallback-label";
    label.textContent = wrapper.dataset.fallback;

    wrapper.appendChild(label);
}

document.querySelectorAll("img").forEach(image => {
    image.addEventListener("error", () => {
        handleImageFailure(image);
    });

    if (image.complete && image.naturalWidth === 0) {
        handleImageFailure(image);
    }
});

/* Enquiry form */

document.querySelector("#enquiry-form").addEventListener(
    "submit",
    event => {
        event.preventDefault();

        const status = document.querySelector("#form-status");

        if (!CONTACT_EMAIL) {
            status.textContent =
                "This preview is not connected to a contact email yet. No enquiry has been sent. Add CONTACT_EMAIL in script.js before publishing.";
            return;
        }

        const data = new FormData(event.currentTarget);

        const subject = `AAHVAANN enquiry: ${data.get("interest")}`;

        const body = [
            `Name: ${data.get("name")}`,
            `Email: ${data.get("email")}`,
            `Country: ${data.get("country") || "Not provided"}`,
            `Interest: ${data.get("interest")}`,
            `Preferred destination: ${data.get("destination") || "Not provided"}`,
            `Preferred travel date: ${data.get("travel-date") || "Not provided"}`,
            "",
            "Message:",
            data.get("message")
        ].join("\n");

        window.location.href =
            `mailto:${CONTACT_EMAIL}` +
            `?subject=${encodeURIComponent(subject)}` +
            `&body=${encodeURIComponent(body)}`;

        status.textContent =
            "An email draft has been requested in your email app. Review and send it there to complete your enquiry. If nothing opens, check your email app configuration.";
    }
);

document.querySelector("#year").textContent =
    new Date().getFullYear();