import { DatabaseSync } from 'node:sqlite';
import { createHash } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

function openStore() {
    const dir = process.env.AATMA_DATA_DIR || '/app/data';
    mkdirSync(dir, { recursive: true });
    const db = new DatabaseSync(join(dir, 'aatma.sqlite'));
    db.exec(`PRAGMA busy_timeout=5000;
        CREATE TABLE IF NOT EXISTS artifacts (
            id INTEGER PRIMARY KEY, project TEXT, name TEXT, hash TEXT, body TEXT
        );
        CREATE INDEX IF NOT EXISTS by_file ON artifacts(project, name, id);
        CREATE VIRTUAL TABLE IF NOT EXISTS passages USING fts5(text, artifact UNINDEXED, line UNINDEXED);`);
    return db;
}

export function listFiles(project) {
    const db = openStore();
    try {
        return db.prepare('SELECT name, count(*) AS versions FROM artifacts WHERE project=? GROUP BY name ORDER BY name').all(project);
    } finally { db.close(); }
}

export function saveEvidence(project, name, body) {
    const db = openStore();
    try {
        db.exec('BEGIN IMMEDIATE');
        const hash = createHash('sha256').update(body).digest('hex');
        const latest = db.prepare('SELECT hash FROM artifacts WHERE project=? AND name=? ORDER BY id DESC LIMIT 1').get(project, name);
        if (latest?.hash !== hash) {
            const { lastInsertRowid } = db.prepare('INSERT INTO artifacts(project,name,hash,body) VALUES(?,?,?,?)').run(project, name, hash, body);
            const insert = db.prepare('INSERT INTO passages(text,artifact,line) VALUES(?,?,?)');
            const lines = body.split(/\r?\n/);
            for (let i = 0; i < lines.length; i += 12) {
                const block = lines.slice(i, i + 12).join('\n');
                for (let offset = 0; offset < block.length; offset += 1600) {
                    insert.run(block.slice(offset, offset + 1600), lastInsertRowid, i + 1);
                }
            }
        }
        db.exec('COMMIT');
    } finally { db.close(); }
}

export function retrieve(project, query) {
    const db = openStore();
    try {
        const terms = [...new Set(query.toLowerCase().match(/[\p{L}\p{N}_]+/gu) || [])].slice(0, 64);
        if (!terms.length) return [];
        return db.prepare(`SELECT a.name, a.id AS version, p.line, p.text
            FROM passages p JOIN artifacts a ON a.id=p.artifact
            WHERE a.project=? AND a.id=(SELECT max(id) FROM artifacts WHERE project=a.project AND name=a.name)
            AND passages MATCH ? ORDER BY bm25(passages), p.rowid LIMIT 6`).all(project, terms.map(t => '"' + t + '"').join(' OR '));
    } finally { db.close(); }
}
