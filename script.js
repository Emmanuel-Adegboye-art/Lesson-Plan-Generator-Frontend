// Grab references to your actual HTML element IDs
const lessonForm = document.getElementById('lesson-form');
const generateBtn = document.getElementById('generate-btn');
const btnText = document.getElementById('btn-text');
const btnSpinner = document.getElementById('btn-spinner');

const emptyState = document.getElementById('empty-state');
const loadingState = document.getElementById('loading-state');
const outputContent = document.getElementById('output-content');
const copyButton = document.getElementById('copy-btn');

const errorMessage = document.getElementById('error-message');
const errorText = document.getElementById('error-text');

// 1. Listen for the form submission
lessonForm.addEventListener('submit', async (e) => {
    e.preventDefault(); // Prevent page reload

    // Extract values matching your HTML element IDs exactly
    const grade = document.getElementById('grade-class').value;
    const term = document.getElementById('term').value;
    const subject = document.getElementById('subject').value;
    const topic = document.getElementById('topic').value;

    // --- UI Update: Show Loading State ---
    errorMessage.classList.add('hidden');
    emptyState.classList.add('hidden');
    outputContent.classList.add('hidden');
    copyButton.classList.add('hidden');
    
    loadingState.classList.remove('hidden');
    btnSpinner.classList.remove('hidden');
    btnText.innerText = 'Generating...';
    generateBtn.disabled = true;

    try {
        // IMPORTANT: Replace this string with your real live Render URL!
        const RENDER_URL = 'https://lesson-plan-generator-backend.onrender.com'; 

        const response = await fetch(`${RENDER_URL}/api/generate-lesson`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ grade, term, subject, topic })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Something went wrong while generating.');
        }

        // Convert Gemini Markdown response into beautiful HTML elements
        outputContent.innerHTML = marked.parse(data.lessonPlan);

        // --- UI Update: Show Output ---
        outputContent.classList.remove('hidden');
        copyButton.classList.remove('hidden');

    } catch (error) {
        console.error('Frontend Error:', error);
        errorText.innerText = error.message;
        errorMessage.classList.remove('hidden');
        emptyState.classList.remove('hidden');
    } finally {
        // --- UI Update: Reset Button States ---
        loadingState.classList.add('hidden');
        btnSpinner.classList.add('hidden');
        btnText.innerText = 'Generate Lesson Plan';
        generateBtn.disabled = false;
    }
});

// 2. Add clipboard copy button functionality
copyButton.addEventListener('click', () => {
    const rawText = outputContent.innerText; 
    
    navigator.clipboard.writeText(rawText)
        .then(() => {
            const originalHTML = copyButton.innerHTML;
            copyButton.innerHTML = `<i class="fa-solid fa-check"></i> <span>Copied!</span>`;
            setTimeout(() => {
                copyButton.innerHTML = originalHTML;
            }, 2000);
        })
        .catch(err => {
            console.error('Could not copy text: ', err);
        });
});
