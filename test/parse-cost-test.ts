import { Buffer } from 'node:buffer';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert';
import PostalMime from '../src/postal-mime.js';
import { getDecoder, ENCODING_LABELS } from '../src/decode-strings.js';

// Parse paths that used to cost O(n²) in the input size,
// https://github.com/postalsys/postal-mime/issues/97
//
// Every input here took seconds or more before the fix and takes milliseconds after it,
// so a regression shows up as a failed bound rather than a slow test.

const LIMIT_MS = 5000;

const timed = async <T>(fn: () => Promise<T>, label = '') => {
    const started = Date.now();
    const result = await fn();
    const elapsed = Date.now() - started;
    assert.ok(elapsed < LIMIT_MS, `${label} took ${elapsed}ms`);
    return result;
};

test('a header line with a long blank run is trimmed in linear time', async () => {
    const run = ' '.repeat(128 * 1024);
    const email = await timed(() => PostalMime.parse(`From: a@b\r\nSubject: a${run}b\r\na${run}b\r\n\r\nx`));

    assert.strictEqual(email.subject, `a${run}b`);
    // the line without a colon ends the headers
    assert.strictEqual(email.headers.length, 2);
    assert.ok(email.text!.startsWith(`a${run}b\n`));
});

test('a header value is trimmed of SP and HTAB only', async () => {
    const email = await PostalMime.parse('Subject: \t \u00a0x\u00a0 \t \r\n\r\nx');
    assert.strictEqual(email.subject, '\u00a0x\u00a0');
});

test('a long format=flowed paragraph is unfolded in linear time', async () => {
    const lines = 250000;
    const email = await timed(() =>
        PostalMime.parse(`Content-Type: text/plain; format=flowed\r\n\r\n${'ab \r\n'.repeat(lines)}end\r\n`)
    );

    assert.strictEqual(email.text, 'ab '.repeat(lines) + 'end\n');
});

test('a long format=flowed delsp=yes paragraph is unfolded in linear time', async () => {
    const lines = 250000;
    const email = await timed(() =>
        PostalMime.parse(`Content-Type: text/plain; format=flowed; delsp=yes\r\n\r\n${'ab \r\n'.repeat(lines)}end\r\n`)
    );

    assert.strictEqual(email.text, 'ab'.repeat(lines) + 'end\n');
});

test('a format=flowed body of many short lines is unfolded in memory that follows its length', () => {
    // https://github.com/postalsys/postal-mime/issues/109
    // An array entry per line made two million empty lines run out of a 16 MiB heap.
    // Runs the built package in a child process, since the heap limit is per process
    const script = `
        const { default: PostalMime } = await import('postal-mime');
        const lines = 2 * 1024 * 1024;
        const email = await PostalMime.parse(
            'Content-Type: text/plain; format=flowed\\r\\n\\r\\n' + '\\n'.repeat(lines)
        );
        if (email.text.length !== lines) throw new Error('unexpected text length ' + email.text.length);
    `;
    const result = spawnSync(process.execPath, ['--max-old-space-size=16', '--input-type=module', '-e', script], {
        cwd: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'),
        encoding: 'utf8'
    });
    assert.strictEqual(result.status, 0, result.stderr);
});

test('format=flowed unfolds a paragraph that crosses the join interval', async () => {
    // delsp trims the last piece when the next line continues the paragraph, so the
    // periodic join must not have taken that piece yet
    const lines = 10000;
    const email = await PostalMime.parse(
        `Content-Type: text/plain; format=flowed; delsp=yes\r\n\r\n${'a \r\n\r\n'.repeat(lines)}b \r\nc\r\n`
    );
    assert.strictEqual(email.text, 'a\n'.repeat(lines) + 'bc\n');

    const flowed = await PostalMime.parse(
        `Content-Type: text/plain; format=flowed; delsp=yes\r\n\r\n${'ab \r\n'.repeat(lines)}c\r\n`
    );
    assert.strictEqual(flowed.text, 'ab'.repeat(lines) + 'c\n');
});

test('format=flowed keeps the signature separator and empty lines', async () => {
    const email = await PostalMime.parse(
        'Content-Type: text/plain; format=flowed; delsp=yes\r\n\r\n\r\na \r\nb\r\n-- \r\nsig \r\n \r\nx\r\n'
    );
    assert.strictEqual(email.text, '\nab\n-- \nsig\nx\n');
});

test('an address header with many addresses parses in linear time', async () => {
    const count = 150000;
    const email = await timed(() => PostalMime.parse(`To: ${'a@b,'.repeat(count)}\r\n\r\nx`));

    assert.strictEqual(email.to!.length, count);
    assert.deepStrictEqual(email.to![count - 1], { address: 'a@b', name: '' });
});

test('many address headers of one kind are collected in linear time', async () => {
    // as many as the header budget allows, every line counting for at least 64 bytes
    const count = 30000;
    const email = await timed(() => PostalMime.parse(`${'Cc: a@b\r\n'.repeat(count)}\r\nx`));

    assert.strictEqual(email.cc!.length, count);
});

test('structured headers with many parentheses in a parameter value parse in linear time', async () => {
    const parens = '('.repeat(256 * 1024);
    const email = await timed(() =>
        PostalMime.parse(
            [
                `Content-Type: application/octet-stream; a=b${parens}`,
                `Content-Disposition: attachment; filename=b${parens}`,
                `Content-Transfer-Encoding: base64; a=b${parens}`,
                '',
                'eA=='
            ].join('\r\n')
        )
    );

    // a parenthesis that continues a parameter value is content, not a comment
    assert.strictEqual(email.attachments[0].filename, `b${parens}`);
    assert.deepStrictEqual(new Uint8Array(email.attachments[0].content as ArrayBuffer), new Uint8Array([0x78]));
});

test('an address after a long whitespace run is extracted in linear time', async () => {
    const run = ' '.repeat(128 * 1024);
    const email = await timed(() => PostalMime.parse(`To: x${run}!a@b.c\r\n\r\nx`));

    assert.deepStrictEqual(email.to, [{ address: '!a@b.c', name: 'x' }]);
});

test('an encoded word that decodes to an unclosed angle bracket parses in linear time', async () => {
    const decoded = '<' + 'a@'.repeat(96 * 1024);
    const encoded = `=?utf-8?B?${Buffer.from(decoded).toString('base64')}?=`;
    const email = await timed(() => PostalMime.parse(`To: ${encoded}\r\n\r\nx`));

    // no angle bracket address, so the decoded text is only a display name
    assert.deepStrictEqual(email.to, [{ address: '', name: decoded }]);
});

test('an encoded word that decodes to an angle bracket address names no mailbox', async () => {
    const encoded = `=?utf-8?B?${Buffer.from('Name <a@b.c>').toString('base64')}?=`;
    const email = await PostalMime.parse(`To: ${encoded}\r\n\r\nx`);

    assert.deepStrictEqual(email.to, [{ address: '', name: 'Name <a@b.c>' }]);
});

test('a calendar attachment with a long run of blank lines is normalized in linear time', async () => {
    const lines = 128 * 1024;
    for (const type of ['text/calendar', 'application/ics']) {
        const email = await timed(() =>
            PostalMime.parse(
                `Content-Type: ${type}\r\nContent-Disposition: attachment\r\n\r\nA${'\r\n'.repeat(lines)}B\r\n\r\n\r\n`,
                { attachmentEncoding: 'utf8' }
            )
        );

        // line endings become LF and the text ends in exactly one newline
        assert.strictEqual(email.attachments[0].content, `A${'\n'.repeat(lines)}B\n`);
    }
});

test('encoded words under unknown charset labels do not construct decoders', async () => {
    const labels = '0123456789abcdefghijklmnopqrstuvwxyz'.split('');
    let subject = '';
    for (let i = 0; subject.length < 62000; i++) {
        subject += `=?${labels[i % labels.length]}?Q??=`;
    }
    // a word that does not decode makes decodeWords render the header a second time
    subject += '=?utf-8?Q?=FF?=';

    const part = `--XX\r\nContent-Type: message/rfc822\r\n\r\nSubject: ${subject}\r\n\r\nx\r\n`;
    // the header budget is shared by the nested messages, so it is raised for this many of them
    const email = await timed(() =>
        PostalMime.parse(`Content-Type: multipart/mixed; boundary=XX\r\n\r\n${part.repeat(128)}--XX--\r\n`, {
            maxHeadersSize: 16 * 1024 * 1024
        })
    );

    assert.ok(email.text!.includes('Subject: \ufffd'));
});

test('getDecoder reuses one decoder per label and falls back for labels TextDecoder refuses', () => {
    assert.strictEqual(getDecoder('iso-8859-2'), getDecoder('iso-8859-2'));
    assert.strictEqual(getDecoder('ISO-8859-2').encoding, 'iso-8859-2');

    // made up labels end up as windows-1252
    for (const label of ['x-made-up', 'utf-32']) {
        assert.strictEqual(getDecoder(label).encoding, 'windows-1252', label);
    }

    // the labels of the replacement encoding get its decoder, which TextDecoder refuses
    // to construct, see decodeCharset for why they do not fall back
    for (const label of ['iso-2022-kr', 'hz-gb-2312', 'replacement']) {
        const decoder = getDecoder(label);
        assert.strictEqual(decoder.encoding, 'replacement', label);
        assert.strictEqual(decoder.decode(new Uint8Array([0x61, 0x62])), '�', label);
        assert.strictEqual(decoder.decode(new Uint8Array(0)), '', label);
    }

    // a reused decoder starts from a fresh state on every call
    const decoder = getDecoder('utf-8');
    assert.strictEqual(decoder.decode(new Uint8Array([0xe6, 0x97])), '\ufffd');
    assert.strictEqual(decoder.decode(new Uint8Array([0xa5])), '\ufffd');
    assert.strictEqual(decoder.decode(new Uint8Array([0xef, 0xbb, 0xbf, 0x61])), 'a');
});

test('a subject of many joinable base64 encoded words is decoded in linear time', async () => {
    // Reported by Felipe Fernández. The pad check ran a regex over the text joined so far
    // for every word, which flattens it each time, so 99000 words took ten seconds.
    const words = 99000;
    const email = await timed(() =>
        PostalMime.parse(`Subject: ${Array(words).fill('=?utf-8?B?QUJD?=').join(' ')}\r\n\r\nx`)
    );
    assert.strictEqual(email.subject, 'ABC'.repeat(words));

    // the words that decode to invalid UTF-8 make decodeWords render the header again unjoined
    const invalid = await timed(() =>
        PostalMime.parse(`Subject: ${Array(words).fill('=?utf-8?B?gICA?=').join(' ')}\r\n\r\nx`)
    );
    assert.strictEqual(invalid.subject!.length, words * 3);
});

test('a flat multipart with more parts than maxPartCount is rejected', async () => {
    // the cheapest part to send and the most expensive to parse, see MAX_PART_COUNT
    const parts = 10000;
    const mail = 'Content-Type: multipart/mixed; boundary=b\r\n\r\n' + '--b\r\n\r\n'.repeat(parts) + '--b--\r\n';

    // the top-level part takes the count one over the default
    await assert.rejects(() => PostalMime.parse(mail), /part count/);

    const email = await timed(() => PostalMime.parse(mail, { maxPartCount: parts + 1 }));
    assert.strictEqual(email.attachments.length, 0);
});

test('html parts with unclosed tags are converted to text in linear time', async () => {
    const size = 128 * 1024;
    const shapes = {
        'bare <': '<'.repeat(size),
        '<a without href': '<a '.repeat(size / 3) + '>',
        'unclosed <a href': '<a href="x" '.repeat(size / 3),
        'unclosed comments': '<!--'.repeat(size / 4),
        'unclosed script end tags': '<script>' + '</script'.repeat(size / 8),
        'unclosed body tags': '<body'.repeat(size / 5),
        'unclosed br tags': '<br'.repeat(size / 3),
        // https://github.com/postalsys/postal-mime/issues/110
        'href run past the last >': '<a href=x>' + 'y'.repeat(size),
        'href run with no > at all': '<b>z</b><a href=' + 'y'.repeat(size)
    };

    for (const [name, html] of Object.entries(shapes)) {
        // the text/plain sibling makes PostalMime derive text from the html part
        const email = await timed(
            () =>
                PostalMime.parse(
                    [
                        'Content-Type: multipart/mixed; boundary=XX',
                        '',
                        '--XX',
                        'Content-Type: text/plain',
                        '',
                        'plain',
                        '--XX',
                        'Content-Type: text/html',
                        '',
                        html,
                        '--XX--',
                        ''
                    ].join('\r\n')
                ),
            name
        );

        assert.ok(email.text!.startsWith('plain\n'), name);
    }
});

test('TextDecoder accepts no charset label that is missing from the WHATWG list', () => {
    assert.strictEqual(ENCODING_LABELS.size, 219);

    const accepts = (label: string): boolean => {
        try {
            new TextDecoder(label);
            return true;
        } catch {
            return false;
        }
    };

    // A label the runtime accepts but the list lacks would be turned away and decode as
    // windows-1252. The other direction is fine: a runtime built without an encoding,
    // like Node 20 without iso-8859-16, rejects a listed label and falls back as before.
    const candidates = new Set([
        'utf-32',
        'utf-7',
        'binary',
        'ucs2',
        'cp437',
        'cp850',
        'iso-8859-11:2001',
        'gb2312-80'
    ]);
    for (const label of ENCODING_LABELS) {
        for (const variant of [
            `x-${label}`,
            `cs${label}`,
            label.replace(/[-_]/g, ''),
            label.replace(/-/g, '_'),
            label.replace(/_/g, '-')
        ]) {
            candidates.add(variant);
        }
    }

    for (const label of candidates) {
        if (!ENCODING_LABELS.has(label)) {
            assert.strictEqual(accepts(label), false, label);
        }
    }

    for (const label of ['iso-2022-kr', 'hz-gb-2312', 'replacement']) {
        assert.strictEqual(accepts(label), false, label);
    }

    // The UTF-16 family is resolved by a table of its own, as written only, see
    // UTF16_LABELS: the runtime takes every one of these, the list holds none. The first
    // three resolve through that table, the rest fall back like an unknown label
    for (const label of [
        'utf-16',
        'utf-16le',
        'utf-16be',
        'ucs-2',
        'unicode',
        'csunicode',
        'iso-10646-ucs-2',
        'unicodefeff',
        'unicodefffe'
    ]) {
        assert.strictEqual(accepts(label), true, label);
        assert.strictEqual(ENCODING_LABELS.has(label), false, label);
    }
});

test('lines that nearly match every open boundary cost no more than other lines', async () => {
    // Every line of the innermost part starts like each of the 250 open boundaries and
    // matches none. Compared with each open boundary in turn, such a line cost the depth
    // times the shared prefix, some twenty times a line of any other text
    const depth = 250;
    const prefix = 'B'.repeat(60);
    const nested =
        `Content-Type: multipart/mixed; boundary="${prefix}0"\r\n\r\n` +
        Array.from(
            { length: depth - 1 },
            (_, i) => `--${prefix}${i}\r\nContent-Type: multipart/mixed; boundary="${prefix}${i + 1}"\r\n\r\n`
        ).join('') +
        `--${prefix}${depth - 1}\r\nContent-Type: text/plain\r\n\r\n`;
    const lines = 16000;

    const fastest = async (line: string): Promise<number> => {
        const mail = nested + line.repeat(lines);
        let best = Infinity;
        for (let i = 0; i < 3; i++) {
            const started = performance.now();
            const email = await PostalMime.parse(mail);
            best = Math.min(best, performance.now() - started);
            assert.strictEqual(email.text!.length, line.length * lines - lines);
        }
        return best;
    };

    const nearMiss = await fastest(`--${prefix}_NOMATCH\r\n`);
    const control = await fastest(`xx${prefix}_NOMATCH\r\n`);
    assert.ok(nearMiss < control * 4 + 20, `near-miss lines took ${nearMiss}ms, other lines ${control}ms`);
});

for (const [name, plain, html] of [
    ['text', "lines('<')", "'<p>x</p>'"],
    ['html', "'x'", "lines('&amp;')"]
]) {
    test(`a long ${name} part is converted to the other format in memory that follows its length`, () => {
        // A replace callback over the whole part held a record of every match, over a
        // gigabyte for this text. Runs the built package in a child process, since the
        // heap limit is per process
        const script = `
            const { default: PostalMime } = await import('postal-mime');
            const lines = str => (str.repeat(76 / str.length) + '\\r\\n').repeat(320000);
            const email = await PostalMime.parse([
                'Content-Type: multipart/mixed; boundary=x', '',
                '--x', 'Content-Type: text/plain', '', ${plain},
                '--x', 'Content-Type: text/html', '', ${html},
                '--x--'
            ].join('\\r\\n'));
            if (!email.text || !email.html) throw new Error('missing content');
        `;
        const result = spawnSync(process.execPath, ['--max-old-space-size=512', '--input-type=module', '-e', script], {
            cwd: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'),
            encoding: 'utf8'
        });
        assert.strictEqual(result.status, 0, result.stderr);
    });
}
