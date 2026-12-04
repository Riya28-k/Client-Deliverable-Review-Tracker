
const submissionForm = document.getElementById("submissionForm");
const deliverablesContainer = document.getElementById("deliverables");
const formMessage = document.getElementById("formMessage");
const submitBtn = document.getElementById("submitBtn");

// Prevent HTML injection when displaying user input
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Load all deliverables
async function loadDeliverables() {
    try {
        const response = await fetch("/api/deliverables");

        if (!response.ok) {
            throw new Error("Unable to load deliverables.");
        }

        const deliverables = await response.json();

        if (deliverables.length === 0) {
            deliverablesContainer.innerHTML =
                "<p>No deliverables submitted yet.</p>";
            return;
        }

        deliverablesContainer.innerHTML = deliverables.map(item => `
            <div class="deliverable-item">
                <h3>${escapeHTML(item.title)}</h3>

                <p>
                    <strong>GitHub:</strong>
                    <a href="${escapeHTML(item.github_url)}"
                       target="_blank"
                       rel="noopener noreferrer">
                       View Repository
                    </a>
                </p>

                <p>
                    <strong>Description:</strong>
                    ${escapeHTML(item.description || "No description")}
                </p>

                <p>
                    <strong>Status:</strong>
                    ${escapeHTML(item.status)}
                </p>

                ${item.feedback ? `
                    <p>
                        <strong>Feedback:</strong>
                        ${escapeHTML(item.feedback)}
                    </p>
                ` : ""}

                <div class="review-actions">
                    <button class="approve-btn"
                        data-id="${item.id}"
                        data-action="approve">
                        Approve
                    </button>

                    <button class="changes-btn"
                        data-id="${item.id}"
                        data-action="changes">
                        Request Changes
                    </button>
                </div>

                <div class="feedback">
                    <textarea
                        id="feedback-${item.id}"
                        placeholder="Enter feedback if changes are required..."
                    ></textarea>

                    <button data-id="${item.id}"
                        data-action="submit-changes"
                        class="changes-btn">
                        Submit Feedback
                    </button>
                </div>
            </div>
        `).join("");

    } catch (error) {
        deliverablesContainer.innerHTML =
            `<p class="message">${escapeHTML(error.message)}</p>`;
    }
}

// Submit a new deliverable
submissionForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const title = document.getElementById("title").value.trim();
    const github_url = document.getElementById("githubUrl").value.trim();
    const description = document.getElementById("description").value.trim();

    formMessage.textContent = "";
    formMessage.style.color = "red";

    if (!title) {
        formMessage.textContent = "Please enter a deliverable title.";
        return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Submitting...";

    try {
        const response = await fetch("/api/deliverables", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title,
                github_url,
                description
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Submission failed.");
        }

        formMessage.style.color = "green";
        formMessage.textContent = "Deliverable submitted successfully!";

        submissionForm.reset();

        await loadDeliverables();

    } catch (error) {
        formMessage.style.color = "red";
        formMessage.textContent = error.message;

    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Submit Deliverable";
    }
});

// Handle approval and change requests
deliverablesContainer.addEventListener("click", async function(event) {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    if (action === "changes") {
        document.getElementById(`feedback-${id}`).focus();
        return;
    }

    let status;
    let feedback = "";

    if (action === "approve") {
        status = "Approved";
    } else if (action === "submit-changes") {
        status = "Changes Requested";

        feedback = document.getElementById(`feedback-${id}`).value.trim();

        if (!feedback) {
            alert("Feedback is required when requesting changes.");
            return;
        }
    } else {
        return;
    }

    button.disabled = true;

    try {
        const response = await fetch(`/api/deliverables/${id}/review`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                status,
                feedback
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Review failed.");
        }

        alert(result.message);
        await loadDeliverables();

    } catch (error) {
        alert(error.message);
        button.disabled = false;
    }
});

// Load deliverables when the page opens
loadDeliverables();
