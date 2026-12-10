begin;

insert into public.challenges (id, title, category, difficulty, points, description, hint, flag_hash, is_active) values
  ('346f1386-3ed2-43f5-a114-000000000001', 'Parameterized Query Review', 'Web', 'Easy', 80, 'The query uses bound parameters. Identify the second bound value and put it inside NODEX{…}.

Practice artifact:
SELECT id FROM club_sessions WHERE term = $1 AND room = $2;
$1 = autumn
$2 is stored as Base64: bm9ydGhfbGFi', 'Match the numbered placeholders to the parameter labels.', 'cc4c58005380fffe6fb2642b04ef9ac86ea6e8b3d7a43c46585ff6d5ba1a1cff', true),
  ('346f1386-3ed2-43f5-a114-000000000002', 'Rendering Context Review', 'Web', 'Medium', 120, 'The renderer inserts untrusted data as text. Reconstruct the exact displayed label and put it inside NODEX{…}.

Practice artifact:
GET https://training.nodex.invalid/preview?label=render%5Fas%5Ftext
Renderer: labelElement.textContent = decodedLabel;', 'Decode the URL-encoded value, then preserve the underscore.', '911ac6fc5a36ee0a54df0c34ff83defb13516755a7a3e1c618d3dd138d842892', true),
  ('346f1386-3ed2-43f5-a114-000000000003', 'Single-Byte XOR Notebook', 'Crypto', 'Medium', 130, 'Undo the single-byte XOR. Wrap the recovered lowercase text in NODEX{…}.

Practice artifact:
Key (hex): 2a
Ciphertext (hex): 44 43 4d 42 5e 75 59 42 43 4c 5e', 'XOR every ciphertext byte with the provided hex byte, then read ASCII.', 'f59302f4d1a554636a21ba5324cbd51204e49b9d387eb823727abed0a68b186c', true),
  ('346f1386-3ed2-43f5-a114-000000000004', 'Textbook RSA Worksheet', 'Crypto', 'Medium', 160, 'Recover the plaintext integer from this tiny textbook RSA sample. Submit the decimal integer inside NODEX{…}.

Practice artifact:
p=11  q=17  n=187  e=7  c=15', 'Compute φ(n) from p and q. Find the inverse of e modulo φ(n), then calculate c^d mod n.', '69d088748227c346f0dd65fc610c8a36a6795a3915b73eab132a3dd646a60bc4', true),
  ('346f1386-3ed2-43f5-a114-000000000005', 'Trace Correlation', 'Forensics', 'Easy', 100, 'Match the request that returned 206 to its trace ID and submit that ID inside NODEX{…}.

Practice artifact:
TCP FLOW 192.0.2.44 → 198.51.100.12
seq=014 GET /handbook.pdf trace=imprint_14
seq=019 GET /index.html trace=beacon_19
seq=019 status=200
seq=014 status=206', 'Join the two records on their sequence number.', 'a889f5ef05d4e9a16d9167b56ad86f172c4bb997d9e146b49361df90ac2ed491', true),
  ('346f1386-3ed2-43f5-a114-000000000006', 'Preserved Image Metadata', 'Forensics', 'Medium', 130, 'Use the report to find the original capture timestamp, then submit the UTC hour and minute as HHMM inside NODEX{…}.

Practice artifact:
DateTimeOriginal: 2026:03:08 21:34:19
OffsetTimeOriginal: +05:00
ModifyDate: 2026:03:09 04:12:04+05:00', 'Use DateTimeOriginal and OffsetTimeOriginal. Ignore the later modification time.', 'c702b0397e92ca1f2bc43c0682c7759889ed28d67976dc2cc31d1dca0ed7a748', true),
  ('346f1386-3ed2-43f5-a114-000000000007', 'Library Alias Trail', 'OSINT', 'Easy', 80, 'Link the archived listing to the matching directory row. Submit the building alias inside NODEX{…}.

Practice artifact:
Archive: https://archive.nodex.invalid/events/spring?site=B17
Reference directory:
B04 East Hall east_hall
B17 Meridian Annex meridian_annex
B22 Archive House archive_house', 'Use the original listing code, then lowercase the alias.', '3e02550abacc4b8d5f03c3c31d28915e4628df896e0b14ef263ea8478f21ced1', true),
  ('346f1386-3ed2-43f5-a114-000000000008', 'Observation Coordinates', 'OSINT', 'Medium', 110, 'Match the latitude and longitude to a listed site. Use its slug inside NODEX{…}.

Practice artifact:
Observation: 41.31 N, 69.28 E
Gazetteer extract:
41.31, -69.28 | west_point
41.31, 69.28  | observatory_east
69.28, 41.31  | ridge_station', 'Keep latitude first and use the signs to distinguish east and west.', 'bb926c1944452e6a37396ee10df485b5318b74f1a528343dcc870045eda12e9e', true),
  ('346f1386-3ed2-43f5-a114-000000000009', 'Length-Prefixed String', 'Reverse', 'Easy', 100, 'Interpret the first byte as a length. Decode that many bytes after the prefix and put the text inside NODEX{…}.

Practice artifact:
read_u8 length
read_ascii length
.rodata: 08 6b 65 79 66 72 61 6d 65 00 ff 00', 'The last three bytes are padding and excluded from the length.', '5b06d3d32710a7c150e1ef6a36c03fd239944a4e388a30cea544fda063a0dd3d', true),
  ('346f1386-3ed2-43f5-a114-00000000000a', 'Little-Endian Checksum Register', 'Reverse', 'Medium', 150, 'Recover a 32-bit value from the bytes at offset 0x04. Submit eight lowercase hexadecimal digits inside NODEX{…}.

Practice artifact:
Offset   Bytes
0000     4e 44 58 01
0004     2b 1a 00 7c
0008     ff 00 00 ff', 'The byte at offset 0x04 is the least significant byte.', '857c4f6577aec81366ff3f13a859d22845e5ff4a404e4e1da26078abcdb8df31', true)
on conflict (id) do nothing;

insert into public.writeups (id, title, challenge_title, category, content, published) values
  ('346f1386-3ed2-43f5-a114-000000000065', 'Review a web query for SQL injection', 'Parameterized Query Review', 'Web', '1. Trace the request fields into the query builder. Mark each call that constructs SQL and each place that binds a parameter.
2. Compare the statement shape across several ordinary inputs. The SQL text stays constant while the values sent separately to the database change.
3. Use a bound parameter for each dynamic value. For identifiers such as sort keys that cannot be bound, map the incoming choice to a fixed allowlist.
4. In a regression test, pass a regular name containing an apostrophe such as `O''Neil`. Assert it is matched literally, the results stay scoped to the member, and no database exception reaches the response.

- **Bound values:** The driver receives SQL and parameter values separately.
- **Controlled identifiers:** An allowlist maps public options to fixed identifiers.', true),
  ('346f1386-3ed2-43f5-a114-000000000066', 'Prevent XSS at a text output boundary', 'Rendering Context Review', 'Web', '1. Follow the label from URL decoding to the point where it reaches the page. Identify its output context as text, attribute, URL, or markup.
2. For a plain label, render a normal React text child or assign `textContent`. Keep user-controlled strings out of HTML parsing APIs.
3. Add a regression fixture with ordinary punctuation, for example `Research & Development <draft>`. Assert the DOM contains one text node with the expected characters and no extra elements.
4. If the product supports rich content, put it on a separate rendering path with an allowlist sanitizer, reject unsafe URL schemes, and test the sanitizer configuration. Use a content security policy as another defensive layer.', true),
  ('346f1386-3ed2-43f5-a114-000000000067', 'Work through small RSA by hand', 'Textbook RSA Worksheet', 'Crypto', '1. In a scratch worksheet, start with toy primes 5 and 11. Compute the modulus as their product and the totient as (5 − 1) × (11 − 1).
2. For public exponent 3, find a private exponent whose product with 3 leaves remainder 1 modulo the totient.
3. Encode a small integer such as 2. Raise it to the public exponent and reduce modulo the modulus. Recover the integer by exponentiating the ciphertext with the private exponent and reducing again. Modular exponentiation keeps the intermediate values small.
4. Repeat with the CTF worksheet. For real systems use a vetted protocol and library with modern padding such as RSA-OAEP. Small primes and raw textbook RSA are practice material.', true),
  ('346f1386-3ed2-43f5-a114-000000000068', 'Decode and validate single-byte XOR', 'Single-Byte XOR Notebook', 'Crypto', '1. Split the report into a list of two-digit hex bytes. Confirm the key is also one byte.
2. Apply XOR to each byte using that same key. For example, `0x4b XOR 0x2a = 0x61`.
3. Interpret the output as ASCII. Preserve underscores and letter case exactly.
4. XOR the recovered bytes again to reproduce the original hex. This round trip checks for transcription errors. Reusing a one-byte key is unsuitable for confidentiality.', true),
  ('346f1386-3ed2-43f5-a114-000000000069', 'Correlate packet and application logs', 'Trace Correlation', 'Forensics', '1. Preserve the original capture and export a working copy. Record the capture source and time zone.
2. Identify the relevant flow by endpoint pair and protocol. Keep request and response directions separate.
3. Join related records with the sequence identifier. A 206 response indicates a partial transfer. Record the response status and trace ID together, then verify each came from the same request.
4. Compare your conclusion with the application log where available. Record missing frames explicitly instead of filling gaps with assumptions.', true),
  ('346f1386-3ed2-43f5-a114-00000000006a', 'Normalize original capture metadata', 'Preserved Image Metadata', 'Forensics', '1. Extract metadata from a working copy using an EXIF reader or use the provided report. Preserve the image and its hash.
2. Prefer DateTimeOriginal for the stated capture time. Pair it with OffsetTimeOriginal if present. File modification time measures a different event.
3. Convert the timestamp to UTC. For a positive offset, subtract it and roll the date backward if the result crosses midnight.
4. Record the original and normalized timestamps side by side. Treat metadata as a claim and corroborate it with independent records when accuracy matters.', true)
on conflict (id) do nothing;

insert into public.tools (name, description, url) values
  ('dCode', 'Encoding, decoding, and classical cipher reference.', 'https://www.dcode.fr/'),
  ('URL Decoder', 'Decode percent-encoded text in a browser.', 'https://www.urldecoder.org/'),
  ('OpenStreetMap', 'Map and coordinate reference for open-source research.', 'https://www.openstreetmap.org/')
on conflict (url) do nothing;

commit;
