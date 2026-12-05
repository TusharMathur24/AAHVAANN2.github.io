/*
 * AAHVAANN form delivery
 * Sends website enquiries to aahvaann24@gmail.com through FormSubmit.
 * FormSubmit requires one-time email activation before delivery begins.
 */
document.addEventListener("submit", async function (event) {
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || form.dataset.emailForm !== "true") return;

    // Stop older demo mailto handlers from intercepting these forms.
    event.preventDefault();
    event.stopImmediatePropagation();

    if (!form.reportValidity()) return;

    const status = form.querySelector(
        '[id$="status"], .form-status, [role="status"]'
    );
    const submitButton = form.querySelector('button[type="submit"], input[type="submit"]');
    const originalButtonText = submitButton
        ? (submitButton.textContent || submitButton.value)
        : "";

    if (status) {
        status.textContent = "Sending your message…";
        status.setAttribute("aria-live", "polite");
    }
    if (submitButton) {
        submitButton.disabled = true;
        if (submitButton.tagName === "INPUT") submitButton.value = "Sending…";
        else submitButton.textContent = "Sending…";
    }

    try {
        const formData = new FormData(form);
        const emailField = form.querySelector(
            'input[type="email"], input[name="email"], input[name="hostEmail"]'
        );
        if (emailField && emailField.value) {
            formData.set("_replyto", emailField.value);
        }

        const response = await fetch(
            "https://formsubmit.co/ajax/aahvaann24@gmail.com",
            {
                method: "POST",
                body: formData,
                headers: { "Accept": "application/json" }
            }
        );

        let result = {};
        try {
            result = await response.json();
        } catch (_) {
            throw new Error("The email service returned an unexpected response.");
        }

        if (!response.ok || result.success === "false" || result.success === false) {
            throw new Error(result.message || "The message could not be sent.");
        }

        if (status) {
            status.textContent =
                "Thank you! Your message has been submitted to AAHVAANN. We’ll get back to you soon.";
        }
        form.reset();
    } catch (error) {
        console.error("AAHVAANN form submission error:", error);
        if (status) {
            status.textContent =
                "Sorry, your message could not be sent right now. Please try again or email aahvaann24@gmail.com directly.";
        }
    } finally {
        if (submitButton) {
            submitButton.disabled = false;
            if (submitButton.tagName === "INPUT") submitButton.value = originalButtonText;
            else submitButton.textContent = originalButtonText;
        }
    }
}, true);
