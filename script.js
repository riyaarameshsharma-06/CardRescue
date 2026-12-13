
// CardRescue - Intelligent Retention Engine
// Designed by Riya Sharma
// Version 1.0 - Rule-Based MVP

"use strict";

const $ = (id) => document.getElementById(id);

const form = $("assessmentForm");
const results = $("results");
const outcome = $("outcome");

let currentRecommendation = null;

// 1. Market Configuration

const marketConfig = {
    UAE: {
        currency: "AED",
        locale: "en-AE",
        monthlySpend: 8000,
        annualFee: 750,
        rewardCost: 300,
        serviceCost: 150,
        otherCost: 200,
        minContribution: 100,
        targetedRewardCost: 100,
        highValue: 1000,
        mediumValue: 300
    },
    India: {
        currency: "INR",
        locale: "en-IN",
        monthlySpend: 50000,
        annualFee: 3000,
        rewardCost: 2000,
        serviceCost: 1000,
        otherCost: 1000,
        minContribution: 500,
        targetedRewardCost: 500,
        highValue: 5000,
        mediumValue: 1500
    }
};

function getConfig() {
    return marketConfig[$("market").value];
}

function money(value) {
    const config = getConfig();

    return new Intl.NumberFormat(config.locale, {
        style: "currency",
        currency: config.currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(value);
}

function number(id) {
    return Number($(id).value);
}

function clearAssessment() {
    results.hidden = true;
    outcome.hidden = true;
    currentRecommendation = null;
}

function updateMarket() {
    const config = getConfig();

    $("currency").value = config.currency;

    const fields = [
        "monthlySpend",
        "annualFee",
        "rewardCost",
        "serviceCost",
        "otherCost",
        "minContribution",
        "targetedRewardCost"
    ];

    fields.forEach((field) => {
        $(field).value = config[field];
    });

    $("otherRevenue").value = 0;

    clearAssessment();
}

$("market").addEventListener("change", updateMarket);

// 2. Customer Value Segmentation

function getSegment(contribution) {
    const config = getConfig();

    if (contribution < 0) {
        return "Negative Contribution";
    }

    if (contribution >= config.highValue) {
        return "High Value";
    }

    if (contribution >= config.mediumValue) {
        return "Medium Value";
    }

    return "Low Value";
}

// 3. Financial Calculations

function calculateFinancials() {
    const annualSpend = number("monthlySpend") * 12;

    const transactionRevenue =
        annualSpend * number("revenueRate") / 100;

    const annualRevenue =
        transactionRevenue +
        number("annualFee") +
        number("otherRevenue");

    const totalCosts =
        number("rewardCost") +
        number("serviceCost") +
        number("otherCost");

    const contribution = annualRevenue - totalCosts;

    return {
        annualSpend,
        transactionRevenue,
        annualRevenue,
        totalCosts,
        contribution,
        segment: getSegment(contribution)
    };
}

// 4. Retention Offer Evaluation

function evaluateOffer(name, cost, probability, financials) {
    const contribution = financials.contribution;

    const baseProbability =
        number("baseProbability") / 100;

    const offerProbability = probability / 100;

    const postOfferContribution =
        contribution - cost;

    const incrementalValue =
        (offerProbability * postOfferContribution) -
        (baseProbability * contribution);

    const rejectionReasons = [];

    if (cost <= 0) {
        rejectionReasons.push("No monetary incentive required");
    }

    if (postOfferContribution < number("minContribution")) {
        rejectionReasons.push("Below contribution threshold");
    }

    if (incrementalValue <= 0) {
        rejectionReasons.push("No positive incremental value");
    }

    if ($("previousOffer").value === "yes") {
        rejectionReasons.push("Recent retention offer");
    }

    if ($("repayment").value !== "regular") {
        rejectionReasons.push("Requires servicing review");
    }

    return {
        name,
        cost,
        probability,
        postOfferContribution,
        incrementalValue,
        eligible: rejectionReasons.length === 0,
        rejectionReasons
    };
}

// 5. Retention Offer Catalogue

function generateOffers(financials) {
    const reason = $("cancelReason").value;
    const repayment = $("repayment").value;
    const fee = number("annualFee");

    // Customer protection takes priority.

    if (
        reason === "difficulty" ||
        repayment === "difficulty" ||
        repayment === "overdue" ||
        reason === "service" ||
        reason === "notRequired"
    ) {
        return [];
    }

    if (reason === "fee") {
        return [
            evaluateOffer(
                "25% Annual Fee Waiver",
                fee * 0.25,
                number("probability25"),
                financials
            ),
            evaluateOffer(
                "50% Annual Fee Waiver",
                fee * 0.50,
                number("probability50"),
                financials
            ),
            evaluateOffer(
                "100% Annual Fee Waiver",
                fee,
                number("probability100"),
                financials
            )
        ];
    }

    if (
        reason === "rewards" ||
        reason === "usage"
    ) {
        return [
            evaluateOffer(
                "Targeted Spend-Based Reward",
                number("targetedRewardCost"),
                number("rewardProbability"),
                financials
            )
        ];
    }

    return [];
}

// 6. Recommendation Engine

function recommendAction(offers, financials) {
    const reason = $("cancelReason").value;
    const repayment = $("repayment").value;

    if (
        reason === "difficulty" ||
        repayment === "difficulty"
    ) {
        return {
            name: "Financial Assistance Referral",
            explanation:
                "Prioritize appropriate financial assistance and customer servicing. Do not encourage additional card spending.",
            offer: null
        };
    }

    if (reason === "service") {
        return {
            name: "Service Recovery",
            explanation:
                "Resolve the customer's complaint through the appropriate service process, regardless of customer profitability.",
            offer: null
        };
    }

    if (repayment === "overdue") {
        return {
            name: "Customer Servicing Review",
            explanation:
                "Refer the customer for an appropriate repayment and servicing review before considering discretionary monetary incentives.",
            offer: null
        };
    }

    if (reason === "notRequired") {
        return {
            name: "Proceed With Cancellation",
            explanation:
                "Respect the customer's decision. No discretionary retention incentive is recommended.",
            offer: null
        };
    }

    const eligibleOffers = offers
        .filter((offer) => offer.eligible)
        .sort(
            (a, b) =>
                b.incrementalValue - a.incrementalValue
        );

    if (eligibleOffers.length > 0) {
        const best = eligibleOffers[0];

        return {
            name: best.name,
            explanation:
                "This offer addresses the cancellation reason and generates the highest expected incremental retention value among eligible offers. Estimated post-offer contribution: " +
                money(best.postOfferContribution) +
                ". Expected incremental value: " +
                money(best.incrementalValue) + ".",
            offer: best
        };
    }

    if (
        reason === "competitor" ||
        reason === "multiple" ||
        reason === "fee" ||
        reason === "rewards"
    ) {
        return {
            name: "Review Suitable Card Alternatives",
            explanation:
                "No eligible monetary offer has been identified. Review a suitable alternative card proposition, subject to customer consent and separate commercial assessment.",
            offer: null
        };
    }

    return {
        name: "Proceed Without Monetary Incentive",
        explanation:
            "No evaluated monetary offer meets the commercial and policy requirements. Respect the customer's decision and allow cancellation.",
        offer: null
    };
}

// 7. Display Financial Results

function displayMetric(id, value, financial = false) {
    const element = $(id);

    element.textContent = money(value);

    element.classList.remove("positive", "negative");

    if (financial) {
        element.classList.add(
            value >= 0 ? "positive" : "negative"
        );
    }
}

function displayOfferTable(offers) {
    const table = $("offerTable");

    table.replaceChildren();

    if (offers.length === 0) {
        const row = table.insertRow();
        const cell = row.insertCell();

        cell.colSpan = 5;

        cell.textContent =
            "No monetary offers evaluated for this scenario.";

        return;
    }

    offers.forEach((offer) => {
        const row = table.insertRow();

        row.insertCell().textContent = offer.name;

        row.insertCell().textContent =
            money(offer.cost);

        row.insertCell().textContent =
            money(offer.postOfferContribution);

        const valueCell = row.insertCell();

        valueCell.textContent =
            money(offer.incrementalValue);

        valueCell.className =
            offer.incrementalValue > 0
                ? "positive"
                : "negative";

        const eligibilityCell = row.insertCell();

        eligibilityCell.textContent =
            offer.eligible
                ? "Eligible"
                : "Not Eligible: " +
                  offer.rejectionReasons.join("; ");

        eligibilityCell.className =
            offer.eligible
                ? "eligible"
                : "ineligible";
    });
}

function displayResults(financials, offers, recommendation) {
    displayMetric(
        "annualSpendResult",
        financials.annualSpend
    );

    displayMetric(
        "annualRevenueResult",
        financials.annualRevenue
    );

    displayMetric(
        "contributionResult",
        financials.contribution,
        true
    );

    $("segmentResult").textContent =
        financials.segment;

    if (recommendation.offer) {
        displayMetric(
            "offerCostResult",
            recommendation.offer.cost
        );

        displayMetric(
            "postOfferResult",
            recommendation.offer.postOfferContribution,
            true
        );

        displayMetric(
            "incrementalResult",
            recommendation.offer.incrementalValue,
            true
        );
    } else {
        [
            "offerCostResult",
            "postOfferResult",
            "incrementalResult"
        ].forEach((id) => {
            $(id).textContent = "Not assessed";
            $(id).classList.remove(
                "positive",
                "negative"
            );
        });
    }

    displayOfferTable(offers);

    $("recommendationTitle").textContent =
        recommendation.name;

    $("recommendationReason").textContent =
        recommendation.explanation;

    $("acceptOffer").disabled =
        !recommendation.offer;

    $("declineOffer").disabled =
        !recommendation.offer;

    results.hidden = false;
    outcome.hidden = true;

    results.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// 8. Form Submission and Validation

form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const financials = calculateFinancials();

    const offers = generateOffers(financials);

    currentRecommendation =
        recommendAction(offers, financials);

    displayResults(
        financials,
        offers,
        currentRecommendation
    );
});

// Prevent stale recommendations after input changes.

form.addEventListener("input", clearAssessment);

form.addEventListener("change", clearAssessment);

// 9. Customer Decision Simulation

function showOutcome(message) {
    $("outcomeMessage").textContent = message;

    outcome.hidden = false;

    outcome.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

$("acceptOffer").addEventListener("click", () => {
    if (!currentRecommendation?.offer) {
        return;
    }

    showOutcome(
        "Simulated outcome: Customer accepted the " +
        currentRecommendation.name +
        ". Estimated annual post-offer contribution: " +
        money(
            currentRecommendation.offer
                .postOfferContribution
        ) +
        ". Actual retention and offer fulfilment are not performed."
    );

    $("acceptOffer").disabled = true;
    $("declineOffer").disabled = true;
});

$("declineOffer").addEventListener("click", () => {
    if (!currentRecommendation?.offer) {
        return;
    }

    showOutcome(
        "Simulated outcome: Customer declined the retention offer. The customer may proceed with cancellation without unnecessary restrictions."
    );

    $("acceptOffer").disabled = true;
    $("declineOffer").disabled = true;
});

function simulateCancellation() {
    currentRecommendation = null;

    $("acceptOffer").disabled = true;
    $("declineOffer").disabled = true;

    showOutcome(
        "Simulated outcome: Customer has chosen to proceed with card cancellation. No actual credit card has been closed."
    );
}

$("cancelCard").addEventListener(
    "click",
    simulateCancellation
);

$("directCancel").addEventListener(
    "click",
    () => {
        results.hidden = true;
        simulateCancellation();
    }
);

// 10. Reset Assessment

form.addEventListener("reset", () => {
    setTimeout(() => {
        updateMarket();
        clearAssessment();
    }, 0);
});

// Initialize Application

updateMarket();
