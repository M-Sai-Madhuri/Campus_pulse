// App State Management
const state = {
    filters: {
        facility: "",
        major: "",
        year: ""
    },
    table: {
        page: 1,
        limit: 10,
        search: ""
    },
    charts: {
        facilities: null,
        sentiment: null,
        trend: null,
        majors: null
    }
};

// DOM Elements
const elements = {
    // Navigation Tabs
    tabAnalytics: document.getElementById("tab-analytics"),
    tabStudent: document.getElementById("tab-student"),
    analyticsPortal: document.getElementById("analytics-portal"),
    studentPortal: document.getElementById("student-portal"),

    // Filters
    filterFacility: document.getElementById("filter-facility"),
    filterMajor: document.getElementById("filter-major"),
    filterYear: document.getElementById("filter-year"),
    btnReset: document.getElementById("btn-reset"),
    
    // KPI Metrics
    kpiOverallScore: document.getElementById("kpi-overall-score"),
    kpiStars: document.getElementById("kpi-stars"),
    kpiTotalResponses: document.getElementById("kpi-total-responses"),
    kpiHighestFacility: document.getElementById("kpi-highest-facility"),
    kpiHighestScore: document.getElementById("kpi-highest-score"),
    kpiLowestFacility: document.getElementById("kpi-lowest-facility"),
    kpiLowestScore: document.getElementById("kpi-lowest-score"),
    
    // Table
    tableBody: document.getElementById("table-body"),
    tableSearch: document.getElementById("table-search"),
    btnPrev: document.getElementById("btn-prev"),
    btnNext: document.getElementById("btn-next"),
    currentPage: document.getElementById("current-page"),
    totalPages: document.getElementById("total-pages"),
    pageStart: document.getElementById("page-start"),
    pageEnd: document.getElementById("page-end"),
    totalRecords: document.getElementById("total-records"),
    
    // Utility elements
    currentTime: document.getElementById("current-time"),

    // Student Form Elements
    feedbackForm: document.getElementById("feedback-form"),
    formStudentId: document.getElementById("form-student-id"),
    formYear: document.getElementById("form-year"),
    formMajor: document.getElementById("form-major"),
    formFacility: document.getElementById("form-facility"),
    formStarRating: document.getElementById("form-star-rating"),
    formScoreValue: document.getElementById("form-score-value"),
    formComment: document.getElementById("form-comment"),
    charCount: document.getElementById("char-count"),
    formContainer: document.getElementById("form-container"),
    successCard: document.getElementById("success-card"),
    btnGotoAnalytics: document.getElementById("btn-goto-analytics"),
    btnResetForm: document.getElementById("btn-reset-form")
};

// Error DOM Elements
const errors = {
    studentId: document.getElementById("err-student-id"),
    year: document.getElementById("err-year"),
    major: document.getElementById("err-major"),
    facility: document.getElementById("err-facility"),
    score: document.getElementById("err-score"),
    comment: document.getElementById("err-comment")
};

// Colors matching CSS theme
const THEME = {
    primary: "#6366f1",
    primaryLight: "#818cf8",
    secondary: "#06b6d4",
    secondaryLight: "#22d3ee",
    success: "#10b981",
    warning: "#f59e0b",
    danger: "#ef4444",
    textMuted: "#9ca3af",
    textMain: "#f3f4f6",
    gridLines: "rgba(255, 255, 255, 0.05)"
};

// Base chart options for styling consistency
const getBaseChartOptions = () => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: {
            display: false,
            labels: {
                color: THEME.textMuted,
                font: { family: "Inter", size: 11 }
            }
        },
        tooltip: {
            backgroundColor: "rgba(15, 23, 42, 0.95)",
            titleColor: "#ffffff",
            bodyColor: THEME.textMuted,
            borderColor: "rgba(255, 255, 255, 0.08)",
            borderWidth: 1,
            padding: 10,
            cornerRadius: 8,
            titleFont: { family: "Outfit", weight: "bold" },
            bodyFont: { family: "Inter" }
        }
    },
    scales: {
        x: {
            grid: { color: THEME.gridLines },
            ticks: { color: THEME.textMuted, font: { family: "Inter", size: 10 } }
        },
        y: {
            grid: { color: THEME.gridLines },
            ticks: { color: THEME.textMuted, font: { family: "Inter", size: 10 } }
        }
    }
});

// Initialize live timestamp
function initClock() {
    function updateClock() {
        const now = new Date();
        const options = { weekday: 'short', month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false };
        elements.currentTime.textContent = now.toLocaleDateString('en-US', options).replace(/,/g, '');
    }
    updateClock();
    setInterval(updateClock, 1000);
}

// Fetch filter values on startup
async function loadFilters() {
    try {
        const response = await fetch("/api/filters");
        const data = await response.json();
        
        if (data.error) throw new Error(data.error);
        
        // Clear options except default "All"
        elements.filterFacility.innerHTML = '<option value="">All Facilities</option>';
        elements.filterMajor.innerHTML = '<option value="">All Majors</option>';
        elements.filterYear.innerHTML = '<option value="">All Years</option>';
        
        // Populate Facilities select
        data.facilities.forEach(facility => {
            const opt = document.createElement("option");
            opt.value = facility;
            opt.textContent = facility;
            elements.filterFacility.appendChild(opt);
        });
        
        // Populate Majors select
        data.majors.forEach(major => {
            const opt = document.createElement("option");
            opt.value = major;
            opt.textContent = major;
            elements.filterMajor.appendChild(opt);
        });
        
        // Populate Academic Years select
        data.academic_years.forEach(year => {
            const opt = document.createElement("option");
            opt.value = year;
            opt.textContent = year;
            elements.filterYear.appendChild(opt);
        });
        
    } catch (err) {
        console.error("Error loading filters:", err);
    }
}

// Helper to build URL query strings
function getQueryString(additionalParams = {}) {
    const params = new URLSearchParams();
    if (state.filters.facility) params.append("facility", state.filters.facility);
    if (state.filters.major) params.append("major", state.filters.major);
    if (state.filters.year) params.append("academic_year", state.filters.year);
    
    Object.entries(additionalParams).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== "") {
            params.append(k, v);
        }
    });
    
    const str = params.toString();
    return str ? `?${str}` : "";
}

// Update KPI Metrics Cards
async function updateKPIs() {
    try {
        const query = getQueryString();
        const response = await fetch(`/api/metrics${query}`);
        const metrics = await response.json();
        
        if (metrics.error) throw new Error(metrics.error);
        
        // Score
        elements.kpiOverallScore.textContent = metrics.overall_average_score.toFixed(1);
        
        // Stars calculation
        const fullStars = Math.floor(metrics.overall_average_score);
        const halfStar = metrics.overall_average_score % 1 >= 0.5 ? 1 : 0;
        const emptyStars = 5 - fullStars - halfStar;
        
        let starsHTML = "";
        for (let i = 0; i < fullStars; i++) starsHTML += '<i class="fa-solid fa-star"></i>';
        if (halfStar) starsHTML += '<i class="fa-solid fa-star-half-stroke"></i>';
        for (let i = 0; i < emptyStars; i++) starsHTML += '<i class="fa-regular fa-star"></i>';
        elements.kpiStars.innerHTML = starsHTML;
        
        // Responses
        elements.kpiTotalResponses.textContent = metrics.total_responses.toLocaleString();
        
        // Best facility
        elements.kpiHighestFacility.textContent = metrics.highest_performing_facility.facility;
        elements.kpiHighestScore.textContent = `${metrics.highest_performing_facility.score.toFixed(1)}★`;
        
        // Worst facility
        elements.kpiLowestFacility.textContent = metrics.lowest_performing_facility.facility;
        elements.kpiLowestScore.textContent = `${metrics.lowest_performing_facility.score.toFixed(1)}★`;
        
    } catch (err) {
        console.error("Error loading KPIs:", err);
    }
}

// Update Facility Breakdown Chart (Bar)
async function updateFacilityChart() {
    try {
        const query = getQueryString();
        const response = await fetch(`/api/charts/facility-breakdown${query}`);
        const data = await response.json();
        
        const labels = data.map(item => item.facility);
        const scores = data.map(item => item.average_score);
        
        if (state.charts.facilities) {
            state.charts.facilities.destroy();
        }
        
        const ctx = document.getElementById("chart-facilities").getContext("2d");
        
        // Create Gradient
        const gradient = ctx.createLinearGradient(0, 0, 0, 300);
        gradient.addColorStop(0, THEME.primary);
        gradient.addColorStop(1, THEME.secondary);
        
        state.charts.facilities = new Chart(ctx, {
            type: "bar",
            data: {
                labels: labels,
                datasets: [{
                    label: "Average Score",
                    data: scores,
                    backgroundColor: gradient,
                    borderRadius: 6,
                    borderWidth: 0,
                    barPercentage: 0.6
                }]
            },
            options: {
                ...getBaseChartOptions(),
                scales: {
                    x: {
                        grid: { color: THEME.gridLines },
                        ticks: { color: THEME.textMuted, font: { family: "Inter" } }
                    },
                    y: {
                        grid: { color: THEME.gridLines },
                        ticks: { color: THEME.textMuted, font: { family: "Inter" } },
                        min: 1,
                        max: 5
                    }
                }
            }
        });
    } catch (err) {
        console.error("Error loading facility chart:", err);
    }
}

// Update Sentiment Distribution Chart (Doughnut)
async function updateSentimentChart() {
    try {
        const query = getQueryString();
        const response = await fetch(`/api/charts/sentiment-distribution${query}`);
        const data = await response.json();
        
        const labels = data.map(item => item.sentiment);
        const counts = data.map(item => item.count);
        
        if (state.charts.sentiment) {
            state.charts.sentiment.destroy();
        }
        
        const ctx = document.getElementById("chart-sentiment").getContext("2d");
        
        state.charts.sentiment = new Chart(ctx, {
            type: "doughnut",
            data: {
                labels: labels,
                datasets: [{
                    data: counts,
                    backgroundColor: [THEME.success, THEME.warning, THEME.danger],
                    borderWidth: 2,
                    borderColor: "#0f172a", // Dark background border
                    hoverOffset: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: "right",
                        labels: {
                            color: THEME.textMuted,
                            font: { family: "Inter", size: 11 },
                            padding: 15
                        }
                    },
                    tooltip: {
                        backgroundColor: "rgba(15, 23, 42, 0.95)",
                        titleColor: "#ffffff",
                        bodyColor: THEME.textMuted,
                        borderColor: "rgba(255, 255, 255, 0.08)",
                        borderWidth: 1,
                        padding: 10,
                        cornerRadius: 8,
                        titleFont: { family: "Outfit", weight: "bold" },
                        bodyFont: { family: "Inter" }
                    }
                },
                cutout: "68%"
            }
        });
    } catch (err) {
        console.error("Error loading sentiment chart:", err);
    }
}

// Update Trends Chart (Line)
async function updateTrendChart() {
    try {
        const query = getQueryString();
        const response = await fetch(`/api/charts/trend${query}`);
        const data = await response.json();
        
        const labels = data.map(item => item.month);
        const scores = data.map(item => item.average_score);
        
        if (state.charts.trend) {
            state.charts.trend.destroy();
        }
        
        const ctx = document.getElementById("chart-trend").getContext("2d");
        
        // Gradient fill for area
        const fillGradient = ctx.createLinearGradient(0, 0, 0, 300);
        fillGradient.addColorStop(0, "rgba(6, 182, 212, 0.25)");
        fillGradient.addColorStop(1, "rgba(6, 182, 212, 0.0)");
        
        state.charts.trend = new Chart(ctx, {
            type: "line",
            data: {
                labels: labels,
                datasets: [{
                    label: "Average Score",
                    data: scores,
                    borderColor: THEME.secondaryLight,
                    borderWidth: 3,
                    pointBackgroundColor: THEME.secondary,
                    pointBorderColor: "#ffffff",
                    pointBorderWidth: 1.5,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    fill: true,
                    backgroundColor: fillGradient,
                    tension: 0.35
                }]
            },
            options: {
                ...getBaseChartOptions(),
                scales: {
                    x: {
                        grid: { display: false },
                        ticks: { color: THEME.textMuted, font: { family: "Inter" } }
                    },
                    y: {
                        grid: { color: THEME.gridLines },
                        ticks: { color: THEME.textMuted, font: { family: "Inter" } },
                        min: 1,
                        max: 5
                    }
                }
            }
        });
    } catch (err) {
        console.error("Error loading trend chart:", err);
    }
}

// Update Major Comparison Chart (Horizontal Bar Chart)
async function updateMajorChart() {
    try {
        const query = getQueryString();
        const response = await fetch(`/api/charts/major-comparison${query}`);
        const data = await response.json();
        
        const labels = data.map(item => item.major);
        const scores = data.map(item => item.average_score);
        
        if (state.charts.majors) {
            state.charts.majors.destroy();
        }
        
        const ctx = document.getElementById("chart-majors").getContext("2d");
        
        const gradient = ctx.createLinearGradient(0, 0, 400, 0);
        gradient.addColorStop(0, "rgba(99, 102, 241, 0.8)");
        gradient.addColorStop(1, "rgba(34, 211, 238, 0.8)");
        
        state.charts.majors = new Chart(ctx, {
            type: "bar",
            data: {
                labels: labels,
                datasets: [{
                    label: "Average Score",
                    data: scores,
                    backgroundColor: gradient,
                    borderRadius: 4,
                    borderWidth: 0,
                    barPercentage: 0.6
                }]
            },
            options: {
                indexAxis: 'y', // Makes it horizontal
                ...getBaseChartOptions(),
                scales: {
                    x: {
                        grid: { color: THEME.gridLines },
                        ticks: { color: THEME.textMuted, font: { family: "Inter" } },
                        min: 1,
                        max: 5
                    },
                    y: {
                        grid: { display: false },
                        ticks: { color: THEME.textMuted, font: { family: "Inter" } }
                    }
                }
            }
        });
    } catch (err) {
        console.error("Error loading major chart:", err);
    }
}

// Update Recent Survey Responses Table
async function updateTable() {
    try {
        elements.tableBody.innerHTML = `
            <tr>
                <td colspan="8" class="loading-row">
                    <i class="fa-solid fa-spinner fa-spin"></i> Refreshing data table...
                </td>
            </tr>
        `;
        
        const query = getQueryString({
            page: state.table.page,
            limit: state.table.limit,
            q: state.table.search
        });
        
        const response = await fetch(`/api/responses${query}`);
        const result = await response.json();
        
        if (result.error) throw new Error(result.error);
        
        // Populate Table Body
        if (result.data.length === 0) {
            elements.tableBody.innerHTML = `
                <tr>
                    <td colspan="8" class="loading-row">No responses match the active filters or search terms.</td>
                </tr>
            `;
            updatePaginationControls(0, 0, 0, 0);
            return;
        }
        
        let html = "";
        result.data.forEach(row => {
            const badgeClass = row.satisfaction_level.toLowerCase();
            const starStr = "★".repeat(row.satisfaction_score) + "☆".repeat(5 - row.satisfaction_score);
            
            html += `
                <tr>
                    <td><code>${row.student_id}</code></td>
                    <td>${row.academic_year}</td>
                    <td>${row.major}</td>
                    <td>${row.facility_rated}</td>
                    <td style="color: #fbbf24; font-weight: 500;">${starStr}</td>
                    <td><span class="badge ${badgeClass}">${row.satisfaction_level}</span></td>
                    <td>${row.timestamp}</td>
                    <td><div class="comment-text" title="${row.feedback_comment}">${row.feedback_comment}</div></td>
                </tr>
            `;
        });
        
        elements.tableBody.innerHTML = html;
        
        // Update pagination numbers
        const start = (state.table.page - 1) * state.table.limit + 1;
        const end = Math.min(start + result.data.length - 1, result.total_records);
        updatePaginationControls(start, end, result.total_records, result.total_pages);
        
    } catch (err) {
        console.error("Error loading table data:", err);
        elements.tableBody.innerHTML = `
            <tr>
                <td colspan="8" class="loading-row" style="color: var(--danger)">
                    <i class="fa-solid fa-triangle-exclamation"></i> Error loading survey data.
                </td>
            </tr>
        `;
    }
}

// Update Pagination DOM Elements
function updatePaginationControls(start, end, total, totalPages) {
    elements.pageStart.textContent = start;
    elements.pageEnd.textContent = end;
    elements.totalRecords.textContent = total;
    elements.currentPage.textContent = state.table.page;
    elements.totalPages.textContent = totalPages || 1;
    
    elements.btnPrev.disabled = state.table.page <= 1;
    elements.btnNext.disabled = state.table.page >= totalPages;
}

// Trigger refresh across entire dashboard components
function triggerDashboardUpdate() {
    updateKPIs();
    updateFacilityChart();
    updateSentimentChart();
    updateTrendChart();
    updateMajorChart();
    
    // Reset table pagination to page 1 on filter changes
    state.table.page = 1;
    updateTable();
}

/* ================= PORTAL SWITCHING LOGIC ================= */
function switchPortal(portalName) {
    if (portalName === "analytics") {
        elements.tabAnalytics.classList.add("active");
        elements.tabStudent.classList.remove("active");
        elements.analyticsPortal.classList.remove("hidden");
        elements.studentPortal.classList.add("hidden");
        // Update dashboard content when returning
        triggerDashboardUpdate();
    } else {
        elements.tabAnalytics.classList.remove("active");
        elements.tabStudent.classList.add("active");
        elements.analyticsPortal.classList.add("hidden");
        elements.studentPortal.classList.remove("hidden");
    }
}

/* ================= INTERACTIVE STAR SELECTOR ================= */
function setupStarRatingSelector() {
    const stars = Array.from(elements.formStarRating.querySelectorAll("i"));
    
    stars.forEach(star => {
        // Mouse Over (Preview)
        star.addEventListener("mouseover", () => {
            const val = parseInt(star.getAttribute("data-value"));
            stars.forEach((s, idx) => {
                if (idx < val) s.classList.add("hover");
                else s.classList.remove("hover");
            });
        });

        // Mouse Leave (Reset to selected value)
        star.addEventListener("mouseleave", () => {
            stars.forEach(s => s.classList.remove("hover"));
        });

        // Mouse Click (Select value)
        star.addEventListener("click", () => {
            const val = parseInt(star.getAttribute("data-value"));
            elements.formScoreValue.value = val;
            
            stars.forEach((s, idx) => {
                if (idx < val) {
                    s.classList.add("selected");
                    s.classList.replace("fa-regular", "fa-solid");
                } else {
                    s.classList.remove("selected");
                    s.classList.replace("fa-solid", "fa-regular");
                }
            });
            
            // Clear error highlights
            elements.formStarRating.parentElement.classList.remove("error");
        });
    });
}

/* ================= STUDENT FORM VALIDATION & SUBMIT ================= */
function resetForm() {
    elements.feedbackForm.reset();
    
    // Reset stars representation
    const stars = Array.from(elements.formStarRating.querySelectorAll("i"));
    stars.forEach(s => {
        s.classList.remove("selected", "hover");
        s.classList.replace("fa-solid", "fa-regular");
    });
    elements.formScoreValue.value = "";
    
    // Clear word counter
    elements.charCount.textContent = "0";
    
    // Clear all error classes
    document.querySelectorAll(".form-group").forEach(el => el.classList.remove("error"));
    
    // Display form container, hide success screen
    elements.formContainer.classList.remove("hidden");
    elements.successCard.classList.add("hidden");
}

async function submitFeedback(e) {
    e.preventDefault();
    
    // Collect values
    const payload = {
        student_id: elements.formStudentId.value.trim(),
        academic_year: elements.formYear.value,
        major: elements.formMajor.value,
        facility_rated: elements.formFacility.value,
        satisfaction_score: elements.formScoreValue.value ? parseInt(elements.formScoreValue.value) : "",
        feedback_comment: elements.formComment.value.trim()
    };
    
    // Client-side Validation Checks
    let hasErrors = false;
    
    // Student ID
    if (!payload.student_id) {
        elements.formStudentId.parentElement.classList.add("error");
        hasErrors = true;
    } else {
        elements.formStudentId.parentElement.classList.remove("error");
    }
    
    // Year
    if (!payload.academic_year) {
        elements.formYear.parentElement.classList.add("error");
        hasErrors = true;
    } else {
        elements.formYear.parentElement.classList.remove("error");
    }
    
    // Major
    if (!payload.major) {
        elements.formMajor.parentElement.classList.add("error");
        hasErrors = true;
    } else {
        elements.formMajor.parentElement.classList.remove("error");
    }
    
    // Facility
    if (!payload.facility_rated) {
        elements.formFacility.parentElement.classList.add("error");
        hasErrors = true;
    } else {
        elements.formFacility.parentElement.classList.remove("error");
    }
    
    // Satisfaction Score
    if (!payload.satisfaction_score) {
        elements.formStarRating.parentElement.classList.add("error");
        hasErrors = true;
    } else {
        elements.formStarRating.parentElement.classList.remove("error");
    }
    
    // Comment length checks
    if (!payload.feedback_comment || payload.feedback_comment.length < 5 || payload.feedback_comment.length > 500) {
        elements.formComment.parentElement.classList.add("error");
        hasErrors = true;
    } else {
        elements.formComment.parentElement.classList.remove("error");
    }
    
    if (hasErrors) return; // Exit if validation fails
    
    // Disable submit button during fetch
    const submitBtn = document.getElementById("btn-submit-feedback");
    const originalBtnText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Submitting...';
    
    try {
        const response = await fetch("/api/feedback", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });
        
        const result = await response.json();
        
        if (result.error) throw new Error(result.error);
        
        // Show Success card
        elements.formContainer.classList.add("hidden");
        elements.successCard.classList.remove("hidden");
        
    } catch (err) {
        console.error("Submission error:", err);
        alert("Failed to submit feedback: " + err.message);
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
    }
}

// Setup Event Listeners
function setupEventListeners() {
    // Dropdown Filters
    elements.filterFacility.addEventListener("change", (e) => {
        state.filters.facility = e.target.value;
        triggerDashboardUpdate();
    });
    
    elements.filterMajor.addEventListener("change", (e) => {
        state.filters.major = e.target.value;
        triggerDashboardUpdate();
    });
    
    elements.filterYear.addEventListener("change", (e) => {
        state.filters.year = e.target.value;
        triggerDashboardUpdate();
    });
    
    // Reset Filters Button
    elements.btnReset.addEventListener("click", () => {
        elements.filterFacility.value = "";
        elements.filterMajor.value = "";
        elements.filterYear.value = "";
        
        state.filters.facility = "";
        state.filters.major = "";
        state.filters.year = "";
        state.table.search = "";
        elements.tableSearch.value = "";
        
        triggerDashboardUpdate();
    });
    
    // Search Box Input Debounce
    let searchTimeout;
    elements.tableSearch.addEventListener("input", (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            state.table.search = e.target.value.trim();
            state.table.page = 1; // Go back to first page
            updateTable();
        }, 300);
    });
    
    // Pagination Controls
    elements.btnPrev.addEventListener("click", () => {
        if (state.table.page > 1) {
            state.table.page--;
            updateTable();
        }
    });
    
    elements.btnNext.addEventListener("click", () => {
        state.table.page++;
        updateTable();
    });

    // Portal Tab switching
    elements.tabAnalytics.addEventListener("click", () => switchPortal("analytics"));
    elements.tabStudent.addEventListener("click", () => switchPortal("student"));

    // Star Selector Setup
    setupStarRatingSelector();

    // Word Count tracking
    elements.formComment.addEventListener("input", (e) => {
        const len = e.target.value.length;
        elements.charCount.textContent = len;
        
        // Real-time error toggle
        if (len >= 5 && len <= 500) {
            elements.formComment.parentElement.classList.remove("error");
        }
    });

    // Clear input errors on change
    elements.formStudentId.addEventListener("input", () => elements.formStudentId.parentElement.classList.remove("error"));
    elements.formYear.addEventListener("change", () => elements.formYear.parentElement.classList.remove("error"));
    elements.formMajor.addEventListener("change", () => elements.formMajor.parentElement.classList.remove("error"));
    elements.formFacility.addEventListener("change", () => elements.formFacility.parentElement.classList.remove("error"));

    // Form Submission
    elements.feedbackForm.addEventListener("submit", submitFeedback);

    // Success Actions
    elements.btnGotoAnalytics.addEventListener("click", () => {
        resetForm();
        switchPortal("analytics");
    });
    elements.btnResetForm.addEventListener("click", resetForm);
}

// App Initialization Entrypoint
async function initApp() {
    initClock();
    setupEventListeners();
    await loadFilters();
    triggerDashboardUpdate();
}

// Start application when DOM has loaded
document.addEventListener("DOMContentLoaded", initApp);
