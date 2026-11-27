const form = document.getElementById("feedbackForm");
const feedbackTable = document.getElementById("feedbackTable");
const emptyState = document.getElementById("emptyState");

// Display success and error messages
function showMessage(message, type) {
    if (!form) return;

    let status = document.getElementById("feedbackStatus");

    if (!status) {
        status = document.createElement("div");
        status.id = "feedbackStatus";
        status.className = "feedback-status";
        status.setAttribute("role", "status");
        form.insertAdjacentElement("afterend", status);
    }

    status.textContent = message;
    status.className = `feedback-status ${type}`;
}

// Submit feedback
if (form) {
    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const studentName = document.getElementById("studentName").value.trim();
        const rating = Number(document.getElementById("rating").value);
        const comment = document.getElementById("comment").value.trim();
        const submitButton = form.querySelector('button[type="submit"]');

        if (!studentName || !comment || !rating) {
            showMessage("Please complete all fields.", "error");
            return;
        }

        if (rating < 1 || rating > 5) {
            showMessage("Please select a valid rating.", "error");
            return;
        }

        submitButton.disabled = true;
        submitButton.textContent = "Submitting...";

        try {
            const response = await fetch("/feedback", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: studentName,
                    rating,
                    comments: comment
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to submit feedback.");
            }

            form.reset();
            showMessage("Your feedback was submitted successfully!", "success");

            await loadFeedback();

        } catch (error) {
            console.error("Feedback submission error:", error);
            showMessage(error.message || "Unable to submit feedback. Please try again.", "error");
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = "Submit Feedback";
        }
    });
}

// Load and display feedback
async function loadFeedback() {
    if (!feedbackTable) return;

    const tbody = feedbackTable.querySelector("tbody");

    if (!tbody) return;

    try {
        const response = await fetch("/feedback");

        if (!response.ok) {
            throw new Error("Unable to load feedback.");
        }

        const feedback = await response.json();

        tbody.innerHTML = "";

        if (!Array.isArray(feedback) || feedback.length === 0) {
            feedbackTable.style.display = "none";

            if (emptyState) {
                emptyState.style.display = "block";
            }

            return;
        }

        if (emptyState) {
            emptyState.style.display = "none";
        }

        feedbackTable.style.display = "table";

        feedback.forEach((item) => {
            const row = document.createElement("tr");

            const values = [
                ["Name", item.name, "name-col"],
                ["Rating", `${item.rating}/5`, "rating-col"],
                ["Comments", item.comments, ""],
                ["Submitted", item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "N/A", ""]
            ];

            values.forEach(([label, value, className]) => {
                const cell = document.createElement("td");
                cell.textContent = value ?? "";
                cell.setAttribute("data-label", label);

                if (className) {
                    cell.className = className;
                }

                row.appendChild(cell);
            });

            tbody.appendChild(row);
        });

    } catch (error) {
        console.error("Feedback loading error:", error);

        feedbackTable.style.display = "none";

        if (emptyState) {
            emptyState.style.display = "block";
            emptyState.querySelector("h3").textContent = "Unable to Load Feedback";
            emptyState.querySelector("p").textContent = "Please refresh the page and try again.";
        }
    }
}

document.addEventListener("DOMContentLoaded", loadFeedback);
