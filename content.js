// Load the Excel file
fetch(chrome.runtime.getURL('excel_data.xlsx'))
    .then(response => response.arrayBuffer())
    .then(data => {
        // Parse the Excel file
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const journalData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

        // Create a map of journal names to their quartiles
        const journalMap = {};
        for (let i = 1; i < journalData.length; i++) { // Skip the header row
            const journalName = journalData[i][0]?.toString().toLowerCase().trim(); // Adjust index for journal name
            const quartile = journalData[i][7] || 'N/A'; // Adjust index for quartile
            if (journalName) 
                journalMap[journalName] = quartile;
            else
                journalMap[journalName] = 'N/A';
            
        }

        // Load Charts.js
        


        // Set of already processed elements to avoid duplicate processing
        const processedElements = new WeakSet();

        // Global quartile counter object
        const quartileCount = {
            Q1: 0,
            Q2: 0,
            Q3: 0,
            Q4: 0,
            conf:0,
            NA: 0
        };


        // Function to process and modify journal elements in batches
        function processJournalElements() {
            const journalElements = Array.from(document.querySelectorAll('.gs_gray'));
            const batchSize = 20; // Process 20 elements at a time
            let index = 0;

            function processBatch() {
                const batch = journalElements.slice(index, index + batchSize);
                batch.forEach(element => {
                    const parentRow = element.closest('tr');

                    //  Only process if the element is in a row with <td class="gsc_a_y">
                    if (
                        parentRow &&
                        parentRow.querySelector('td.gsc_a_y') &&
                        !processedElements.has(element)
                    ) {
                        processElement(element);
                        processedElements.add(element);
                    }
                });

                index += batchSize;

                if (index < journalElements.length) {
                    requestAnimationFrame(processBatch); // Schedule next batch
                } else {
                    updateDashboard(); //  Only after all batches are processed
                }
            }

            processBatch(); // Start processing batches
        }

        // Function to process a single element
        function processElement(element) {
            let journalText = element.textContent.trim().toLowerCase();

            // Check if second or third character is a space, indicating it's likely an author name
            if (journalText[1] === ' ' || journalText[2] === ' ' || journalText[3] === ' ') {
                return;
            }


            // Remove any trailing numbers (e.g., "Neurocomputing 218" -> "Neurocomputing")
            journalText = journalText.replace(/\d+$/, '').trim();

            // Ignore elements with no text or too short text
            if (journalText.length < 5) {
                element.innerHTML += ` <span style="color: red; font-weight:bold;">(Journal Metrics: Not Found)</span>`;
                quartileCount['NA']++;
                return;
            }
            // Exclude common conference names or patterns that are not journals
            if (isConferenceName(journalText)) {
                element.innerHTML += ` <span style="color: black; font-weight:bold;">(Journal Metrics: Conference)</span>`;
                quartileCount['conf']++;
                return;
            }

            // Regular expression to extract journal name
            const journalNameMatch = journalText.match(/^(.*?)[,\.]/);
            if (journalNameMatch) {
                let journalName = journalNameMatch[1].toLowerCase().trim();

                // Check if the journal name exists in the map using a robust search method
                const matchedJournal = findMatchingJournal(journalName, Object.keys(journalMap));

                if (matchedJournal) {
                    // Append the quartile information to the journal name
                    //element.innerHTML += ` <span style="color: green;">(Journal Metrics: ${journalMap[matchedJournal]})</span>`;
                    const quartile = journalMap[matchedJournal] || 'N/A';
                    if (quartile.startsWith('Q1')) {
                        element.innerHTML += ` <span style="color: green; font-weight:bold;">(Journal Metrics: ${quartile})</span>`;
                        quartileCount['Q1']++;
                    }
                    else if (quartile.startsWith('Q2')) {
                        element.innerHTML += ` <span style="color: blue; font-weight:bold;">(Journal Metrics: ${quartile})</span>`;
                        quartileCount['Q2']++;
                    }
                    else if (quartile.startsWith('Q3')) {
                        element.innerHTML += ` <span style="color: orange; font-weight:bold;">(Journal Metrics: ${quartile})</span>`;
                        quartileCount['Q3']++;
                    }
                    else if (quartile.startsWith('Q4')) {
                        element.innerHTML += ` <span style="color: #681604; font-weight:bold;">(Journal Metrics: ${quartile})</span>`;
                        quartileCount['Q4']++;
                    }

                    //element.innerHTML += ` <span style="color: black; font-weight:bold;">(Journal Name: ${matchedJournal})</span>`;


                }
                // Update dashboard
                else {
                    element.innerHTML += ` <span style="color: red; font-weight:bold;">(Journal Metrics: Not Found)</span>`;
                    quartileCount['NA']++;

                }
            }

                else {
                    //element.innerHTML += ` <span style="color: red; font-weight:bold;">(Journal Metrics: Not Found)</span>`;
                    //quartileCount['NA']++;
                }
            
        }
        // Dashoboar for report summary
        function createDashboard() {
            const existing = document.getElementById('quartile-dashboard');
            if (existing) return;

            // Find "Cited by" span
            const citedByTitle = Array.from(document.querySelectorAll('span.gsc_rsb_title'))
                .find(span => span.textContent.trim() === 'Cited by');

            if (!citedByTitle) return;

            // Get the full block that contains "Cited by" and its content
            const citedBySection = citedByTitle.closest('div');

            if (!citedBySection || !citedBySection.parentNode) return;

            // Create dashboard wrapper styled like sidebar blocks
            const dashboardWrapper = document.createElement('div');
            dashboardWrapper.id = 'quartile-dashboard';

            const titleSpan = document.createElement('span');
            titleSpan.className = 'gsc_rsb_title';
            titleSpan.textContent = 'Quartile Chart';

            const contentDiv = document.createElement('div');
            contentDiv.style.padding = '10px 0';

            const summary = document.createElement('div');
            summary.id = 'quartile-summary';
            summary.style.marginBottom = '10px';

            const canvas = document.createElement('canvas');
            canvas.id = 'quartile-chart';
            canvas.width = 300;
            canvas.height = 300;

            const contact = document.createElement('div');
            contact.style.cssText = `
        font-size: 12px;
        text-align: center;
        margin-top: 10px;
        color: #555;
    `;
            contact.innerHTML = `Bug report: <a href="mailto:shahmirzadi.danyal@gmail.com">Email</a>`;

            contentDiv.appendChild(summary);
            contentDiv.appendChild(canvas);
            contentDiv.appendChild(contact);

            dashboardWrapper.appendChild(titleSpan);
            dashboardWrapper.appendChild(contentDiv);

            // Insert dashboard right after the "Cited by" section
            citedBySection.parentNode.insertBefore(dashboardWrapper, citedBySection.nextSibling);

            renderChart(); // Initial chart draw
        }

        // Render chart 
        let chartInstance;

        let lastChartSnapshot = '';
        function renderChart() {
            const ctx = document.getElementById('quartile-chart')?.getContext('2d');
            if (!ctx) return;

            const currentSnapshot = JSON.stringify([
                quartileCount.Q1,
                quartileCount.Q2,
                quartileCount.Q3,
                quartileCount.Q4,
                quartileCount.conf,
                quartileCount.NA
            ]);

            if (currentSnapshot === lastChartSnapshot) {
                return; //  Skip redraw if data hasn't changed
            }

            lastChartSnapshot = currentSnapshot;

            const data = {
                labels: ['Q1', 'Q2', 'Q3', 'Q4', 'conf', 'NA'],
                datasets: [{
                    data: [
                        quartileCount.Q1,
                        quartileCount.Q2,
                        quartileCount.Q3,
                        quartileCount.Q4,
                        quartileCount.conf,
                        quartileCount.NA
                    ],
                    backgroundColor: ['green', 'blue', 'orange', 'brown', 'black', 'red'],
                    borderColor: '#fff',
                    borderWidth: 2
                }]
            };

            if (chartInstance) {
                chartInstance.data = data;
                chartInstance.update();
            } else {
                chartInstance = new Chart(ctx, {
                    type: 'pie',
                    data: data,
                    options: {
                        plugins: {
                            legend: {
                                position: 'bottom'
                            },
                            title: {
                                display: true,
                                text: 'Journal Quartile Distribution'
                            }
                        }
                    }
                });
            }
        }


        // update dashboard
        function updateDashboard() {
            const summary = document.getElementById('quartile-summary');
            if (summary) {
                summary.innerHTML = `
            <strong>Journal Quartile Summary:</strong><br/>
            <span>Q1: ${quartileCount.Q1}</span>
            <span>Q2: ${quartileCount.Q2}</span>
            <span>Q3: ${quartileCount.Q3}</span>
            <span>Q4: ${quartileCount.Q4}</span>
            <span>Conference: ${quartileCount.conf}</span>
            <span>N/A: ${quartileCount.NA}</span>
        `;
            }

            renderChart();
        }



        // Debounce function to limit how often a function is called
        function debounce(func, wait) {
            let timeout;
            return function (...args) {
                clearTimeout(timeout);
                timeout = setTimeout(() => func.apply(this, args), wait);
            };
        }

        // Debounced version of the processJournalElements function
        const debouncedProcessJournalElements = debounce(processJournalElements, 300);

        // Function to identify and exclude conference names or non-journal entries
        function isConferenceName(text) {
            // Normalize text
            const lowerText = text.toLowerCase().trim();

            // Define common keywords for conferences
            const conferenceKeywords = ['conference', 'symposium', 'workshop', 'proceedings', 'meeting', 'congress'];

            // Check for keyword match
            const hasKeyword = conferenceKeywords.some(keyword => lowerText.includes(keyword));

            // Check if the text starts with a year (1980 to 2030)
            const startsWithYear = /^(\d{4})/.test(lowerText) && (parseInt(lowerText.match(/^(\d{4})/)[1]) >= 1980 && parseInt(lowerText.match(/^(\d{4})/)[1]) <= 2030);

            return hasKeyword || startsWithYear;
        }

        // Function to find an exact or close match from the journal names in the map
        function normalize(text) {
            return text
                .toLowerCase()
                .replace(/&/g, 'and')              // Treat & and 'and' the same
                .replace(/[^a-z0-9\s]/g, '')       // Remove punctuation
                .replace(/\s+/g, ' ')              // Collapse multiple spaces
                .trim();
        }

        function getFirstNWords(text, n = 3) {
            return normalize(text).split(' ').slice(0, n).join(' ');
        }

        function stripAfterFirstNumber(text) {
            return text.replace(/\s*\d.*$/, '').trim();
        }

        function findMatchingJournal(journalName, journalNames) {
            // Step 1: Clean and normalize input
            const raw = stripAfterFirstNumber(journalName);
            const normalizedInput = normalize(raw);

            // Exact match
            let exactMatch = journalNames.find(name => normalize(name) === normalizedInput);
            if (exactMatch) return exactMatch;

            // Match by first 3 words
            const inputFirst3 = getFirstNWords(raw);
            for (let name of journalNames) {
                const nameFirst3 = getFirstNWords(name);
                if (inputFirst3 === nameFirst3) {
                    return name;
                }
            }

            // Skip fuzzy matching if input is too short
            if (normalizedInput.split(' ').length < 3) {
                return null;
            }

            // Fallback: fuzzy match
            return findClosestMatch(normalizedInput, journalNames);
        }

        function findClosestMatch(journalName, journalNames) {
            let closestMatch = null;
            let highestSimilarity = 0;

            journalNames.forEach(name => {
                const similarity = calculateStringSimilarity(journalName, normalize(name));
                if (similarity > highestSimilarity) {
                    highestSimilarity = similarity;
                    closestMatch = name;
                }
            });

            return highestSimilarity > 0.92 ? closestMatch : null; // stricter threshold
        }

        function calculateStringSimilarity(str1, str2) {
            // Very basic character match similarity (can be replaced with Levenshtein if needed)
            const [shorter, longer] = str1.length < str2.length ? [str1, str2] : [str2, str1];
            let matches = 0;

            for (let i = 0; i < shorter.length; i++) {
                if (shorter[i] === longer[i]) {
                    matches++;
                }
            }

            return matches / longer.length;
        }
        createDashboard();
        processJournalElements();
        // Initial processing
        //processJournalElements();

        // Use MutationObserver to detect changes in the page
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.addedNodes.length > 0) {
                    //console.log('New nodes added to the page. Re-processing journal elements.');
                    debouncedProcessJournalElements();
                }
            });
        });

        // Observe changes in the body or any target element
        observer.observe(document.body, { childList: true, subtree: true });
    })
    .catch(error => {
        // Log error if the Excel file cannot be loaded
        //console.error('Error loading or processing the database :', error);
    });
