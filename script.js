// Grab references to your HTML elements (Ensure these match your actual HTML element IDs)
const lessonForm = document.getElementById('lessonForm');
const outputContainer = document.getElementById('outputContainer');
const outputText = document.getElementById('outputText');
const loadingSpinner = document.getElementById('loadingSpinner');
const copyButton = document.getElementById('copyButton');

// 1. Listen for the form submission
lessonForm.addEventListener('submit', async (e) => {
    e.preventDefault(); // Prevent the page from reloading

    // Extract the user values from the form inputs
    const grade = document.getElementById('gradeInput').value;
    const term = document.getElementById('termInput').value;
    const subject = document.getElementById('subjectInput').value;
    const topic = document.getElementById('topicInput').value;

    // Show loading UI state
    loadingSpinner.classList.remove('hidden');
    outputContainer.classList.add('hidden');

    try {
        // Send data to your backend server instead of Google directly
        const response = await fetch('https://your-project-name.onrender.com/api/generate-lesson', {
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

        // Convert the Gemini Markdown response into clean HTML elements via marked.parse()
        outputText.innerHTML = marked.parse(data.lessonPlan);

        // Reveal the result UI container
        outputContainer.classList.remove('hidden');

    } catch (error) {
        console.error('Frontend Error:', error);
        alert(`❌ Error: ${error.message}`);
    } finally {
        // Turn off loading animation whether it succeeded or failed
        loadingSpinner.classList.add('hidden');
    }
});

// 2. Add clipboard copy button functionality
copyButton.addEventListener('click', () => {
    // Collect text content ignoring the raw HTML tags
    const rawText = outputText.innerText; 
    
    navigator.clipboard.writeText(rawText)
        .then(() => {
            const originalText = copyButton.innerText;
            copyButton.innerText = '📋 Copied!';
            setTimeout(() => {
                copyButton.innerText = originalText;
            }, 2000);
        })
        .catch(err => {
            console.error('Could not copy text: ', err);
        });
});