if (sessionStorage.getItem("adminLoggedIn") !== "true") {
    window.location.href = "login.html";
}let bookings = JSON.parse(localStorage.getItem("bookings")) || [];
let editingIndex = -1;

document.getElementById("serviceForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const wasEditing = editingIndex !== -1;

    let booking = {
        customer: document.getElementById("customer").value,
        vehicleType: document.getElementById("vehicleType").value,
        vehicle: document.getElementById("vehicle").value,
        number: document.getElementById("number").value,
        service: document.getElementById("service").value,
        date: document.getElementById("date").value,
        status: wasEditing ? (bookings[editingIndex].status || "Pending") : "Pending"
    };

    if (!wasEditing) {
        bookings.push(booking);
    } else {
        bookings[editingIndex] = booking;
        editingIndex = -1;

        document.querySelector("#serviceForm button[type='submit']")
            .textContent = "Book Service";
    }

    saveBookings();
    displayBookings();
    displayCustomers();

    this.reset();

   document.getElementById("vehicleImagePreview").innerHTML = "<p>Select a vehicle to view image</p>";

    if (wasEditing) {
        alert("Booking Updated Successfully!");
    } else {
        alert("Booking Successful!");
    }
});
function saveBookings() {
    localStorage.setItem("bookings", JSON.stringify(bookings));
}

function displayBookings() {
    let list = document.getElementById("recordsList");
    list.innerHTML = "";

    bookings.forEach((item, index) => {
        list.innerHTML += `
            <tr>
                <td>${item.customer}</td>
                <td>${item.vehicle}</td>
                <td>${item.number}</td>
                <td>${item.service}</td>
                <td>${item.date}</td>
                <td>
                    <select onchange="updateStatus(${index}, this.value)">
                        <option ${item.status === "Pending" ? "selected" : ""}>Pending</option>
                        <option ${item.status === "In Progress" ? "selected" : ""}>In Progress</option>
                        <option ${item.status === "Completed" ? "selected" : ""}>Completed</option>
                    </select>
                </td>
                <td>
                    <button onclick="editBooking(${index})">Edit</button>
                    <button onclick="deleteBooking(${index})">Delete</button>
                    <button onclick="generateInvoice(${index})">Generate Invoice</button>
                </td>
            </tr>
        `;
    });

    document.getElementById("totalVehicles").textContent =
        new Set(bookings.map(b => b.number)).size;

    document.getElementById("totalBookings").textContent = bookings.length;

    document.getElementById("completedServices").textContent =
        bookings.filter(b => b.status === "Completed").length;
        displayRecentBookings();
}

function updateStatus(index, status) {
    bookings[index].status = status;
    saveBookings();
    displayBookings();
}
function editBooking(index) {

    let item = bookings[index];

    if (!item) return;

    // Open Booking section
    showDashboardModule("booking");

    // Fill previous booking details
    document.getElementById("customer").value = item.customer || "";
    document.getElementById("vehicleType").value = item.vehicleType || "";
    document.getElementById("vehicle").value = item.vehicle || "";
    document.getElementById("number").value = item.number || "";
    document.getElementById("service").value = item.service || "";
    document.getElementById("date").value = item.date || "";

    editingIndex = index;

    document.querySelector("#serviceForm button[type='submit']")
        .textContent = "Update Booking";

    document.getElementById("booking").scrollIntoView({
        behavior: "smooth"
    });
}
function generateInvoice(index) {
    const booking = bookings[index];
    let servicePrices = {
    "Oil Change": 800,
    "General Service": 1500,
    "Engine Repair": 3500,
    "Brake Repair": 2000
};

let amount = servicePrices[booking.service] || 0;

    const invoiceWindow = window.open("", "_blank");

    if (!invoiceWindow) {
        alert("Please allow pop-ups to generate invoice.");
        return;
    }

    invoiceWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Vehicle Service Invoice</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    padding: 30px;
                    background: #f1f5f9;
                }

                .invoice {
                    max-width: 650px;
                    margin: auto;
                    background: white;
                    padding: 30px;
                    border: 2px solid #2563eb;
                    border-radius: 12px;
                }

                h1 {
                    text-align: center;
                    color: #2563eb;
                }

                h3 {
                    margin-top: 25px;
                }

                p {
                    font-size: 17px;
                    padding: 8px;
                    border-bottom: 1px solid #ddd;
                }

                button {
                    background: #2563eb;
                    color: white;
                    padding: 12px 20px;
                    border: none;
                    border-radius: 6px;
                    cursor: pointer;
                }

                @media print {
                    button {
                        display: none;
                    }
                    body {
                        background: white;
                    }
                }
            </style>
        </head>

        <body>
            <div class="invoice">
                <h1>VEHICLE SERVICE INVOICE</h1>
                <hr>

                <h3>Customer Details</h3>
                <p><b>Customer:</b> ${booking.customer}</p>
                <p><b>Vehicle:</b> ${booking.vehicle}</p>
                <p><b>Vehicle Number:</b> ${booking.number}</p>
                <p><b>Service:</b> ${booking.service}</p>
                <p><b>Service Amount:</b> ₹${amount}</p>
                <p><b>Service Date:</b> ${booking.date}</p>
                <p><b>Status:</b> ${booking.status}</p>

                <hr>
                <h3>Thank you for choosing our service!</h3>

                <button onclick="window.print()">Print Invoice</button>
                <button onclick="window.close()">Back to Dashboard</button>
            </div>
        </body>
        </html>
    `);

    invoiceWindow.document.close();
}

function deleteBooking(index) {
    if (confirm("Are you sure you want to delete this booking?")) {
        bookings.splice(index, 1);
        saveBookings();
        displayBookings();
    }
}

displayBookings();
function logoutAdmin() {
    sessionStorage.removeItem("adminLoggedIn");
    window.location.href = "login.html";
}document.getElementById("searchBooking").addEventListener("input", function() {
    let searchValue = this.value.toLowerCase();

    let rows = document.querySelectorAll("#recordsList tr");

    rows.forEach(row => {
        let customer = row.cells[0].textContent.toLowerCase();
        let vehicleNumber = row.cells[2].textContent.toLowerCase();

        if (customer.includes(searchValue) || vehicleNumber.includes(searchValue)) {
            row.style.display = "";
        } else {
            row.style.display = "none";
        }
    });
});const chartCanvas = document.getElementById("bookingChart");

if (chartCanvas && typeof Chart !== "undefined") {
    const completed = bookings.filter(b => b.status === "Completed").length;
    const pending = bookings.filter(b => b.status === "Pending").length;
    const progress = bookings.filter(b => b.status === "In Progress").length;

    new Chart(chartCanvas, {
        type: "doughnut",
        data: {
            labels: ["Completed", "Pending", "In Progress"],
            datasets: [{
                data: [completed, pending, progress],
                backgroundColor: ["#22c55e", "#f59e0b", "#3b82f6"]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: "bottom" },
                title: {
                    display: true,
                    text: "Service Booking Status"
                }
            }
        }
    });
}function displayRecentBookings() {
    const recentList = document.getElementById("recentBookingsList");

    if (!recentList) return;

    if (bookings.length === 0) {
        recentList.innerHTML = "<p>No recent bookings available.</p>";
        return;
    }

    const recent = bookings.slice(-5).reverse();

    recentList.innerHTML = recent.map(item => `
        <div class="recent-booking">
            <h3>${item.customer}</h3>
            <p>Vehicle: ${item.vehicle}</p>
            <p>Number: ${item.number}</p>
            <p>Service: ${item.service}</p>
            <p>Date: ${item.date}</p>
            <p>Status: ${item.status}</p>
        </div>
    `).join("");
}
let feedbacks = JSON.parse(localStorage.getItem("feedbacks")) || [];

const feedbackForm = document.getElementById("feedbackForm");

if (feedbackForm) {
    feedbackForm.addEventListener("submit", function(e) {
        e.preventDefault();

        const feedback = {
            name: document.getElementById("feedbackName").value,
            rating: document.getElementById("feedbackRating").value,
            message: document.getElementById("feedbackMessage").value
        };

        feedbacks.push(feedback);

        localStorage.setItem("feedbacks", JSON.stringify(feedbacks));

        displayFeedbacks();

        feedbackForm.reset();

        alert("Thank you! Your feedback has been submitted.");
    });
}
    function displayFeedbacks() {
    const feedbackList = document.getElementById("feedbackList");

    if (feedbackList) {
        feedbackList.innerHTML = "";

        feedbacks.forEach(function(item) {
            feedbackList.innerHTML += `
                <div class="feedback-card">
                    <h3>${item.name}</h3>
                    <p>Rating: ${"⭐".repeat(Number(item.rating))}</p>
                    <p>${item.message}</p>
                </div>
            `;
        });
    }

    const totalReviewsElement = document.getElementById("totalReviews");
    const averageRatingElement = document.getElementById("averageRating");

    const total = feedbacks.length;

    const average = total > 0
        ? feedbacks.reduce((sum, item) => sum + Number(item.rating), 0) / total
        : 0;

    if (totalReviewsElement) {
        totalReviewsElement.textContent = total;
    }

    if (averageRatingElement) {
        averageRatingElement.textContent = average.toFixed(1);
    }
}

displayFeedbacks();
function displayCustomers() {

    const customerList = document.getElementById("customerList");

    if (!customerList) return;

    customerList.innerHTML = "";

    bookings.forEach(function(item) {

        const image = vehicleImages[item.vehicleType] || "";

        customerList.innerHTML += `
            <tr>
                <td>${item.customer}</td>
                <td>${item.vehicle}</td>
                <td>
                    <img src="${image}"
                         alt="${item.vehicleType}"
                         style="width:100px; height:65px; object-fit:contain; border-radius:8px;">
                </td>
                <td>${item.number}</td>
                <td>${item.service}</td>
            </tr>
        `;
    });
}
// SINGLE PAGE MODULE NAVIGATION

function showDashboardModule(moduleId) {

    const moduleIds = [
        "dashboard",
        "booking",
        "customers",
        "records",
        "analytics",
        "feedback"
    ];

    moduleIds.forEach(function(id) {
        const section = document.getElementById(id);

        if (section) {
            section.hidden = (id !== moduleId);
        }
    });

    const recent = document.getElementById("recentBookings");

    if (recent) {
        recent.hidden = (moduleId !== "dashboard");
    }
}

document.querySelectorAll(
    '.sidebar a[href^="#"], nav a[href^="#"]'
).forEach(function(link) {

    link.addEventListener("click", function(event) {

        const moduleId = this.getAttribute("href").substring(1);

        const allowedModules = [
            "dashboard",
            "booking",
            "customers",
            "records",
            "analytics",
            "feedback"
        ];

        if (!allowedModules.includes(moduleId)) return;

        event.preventDefault();
        showDashboardModule(moduleId);
        document.querySelectorAll(".sidebar a").forEach(function(item) {
    item.classList.remove("active");
});

const activeLink = document.querySelector(
    '.sidebar a[href="#' + moduleId + '"]'
);

if (activeLink) {
    activeLink.classList.add("active");
}
    });
});

showDashboardModule("dashboard");

document.querySelector('.sidebar a[href="#dashboard"]')
    ?.classList.add("active");
    // VEHICLE IMAGE PREVIEW

const vehicleType = document.getElementById("vehicleType");
const vehiclePreview = document.getElementById("vehicleImagePreview");

const vehicleImages = {
    Car: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=600",
    Bike: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=600",
    Scooty: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=600",
    XL: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=600",
    Auto: "https://images.unsplash.com/photo-1593766827228-8737b0cd6d7b?w=600"
};
displayCustomers();

if (vehicleType && vehiclePreview) {
    vehicleType.addEventListener("change", function() {

        const selectedVehicle = this.value;

        if (selectedVehicle) {
            vehiclePreview.innerHTML = `
                <img src="${vehicleImages[selectedVehicle]}"
                     alt="${selectedVehicle}"
                     style="width:250px; height:160px; object-fit:contain; border-radius:10px;">
                <h3>${selectedVehicle}</h3>
            `;
        } else {
            vehiclePreview.innerHTML = "<p>Select a vehicle to view image</p>";
        }
    });
}
// RETURNING CUSTOMER HISTORY

const vehicleNumberInput = document.getElementById("number");
const previousCustomerHistory = document.getElementById("previousCustomerHistory");

if (vehicleNumberInput && previousCustomerHistory) {

    vehicleNumberInput.addEventListener("input", function () {

        const searchNumber = this.value.trim().toUpperCase();

        if (searchNumber.length < 4) {
            previousCustomerHistory.innerHTML = "";
            return;
        }

        const matches = bookings.filter(function(item) {
            return (item.number || "").trim().toUpperCase() === searchNumber;
        });

        if (matches.length === 0) {
            previousCustomerHistory.innerHTML =
                "<p>No previous booking found for this vehicle.</p>";
            return;
        }

        previousCustomerHistory.innerHTML = `
            <div class="previous-history-card">
                <h3>Previous Customer Details</h3>

                ${matches.slice().reverse().map(function(item) {
                    return `
                        <p><b>Customer:</b> ${item.customer || ""}</p>
                        <p><b>Vehicle Type:</b> ${item.vehicleType || "Not recorded"}</p>
                        <p><b>Vehicle:</b> ${item.vehicle || ""}</p>
                        <p><b>Previous Service:</b> ${item.service || ""}</p>
                        <p><b>Booking Date:</b> ${item.date || ""}</p>
                        <p><b>Status:</b> ${item.status || "Not recorded"}</p>
                        <hr>
                    `;
                }).join("")}
            </div>
        `;
    });
}
// CUSTOMER SEARCH

const customerSearch = document.getElementById("customerSearch");

if (customerSearch) {
    customerSearch.addEventListener("input", function() {

        const searchValue = this.value.toLowerCase().trim();

        const rows = document.querySelectorAll("#customerList tr");

        rows.forEach(function(row) {

            const customerName = row.cells[0].textContent.toLowerCase();
            const vehicleName = row.cells[1].textContent.toLowerCase();
            const vehicleNumber = row.cells[2].textContent.toLowerCase();

            if (
                customerName.includes(searchValue) ||
                vehicleName.includes(searchValue) ||
                vehicleNumber.includes(searchValue)
            ) {
                row.style.display = "";
            } else {
                row.style.display = "none";
            }
        });
    });
}