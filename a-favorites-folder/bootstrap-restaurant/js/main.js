
let selectedCategory = "all";

function filterMenu(category) {
    selectedCategory = category;

    const sections = document.querySelectorAll(".menu-list");

    sections.forEach(section => {
        if (
            category === "all" ||
            section.dataset.category === category
        ) {
            section.style.display = "flex";
        } else {
            section.style.display = "none";
        }
    });
    document.querySelectorAll(".filter").forEach(button => {
        button.classList.remove("active");

        if (button.dataset.category === category) {
            button.classList.add("active");
        }
    });
}

document.querySelectorAll(".filter").forEach(button => {
    button.addEventListener("click", function() {
        filterMenu(this.dataset.category);
    });
});


