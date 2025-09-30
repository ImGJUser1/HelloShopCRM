const fs = require('fs').promises;
const path = require('path');
const handlebars = require('handlebars');

async function renderTemplate(templateName, data) {
  const templatePath = path.join(__dirname, templateName);
  const templateContent = await fs.readFile(templatePath, 'utf8');
  const template = handlebars.compile(templateContent);
  return template(data);
}

module.exports = { renderTemplate };
