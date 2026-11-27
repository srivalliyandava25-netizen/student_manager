
const form = document.getElementById("feedbackForm");

// Initialize form submission if form exists
if (form) {
    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const studentName = document.getElementById("studentName").value.trim();
        const rating = document.getElementById("rating").value;
        const comment = document.getElementById("comment").value.trim();

        try {
            const response = await fetch("/feedback", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: studentName,
                    rating: Number(rating),
                    comments: comment
                })
            });

            const data = await response.json();

            alert(data.message || "Request completed");

            if (response.ok) {
                form.reset();
                // Reload feedback table after successful submission
                loadFeedback();
            }
        } catch (error) {
            console.error("Feedback submission failed:", error);
            alert("Unable to connect to the server. Please try again.");
        }
    });
}

// Initialize feedback loading if on feedback page
async function loadFeedback() {
    const feedbackList = document.getElementById("feedbackList");
    const feedbackTable = document.getElementById("feedbackTable");
    const emptyState = document.getElementById("emptyState");

    if (!feedbackList && !feedbackTable) return;

    try {
        const response = await fetch("/feedback");
        const feedback = await response.json();

        if (feedback.length === 0) {
            if (emptyState) {
                emptyState.style.display = "block";
            }
            if (feedbackTable) {
                feedbackTable.style.display = "none";
            }
        } else {
            if (emptyState) {
                emptyState.style.display = "none";
            }
            if (feedbackTable) {
                feedbackTable.style.display = "table";
            }

            const tbody = feedbackTable ? feedbackTable.querySelector('tbody') : null;

            if (tbody) {
                tbody.innerHTML = '';

                feedback.forEach((item) => {
                    const tr = document.createElement('tr');

                    const nameTd = document.createElement('td');
                    nameTd.textContent = item.name;
                    nameTd.className = 'name-col';

                    const ratingTd = document.createElement('td');
                    ratingTd.textContent = item.rating + '/5';
                    ratingTd.className = 'rating-col';

                    const commentsTd = document.createElement('td');
                    commentsTd.textContent = item.comments;

                    const dateTd = document.createElement('td');
                    const date = new Date(item.createdAt);
                    dateTd.textContent = date.toLocaleDateString();

                    tr.appendChild(nameTd);
                    tr.appendChild(ratingTd);
                    tr.appendChild(commentsTd);
                    tr.appendChild(dateTd);
                    tbody.appendChild(tr);
                });
            }
        }
    } catch (error) {
        console.error("Error loading feedback:", error);
        if (emptyState) {
            emptyState.style.display = "block";
            emptyState.querySelector('p').textContent = "Error loading feedback. Please try again.";
        }
    }
}

// Run feedback loading on page DOMContentLoaded
document.addEventListener('DOMContentLoaded', loadFeedback);
