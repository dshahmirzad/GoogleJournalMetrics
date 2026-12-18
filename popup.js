document.addEventListener('DOMContentLoaded', () => {
    const searchButton = document.getElementById('search-button');
    const searchInput = document.getElementById('search');

    // Function to perform search
    function performSearch() {
        const query = searchInput.value.trim().toLowerCase();
        const resultDiv = document.getElementById('result');
        resultDiv.textContent = "Loading...";

        // Fetch the Excel file stored in the extension
        fetch(chrome.runtime.getURL('excel_data.xlsx'))
            .then(response => response.arrayBuffer())
            .then(data => {
                const workbook = XLSX.read(data, { type: 'array' });
                const firstSheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[firstSheetName];
                const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

                // Search for the query in the data and display results
                let result = "No match found.";
                for (let i = 0; i < jsonData.length; i++) {
                    // Assuming column 0 is the journal name and column 1 is the ISSN
                    const journalName = (jsonData[i][0] || '').toString().toLowerCase();  // Convert to string and lowercase
                    const issn = (jsonData[i][1] || '').toString().toLowerCase();  // Convert to string and lowercase

                    // Check if the query matches either the journal name or the ISSN
                    if (journalName.includes(query) || issn.includes(query)) {
                        // Build a result string with desired metrics from this row
                        result = `Journal: ${jsonData[i][0] || 'N/A'}\n`;
                        result += `Index: ${jsonData[i][4] || 'N/A'}\n`;   // Column 2 - Example: Journal Impact Factor
                        result += `ISSN: ${jsonData[i][1] || 'N/A'}\n`;  // Column 1 - Example: ISSN
                        result += `JIF: ${jsonData[i][6] || 'N/A'}\n`;   // Column 2 - Example: Journal Impact Factor
                        result += `JCI:  ${jsonData[i][8] || 'N/A'}\n`;
                        result += `Quartile: ${jsonData[i][7] || 'N/A'}\n`; // Column 7 - Example: Quartile
                        result += `JCI Quartile ${jsonData[i][16] || 'N/A'}\n`; // Column 4 - Example: Total Cites
                        // Add more columns as needed
                        break;
                    }
                }

                resultDiv.textContent = result;
            })
            .catch(error => {
                console.error("Error connecting to database:", error);
                resultDiv.textContent = "Error connecting to database.";
            });
    }

    // Event listener for search button click
    searchButton.addEventListener('click', performSearch);

    // Event listener for Enter key press in search input
    searchInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.keyCode === 13) {
            performSearch();  // Call the search function
        }
    });
});

