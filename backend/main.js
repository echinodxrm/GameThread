function checkAuth() {
    const userId = localStorage.getItem("userId");
    const authLinks = document.querySelector(".auth-links");

    if (userId && authLinks) {
        authLinks.innerHTML = `
            <a href="profile.html" class="login-link">My Profile</a>
            <a href="#" id="logoutBtn" class="signup-btn" style="background: #ff4d4d;">Exit</a>
        `;

        document.getElementById("logoutBtn").onclick = () => {
            localStorage.removeItem("userId");
            location.reload(); 
        };
    }
}
document.addEventListener("DOMContentLoaded", checkAuth);


// eto krch avto podsvetka
document.addEventListener("DOMContentLoaded", () => {

const tabs = document.querySelectorAll(".tabs a");
const indicator = document.querySelector(".tab-indicator");

if(!tabs.length || !indicator) return;

function moveIndicator(tab){
    const rect = tab.getBoundingClientRect();
    const parentRect = tab.parentElement.getBoundingClientRect();

    indicator.style.width = rect.width + "px";
    indicator.style.left = (rect.left - parentRect.left) + "px";
}

const currentPage = window.location.pathname.split("/").pop() || "forum.html";

tabs.forEach(tab => {

    const tabPage = tab.getAttribute("href");

    if(tabPage === currentPage){
        moveIndicator(tab);
    }

});

});
document.addEventListener("DOMContentLoaded", () => {

checkAuth();

// navbar 

const tabs = document.querySelectorAll(".tabs a");
const indicator = document.querySelector(".tab-indicator");

if(tabs.length && indicator){

function moveIndicator(tab){
const rect = tab.getBoundingClientRect();
const parentRect = tab.parentElement.getBoundingClientRect();

indicator.style.width = rect.width + "px";
indicator.style.left = (rect.left - parentRect.left) + "px";
}

const currentPage = window.location.pathname.split("/").pop() || "forum.html";

tabs.forEach(tab => {
if(tab.getAttribute("href") === currentPage){
moveIndicator(tab);
}
});

}
});