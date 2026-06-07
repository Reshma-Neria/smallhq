const modal = document.getElementById("modal");
const createBtn = document.getElementById("createBtn");
const saveOrg = document.getElementById("saveOrg");

const orgGrid = document.getElementById("orgGrid");
const emptyState = document.getElementById("emptyState");
const profileToggle = document.getElementById("profileToggle");
const profileMenu = document.getElementById("profileMenu");
const logoutBtn = document.getElementById("logoutBtn");

const closeProfileMenu = () => {
    profileMenu.classList.remove("open");
    profileToggle.setAttribute("aria-expanded", "false");
    profileMenu.setAttribute("aria-hidden", "true");
};

const toggleProfileMenu = () => {
    const isOpen = profileMenu.classList.toggle("open");

    profileToggle.setAttribute("aria-expanded", String(isOpen));
    profileMenu.setAttribute("aria-hidden", String(!isOpen));
};

createBtn.addEventListener("click", () => {

    modal.style.display = "flex";

});

saveOrg.addEventListener("click", () => {

    const orgName =
        document.getElementById("orgName").value.trim();

    if (!orgName) return;

    const card =
        document.createElement("div");

    card.classList.add("org-card");

    card.innerHTML = `
        <h3>${orgName}</h3>
        <p>Organization</p>
    `;

    orgGrid.appendChild(card);

    emptyState.style.display = "none";

    document.getElementById("orgName").value = "";

    modal.style.display = "none";

});

profileToggle.addEventListener("click", (event) => {
    event.stopPropagation();
    toggleProfileMenu();
});

logoutBtn.addEventListener("click", () => {
    closeProfileMenu();
    window.alert("Logged out");
});

document.addEventListener("click", (event) => {
    if (!profileMenu.contains(event.target) && !profileToggle.contains(event.target)) {
        closeProfileMenu();
    }
});