import { test } from "node:test";
import assert from "node:assert/strict";
import {
  canApprove,
  formatCurrency,
  formatDate,
  statusLabel,
  categoryLabel,
  roleLabel,
} from "./utils-app.ts";

test("admin can approve at every review stage", () => {
  assert.equal(canApprove("admin", "submitted"), true);
  assert.equal(canApprove("admin", "manager_review"), true);
  assert.equal(canApprove("admin", "finance_review"), true);
  assert.equal(canApprove("admin", "draft"), false);
  assert.equal(canApprove("admin", "approved"), false);
});

test("manager only approves freshly submitted requests", () => {
  assert.equal(canApprove("manager", "submitted"), true);
  assert.equal(canApprove("manager", "manager_review"), false);
  assert.equal(canApprove("manager", "finance_review"), false);
});

test("finance approves after the manager stage", () => {
  assert.equal(canApprove("finance", "submitted"), false);
  assert.equal(canApprove("finance", "manager_review"), true);
  assert.equal(canApprove("finance", "finance_review"), true);
});

test("employee can never approve", () => {
  for (const status of Object.keys(statusLabel) as (keyof typeof statusLabel)[]) {
    assert.equal(canApprove("employee", status), false);
  }
});

test("formatCurrency handles null and zero distinctly", () => {
  assert.equal(formatCurrency(null), "-");
  assert.match(formatCurrency(0), /0/);
  assert.match(formatCurrency(1500000), /1\.500\.000/);
});

test("formatDate handles null", () => {
  assert.equal(formatDate(null), "-");
  assert.notEqual(formatDate("2026-12-23T10:00:00Z"), "-");
});

test("every status, category, and role has a label", () => {
  assert.equal(Object.keys(statusLabel).length, 7);
  assert.equal(Object.keys(categoryLabel).length, 5);
  assert.equal(Object.keys(roleLabel).length, 4);
});
