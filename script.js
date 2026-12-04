
// =============================================================
// 3.06 Reviews: Maple Street Bakery
// =============================================================

const API = "https://script.google.com/macros/s/AKfycbySJB0hNiSXP1Ma-AbeDL1Vx71WOvQDZZ5c57RXAykQKXuxdrvyRf4Rs0xQ7yJY5NRk1Q/exec";

const form = document.getElementById("review-form");
const submitButton = document.getElementById("submit-button");
const message = document.getElementById("message");
const reviewsBox = document.getElementById("reviews");
const summary = document.getElementById("summary");


// ---------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------

function clean(text) {
  return String(text ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function stars(rating) {
  const count = Number(rating) || 0;
  return "★".repeat(count) + "☆".repeat(5 - count);
}

function showMessage(text, type) {
  message.textContent = text;
  message.className = "message " + type;
}


// ---------------------------------------------------------------
// STEP 1: GET the reviews
// ---------------------------------------------------------------

async function loadReviews() {
  const response = await fetch(API);

  if (!response.ok) {
    throw new Error("HTTP " + response.status);
  }

  return await response.json();
}


// ---------------------------------------------------------------
// STEP 2: Show the reviews on the page
// ---------------------------------------------------------------

function showReviews(reviews) {
  if (reviews.length === 0) {
    summary.textContent = "";
    reviewsBox.innerHTML = "<p>No reviews yet, please leave us one.</p>";
    return;
  }

  let total = 0;

  reviews.forEach(function(review) {
    total = total + Number(review.rating);
  });

  const average = (total / reviews.length).toFixed(1);

  summary.textContent = average + " out of 5 || " + reviews.length + " reviews";

  let html = "";

  reviews.forEach(function(review) {
    html += `
      <article class="review">
        <h3>${clean(review.name)}</h3>
        <span class="stars" aria-label="${clean(review.rating)} of 5 stars">
          ${stars(review.rating)}
        </span>
        <p>${clean(review.comment)}</p>
        <p>Order Type: ${clean(review.orderType || "Not provided")}</p>
        <p>Would Recommend: ${clean(review.recommend || "Not provided")}</p>
        <p>Wait Time: ${clean(review.waitTime || "Not provided")}</p>
        <p class="date">${clean(review.date)}</p>
      </article>`;
  });

  reviewsBox.innerHTML = html;
}

async function startReviews() {
  reviewsBox.innerHTML = "Loading....";

  try {
    const reviews = await loadReviews();
    showReviews(reviews);
  } catch (error) {
    console.log(error);
    reviewsBox.innerHTML = "<p>Can't load reviews right now.</p>";
  }
}


// ---------------------------------------------------------------
// STEP 3: POST one new review
// ---------------------------------------------------------------

async function sendReview(review) {
  const response = await fetch(API, {
    method: "POST",
    body: JSON.stringify(review)
  });

  if (!response.ok) {
    throw new Error("HTTP " + response.status);
  }

  const reply = await response.json();

  if (reply.result !== "success") {
    throw new Error(reply.message || "The sheet didn't save the review");
  }
}


// ---------------------------------------------------------------
// STEP 4: Form validation and submission
// ---------------------------------------------------------------

async function postReview(event) {
  event.preventDefault();

  const review = {
    name: document.getElementById("name").value.trim(),
    rating: document.getElementById("rating").value,
    orderType: document.getElementById("order-type").value,
    recommend: document.getElementById("recommend").value,
    waitTime: document.getElementById("wait-time").value,
    comment: document.getElementById("comment").value.trim()
  };

  // Check every required field
  if (review.name === "") {
    showMessage("Please enter your name.", "error");
    return;
  }

  if (review.rating === "") {
    showMessage("Please choose a rating.", "error");
    return;
  }

  if (review.orderType === "") {
    showMessage("Please choose an order type.", "error");
    return;
  }

  if (review.recommend === "") {
    showMessage("Please choose whether you would recommend us.", "error");
    return;
  }

  if (review.waitTime === "") {
    showMessage("Please select your wait time.", "error");
    return;
  }

  if (review.comment === "") {
    showMessage("Please write a review before submitting.", "error");
    return;
  }

  submitButton.disabled = true;
  showMessage("Posting your review...", "");

  try {
    await sendReview(review);
    showMessage("Thanks for the review!", "success");
    form.reset();
    await startReviews();
  } catch (error) {
    console.log(error);
    showMessage("Something went wrong. Your review did not post.", "error");
  } finally {
    submitButton.disabled = false;
  }
}


// ---------------------------------------------------------------
// Start it up
// ---------------------------------------------------------------

startReviews();
form.addEventListener("submit", postReview);
