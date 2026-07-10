// ==========================================================================
// 1. DOM Elements Reference Mapping (Matches your exact HTML IDs)
// ==========================================================================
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

// ==========================================================================
// 2. Form Submission Event Listener
// ==========================================================================
lessonForm.addEventListener('submit', async (e) => {
    e.preventDefault(); // Prevent page reload

    // Extract values matching your form inputs
    const grade = document.getElementById('grade-class').value;
    const term = document.getElementById('term').value;
    const subject = document.getElementById('subject').value;
    const originalTopic = document.getElementById('topic').value;
    const selectedMode = document.getElementById('generation-mode').value; // Mode Selector

    // --- UI Update: Show Loading State ---
    errorMessage.classList.add('hidden');
    emptyState.classList.add('hidden');
    outputContent.classList.add('hidden');
    copyButton.classList.add('hidden');
    
    loadingState.classList.remove('hidden');
    if (btnSpinner) btnSpinner.classList.remove('hidden');
    btnText.innerText = 'Generating...';
    generateBtn.disabled = true;

    // --- Dynamic Payload Setup ---
    // We modify the topic field inline so the backend validation passes, 
    // but the AI still gets the specialized mode instructions!
    let finalTopic = originalTopic;

    if (selectedMode === 'lesson-note') {
        finalTopic = `
${originalTopic}

Strict Instructions for the AI Model:
Instead of a structural plan blueprint, generate a comprehensive, classroom-ready **LESSON NOTE** for this topic.
1. Write out the actual content, core definitions, comprehensive explanations, and key learning points that a teacher will present or copy onto the board for students.
2. DO NOT embed or attempt to render real images or videos.
3. Instead, insert clear placeholder blocks where visual materials are essential to understand the material. Format them exactly like this:
   [📸 MEDIA PLACEHOLDER: Insert slide details / description of ideal picture here]
   [🎥 VIDEO PLACEHOLDER: Insert description of video clip content needed here]
4. Include a concise "List of Items Needed" (materials/props) at the very beginning of the note content.
        `.trim();
    }

    // --- Network Fetch Request to Render Backend ---
    try {
        const RENDER_URL = 'https://lesson-plan-generator-backend.onrender.com'; 

        // Sending the exact key names the backend requires
        const response = await fetch(`${RENDER_URL}/api/generate-lesson`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                grade: grade, 
                term: term, 
                subject: subject, 
                topic: finalTopic 
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Something went wrong while generating.');
        }

        // Convert Markdown response into beautiful HTML elements using marked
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
        // --- UI Update: Reset Button & Loading States ---
        loadingState.classList.add('hidden');
        if (btnSpinner) btnSpinner.classList.add('hidden');
        btnText.innerText = 'Generate Document';
        generateBtn.disabled = false;
    }
});

// ==========================================================================
// 3. Clipboard Copy Button Functionality
// ==========================================================================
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
