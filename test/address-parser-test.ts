import test from 'node:test';
import assert from 'node:assert';
import { addressParser } from '../src/postal-mime.js';
import type { Address } from '../src/postal-mime.js';

// Normal flow tests
test('addressParser - simple email address', () => {
    const result = addressParser('user@example.com');
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].address, 'user@example.com');
    assert.strictEqual(result[0].name, '');
});

test('addressParser - email with display name in angle brackets', () => {
    const result = addressParser('John Doe <john@example.com>');
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].address, 'john@example.com');
    assert.strictEqual(result[0].name, 'John Doe');
});

test('addressParser - email with quoted display name', () => {
    const result = addressParser('"Doe, John" <john@example.com>');
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].address, 'john@example.com');
    assert.strictEqual(result[0].name, 'Doe, John');
});

test('addressParser - multiple addresses separated by comma', () => {
    const result = addressParser('alice@example.com, bob@example.com, charlie@example.com');
    assert.strictEqual(result.length, 3);
    assert.strictEqual(result[0].address, 'alice@example.com');
    assert.strictEqual(result[1].address, 'bob@example.com');
    assert.strictEqual(result[2].address, 'charlie@example.com');
});

test('addressParser - multiple addresses with display names', () => {
    const result = addressParser('Alice Smith <alice@example.com>, Bob Jones <bob@example.com>');
    assert.strictEqual(result.length, 2);
    assert.strictEqual(result[0].address, 'alice@example.com');
    assert.strictEqual(result[0].name, 'Alice Smith');
    assert.strictEqual(result[1].address, 'bob@example.com');
    assert.strictEqual(result[1].name, 'Bob Jones');
});

test('addressParser - address with comment', () => {
    const result = addressParser('john@example.com (John Doe)');
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].address, 'john@example.com');
    assert.strictEqual(result[0].name, 'John Doe');
});

test('addressParser - address group', () => {
    const result = addressParser('My Group: alice@example.com, bob@example.com;');
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].name, 'My Group');
    assert.ok(result[0].group);
    assert.strictEqual(result[0].group.length, 2);
    assert.strictEqual(result[0].group[0].address, 'alice@example.com');
    assert.strictEqual(result[0].group[1].address, 'bob@example.com');
});

test('addressParser - empty group', () => {
    const result = addressParser('Empty Group:;');
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].name, 'Empty Group');
    assert.ok(result[0].group);
    assert.strictEqual(result[0].group.length, 0);
});

test('addressParser - group with display names', () => {
    const result = addressParser('Team: Alice <alice@example.com>, Bob <bob@example.com>;');
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].name, 'Team');
    assert.strictEqual(result[0].group!.length, 2);
    assert.strictEqual(result[0].group![0].name, 'Alice');
    assert.strictEqual(result[0].group![0].address, 'alice@example.com');
    assert.strictEqual(result[0].group![1].name, 'Bob');
    assert.strictEqual(result[0].group![1].address, 'bob@example.com');
});

test('addressParser - MIME encoded-word in display name', () => {
    const result = addressParser('=?utf-8?B?44Ko44Od44K544Kr44O844OJ?= <support@example.com>');
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].address, 'support@example.com');
    assert.strictEqual(result[0].name, 'エポスカード');
});

test('addressParser - MIME encoded-word in group name', () => {
    const result = addressParser('=?utf-8?B?44OB44O844Og?=: user@example.com;');
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].name, 'チーム');
    assert.strictEqual(result[0].group![0].address, 'user@example.com');
});

// Edge case tests
test('addressParser - empty string', () => {
    const result = addressParser('');
    assert.strictEqual(result.length, 0);
});

test('addressParser - whitespace only', () => {
    const result = addressParser('   ');
    assert.strictEqual(result.length, 0);
});

test('addressParser - address without domain', () => {
    const result = addressParser('username');
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].address, '');
    assert.strictEqual(result[0].name, 'username');
});

test('addressParser - address with multiple @ symbols', () => {
    // An unquoted '@' is no part of a local part, so readers split the address at different
    // '@' and it names no mailbox, as in Nodemailer
    const result = addressParser('user@host@example.com');
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].address, '');
    assert.strictEqual(result[0].name, 'user@host@example.com');
});

test('addressParser - display name with special characters', () => {
    const result = addressParser('"O\'Reilly, John (Manager)" <john@example.com>');
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].address, 'john@example.com');
    assert.strictEqual(result[0].name, "O'Reilly, John (Manager)");
});

test('addressParser - address with + in local part', () => {
    const result = addressParser('user+tag@example.com');
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].address, 'user+tag@example.com');
});

test('addressParser - address with dots in local part', () => {
    const result = addressParser('first.last@example.com');
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].address, 'first.last@example.com');
});

test('addressParser - address with subdomain', () => {
    const result = addressParser('user@mail.example.com');
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].address, 'user@mail.example.com');
});

test('addressParser - address with dashes and underscores', () => {
    const result = addressParser('user_name-test@example-domain.com');
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].address, 'user_name-test@example-domain.com');
});

test('addressParser - multiple commas between addresses', () => {
    const result = addressParser('alice@example.com,,,bob@example.com');
    assert.strictEqual(result.length, 2);
    assert.strictEqual(result[0].address, 'alice@example.com');
    assert.strictEqual(result[1].address, 'bob@example.com');
});

test('addressParser - mixed semicolons and commas', () => {
    const result = addressParser('alice@example.com; bob@example.com, charlie@example.com');
    assert.strictEqual(result.length, 3);
});

test('addressParser - unclosed angle bracket', () => {
    const result = addressParser('John Doe <john@example.com');
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].address, 'john@example.com');
});

test('addressParser - unclosed comment names no mailbox', () => {
    const result = addressParser('john@example.com (John Doe');
    assert.deepStrictEqual(result, [{ address: '', name: 'john@example.com (John Doe' }]);
});

test('addressParser - nested comments', () => {
    const result = addressParser('john@example.com (John (Johnny) Doe)');
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].address, 'john@example.com');
});

test('addressParser - empty angle brackets', () => {
    const result = addressParser('John Doe <>');
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].name, 'John Doe');
});

test('addressParser - address with IP domain', () => {
    const result = addressParser('user@[192.168.1.1]');
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].address, 'user@[192.168.1.1]');
});

test('addressParser - display name with escaped quotes', () => {
    const result = addressParser('"John \\"The Boss\\" Doe" <john@example.com>');
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].address, 'john@example.com');
});

test('addressParser - address with whitespace around angle brackets', () => {
    const result = addressParser('John Doe < john@example.com >');
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].address, 'john@example.com');
    assert.strictEqual(result[0].name, 'John Doe');
});

test('addressParser - flatten option for groups', () => {
    const result = addressParser('Team: alice@example.com, bob@example.com;', { flatten: true });
    assert.strictEqual(result.length, 2);
    assert.strictEqual(result[0].address, 'alice@example.com');
    assert.strictEqual(result[1].address, 'bob@example.com');
});

test('addressParser - flatten with multiple groups', () => {
    const result = addressParser('Team1: alice@example.com; Team2: bob@example.com;', { flatten: true });
    assert.strictEqual(result.length, 2);
    assert.strictEqual(result[0].address, 'alice@example.com');
    assert.strictEqual(result[1].address, 'bob@example.com');
});

// Security-related tests for quoted strings
test('addressParser - quoted string with @ symbol should not extract as email', () => {
    const result = addressParser('"user@domain" <real@example.com>');
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].address, 'real@example.com');
    assert.strictEqual(result[0].name, 'user@domain');
});

test('addressParser - quoted local part with @ symbol (RFC 5321)', () => {
    const result = addressParser('"user@host"@example.com');
    assert.strictEqual(result.length, 1);
    // The quotes stay on, so there is only one '@' a consumer can split the domain off at
    assert.strictEqual(result[0].address, '"user@host"@example.com');
    assert.strictEqual(result[0].name, '');
});

test('addressParser - display name in quotes containing email-like pattern', () => {
    const result = addressParser('"Contact us at support@help.com" <actual@example.com>');
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].address, 'actual@example.com');
    assert.strictEqual(result[0].name, 'Contact us at support@help.com');
});

test('addressParser - multiple quoted strings with @ symbols', () => {
    const result = addressParser('"admin@internal" <admin@example.com>, "user@test" <user@example.com>');
    assert.strictEqual(result.length, 2);
    assert.strictEqual(result[0].address, 'admin@example.com');
    assert.strictEqual(result[0].name, 'admin@internal');
    assert.strictEqual(result[1].address, 'user@example.com');
    assert.strictEqual(result[1].name, 'user@test');
});

test('addressParser - quoted string followed by unquoted email', () => {
    const result = addressParser('"Not an email: fake@domain.com" real@example.com');
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].address, 'real@example.com');
});

test('addressParser - group with quoted member names containing @', () => {
    const result = addressParser('Team: "admin@sys" <admin@example.com>, "user@dev" <user@example.com>;');
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].group!.length, 2);
    assert.strictEqual(result[0].group![0].address, 'admin@example.com');
    assert.strictEqual(result[0].group![0].name, 'admin@sys');
    assert.strictEqual(result[0].group![1].address, 'user@example.com');
    assert.strictEqual(result[0].group![1].name, 'user@dev');
});

test('addressParser - quoted string with special characters and @', () => {
    const result = addressParser('"<script>alert(@)</script>" <safe@example.com>');
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].address, 'safe@example.com');
    assert.strictEqual(result[0].name, '<script>alert(@)</script>');
});

test('addressParser - nested group flattening', () => {
    // Even though RFC 5322 doesn't allow nested groups, test that implementation handles it
    const result = addressParser('Outer: Inner: user@example.com;;');
    assert.strictEqual(result.length, 1);
    assert.ok(result[0].group);
    // Should flatten nested groups
    assert.ok(Array.isArray(result[0].group));
});

test('addressParser - an address is not searched for in a text', () => {
    const result = addressParser('Contact John at john@example.com for details');
    assert.deepStrictEqual(result, [{ address: '', name: 'Contact John at john@example.com for details' }]);
    assert.deepStrictEqual(addressParser('Contact John at john@example.com'), [
        { address: 'john@example.com', name: 'Contact John at' }
    ]);
});

test('addressParser - no false positives from quoted @ symbols in text extraction', () => {
    const result = addressParser('"Reply to fake@test.com" real@example.com');
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].address, 'real@example.com');
    // Should NOT extract fake@test.com from quoted string
});

test('addressParser - complex quoted display name with commas and @', () => {
    const result = addressParser('"Smith, Bob (bob@old-domain.com)" <bob@example.com>');
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].address, 'bob@example.com');
    assert.strictEqual(result[0].name, 'Smith, Bob (bob@old-domain.com)');
});

test('addressParser - mixed quoted and unquoted in group', () => {
    const result = addressParser('Team: "Dev@Internal" <dev@example.com>, prod@example.com;');
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].group!.length, 2);
    assert.strictEqual(result[0].group![0].address, 'dev@example.com');
    assert.strictEqual(result[0].group![1].address, 'prod@example.com');
});

test('addressParser - consecutive quoted strings', () => {
    const result = addressParser('"First" "Last" <user@example.com>');
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].address, 'user@example.com');
});

test('addressParser - address with unicode characters', () => {
    const result = addressParser('用户 <user@例え.jp>');
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].address, 'user@例え.jp');
    assert.strictEqual(result[0].name, '用户');
});

test('addressParser - very long address', () => {
    const longLocal = 'a'.repeat(64);
    const longDomain = 'b'.repeat(63) + '.com';
    const result = addressParser(`${longLocal}@${longDomain}`);
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].address, `${longLocal}@${longDomain}`);
});

test('addressParser - address with trailing comma', () => {
    const result = addressParser('user@example.com,');
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].address, 'user@example.com');
});

test('addressParser - address with leading comma', () => {
    const result = addressParser(',user@example.com');
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].address, 'user@example.com');
});

// DoS protection tests for deeply nested groups
test('addressParser - deeply nested groups should not cause stack overflow', () => {
    // Build a deeply nested group structure that would cause stack overflow without protection
    // e.g., "g0: g1: g2: g3: ... gN: user@example.com;"
    const depth = 3000;
    let parts: string[] = [];
    for (let i = 0; i < depth; i++) {
        parts.push(`g${i}:`);
    }
    const maliciousInput = parts.join(' ') + ' user@example.com;';

    // This should NOT throw "Maximum call stack size exceeded"
    // Instead it should return a result (possibly truncated due to depth limit)
    let result: Address[] | undefined;
    assert.doesNotThrow(() => {
        result = addressParser(maliciousInput);
    });

    // Should return some result without crashing
    assert.ok(Array.isArray(result));
});

test('addressParser - nested groups up to safe depth should work correctly', () => {
    // Test a few levels of nesting that should work fine
    const result = addressParser('outer: inner: user@example.com;;');
    assert.strictEqual(result.length, 1);
    assert.ok(result[0].group);
});

test('addressParser - many colons in malicious input should not crash', () => {
    // Another variant of the attack - colons without spaces
    const depth = 5000;
    const maliciousInput = ':'.repeat(depth) + 'user@example.com;';

    assert.doesNotThrow(() => {
        addressParser(maliciousInput);
    });
});

test('addressParser - mixed nested groups and addresses should not crash', () => {
    // Mix of nested groups with valid addresses
    const depth = 1000;
    let parts: string[] = [];
    for (let i = 0; i < depth; i++) {
        parts.push(`group${i}:`);
    }
    const maliciousInput = parts.join(' ') + ' victim@example.com; normal@example.com';

    let result: Address[] | undefined;
    assert.doesNotThrow(() => {
        result = addressParser(maliciousInput);
    });
    assert.ok(Array.isArray(result));
});

// Security tests for RFC 2047 encoded-word address fabrication
test('addressParser - RFC 2047 encoded bare email should not fabricate address (base64)', () => {
    // =?utf-8?B?dGVzdEBldmlsLmNv?= decodes to "test@evil.co"
    // This should NOT produce an address - only a display name
    const result = addressParser('=?utf-8?B?dGVzdEBldmlsLmNv?=');
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].address, '');
    assert.strictEqual(result[0].name, 'test@evil.co');
});

test('addressParser - RFC 2047 encoded full address with angle brackets names no mailbox', () => {
    // =?utf-8?B?Sm9lIDxqQGEuY28+?= decodes to "Joe <j@a.co>". The raw header holds no
    // mailbox, so a DMARC verifier finds no author domain in it and the message is never
    // authenticated as j@a.co. Reading the mailbox out of the decoded text showed a sender
    // no verifier had seen, so the decoded text is the name and nothing more, as in
    // Nodemailer and mailparser
    const result = addressParser('=?utf-8?B?Sm9lIDxqQGEuY28+?=');
    assert.deepStrictEqual(result, [{ address: '', name: 'Joe <j@a.co>' }]);
});

test('addressParser - an encoded word that holds an unencoded @ makes the mailbox ambiguous', () => {
    // no encoded word of a phrase may hold an '@' (RFC 2047 5.3), so a reader that does not decode sees two addresses
    assert.deepStrictEqual(addressParser('=?utf-8?Q?john@a.co?= <john@a.co>'), [
        { address: '', name: 'john@a.co <john@a.co>' }
    ]);
    assert.deepStrictEqual(addressParser('=?utf-8?Q?John_<john@a.co>?='), [{ address: '', name: 'John <john@a.co>' }]);
    assert.deepStrictEqual(addressParser('=?utf-8?Q?john=40a.co?= <john@a.co>'), [{ address: 'john@a.co', name: '' }]);
});

test('addressParser - RFC 2047 encoded bare email with base64 padding does not fabricate address', () => {
    // =?utf-8?B?YXR0YWNrZXJAZXZpbC5jb20=?= decodes to "attacker@evil.com"
    // The = padding in base64 causes the line 160 regex to reject entry to the
    // re-parse block, so this already doesn't fabricate - verify it stays safe
    const result = addressParser('=?utf-8?B?YXR0YWNrZXJAZXZpbC5jb20=?=');
    assert.strictEqual(result.length, 1);
    assert.ok(result[0].address !== 'attacker@evil.com', 'Should not fabricate a clean email address');
});

// Coverage gap tests
test('addressParser - comment-only input uses comment as name', () => {
    const result = addressParser('(John Doe)');
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].name, 'John Doe');
    assert.strictEqual(result[0].address, '');
});

test('addressParser - control characters do not crash', () => {
    const result = addressParser('user\x00\x01\x02@example.com');
    assert.ok(Array.isArray(result));
    assert.strictEqual(result.length, 1);
    // an addr-spec holding a control character names no mailbox
    assert.deepStrictEqual(result[0], { address: '', name: '' });
});

test('addressParser - angle bracket immediately followed by comment', () => {
    const result = addressParser('<user@example.com>(A comment)');
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].address, 'user@example.com');
});

test('addressParser - encoded word with base64 padding handled the same as without', () => {
    // =?utf-8?B?QSA8YUBiLmNvPiwgQiA8Y0BkLmNvPg==?= decodes to "A <a@b.co>, B <c@d.co>" and
    // =?utf-8?B?QSA8YUBiLmNvPiwgQiA8Y0BkLmNvPiA?= to the same with a trailing space. Whether
    // the base64 payload happens to need padding must not decide how the value is treated,
    // and neither word names a mailbox
    assert.deepStrictEqual(addressParser('=?utf-8?B?QSA8YUBiLmNvPiwgQiA8Y0BkLmNvPg==?='), [
        { address: '', name: 'A <a@b.co>, B <c@d.co>' }
    ]);
    assert.deepStrictEqual(addressParser('=?utf-8?B?QSA8YUBiLmNvPiwgQiA8Y0BkLmNvPiA?='), [
        { address: '', name: 'A <a@b.co>, B <c@d.co> ' }
    ]);
});

test('addressParser - bare encoded email is never fabricated into an address', () => {
    // No angle brackets in the decoded text, so nothing may become an address
    const result = addressParser('=?utf-8?B?dGVzdEBldmlsLmNv?=');
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].address, '');
    assert.strictEqual(result[0].name, 'test@evil.co');
});

test('addressParser - a stray @ glued to an address names no mailbox', () => {
    // The linear scan only looked at the first '@' of a whitespace delimited run, so a run
    // that opened with '@' was skipped and the whole text became the address. An '@' glued
    // to the address is a second '@' of the same addr-spec, which names no mailbox
    assert.deepStrictEqual(addressParser('text @a@b.com more'), [{ address: '', name: 'text @a@b.com more' }]);
    assert.deepStrictEqual(addressParser('@@foo@bar.com'), [{ address: '', name: '@@foo@bar.com' }]);
});

test('addressParser - comment inside angle brackets stays out of the address', () => {
    assert.deepStrictEqual(addressParser('=?utf-8?Q?J=C3=B6rg?= <j@example.com (work)>'), [
        { address: 'j@example.com', name: 'Jörg' }
    ]);
});

test('addressParser - comment inside angle brackets is decoded when it names the mailbox', () => {
    assert.deepStrictEqual(addressParser('<j@example.com (=?utf-8?Q?J=C3=B6rg?=)>'), [
        { address: 'j@example.com', name: 'Jörg' }
    ]);
});

test('addressParser - quoted local part keeps its quotes when it holds specials', () => {
    assert.deepStrictEqual(addressParser('"user@evil.com"@good.com'), [
        { address: '"user@evil.com"@good.com', name: '' }
    ]);
    assert.deepStrictEqual(addressParser('"a,b"@example.com'), [{ address: '"a,b"@example.com', name: '' }]);
    assert.deepStrictEqual(addressParser('"a b"@example.com'), [{ address: '"a b"@example.com', name: '' }]);
    assert.deepStrictEqual(addressParser('""@example.com'), [{ address: '""@example.com', name: '' }]);
});

test('addressParser - quoted encoded word without an address is still decoded as the name', () => {
    assert.deepStrictEqual(addressParser('"=?utf-8?Q?J=C3=B6rg?="'), [{ address: '', name: 'Jörg' }]);
});

test('addressParser - line breaks carried by an encoded word do not reach the name', () => {
    // the raw header had its line breaks folded before it got here, so a name that
    // smuggles them in through the encoding is folded the same way
    assert.deepStrictEqual(addressParser('=?utf-8?Q?Name=0D=0AInjected=3A_x?= <a@b.com>'), [
        { address: 'a@b.com', name: 'Name Injected: x' }
    ]);
});

test('addressParser - angle brackets may hold words in front of the mailbox, but not behind it', () => {
    assert.deepStrictEqual(addressParser('<user@example.com user@example.com>'), [
        { address: 'user@example.com', name: '' }
    ]);
    assert.deepStrictEqual(addressParser('<example.com user@example.com>'), [
        { address: 'user@example.com', name: 'example.com' }
    ]);
    assert.deepStrictEqual(addressParser('<"a b"@example.com trailing junk>'), [
        { address: '', name: '<"a b"@example.com trailing junk>' }
    ]);
});

test('addressParser - unquoted display name with a comma is merged back together', () => {
    assert.deepStrictEqual(addressParser('=?utf-8?Q?J=C3=B6rg?=, PhD <j@example.com>'), [
        { address: 'j@example.com', name: 'Jörg, PhD' }
    ]);
});

test('addressParser - display name mixing an encoded word with text is not kept as the address', () => {
    assert.deepStrictEqual(addressParser('=?utf-8?Q?J=C3=B6rg?= Doe'), [{ address: '', name: 'Jörg Doe' }]);
    assert.deepStrictEqual(addressParser('"=?utf-8?Q?J=C3=B6rg?= Doe"'), [{ address: '', name: 'Jörg Doe' }]);
    assert.deepStrictEqual(addressParser('<=?utf-8?Q?J=C3=B6rg?=>'), [{ address: '', name: 'Jörg' }]);
    // a name that decodes to the address is still dropped as before
    assert.deepStrictEqual(addressParser('=?utf-8?Q?a=40b.com?= <a@b.com>'), [{ address: 'a@b.com', name: '' }]);
});

test('addressParser - an encoded word is never re-parsed into an address', () => {
    // =?utf-8?B?PGFAZXZpbC5jb20+?= decodes to "<a@evil.com>", quoted or not
    assert.deepStrictEqual(addressParser('"=?utf-8?B?PGFAZXZpbC5jb20+?="'), [{ address: '', name: '<a@evil.com>' }]);
    assert.deepStrictEqual(addressParser('=?utf-8?B?PGFAZXZpbC5jb20+?='), [{ address: '', name: '<a@evil.com>' }]);
    // the same inside a group, where the re-parse used to add members
    assert.deepStrictEqual(addressParser('g: =?utf-8?B?PGFAZXZpbC5jb20+?=;'), [
        { name: 'g', group: [{ address: '', name: '<a@evil.com>' }] }
    ]);
});

test('addressParser - a "[" does not hide the comment, quoted string or angle-addr after it', () => {
    // A domain-literal only hides the ":" of an IPv6 address-literal. Hiding the other
    // operators as well picked a different mailbox than the one RFC 5322 reads
    const cases: [string, string][] = [
        ['[ ( ] <victim@good.com> ) <evil@evil.com>', 'evil@evil.com'],
        // brackets are no part of a phrase, and only words may stand in front of a bare address
        ['x [(<victim@good.com>)] evil@evil.com', ''],
        ['["] <victim@good.com> ["] <evil@evil.com>', 'evil@evil.com'],
        // the '<' is read, so this is two angle-addrs in one entry, which name no mailbox
        ['Name[x<evil@evil.com>]<victim@good.com>', ''],
        // an "@" in front of the "[" opens a literal, which still must not hide them. Text
        // with an unquoted "@" in front of the mailbox makes it ambiguous
        ['Name @[ ( ] <victim@good.com> ) <evil@evil.com>', ''],
        ['Name a@[ ( ] <victim@good.com> ) <evil@evil.com>', ''],
        ['"x"@[ ( ] <victim@good.com> ) <evil@evil.com>', ''],
        ['Name @[ " ] <victim@good.com> " <evil@evil.com>', '']
    ];
    for (const [input, address] of cases) {
        const result = addressParser(input);
        assert.strictEqual(result.length, 1, input);
        assert.strictEqual(result[0].address, address, input);
    }
    assert.deepStrictEqual(addressParser('user@[IPv6:2001:db8::1]'), [
        { address: 'user@[IPv6:2001:db8::1]', name: '' }
    ]);
    assert.deepStrictEqual(addressParser('user(c)@[IPv6:::1]'), [{ address: 'user@[IPv6:::1]', name: 'c' }]);
    assert.deepStrictEqual(addressParser('user@(c)[IPv6:::1]'), [{ address: 'user@[IPv6:::1]', name: 'c' }]);
});

test('addressParser - specials inside an unquoted encoded word are read as RFC 5322 structure', () => {
    // DMARC verifiers (eg. mailauth via Nodemailer's addressparser) pick the author domain
    // without decoding RFC 2047, so raw specials in a malformed encoded word are structure to
    // them. The address reported here has to be the one they authenticated. Reading the word
    // as text instead would let '=?UTF-8?Q?<a@evil.example>?= ceo@company.example' pass DMARC
    // as evil.example while ceo@company.example is shown as the sender
    // two mailboxes in one entry name none, for this parser and Nodemailer's alike
    assert.deepStrictEqual(addressParser('=?UTF-8?Q?IT_Support_<helpdesk@company.example>?= <attacker@evil.example>'), [
        { address: '', name: 'IT Support <helpdesk@company.example> <attacker@evil.example>' }
    ]);
    assert.strictEqual(addressParser('=?UTF-8?Q?<a@evil.example>?= ceo@company.example')[0].address, '');
    assert.strictEqual(
        addressParser('=?UTF-8?Q?John_Smith_(?= <ceo@company.example> =?UTF-8?Q?)?= <a@evil.example>')[0].address,
        'a@evil.example'
    );
});

// A comment is never part of a mailbox, and Nodemailer no longer reads one out of it. An
// encoded word inside a comment is decoded for the name but never parsed again for an
// address, or '(=?utf-8?B?PGV2aWxAZXZpbC5jb20+?=)' would name evil@evil.com where Nodemailer,
// and DMARC verifiers built on it, see no mailbox at all
test('addressParser - comment holding an encoded angle-addr names no mailbox', () => {
    for (const input of [
        '(=?utf-8?B?PGV2aWxAZXZpbC5jb20+?=)',
        '<(=?utf-8?B?PGV2aWxAZXZpbC5jb20+?=)>',
        '<> (=?utf-8?B?PGV2aWxAZXZpbC5jb20+?=)'
    ]) {
        const result = addressParser(input);
        assert.strictEqual(result.length, 1, input);
        assert.strictEqual(result[0].address, '', input);
        assert.strictEqual(result[0].name, '<evil@evil.com>', input);
    }
});

// A control character inside an addr-spec. It used to be left out, so 'ceo@vic\x01tim.example'
// read as ceo@victim.example where Python keeps it and reads a domain no one authenticates
// for. Nodemailer still leaves it out, this is a deliberate divergence
test('addressParser - an addr-spec holding a control character names no mailbox', () => {
    for (const [input, expected] of [
        ['ceo@vic\x01tim.example', [{ address: '', name: '' }]],
        ['c\x1feo@victim.example', [{ address: '', name: '' }]],
        ['ceo@victim.example\x0b.evil.example', [{ address: '', name: '' }]],
        ['CEO <ceo@vic\x00tim.example>', [{ address: '', name: 'CEO' }]],
        ['G: a@b\x01c;', [{ name: 'G', group: [{ address: '', name: '' }] }]],
        // decided for the whole run, so a control character read as a delimiter leaves no
        // clean address beside it
        ['ceo@victim.example \x01.evil.example', [{ address: '', name: '' }]],
        ['x <ceo@victim.example \x01>', [{ address: '', name: 'x' }]],
        ['"a\x01b"@x.example', [{ address: '', name: '' }]],
        ['C\x01EO ceo@victim.example', [{ address: '', name: 'CEO' }]],
        // refused for another reason, the name still must not show the address without it
        ['ce\x00o@victim.example <>', [{ address: '', name: '' }]],
        ['ce\x00o@victim.example (', [{ address: '', name: '' }]],
        ['"ce\x00o@victim.example" <x', [{ address: '', name: '' }]],
        ['=?utf-8?q?ceo=40victim.example?= <ev\x00il@x.example>', [{ address: '', name: '' }]],
        [
            'x <a@b.example>, ceo@vic\x01tim.example, y <c@d.example>',
            [
                { address: 'a@b.example', name: 'x' },
                { address: '', name: '' },
                { address: 'c@d.example', name: 'y' }
            ]
        ]
    ] as [string, Address[]][]) {
        assert.deepStrictEqual(addressParser(input), expected, JSON.stringify(input));
    }
});

test('addressParser - a control character is still left out of a name', () => {
    for (const [input, expected] of [
        ['C\x01EO <ceo@victim.example>', [{ address: 'ceo@victim.example', name: 'CEO' }]],
        ['"C\x01EO" <ceo@victim.example>', [{ address: 'ceo@victim.example', name: 'CEO' }]],
        ['ceo@victim.example (C\x02EO)', [{ address: 'ceo@victim.example', name: 'CEO' }]],
        ['=?utf-8?Q?C\x01EO?=', [{ address: '', name: 'CEO' }]],
        ['G\x01: a@b.example;', [{ name: 'G', group: [{ address: 'a@b.example', name: '' }] }]],
        // a run of nothing but a control character is no entry at all
        ['=?utf-8?q?a?= \x01', [{ address: '', name: 'a' }]],
        [
            'a@b.example, \x01, c@d.example',
            [
                { address: 'a@b.example', name: '' },
                { address: 'c@d.example', name: '' }
            ]
        ],
        ['G: \x01;', [{ name: 'G', group: [] }]],
        // a line break is whitespace and a carriage return is left out, as before
        ['ceo@victim.example\r\n .evil.example', [{ address: 'ceo@victim.example.evil.example', name: '' }]]
    ] as [string, Address[]][]) {
        assert.deepStrictEqual(addressParser(input), expected, JSON.stringify(input));
    }
});

test('addressParser - a control character neither merges an entry into the next one nor shows a clean address', () => {
    // A mailbox dropped for a control character used to become a name fragment, which was
    // folded into the next entry, so the list read as that mailbox alone. And the run left
    // in the text by the recovery was shown, cleaned, as the name
    assert.deepStrictEqual(addressParser('a@evil.com x\x01, A <ceo@victim.example>'), [
        { address: '', name: '' },
        { address: 'ceo@victim.example', name: 'A' }
    ]);
    assert.deepStrictEqual(addressParser('g: a@evil.com x\x01, A <ceo@victim.example>;', { flatten: true }), [
        { address: '', name: '' },
        { address: 'ceo@victim.example', name: 'A' }
    ]);
    for (const input of ['x@evil.com ceo@vic\x01tim.example', 'ceo@vic\x01tim.example x@evil.com']) {
        assert.deepStrictEqual(addressParser(input), [{ address: '', name: '' }], JSON.stringify(input));
    }
    assert.deepStrictEqual(addressParser('C\x01EO ceo@example.com'), [{ address: '', name: 'CEO' }]);
});
