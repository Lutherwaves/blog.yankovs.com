const fs = require('fs');
const path = require('path');

const DEEPL_API_KEY = process.env.DEEPL_API_KEY;
const SUPPORTED_LANGUAGES = ['es', 'fr', 'de', 'it', 'pt', 'ja', 'ko', 'zh'];

if (!DEEPL_API_KEY) {
    console.error('DEEPL_API_KEY environment variable is required');
    process.exit(1);
}

function flattenObject(obj, prefix = '') {
    const flattened = {};
    Object.keys(obj).forEach(key => {
        const newKey = prefix ? `${prefix}.${key}` : key;
        if (typeof obj[key] === 'object' && obj[key] !== null) {
            Object.assign(flattened, flattenObject(obj[key], newKey));
        } else {
            flattened[newKey] = obj[key];
        }
    });
    return flattened;
}

function unflattenObject(flattened) {
    const obj = {};
    Object.keys(flattened).forEach(key => {
        const parts = key.split('.');
        let current = obj;
        parts.forEach((part, index) => {
            if (index === parts.length - 1) {
                current[part] = flattened[key];
            } else {
                current[part] = current[part] || {};
                current = current[part];
            }
        });
    });
    return obj;
}

async function translateText(text, targetLang) {
    const response = await fetch('https://api-free.deepl.com/v2/translate', {
        method: 'POST',
        headers: {
            'Authorization': `DeepL-Auth-Key ${DEEPL_API_KEY}`,
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
            text: text,
            target_lang: targetLang,
        }),
    });

    if (!response.ok) {
        throw new Error(`DeepL API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data.translations[0].text;
}

async function translateFile(sourceLang, targetLang) {
    const sourcePath = path.join(__dirname, `../public/locales/${sourceLang}/common.json`);
    const targetPath = path.join(__dirname, `../public/locales/${targetLang}/common.json`);

    if (!fs.existsSync(sourcePath)) {
        console.error(`Source file not found: ${sourcePath}`);
        return;
    }

    const sourceTranslations = JSON.parse(fs.readFileSync(sourcePath, 'utf8'));
    const flattened = flattenObject(sourceTranslations);

    console.log(`Translating ${Object.keys(flattened).length} keys to ${targetLang}...`);

    const translated = {};
    for (const [key, value] of Object.entries(flattened)) {
        try {
            if (typeof value === 'string' && value.trim()) {
                translated[key] = await translateText(value, targetLang);
                console.log(`Translated: ${key} -> ${translated[key]}`);
            } else {
                translated[key] = value;
            }
        } catch (error) {
            console.error(`Error translating ${key}:`, error.message);
            translated[key] = value;
        }
    }

    const unflattened = unflattenObject(translated);

    if (!fs.existsSync(path.dirname(targetPath))) {
        fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    }

    fs.writeFileSync(targetPath, JSON.stringify(unflattened, null, 2));
    console.log(`Translated file saved to: ${targetPath}`);
}

async function main() {
    const sourceLang = 'en';
    
    for (const targetLang of SUPPORTED_LANGUAGES) {
        console.log(`\nTranslating to ${targetLang}...`);
        await translateFile(sourceLang, targetLang);
    }
    
    console.log('\nTranslation completed!');
}

main().catch(console.error);