/* ==============================
   BOOK EXPLORER - JAVASCRIPT
   ============================== */

// Get HTML elements
const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const searchType = document.getElementById("searchType");
const bookResults = document.getElementById("bookResults");
const searchMessage = document.getElementById("searchMessage");
const pagination = document.getElementById("pagination");

// Pagination settings
const booksPerPage = 20;
let currentPage = 1;
let totalPages = 1;

// Remember the current search
let lastSearchTerm = "";
let lastSearchType = "title";


// Search for books
searchForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const searchTerm = searchInput.value.trim();
    const type = searchType.value;

    if (searchTerm === "") {
        searchMessage.textContent = "Please enter something to search for.";
        return;
    }

    lastSearchTerm = searchTerm;
    lastSearchType = type;
    currentPage = 1;

    searchBooks(searchTerm, type, currentPage);

});


// Connect to the Open Library API
async function searchBooks(searchTerm, type, page) {

    bookResults.innerHTML = "";
    pagination.innerHTML = "";

    searchMessage.textContent = "Searching for books...";

    try {

        // Choose the correct search category
        const searchParameters = new URLSearchParams();

        if (type === "title") {
            searchParameters.append("title", searchTerm);
        }
        else if (type === "author") {
            searchParameters.append("author", searchTerm);
        }
        else if (type === "genre") {
            searchParameters.append("subject", searchTerm);
        }

        searchParameters.append("limit", booksPerPage);
        searchParameters.append("page", page);

        const apiURL =
            "https://openlibrary.org/search.json?" +
            searchParameters.toString();

        // Request book information
        const response = await fetch(apiURL);

        if (!response.ok) {
            throw new Error("Unable to retrieve book information.");
        }

        const data = await response.json();

        // Check for search results
        if (data.docs.length === 0) {
            searchMessage.textContent =
                "No books found. Try another search.";
            return;
        }

        // Calculate total pages
        totalPages = Math.ceil(data.numFound / booksPerPage);

        searchMessage.textContent =
            "Found " + data.numFound + " books.";

        // Display the books
        data.docs.forEach(function(book) {
            displayBook(book);
        });

        // Display pagination controls
        displayPagination();

    }

    catch (error) {

        searchMessage.textContent =
            "Something went wrong. Please try again.";

        console.error("Search error:", error);

    }

}


// Display pagination controls
function displayPagination() {

    pagination.innerHTML = "";

    // Previous button
    const previousButton = document.createElement("button");

    previousButton.textContent = "Previous";

    previousButton.disabled = currentPage === 1;

    previousButton.addEventListener("click", function() {

        if (currentPage > 1) {

            currentPage--;

            searchBooks(
                lastSearchTerm,
                lastSearchType,
                currentPage
            );

        }

    });

    // Page number
    const pageNumber = document.createElement("span");

    pageNumber.textContent =
        "Page " + currentPage + " of " + totalPages;

    // Next button
    const nextButton = document.createElement("button");

    nextButton.textContent = "Next";

    nextButton.disabled = currentPage >= totalPages;

    nextButton.addEventListener("click", function() {

        if (currentPage < totalPages) {

            currentPage++;

            searchBooks(
                lastSearchTerm,
                lastSearchType,
                currentPage
            );

        }

    });

    // Add pagination elements
    pagination.appendChild(previousButton);
    pagination.appendChild(pageNumber);
    pagination.appendChild(nextButton);

}


// Display individual book cards
function displayBook(book) {

    // Create book card
    const bookCard = document.createElement("div");
    bookCard.className = "book-card";

    // Create book cover
    const bookImage = document.createElement("img");

    bookImage.alt = "Book cover for " + (book.title || "Unknown Book");

    if (book.cover_i) {

        bookImage.src =
            "https://covers.openlibrary.org/b/id/" +
            book.cover_i + "-M.jpg";

        bookImage.onerror = function() {
            bookImage.style.display = "none";
        };

    }
    else {
        bookImage.style.display = "none";
    }

    // Create book title
    const bookTitle = document.createElement("h3");

    bookTitle.textContent = book.title || "Unknown Title";

    // Create author name
    const authorName = document.createElement("p");

    authorName.textContent =
        "Author: " +
        (book.author_name
            ? book.author_name.join(", ")
            : "Unknown Author");

    // Create publication year
    const publicationYear = document.createElement("p");

    publicationYear.textContent =
        "First Published: " +
        (book.first_publish_year || "Unknown");

    // Create details button
    const detailsButton = document.createElement("button");

    detailsButton.textContent = "View Details";

    // Create details area
    const detailsArea = document.createElement("p");

    detailsArea.style.display = "none";

    // Get additional book information
    detailsButton.addEventListener("click", async function() {

        if (detailsArea.style.display === "block") {
            detailsArea.style.display = "none";
            detailsButton.textContent = "View Details";
            return;
        }

        detailsArea.style.display = "block";
        detailsArea.textContent = "Loading book details...";

        detailsButton.textContent = "Hide Details";

        if (!book.key) {
            detailsArea.textContent =
                "Additional information is unavailable.";
            return;
        }

        try {

            const detailsURL =
                "https://openlibrary.org" + book.key + ".json";

            const response = await fetch(detailsURL);

            if (!response.ok) {
                throw new Error("Unable to load book details.");
            }

            const details = await response.json();

            let description = details.description;

            if (typeof description === "object" && description !== null) {
                description = description.value;
            }

            detailsArea.textContent =
                description || "No description is available for this book.";

        }

        catch (error) {

            detailsArea.textContent =
                "Unable to load additional information.";

            console.error("Details error:", error);

        }

    });

    // Add elements to the book card
    bookCard.appendChild(bookImage);
    bookCard.appendChild(bookTitle);
    bookCard.appendChild(authorName);
    bookCard.appendChild(publicationYear);
    bookCard.appendChild(detailsButton);
    bookCard.appendChild(detailsArea);

    // Add book card to the results section
    bookResults.appendChild(bookCard);

}