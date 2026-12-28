# Changelog

## [4.4.0](https://github.com/postalsys/postal-mime/compare/v4.3.1...v4.4.0) (2026-12-28)


### Features

* add the headerCharset option for raw 8-bit headers ([9974053](https://github.com/postalsys/postal-mime/commit/997405389b848b722898c2b0bfdaedfd95651e8e)), closes [#125](https://github.com/postalsys/postal-mime/issues/125)


### Bug Fixes

* convert long text and html parts in slices ([#134](https://github.com/postalsys/postal-mime/issues/134)) ([cda4128](https://github.com/postalsys/postal-mime/commit/cda41286f0cfbd9bea51e784d7921fcc0daef0a6))
* fold line breaks out of an RFC 2231 calendar method ([d09037c](https://github.com/postalsys/postal-mime/commit/d09037cdd7addeb1207f8050dea0ce933e57224d))
* keep the body of a multipart whose boundary matches no line ([75c32c6](https://github.com/postalsys/postal-mime/commit/75c32c611beb0e6f59b1c6d4b1f5e65c6e2eafee)), closes [#126](https://github.com/postalsys/postal-mime/issues/126)

## [4.3.1](https://github.com/postalsys/postal-mime/compare/v4.3.0...v4.3.1) (2026-12-27)


### Bug Fixes

* accept a name that repeats the address in single quotes ([c901bf7](https://github.com/postalsys/postal-mime/commit/c901bf788b1aeb4f015b4b51ee227daa7c5e4c97))
* read long non-ASCII addresses in linear time ([18eddce](https://github.com/postalsys/postal-mime/commit/18eddce553ccf9f366585877dcc050326a992367))

## [4.3.0](https://github.com/postalsys/postal-mime/compare/v4.2.2...v4.3.0) (2026-12-22)


### Features

* read an address only when all of it is one ([cacb455](https://github.com/postalsys/postal-mime/commit/cacb4555acb48d6dd92a9f1e973dd243c067e38c))


### Bug Fixes

* do not show an address without its control character as the name ([19a590b](https://github.com/postalsys/postal-mime/commit/19a590babad8323989a7fac54ba970f91f93992d))

## [4.2.2](https://github.com/postalsys/postal-mime/compare/v4.2.1...v4.2.2) (2026-12-21)


### Bug Fixes

* name no mailbox where readers would disagree on the address, as nodemailer 10.6.10 does ([7e6fa61](https://github.com/postalsys/postal-mime/commit/7e6fa612d0a115d144a4d79a19cc709d533ce283))

## [4.2.1](https://github.com/postalsys/postal-mime/compare/v4.2.0...v4.2.1) (2026-11-10)


### Bug Fixes

* look a boundary line up instead of comparing it with every open boundary ([3c3fd9e](https://github.com/postalsys/postal-mime/commit/3c3fd9e72eeb0008bab3c8582c54a89966d84df7))
* read whitespace and comments around a dot of the domain as CFWS ([6467257](https://github.com/postalsys/postal-mime/commit/646725704463839f233472453b7c8306bd1dde21))

## [4.2.0](https://github.com/postalsys/postal-mime/compare/v4.1.4...v4.2.0) (2026-10-29)


### Features

* parse the OTP-Token header into email.otp ([740b3ab](https://github.com/postalsys/postal-mime/commit/740b3ab712ab41362853b153c5e310f5bc5f4258))

## [4.1.4](https://github.com/postalsys/postal-mime/compare/v4.1.3...v4.1.4) (2026-10-22)


### Bug Fixes

* end the header block at the first line that is neither a field nor a fold ([0018555](https://github.com/postalsys/postal-mime/commit/0018555e127262cafe255e706404c7df8efc2e55))
* honour only the utf-16 charset labels Python or iconv-lite decode ([4d96a49](https://github.com/postalsys/postal-mime/commit/4d96a49c91cba1bc0b663e36c81d6d9489fbc860))
* honour only the utf-16 charset labels that Python and iconv-lite both decode ([afbe5a9](https://github.com/postalsys/postal-mime/commit/afbe5a95e935670b2dbf59a0a8bbf5337a9aec07))
* keep a base64 or quoted-printable message/rfc822 part as an attachment ([0e0582e](https://github.com/postalsys/postal-mime/commit/0e0582e2251ea9397df94c94c7191415f91dba25))
* percent encode a mailto address in runs instead of one character at a time ([dd73f5c](https://github.com/postalsys/postal-mime/commit/dd73f5c9a3e0e6c8ff5fdceeac1a6d4236a52c98))
* percent encode the mailto address in the demo ([7da508e](https://github.com/postalsys/postal-mime/commit/7da508e675d318b4ae510c07479fa090be601e2d))
* read a multipart whose boundary holds a non-ASCII character as text/plain ([a7d4dad](https://github.com/postalsys/postal-mime/commit/a7d4dad9cb147c9da607e0bbe5bbfc4cc3ee72bf))
* read the transfer encoding token from the start of the value only ([e66830a](https://github.com/postalsys/postal-mime/commit/e66830a20485d0468b31115c40b9dc5a73cb24c0))
* reject a maxPartCount of zero as an invalid option ([35bde9d](https://github.com/postalsys/postal-mime/commit/35bde9dfc8cac75eba89c0c6b8fe62d37dab0079))
* render the dates of forwarded headers with one shared formatter ([ca27168](https://github.com/postalsys/postal-mime/commit/ca2716898fac5d0dd4a576b167ec192d76956425))
* unfold format=flowed text in a text/plain part only ([336378a](https://github.com/postalsys/postal-mime/commit/336378a220829f7ebdd8cfbe8a5063450b375590))

## [4.1.3](https://github.com/postalsys/postal-mime/compare/v4.1.2...v4.1.3) (2026-10-21)


### Bug Fixes

* honour a byte order mark only under a utf-16 label that leaves the order open ([db9a6ce](https://github.com/postalsys/postal-mime/commit/db9a6cefe5b5ce341af486ecc1bcdd5268498917))

## [4.1.2](https://github.com/postalsys/postal-mime/compare/v4.1.1...v4.1.2) (2026-10-21)


### Bug Fixes

* copy the characters of a structured header as runs instead of one at a time ([f0edeee](https://github.com/postalsys/postal-mime/commit/f0edeeebf3da1f92b3f105c1c87066e48727a6f9))

## [4.1.1](https://github.com/postalsys/postal-mime/compare/v4.1.0...v4.1.1) (2026-10-21)


### Bug Fixes

* decode a charset of the replacement encoding to the replacement character ([0624f77](https://github.com/postalsys/postal-mime/commit/0624f7704c615826d9513f13d09489f91a0a147f))
* drop a script or style body holding any line terminator from the text of an html part ([78e00e6](https://github.com/postalsys/postal-mime/commit/78e00e60a6e13cdf98fe5ed3d8bb888cfb40c027))
* keep the whitespace around a field name in its key ([8b79d3e](https://github.com/postalsys/postal-mime/commit/8b79d3e1466646415368d039666332b7ff6a11a2))
* let a byte order mark decide the byte order under a utf-16 label ([0624f77](https://github.com/postalsys/postal-mime/commit/0624f7704c615826d9513f13d09489f91a0a147f))
* match a boundary line against the outermost open boundary first ([a2083ec](https://github.com/postalsys/postal-mime/commit/a2083ec847956ff6aa85404037b1d2749fcaa5e3))
* match the Content-Transfer-Encoding token whole, so `x-base64` decodes nothing ([8b79d3e](https://github.com/postalsys/postal-mime/commit/8b79d3e1466646415368d039666332b7ff6a11a2))
* never read a mailbox out of an encoded word ([e06badb](https://github.com/postalsys/postal-mime/commit/e06badb145d9a7c10c809cec9af45dddd2b6b81c))
* percent-encode the address of a mailto link in a rendered forwarded header ([78e00e6](https://github.com/postalsys/postal-mime/commit/78e00e60a6e13cdf98fe5ed3d8bb888cfb40c027))
* read the Content-Disposition type up to the first whitespace ([8b79d3e](https://github.com/postalsys/postal-mime/commit/8b79d3e1466646415368d039666332b7ff6a11a2))
* render the text of inline forwards once, at the root parser ([a2083ec](https://github.com/postalsys/postal-mime/commit/a2083ec847956ff6aa85404037b1d2749fcaa5e3))
* trim trailing whitespace off a boundary parameter, as Python does ([8b79d3e](https://github.com/postalsys/postal-mime/commit/8b79d3e1466646415368d039666332b7ff6a11a2))

## [4.1.0](https://github.com/postalsys/postal-mime/compare/v4.0.11...v4.1.0) (2026-10-21)


### Features

* set a code on every error the parser throws ([76f45a0](https://github.com/postalsys/postal-mime/commit/76f45a0abe4af56ec4747156abe02596397ab4ce))

## [4.0.11](https://github.com/postalsys/postal-mime/compare/v4.0.10...v4.0.11) (2026-10-18)


### Bug Fixes

* read address groups in the same pass as the rest of the list ([a951c80](https://github.com/postalsys/postal-mime/commit/a951c808c6176d4eea81ee85c232148e61f1ee4b))

## [4.0.10](https://github.com/postalsys/postal-mime/compare/v4.0.9...v4.0.10) (2026-10-18)


### Bug Fixes

* handle an address list without copying it per address ([ad33b56](https://github.com/postalsys/postal-mime/commit/ad33b5668502af11d9567fd213819328e4887481))
* tokenize addresses into offsets instead of an object per token ([1026499](https://github.com/postalsys/postal-mime/commit/1026499c6e1c0d669925e6abda4482924955499b))

## [4.0.9](https://github.com/postalsys/postal-mime/compare/v4.0.8...v4.0.9) (2026-10-18)


### Bug Fixes

* apply the unexpected "&lt;" rule outside quotes and comments ([bb2cc7b](https://github.com/postalsys/postal-mime/commit/bb2cc7bc03fd13eb464d02e4b132fdfd0100c0a6))
* bound group nesting at ten levels ([01645e4](https://github.com/postalsys/postal-mime/commit/01645e490f68076b328b140943745964b7dcc705))
* drop the obsolete route from an angle-addr ([101d7fb](https://github.com/postalsys/postal-mime/commit/101d7fb1baa0ba1265c5a70ea349c109f120a8f5))
* end a comment only at the ")" that closes the outermost one ([1bd922f](https://github.com/postalsys/postal-mime/commit/1bd922fc53567967065733a4795b99c9e17767c6))
* honour quoted strings and comments inside an angle-addr and a group ([005a68a](https://github.com/postalsys/postal-mime/commit/005a68a46696f0723ca00de5d999bb575ba77083))
* never read a mailbox out of a comment ([b7681ee](https://github.com/postalsys/postal-mime/commit/b7681eebab6591bec227a4a006150d8c0564ea88))
* read CFWS beside the "@" of an addr-spec as nothing ([a1475ed](https://github.com/postalsys/postal-mime/commit/a1475ed46322aa1e2e2fd2c2ab258171094b0595))
* read the first addr-spec of the display text ([db5317d](https://github.com/postalsys/postal-mime/commit/db5317d1b8bdb475eb2ce230d8acb33018a8302a))
* split a domain literal off at the "@" in front of it ([25ce9d2](https://github.com/postalsys/postal-mime/commit/25ce9d248dd5e414e6e7c203da8221a562aad8e7))

## [4.0.8](https://github.com/postalsys/postal-mime/compare/v4.0.7...v4.0.8) (2026-10-17)


### Bug Fixes

* count inline forwards against the limits of the whole message and a header line for at least 64 bytes ([6088bcd](https://github.com/postalsys/postal-mime/commit/6088bcd3751482f54d160862117b7d96c5ed1181))
* track the pad of joined base64 encoded words instead of testing the text joined so far ([9eb25a6](https://github.com/postalsys/postal-mime/commit/9eb25a66bb3cc8b631421be651b9648796f19136))

## [4.0.7](https://github.com/postalsys/postal-mime/compare/v4.0.6...v4.0.7) (2026-10-15)


### Bug Fixes

* bound the addresses inline forwards render with a maxForwardedAddresses option ([0bc3c98](https://github.com/postalsys/postal-mime/commit/0bc3c983f9eaee3947c55cf4c7b5981eef915616)), closes [#111](https://github.com/postalsys/postal-mime/issues/111)
* leave the text after the last &gt; out of the htmlToText link pass ([935fdf4](https://github.com/postalsys/postal-mime/commit/935fdf451c0fc67105c92abf405351e3b4048c19)), closes [#110](https://github.com/postalsys/postal-mime/issues/110)
* unfold format=flowed text in memory that follows its length, not its line count ([3894f3c](https://github.com/postalsys/postal-mime/commit/3894f3c41559a8c3439b992763e12dcd9d59ff9b)), closes [#109](https://github.com/postalsys/postal-mime/issues/109)

## [4.0.6](https://github.com/postalsys/postal-mime/compare/v4.0.5...v4.0.6) (2026-10-14)


### Bug Fixes

* hold base64 output in fixed size chunks instead of one buffer per padded unit ([6de2c8b](https://github.com/postalsys/postal-mime/commit/6de2c8b30b7a41f50fbc741efa34331101b93b2e)), closes [#107](https://github.com/postalsys/postal-mime/issues/107)

## [4.0.5](https://github.com/postalsys/postal-mime/compare/v4.0.4...v4.0.5) (2026-10-07)


### Bug Fixes

* bound the number of MIME parts with a maxPartCount option ([87eaedd](https://github.com/postalsys/postal-mime/commit/87eaeddace777111e5ceac08a6ede230c30bb602))
* convert html with many unclosed link tags to text in linear time ([c8e5792](https://github.com/postalsys/postal-mime/commit/c8e57923a34d0398560d58c3dd1bb754d4c0dfa9))
* decode uppercase hex, NUL and C1 numeric character references like a browser ([ee12306](https://github.com/postalsys/postal-mime/commit/ee12306bd6615ed577830408782a7cef50584a9b))
* delete the trailing white space of quoted-printable lines ([0639c5e](https://github.com/postalsys/postal-mime/commit/0639c5e5189a01865ebd94ef5fde5a50527affd2))
* end the headers at a whitespace-only line when no header can follow it ([0639c5e](https://github.com/postalsys/postal-mime/commit/0639c5e5189a01865ebd94ef5fde5a50527affd2))
* fold line breaks out of decoded encoded words and RFC 2231 filenames ([1f25e26](https://github.com/postalsys/postal-mime/commit/1f25e263126ceac7d4f92381e5b0ff7df04c7f91))
* hand attachment bytes through as sent and read legacy mail the lax way ([0639c5e](https://github.com/postalsys/postal-mime/commit/0639c5e5189a01865ebd94ef5fde5a50527affd2))
* keep an escaped parenthesis inside an RFC 5322 comment ([a2a07ce](https://github.com/postalsys/postal-mime/commit/a2a07ce60ee4b1476c2bc3098d527d2bd71759c4))
* keep the line endings of 7bit, 8bit and binary parts and normalize text to LF ([0639c5e](https://github.com/postalsys/postal-mime/commit/0639c5e5189a01865ebd94ef5fde5a50527affd2))
* read a multipart without a boundary parameter as plain text ([0639c5e](https://github.com/postalsys/postal-mime/commit/0639c5e5189a01865ebd94ef5fde5a50527affd2))
* read text without a usable charset as UTF-8 or windows-1252 and honor an html meta charset ([0639c5e](https://github.com/postalsys/postal-mime/commit/0639c5e5189a01865ebd94ef5fde5a50527affd2))
* unfold format=flowed quoted paragraphs as RFC 3676 reads them ([0639c5e](https://github.com/postalsys/postal-mime/commit/0639c5e5189a01865ebd94ef5fde5a50527affd2))

## [4.0.4](https://github.com/postalsys/postal-mime/compare/v4.0.3...v4.0.4) (2026-10-03)


### Bug Fixes

* stop decoding the CRLF before a multipart boundary as part content ([004eec7](https://github.com/postalsys/postal-mime/commit/004eec76a5b569cd556b404417abdcf30ee88cad)), closes [#102](https://github.com/postalsys/postal-mime/issues/102)

## [4.0.3](https://github.com/postalsys/postal-mime/compare/v4.0.2...v4.0.3) (2026-10-03)


### Bug Fixes

* keep a continuation from overriding the plain parameter of the same name ([6fa92ad](https://github.com/postalsys/postal-mime/commit/6fa92ad2dd4c73901c5c2fa757041b9abad4727a))
* stop the junk behind a closed quoted string from hiding the whole body ([535fcf8](https://github.com/postalsys/postal-mime/commit/535fcf823fdbb7d32e618cdc2c1f65fef7f8384b))

## [4.0.2](https://github.com/postalsys/postal-mime/compare/v4.0.1...v4.0.2) (2026-09-30)


### Bug Fixes

* stop a "[" from hiding the operators after it ([2797ee5](https://github.com/postalsys/postal-mime/commit/2797ee506fa9125f1802b455dcc4fb830dc00667))

## [4.0.1](https://github.com/postalsys/postal-mime/compare/v4.0.0...v4.0.1) (2026-09-30)


### Bug Fixes

* do not read an address out of a quoted encoded word ([c88eaf5](https://github.com/postalsys/postal-mime/commit/c88eaf5415424d69810b10062a68492c22ffb4a5))
* keep a display name holding an encoded word out of the address ([ce5ba24](https://github.com/postalsys/postal-mime/commit/ce5ba24c23410493e79f8453783d7e2c1d4c4cc1))
* open a domain-literal only after the '@' of an address ([776b951](https://github.com/postalsys/postal-mime/commit/776b9517623f5f9afbc5b925c229bd3b020cf65f))
* port the address parser fixes from Nodemailer ([902bd3f](https://github.com/postalsys/postal-mime/commit/902bd3fa0401154518acd01ae98759a23dbff0ba))

## [4.0.0](https://github.com/postalsys/postal-mime/compare/v3.0.1...v4.0.0) (2026-09-26)


### ⚠ BREAKING CHANGES

* Node.js 20 or newer is required.
* `Attachment.disposition` is typed as `AttachmentDisposition | null`, which accepts any Content-Disposition token, instead of `'attachment' | 'inline' | null`. The parsed output is unchanged, but code that assigns the value to the narrower type has to widen it.
* the ES module entry point moved from src/postal-mime.js to dist/esm/postal-mime.js, so browser code that imported the file from node_modules directly has to use the new path. Consumers that import `postal-mime` by name are unaffected.

### Features

* convert to TypeScript and ship ES module and CommonJS builds ([2559c82](https://github.com/postalsys/postal-mime/commit/2559c820af2553d9166af586868ec636ea69e820))
* declare the CommonJS entry point with export = and ship source maps ([84d1159](https://github.com/postalsys/postal-mime/commit/84d11596d8fcf667de7805c1e46a98d7734786b1))
* type the attachment disposition as the token the message carries ([4bb2796](https://github.com/postalsys/postal-mime/commit/4bb27965cb1c39981d1571c082b353085288df6c))


### Bug Fixes

* keep the public object types assignable to an index signature ([3363039](https://github.com/postalsys/postal-mime/commit/336303952f3862f4397f58abf7f586de659f93d3))


### Miscellaneous Chores

* require Node.js 20 or newer ([21eaae6](https://github.com/postalsys/postal-mime/commit/21eaae6553102e955c7de01f74a0deb7022d5990))

## [3.0.1](https://github.com/postalsys/postal-mime/compare/v3.0.0...v3.0.1) (2026-09-25)


### Bug Fixes

* collect parsed addresses in linear time ([68cd065](https://github.com/postalsys/postal-mime/commit/68cd065f92c2cb64227b91cab7ba1409d89b9824)), closes [#97](https://github.com/postalsys/postal-mime/issues/97)
* convert html to text in linear time ([38b2a83](https://github.com/postalsys/postal-mime/commit/38b2a839ca1f83bf570f7628375c1330f4495aef)), closes [#97](https://github.com/postalsys/postal-mime/issues/97)
* detect angle bracket addresses in decoded words in linear time ([390be2b](https://github.com/postalsys/postal-mime/commit/390be2b4395ff46458ff7b8bf3d148d1e0997e0e)), closes [#97](https://github.com/postalsys/postal-mime/issues/97)
* normalize calendar attachment line endings in linear time ([36edda7](https://github.com/postalsys/postal-mime/commit/36edda70629074622a6b8d1529b2366ff2cfa71d)), closes [#97](https://github.com/postalsys/postal-mime/issues/97)
* strip header comments in linear time ([5d877da](https://github.com/postalsys/postal-mime/commit/5d877da9b700059f14318251083d62c9dd116c5a)), closes [#97](https://github.com/postalsys/postal-mime/issues/97)
* trim header whitespace in linear time ([932441f](https://github.com/postalsys/postal-mime/commit/932441fc984b0c86804d55e504d5cd11c290b763)), closes [#97](https://github.com/postalsys/postal-mime/issues/97)
* trim text around an extracted address in linear time ([511a194](https://github.com/postalsys/postal-mime/commit/511a19482dca01c1225d2bc01ea33409ba9233ad)), closes [#97](https://github.com/postalsys/postal-mime/issues/97)
* unfold format=flowed text in linear time ([237c7a9](https://github.com/postalsys/postal-mime/commit/237c7a98debf1bf9308e40b54a6d6662aba5cdf6)), closes [#97](https://github.com/postalsys/postal-mime/issues/97)


### Performance Improvements

* skip decoder construction for charset labels TextDecoder cannot know ([5407771](https://github.com/postalsys/postal-mime/commit/5407771692d0b989e9109a9edb3d1d33df62cd64)), closes [#97](https://github.com/postalsys/postal-mime/issues/97)

## [3.0.0](https://github.com/postalsys/postal-mime/compare/v2.7.6...v3.0.0) (2026-08-11)


### ⚠ BREAKING CHANGES

* header values in `headers[].value` keep the whitespace that folding introduced instead of having every whitespace run collapsed to a single space, single value headers such as `subject` and `from` resolve to the first occurrence of a duplicated header rather than the last, and `to`, `cc`, `bcc` and `replyTo` are returned in document order rather than reversed.

### Bug Fixes

* resolve non-WHATWG charset labels instead of falling back to windows-1252 ([6378618](https://github.com/postalsys/postal-mime/commit/6378618ac3faefd8fd96a44eb5f9a8bbe010e5b7)), closes [#94](https://github.com/postalsys/postal-mime/issues/94)
* unfold headers per RFC 5322 and resolve duplicated headers first-wins ([7b0ca9d](https://github.com/postalsys/postal-mime/commit/7b0ca9d5bcf1a31ce4f0fa230e552564a9789458))

## [2.7.6](https://github.com/postalsys/postal-mime/compare/v2.7.5...v2.7.6) (2026-08-07)


### Bug Fixes

* bound inline message/rfc822 recursion and validate limit options ([94e2a3c](https://github.com/postalsys/postal-mime/commit/94e2a3c9617587a78a1aabe08c4fe8c0818bbffa))


### Performance Improvements

* release MIME node content decoder after finalize ([4d52365](https://github.com/postalsys/postal-mime/commit/4d52365e38851c510249ec6d07d80841bd170164))

## [2.7.5](https://github.com/postalsys/postal-mime/compare/v2.7.4...v2.7.5) (2026-06-25)


### Bug Fixes

* decode iso-8859-8-i and iso-8859-8-e charsets as iso-8859-8 ([d7af50b](https://github.com/postalsys/postal-mime/commit/d7af50b7b0ebcd8e12c40942083382636aed7f66))

## [2.7.4](https://github.com/postalsys/postal-mime/compare/v2.7.3...v2.7.4) (2026-03-17)


### Bug Fixes

* add missing originalKey to Header type and Uint8Array to Attachment content ([92cc91c](https://github.com/postalsys/postal-mime/commit/92cc91c1c8477e0462cb0e93ddf8ea6aec6534d0))
* include originalKey in parsed headers output ([83521c8](https://github.com/postalsys/postal-mime/commit/83521c87f62e5e095ae09913c70798f20e2ab347))
* preserve __esModule and .default in CJS build for bundler interop ([1466910](https://github.com/postalsys/postal-mime/commit/1466910e31608b9e5307724ecc6a0a3a70556048))
* prevent RFC 2047 encoded-word address fabrication ([844f920](https://github.com/postalsys/postal-mime/commit/844f92023d49d819ef13b9ad5c50b7c346eb02d3))

## [2.7.3](https://github.com/postalsys/postal-mime/compare/v2.7.2...v2.7.3) (2026-01-09)


### Bug Fixes

* correct TypeScript type definitions to match implementation ([b225d7c](https://github.com/postalsys/postal-mime/commit/b225d7cca422cb9bc3ab5301e94c4c0bef9a69e2))

## [2.7.2](https://github.com/postalsys/postal-mime/compare/v2.7.1...v2.7.2) (2026-01-08)


### Bug Fixes

* add null checks for contentType.parsed access ([ad8f4c6](https://github.com/postalsys/postal-mime/commit/ad8f4c62e0972fd0244859ee5a5184b2cac26395))
* improve RFC compliance for MIME parsing ([e004c3a](https://github.com/postalsys/postal-mime/commit/e004c3acb29d72ed7eaf1b0b66351cf8b82b970d))

## [2.7.1](https://github.com/postalsys/postal-mime/compare/v2.7.0...v2.7.1) (2025-12-22)


### Bug Fixes

* Add null checks for contentDisposition.parsed access ([fd54c37](https://github.com/postalsys/postal-mime/commit/fd54c37093cc64737c6bb17986bc9d052d2d5add))

## [2.7.0](https://github.com/postalsys/postal-mime/compare/v2.6.1...v2.7.0) (2025-12-22)


### Features

* add headerLines property exposing raw header lines ([c79a02a](https://github.com/postalsys/postal-mime/commit/c79a02ab05d9cac44e05e95a433752ff292aa5eb))

## [2.6.1](https://github.com/postalsys/postal-mime/compare/v2.6.0...v2.6.1) (2025-11-26)


### Bug Fixes

* prevent DoS from deeply nested address groups ([f509eaf](https://github.com/postalsys/postal-mime/commit/f509eafec31bf448482133041c086f7aefa2b3fa))
* update TypeScript typings to match source code ([df5640a](https://github.com/postalsys/postal-mime/commit/df5640a3166b0a1fe3ca563e1364301bb4e6a025))

## [2.6.0](https://github.com/postalsys/postal-mime/compare/v2.5.0...v2.6.0) (2025-10-24)


### Features

* add CommonJS build support for dual package compatibility ([0ea3de3](https://github.com/postalsys/postal-mime/commit/0ea3de39c713aac2bc79218dfb496c0e2ff4b0b8))

## [2.5.0](https://github.com/postalsys/postal-mime/compare/v2.4.7...v2.5.0) (2025-10-07)


### Features

* add comprehensive type validation and TypeScript support ([81a6467](https://github.com/postalsys/postal-mime/commit/81a6467b6c5379c502bac9ee7023e2c2dee976cb))

## [2.4.7](https://github.com/postalsys/postal-mime/compare/v2.4.6...v2.4.7) (2025-10-07)


### Bug Fixes

* prevent email extraction from quoted strings in addressParser ([837d679](https://github.com/postalsys/postal-mime/commit/837d679b48cde95a111b8508a7aea23a28cbc12a))

## [2.4.6](https://github.com/postalsys/postal-mime/compare/v2.4.5...v2.4.6) (2025-10-01)


### Bug Fixes

* add security limits for MIME parsing ([defbf11](https://github.com/postalsys/postal-mime/commit/defbf11e85c8233e6ff01a3d6fc10534b784c499))

## [2.4.5](https://github.com/postalsys/postal-mime/compare/v2.4.4...v2.4.5) (2025-09-29)


### Bug Fixes

* handle broken quoted-printable sequences and add prettier formatter ([ec3bc64](https://github.com/postalsys/postal-mime/commit/ec3bc647f6e262a7ac3a51e30bbe3b07b6e7db7a))

## [2.4.4](https://github.com/postalsys/postal-mime/compare/v2.4.3...v2.4.4) (2025-06-26)


### Bug Fixes

* **TextDecoder:** Fall back to windows-1252 for an unknown charset instead of throwing ([d5b917d](https://github.com/postalsys/postal-mime/commit/d5b917d5b09fab9183733cd76ebdc896467ae31e))

## [2.4.3](https://github.com/postalsys/postal-mime/compare/v2.4.2...v2.4.3) (2025-01-24)


### Bug Fixes

* **TextDecoder:** Do not reuse text decoders to avoid spilling data from one instance to another ([8b1013e](https://github.com/postalsys/postal-mime/commit/8b1013e52c878020b3705a2e702a560114f4c081))

## [2.4.2](https://github.com/postalsys/postal-mime/compare/v2.4.1...v2.4.2) (2025-01-24)


### Bug Fixes

* **decodeWords:** Better handling of decoded words ([e0f0047](https://github.com/postalsys/postal-mime/commit/e0f0047b6f97e1251f86f7852eb7935882ead0c1))

## [2.4.1](https://github.com/postalsys/postal-mime/compare/v2.4.0...v2.4.1) (2025-01-05)


### Bug Fixes

* **ts:** Tiny schema fix ([f8761e6](https://github.com/postalsys/postal-mime/commit/f8761e6b57af619264fe1ffe121407859e380fe6))

## [2.4.0](https://github.com/postalsys/postal-mime/compare/v2.3.2...v2.4.0) (2025-01-05)


### Features

* **attachments:** Added new option 'attachmentEncoding' to return attachment content as a string, not arraybuffer ([0f7e9df](https://github.com/postalsys/postal-mime/commit/0f7e9df855c9c8f99ed0b7c517d6653169c53405))

## [2.3.2](https://github.com/postalsys/postal-mime/compare/v2.3.1...v2.3.2) (2024-09-23)


### Bug Fixes

* Modified README to trigger a new release (previous npm publish failed) ([f975ef4](https://github.com/postalsys/postal-mime/commit/f975ef4bc8403af72d8cd25ee2d4b3a12cdf82e4))

## [2.3.1](https://github.com/postalsys/postal-mime/compare/v2.3.0...v2.3.1) (2024-09-23)


### Bug Fixes

* **message/rfc822:** Added option 'forceRfc822Attachments' to handle all message/rfc822 nodes as attachments instead of inline content ([bf47621](https://github.com/postalsys/postal-mime/commit/bf47621da7c55a31acb39fb505f415b1ed4ce5e2))

## [2.3.0](https://github.com/postalsys/postal-mime/compare/v2.2.9...v2.3.0) (2024-09-23)


### Features

* Treat message/rfc822 as an attachment for delivery-status and feedback-report ([21e6224](https://github.com/postalsys/postal-mime/commit/21e62245aeb416b921ba683dd8628f5948831c56))

## [2.2.9](https://github.com/postalsys/postal-mime/compare/v2.2.8...v2.2.9) (2024-09-16)


### Bug Fixes

* **exports:** Define 'default' exports as last for legacy compatibility ([a9518c8](https://github.com/postalsys/postal-mime/commit/a9518c8d4cdad2985bf44073534d936612cfc1ae))

## [2.2.8](https://github.com/postalsys/postal-mime/compare/v2.2.7...v2.2.8) (2024-09-14)


### Bug Fixes

* **module:** add default to module exports ([#56](https://github.com/postalsys/postal-mime/issues/56)) ([4f99ebe](https://github.com/postalsys/postal-mime/commit/4f99ebeb48f81848431fcfadafaa4162942c7be8))

## [2.2.7](https://github.com/postalsys/postal-mime/compare/v2.2.6...v2.2.7) (2024-07-31)


### Bug Fixes

* **rfc822:** Only inline message/rfc822 messages if Content-Disposition is ([53024de](https://github.com/postalsys/postal-mime/commit/53024dec22ea121817913a9cf152bdf60acbdbe7))

## [2.2.6](https://github.com/postalsys/postal-mime/compare/v2.2.5...v2.2.6) (2024-07-09)


### Bug Fixes

* **types:** Updated type for attachment.content to ArrayBuffer ([191524f](https://github.com/postalsys/postal-mime/commit/191524fa32ac550934fb17c074153cf9170622a0))

## [2.2.5](https://github.com/postalsys/postal-mime/compare/v2.2.4...v2.2.5) (2024-04-11)


### Bug Fixes

* **types:** Fixed Address type ([57908e4](https://github.com/postalsys/postal-mime/commit/57908e428929904ee312d9e95343a9fbf52542b4))

## [2.2.4](https://github.com/postalsys/postal-mime/compare/v2.2.3...v2.2.4) (2024-04-11)


### Bug Fixes

* **exports:** Export addressParser and decodeWords functions ([43d3187](https://github.com/postalsys/postal-mime/commit/43d31873308d8eff61876f32614e5cc5143c90dd))

## [2.2.3](https://github.com/postalsys/postal-mime/compare/v2.2.2...v2.2.3) (2024-04-11)


### Bug Fixes

* **attachments:** Added description key from Content-Description attachment header ([6e29de9](https://github.com/postalsys/postal-mime/commit/6e29de97a4dc0043587a59870d52250602801e3c))
* **calendar-attachments:** treat text/calendar as an attachment ([2196b49](https://github.com/postalsys/postal-mime/commit/2196b497f289697e9dc72011708e4355ee7362cc))

## [2.2.2](https://github.com/postalsys/postal-mime/compare/v2.2.1...v2.2.2) (2024-04-10)


### Bug Fixes

* **parse:** Do not throw on empty input when initializing an array buffer object ([ddae5b4](https://github.com/postalsys/postal-mime/commit/ddae5b40d44eaebbfc9117609259a204f27ed4cf))

## [2.2.1](https://github.com/postalsys/postal-mime/compare/v2.2.0...v2.2.1) (2024-03-31)


### Bug Fixes

* **parser:** Reply-To value must be an array, not a single address object ([280bd8d](https://github.com/postalsys/postal-mime/commit/280bd8dc1626315e1a43f35641415453c434716e))

## [2.2.0](https://github.com/postalsys/postal-mime/compare/v2.1.2...v2.2.0) (2024-03-26)


### Features

* **interface:** Added statis parse() method to simplify usage (`await PostalMime.parse(email)`) ([c2faa27](https://github.com/postalsys/postal-mime/commit/c2faa276520d6551df640abe008986eebc6d99d3))

## [2.1.2](https://github.com/postalsys/postal-mime/compare/v2.1.1...v2.1.2) (2024-02-29)


### Bug Fixes

* **git:** re-renamed git repo ([29d235e](https://github.com/postalsys/postal-mime/commit/29d235ece222844dc59858d9e991cc85f65733e2))
* **git:** Renamed git repository ([829e537](https://github.com/postalsys/postal-mime/commit/829e5371602f87fe114d87130c6e9953d50872b4))

## [2.1.1](https://github.com/postalsys/postal-mime/compare/v2.1.0...v2.1.1) (2024-02-26)


### Bug Fixes

* **types:** Updated types for PostalMime ([bc90f6d](https://github.com/postalsys/postal-mime/commit/bc90f6d5b7d3e2475cece77bb094caf421dead97))

## [2.1.0](https://github.com/postalsys/postal-mime/compare/v2.0.2...v2.1.0) (2024-02-22)


### Features

* **workers:** Support Cloudflare Email Workers out of the box ([4904708](https://github.com/postalsys/postal-mime/commit/49047089bf779931dacb4a7b31816b48d1b00840))


### Bug Fixes

* **module:** add types to module exports ([#23](https://github.com/postalsys/postal-mime/issues/23)) ([1ee4a42](https://github.com/postalsys/postal-mime/commit/1ee4a427643d71f6a4bda0db0ebe0b5b280e52ae))

## [2.0.2](https://github.com/postalsys/postal-mime/compare/v2.0.1...v2.0.2) (2023-12-08)


### Bug Fixes

* **test:** Added a tests runner and some tests ([8c6f7fb](https://github.com/postalsys/postal-mime/commit/8c6f7fb495b0158756fc11482a717e8081cede86))
* **test:** Added test action ([c43c086](https://github.com/postalsys/postal-mime/commit/c43c0865dae74a7f20e32885a5860d8654f0c932))

## [2.0.1](https://github.com/postalsys/postal-mime/compare/v2.0.0...v2.0.1) (2023-11-05)


### Bug Fixes

* **npm:** DO not ignore src folder when publishing to npm ([ef8a2df](https://github.com/postalsys/postal-mime/commit/ef8a2df8d65be3dcfc52784c5c73c79f820c1c82))

## [2.0.0](https://github.com/postalsys/postal-mime/compare/v1.1.0...v2.0.0) (2023-11-03)


### ⚠ BREAKING CHANGES

* **module:** Use as an ES module, do not build with webpack

### Features

* **module:** Use as an ES module, do not build with webpack ([70df152](https://github.com/postalsys/postal-mime/commit/70df152ed66346d1f0ca821a9caeb819255bea89))

## [1.1.0](https://github.com/postalsys/postal-mime/compare/v1.0.16...v1.1.0) (2023-11-02)


### Features

* **deploy:** automatic publishing ([64f9a81](https://github.com/postalsys/postal-mime/commit/64f9a814414ff4a6f3e33c23a5c4821ab0099c5f))
* **license:** changed license from AGPL to MIT-0 ([d0ca0dc](https://github.com/postalsys/postal-mime/commit/d0ca0dce40315ae63d8ebd6420c0d1467baac01e))


### Bug Fixes

* **ts:** Update postal-mime.d.ts ([#13](https://github.com/postalsys/postal-mime/issues/13)) ([6cee404](https://github.com/postalsys/postal-mime/commit/6cee40477c711959f94def4c33baf4330a6a249f))
