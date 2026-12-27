import { Buffer } from 'node:buffer';
import test from 'node:test';
import assert from 'node:assert';
import PostalMime, { decodeWords } from '../src/postal-mime.js';
import { ENCODING_LABELS, getHeaderDecoder } from '../src/decode-strings.js';
import type { Decoder } from '../src/decode-strings.js';
import type { PostalMimeOptions } from '../src/postal-mime.js';
import { attachmentBytes } from './helpers.js';

// MIME Node Header Parsing Tests
test('MimeNode - parse simple headers', async () => {
    const mail = Buffer.from(`From: sender@example.com
To: recipient@example.com
Subject: Test
Content-Type: text/plain

Body`);

    const parser = new PostalMime();
    const email = await parser.parse(mail);

    assert.strictEqual(email.from!.address, 'sender@example.com');
    assert.strictEqual(email.to![0].address, 'recipient@example.com');
    assert.strictEqual(email.subject, 'Test');
});

test('MimeNode - parse header with parameters', async () => {
    const mail = Buffer.from(`Content-Type: text/plain; charset=utf-8; format=flowed

Body`);

    const parser = new PostalMime();
    const email = await parser.parse(mail);

    // Verify text was parsed (charset was recognized)
    assert.ok(email.text);
});

test('MimeNode - format=flowed unfolds a text/plain part only', async () => {
    // RFC 3676 defines format=flowed for text/plain, and a browser never unfolds an html
    // part, so `<scri \r\npt>` is no tag to it or to Python. Unfolded here under delsp=yes
    // it became one
    const body = '<scri \r\npt>alert(1)</scri \r\npt><a href="jav \r\nascript:x">x</a>\r\n';

    const html = await PostalMime.parse(`Content-Type: text/html; format=flowed; delsp=yes\r\n\r\n${body}`);
    assert.strictEqual(html.html, body.replace(/\r\n/g, '\n'));

    const plain = await PostalMime.parse(`Content-Type: text/plain; format=flowed; delsp=yes\r\n\r\n${body}`);
    assert.strictEqual(plain.text, '<script>alert(1)</script><a href="javascript:x">x</a>\n');
});

test('MimeNode - parse Content-Disposition header', async () => {
    const mail = Buffer.from(`Content-Type: application/pdf
Content-Disposition: attachment; filename="test.pdf"

Body`);

    const parser = new PostalMime();
    const email = await parser.parse(mail);

    assert.strictEqual(email.attachments.length, 1);
    assert.strictEqual(email.attachments[0].filename, 'test.pdf');
    assert.strictEqual(email.attachments[0].disposition, 'attachment');
});

test('MimeNode - parse quoted filename', async () => {
    const mail = Buffer.from(`Content-Type: application/pdf
Content-Disposition: attachment; filename="my file.pdf"

Body`);

    const parser = new PostalMime();
    const email = await parser.parse(mail);

    assert.strictEqual(email.attachments[0].filename, 'my file.pdf');
});

test('MimeNode - parse filename with special characters', async () => {
    const mail = Buffer.from(`Content-Type: application/pdf
Content-Disposition: attachment; filename="file (copy).pdf"

Body`);

    const parser = new PostalMime();
    const email = await parser.parse(mail);

    assert.strictEqual(email.attachments[0].filename, 'file (copy).pdf');
});

test('MimeNode - parse multipart boundary', async () => {
    const mail = Buffer.from(`Content-Type: multipart/mixed; boundary="----BOUNDARY"

------BOUNDARY
Content-Type: text/plain

Part 1
------BOUNDARY
Content-Type: text/plain

Part 2
------BOUNDARY--`);

    const parser = new PostalMime();
    const email = await parser.parse(mail);

    assert.ok(email.text!.includes('Part 1'));
    assert.ok(email.text!.includes('Part 2'));
});

test('MimeNode - parse boundary without quotes', async () => {
    const mail = Buffer.from(`Content-Type: multipart/mixed; boundary=BOUNDARY

--BOUNDARY
Content-Type: text/plain

Part 1
--BOUNDARY--`);

    const parser = new PostalMime();
    const email = await parser.parse(mail);

    assert.ok(email.text);
});

test('MimeNode - parse nested multipart', async () => {
    const mail = Buffer.from(`Content-Type: multipart/mixed; boundary="outer"

--outer
Content-Type: multipart/alternative; boundary="inner"

--inner
Content-Type: text/plain

Plain text
--inner
Content-Type: text/html

<p>HTML</p>
--inner--
--outer--`);

    const parser = new PostalMime();
    const email = await parser.parse(mail);

    assert.ok(email.text);
    assert.ok(email.html);
});

test('MimeNode - max nesting depth', async () => {
    // Create deeply nested structure beyond default 256 levels
    let mail = 'Content-Type: multipart/mixed; boundary="b0"\n\n--b0\n';

    for (let i = 1; i < 260; i++) {
        mail += `Content-Type: multipart/mixed; boundary="b${i}"\n\n--b${i}\n`;
    }

    mail += 'Content-Type: text/plain\n\nBody';

    const parser = new PostalMime();

    try {
        await parser.parse(Buffer.from(mail));
        assert.fail('Should have thrown error for max nesting depth');
    } catch (err) {
        assert.ok((err as Error).message.includes('nesting depth'));
    }
});

test('MimeNode - custom max nesting depth', async () => {
    const mail = Buffer.from(`Content-Type: multipart/mixed; boundary="b1"

--b1
Content-Type: multipart/mixed; boundary="b2"

--b2
Content-Type: text/plain

Body
--b2--
--b1--`);

    const parser = new PostalMime({ maxNestingDepth: 1 });

    try {
        await parser.parse(mail);
        assert.fail('Should have thrown error for custom nesting depth');
    } catch (err) {
        assert.ok((err as Error).message.includes('nesting depth'));
    }
});

test('MimeNode - max headers size', async () => {
    // Create very large header
    const longValue = 'x'.repeat(3 * 1024 * 1024); // 3MB
    const mail = Buffer.from(`X-Large-Header: ${longValue}

Body`);

    const parser = new PostalMime();

    try {
        await parser.parse(mail);
        assert.fail('Should have thrown error for max headers size');
    } catch (err) {
        assert.ok((err as Error).message.includes('header'));
    }
});

test('MimeNode - custom max headers size', async () => {
    const mail = Buffer.from(`X-Header: ${'x'.repeat(100)}

Body`);

    const parser = new PostalMime({ maxHeadersSize: 50 });

    try {
        await parser.parse(mail);
        assert.fail('Should have thrown error for custom headers size');
    } catch (err) {
        assert.ok((err as Error).message.includes('header'));
    }
});

test('MimeNode - parse folded headers', async () => {
    const mail = Buffer.from(`Subject: This is a very long subject
 that is folded across
 multiple lines

Body`);

    const parser = new PostalMime();
    const email = await parser.parse(mail);

    assert.ok(email.subject!.includes('very long'));
    assert.ok(email.subject!.includes('multiple lines'));
});

test('MimeNode - parse header with semicolon in value', async () => {
    const mail = Buffer.from(`Subject: Test; with semicolon

Body`);

    const parser = new PostalMime();
    const email = await parser.parse(mail);

    assert.ok(email.subject!.includes(';'));
});

test('MimeNode - parse Content-ID header', async () => {
    const mail = Buffer.from(`Content-Type: image/png
Content-ID: <image123@example.com>
Content-Disposition: inline

Body`);

    const parser = new PostalMime();
    const email = await parser.parse(mail);

    assert.strictEqual(email.attachments.length, 1);
    assert.strictEqual(email.attachments[0].contentId, '<image123@example.com>');
});

test('MimeNode - parse Content-Description header', async () => {
    const mail = Buffer.from(`Content-Type: application/pdf
Content-Description: Important Document
Content-Disposition: attachment

Body`);

    const parser = new PostalMime();
    const email = await parser.parse(mail);

    assert.strictEqual(email.attachments[0].description, 'Important Document');
});

test('MimeNode - parse charset parameter', async () => {
    const mail = Buffer.from(`Content-Type: text/plain; charset="iso-8859-1"

Body`);

    const parser = new PostalMime();
    const email = await parser.parse(mail);

    assert.ok(email.text);
});

test('MimeNode - default content type', async () => {
    const mail = Buffer.from(`From: sender@example.com

Body without content-type`);

    const parser = new PostalMime();
    const email = await parser.parse(mail);

    // Should default to text/plain
    assert.ok(email.text);
});

test('MimeNode - parse message/rfc822 inline', async () => {
    const mail = Buffer.from(`Content-Type: multipart/mixed; boundary="boundary"

--boundary
Content-Type: text/plain

Outer message
--boundary
Content-Type: message/rfc822

From: inner@example.com
Subject: Inner message

Inner body
--boundary--`);

    const parser = new PostalMime();
    const email = await parser.parse(mail);

    assert.ok(email.text!.includes('Outer message'));
    assert.ok(email.text!.includes('Inner message'));
});

test('MimeNode - parse message/rfc822 as attachment', async () => {
    const mail = Buffer.from(`Content-Type: multipart/mixed; boundary="boundary"

--boundary
Content-Type: message/rfc822
Content-Disposition: attachment

From: inner@example.com
Subject: Attached message

Attached body
--boundary--`);

    const parser = new PostalMime();
    const email = await parser.parse(mail);

    assert.strictEqual(email.attachments.length, 1);
    assert.strictEqual(email.attachments[0].mimeType, 'message/rfc822');
});

test('MimeNode - force rfc822 attachments option', async () => {
    const mail = Buffer.from(`Content-Type: multipart/mixed; boundary="boundary"

--boundary
Content-Type: message/rfc822

From: inner@example.com

Body
--boundary--`);

    const parser = new PostalMime({ forceRfc822Attachments: true });
    const email = await parser.parse(mail);

    assert.strictEqual(email.attachments.length, 1);
});

test('MimeNode - rfc822 attachments option', async () => {
    const mail = Buffer.from(`Content-Type: message/rfc822

From: sender@example.com

Body`);

    const parser = new PostalMime({ rfc822Attachments: true });
    const email = await parser.parse(mail);

    assert.strictEqual(email.attachments.length, 1);
});

// Build a message/rfc822 chain `levels` deep around a plain text body.
function nestRfc822(levels: number, inner = 'Content-Type: text/plain\r\n\r\ninnermost body'): string {
    let mail = inner;
    for (let i = 0; i < levels; i++) {
        mail = `Content-Type: message/rfc822\r\nSubject: level ${i}\r\n\r\n` + mail;
    }
    return mail;
}

test('MimeNode - deeply nested message/rfc822 is bounded', async () => {
    // Each nesting level is parsed by a new sub-parser that retains the whole
    // nested message, so the MIME nesting depth limit does not apply and memory
    // grows with every level. Nesting beyond the limit becomes an attachment.
    const email = await PostalMime.parse(nestRfc822(200));

    assert.strictEqual(email.attachments.length, 1);
    assert.strictEqual(email.attachments[0].mimeType, 'message/rfc822');
    // attachment content is the raw nested message
    const inner = Buffer.from(email.attachments[0].content as ArrayBuffer).toString();
    assert.ok(inner.startsWith('Content-Type: message/rfc822'));
});

test('MimeNode - moderate message/rfc822 nesting is still parsed inline', async () => {
    const email = await PostalMime.parse(nestRfc822(5));

    assert.ok(email.text!.includes('innermost body'));
    assert.strictEqual(email.attachments.length, 0);
});

test('MimeNode - message/rfc822 nesting at exactly the default limit is parsed inline', async () => {
    // Pins the boundary: 10 levels is the last depth that is still inlined.
    const email = await PostalMime.parse(nestRfc822(10));

    assert.ok(email.text!.includes('innermost body'));
    assert.strictEqual(email.attachments.length, 0);
});

test('MimeNode - message/rfc822 nesting one past the default limit is an attachment', async () => {
    const email = await PostalMime.parse(nestRfc822(11));

    assert.strictEqual(email.attachments.length, 1);
    assert.strictEqual(email.attachments[0].mimeType, 'message/rfc822');
    assert.ok(!email.text!.includes('innermost body'));
});

test('MimeNode - maxRfc822NestingDepth option', async () => {
    const email = await PostalMime.parse(nestRfc822(5), { maxRfc822NestingDepth: 2 });

    assert.strictEqual(email.attachments.length, 1);
    assert.strictEqual(email.attachments[0].mimeType, 'message/rfc822');
});

test('MimeNode - maxRfc822NestingDepth boundary for a custom value', async () => {
    const inlined = await PostalMime.parse(nestRfc822(3), { maxRfc822NestingDepth: 3 });
    assert.strictEqual(inlined.attachments.length, 0);
    assert.ok(inlined.text!.includes('innermost body'));

    const capped = await PostalMime.parse(nestRfc822(4), { maxRfc822NestingDepth: 3 });
    assert.strictEqual(capped.attachments.length, 1);
});

test('MimeNode - maxRfc822NestingDepth of 0 disables inline parsing', async () => {
    // 0 must mean "never parse inline", not "fall back to the default".
    const email = await PostalMime.parse(nestRfc822(5), { maxRfc822NestingDepth: 0 });

    assert.strictEqual(email.attachments.length, 1);
    assert.strictEqual(email.attachments[0].mimeType, 'message/rfc822');
    assert.ok(!(email.text || '').includes('innermost body'));
});

// a multipart/mixed message with an html part and `forwards` inline message/rfc822 parts
function forwardMany(forwards: number, header: string): string {
    const parts = ['--b\r\nContent-Type: text/html\r\n\r\n<p>hi</p>'];
    for (let i = 0; i < forwards; i++) {
        parts.push(`--b\r\nContent-Type: message/rfc822\r\n\r\n${header}\r\nSubject: fwd ${i}\r\n\r\nbody ${i}`);
    }
    return 'Content-Type: multipart/mixed; boundary=b\r\n\r\n' + parts.join('\r\n') + '\r\n--b--\r\n';
}

test('MimeNode - maxForwardedAddresses bounds addresses across inline forwards', async () => {
    // https://github.com/postalsys/postal-mime/issues/111
    // Each forward is under maxHeadersSize on its own, but its addresses render into the
    // html at some 60 characters per address, so the count is taken across all of them
    const to = 'To: ' + Array(4000).fill('a').join(',');
    await assert.rejects(() => PostalMime.parse(forwardMany(3, to)), /forwarded address count of 10000/);

    const email = await PostalMime.parse(forwardMany(2, to));
    assert.ok(email.html!.includes('fwd 1'));
    assert.ok(email.text!.includes('fwd 1'));

    // From, To, Cc and Bcc all count, as does a group along with each of its members
    const header = 'From: a@x\r\nTo: b@x, G: c@x, d@x;\r\nCc: e@x\r\nBcc: f@x';
    await PostalMime.parse(forwardMany(1, header), { maxForwardedAddresses: 7 });
    await assert.rejects(
        () => PostalMime.parse(forwardMany(1, header), { maxForwardedAddresses: 6 }),
        /forwarded address count of 6/
    );

    // the top-level message renders no header block of its own, so it does not count
    await PostalMime.parse(header + '\r\n\r\nbody', { maxForwardedAddresses: 0 });
});

test('MimeNode - maxForwardedAddresses is counted across nested forwards', async () => {
    // every level is parsed by its own parser, which shares the counter with its parent
    const nested = nestRfc822(4, 'To: a@x, b@x\r\nContent-Type: text/plain\r\n\r\ninnermost body').replace(
        /Subject: /g,
        'To: c@x\r\nSubject: '
    );
    // four inline messages carry five addresses between them, the outermost header is not rendered
    await PostalMime.parse(nested, { maxForwardedAddresses: 5 });
    await assert.rejects(() => PostalMime.parse(nested, { maxForwardedAddresses: 4 }), /forwarded address count/);

    // a forward kept as an attachment is not rendered and does not count
    const attached = await PostalMime.parse(nested, { maxForwardedAddresses: 0, maxRfc822NestingDepth: 0 });
    assert.strictEqual(attached.attachments.length, 1);
});

test('MimeNode - invalid limit options throw a catchable error', async () => {
    // A string or NaN limit disables the limit altogether, because every
    // `size > limit` comparison against such a value is false. A non-finite limit
    // would abort the process with an OOM that no caller can catch. Both have to be
    // rejected up front, since callers forward request supplied option objects.
    const invalid = [Infinity, -Infinity, NaN, -1, 2.5, '3', true, {}, []];

    for (const option of [
        'maxNestingDepth',
        'maxHeadersSize',
        'maxPartCount',
        'maxRfc822NestingDepth',
        'maxForwardedAddresses'
    ]) {
        for (const value of invalid) {
            assert.throws(
                () => new PostalMime({ [option]: value } as any),
                TypeError,
                `${option} should reject ${String(value)}`
            );
        }
    }
});

test('MimeNode - a string maxHeadersSize does not silently disable the limit', async () => {
    const mail = 'X-Pad: ' + 'a'.repeat(200000) + '\r\nContent-Type: text/plain\r\n\r\nbody';

    // a numeric string used to make every `headerSize > limit` comparison false,
    // which disabled the cap instead of enforcing it
    await assert.rejects(() => PostalMime.parse(mail, { maxHeadersSize: '1000' as any }), TypeError);
    await assert.rejects(() => PostalMime.parse(mail, { maxHeadersSize: 1000 }), /header size/);

    // the static entry point must reject rather than throw synchronously, so that a
    // `.catch()` chain still sees the error
    await PostalMime.parse(mail, { maxHeadersSize: '1000' as any }).then(
        () => assert.fail('should have rejected'),
        err => assert.ok(err instanceof TypeError)
    );
});

test('MimeNode - unset limit options fall back to the defaults', async () => {
    for (const options of [
        undefined,
        {},
        { maxRfc822NestingDepth: undefined },
        { maxRfc822NestingDepth: null as any }
    ]) {
        const parser = new PostalMime(options);
        assert.strictEqual(parser.limits.maxRfc822NestingDepth, 10);
        assert.strictEqual(parser.limits.maxNestingDepth, 256);
        assert.strictEqual(parser.limits.maxHeadersSize, 2 * 1024 * 1024);
        assert.strictEqual(parser.limits.maxPartCount, 10000);
        assert.strictEqual(parser.limits.maxForwardedAddresses, 10000);
    }
});

test('MimeNode - the number of parts is bounded by maxPartCount', async () => {
    const parts = 20;
    const mail =
        'Content-Type: multipart/mixed; boundary=B\r\n\r\n' +
        '--B\r\nContent-Type: text/plain\r\n\r\npart\r\n'.repeat(parts) +
        '--B--\r\n';

    // the top-level part counts as well
    await assert.rejects(() => PostalMime.parse(mail, { maxPartCount: parts }), /part count/);

    const email = await PostalMime.parse(mail, { maxPartCount: parts + 1 });
    assert.strictEqual(email.text, Array(parts).fill('part').join('\n'));
});

test('MimeNode - the part count continues inside an inline message/rfc822', async () => {
    // Each sub-message is parsed by its own parser, which counts on from its parent, so a
    // message can not carry the budget again in every forward it holds
    const mail =
        'Content-Type: message/rfc822\r\n\r\n' +
        'Content-Type: multipart/mixed; boundary=B\r\n\r\n' +
        '--B\r\nContent-Type: text/plain\r\n\r\none\r\n' +
        '--B\r\nContent-Type: text/plain\r\n\r\ntwo\r\n' +
        '--B--\r\n';

    // one part outside the sub-message and three inside it
    const email = await PostalMime.parse(mail, { maxPartCount: 4 });
    assert.ok(email.text!.includes('two'));

    await assert.rejects(() => PostalMime.parse(mail, { maxPartCount: 3 }), /part count/);
});

// a multipart/mixed message of `count` inline message/rfc822 parts, each a multipart of
// `parts` empty parts
function forwardMultiparts(count: number, parts: number): string {
    const inner = `Content-Type: multipart/mixed; boundary=i\r\n\r\n${'--i\r\n\r\n'.repeat(parts)}--i--\r\n`;
    let mail = 'Content-Type: multipart/mixed; boundary=b\r\n\r\n';
    for (let i = 0; i < count; i++) {
        mail += `--b\r\nContent-Type: message/rfc822\r\n\r\n${inner}`;
    }
    return mail + '--b--\r\n';
}

test('MimeNode - maxPartCount bounds the parts of every inline forward together', async () => {
    // Each forward stayed under the limit on its own when the count started over for its
    // parser, so eighty forwards of ten thousand parts took a 5 MB message to 1.4 GB of heap
    // and a few hundred of them ran out of it

    // the root, and for every forward the message/rfc822 part, the root of the forwarded
    // message and its empty parts
    const total = 1 + 3 * (1 + 1 + 9);
    await PostalMime.parse(forwardMultiparts(3, 9), { maxPartCount: total });
    await assert.rejects(() => PostalMime.parse(forwardMultiparts(3, 9), { maxPartCount: total - 1 }), /part count/);

    // more than the default allows across the forwards, where each alone is well inside it
    await assert.rejects(() => PostalMime.parse(forwardMultiparts(3, 5000)), /part count/);
});

test('MimeNode - maxHeadersSize bounds the headers of every inline forward together', async () => {
    const subject = 'Subject: ' + 'x'.repeat(1000);
    // about 3.2 KB of headers in all, 1.1 KB in each forward
    const mail = forwardMany(3, subject);

    await PostalMime.parse(mail, { maxHeadersSize: 4000 });
    await assert.rejects(() => PostalMime.parse(mail, { maxHeadersSize: 2500 }), /header size/);
});

test('MimeNode - a header line counts for at least 64 bytes', async () => {
    // What is kept of a line is a few hundred bytes however short it is, so a million one
    // byte lines held half a gigabyte while staying inside the budget, see HEADER_LINE_MIN_COST
    const mail = (lines: number) => 'X: y\r\n'.repeat(lines) + '\r\nbody';
    await PostalMime.parse(mail(4), { maxHeadersSize: 4 * 64 });
    await assert.rejects(() => PostalMime.parse(mail(5), { maxHeadersSize: 4 * 64 }), /header size/);

    // a line longer than that counts for its length
    await assert.rejects(
        () => PostalMime.parse(`X: ${'y'.repeat(100)}\r\n\r\nbody`, { maxHeadersSize: 100 }),
        /header size/
    );

    // forty thousand short lines are over the default budget
    await assert.rejects(() => PostalMime.parse(mail(40000)), /header size/);
    const email = await PostalMime.parse(mail(30000));
    assert.strictEqual(email.headers.length, 30000);
});

test('MimeNode - rfc822 nesting depth cannot be seeded through the options', async () => {
    // The recursion counter is internal state, not a public option. If it could be
    // set by a caller, forwarding a request supplied options object would disable
    // the limit entirely.
    const email = await PostalMime.parse(nestRfc822(5), {
        maxRfc822NestingDepth: 2,
        _rfc822NestingDepth: -50
    } as PostalMimeOptions);

    assert.strictEqual(email.attachments.length, 1);
    assert.ok(!(email.text || '').includes('innermost body'));
});

test('MimeNode - capped message/rfc822 attachment is flagged as truncated', async () => {
    const capped = await PostalMime.parse(nestRfc822(11));
    assert.strictEqual(capped.attachments[0].rfc822DepthExceeded, true);

    // parts that were parsed inline must not carry the flag
    const inlined = await PostalMime.parse(nestRfc822(3));
    assert.strictEqual(inlined.attachments.length, 0);

    // neither must an ordinary attachment
    const plain = await PostalMime.parse(
        'Content-Type: multipart/mixed; boundary=B\r\n\r\n' +
            '--B\r\nContent-Type: text/plain\r\n\r\nhello\r\n' +
            '--B\r\nContent-Type: application/pdf\r\nContent-Disposition: attachment; filename=a.pdf\r\n\r\nPDF\r\n--B--\r\n'
    );
    assert.strictEqual(plain.attachments[0].rfc822DepthExceeded, undefined);
});

test('MimeNode - capped message/rfc822 does not join the related cid map', async () => {
    // A nested message that was never parsed is not a renderable inline resource.
    // Marking it related would let a renderer substitute a raw RFC822 blob into
    // an <img src="cid:...">.
    const mail =
        'Content-Type: multipart/related; boundary=R\r\n\r\n' +
        '--R\r\nContent-Type: text/html\r\n\r\n<img src="cid:img1"><img src="cid:sub1">\r\n' +
        '--R\r\nContent-Type: image/png\r\nContent-ID: <img1>\r\n\r\nPNGDATA\r\n' +
        '--R\r\nContent-Type: message/rfc822\r\nContent-ID: <sub1>\r\n\r\n' +
        'Content-Type: text/plain\r\n\r\nnested body\r\n' +
        '--R--\r\n';

    const email = await PostalMime.parse(mail, { maxRfc822NestingDepth: 0 });

    const image = email.attachments.find(a => a.contentId === '<img1>');
    const sub = email.attachments.find(a => a.contentId === '<sub1>');

    assert.strictEqual(image!.related, true);
    assert.strictEqual(sub!.mimeType, 'message/rfc822');
    assert.notStrictEqual(sub!.related, true);
    assert.strictEqual(sub!.rfc822DepthExceeded, true);
});

test('MimeNode - attachments inside an inline message/rfc822 survive every attachmentEncoding', async () => {
    // The sub-parser is forced to arraybuffer so the parent encodes each attachment
    // exactly once. Inheriting the caller's encoding here would double-encode and
    // silently produce empty content.
    const mail =
        'Content-Type: message/rfc822\r\n\r\n' +
        'Content-Type: multipart/mixed; boundary=B\r\n\r\n' +
        '--B\r\nContent-Type: text/plain\r\n\r\nhello\r\n' +
        '--B\r\nContent-Type: application/octet-stream\r\nContent-Disposition: attachment; filename=a.bin\r\n\r\n' +
        'PAYLOAD\r\n--B--\r\n';

    for (const attachmentEncoding of ['arraybuffer', 'base64', 'utf8'] as const) {
        const email = await PostalMime.parse(mail, { attachmentEncoding });
        const attachment = email.attachments.find(a => a.filename === 'a.bin');

        assert.ok(attachment, `missing attachment for ${attachmentEncoding}`);

        let content: string;
        switch (attachmentEncoding) {
            case 'base64':
                assert.strictEqual(attachment.encoding, 'base64');
                content = Buffer.from(attachment.content as string, 'base64').toString();
                break;
            case 'utf8':
                assert.strictEqual(attachment.encoding, 'utf8');
                content = attachment.content as string;
                break;
            default:
                content = Buffer.from(attachment.content as ArrayBuffer).toString();
        }

        assert.ok(content.includes('PAYLOAD'), `content lost for ${attachmentEncoding}`);
    }
});

// An explicitly inline message/rfc822 wrapping a sub-message that itself contains a
// message/rfc822 part. The outer part is parsed regardless of the classification
// options, which is what creates the sub-parser the inner part is classified by.
const NESTED_RFC822_FIXTURE =
    'Content-Type: message/rfc822\r\nContent-Disposition: inline\r\n\r\n' +
    'Content-Type: multipart/mixed; boundary=B\r\n\r\n' +
    '--B\r\nContent-Type: text/plain\r\n\r\nsub body\r\n' +
    '--B\r\nContent-Type: message/rfc822\r\n\r\nContent-Type: text/plain\r\n\r\ndeep body\r\n' +
    '--B--\r\n';

test('MimeNode - rfc822Attachments does not leak into nested parsers', async () => {
    // The option decides how this parser classifies its own message/rfc822 parts.
    // A sub-parser must not inherit it, or nested text silently becomes an attachment.
    const email = await PostalMime.parse(NESTED_RFC822_FIXTURE, { rfc822Attachments: true });

    // the inner part has no disposition of its own, so it stays inline
    assert.strictEqual(email.attachments.length, 0);
    assert.ok(email.text!.includes('sub body'));
    assert.ok(email.text!.includes('deep body'));
});

test('MimeNode - forceRfc822Attachments does not leak into nested parsers', async () => {
    // forceRfc822Attachments applies to the parser it was given to. The outer part
    // is inline, so the sub-parser must classify the inner part on its own.
    const email = await PostalMime.parse(NESTED_RFC822_FIXTURE, { forceRfc822Attachments: true });

    assert.strictEqual(email.attachments.length, 1);
    assert.strictEqual(email.attachments[0].mimeType, 'message/rfc822');
});

test('MimeNode - a base64 or quoted-printable message/rfc822 part is an attachment', async () => {
    // RFC 2046 5.2.1 forbids both encodings for a message/rfc822 body. Python reads the
    // encoded lines as the nested message and finds no headers, html or attachments in it,
    // and mailparser keeps the part as one attachment, so a scanner built on either sees
    // nothing of the message. It used to be decoded and inlined here, its html rendered
    // and its attachments listed
    const inner =
        'From: inner@example.com\r\nSubject: inner\r\nContent-Type: multipart/mixed; boundary=I\r\n\r\n' +
        '--I\r\nContent-Type: text/html\r\n\r\n<p>inner html</p>\r\n' +
        '--I\r\nContent-Type: application/octet-stream; name=payload.exe\r\n\r\nMZ\r\n--I--\r\n';
    const base64 = Buffer.from(inner).toString('base64');
    const quotedPrintable = inner.replace(/=/g, '=3D');

    for (const [name, subtype, contentType, encoding, body] of [
        ['base64', 'mixed', 'Content-Type: message/rfc822\r\n', 'base64', base64],
        ['quoted-printable', 'mixed', 'Content-Type: message/rfc822\r\n', 'quoted-printable', quotedPrintable],
        // a part of a multipart/digest is a message/rfc822 without saying so
        ['digest', 'digest', '', 'base64', base64]
    ] as const) {
        const email = await PostalMime.parse(
            `Content-Type: multipart/${subtype}; boundary=B\r\n\r\n--B\r\n${contentType}Content-Transfer-Encoding: ${encoding}\r\n\r\n${body}\r\n--B--\r\n`
        );

        assert.strictEqual(email.html, undefined, name);
        assert.strictEqual(email.text, undefined, name);
        assert.strictEqual(email.attachments.length, 1, name);
        assert.strictEqual(email.attachments[0].mimeType, 'message/rfc822', name);
        assert.strictEqual(email.attachments[0].filename, null, name);
        // the content is the decoded message, so a consumer can parse it on purpose
        assert.strictEqual(attachmentBytes(email.attachments[0]).toString(), inner, name);
    }

    // the identity encodings keep the part inline
    for (const encoding of ['7bit', '8bit', 'binary', '']) {
        const header = encoding ? `Content-Transfer-Encoding: ${encoding}\r\n` : '';
        const email = await PostalMime.parse(
            `Content-Type: multipart/mixed; boundary=B\r\n\r\n--B\r\nContent-Type: message/rfc822\r\n${header}\r\n${inner}\r\n--B--\r\n`
        );
        assert.ok(email.html!.includes('<p>inner html</p>'), encoding);
        assert.strictEqual(email.attachments.length, 1, encoding);
        assert.strictEqual(email.attachments[0].filename, 'payload.exe', encoding);
    }
});

test('MimeNode - nesting limits apply inside an inline message/rfc822', async () => {
    // Each sub-message is parsed by its own parser, so the limits bound each
    // sub-message individually rather than the message as a whole.
    const mail =
        'Content-Type: message/rfc822\r\n\r\n' +
        'Content-Type: multipart/mixed; boundary=B\r\n\r\n' +
        '--B\r\nContent-Type: multipart/mixed; boundary=C\r\n\r\n' +
        '--C\r\nContent-Type: text/plain\r\n\r\nsub body\r\n--C--\r\n' +
        '--B--\r\n';

    await assert.rejects(() => PostalMime.parse(mail, { maxNestingDepth: 1 }), /nesting depth/);

    const email = await PostalMime.parse(mail, { maxNestingDepth: 16 });
    assert.ok(email.text!.includes('sub body'));
});

test('MimeNode - parse empty headers', async () => {
    const mail = Buffer.from(`
Body with no headers`);

    const parser = new PostalMime();
    const email = await parser.parse(mail);

    assert.ok(email);
});

test('MimeNode - a header line without a colon ends the headers', async () => {
    // as Python reads it: the line is no field, so it is the first line of the body
    const mail = Buffer.from(`From: sender@example.com
InvalidHeader
Subject: Test

Body`);

    const parser = new PostalMime();
    const email = await parser.parse(mail);

    assert.strictEqual(email.from!.address, 'sender@example.com');
    assert.strictEqual(email.subject, undefined);
    assert.strictEqual(email.text, 'InvalidHeader\nSubject: Test\n\nBody\n');
});

test('MimeNode - parse multiple same headers', async () => {
    const mail = Buffer.from(`Received: from server1
Received: from server2
Received: from server3

Body`);

    const parser = new PostalMime();
    const email = await parser.parse(mail);

    assert.ok(email.headers.length >= 3);
    const receivedHeaders = email.headers.filter(h => h.key === 'received');
    assert.strictEqual(receivedHeaders.length, 3);
});

test('MimeNode - parse header with equals in value', async () => {
    const mail = Buffer.from(`X-Equation: E=mc^2

Body`);

    const parser = new PostalMime();
    const email = await parser.parse(mail);

    const header = email.headers.find(h => h.key === 'x-equation');
    assert.ok(header!.value.includes('E=mc^2'));
});

test('MimeNode - parse boundary with special characters', async () => {
    const mail = Buffer.from(`Content-Type: multipart/mixed; boundary="--==_Boundary_123"

----==_Boundary_123
Content-Type: text/plain

Part 1
----==_Boundary_123--`);

    const parser = new PostalMime();
    const email = await parser.parse(mail);

    assert.ok(email.text);
});

test('MimeNode - parse parameter with asterisk (RFC2231)', async () => {
    const mail = Buffer.from(`Content-Type: text/plain; charset*=utf-8''test

Body`);

    const parser = new PostalMime();
    const email = await parser.parse(mail);

    assert.ok(email.text);
});

test('MimeNode - parse filename from Content-Type name parameter', async () => {
    const mail = Buffer.from(`Content-Type: application/pdf; name="document.pdf"
Content-Disposition: attachment

Body`);

    const parser = new PostalMime();
    const email = await parser.parse(mail);

    assert.strictEqual(email.attachments[0].filename, 'document.pdf');
});

test('MimeNode - Content-Disposition filename takes precedence', async () => {
    const mail = Buffer.from(`Content-Type: application/pdf; name="old-name.pdf"
Content-Disposition: attachment; filename="new-name.pdf"

Body`);

    const parser = new PostalMime();
    const email = await parser.parse(mail);

    assert.strictEqual(email.attachments[0].filename, 'new-name.pdf');
});

test('MimeNode - parse MIME encoded filename', async () => {
    const mail = Buffer.from(`Content-Type: application/pdf
Content-Disposition: attachment; filename="=?utf-8?Q?Caf=C3=A9.pdf?="

Body`);

    const parser = new PostalMime();
    const email = await parser.parse(mail);

    assert.strictEqual(email.attachments[0].filename, 'Café.pdf');
});

test('MimeNode - parse multipart/alternative', async () => {
    const mail = Buffer.from(`Content-Type: multipart/alternative; boundary="alt"

--alt
Content-Type: text/plain

Plain text version
--alt
Content-Type: text/html

<p>HTML version</p>
--alt--`);

    const parser = new PostalMime();
    const email = await parser.parse(mail);

    assert.ok(email.text);
    assert.ok(email.html);
});

test('MimeNode - parse multipart/related', async () => {
    const mail = Buffer.from(`Content-Type: multipart/related; boundary="rel"

--rel
Content-Type: text/html

<p>HTML with image</p>
--rel
Content-Type: image/png
Content-ID: <img1>

ImageData
--rel--`);

    const parser = new PostalMime();
    const email = await parser.parse(mail);

    assert.ok(email.html);
    assert.strictEqual(email.attachments.length, 1);
    assert.strictEqual(email.attachments[0].related, true);
});

test('MimeNode - parse calendar event', async () => {
    const mail = Buffer.from(`Content-Type: text/calendar; method=REQUEST

BEGIN:VCALENDAR
END:VCALENDAR`);

    const parser = new PostalMime();
    const email = await parser.parse(mail);

    assert.strictEqual(email.attachments.length, 1);
    assert.strictEqual(email.attachments[0].mimeType, 'text/calendar');
    assert.strictEqual(email.attachments[0].method, 'REQUEST');
});

test('MimeNode - parse text/csv as attachment', async () => {
    const mail = Buffer.from(`Content-Type: text/csv
Content-Disposition: attachment; filename="data.csv"

col1,col2
val1,val2`);

    const parser = new PostalMime();
    const email = await parser.parse(mail);

    assert.strictEqual(email.attachments.length, 1);
    assert.strictEqual(email.attachments[0].filename, 'data.csv');
});

test('MimeNode - parse text/calendar without disposition as attachment', async () => {
    const mail = Buffer.from(`Content-Type: text/calendar

BEGIN:VCALENDAR
END:VCALENDAR`);

    const parser = new PostalMime();
    const email = await parser.parse(mail);

    assert.strictEqual(email.attachments.length, 1);
});

// Coverage gap tests
test('MimeNode - parseStructuredHeader with empty param after semicolons', async () => {
    const mail = Buffer.from('Content-Type: text/plain; ;charset=utf-8\r\n\r\nBody');
    const parser = new PostalMime();
    const email = await parser.parse(mail);
    assert.ok(email.text!.includes('Body'));
});

test('MimeNode - parseStructuredHeader with key without value', async () => {
    const mail = Buffer.from('Content-Type: text/plain; charset\r\n\r\nBody');
    const parser = new PostalMime();
    const email = await parser.parse(mail);
    assert.ok(email.text!.includes('Body'));
});

test('MimeNode - stripComments with unmatched paren', async () => {
    const mail = Buffer.from('From: sender@example.com (Unclosed comment\r\n\r\nBody');
    const parser = new PostalMime();
    const email = await parser.parse(mail);
    assert.ok(email.from);
});

test('MimeNode - getTextContent with no content returns empty', async () => {
    const mail = Buffer.from('Content-Type: text/plain\r\n\r\n');
    const parser = new PostalMime();
    const email = await parser.parse(mail);
    assert.strictEqual(email.text, undefined);
});

test('MimeNode - a whitespace-only line ends the headers when no header can follow it', async () => {
    // Legal as folding (RFC 5322 4.2), but broken generators put one where the empty line
    // belongs, and reading it as a fold turned the whole body into one more header
    const email = await PostalMime.parse('Subject: s\r\nContent-Type: text/plain\r\n \r\nbody line\r\nmore\r\n');
    assert.strictEqual(email.subject, 's');
    assert.strictEqual(email.headers.length, 2);
    assert.strictEqual(email.text, 'body line\nmore\n');
});

test('MimeNode - a whitespace-only line stays a fold when a continuation or a header follows', async () => {
    let email = await PostalMime.parse('Subject: foo\r\n \t\r\n bar\r\n\r\nbody');
    assert.strictEqual(email.subject, 'foo \t bar');
    assert.strictEqual(email.headerLines[0].line, 'Subject: foo\n \t\n bar');

    email = await PostalMime.parse('Subject: foo\r\n\t\r\nTo: a@b.c\r\n\r\nbody');
    assert.strictEqual(email.subject, 'foo');
    assert.deepStrictEqual(email.to, [{ address: 'a@b.c', name: '' }]);
    assert.strictEqual(email.text, 'body\n');

    // held back with nothing following it
    email = await PostalMime.parse('Subject: foo\r\n \r\n');
    assert.strictEqual(email.subject, 'foo');
    assert.strictEqual(email.headerLines[0].line, 'Subject: foo\n ');
});

test('MimeNode - a raw 8-bit header that is not UTF-8 is read as windows-1252', async () => {
    const email = await PostalMime.parse(
        Buffer.from('Subject: caf\xe9\r\nFrom: J\xf6rg <a@b.c>\r\nX-Utf8: caf\xc3\xa9\r\n\r\nx', 'latin1')
    );
    assert.strictEqual(email.subject, 'café');
    assert.strictEqual(email.from!.name, 'Jörg');
    // a line that is UTF-8 is still UTF-8, the fallback is decided line by line
    assert.strictEqual(email.headers[2].value, 'café');
});

// Raw messages in a legacy charset, one character of the string for each byte
const raw = (bytes: string) => Buffer.from(bytes, 'latin1');

// the word for hello in Russian, encoded as koi8-r
const KOI8_HELLO = '\xf0\xd2\xc9\xd7\xc5\xd4';

test('headerCharset - names the charset of header lines that are not UTF-8', async () => {
    const mail = raw(
        `Subject: ${KOI8_HELLO}\r\n ${KOI8_HELLO}\r\nFrom: ${KOI8_HELLO} <a@b.c>\r\n` +
            'X-Utf8: caf\xc3\xa9\r\nX-Word: =?iso-8859-1?Q?caf=E9?=\r\n' +
            `Content-Type: text/plain; charset=iso-8859-1\r\n\r\ncaf\xe9`
    );
    const email = await PostalMime.parse(mail, { headerCharset: 'koi8-r' });
    assert.strictEqual(email.subject, 'Привет Привет');
    assert.strictEqual(email.from!.name, 'Привет');
    assert.strictEqual(email.from!.address, 'a@b.c');
    assert.strictEqual(email.headerLines[0].line, 'Subject: Привет\n Привет');
    // UTF-8 is still UTF-8, and what names its own charset is not touched
    assert.strictEqual(email.headers[2].value, 'café');
    assert.strictEqual(decodeWords(email.headers[3].value), 'café');
    assert.strictEqual(email.text, 'café\n');

    // without the option, and for the next parser, windows-1252 stays the fallback
    assert.strictEqual((await PostalMime.parse(mail)).from!.name, 'ðÒÉ×ÅÔ');
});

test('headerCharset - applies to the headers of parts and of inline forwards', async () => {
    const email = await PostalMime.parse(
        raw(
            'Content-Type: multipart/mixed; boundary=b\r\n\r\n' +
                `--b\r\nContent-Type: message/rfc822\r\n\r\nSubject: ${KOI8_HELLO}\r\n\r\nforward\r\n` +
                `--b\r\nContent-Type: image/png; name="${KOI8_HELLO}.png"\r\n\r\npng\r\n--b--\r\n`
        ),
        { headerCharset: 'koi8-r' }
    );
    assert.ok(email.text!.includes('Привет'));
    assert.strictEqual(email.attachments[0].filename, 'Привет.png');
});

test('headerCharset - every charset it takes leaves the syntax of a line alone', async () => {
    const encodings = new Map<string, Decoder>();
    for (const label of ENCODING_LABELS) {
        const decoder = getHeaderDecoder(label);
        if (decoder) {
            encodings.set(decoder.encoding, decoder);
        }
    }
    assert.ok(encodings.has('koi8-r') && encodings.has('euc-jp') && encodings.has('euc-kr'));

    // every high byte, and the two byte prefix of the three byte characters of EUC-JP
    const prefixes: number[][] = [];
    for (let lead = 0x80; lead <= 0xff; lead++) {
        prefixes.push([lead], [0x8f, lead]);
    }

    for (const [encoding, decoder] of encodings) {
        for (let c = 0x20; c < 0x7f; c++) {
            const char = String.fromCharCode(c);
            assert.strictEqual(decoder.decode(Uint8Array.of(c)), char, `${encoding} ${c}`);
            if (/[a-z]/i.test(char)) {
                // may be the second byte of a character in EUC-KR, but is no syntax
                continue;
            }
            for (const prefix of prefixes) {
                const text = decoder.decode(Uint8Array.of(...prefix, c));
                // the character is still there, and what is in front of it did not vanish or
                // turn into ASCII, which would make a header of a line that is none
                assert.ok(text.endsWith(char) && text.charCodeAt(0) > 0x7f, `${encoding} ${prefix} ${c}`);
            }
        }
    }
});

test('headerCharset - a high byte does not move an address or a boundary', async () => {
    // Read in Shift_JIS, 0x83 0x5C is one character and the quoted name ends right after it,
    // which made the sender victim@bank.example and the boundary A
    const mail = raw(
        'From: "x\x83\\" <victim@bank.example>, "<a@b.c>\r\n' +
            'Content-Type: multipart/mixed; x="\x83\\"; boundary=A; y="; boundary=B\r\n\r\n' +
            '--A\r\n\r\nbehind A\r\n--A--\r\n--B\r\n\r\nbehind B\r\n--B--\r\n'
    );
    for (const headerCharset of [undefined, 'koi8-r', 'euc-jp', 'euc-kr']) {
        const email = await PostalMime.parse(mail, { headerCharset });
        assert.strictEqual(email.from!.address, 'a@b.c', headerCharset);
        assert.strictEqual(email.text, 'behind B', headerCharset);
    }
});

test('MimeNode - a multipart without a boundary is read as plain text', async () => {
    // RFC 2046 5.1.1 requires the boundary, RFC 2045 5.2 recommends reading an invalid
    // Content-Type as plain text. The body used to be dropped without a trace
    const email = await PostalMime.parse('Content-Type: multipart/mixed\r\n\r\nplain body text\r\n');
    assert.strictEqual(email.text, 'plain body text\n');
    assert.deepStrictEqual(email.attachments, []);

    const nested = await PostalMime.parse(
        'Content-Type: multipart/mixed; boundary=b\r\n\r\n' +
            '--b\r\nContent-Type: multipart/alternative\r\n\r\ninner text\r\n' +
            '--b\r\nContent-Type: multipart/related; boundary=\r\n\r\nempty boundary\r\n' +
            '--b--\r\n'
    );
    assert.strictEqual(nested.text, 'inner text\nempty boundary');
});

test('MimeNode - the body of a multipart without a single delimiter line is not lost', async () => {
    const parse = (contentType: string, body: string) =>
        PostalMime.parse(`Subject: s\r\nContent-Type: ${contentType}\r\n\r\n${body}`);

    // the parts sit behind another boundary than the declared one, so none is found and
    // the body is the text as sent
    const mismatch = await parse(
        'multipart/mixed; boundary=declared',
        '--other\r\nContent-Type: text/html\r\n\r\n<p>hi</p>\r\n--other--\r\n'
    );
    assert.strictEqual(mismatch.text, '--other\nContent-Type: text/html\n\n<p>hi</p>\n--other--\n');
    assert.strictEqual(mismatch.html, undefined);
    assert.deepStrictEqual(mismatch.attachments, []);

    // a message cut off inside the preamble, and one that only closes the multipart
    assert.strictEqual((await parse('multipart/mixed; boundary=b', 'cut off')).text, 'cut off\n');
    assert.strictEqual((await parse('multipart/mixed; boundary=b', 'only text\r\n--b--\r\n')).text, 'only text');

    // the transfer encoding and charset of the multipart itself apply
    const encoded = await parse(
        'multipart/mixed; boundary=b; charset=koi8-r\r\nContent-Transfer-Encoding: base64',
        '8NLJ18XU\r\n'
    );
    assert.strictEqual(encoded.text, 'Привет');

    // declared an attachment, it stays one
    const attached = await parse(
        'multipart/mixed; boundary=b\r\nContent-Disposition: attachment; filename=a.txt',
        'attached\r\n'
    );
    assert.strictEqual(attached.text, undefined);
    assert.strictEqual(attached.attachments[0].filename, 'a.txt');
});

test('MimeNode - a nested multipart without a delimiter line leaves its siblings alone', async () => {
    const withNested = (body: string) =>
        PostalMime.parse(
            'Content-Type: multipart/mixed; boundary=b\r\n\r\npreamble\r\n' +
                '--b\r\nContent-Type: text/html\r\n\r\n<p>first</p>\r\n' +
                `--b\r\nContent-Type: multipart/related; boundary=c\r\n\r\n${body}` +
                '--b\r\nContent-Type: image/png\r\n\r\npng\r\n' +
                '--b--\r\n'
        );

    const email = await withNested('nested body\r\n');
    assert.strictEqual(email.text, '\nfirst\n\nnested body');
    assert.strictEqual(email.html, '<p>first</p>\n<div>nested body</div>');
    assert.strictEqual(email.attachments.length, 1);

    // with nothing but whitespace in it there is no body to keep, and an html only message
    // does not gain a text part
    for (const blank of ['', '\r\n', ' \r\n\t\r\n\r\n', '--c--\r\n', '\r\n\r\n--c--\r\n']) {
        const empty = await withNested(blank);
        assert.strictEqual(empty.text, undefined, JSON.stringify(blank));
        assert.strictEqual(empty.html, '<p>first</p>', JSON.stringify(blank));
        assert.strictEqual(empty.attachments.length, 1, JSON.stringify(blank));
    }
});

test('MimeNode - the line after a whitespace-only line is a header when it looks like one', async () => {
    // the same reading of "looks like a header" as processHeaders, whitespace before the
    // colon included, so a line does not switch from header to body because of what preceded
    // it. The whitespace stays in the name, see processHeaders
    const email = await PostalMime.parse('Subject: s\r\n \r\nX-Foo : bar\r\n\r\nbody');
    assert.deepStrictEqual(
        email.headers.map(header => [header.key, header.value]),
        [
            ['subject', 's'],
            ['x-foo ', 'bar']
        ]
    );
    assert.strictEqual(email.text, 'body\n');
});

test('MimeNode - a boundary right after a whitespace-only separator line is still a boundary', async () => {
    // the part's boundary is only registered once its headers end, which the whitespace
    // line decides one line late, so the line is read again
    const email = await PostalMime.parse(
        'Content-Type: multipart/mixed; boundary=b\r\n \r\n' +
            '--b\r\nContent-Type: text/plain\r\n\r\nfirst part\r\n' +
            '--b\r\nContent-Type: text/plain\r\n\r\nsecond part\r\n' +
            '--b--\r\n'
    );
    assert.strictEqual(email.text, 'first part\nsecond part');
});
