document.addEventListener("DOMContentLoaded", () => {
  const activitiesList = document.getElementById("activities-list");
  const activitySelect = document.getElementById("activity");
  const signupForm = document.getElementById("signup-form");
  const messageDiv = document.getElementById("message");

  function showMessage(text, type) {
    messageDiv.textContent = text;
    messageDiv.className = type;
    messageDiv.classList.remove("hidden");
    setTimeout(() => {
      messageDiv.classList.add("hidden");
    }, 5000);
  }

  async function fetchActivities() {
    try {
      const response = await fetch("/activities");
      const activities = await response.json();

      activitiesList.innerHTML = "";
      activitySelect.innerHTML = '<option value="">-- Select an activity --</option>';

      Object.entries(activities).forEach(([name, details]) => {
        const activityCard = document.createElement("div");
        activityCard.className = "activity-card";

        const spotsLeft = details.max_participants - details.participants.length;

        const titleEl = document.createElement("h4");
        titleEl.textContent = name;

        const descEl = document.createElement("p");
        descEl.textContent = details.description;

        const schedEl = document.createElement("p");
        schedEl.innerHTML = "<strong>Schedule:</strong> ";
        schedEl.appendChild(document.createTextNode(details.schedule));

        const availEl = document.createElement("p");
        availEl.innerHTML = "<strong>Availability:</strong> ";
        availEl.appendChild(document.createTextNode(spotsLeft + " spots left"));

        const participantsSection = document.createElement("div");
        participantsSection.className = "participants-section";

        const partTitle = document.createElement("p");
        partTitle.className = "participants-title";
        partTitle.innerHTML = "<strong>Participants:</strong>";
        participantsSection.appendChild(partTitle);

        if (details.participants.length > 0) {
          const ul = document.createElement("ul");
          ul.className = "participants-list";

          details.participants.forEach((participant) => {
            const li = document.createElement("li");
            li.className = "participant-item";

            const span = document.createElement("span");
            span.textContent = participant;

            const deleteBtn = document.createElement("button");
            deleteBtn.type = "button";
            deleteBtn.className = "delete-btn";
            deleteBtn.title = "Unregister participant";
            deleteBtn.setAttribute("aria-label", "Unregister " + participant);
            deleteBtn.textContent = "X";

            deleteBtn.addEventListener("click", async () => {
              try {
                const res = await fetch(
                  "/activities/" + encodeURIComponent(name) + "/unregister?email=" + encodeURIComponent(participant),
                  { method: "DELETE" }
                );
                const data = await res.json();
                if (res.ok) {
                  showMessage(data.message, "success");
                  await fetchActivities();
                } else {
                  showMessage(data.detail || "Failed to unregister participant", "error");
                }
              } catch (err) {
                showMessage("Failed to unregister participant. Please try again.", "error");
                console.error("Error unregistering:", err);
              }
            });

            li.appendChild(span);
            li.appendChild(deleteBtn);
            ul.appendChild(li);
          });

          participantsSection.appendChild(ul);
        } else {
          const emptyEl = document.createElement("p");
          emptyEl.className = "no-participants";
          emptyEl.textContent = "No participants yet.";
          participantsSection.appendChild(emptyEl);
        }

        activityCard.appendChild(titleEl);
        activityCard.appendChild(descEl);
        activityCard.appendChild(schedEl);
        activityCard.appendChild(availEl);
        activityCard.appendChild(participantsSection);
        activitiesList.appendChild(activityCard);

        const option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        activitySelect.appendChild(option);
      });
    } catch (error) {
      activitiesList.innerHTML = "<p>Failed to load activities. Please try again later.</p>";
      console.error("Error fetching activities:", error);
    }
  }

  signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = document.getElementById("email").value;
    const activity = document.getElementById("activity").value;

    try {
      const response = await fetch(
        "/activities/" + encodeURIComponent(activity) + "/signup?email=" + encodeURIComponent(email),
        { method: "POST" }
      );
      const result = await response.json();

      if (response.ok) {
        showMessage(result.message, "success");
        signupForm.reset();
        await fetchActivities();
      } else {
        showMessage(result.detail || "An error occurred", "error");
      }
    } catch (error) {
      showMessage("Failed to sign up. Please try again.", "error");
      console.error("Error signing up:", error);
    }
  });

  fetchActivities();
});
