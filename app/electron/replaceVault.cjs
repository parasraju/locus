"use strict";

const { titleOf } = require("./noteTitle.cjs");

function replaceLiteral(body, find, replace) {
  return String(body).split(String(find)).join(String(replace));
}

function snippetAround(body, find) {
  const first = String(body).indexOf(find);
  if (first < 0) return "";
  return String(body).slice(Math.max(0, first - 60), first + find.length + 80).replace(/\n+/g, " ");
}

function describeHit(relPath, name, body, find) {
  const count = String(body).split(find).length - 1;
  return {
    relPath,
    title: titleOf(body, name),
    snippet: snippetAround(body, find),
    count,
  };
}

module.exports = {
  describeHit,
  replaceLiteral,
};
