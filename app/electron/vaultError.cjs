"use strict";

const RAW_ERROR = /\b(ENOENT|EACCES|EPERM|ENOTDIR|EISDIR|ENOSPC)\b|no such file or directory|permission denied|stat '|open '|scandir /i;

function errorCode(error) {
  if (error && typeof error === "object" && typeof error.code === "string") return error.code;
  return "";
}

function errorMessage(error) {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  return "";
}

function vaultFailureKind(error) {
  const code = errorCode(error);
  const message = errorMessage(error);
  if (message === "The folder is missing or was moved.") return "missing";
  if (message === "Locus could not read that folder.") return "permission";
  if (code === "ENOENT" || /ENOENT|no such file or directory/i.test(message)) return "missing";
  if (code === "ENOTDIR" || message === "Not a folder" || /not a folder/i.test(message)) return "not-folder";
  if (code === "EACCES" || code === "EPERM" || /EACCES|EPERM|permission denied/i.test(message)) return "permission";
  return "other";
}

function vaultErrorMessage(error) {
  const kind = vaultFailureKind(error);
  if (kind === "missing") return "The folder is missing or was moved.";
  if (kind === "not-folder") return "The path is a file, not a folder. Choose a folder.";
  if (kind === "permission") return "Locus could not read that folder.";
  const message = errorMessage(error);
  if (!message || RAW_ERROR.test(message)) return "Locus could not open that folder.";
  return message;
}

module.exports = { vaultFailureKind, vaultErrorMessage };
