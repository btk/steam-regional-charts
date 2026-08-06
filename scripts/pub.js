const fetch = require('node-fetch');
const fs = require('fs');
const path = require('path');
const cliProgress = require('cli-progress');

const TOP_COUNT = parseInt(process.argv[2], 10) || 1000;
const PAGE_SIZE = 50; // max the endpoint allows
const CONCURRENCY = 5;
const DIRECTORY_URL = 'https://store.steampowered.com/curators/ajaxgettopcreatorhomes/';
const DATA_DIR = path.join(__dirname, '..', 'data');
const TEMP_FILE = path.join(DATA_DIR, 'pub_temp.csv');
const OUTPUT_FILE = path.join(DATA_DIR, 'steam_publishers.csv');

const HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36',
    'Cookie': 'birthtime=0; mature_content=1',
};

function csvEscape(value) {
    const str = String(value);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
}

function decodeEntities(str) {
    return str
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(code));
}

// Step 1: page through the directory to collect the top N creator homepages (name + url)
async function getTopCreators(limit) {
    const creators = [];
    const seen = new Set();

    for (let start = 0; creators.length < limit; start += PAGE_SIZE) {
        const url = `${DIRECTORY_URL}?start=${start}&count=${PAGE_SIZE}`;
        const res = await fetch(url, { headers: HEADERS });
        const data = await res.json();
        if (!data.success || !data.results_html) {
            throw new Error(`Directory request failed at start=${start}`);
        }

        // Each entry: <a href="URL">...<div class="highlighted_app_curator_name">NAME</div>
        const blockRegex = /<a href="([^"]+)">[\s\S]*?highlighted_app_curator_name">([\s\S]*?)<\/div>/g;
        let match;
        let found = 0;
        while ((match = blockRegex.exec(data.results_html)) !== null) {
            found++;
            const creatorUrl = match[1];
            const name = decodeEntities(match[2].trim());
            if (!seen.has(creatorUrl)) {
                seen.add(creatorUrl);
                creators.push({ name, url: creatorUrl });
                if (creators.length >= limit) break;
            }
        }

        if (found === 0 || start + PAGE_SIZE >= data.total_count) break;
        await new Promise(r => setTimeout(r, 200));
    }

    return creators;
}

// Step 2: fetch one creator homepage and extract its follower count
async function getFollowers(creatorUrl) {
    for (let attempt = 1; attempt <= 3; attempt++) {
        try {
            const res = await fetch(creatorUrl, { headers: HEADERS });
            if (res.status === 429) {
                await new Promise(r => setTimeout(r, 5000 * attempt));
                continue;
            }
            const html = await res.text();
            const match = html.match(/CuratorNumFollowers_\d+">\s*([\d,\.\s]+)</);
            if (match) {
                return parseInt(match[1].replace(/[,\.\s]/g, ''), 10);
            }
            return 'Not found';
        } catch (e) {
            if (attempt === 3) return 'Error';
            await new Promise(r => setTimeout(r, 2000 * attempt));
        }
    }
    return 'Error';
}

function loadCache() {
    const cache = new Map();
    if (!fs.existsSync(TEMP_FILE)) return cache;
    const lines = fs.readFileSync(TEMP_FILE, 'utf8').trim().split('\n').slice(1);
    for (const line of lines) {
        // url is the last column and never contains commas
        const lastComma = line.lastIndexOf(',');
        const secondLastComma = line.lastIndexOf(',', lastComma - 1);
        if (lastComma === -1 || secondLastComma === -1) continue;
        const url = line.slice(lastComma + 1).trim();
        const followers = line.slice(secondLastComma + 1, lastComma).trim();
        if (url) cache.set(url, followers);
    }
    return cache;
}

(async () => {
    if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    console.log(`📋 Fetching top ${TOP_COUNT} creator homepages from the Steam directory...`);
    const creators = await getTopCreators(TOP_COUNT);
    console.log(`✅ Got ${creators.length} creator homepages`);

    const cache = loadCache();
    if (cache.size > 0) {
        console.log(`🔄 Resuming: ${cache.size} pages already scraped (${TEMP_FILE})`);
    } else {
        fs.writeFileSync(TEMP_FILE, 'name,followers,url\n', 'utf8');
    }

    const remaining = creators.filter(c => !cache.has(c.url));
    console.log(`📊 Scraping follower counts for ${remaining.length} pages...\n`);

    const progressBar = new cliProgress.SingleBar({
        format: 'Progress |{bar}| {percentage}% | {value}/{total} | {name}',
        barCompleteChar: '\u2588',
        barIncompleteChar: '\u2591',
        hideCursor: true,
    });
    progressBar.start(Math.max(remaining.length, 1), 0, { name: remaining.length ? 'Starting...' : 'Done' });

    let done = 0;
    let cursor = 0;
    async function worker() {
        while (cursor < remaining.length) {
            const creator = remaining[cursor++];
            const followers = await getFollowers(creator.url);
            cache.set(creator.url, String(followers));
            fs.appendFileSync(TEMP_FILE, `${csvEscape(creator.name)},${followers},${creator.url}\n`, 'utf8');
            progressBar.update(++done, { name: creator.name });
            await new Promise(r => setTimeout(r, 250));
        }
    }
    await Promise.all(Array.from({ length: CONCURRENCY }, worker));
    if (remaining.length === 0) {
        progressBar.update(1, { name: 'Cached' });
    }
    progressBar.stop();

    // Stable CSV + JSON used by the /publishers page
    const rows = creators.map(c => `${csvEscape(c.name)},${cache.get(c.url) || 'Not found'},${c.url}`);
    const csvBody = 'name,followers,url\n' + rows.join('\n') + '\n';
    fs.writeFileSync(OUTPUT_FILE, csvBody, 'utf8');

    const jsonRows = creators.map((c) => {
        const followersRaw = cache.get(c.url) || 'Not found';
        const followersNumber = Number.parseInt(String(followersRaw).replace(/[^\d]/g, ''), 10);
        return {
            name: c.name,
            followers: Number.isFinite(followersNumber) ? followersNumber : null,
            followersRaw: String(followersRaw),
            url: c.url,
        };
    });
    const jsonFile = path.join(DATA_DIR, 'steam_publishers.json');
    fs.writeFileSync(jsonFile, JSON.stringify(jsonRows), 'utf8');

    console.log(`\n💾 Saved ${creators.length} rows to: ${OUTPUT_FILE}`);
    console.log(`💾 Saved ${creators.length} rows to: ${jsonFile}`);

    try {
        fs.unlinkSync(TEMP_FILE);
    } catch (e) { /* temp file already gone */ }
})().catch((err) => {
    console.error('❌ Publisher scrape failed:', err);
    process.exit(1);
});
