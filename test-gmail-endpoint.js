// Test script for Gmail PDF endpoint
// Run with: node test-gmail-endpoint.js

const http = require('http');

// Read CRON_SECRET from .env.local
const fs = require('fs');
const envFile = fs.readFileSync('.env', 'utf8');
const cronSecretMatch = envFile.match(/CRON_SECRET=(.+)/);
const cronSecret = cronSecretMatch ? cronSecretMatch[1].trim() : 'test';

console.log('🧪 Testing Gmail PDF endpoint...\n');
console.log(`Using CRON_SECRET: ${cronSecret.substring(0, 10)}...`);

const options = {
    hostname: 'localhost',
    port: 3001,
    path: '/api/cron/gmail-pdfs',
    method: 'GET',
    headers: {
        'x-cron-secret': cronSecret
    }
};

const req = http.request(options, (res) => {
    console.log(`\n📊 Status Code: ${res.statusCode}`);
    console.log(`📋 Headers:`, res.headers);
    
    let data = '';
    
    res.on('data', (chunk) => {
        data += chunk;
    });
    
    res.on('end', () => {
        console.log('\n📦 Response Body:');
        try {
            const json = JSON.parse(data);
            console.log(JSON.stringify(json, null, 2));
        } catch (e) {
            console.log(data.substring(0, 500));
            if (data.length > 500) {
                console.log(`\n... (truncated, total length: ${data.length})`);
            }
        }
    });
});

req.on('error', (error) => {
    console.error('❌ Error:', error.message);
    console.log('\n💡 Make sure your dev server is running with: npm run dev');
});

req.end();

