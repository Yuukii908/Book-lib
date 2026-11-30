
console.log("BOOKNOTES UI initialized.");

// Smooth scroll for internal navigation
document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
        const target = document.querySelector(link.getAttribute("href"));

        if (target) {
            event.preventDefault();
            target.scrollIntoView({
                behavior: "smooth"
            });
        }
    });
});

const searchButton = document.querySelector("#search-book");


if (searchButton) {
    searchButton.addEventListener("click", async () => {
        
        const isbnInput = document.querySelector('#isbn');
        const isbn = isbnInput.value.trim();

        const message = document.querySelector("#search-message");
        const preview = document.querySelector("#book-preview");

        if (!isbn) {
            message.textContent = "Please enter an ISBN first.";
            return;
        }

        searchButton.disabled = true;
        searchButton.textContent = "Searching...";
        message.textContent = "Looking for your book...";
        preview.classList.add("hidden");

        try {
            const response = await fetch(
            `/books/search/${encodeURIComponent(isbn)}`
            );

            const data = await response.json();

            if(!response.ok) {
                throw new Error(data.message);
            }

            document.querySelector('#title').value = data.title;
            document.querySelector('#author').value = data.author;

            document.querySelector('#preview-title').textContent = data.title;
            document.querySelector('#preview-author').textContent = data.author;

            const cover = document.querySelector('#preview-cover');

            if(data.coverId){
                cover.src = 'https://covers.openlibrary.org/b/id/${data.coverId}-M.jpg';
                cover.style.display = "block";
            } else {
                cover.style.display = "none";
            }

            preview.classList.remove("hidden");
            message.textContent = "Book information found succesfully!";

        } catch (error) {
            message.textContent = error.message || "Something went wrong.";
        } finally {
            searchButton.disabled = false;
            searchButton.textContent = 'Search';
        }
    });
}