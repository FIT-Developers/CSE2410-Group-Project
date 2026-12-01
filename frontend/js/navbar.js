// Used by: frontend/components/navbar.html

// This handles the navbar component.
// It routes the user to the correct page when they click on a navbar button.
document.addEventListener("DOMContentLoaded", () => {
	const placeholder = document.getElementById("navbar-placeholder");
	if (!placeholder) return;

	fetch("./components/navbar.html")
		.then(res => {
			if (!res.ok) throw new Error("Failed to load navbar");
			return res.text();
		})
		.then(html => {
			placeholder.innerHTML = html;
			document.getElementById('logout-btn').addEventListener('click', logout);
    		updateNavbar().catch(console.error);
			// Highlights the link matching the current page
			const currentPage = window.location.pathname.split("/").pop() || "home.html";
			placeholder.querySelectorAll("a").forEach(link => {
				if (link.getAttribute("href").endsWith(currentPage)) {
					link.classList.add("active");
				}
			});
		})
		.catch(err => console.error("Navbar component error:", err));
});

async function updateNavbar() {
    const response = await fetch('/api/me', {
        cache: 'no-store'
    });

    if (!response.ok && response.status !== 401) {
        throw new Error('Could not check login status.');
    }

    const loggedIn = response.ok;

    document.getElementById('nav-login').hidden = loggedIn;
    document.getElementById('nav-signup').hidden = loggedIn;
    document.getElementById('nav-login-signup-vertical-bar').hidden = loggedIn;
    document.getElementById('nav-logout').hidden = !loggedIn;
}
async function logout() {
    const button = document.getElementById('logout-btn');
    button.disabled = true;

    try {
        const csrfResponse = await fetch('/api/csrf');

        if (!csrfResponse.ok) {
            throw new Error('Could not prepare logout.');
        }

        const csrf = await csrfResponse.json();

        const response = await fetch('/api/logout', {
            method: 'POST',
            headers: {
                [csrf.headerName]: csrf.token
            }
        });

        if (!response.ok) {
            throw new Error('Could not log out.');
        }

        window.location.href = '/home.html';
    } catch (error) {
        console.error(error);
        alert(error.message);
        button.disabled = false;
    }
}