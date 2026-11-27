const form = document.getElementById("feedbackForm");
const table = document.getElementById("feedbackTable");
const emptyState = document.getElementById("emptyState");

function showMessage(message, type) {
    let status = document.getElementById("feedbackStatus");

    if (!status) {
        status = document.createElement("p");
        status.id = "feedbackStatus";
        status.setAttribute("role", "status");
        form.insertAdjacentElement("afterend", status);
    }

    status.className = `feedback-status ${type}`;
    status.textContent = message;
}

async function loadFeedback() {
    if (!table) return;

    const tbody = table.querySelector("tbody");

    try {
        const response = await fetch("/feedback", { cache: "no-store" });

        if (!response.ok) {
            throw new Error("Could not load feedback.");
        }

        const feedback = await response.json();
        tbody.replaceChildren();

        if (!Array.isArray(feedback) || feedback.length === 0) {
            table.style.display = "none";
            if (emptyState) emptyState.style.display = "block";
            return;
        }

        if (emptyState) emptyState.style.display = "none";
        table.style.display = "table";

        feedback.forEach(item => {
            const row = document.createElement("tr");

            const values = [
                ["Name", item.name ?? item.studentName ?? "Unknown"],
                ["Rating", `${item.rating ?? 0}/5`],
                ["Comments", item.comments ?? item.comment ?? ""],
                ["Submitted", item.createdAt
                    ? new Date(item.createdAt).toLocaleDateString()
                    : "N/A"]
            ];

            values.forEach(([label, value], index) => {
                const cell = document.createElement("td");
                cell.textContent = value;
                cell.dataset.label = label;

                if (index === 0) cell.classList.add("name-col");
                if (index === 1) cell.classList.add("rating-col");

                row.appendChild(cell);
            });

            tbody.appendChild(row);
        });

    } catch (error) {
        console.error("Loading feedback failed:", error);

        table.style.display = "none";

        if (emptyState) {
            emptyState.style.display = "block";
            emptyState.querySelector("h3").textContent = "Unable to Load Feedback";
            emptyState.querySelector("p").textContent = error.message;
        }
    }
}

if (form) {
    form.addEventListener("submit", async event => {
        event.preventDefault();

        const name = document.getElementById("studentName").value.trim();
        const rating = Number(document.getElementById("rating").value);
        const comments = document.getElementById("comment").value.trim();

        if (!name || !comments || !Number.isInteger(rating) || rating < 1 || rating > 5) {
            showMessage("Please enter your name, select a rating and write your comments.", "error");
            return;
        }

        const button = form.querySelector('button[type="submit"]');
        button.disabled = true;
        button.textContent = "Submitting...";

        try {
            const response = await fetch("/feedback", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, rating, comments })
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(data.message || "Feedback submission failed.");
            }

            form.reset();
            showMessage("Feedback submitted successfully!", "success");

            await loadFeedback();

        } catch (error) {
            console.error("Submission failed:", error);
            showMessage(error.message || "Unable to submit feedback. Try again.", "error");
        } finally {
            button.disabled = false;
            button.textContent = "Submit Feedback";
        }
    });
}

document.addEventListener("DOMContentLoaded", loadFeedback);
