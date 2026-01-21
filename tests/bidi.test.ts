/* eslint-disable @typescript-eslint/no-unsafe-call */
import test from 'ava';
import {fixRtlText} from '../source/utils/bidi.js';

test('fixRtlText reverses pure Hebrew', t => {
	const logical = 'שלום'; // Shin-Lamed-Vav-Mem
	// Expected Visual: Mem-Vav-Lamed-Shin ("םולש")
	const expected = 'םולש';
	t.is(fixRtlText(logical), expected);
});

test('fixRtlText keeps English LTR', t => {
	const logical = 'Hello';
	t.is(fixRtlText(logical), 'Hello');
});

test('fixRtlText handles mixed Hebrew and Number (Shalom 123)', t => {
	// Logical: Shalom 123
	// Visual: 123 Shalom
	// Wait. "Shalom 123" (Logical order: Shalom then 123).
	// Hebrew reader reads Right to Left.
	// Starts with Shalom (Right). Then 123 (Left).
	// So visual sequence LTR: 123 Shalom.
	// 123 is LTR: "123".
	// Shalom is RTL: "םולש".
	// So "123 םולש".
	const logical = 'שלום 123';
	const expected = '123 םולש';
	t.is(fixRtlText(logical), expected);
});

test('fixRtlText handles English then Hebrew (Hello Shalom)', t => {
	// Logical: Hello Shalom
	// Visual: Hello Shalom (Hello is LTR, Shalom is RTL).
	// User reads Hello (Left to Right). Then Shalom (Right to Left).
	// Visual LTR: Hello [Shalom_reversed].
	// "Hello םולש".
	const logical = 'Hello שלום';
	const expected = 'Hello םולש';
	t.is(fixRtlText(logical), expected);
});

test('fixRtlText handles Hebrew then English (Shalom Hello)', t => {
	// Logical: Shalom Hello
	// Visual: Hello Shalom?
	// Shalom (RTL), Hello (LTR).
	// Base direction: RTL (because starts with Hebrew).
	// So Paragraph is RTL.
	// Visual: Hello Shalom.
	// [Hello] [Shalom_reversed].
	// "Hello םולש".
	const logical = 'שלום Hello';
	const expected = 'Hello םולש';
	t.is(fixRtlText(logical), expected);
});
