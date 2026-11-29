import {analysisModules} from './forge-analysis.js';
import {officeModules} from './forge-office.js';
import {financeModules} from './forge-finance.js';
import {deliveryModules} from './forge-delivery.js';
import {automationModules} from './forge-automation.js';
import {engineeringModules} from './forge-engineering.js';
import {capstoneModules} from './forge-capstones.js';

export const tracks = [
  {id:'analytics', title:'Data analytics', icon:'chart', description:'Audit raw data, write reliable SQL and explain the cost drivers behind an operational KPI.', references:[
    ['pandas user guide','https://pandas.pydata.org/docs/user_guide/index.html'],['SQLite window functions','https://www.sqlite.org/windowfunctions.html']]},
  {id:'reporting', title:'Excel & business intelligence', icon:'grid', description:'Build auditable workbooks, automate refresh and release, and publish a tested Power BI model.', references:[
    ['Power Query append','https://learn.microsoft.com/en-us/power-query/append-queries'],['Excel VBA reference','https://learn.microsoft.com/en-us/office/vba/api/overview/excel'],['DAX filter context and CALCULATE','https://learn.microsoft.com/en-us/dax/calculate-function-dax']]},
  {id:'finance', title:'FP&A & cost engineering', icon:'target', description:'Forecast a budget, estimate part costs, defend a cost reduction, and model an investment decision.', references:[
    ['Excel NPV and IRR','https://support.microsoft.com/en-us/excel/go-with-the-cash-flow-calculate-npv-and-irr-in-excel'],['openpyxl formula behavior','https://openpyxl.readthedocs.io/en/stable/simple_formulae.html']]},
  {id:'delivery', title:'PMO, lean & research', icon:'map', description:'Plan scope, schedule and risk, diagnose bottlenecks, and build an evidence-gated roadmap.', references:[
    ['PMI project management lexicon','https://www.pmi.org/standards/lexicon'],['Lean Enterprise Institute A3','https://www.lean.org/lexicon-terms/a3-report/']]},
  {id:'automation', title:'Software, AI & operations', icon:'code', description:'Ship tested changes, evaluate a local SQL assistant, and operate a reliable data monitor.', references:[
    ['Testing Python with GitHub Actions','https://docs.github.com/en/actions/tutorials/build-and-test-code/python'],['llama.cpp server','https://github.com/ggml-org/llama.cpp/tree/master/tools/server'],['systemd service reference','https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html'],['Telegram Bot API','https://core.telegram.org/bots/api#sendmessage']]},
  {id:'engineering', title:'Electrical & embedded engineering', icon:'settings', description:'Review a simulated electrical package and validate an ESP32 monitor and its mechanical interface.', references:[
    ['ESP32 Arduino serial API','https://docs.espressif.com/projects/arduino-esp32/en/latest/api/serial.html']]}
];

export const modules = [
  ...analysisModules, ...officeModules, ...financeModules, ...deliveryModules, ...automationModules, ...engineeringModules, ...capstoneModules,
];
export const levels = ['Foundation', 'Applied', 'Advanced', 'Senior'];
export const rolePaths = [
  {id:'data', title:'Data Analyst', skills:['data-quality','spreadsheet','git-tests','freight-sql','power-query','feeds','ci-agents','power-bi','kpi-report','llm-sql','systemd','freight-capstone']},
  {id:'fpa', title:'FP&A / Cost Analyst', skills:['spreadsheet','budgets','should-cost','power-query','freight-sql','vba-automation','target-cost','workbook-code','feasibility','kpi-report','cost-capstone']},
  {id:'pmo', title:'PMO / Program Coordinator', skills:['pmo-scope','budgets','lean-analysis','power-query','pmo-controls','vba-automation','lean-a3','market-research','feasibility','kpi-report','program-capstone']},
];

export const passingScore = 80;
export const lessonPractice = unit => unit.lessons.map((lesson, index) => ({
  item:lesson[3], lesson:index,
}));
export const examItems = unit => [
  ...unit.lessons.map((lesson, index) => ({item:lesson[4], lesson:index})),
  ...unit.assessment.map(item => ({item, lesson:item.at(-1)})),
];

export const answerKey = item => Array.isArray(item[1]) ? item[2] : item[1];
export const rationale = item => Array.isArray(item[1]) ? item[3] : item[2];

export function correctAnswer(item, raw) {
  const value = (raw ?? '').trim().replace(/−/g,'-');
  if (Array.isArray(item[1])) return value === String(item[2]);
  if (!/^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)\s*%?$/.test(value)) return false;
  const response = Number(value.replace('%','').replace(',','.'));
  return Math.abs(response - item[1]) < 0.00001;
}

export function gradeSkill(unit, answers) {
  const items = examItems(unit);
  const correct = items.map(({item}, index) => correctAnswer(item,answers[index]));
  return {correct, score:Math.round(correct.filter(Boolean).length / items.length * 100)};
}

export function competency(unit, entry = {}) {
  const attempts = (entry.attempts ?? []).map(answers => gradeSkill(unit,answers).score);
  const best = attempts.length ? Math.max(...attempts) : null;
  const practical = unit.lab[3].every((_, index) => entry.checks?.includes(index)) && !!entry.evidence?.trim();
  return {best, practical, complete:best >= passingScore && practical};
}
