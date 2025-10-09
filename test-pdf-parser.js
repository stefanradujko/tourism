const fs = require('fs');
const PDFParser = require('pdf2json');

async function testPdfParsing(pdfPath) {
    try {
        console.log(`Testing PDF parsing with: ${pdfPath}`);
        
        // Read PDF file
        const pdfBuffer = fs.readFileSync(pdfPath);
        console.log(`PDF file size: ${pdfBuffer.length} bytes`);
        
        // Parse PDF content using pdf2json
        const pdfParser = new PDFParser();
        
        return new Promise((resolve, reject) => {
            pdfParser.on('pdfParser_dataError', (errData) => {
                console.error('PDF parsing error:', errData);
                reject(errData);
            });
            
            pdfParser.on('pdfParser_dataReady', (pdfData) => {
                try {
                    console.log(`Number of pages: ${pdfData.Pages?.length || 0}`);
                    console.log(`PDF structure:`, {
                        pages: pdfData.Pages?.length || 0,
                        hasText: !!pdfData.Pages,
                        hasForms: !!pdfData.FormImage
                    });
                    
                    if (!pdfData.Pages || pdfData.Pages.length === 0) {
                        console.log('No pages or text content found');
                        resolve('');
                        return;
                    }
                    
                    let fullText = '';
                    for (let i = 0; i < pdfData.Pages.length; i++) {
                        const page = pdfData.Pages[i];
                        if (page.Texts) {
                            for (const text of page.Texts) {
                                if (text.R) {
                                    for (const run of text.R) {
                                        if (run.T) {
                                            fullText += decodeURIComponent(run.T) + ' ';
                                        }
                                    }
                                }
                            }
                        }
                    }
                    
                    const extractedText = fullText.trim();
                    console.log(`\nTotal text extracted: ${extractedText.length} characters`);
                    console.log(`First 500 characters:`);
                    console.log(extractedText.substring(0, 500));
                    
                    resolve(extractedText);
                } catch (error) {
                    console.error('Error processing PDF data:', error);
                    reject(error);
                }
            });
            
            // Parse the PDF buffer
            pdfParser.parseBuffer(pdfBuffer);
        });
    } catch (error) {
        console.error('Error parsing PDF:', error);
        throw error;
    }
}

// Test with a sample PDF if provided as command line argument
if (process.argv.length > 2) {
    const pdfPath = process.argv[2];
    testPdfParsing(pdfPath)
        .then(() => console.log('✅ PDF parsing test completed successfully'))
        .catch((error) => console.error('❌ PDF parsing test failed:', error));
} else {
    console.log('Usage: node test-pdf-parser.js <path-to-pdf-file>');
    console.log('Example: node test-pdf-parser.js ./sample.pdf');
}
