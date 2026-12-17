
// ==================== FUN FACT BANK ====================

const FACT_BANK = [
    "Otters are born with pockets under their arms. They use them to store rocks.",
    "Scotland's national animal is the unicorn.",
    "Bananas are berries, but strawberries aren't.",
    "Octopuses have three hearts.",
    "Honey never spoils when stored properly.",
    "A day on Venus is longer than a year on Venus.",
    "Wombat poop is cube-shaped.",
    "China practices Panda Diplomacy. They loan pandas to countries they are good terms with.",
    "A group of owls is called a parlor.",
    "A group of crows is called a murder.",
    "A group of flamingos is called a flamboyance.",
    "A parliament discovered a murder with flamboyance. This translates to a group of owls discovered a group of crows with a group of flamingos.",
    "Mudpuddling is when butterflies and other insects drink blood or sweat opportunistically.",
    "Hector the Convector arrives everyday at 3pm on Tiwi Islands which is off the coast of northern Australia. Hector is a thunderstorm.",
    "Denmark and Canada had a border dispute for a small island called Hans Island. It was dubbed the whiskey war because Canada had planted their flag and left a bottle of Canadian whisky, then Denmark would come and plant their flag and leave a bottle of schnapps. They then took turns returning to the island and replacing each other's flag and whiskey. Lasted from 1973 to 2022, they agreed to share the island!",
    "Subvocalisation is the process of our mouth, tongue, and larynx activating when we read silently.",
    "Mars isn't round but shaped like a rugby ball.",
    "It is impossible to have food be zero-calories in reality. In the United States, foods under 5 calories per serving are legally allowed to be labeled as zero calories.",
    "The fear of long words is called Hippopotomonstrosesquippedaliophobia.",
    "The moon is slowly drifting away from earth at a speed of 1.2in per year.",
    "Chainsaws were originally invented for childbirth in the 18th century.",
    "Evidence from the NIH suggests that traditional board games show signs of reducing your risk of dementia.",
    "A group of dolphins will sometimes pass around a scared pufferfish to get high and have fun. Not so fun for the pufferfish though.",
    "Orcas will sometimes wear dead fish as hats. It is unknown why.",
    "Deaf people can be known to use sign language in their sleep.",
    "Indonesia is a hotspot for pythons that attempt, and sometimes succeed in swallowing whole people. Talk about greed.",
    "Polar bears are not white. They have black skin but translucent fur, which reflects off the light and appears white.",
    "Fish will form orderly queues in emergencies.",
    "Some fish, such as the Clownfish, will change sexes when the dominant fish of the opposite sex has died off.",
    "The ginger gene in cats is found in the X chromosone usually, rendering most orange cats male.",
    "Bees can remember human faces and treatment, and even tell their hive.",
    "Bees kick out drunk worker bees until they sober up due to the havoc they can cause in the hive.",
    "",
    "",
    "",
    "",
];

// ==================== SETTINGS ====================

const SKIP_COOLDOWN_HOURS = 24;

const FACT_HISTORY_KEY = 'fun_fact_history';
const FACT_CURRENT_KEY = 'fun_fact_current';

// ==================== STORAGE ====================

function getFactHistory() {
    try {
        return JSON.parse(localStorage.getItem(FACT_HISTORY_KEY)) || {};
    } catch (error) {
        console.error("Could not load fun fact history:", error);
        return {};
    }
}

function saveFactHistory(history) {
    localStorage.setItem(
        FACT_HISTORY_KEY,
        JSON.stringify(history)
    );
}

function initializeFactHistory() {
    const history = getFactHistory();

    FACT_BANK.forEach(fact => {
        if (!history[fact]) {
            history[fact] = {
                checked: false,
                skippedAt: null
            };
        }
    });

    saveFactHistory(history);

    return history;
}

// ==================== HTML ELEMENTS ====================

function getFactParagraph() {
    return document.querySelector('#fun-fact .content p');
}

function getCurrentFact() {
    const paragraph = getFactParagraph();

    if (!paragraph) return '';

    return paragraph.textContent
        .replace(/^–\s*/, '')
        .trim();
}

function setFactText(text) {
    const paragraph = getFactParagraph();

    if (paragraph) {
        paragraph.textContent = '– ' + text;
    }
}

function saveCurrentFact(fact) {
    localStorage.setItem(FACT_CURRENT_KEY, fact);
}

// ==================== FACT AVAILABILITY ====================

function isFactAvailable(fact, history) {
    const record = history[fact];

    if (!record) return true;

    // Checked facts stay completed until RESET ALL.
    if (record.checked) {
        return false;
    }

    // Skipped facts return after 24 hours.
    if (record.skippedAt !== null) {
        const elapsed = Date.now() - record.skippedAt;
        const cooldown = SKIP_COOLDOWN_HOURS * 60 * 60 * 1000;

        if (elapsed < cooldown) {
            return false;
        }
    }

    return true;
}

function getAvailableFacts() {
    const history = getFactHistory();

    return FACT_BANK.filter(fact =>
        isFactAvailable(fact, history)
    );
}

// ==================== BUTTON STATES ====================

function updateFactButtons(disabled) {
    const checkBtn = document.getElementById('factCheckBtn');
    const skipBtn = document.getElementById('factSkipBtn');

    if (checkBtn) checkBtn.disabled = disabled;
    if (skipBtn) skipBtn.disabled = disabled;
}

// ==================== SELECT NEXT FACT ====================

function selectNextFact() {
    const available = getAvailableFacts();
    const current = getCurrentFact();

    // Exclude the current fact when choosing another.
    const choices = available.filter(fact => fact !== current);

    if (choices.length === 0) {

        // No other fact available, but current fact is still valid.
        if (available.includes(current)) {
            return;
        }

        // All facts have been checked or temporarily skipped.
        if (available.length === 0) {
            setFactText(
                "🎉 You've gone through all available fun facts! Click RESET ALL to start again."
            );

            localStorage.removeItem(FACT_CURRENT_KEY);

            updateFactButtons(true);

            return;
        }
    }

    const pool = choices.length > 0 ? choices : available;

    const nextFact = pool[
        Math.floor(Math.random() * pool.length)
    ];

    setFactText(nextFact);
    saveCurrentFact(nextFact);

    updateFactButtons(false);
}

// ==================== CHECK BUTTON ====================

function checkCurrentFact() {
    const current = getCurrentFact();

    if (!FACT_BANK.includes(current)) return;

    const history = getFactHistory();

    history[current] = {
        checked: true,
        skippedAt: null
    };

    saveFactHistory(history);

    console.log("Completed fun fact:", current);

    selectNextFact();

    showFactButtonFeedback('factCheckBtn');
}

// ==================== SKIP BUTTON ====================

function skipCurrentFact() {
    const current = getCurrentFact();

    if (!FACT_BANK.includes(current)) return;

    const history = getFactHistory();

    history[current].skippedAt = Date.now();

    saveFactHistory(history);

    console.log("Skipped fun fact:", current);

    selectNextFact();

    showFactButtonFeedback('factSkipBtn');
}

// ==================== BUTTON FEEDBACK ====================

function showFactButtonFeedback(id) {
    const button = document.getElementById(id);

    if (!button) return;

    const originalText = button.textContent;

    button.textContent = '✓';

    setTimeout(() => {
        button.textContent = originalText;
    }, 1500);
}

// ==================== RESET ALL ====================

function resetAllFacts() {
    const confirmed = confirm(
        "Reset ALL fun facts? Every fact will become available again."
    );

    if (!confirmed) return;

    const history = {};

    FACT_BANK.forEach(fact => {
        history[fact] = {
            checked: false,
            skippedAt: null
        };
    });

    saveFactHistory(history);

    localStorage.removeItem(FACT_CURRENT_KEY);

    console.log("All fun facts have been reset.");

    selectNextFact();

    showFactButtonFeedback('factResetBtn');
}

// ==================== INITIALIZE PAGE ====================

function initializeFunFacts() {
    console.log("Fun Facts System Starting...");

    initializeFactHistory();

    // Restore the existing fact instead of randomly changing it.
    const savedFact = localStorage.getItem(FACT_CURRENT_KEY);
    const history = getFactHistory();

    if (
        savedFact &&
        FACT_BANK.includes(savedFact) &&
        isFactAvailable(savedFact, history)
    ) {
        setFactText(savedFact);
        updateFactButtons(false);
    } else {
        // Only choose a new fact if the previous one is unavailable
        // or no previous fact has been saved.
        selectNextFact();
    }

    // Connect Fun Fact buttons only.
    document.getElementById('factCheckBtn')
        ?.addEventListener('click', checkCurrentFact);

    document.getElementById('factSkipBtn')
        ?.addEventListener('click', skipCurrentFact);

    document.getElementById('factResetBtn')
        ?.addEventListener('click', resetAllFacts);

    console.log("Fun Facts System Ready!");
}

// ==================== PAGE LOAD ====================

document.addEventListener(
    'DOMContentLoaded',
    initializeFunFacts
);
