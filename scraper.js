#!/usr/bin/env node

const cheerio = require('cheerio');
const ObjectsToCsv = require('objects-to-csv');
const fs = require('fs');
const program = require('commander');

program.version('0.1.0').parse(process.argv);

var inputFiles = [];

fs.readdirSync("inputs").forEach(file => {
  inputFiles.push("inputs/" + file);
  console.log(file);
});

// const inputFiles = program.args.slice(0, program.args.length - 1);
// console.log(inputFiles);
const outputFile = "outputs/" + program.args[program.args.length - 1];
console.log(outputFile);

let Persons = [];
let $ = null;

function GetName(text) {
  const titleAndFullName = text.split(' ').slice(0,3)
  let name = {
    title: titleAndFullName[0],
    firstName: titleAndFullName[1],
    lastName: titleAndFullName[2]
  }
  return name
  // return text.split(' ').slice(0,3).join(' ');
}

function ScrapePerson(rowId) {
  let position = $(`#${rowId}-cell-3`)
    .first()
    .text();
  let company = $(`#${rowId}-cell-4`)
    .first()
    .text();
  var name = $(`#${rowId}-cell-7`)
    .first()
    .text();
  var title = GetName(name).title;
  var firstName = GetName(name).firstName
  var lastName = GetName(name).lastName
  let email = $(`#${rowId}-cell-10`)
    .first()
    .text();

  let person = {
    'First Name': firstName,
    'Last Name': lastName,
    'Email': email,
    'Company': company,
    'Position': position
  };
  console.log(person);
  return person;
}

inputFiles.forEach(inputFile => {
  const file = fs.readFileSync(__dirname + '/' + inputFile).toString();
  $ = cheerio.load(file);

  // Find all row IDs dynamically (they're now alphanumeric like "search-results-data-table-row-41316-13P")
  const rowIds = [];
  $('[id^="search-results-data-table-row-"]').each(function() {
    const id = $(this).attr('id');
    if (id && !id.includes('-cell-')) {
      rowIds.push(id);
    }
  });

  console.log(`Found ${rowIds.length} rows in ${inputFile}`);

  rowIds.forEach(rowId => {
    let person = ScrapePerson(rowId);
    if (person != null) {
      Persons.push(person);
    }
  });

  Persons = Persons.filter(person => !!person['Email'].trim());
});

// Write CSV manually with headers
const headers = ['First Name', 'Last Name', 'Email', 'Company', 'Position'];
const csvRows = [headers.join(',')];

Persons.forEach(person => {
  const row = [
    person['First Name'],
    person['Last Name'],
    person['Email'],
    `"${person['Company'].replace(/"/g, '""')}"`,
    `"${person['Position'].replace(/"/g, '""')}"`
  ];
  csvRows.push(row.join(','));
});

fs.writeFileSync(outputFile, csvRows.join('\n'));
